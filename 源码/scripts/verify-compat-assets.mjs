import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicAssets = path.join(root, 'public', 'assets');
const distAssets = path.join(root, 'dist', 'assets');

function fail(message) {
  throw new Error(`[compat-assets] ${message}`);
}

function walk(directory) {
  if (!fs.existsSync(directory)) return [];
  const files = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...walk(fullPath));
    else files.push(fullPath);
  }
  return files;
}

function fallbackRelative(relative) {
  const normalized = relative.split(path.sep).join('/');
  // 不透明大图（背景/CG/场景插画）只发 JPEG 一份，见 src/compat.ts 的 assetUrl。
  const useJpeg = normalized.startsWith('backgrounds/')
    || normalized.startsWith('cg/')
    || normalized.startsWith('scenes/')
    || /^portraits\/spouse-[^/]+\.webp$/i.test(normalized);
  return normalized.replace(/\.webp$/i, useJpeg ? '.jpg' : '.png');
}

/** 这些目录在 public 里保留 WebP（开发期用），但 dist 里只应存在 JPEG。 */
const JPEG_ONLY_DIRS = ['cg', 'backgrounds', 'scenes'];

function verifyTree(assetRoot, label) {
  if (!fs.existsSync(assetRoot)) fail(`${label} 资源目录不存在`);
  const webpFiles = walk(assetRoot)
    .filter((file) => file.toLowerCase().endsWith('.webp'));
  for (const file of webpFiles) {
    const relative = path.relative(assetRoot, file);
    const fallback = path.join(assetRoot, fallbackRelative(relative));
    if (!fs.existsSync(fallback)) {
      fail(`${label} 缺少回退资源: ${fallbackRelative(relative)}`);
    }
  }

  // dist 里不允许再留不透明大图的 WebP 副本，否则等于双份体积。
  if (label === 'dist') {
    const leftovers = webpFiles.filter((file) => {
      const normalized = path.relative(assetRoot, file).split(path.sep).join('/');
      return JPEG_ONLY_DIRS.some((dir) => normalized.startsWith(`${dir}/`));
    });
    if (leftovers.length > 0) {
      fail(`dist 仍包含重复的 WebP 副本: ${leftovers.map((f) => path.relative(assetRoot, f)).join(', ')}`);
    }
  }

  return webpFiles.length;
}

const publicCount = verifyTree(publicAssets, 'public');
// dist 走 JPEG-only，WebP 数量为 0，所以这里校验的是「JPEG 回退是否齐全」。
const distCount = fs.existsSync(distAssets) ? verifyTree(distAssets, 'dist') : null;

// 交叉校验：public 里每张不透明大图，dist 必须有对应的 JPEG 产物。
if (distCount !== null) {
  const missing = [];
  for (const dir of JPEG_ONLY_DIRS) {
    const sourceDir = path.join(publicAssets, dir);
    if (!fs.existsSync(sourceDir)) continue;
    for (const source of walk(sourceDir)) {
      if (!source.toLowerCase().endsWith('.webp')) continue;
      const rel = path.relative(publicAssets, source).replace(/\.webp$/i, '.jpg');
      if (!fs.existsSync(path.join(distAssets, rel))) missing.push(rel);
    }
  }
  if (missing.length > 0) {
    fail(`dist 缺少 JPEG 产物: ${missing.slice(0, 10).join(', ')}${missing.length > 10 ? ` 等 ${missing.length} 个` : ''}`);
  }
  console.log(`[compat-assets] dist JPEG-only verified for ${JPEG_ONLY_DIRS.join('/')}`);
}

console.log(`[compat-assets] public verified ${publicCount} WebP fallback pairs`);
if (distCount !== null) console.log(`[compat-assets] dist verified ${distCount} WebP fallback pairs`);
