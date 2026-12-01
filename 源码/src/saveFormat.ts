import { normalizeLoadedState, trimEventHistory, type FamilyState } from './data';
import { cloneValue } from './compat';

/**
 * 存档格式版本与游戏版本解耦。
 *
 * 这个字段会写在 FamilyState 顶层，保留旧版存档的结构不变：
 * 旧版本即使读到新版本存档，也会忽略这个未知字段，而不会把整个对象
 * 当成 { state: ... } 包裹结构误读。
 *
 * 以后变更存档字段时，先提高这个版本号，再在 migrateStatePayload() 中
 * 增加对应迁移分支；不要直接改存档键，也不要删除旧字段。
 */
export const CURRENT_SAVE_FORMAT_VERSION = 3;

const SAVE_META_KEY = '__zuSave';

interface SaveMetadata {
  formatVersion: number;
  savedAt: number;
}

export interface DecodedFamilySave {
  state: FamilyState;
  formatVersion: number;
  /** 没有元数据的历史直存对象，需要在下次成功保存时升级。 */
  legacy: boolean;
}

type SaveRecord = Record<string, unknown>;

function isRecord(value: unknown): value is SaveRecord {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function readMetadata(record: SaveRecord): SaveMetadata | null {
  const raw = record[SAVE_META_KEY];
  if (raw === undefined) return null;
  if (!isRecord(raw)) throw new Error('存档元数据格式无效');
  const formatVersion = raw.formatVersion;
  if (!Number.isInteger(formatVersion) || (formatVersion as number) < 1) {
    throw new Error('存档格式版本无效');
  }
  const savedAt = raw.savedAt;
  return {
    formatVersion: formatVersion as number,
    savedAt: Number.isFinite(savedAt) ? (savedAt as number) : 0,
  };
}

/**
 * 版本迁移入口。
 *
 * 格式 2 是大地图、皇城、后宅和全局行动力字段正式写入后的存档格式。
 * 格式 3 增加关系记忆、专属地图访问记录、承诺与次日回响字段。
 * 历史对象先补出稳定的基础形状，再交给 normalizeLoadedState 做数值
 * 边界和人物关系修复。未来格式 4 及以后也要在这里逐步迁移，不要在
 * 启动读档时删除无法识别的原文。
 */
function migrateLegacyPayload(formatVersion: number, payload: SaveRecord): SaveRecord {
  const migrated = { ...payload };
  if (formatVersion <= 1) {
    // 这些字段在旧版中不存在；补成可预测的空值，避免旧 WebView
    // 读档时对 undefined 做算术或数组操作。
    if (!Number.isFinite(migrated.globalActionPower as number)) migrated.globalActionPower = 0;
    if (!Array.isArray(migrated.mapEncounters)) migrated.mapEncounters = [];
    if (migrated.pendingMapEncounterId === undefined) migrated.pendingMapEncounterId = null;
    if (!Array.isArray(migrated.mapEncounterHistory)) migrated.mapEncounterHistory = [];
    if (migrated.mapDispatchMemberId === undefined) migrated.mapDispatchMemberId = null;
    if (migrated.mapDispatchYear === undefined) migrated.mapDispatchYear = null;
  }
  if (formatVersion <= 2) {
    if (!isRecord(migrated.relationships)) migrated.relationships = {};
    if (!Array.isArray(migrated.memoryLog)) migrated.memoryLog = [];
    if (!Array.isArray(migrated.activePromises)) migrated.activePromises = [];
    if (!isRecord(migrated.sceneStates)) migrated.sceneStates = {};
    if (!Array.isArray(migrated.storyArcs)) migrated.storyArcs = [];
    if (migrated.returnHook === undefined) migrated.returnHook = null;
    if (migrated.playerVow === undefined) migrated.playerVow = null;
  }
  return migrated;
}

function migrateStatePayload(formatVersion: number, payload: SaveRecord): FamilyState {
  if (formatVersion > CURRENT_SAVE_FORMAT_VERSION) {
    throw new Error(`存档来自更新版本（${formatVersion}），当前最多支持 ${CURRENT_SAVE_FORMAT_VERSION}`);
  }
  if (formatVersion < 0) {
    throw new Error('存档格式版本不能为负数');
  }

  switch (formatVersion) {
    case 0:
    case 1:
    case 2:
    case 3:
      return normalizeLoadedState(migrateLegacyPayload(formatVersion, payload) as unknown as FamilyState);
    default:
      throw new Error(`缺少存档格式 ${formatVersion} 的迁移逻辑`);
  }
}

export function encodeFamilyState(state: FamilyState, savedAt = Date.now()): string {
  const payload = cloneValue(state) as FamilyState & { __zuSave?: SaveMetadata };
  trimEventHistory(payload);
  payload[SAVE_META_KEY] = {
    formatVersion: CURRENT_SAVE_FORMAT_VERSION,
    savedAt: Number.isFinite(savedAt) ? savedAt : Date.now(),
  };
  return JSON.stringify(payload);
}

export function decodeFamilyState(raw: string): DecodedFamilySave {
  const parsed = JSON.parse(raw) as unknown;
  if (!isRecord(parsed)) throw new Error('存档根节点不是对象');

  const metadata = readMetadata(parsed);
  const payload = { ...parsed };
  delete payload[SAVE_META_KEY];

  return {
    state: migrateStatePayload(metadata?.formatVersion ?? 0, payload),
    formatVersion: metadata?.formatVersion ?? 0,
    legacy: metadata === null,
  };
}
