import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const scenePath = path.join(root, 'src', 'scenes', 'FamilyScene.ts');
const formatPath = path.join(root, 'src', 'saveFormat.ts');
const stableSaveKey = 'zu-zong-family-state-v2';

function fail(message) {
  throw new Error(`[save-contract] ${message}`);
}

function read(filePath) {
  if (!fs.existsSync(filePath)) fail(`missing file: ${path.relative(root, filePath)}`);
  return fs.readFileSync(filePath, 'utf8');
}

const scene = read(scenePath);
const format = read(formatPath);
const keyMatches = [...scene.matchAll(/const\s+SAVE_KEY\s*=\s*['"]([^'"]+)['"]/g)];

if (keyMatches.length !== 1) {
  fail(`expected exactly one SAVE_KEY declaration, found ${keyMatches.length}`);
}
if (keyMatches[0][1] !== stableSaveKey) {
  fail(`SAVE_KEY changed to "${keyMatches[0][1]}"; keep "${stableSaveKey}" for release compatibility`);
}

const formatMatch = format.match(/CURRENT_SAVE_FORMAT_VERSION\s*=\s*(\d+)/);
if (!formatMatch || Number(formatMatch[1]) < 1) {
  fail('CURRENT_SAVE_FORMAT_VERSION is missing or invalid');
}

const requiredTokens = [
  ['backup fallback', 'readBackupSave'],
  ['unreadable-save preservation', 'preserveUnreadableSave'],
  ['write-before-overwrite backup', 'SAVE_BACKUP_KEY'],
  ['format decoder', 'decodeFamilyState'],
];
for (const [label, token] of requiredTokens) {
  if (!scene.includes(token) && !format.includes(token)) {
    fail(`${label} contract is missing: ${token}`);
  }
}

if (/localStorage\.clear\s*\(/.test(scene)) {
  fail('localStorage.clear() is forbidden in the game scene');
}
if (/localStorage\.removeItem\s*\(\s*SAVE_KEY\s*\)/.test(scene)) {
  fail('removing the primary save key is forbidden');
}

console.log(`[save-contract] stable key: ${stableSaveKey}`);
console.log(`[save-contract] format version: ${formatMatch[1]}`);
console.log('[save-contract] backup, recovery, and migration guards are present');
