/** 设计画布宽度：场景里所有界面坐标都按这个宽度摆放，约等于手机逻辑宽度。 */
export const DESIGN_WIDTH = 430;
/** 上架平台的设计画布宽度：作品包按 390 宽出图，高度跟着容器比例自适应。 */
export const CANVAS_WIDTH = 390;
/** 作者坐标（430 宽）到画布坐标（390 宽）的统一缩放，界面代码不必改坐标。 */
export const LAYOUT_SCALE = CANVAS_WIDTH / DESIGN_WIDTH;
/** 兜底设计高度：430×955，接近常见整屏竖屏比例。 */
const FALLBACK_DESIGN_HEIGHT = 955;
/** 画布高度允许范围：太扁会让底部按钮压到内容上，太高会把版面拉散。 */
const MIN_DESIGN_HEIGHT = 840;
const MAX_DESIGN_HEIGHT = 1040;

type DeviceMemoryNavigator = Navigator & { deviceMemory?: number };
export type DeviceQuality = 'low' | 'balanced' | 'high';
/** 玩家可手动选择的档位；低档只作为自动策略的内部保护，不展示给玩家。 */
export type QualityPreference = 'auto' | 'balanced' | 'high';
export const QUALITY_PREFERENCE_KEY = 'zu-zong-quality-preference';

function getUserAgent(): string {
  return typeof navigator === 'undefined' ? '' : navigator.userAgent || '';
}

/**
 * 鸿蒙设备（HarmonyOS / OpenHarmony 的 ArkWeb 内核）。
 * 它的 UA 里通常没有 Android/iPhone 字样（NEXT 机型只有 OpenHarmony），
 * 只按旧关键字判断会把它当成桌面设备，进而按 3 倍像素密度分配画布，
 * 在纹理预算偏紧的机型上表现为黑屏 / 卡在启动页。
 */
export const IS_HARMONY_OS = /HarmonyOS|OpenHarmony|ArkWeb/i.test(getUserAgent());

/**
 * iPadOS 13+ can identify as desktop Safari, so the touch-point check is
 * required in addition to the traditional iPhone/iPad user-agent check.
 */
export const IS_IOS_LIKE = (() => {
  const userAgent = getUserAgent();
  const platform = typeof navigator === 'undefined' ? '' : navigator.platform || '';
  const maxTouchPoints = typeof navigator === 'undefined' ? 0 : navigator.maxTouchPoints || 0;
  return /iPhone|iPad|iPod/i.test(userAgent)
    || (/Macintosh/i.test(userAgent) && /MacIntel/i.test(platform) && maxTouchPoints > 1);
})();

/** Detect the embedded WebViews used by app/game containers, not just Safari. */
export const IS_EMBEDDED_WEBVIEW = (() => {
  const userAgent = getUserAgent();
  return IS_IOS_LIKE && !/(CriOS|FxiOS|EdgiOS|OPiOS|Safari)/i.test(userAgent);
})();

function readQueryParam(name: string): string | null {
  if (typeof window === 'undefined') return null;
  const search = window.location.search.replace(/^\?/, '');
  for (const part of search.split('&')) {
    if (!part) continue;
    const separator = part.indexOf('=');
    const rawKey = separator >= 0 ? part.slice(0, separator) : part;
    if (decodeURIComponent(rawKey.replace(/\+/g, ' ')) !== name) continue;
    const rawValue = separator >= 0 ? part.slice(separator + 1) : '';
    try {
      return decodeURIComponent(rawValue.replace(/\+/g, ' '));
    } catch {
      return rawValue;
    }
  }
  return null;
}

export function readQualityPreference(): QualityPreference {
  const forced = readQueryParam('quality');
  if (forced === 'balanced' || forced === 'high') return forced;
  try {
    // 画质入口已移除，清掉旧版本留下的任何手动档位，避免升级后继续以
    // 标准/低清启动。开发调试仍可通过 ?quality=balanced 临时覆盖。
    if (localStorage.getItem(QUALITY_PREFERENCE_KEY) !== null) {
      localStorage.removeItem(QUALITY_PREFERENCE_KEY);
    }
  } catch {
    // 设备存储不可用时仍走高清默认，不能阻塞游戏启动。
  }
  // 新设备首次进入直接用高清，避免 iOS 首屏先按保守档位创建低分辨率画布。
  return 'high';
}

function detectDeviceQuality(): DeviceQuality {
  const preference = readQualityPreference();
  if (preference !== 'auto') return preference;

  const nav = typeof navigator === 'undefined' ? undefined : navigator as DeviceMemoryNavigator;
  const memory = nav?.deviceMemory;
  const cores = nav?.hardwareConcurrency ?? 4;
  const userAgent = nav?.userAgent ?? '';
  const isMobile = IS_HARMONY_OS || /Android|iPhone|iPad|Mobile/i.test(userAgent);

  // deviceMemory 不存在时保持标准档，避免一次性分配过大的画布纹理。
  if (memory !== undefined && memory <= 2) return 'low';
  // 仅凭 4 核判低端会误伤大量中端手机；内存未知时只把 2 核设备降档。
  if (isMobile && cores <= 4 && memory !== undefined && memory <= 3) return 'low';
  if (isMobile && cores <= 2) return 'low';
  if (memory !== undefined && memory >= 6 && cores >= 8) return 'high';
  return 'balanced';
}

export const DEVICE_QUALITY = detectDeviceQuality();
const rawDeviceDpr = typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1;
// 部分 Lamps/WebView 会把高密度屏错误报告成 1 倍。高清档至少用 2 倍
// backing store，避免画布先以低分辨率绘制、再被 FIT 缩放到手机屏幕上。
// 低档仍允许 1 倍，优先保证老设备不因画布过大而掉帧或黑屏。
const minimumDpr = DEVICE_QUALITY === 'low'
  ? 1
  : DEVICE_QUALITY === 'balanced' ? 1.5 : 2;
// iOS/WKWebView 的 GPU 纹理预算通常比桌面 Safari 更紧。2.25 倍仍
// 足够清晰，但能把 3 倍 Retina 画布的像素量压低约 44%，避免首屏
// 创建 Canvas 时直接黑屏或被系统回收。高清档仍然保留，只限制实际像素密度。
const dprLimit = DEVICE_QUALITY === 'low'
  ? 1.5
  : IS_IOS_LIKE
    ? 2.25
    // 鸿蒙 ArkWeb 的 GPU 纹理预算与旧 Android WebView 接近，最高档也只给 2 倍。
    : IS_HARMONY_OS ? 2
      : DEVICE_QUALITY === 'balanced' ? 2.5 : 3;
export const DEVICE_DPR = Math.min(
  Math.max(rawDeviceDpr, minimumDpr),
  dprLimit,
);
export const TEXT_RESOLUTION = Math.max(1, DEVICE_DPR * LAYOUT_SCALE);
export const DECORATIVE_ANIMATION_ENABLED = DEVICE_QUALITY !== 'low'
  && readQueryParam('motion') !== 'off'
  && !(typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

/**
 * 按宿主容器（上架平台给的 WebView）的真实比例算出设计画布高度。
 *
 * 画布与容器同比例时 Phaser 的 FIT 缩放正好铺满，四周都不会再出现黑边：
 * 平台画布偏窄（比设计稿更"扁"）就把设计高度收一点，而不是把画面整体缩小后
 * 在上下留黑。返回兜底高度时说明容器尺寸不可用（例如非浏览器环境）。
 */
export function resolveDesignHeight(width: number = DESIGN_WIDTH): number {
  const clamp = (h: number): number =>
    Math.min(MAX_DESIGN_HEIGHT, Math.max(MIN_DESIGN_HEIGHT, h));
  // 调试用：?devAspect=宽/高（如 0.46 模拟 390×844 手机）或 ?devH=设计高度。
  try {
    const devH = Number(readQueryParam('devH'));
    if (Number.isFinite(devH) && devH > 0) return clamp(Math.round(devH));
    const aspect = Number(readQueryParam('devAspect'));
    if (Number.isFinite(aspect) && aspect > 0) return clamp(Math.round(width / aspect));
  } catch { /* 非浏览器或无参数时忽略 */ }
  const host = typeof document === 'undefined' ? null : document.getElementById('game');
  const viewWidth = host?.clientWidth
    || (typeof window !== 'undefined' ? window.innerWidth : 0)
    || 0;
  const viewHeight = host?.clientHeight
    || (typeof window !== 'undefined' ? window.innerHeight : 0)
    || 0;
  if (viewWidth <= 0 || viewHeight <= 0) return FALLBACK_DESIGN_HEIGHT;
  const height = Math.round(width * (viewHeight / viewWidth));
  if (!Number.isFinite(height) || height <= 0) return FALLBACK_DESIGN_HEIGHT;
  return clamp(height);
}
