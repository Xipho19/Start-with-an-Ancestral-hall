import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const indexPath = path.join(dist, 'index.html');
const manifestName = 'release-manifest.json';

function fail(message) {
  throw new Error(`[release] ${message}`);
}

function walk(directory) {
  const result = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) result.push(...walk(fullPath));
    else result.push(fullPath);
  }
  return result;
}

function normalizeReference(reference) {
  return decodeURIComponent(reference.split(/[?#]/, 1)[0]).replace(/^\.\//, '');
}

if (!fs.existsSync(indexPath)) fail('dist/index.html 不存在，请先执行 pnpm build。');

const html = fs.readFileSync(indexPath, 'utf8');
const references = [];
const referencePattern = /\b(?:src|href)=["']([^"']+)["']/gi;
for (const match of html.matchAll(referencePattern)) {
  const reference = match[1];
  if (/^(?:[a-z]+:|\/\/|data:|#)/i.test(reference)) continue;
  if (reference.startsWith('/')) fail(`入口仍包含绝对路径：${reference}`);
  references.push(reference);
}

for (const reference of references) {
  const relative = normalizeReference(reference);
  if (!relative) continue;
  const target = path.resolve(dist, relative);
  const relativeToDist = path.relative(dist, target);
  if (relativeToDist.startsWith('..') || path.isAbsolute(relativeToDist)) {
    fail(`入口引用越出 dist：${reference}`);
  }
  if (!fs.existsSync(target)) fail(`入口引用的文件不存在：${reference}`);
}

const files = walk(dist)
  .filter((file) => path.basename(file) !== manifestName)
  .map((file) => {
    const bytes = fs.readFileSync(file);
    return {
      path: path.relative(dist, file).split(path.sep).join('/'),
      size: bytes.byteLength,
      sha256: crypto.createHash('sha256').update(bytes).digest('hex'),
    };
  })
  .sort((a, b) => a.path.localeCompare(b.path));

// ---- 源码泄漏硬检 ----
// 产物本身必然可被下载，但绝不能顺手把可还原的源码一起送出去。
const leakedSources = files.filter(
  (file) => file.path.endsWith('.map') || file.path.endsWith('.ts') || file.path.endsWith('.tsx'),
);
if (leakedSources.length > 0) {
  fail(`产物包含源码映射/源文件：${leakedSources.map((file) => file.path).join(', ')}`);
}

for (const file of files) {
  if (!/\.(?:js|css|html)$/i.test(file.path)) continue;
  const text = fs.readFileSync(path.join(dist, file.path), 'utf8');
  if (text.includes('sourceMappingURL')) {
    fail(`${file.path} 含 sourceMappingURL，可直接还原源码`);
  }
  if (text.includes('sourcesContent')) {
    fail(`${file.path} 含 sourcesContent，可直接还原源码`);
  }
}

const manifest = {
  schemaVersion: 1,
  entry: 'index.html',
  files,
  totalBytes: files.reduce((sum, file) => sum + file.size, 0),
};
fs.writeFileSync(
  path.join(dist, manifestName),
  `${JSON.stringify(manifest, null, 2)}\n`,
  'utf8',
);

console.log(`[release] verified ${files.length} files, ${manifest.totalBytes} bytes`);
console.log(`[release] wrote dist/${manifestName}`);
