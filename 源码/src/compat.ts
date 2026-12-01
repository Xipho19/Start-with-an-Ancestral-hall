type CloneFunction = <T>(value: T) => T;

let webpSupport: boolean | undefined;

function isLegacyIosWebView(): boolean {
  if (typeof navigator === 'undefined') return false;
  const userAgent = navigator.userAgent || '';
  if (!/iPhone|iPad|iPod/i.test(userAgent)) return false;
  const match = userAgent.match(/OS (\d+)[._]/i);
  // WebP decoding was not consistently available before iOS 14. The
  // generated JPG/PNG assets are more reliable on those embedded runtimes.
  return Boolean(match && Number(match[1]) < 14);
}

/**
 * Older iOS/WebView engines may decode WebP inconsistently even when the
 * browser exposes the image format. Keep a stable PNG/JPEG fallback path.
 */
export function supportsWebp(): boolean {
  if (webpSupport !== undefined) return webpSupport;
  if (typeof document === 'undefined') {
    webpSupport = false;
    return webpSupport;
  }
  if (isLegacyIosWebView()) {
    webpSupport = false;
    return webpSupport;
  }

  try {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    webpSupport = canvas.toDataURL('image/webp').startsWith('data:image/webp');
  } catch {
    webpSupport = false;
  }
  return webpSupport;
}

export function assetUrl(url: string): string {
  // CG / 场景插画 / 背景底图都是整幅不透明大图，打包时只发 JPEG 一份：
  // 同画质下 JPEG(q6) 比 WebP 还小 20%~30%，且所有运行时都能解码，
  // 省掉「同一张图同时打 WebP + 回退图」的双份体积（约 6.6 MB）。
  if (/\/cg\/|\/backgrounds\/|\/scenes\//i.test(url)) {
    return url.replace(/\.webp(?=[?#]|$)/i, '.jpg');
  }

  if (!/\.webp(?:[?#]|$)/i.test(url) || supportsWebp()) return url;

  // CG 与场景插画是不透明整幅画面，回退用 JPEG；头像/图标有 alpha，必须用 PNG。
  const fallbackExtension = /\/portraits\/spouse-[^/]+\.webp(?:[?#]|$)/i.test(url)
    ? '.jpg'
    : '.png';
  return url.replace(/\.webp(?=[?#]|$)/i, fallbackExtension);
}

/**
 * Older WebView versions may not expose structuredClone.
 * FamilyState is JSON-compatible, so the fallback preserves its data shape.
 */
export function cloneValue<T>(value: T): T {
  const nativeClone = typeof window !== 'undefined'
    ? (window as Window & { structuredClone?: CloneFunction }).structuredClone
    : undefined;

  if (typeof nativeClone === 'function') {
    try {
      return nativeClone(value);
    } catch {
      // Fall through to the JSON-compatible state clone.
    }
  }

  return JSON.parse(JSON.stringify(value)) as T;
}
