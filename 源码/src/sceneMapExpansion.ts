import {
  isSystemUnlocked,
  type DedicatedSceneId,
  type FamilyState,
  type SceneState,
} from './data';
import { ensureSceneNpcRelationship, ferryLanternView } from './relationshipExpansion';
import { householdEvent, type HouseholdNodeId } from './householdExpansion';
import { courtEvent, type CourtNodeId } from './courtExpansionV2';

export type SceneMapActionId =
  | 'mansion-court'
  | 'mansion-treasury'
  | 'mansion-story'
  | 'mansion-overview'
  | 'court-audience'
  | 'court-censorate'
  | 'court-mansion'
  | 'court-overview'
  | 'ancestral-memory'
  | 'ancestral-chronicle'
  | 'academy-exam'
  | 'academy-family'
  | 'estate-industry'
  | 'estate-treasure'
  | 'martial-trial'
  | 'martial-training'
  | 'garden-care'
  | 'garden-medical'
  | 'market-trade'
  | 'market-route'
  | 'wilderness-expedition'
  | 'wilderness-encounter'
  | 'ferry-route'
  | 'ferry-letters'
  | 'ferry-memory'
  | 'memory-book';

export interface SceneMapNodeDefinition {
  id: string;
  label: string;
  nx: number;
  ny: number;
  action: SceneMapActionId;
  status: (state: FamilyState) => string;
  visible?: (state: FamilyState) => boolean;
}

export interface SceneMapAccess {
  ok: boolean;
  message: string;
}

export interface SceneMapDefinition {
  id: DedicatedSceneId;
  title: string;
  subtitle: string;
  assetKey: string;
  placeholderLabel: string;
  unlock: (state: FamilyState) => SceneMapAccess;
  nodes: SceneMapNodeDefinition[];
  reportTitle: string;
  reportSubtitle: string;
}

const alwaysOpen: SceneMapAccess = { ok: true, message: '' };

function introAccess(state: FamilyState): SceneMapAccess {
  return state.introComplete
    ? alwaysOpen
    : { ok: false, message: '先完成家主婚配与立户，这张舆图才会为你留下位置。' };
}

function schoolStatus(state: FamilyState): string {
  const level = state.industries.school?.level ?? 0;
  return level > 0 ? `族学 ${level} 级 · 可安排修文` : '族学尚未立成';
}

function industryStatus(state: FamilyState, key: keyof FamilyState['industries']): string {
  const industry = state.industries[key];
  return industry ? `${industry.name} · ${industry.level}/${industry.maxLevel}级` : '尚未立项';
}

function visitStatus(state: FamilyState, sceneId: DedicatedSceneId, suffix: string): string {
  const scene = state.sceneStates?.[sceneId];
  const visits = scene?.visitCount ?? 0;
  return visits > 0 ? `已来 ${visits} 次 · ${suffix}` : `初次开放 · ${suffix}`;
}

/** 大宅/皇城的状态行只在对应系统已解锁时调用，避免读到未初始化的模型。 */
function householdNodeLine(state: FamilyState, node: HouseholdNodeId): string {
  const household = state.household;
  if (!household?.unlocked) return '大宅尚未开府';
  const event = householdEvent(state);
  if (event?.node === node) return `待处置 · ${event.title}`;
  return '本年可查看';
}

function courtNodeLine(state: FamilyState, node: CourtNodeId): string {
  const court = state.court;
  if (!court?.unlocked) return '入品后开放';
  const event = courtEvent(state);
  if (event?.node === node) return `待处置 · ${event.title}`;
  return court.courtActionPoints > 0
    ? `皇城行动 ${court.courtActionPoints}/${court.courtActionCap}`
    : '本年皇城行动已尽';
}

const sceneNodes = {
  mansion: [
    {
      id: 'main-court',
      label: '正院',
      nx: 0.30,
      ny: 0.30,
      action: 'mansion-court',
      status: (state: FamilyState) => householdNodeLine(state, '正院'),
    },
    {
      id: 'treasury',
      label: '内库',
      nx: 0.72,
      ny: 0.34,
      action: 'mansion-treasury',
      status: (state: FamilyState) => householdNodeLine(state, '内库'),
    },
    {
      id: 'garden-hall',
      label: '花园/偏厅',
      nx: 0.32,
      ny: 0.68,
      action: 'mansion-story',
      status: (state: FamilyState) => householdNodeLine(state, '花园/偏厅'),
    },
    {
      id: 'house-book',
      label: '家事总簿',
      nx: 0.71,
      ny: 0.70,
      action: 'mansion-overview',
      status: (state: FamilyState) => {
        const household = state.household;
        if (!household?.unlocked) return '尚未开府';
        return `和气 ${household.harmony}/100 · 压力 ${household.householdPressure}/100`;
      },
    },
  ],
  court: [
    {
      id: 'throne-hall',
      label: '朝堂',
      nx: 0.29,
      ny: 0.30,
      action: 'court-audience',
      status: (state: FamilyState) => courtNodeLine(state, '朝堂'),
    },
    {
      id: 'censorate',
      label: '都察院',
      nx: 0.71,
      ny: 0.34,
      action: 'court-censorate',
      status: (state: FamilyState) => courtNodeLine(state, '都察院'),
    },
    {
      id: 'noble-house',
      label: '权贵府邸',
      nx: 0.31,
      ny: 0.69,
      action: 'court-mansion',
      status: (state: FamilyState) => courtNodeLine(state, '权贵府邸'),
    },
    {
      id: 'court-overview',
      label: '皇城总览',
      nx: 0.71,
      ny: 0.71,
      action: 'court-overview',
      status: (state: FamilyState) => {
        const court = state.court;
        if (!court?.unlocked) return '入品后开放';
        return `朝望 ${court.courtCapital} · 圣眷 ${court.imperialTrust}`;
      },
    },
  ],
  ancestralHall: [
    {
      id: 'genealogy',
      label: '旧族谱台',
      nx: 0.50,
      ny: 0.27,
      action: 'ancestral-memory',
      status: (state: FamilyState) => visitStatus(state, 'ancestral-hall', '查看未完的家族记忆'),
    },
    {
      id: 'incense',
      label: '香火堂',
      nx: 0.24,
      ny: 0.55,
      action: 'ancestral-chronicle',
      status: (state: FamilyState) => `${state.familyConsequences?.length ?? 0} 条家事后续待回响`,
    },
    {
      id: 'memory',
      label: '记忆簿',
      nx: 0.76,
      ny: 0.53,
      action: 'memory-book',
      status: (state: FamilyState) => `${state.memoryLog?.length ?? 0} 段已留下的记忆`,
    },
    {
      id: 'ritual',
      label: '岁时祭台',
      nx: 0.50,
      ny: 0.76,
      action: 'ancestral-chronicle',
      status: (state: FamilyState) => `第 ${state.year} 年 · 家风 ${state.houseRule ?? '未立'}`,
    },
  ],
  academy: [
    {
      id: 'lecture',
      label: '讲经堂',
      nx: 0.28,
      ny: 0.30,
      action: 'academy-family',
      status: schoolStatus,
    },
    {
      id: 'exam',
      label: '科举案',
      nx: 0.72,
      ny: 0.31,
      action: 'academy-exam',
      status: (state: FamilyState) => `文试准备 · ${state.members.filter((member) => member.examType === '文试').length} 人`,
    },
    {
      id: 'library',
      label: '藏书楼',
      nx: 0.50,
      ny: 0.58,
      action: 'academy-family',
      status: (state: FamilyState) => `家学声望 · ${state.influence}`,
    },
    {
      id: 'school-yard',
      label: '学子院',
      nx: 0.50,
      ny: 0.80,
      action: 'academy-family',
      status: (state: FamilyState) => `${state.members.filter((member) => member.division === '修文' && member.alive).length} 人修文`,
    },
  ],
  estateHub: [
    {
      id: 'industry',
      label: '产业台',
      nx: 0.27,
      ny: 0.31,
      action: 'estate-industry',
      status: (state: FamilyState) => `年入约 ${Math.max(0, state.industries.farm.annualIncome + state.industries.shop.annualIncome)} 银`,
    },
    {
      id: 'treasure',
      label: '家族仓库',
      nx: 0.72,
      ny: 0.31,
      action: 'estate-treasure',
      status: (state: FamilyState) => `${state.treasures.length} 件传家宝 · ${state.silver} 银`,
    },
    {
      id: 'granary',
      label: '内库粮仓',
      nx: 0.27,
      ny: 0.67,
      action: 'estate-industry',
      status: (state: FamilyState) => industryStatus(state, 'granary'),
    },
    {
      id: 'account',
      label: '账房',
      nx: 0.72,
      ny: 0.67,
      action: 'estate-industry',
      status: (state: FamilyState) => `家用预算 · ${state.silver} 银 / ${state.jade} 玉`,
    },
  ],
  martial: [
    {
      id: 'trial',
      label: '演武台',
      nx: 0.50,
      ny: 0.28,
      action: 'martial-trial',
      status: (state: FamilyState) => `武试准备 · ${state.members.filter((member) => member.examType === '武试').length} 人`,
    },
    {
      id: 'training',
      label: '兵器架',
      nx: 0.24,
      ny: 0.59,
      action: 'martial-training',
      status: (state: FamilyState) => `${state.members.filter((member) => member.division === '习武' && member.alive).length} 人习武`,
    },
    {
      id: 'roster',
      label: '武籍墙',
      nx: 0.76,
      ny: 0.59,
      action: 'martial-training',
      status: (state: FamilyState) => `家族声望 · ${state.influence}`,
    },
    {
      id: 'courtyard',
      label: '晨练场',
      nx: 0.50,
      ny: 0.82,
      action: 'martial-training',
      status: (state: FamilyState) => visitStatus(state, 'martial', '今年尚可安排习武'),
    },
  ],
  garden: [
    {
      id: 'herb',
      label: '药圃',
      nx: 0.28,
      ny: 0.33,
      action: 'garden-care',
      status: (state: FamilyState) => `药材 ${state.medicine} 份`,
    },
    {
      id: 'clinic',
      label: '医舍',
      nx: 0.72,
      ny: 0.33,
      action: 'garden-medical',
      status: (state: FamilyState) => industryStatus(state, 'clinic'),
    },
    {
      id: 'seed',
      label: '种子房',
      nx: 0.28,
      ny: 0.69,
      action: 'garden-care',
      status: (state: FamilyState) => `${state.industries.farm.level} 级农产 · 可投入家产`,
    },
    {
      id: 'spring',
      label: '听泉台',
      nx: 0.72,
      ny: 0.69,
      action: 'garden-medical',
      status: (state: FamilyState) => `家族体魄 · ${state.members.filter((member) => member.alive).length} 人在谱`,
    },
  ],
  market: [
    {
      id: 'trade',
      label: '商铺街',
      nx: 0.50,
      ny: 0.28,
      action: 'market-trade',
      status: (state: FamilyState) => industryStatus(state, 'shop'),
    },
    {
      id: 'route',
      label: '行商路',
      nx: 0.24,
      ny: 0.60,
      action: 'market-route',
      status: (state: FamilyState) => `商路指数 · ${state.year % 5 + 1}/5`,
    },
    {
      id: 'ferry',
      label: '货栈',
      nx: 0.76,
      ny: 0.60,
      action: 'market-route',
      status: (state: FamilyState) => `${state.industries.shop.level} 级商铺 · 可接远行线`,
    },
    {
      id: 'ledger',
      label: '市舶司',
      nx: 0.50,
      ny: 0.81,
      action: 'market-route',
      status: (state: FamilyState) => `银钱 ${state.silver} · 影响力 ${state.influence}`,
    },
  ],
  wilderness: [
    {
      id: 'expedition',
      label: '远行路',
      nx: 0.50,
      ny: 0.28,
      action: 'wilderness-expedition',
      status: (state: FamilyState) => `远行动力 · ${state.travelActions}/3`,
    },
    {
      id: 'encounter',
      label: '山口驿亭',
      nx: 0.25,
      ny: 0.60,
      action: 'wilderness-encounter',
      status: (state: FamilyState) => `${state.mapEncounters.filter((marker) => marker.expiresYear >= state.year).length} 个当年地图遭遇`,
    },
    {
      id: 'river',
      label: '河谷渡口',
      nx: 0.75,
      ny: 0.60,
      action: 'wilderness-encounter',
      status: (state: FamilyState) => state.pendingMapEncounterId ? '有一桩远行遭遇待处理' : '渡口今日平静',
    },
    {
      id: 'camp',
      label: '行旅营地',
      nx: 0.50,
      ny: 0.81,
      action: 'wilderness-expedition',
      status: (state: FamilyState) => `${state.members.filter((member) => member.departed && member.alive).length} 人在外谋生`,
    },
  ],
  ferry: [
    {
      id: 'departure',
      label: '渡船口',
      nx: 0.50,
      ny: 0.30,
      action: 'ferry-route',
      status: (state: FamilyState) => state.pendingMapEncounterId ? '有一封沿途传信' : '下一班船待潮',
    },
    {
      id: 'warehouse',
      label: '水运货仓',
      nx: 0.25,
      ny: 0.60,
      action: 'ferry-route',
      status: (state: FamilyState) => `商铺等级 ${state.industries.shop.level} · 可承接货运`,
    },
    {
      id: 'letters',
      label: '传信亭',
      nx: 0.75,
      ny: 0.60,
      action: 'ferry-letters',
      status: (state: FamilyState) => {
        const lantern = ferryLanternView(state);
        if (!lantern.resolved) return lantern.nodeStatus;
        const memories = state.memoryLog?.filter((memory) => memory.sceneId === 'ferry').length ?? 0;
        return `灯已归位 · ${memories} 条旅途记忆`;
      },
    },
    {
      id: 'shore',
      label: '临江台',
      nx: 0.50,
      ny: 0.81,
      action: 'ferry-memory',
      status: (state: FamilyState) => visitStatus(state, 'ferry', '远行之外也有归处'),
    },
  ],
} satisfies Record<string, SceneMapNodeDefinition[]>;

const sceneDefinitions: SceneMapDefinition[] = [
  {
    id: 'mansion',
    title: '大宅',
    subtitle: '内宅家事与各房值事',
    assetKey: 'bg-mansion',
    placeholderLabel: 'MANSION MAP',
    unlock: introAccess,
    nodes: sceneNodes.mansion,
    reportTitle: '大宅案卷',
    reportSubtitle: '正院、内库与花园各有值事，家事从这里摆到灯下。',
  },
  {
    id: 'court',
    title: '皇城',
    subtitle: '朝局案卷与门生故吏',
    assetKey: 'bg-imperial-city',
    placeholderLabel: 'COURT MAP',
    unlock: introAccess,
    nodes: sceneNodes.court,
    reportTitle: '皇城案卷',
    reportSubtitle: '朝堂、都察院与权贵府邸，都是要看人下菜的地方。',
  },
  {
    id: 'ancestral-hall',
    title: '祖祠',
    subtitle: '旧族谱、香火堂与家族记忆',
    assetKey: 'bg-ancestral-hall',
    placeholderLabel: 'ANCESTRAL HALL MAP',
    unlock: introAccess,
    nodes: sceneNodes.ancestralHall,
    reportTitle: '祖祠巡览',
    reportSubtitle: '每次回到这里，家族都会多一条可被记住的线索。',
  },
  {
    id: 'academy',
    title: '书院',
    subtitle: '修文、科举与家学传承',
    assetKey: 'bg-academy',
    placeholderLabel: 'ACADEMY MAP',
    unlock: (state) => {
      const unlocked = isSystemUnlocked(state, 'exam') || (state.industries.school?.level ?? 0) > 0;
      return unlocked ? alwaysOpen : { ok: false, message: '先把族学建到一级，或满足科举系统的开启条件。' };
    },
    nodes: sceneNodes.academy,
    reportTitle: '书院巡览',
    reportSubtitle: '让族人的成长发生在可被看见的地方。',
  },
  {
    id: 'estate-hub',
    title: '家产总台',
    subtitle: '产业、内库与家族财用',
    assetKey: 'bg-estate-hub',
    placeholderLabel: 'ESTATE HUB MAP',
    unlock: introAccess,
    nodes: sceneNodes.estateHub,
    reportTitle: '家产巡览',
    reportSubtitle: '家产不是一串数字，而是族人共同生活的底座。',
  },
  {
    id: 'martial',
    title: '演武场',
    subtitle: '武试、晨练与家族护持',
    assetKey: 'bg-martial',
    placeholderLabel: 'MARTIAL MAP',
    unlock: (state) => {
      const unlocked = isSystemUnlocked(state, 'sword') || (state.industries.martialHall?.level ?? 0) > 0;
      return unlocked ? alwaysOpen : { ok: false, message: '先建成一级武馆，或满足武试系统的开启条件。' };
    },
    nodes: sceneNodes.martial,
    reportTitle: '演武巡览',
    reportSubtitle: '把人物的坚持与家族的护持放到同一张图里。',
  },
  {
    id: 'garden',
    title: '药园',
    subtitle: '药圃、医舍与家族健康',
    assetKey: 'bg-garden-map',
    placeholderLabel: 'GARDEN MAP',
    unlock: (state) => {
      const unlocked = isSystemUnlocked(state, 'garden') || state.medicine > 0 || (state.industries.clinic?.level ?? 0) > 0;
      return unlocked ? alwaysOpen : { ok: false, message: '先获得药园契机，或建成一级医馆。' };
    },
    nodes: sceneNodes.garden,
    reportTitle: '药园巡览',
    reportSubtitle: '健康、照料和长久生活都从这里生根。',
  },
  {
    id: 'market',
    title: '集市',
    subtitle: '商路、货栈与家族交换',
    assetKey: 'bg-market',
    placeholderLabel: 'MARKET MAP',
    unlock: (state) => {
      const unlocked = isSystemUnlocked(state, 'market') || (state.industries.shop?.level ?? 0) > 0;
      return unlocked ? alwaysOpen : { ok: false, message: '先建成一级商铺，或满足市集系统的开启条件。' };
    },
    nodes: sceneNodes.market,
    reportTitle: '集市巡览',
    reportSubtitle: '让银钱流动，也让新的关系有机会被遇见。',
  },
  {
    id: 'wilderness',
    title: '山野河谷',
    subtitle: '远行、遭遇与族人在外的足迹',
    assetKey: 'bg-wilderness',
    placeholderLabel: 'WILDERNESS MAP',
    unlock: introAccess,
    nodes: sceneNodes.wilderness,
    reportTitle: '山野巡览',
    reportSubtitle: '离家越远，归来的意义越清楚。',
  },
  {
    id: 'ferry',
    title: '渡口',
    subtitle: '水路、传信与远行回响',
    assetKey: 'bg-ferry',
    placeholderLabel: 'FERRY MAP',
    unlock: introAccess,
    nodes: sceneNodes.ferry,
    reportTitle: '渡口巡览',
    reportSubtitle: '在出发与归来之间，给家族留一处等待的地方。',
  },
];

const definitionsById = new Map(sceneDefinitions.map((definition) => [definition.id, definition]));

export function getSceneMapDefinition(sceneId: DedicatedSceneId): SceneMapDefinition {
  return definitionsById.get(sceneId) ?? sceneDefinitions[0];
}

export function sceneMapAccess(state: FamilyState, sceneId: DedicatedSceneId): SceneMapAccess {
  return getSceneMapDefinition(sceneId).unlock(state);
}

export function ensureSceneState(state: FamilyState, sceneId: DedicatedSceneId): SceneState {
  state.sceneStates ??= {};
  const existing = state.sceneStates[sceneId];
  if (existing) return existing;
  const created: SceneState = {
    sceneId,
    visitCount: 0,
    lastVisitedAt: null,
    lastVisitedYear: null,
    activeEventId: null,
    resolvedEventIds: [],
    visibleFlags: [],
    relationshipNpcIds: [],
  };
  state.sceneStates[sceneId] = created;
  return created;
}

export function visitScene(state: FamilyState, sceneId: DedicatedSceneId): SceneState {
  const scene = ensureSceneState(state, sceneId);
  const npc = ensureSceneNpcRelationship(state, sceneId);
  if (!scene.relationshipNpcIds.includes(npc.id)) {
    scene.relationshipNpcIds = [...scene.relationshipNpcIds, npc.id].slice(-12);
  }
  scene.visitCount += 1;
  scene.lastVisitedAt = Date.now();
  scene.lastVisitedYear = state.year;
  return scene;
}

export function sceneMapState(state: FamilyState, sceneId: DedicatedSceneId): SceneState {
  return ensureSceneState(state, sceneId);
}

export function sceneMapSummary(state: FamilyState, sceneId: DedicatedSceneId): string {
  const scene = sceneMapState(state, sceneId);
  const lastVisit = scene.lastVisitedYear === null ? '尚未正式踏入' : `最近一次为第 ${scene.lastVisitedYear} 年`;
  const flags = scene.visibleFlags.length > 0 ? ` · 已显现 ${scene.visibleFlags.length} 个线索` : '';
  return `到访 ${scene.visitCount} 次 · ${lastVisit}${flags}`;
}
