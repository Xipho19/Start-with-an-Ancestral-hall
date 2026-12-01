import {
  applyResourceDelta,
  COURT_DEPARTMENT_IDS,
  COURT_FACTION_IDS,
  OFFICIAL_INFLUENCE,
  courtFactionAttitudeOf,
  getMember,
  globalActionPowerOf,
  livingMembers,
  spendGlobalActionPower,
  type CourtClue,
  type CourtCrisisStage,
  type CourtDepartmentId,
  type CourtDepartmentState,
  type CourtFactionId,
  type CourtFactionNodeState,
  type CourtNetworkRelation,
  type CourtPlotState,
  type CourtPostId,
  type CourtState,
  type FamilyMember,
  type FamilyState,
} from './data';
import { courtEndedGuard, maybeReopenCareer, prepareCourtSystemsYear } from './courtSystems';
import { allyPromotionBonus, noteAllyPromotion } from './courtPlanV2';

export type CourtNodeId =
  | '朝堂'
  | '吏部值房'
  | '户部银库'
  | '都察院'
  | '文渊阁'
  | '权贵府邸';
export type CourtActionId =
  | '上疏'
  | '举荐'
  | '查账'
  | '结交'
  | '退让'
  | '保举家族子弟'
  | '办部务'
  | '探听消息'
  | '交换案卷'
  | '保护证人'
  | '培养门生'
  | '断尾保族';
export type CourtPlotActionId =
  | '筹集军需'
  | '联络勋贵'
  | '收买清议'
  | '稳住地方'
  | '伪造名分'
  | '隐藏线索'
  | '择时起事'
  | '请罪退隐';
export type HighOfficeActionId =
  | '安抚盟友'
  | '提交自证'
  | '收束门生'
  | '断尾保族'
  | '暗中布局';

export interface CourtChoice {
  id: string;
  label: string;
  detail: string;
  silverCost?: number;
}

const COURT_ACTION_COSTS: Partial<Record<CourtActionId, number>> = {
  上疏: 6,
  举荐: 8,
  查账: 10,
  结交: 10,
  退让: 0,
  保举家族子弟: 12,
  办部务: 5,
  探听消息: 6,
  交换案卷: 8,
  保护证人: 12,
  培养门生: 10,
  断尾保族: 8,
};

export function courtActionCost(action: CourtActionId): number {
  return COURT_ACTION_COSTS[action] ?? 0;
}

export interface CourtEventDef {
  id: string;
  node: CourtNodeId;
  title: string;
  body: string;
  when: (state: FamilyState, official: FamilyMember | undefined) => boolean;
  choices: CourtChoice[];
}

export interface CourtResult {
  ok: boolean;
  message: string;
  event?: CourtEventDef;
  usedGlobal?: boolean;
}

export interface CourtFactionView {
  id: CourtFactionId;
  label: string;
  standing: number;
  strength: number;
  attitude: number;
  foothold: number;
  debt: number;
  relation: CourtNetworkRelation;
  focus: string;
  representative: string;
}

export interface CourtForceMapView {
  familyInfluence: number;
  supportCoverage: number;
  isolationLevel: number;
  visibility: number;
  factions: CourtFactionView[];
  edges: Array<{
    fromId: string;
    toId: string;
    relation: CourtNetworkRelation;
    strength: number;
    hidden: boolean;
  }>;
}

export interface CourtOfficeOption {
  id: string;
  department: CourtDepartmentId;
  post: CourtPostId;
  label: string;
  detail: string;
  authority: number;
  locked: boolean;
}

const FACTIONS: CourtFactionId[] = [...COURT_FACTION_IDS];

const FACTION_FOCUS: Record<CourtFactionId, string> = {
  宫廷: '皇权、内廷与圣眷',
  清议: '台谏、名声与公论',
  勋贵: '军功、边防与武勋',
  财赋: '税粮、漕运与国库',
  门生: '科举、馆阁与士林',
  地方: '督抚、州县与民望',
};

const FACTION_REPRESENTATIVES: Record<CourtFactionId, string> = {
  宫廷: '司礼近侍',
  清议: '台谏领袖',
  勋贵: '边军勋帅',
  财赋: '户部度支',
  门生: '馆阁学士',
  地方: '督抚盟首',
};

const DEPARTMENT_META: Record<CourtDepartmentId, {
  faction: CourtFactionId;
  career: '文官' | '财赋' | '军务' | '刑名' | '礼学' | '工程';
  authority: number;
  detail: string;
}> = {
  吏部: { faction: '门生', career: '文官', authority: 16, detail: '掌铨选与升黜，最容易改变朝中人事版图。' },
  户部: { faction: '财赋', career: '财赋', authority: 18, detail: '掌税粮与国库，收益高但账目最容易留下证据。' },
  礼部: { faction: '门生', career: '礼学', authority: 12, detail: '掌礼制、科举与名分，适合经营门生与清名。' },
  兵部: { faction: '勋贵', career: '军务', authority: 20, detail: '掌军籍与调度，行动力高但会被军方盯紧。' },
  刑部: { faction: '清议', career: '刑名', authority: 17, detail: '掌刑名与审案，能查证也会吸引仇怨。' },
  工部: { faction: '地方', career: '工程', authority: 11, detail: '掌河工营造，能换民望，但工程账目跨度长。' },
  都察院: { faction: '清议', career: '刑名', authority: 22, detail: '掌弹劾与监察，是清议阵营的锋刃。' },
  政事堂: { faction: '宫廷', career: '文官', authority: 28, detail: '统筹政务议程，离皇权近，也最怕孤立。' },
  枢密院: { faction: '勋贵', career: '军务', authority: 27, detail: '统筹军令与边报，能扶危局也能掀起兵变疑云。' },
  内廷: { faction: '宫廷', career: '文官', authority: 24, detail: '掌内廷传达与密诏，圣眷起落会直接反映在此。' },
  翰林院: { faction: '门生', career: '礼学', authority: 14, detail: '掌诏诰与学术，适合累积门生和名望。' },
  地方督抚: { faction: '地方', career: '文官', authority: 21, detail: '掌一方军政民政，能养民望，也会形成独立山头。' },
};

const POST_AUTHORITY: Record<CourtPostId, number> = {
  主事: 5,
  郎中: 9,
  侍郎: 15,
  尚书: 23,
  御史: 11,
  都御史: 20,
  中书: 17,
  枢密使: 27,
  内廷近侍: 22,
  丞相: 34,
  首辅: 42,
};

const POST_LABEL: Record<CourtPostId, string> = {
  主事: '主事',
  郎中: '郎中',
  侍郎: '侍郎',
  尚书: '尚书',
  御史: '御史',
  都御史: '都御史',
  中书: '中书',
  枢密使: '枢密使',
  内廷近侍: '内廷近侍',
  丞相: '丞相',
  首辅: '首辅',
};

const CRISIS_LABEL: Record<CourtCrisisStage, string> = {
  none: '暂无危机',
  warning: '风向异常',
  isolated: '孤立无援',
  investigation: '奉诏查问',
  confiscation: '抄家裁决',
};

function clamp(value: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, Math.round(value)));
}

const COURT_RANK_NUMBERS: Record<string, number> = {
  一品: 1,
  二品: 2,
  三品: 3,
  四品: 4,
  五品: 5,
  六品: 6,
  七品: 7,
  八品: 8,
  九品: 9,
};

// 品级数字越小越高；晋升只能逐级进行，避免低品官员直接跳到一品。
const COURT_RANK_ORDER = ['九品', '八品', '七品', '六品', '五品', '四品', '三品', '二品', '一品'];
const COURT_PROMOTION_REQUIREMENTS: Record<string, { score: number; merit: number }> = {
  八品: { score: 12, merit: 6 },
  七品: { score: 18, merit: 12 },
  六品: { score: 28, merit: 18 },
  五品: { score: 40, merit: 26 },
  四品: { score: 56, merit: 34 },
  三品: { score: 76, merit: 44 },
  二品: { score: 110, merit: 60 },
  一品: { score: 155, merit: 80 },
};

function rankNumber(rank: string | null): number {
  if (!rank) return 99;
  if (COURT_RANK_NUMBERS[rank]) return COURT_RANK_NUMBERS[rank];
  const value = Number(rank.replace(/[^0-9]/g, ''));
  return Number.isFinite(value) && value > 0 ? value : 99;
}

function relationForStanding(standing: number, revealed = true): CourtNetworkRelation {
  if (!revealed) return 'unknown';
  if (standing >= 18) return 'support';
  if (standing <= -18) return 'hostile';
  return 'neutral';
}

function ensureCourtModel(state: FamilyState): CourtState | undefined {
  const court = state.court;
  if (!court) return undefined;
  court.factionStanding ??= {} as CourtState['factionStanding'];
  court.departments ??= {} as Record<CourtDepartmentId, CourtDepartmentState>;
  court.factionNodes ??= {} as Record<CourtFactionId, CourtFactionNodeState>;
  court.networkEdges ??= [];
  court.clues ??= [];
  court.activePlots ??= [];
  court.highOfficeCrisis ??= {
    stage: 'none',
    yearsAtRisk: 0,
    replacementCandidateId: null,
    investigationDepartment: null,
    reason: '',
  };
  for (const faction of FACTIONS) {
    if (!Number.isFinite(court.factionStanding[faction])) court.factionStanding[faction] = 0;
    court.factionNodes[faction] ??= {
      strength: 50,
      attitude: court.factionStanding[faction],
      foothold: 25,
      debt: 0,
      revealed: true,
      focus: FACTION_FOCUS[faction],
      representative: FACTION_REPRESENTATIVES[faction],
    };
    const node = court.factionNodes[faction];
    if (!Number.isFinite(node.attitude)) node.attitude = court.factionStanding[faction];
    // 旧档兼容：早期版本只写 factionStanding，节点关系仍是默认 0，此时用镜像值回填。
    // 之后派系关系以 factionNodes.attitude 为唯一权威，factionStanding 仅作为旧字段镜像。
    if (node.attitude === 0 && court.factionStanding[faction] !== 0) {
      node.attitude = court.factionStanding[faction];
    }
    court.factionStanding[faction] = node.attitude;
    court.factionDriftYear ??= 0;
  }
  court.militaryPower = clamp(court.militaryPower ?? 0, 0, 100);
  court.usurpYear ??= 0;
  for (const department of COURT_DEPARTMENT_IDS) {
    court.departments[department] ??= {
      reputation: 0,
      vacancy: 0,
      factionPressure: 0,
    };
  }
  court.courtActionCap = clamp(court.courtActionCap || 2, 2, 5);
  court.courtActionPoints = clamp(court.courtActionPoints ?? 0, 0, court.courtActionCap);
  court.familyCourtInfluence = clamp(court.familyCourtInfluence ?? 0);
  court.supportCoverage = clamp(court.supportCoverage ?? 0);
  court.isolationLevel = clamp(court.isolationLevel ?? 0);
  court.familyVisibility = clamp(court.familyVisibility ?? 0);
  // 旧档缺失：可见度修正项默认 0。
  court.visibilityModifier = clamp(court.visibilityModifier ?? 0, -60, 60);
  // 旧档兼容：已经定了部门却没写路数的官员，按部门补一份，
  // 否则任职布局会长期显示「未定路数」，派差加成也算不出来。
  state.members.forEach((member) => {
    if (!member.courtDepartment || member.courtCareer) return;
    const meta = DEPARTMENT_META[member.courtDepartment];
    if (meta) member.courtCareer = meta.career;
  });
  return court;
}

function postAuthority(member: FamilyMember | undefined): number {
  return member?.courtPost ? (POST_AUTHORITY[member.courtPost] ?? 0) : 0;
}

/**
 * 行动造成的「家族可见度」增减。
 *
 * 可见度是派生值（由影响力、朝望、风险算出），但很多行动需要表达
 * 「这次出手让家族更显眼 / 更低调」。旧实现直接写 court.familyVisibility，
 * 随后 syncCourtNetwork() 整块重算，把这些增减全部抹掉（实测 38 − 12 仍是 38）。
 * 现在统一改成「派生基础值 + 修正项」：行动只动修正项，
 * 修正项每年向 0 回落 25%，既保证立刻生效，也不会无限累积。
 */
export function changeVisibility(court: CourtState, delta: number): void {
  court.visibilityModifier = clamp((court.visibilityModifier ?? 0) + delta, -60, 60);
}

function highOfficeMember(state: FamilyState): FamilyMember | undefined {
  return activeCourtOfficials(state).find((member) => member.courtPost === '首辅' || member.courtPost === '丞相');
}

function seedCourtClues(court: CourtState): void {
  const seed: CourtClue[] = [
    {
      id: 'ledger',
      title: '漕运重复支出账页',
      source: '户部旧案',
      reliability: 58,
      verified: false,
      tags: ['财赋', '账目', '亏空'],
      relatedFaction: '财赋',
      consequence: '查证后可降低一次财赋亏空带来的风险。',
    },
    {
      id: 'border-report',
      title: '边关急报与驿站回文',
      source: '兵部边报',
      reliability: 64,
      verified: false,
      tags: ['勋贵', '边防', '军报'],
      relatedFaction: '勋贵',
      consequence: '查证后可避免一次被夸大的征调。',
    },
    {
      id: 'inner-edict',
      title: '内廷未署名口谕',
      source: '宫门传闻',
      reliability: 42,
      verified: false,
      tags: ['宫廷', '密诏', '储位'],
      relatedFaction: '宫廷',
      consequence: '查证后可获得一次与内廷交涉的筹码。',
    },
  ];
  seed.forEach((clue) => {
    if (!court.clues.some((item) => item.id === clue.id)) court.clues.push(clue);
  });
}

function syncCourtNetwork(state: FamilyState): void {
  const court = ensureCourtModel(state);
  if (!court) return;
  const officials = activeCourtOfficials(state);
  const influence = officials.reduce((sum, member) => (
    sum + member.officialInfluence + (member.courtMerit ?? 0) * 0.45 + postAuthority(member) * 2
  ), 0);
  const authority = officials.reduce((max, member) => Math.max(max, postAuthority(member)), 0);
  court.familyCourtInfluence = clamp(
    influence / 4 + court.courtCapital / 25 + authority,
    0,
    100,
  );
  court.familyVisibility = clamp(
    influence / 5 + court.courtCapital / 35 + court.courtRisk * 0.25 + (court.visibilityModifier ?? 0),
    0,
    100,
  );
  const positiveStanding = FACTIONS.reduce((sum, faction) => (
    sum + Math.max(0, court.factionStanding[faction])
  ), 0);
  const supportFromMembers = officials.reduce((sum, member) => (
    sum + Math.max(0, (member.courtLoyalty ?? 50) - 35) / 6
  ), 0);
  court.supportCoverage = clamp(positiveStanding * 0.7 + supportFromMembers + court.familyCourtInfluence * 0.28);
  court.isolationLevel = clamp(
    100 - court.supportCoverage + Math.max(0, court.courtRisk - 60) * 0.45 - court.familyCourtInfluence * 0.18,
  );
  FACTIONS.forEach((faction) => {
    const node = court.factionNodes[faction];
    // 关系以节点为权威，只把节点值镜像回旧字段；不要反向用默认 0 覆盖真实关系。
    court.factionStanding[faction] = node.attitude;
    node.revealed = true;
    node.focus = FACTION_FOCUS[faction];
    node.representative = FACTION_REPRESENTATIVES[faction];
  });
  driftFactionStrength(court);
  court.networkEdges = FACTIONS.map((faction) => ({
    fromId: 'family',
    toId: `faction:${faction}`,
    // 连线关系与势力图用同一个有效态度，避免「图上显示支持、连线却是中立」。
    relation: relationForStanding(courtFactionAttitudeOf(state, faction)),
    strength: clamp(Math.abs(court.factionNodes[faction].attitude) + court.factionNodes[faction].foothold),
    hidden: false,
  }));
}

/**
 * 派系势力每年只漂移一次，并朝目标值缓慢靠拢。
 * 旧实现写在 syncCourtNetwork() 里，每次打开皇城界面都会复利叠加，几年内所有派系都会顶到 100。
 */
function driftFactionStrength(court: CourtState): void {
  if (court.factionDriftYear === court.year) return;
  court.factionDriftYear = court.year;
  FACTIONS.forEach((faction) => {
    const node = court.factionNodes[faction];
    if (!Number.isFinite(node.strength)) node.strength = 50;
    const target = clamp(52 + node.foothold * 0.3 + node.attitude * 0.12, 20, 92);
    const step = clamp((target - node.strength) * 0.3, -4, 4);
    node.strength = clamp(node.strength + step);
  });
}

function calculateCourtActionCap(state: FamilyState): number {
  const court = ensureCourtModel(state);
  if (!court) return 2;
  const official = courtOfficial(state);
  if (!official) return 2;

  // 行动力按权力台阶解锁，不把低位官员的零碎数值直接换成大量行动。
  // 2 点是皇城基础配额；3/4/5 点分别对应中高品级、稳定朝局和首辅/丞相级势力。
  const rank = rankNumber(official.officialRank);
  const authority = postAuthority(official);
  let cap = 2;
  if (rank <= 5 || authority >= 15) cap = 3;
  if (
    cap >= 3
    && (rank <= 3 || authority >= 23)
    && (court.familyCourtInfluence >= 35 || court.supportCoverage >= 28)
  ) {
    cap = 4;
  }
  if (
    cap >= 4
    && (rank <= 1 || authority >= 34)
    && court.familyCourtInfluence >= 65
    && court.supportCoverage >= 45
  ) {
    cap = 5;
  }
  return clamp(cap, 2, 5);
}

export function activeCourtOfficials(state: FamilyState): FamilyMember[] {
  return livingMembers(state)
    .filter((member) => Boolean(member.officialRank) && !member.retired && !member.inPalace)
    .sort((a, b) => rankNumber(a.officialRank) - rankNumber(b.officialRank)
      || b.officialInfluence - a.officialInfluence
      || b.insight - a.insight
      || a.id - b.id);
}

export function courtOfficial(state: FamilyState): FamilyMember | undefined {
  return activeCourtOfficials(state)[0]
    ?? state.members
      .filter((member) => member.alive && Boolean(member.officialRank))
      .sort((a, b) => rankNumber(a.officialRank) - rankNumber(b.officialRank) || a.id - b.id)[0];
}

export function courtUnlockIfEligible(state: FamilyState): boolean {
  const court = ensureCourtModel(state);
  if (!court) return false;
  if (!court.unlocked && state.members.some((member) => member.alive && Boolean(member.officialRank))) {
    court.unlocked = true;
    state.eventHistory.unshift(`第${state.year}年，族中官员入朝，皇城地图与朝局簿正式开启。`);
    return true;
  }
  return court.unlocked;
}

export function canAccessCourt(state: FamilyState): { ok: boolean; message: string } {
  const court = ensureCourtModel(state);
  if (!court || !court.unlocked) return { ok: false, message: '族中尚无入品官员，皇城仍在家族视野之外。' };
  if (!courtOfficial(state) && court.courtCapital <= 0) {
    return { ok: false, message: '旧臣与门生故吏的线索已经断了，需有在世官员或保留朝望后才能继续朝局。' };
  }
  return { ok: true, message: '' };
}

function changeFaction(court: CourtState, faction: CourtFactionId, delta: number): void {
  const node = court.factionNodes[faction];
  const next = clamp((node?.attitude ?? court.factionStanding[faction]) + delta, -100, 100);
  if (node) node.attitude = next;
  court.factionStanding[faction] = next;
}

function availableSilver(state: FamilyState, amount: number): boolean {
  return state.silver >= amount;
}

function addConsequence(
  court: CourtState,
  id: string,
  dueYear: number,
  text: string,
  patch: Partial<Pick<CourtState, 'courtCapital' | 'imperialTrust' | 'courtRisk' | 'policyMomentum'>> & { influence?: number; silver?: number } = {},
): void {
  court.pendingConsequences.push({
    id,
    dueYear,
    text,
    courtCapital: patch.courtCapital,
    imperialTrust: patch.imperialTrust,
    courtRisk: patch.courtRisk,
    policyMomentum: patch.policyMomentum,
    influence: patch.influence,
    silver: patch.silver,
  });
}

function applyConsequences(state: FamilyState): string[] {
  const court = state.court!;
  const due = court.pendingConsequences.filter((item) => item.dueYear <= state.year);
  court.pendingConsequences = court.pendingConsequences.filter((item) => item.dueYear > state.year);
  const lines: string[] = [];
  due.forEach((item) => {
    // 确定性概率：同一后果、同一年永远得到同一结果，读档不会刷出不同结局。
    if (Number.isFinite(item.chance) && item.chance! < 100) {
      let hash = 17;
      const seed = `${item.id}:${state.year}`;
      for (let i = 0; i < seed.length; i += 1) hash = (hash * 37 + seed.charCodeAt(i)) % 10007;
      if (hash % 100 >= Math.max(0, Math.min(100, item.chance!))) return;
    }
    court.courtCapital = clamp(court.courtCapital + (item.courtCapital ?? 0), 0, 1000);
    court.imperialTrust = clamp(court.imperialTrust + (item.imperialTrust ?? 0));
    court.courtRisk = clamp(court.courtRisk + (item.courtRisk ?? 0));
    court.policyMomentum = clamp(court.policyMomentum + (item.policyMomentum ?? 0));
    court.imperialSuspicion = clamp(court.imperialSuspicion + (item.suspicion ?? 0));
    if (item.achievement && item.achievementDelta) {
      court.achievements[item.achievement] = clamp(
        court.achievements[item.achievement] + item.achievementDelta,
      );
    }
    // 门生案发率加成：到期后果累加进本年 bonus，由 settleProteges 读取。
    if (item.protegeRisk) {
      court.protegeRiskBonus = clamp(court.protegeRiskBonus + item.protegeRisk, 0, 100);
    }
    if (item.faction) {
      Object.entries(item.faction).forEach(([faction, delta]) => {
        const node = court.factionNodes[faction as CourtFactionId];
        if (!node) return;
        node.attitude = clamp(node.attitude + Number(delta), -100, 100);
        court.factionStanding[faction as CourtFactionId] = node.attitude;
      });
    }
    if (item.influence) applyResourceDelta(state, { influence: item.influence });
    if (item.silver) applyResourceDelta(state, { silver: item.silver });
    state.eventHistory.unshift(`第${state.year}年，朝局后续：${item.text}`);
    lines.push(item.text);
  });
  return lines;
}

const COURT_EVENTS: CourtEventDef[] = [
  {
    id: 'disaster-relief',
    node: '朝堂',
    title: '灾年赈济',
    body: '北地连月少雨，州县请求开仓。朝中争论的是救民与保库的先后，任何一边都不肯承认代价会落到自己头上。',
    when: (state) => state.year >= 2,
    choices: [
      { id: 'grain', label: '主张开仓拨粮', detail: '清议与民望上升，财赋阵营会要求后续补账。', silverCost: 24 },
      { id: 'tax', label: '先减税再缓赈', detail: '政策推进较慢，减少地方反弹，但需要承担朝廷不满。', silverCost: 8 },
      { id: 'treasury', label: '坚持保全国库', detail: '短期风险最低，百姓与清议会记住这次取舍。', silverCost: 4 },
    ],
  },
  {
    id: 'border-report',
    node: '朝堂',
    title: '边报真假',
    body: '边关急报称敌骑越境，军报的数字却比往年夸张。贸然主战会耗费军饷，拖延查证又可能错过战机。',
    when: (state, official) => state.year >= 3 && Boolean(official),
    choices: [
      { id: 'verify', label: '请兵部复核军报', detail: '以时间换准确，勋贵不满，但能降低被假报牵着走的风险。', silverCost: 6 },
      { id: 'defend', label: '支持先行备战', detail: '提升军务影响，若判断错误会增加朝局风险。', silverCost: 18 },
      { id: 'neutral', label: '请各方先保留意见', detail: '不急于站队，政策推进下降，风险略降。', silverCost: 3 },
    ],
  },
  {
    id: 'accounts',
    node: '吏部值房',
    title: '户部亏空',
    body: '一份地方漕运账目出现多年重复支出。查下去会碰到有靠山的中层官吏，压下去则等于让亏空继续生长。',
    when: (state, official) => state.year >= 4 && Boolean(official) && Boolean(official && official.insight >= 45),
    choices: [
      { id: 'expose', label: '照实上呈', detail: '清议上升、风险增加，三年内可能收到查账回报。', silverCost: 10 },
      { id: 'quiet', label: '先留证据再缓报', detail: '保护自身退路，暂不扩大冲突，但政策推进停滞。', silverCost: 5 },
      { id: 'trade', label: '以账换人情', detail: '财赋阵营短期让步，清名受损，换来一笔现实资源。', silverCost: 8 },
    ],
  },
  {
    id: 'impeachment',
    node: '吏部值房',
    title: '御史弹劾',
    body: '御史以“结党营私”弹劾族中官员。案子未必坐实，但弹劾本身已经让同僚开始重新估量这家人的分量。',
    when: (state, official) => state.year >= 5 && Boolean(official) && state.court!.courtRisk >= 35,
    choices: [
      { id: 'defend', label: '据实自辩', detail: '需要官员谋略与品行撑住证词，成功则朝望上升，失败会加重风险。', silverCost: 8 },
      { id: 'ask', label: '请清议名士作证', detail: '清议关系较好时可把危机变成声望。', silverCost: 12 },
      { id: 'retreat', label: '暂退一步认领失察', detail: '降低风险与圣眷损失，官员短期难获升迁。', silverCost: 3 },
    ],
  },
  {
    id: 'reform',
    node: '朝堂',
    title: '新法争论',
    body: '朝廷准备调整地方征收与军粮转运。改革能解决积弊，也会让旧有受益者失去确定的好处。',
    when: (state, official) => state.year >= 6 && Boolean(official) && state.court!.courtCapital >= 15,
    choices: [
      { id: 'people', label: '以民生为先', detail: '提升清议与政策推进，财赋阵营会观察你的执行力。', silverCost: 12 },
      { id: 'finance', label: '以财赋为先', detail: '提升财政效率，清议会要求配套的减免与监督。', silverCost: 10 },
      { id: 'stability', label: '以稳定为先', detail: '圣眷最稳，但改革速度会变慢。', silverCost: 6 },
    ],
  },
  {
    id: 'succession',
    node: '权贵府邸',
    title: '储位风声',
    body: '宫门内外开始流传关于储位的猜测。现在站队能换来短期资源，也会把家族写进别人争斗的账簿。',
    when: (state) => state.year >= 12 && state.court!.courtCapital >= 40 && state.court!.imperialTrust >= 45,
    choices: [
      { id: 'neutral', label: '守住中立', detail: '圣眷稳定，朝望增长有限，降低被卷入党争的可能。', silverCost: 5 },
      { id: 'mediate', label: '推动各方缓和', detail: '需要至少两方关系不低于 10，成功会形成长期政策空间。', silverCost: 12 },
      { id: 'support', label: '暗中支持一方', detail: '高风险高收益，失败会让朝望与圣眷同时受损。', silverCost: 20 },
    ],
  },
  {
    id: 'ministry-vacancy',
    node: '吏部值房',
    title: '六部缺额',
    body: '几处要职同时空缺，吏部拿着名册等各方递话。补得太快会被说成结党，拖得太久则让政务停摆。',
    when: (state, official) => state.year >= 2 && Boolean(official),
    choices: [
      { id: 'merit', label: '按功绩递补', detail: '门生与清议上升，家族可获得一条公开任用记录。', silverCost: 6 },
      { id: 'coalition', label: '交换一份盟约', detail: '获得额外人情与支持，但会增加可见度。', silverCost: 8 },
      { id: 'delay', label: '暂缓补缺', detail: '降低短期风险，却让部门空转并减少政策推进。', silverCost: 2 },
    ],
  },
  {
    id: 'six-ministry-coalition',
    node: '朝堂',
    title: '六部合议',
    body: '六部对一项跨部门的新政各有算盘。你可以让他们把分歧写进制度，也可以只求今日通过。',
    when: (state, official) => state.year >= 4 && Boolean(official) && state.court!.familyCourtInfluence >= 12,
    choices: [
      { id: 'rules', label: '把争执写进章程', detail: '推进慢一些，但未来的回响更稳定。', silverCost: 6 },
      { id: 'pass', label: '先过议案再补细则', detail: '政策推进快，后续会留下执行压力。', silverCost: 8 },
      { id: 'split', label: '分拆议题逐件推进', detail: '减少正面冲突，但需要额外行动。', silverCost: 5 },
    ],
  },
  {
    id: 'river-breach',
    node: '朝堂',
    title: '河工决口',
    body: '地方河堤夜间决口，工部和地方督抚互相递责。你手中的一页旧账，可能决定谁先承担后果。',
    when: (state, official) => state.year >= 5 && Boolean(official) && state.court!.courtRisk >= 20,
    choices: [
      { id: 'inspect', label: '派人实地核验', detail: '地方关系会重新洗牌。', silverCost: 16 },
      { id: 'relief', label: '先开仓救灾', detail: '民望与清议上升，财赋会要求后续审计。', silverCost: 20 },
      { id: 'cover', label: '替地方暂压消息', detail: '短期稳住地方，若案卷泄露会加重抄家风险。', silverCost: 8 },
    ],
  },
  {
    id: 'censorship',
    node: '吏部值房',
    title: '台谏清查',
    body: '都察院开始清点各家门生与姻亲往来。家族越有名，越难把人情藏在“偶然相识”之后。',
    when: (state, official) => state.year >= 6 && Boolean(official) && state.court!.familyVisibility >= 25,
    choices: [
      { id: 'open', label: '公开门生名册', detail: '降低暗线暴露，清议会会认可你的透明。', silverCost: 4 },
      { id: 'hide', label: '转移隐秘关系', detail: '保住暗局资源，但会增加案卷暴露。', silverCost: 10 },
      { id: 'counter', label: '反查弹劾者', detail: '需要较高行动力，成功可重写关系网。', silverCost: 14 },
    ],
  },
  {
    id: 'ritual-exam',
    node: '朝堂',
    title: '礼闱取士',
    body: '礼部准备改动取士名额，门生和地方都想把自己的年轻人推上去。你真正能决定的，是把名分给谁。',
    when: (state, official) => state.year >= 7 && Boolean(official) && state.court!.policyMomentum >= 20,
    choices: [
      { id: 'academy', label: '扶持寒门名额', detail: '门生与地方上升，勋贵会认为你在改写旧秩序。', silverCost: 12 },
      { id: 'family', label: '保举家族子弟', detail: '立即提升家族影响，但会增加可见度。', silverCost: 20 },
      { id: 'balance', label: '三方各留名额', detail: '收益平均，关系网更容易形成中立节点。', silverCost: 8 },
    ],
  },
  {
    id: 'inner-edict',
    node: '权贵府邸',
    title: '内廷密诏',
    body: '一纸没有印玺的口谕从宫门内传出，要求你“识时务”。它可能是试探，也可能是有人借皇权的名义试探。',
    when: (state, official) => state.year >= 8 && Boolean(official) && state.court!.imperialTrust >= 35,
    choices: [
      { id: 'verify', label: '先查印信与传递链', detail: '降低被假诏牵着走的风险，但宫廷关系会变冷。', silverCost: 5 },
      { id: 'obey', label: '按口谕先行办理', detail: '圣眷短期上升，案卷与可见度也会增加。', silverCost: 15 },
      { id: 'refuse', label: '以无诏不行回绝', detail: '保住制度底线，可能触发内廷报复。', silverCost: 2 },
    ],
  },
];

export function courtEvents(): CourtEventDef[] {
  return COURT_EVENTS;
}

export function courtEvent(state: FamilyState): CourtEventDef | undefined {
  const id = state.court?.activeEventIds[0];
  return id ? COURT_EVENTS.find((event) => event.id === id) : undefined;
}

function resolvedThisYear(resolvedEventIds: string[], year: number): boolean {
  return resolvedEventIds.some((id) => id.endsWith(`:${year}`));
}

function clearStaleCourtEvent(state: FamilyState): void {
  const court = state.court!;
  const event = courtEvent(state);
  const official = activeCourtOfficials(state)[0];
  if (!event || event.when(state, official)) return;
  court.activeEventIds = [];
  court.activeCrisisId = null;
  court.resolvedEventIds = [...court.resolvedEventIds, `${event.id}:${state.year}`].slice(-120);
  court.lastReport = `朝局「${event.title}」暂缓后已随时局变化，本年不再占用朝局行动。`;
  state.eventHistory.unshift(`第${state.year}年，朝局「${event.title}」未处理，随时局变化暂告一段落。`);
}

function chooseCourtEvent(state: FamilyState, official: FamilyMember | undefined): void {
  const court = state.court!;
  if (court.activeEventIds.length || !official) return;
  if (resolvedThisYear(court.resolvedEventIds, state.year)) return;
  const candidates = COURT_EVENTS.filter((event) =>
    event.when(state, official)
    && !court.resolvedEventIds.includes(`${event.id}:${state.year}`),
  );
  if (!candidates.length) return;
  const event = candidates[(state.year + (official.id ?? 0) + court.resolvedEventIds.length) % candidates.length];
  court.activeEventIds = [event.id];
  court.activeCrisisId = event.id;
}

export function prepareCourtYear(state: FamilyState): void {
  const model = ensureCourtModel(state);
  if (!model) return;
  courtUnlockIfEligible(state);
  if (!model.unlocked) return;
  const court = model;
  // 落幕那一代已经不在其位、族中又有新入品的官员时，先重开朝局再走正常年度流程。
  maybeReopenCareer(state);
  // 仕途落幕后皇城转为只读：不再重置行动力、不再承接后果、不再生成新事件。
  // 结局本身由 prepareCourtSystemsYear 结算一次，之后所有年度钩子都必须幂等。
  if (court.ending) return;
  const official = activeCourtOfficials(state)[0];
  clearStaleCourtEvent(state);
  if (court.year !== state.year) {
    court.year = state.year;
    court.protegeRiskBonus = 0; // 年度重置：到期后果在 applyConsequences 内重新累加
    // 派系交易额度是「每年每条线 12 点」，跨年必须清零。
    // 旧实现只累加、从不清零，实际变成一辈子一次，与界面「本年交易额度 x/12」矛盾。
    court.tradeYearGain = {};
    court.tradeYear = state.year;
    // 本次行动造成的可见度修正只在当下一段时间里成立，每年衰减 25%（四舍五入，永不无限累积）。
    const carriedModifier = Math.round((court.visibilityModifier ?? 0) * 0.75);
    court.visibilityModifier = Math.abs(carriedModifier) < 1 ? 0 : carriedModifier;
    syncCourtNetwork(state);
    court.courtActionCap = calculateCourtActionCap(state);
    court.courtActionPoints = court.courtActionCap;
    court.actionUsed = false;
    const followUps = applyConsequences(state);
    court.lastReport = followUps.length
      ? `本年承接了 ${followUps.length} 项旧案后果。`
      : '本年朝局尚无延迟案情结算。';
  } else if (!court.actionUsed && court.courtActionPoints <= 0) {
    syncCourtNetwork(state);
    court.courtActionCap = calculateCourtActionCap(state);
    court.courtActionPoints = court.courtActionCap;
  }
  syncCourtNetwork(state);
  seedCourtClues(court);
  updateHighOfficeCrisis(state);
  chooseCourtEvent(state, official);
  prepareCourtSystemsYear(state);
}

function spendCourtAction(state: FamilyState): CourtResult {
  const court = ensureCourtModel(state)!;
  if (court.courtActionPoints > 0) {
    court.courtActionPoints -= 1;
    court.actionUsed = court.courtActionPoints <= 0;
    return { ok: true, message: '', usedGlobal: false };
  }
  if (spendGlobalActionPower(state)) {
    return { ok: true, message: '', usedGlobal: true };
  }
  return { ok: false, message: '本年皇城行动力已经用尽；可提升官职与朝局支持，或使用已有的全局行动力。' };
}

function refundCourtAction(state: FamilyState, spent: CourtResult): void {
  if (!spent.ok) return;
  if (spent.usedGlobal) {
    state.globalActionPower = globalActionPowerOf(state) + 1;
  } else {
    const court = ensureCourtModel(state)!;
    court.courtActionPoints = Math.min(court.courtActionCap, court.courtActionPoints + 1);
    court.actionUsed = court.courtActionPoints <= 0;
  }
}

export function resolveCourtChoice(state: FamilyState, choiceId: string): CourtResult {
  const access = canAccessCourt(state);
  if (!access.ok) return access;
  const ended = courtEndedGuard(state);
  if (ended) return ended;
  prepareCourtYear(state);
  const court = state.court!;
  const event = courtEvent(state);
  const official = activeCourtOfficials(state)[0];
  if (!event || !official) return { ok: false, message: '当前没有可由在世官员承接的朝局案件。' };
  const choice = event.choices.find((item) => item.id === choiceId);
  if (!choice) return { ok: false, message: '这项朝局选择已经失效，请重新打开皇城。' };
  const silverCost = choice.silverCost ?? 0;
  if (state.silver < silverCost) {
    return { ok: false, message: `${choice.label}需要 ${silverCost} 银，当前银钱不足，不能先动用皇城行动力。` };
  }
  const spent = spendCourtAction(state);
  if (!spent.ok) return spent;

  let message = '';
  switch (`${event.id}:${choiceId}`) {
    case 'disaster-relief:grain':
      applyResourceDelta(state, { influence: 8 });
      court.courtCapital += 8; court.imperialTrust += 3; court.courtRisk += 5;
      changeFaction(court, '清议', 10); changeFaction(court, '财赋', -6);
      addConsequence(court, 'grain-audit', state.year + 2, '赈粮账目复核通过，先前的拨粮没有被人借机做成亏空。', { courtCapital: 5, imperialTrust: 2 });
      message = '赈粮发出，清议记下了你的名字，但户部也会盯住后续账目。';
      break;
    case 'disaster-relief:tax':
      court.policyMomentum += 6; court.imperialTrust -= 2; court.courtRisk += 2;
      changeFaction(court, '清议', 5); changeFaction(court, '财赋', 3);
      addConsequence(court, 'tax-relief', state.year + 1, '地方减税后税源恢复慢于预期，朝廷要求你补交一份执行评估。', { policyMomentum: -3, courtRisk: 3 });
      message = '减税议案暂入议程，真正的考验在地方执行。';
      break;
    case 'disaster-relief:treasury':
      court.courtRisk = clamp(court.courtRisk - 4); court.imperialTrust += 2;
      changeFaction(court, '财赋', 8); changeFaction(court, '清议', -8);
      message = '你保住了国库，但民间对这次取舍的议论不会马上消失。';
      break;
    case 'border-report:verify':
      court.policyMomentum += 3; court.courtRisk = clamp(court.courtRisk - 5);
      changeFaction(court, '勋贵', -8); changeFaction(court, '清议', 5);
      addConsequence(court, 'border-verification', state.year + 1, '复核发现军报有夸大成分，避免了一次无谓征调。', { courtCapital: 8, imperialTrust: 4 });
      message = '查证请求发出，边关不会因一句急报就被迫押上全部兵力。';
      break;
    case 'border-report:defend':
      applyResourceDelta(state, { influence: 5 });
      court.courtCapital += 6; court.courtRisk += 8; court.imperialTrust += 2;
      changeFaction(court, '勋贵', 10); changeFaction(court, '财赋', -5);
      addConsequence(court, 'border-response', state.year + 1, '边军以备战态势稳住边境，军中记下了家族的支持。', { courtCapital: 7, influence: 12 });
      message = '备战令下达，军务阵营愿意暂时把你视作可合作的人。';
      break;
    case 'border-report:neutral':
      court.policyMomentum = clamp(court.policyMomentum - 4); court.courtRisk = clamp(court.courtRisk - 3);
      message = '你没有抢着替任何一方背书，代价是政策进展慢了一步。';
      break;
    case 'accounts:expose':
      court.courtCapital += 10; court.courtRisk += 12; court.imperialTrust += 1;
      changeFaction(court, '清议', 12); changeFaction(court, '财赋', -12);
      addConsequence(court, 'accounts-return', state.year + 3, '被追查的亏空追回一部分，查账的清名转成了实际朝望。', { courtCapital: 12, influence: 18, courtRisk: -4 });
      message = '账目照实上呈，朝中有人记恨，也有人终于敢把同类问题摆上案头。';
      break;
    case 'accounts:quiet':
      court.policyMomentum = clamp(court.policyMomentum - 4); court.courtRisk = clamp(court.courtRisk - 2);
      addConsequence(court, 'accounts-linger', state.year + 2, '旧账再次被翻出，曾经留下的证据让你免于被完全牵连。', { courtRisk: 5, courtCapital: 2 });
      message = '你把证据留在手里，暂时保住了退路，却没有解决亏空本身。';
      break;
    case 'accounts:trade':
      applyResourceDelta(state, { influence: 10 });
      court.courtCapital += 4; court.courtRisk += 7;
      changeFaction(court, '财赋', 14); changeFaction(court, '清议', -14);
      message = '你换到了一条现实的路，但清议不会把这当成清白。';
      break;
    case 'impeachment:defend': {
      const score = official.insight + official.morality + official.culture;
      if (score >= 165) {
        court.courtCapital += 12; court.imperialTrust += 5; court.courtRisk = clamp(court.courtRisk - 18);
        changeFaction(court, '清议', 8);
        message = `${official.name}据实自辩，弹劾未能坐实，反而让同僚重新认识了他的分寸。`;
      } else {
        court.courtRisk = clamp(court.courtRisk + 15); court.imperialTrust -= 8;
        message = `${official.name}的辩词没能完全打消疑云，家族暂时失去了主动。`;
      }
      break;
    }
    case 'impeachment:ask':
      if (court.factionStanding.清议 >= 10) {
        court.courtRisk = clamp(court.courtRisk - 15); court.courtCapital += 8;
        message = '清议名士愿意只陈事实，弹劾的锋芒因此收住。';
      } else {
        court.courtRisk = clamp(court.courtRisk + 6); court.imperialTrust -= 3;
        message = '清议无人愿意为你担保，花费虽已付出，案情却没有变轻。';
      }
      break;
    case 'impeachment:retreat':
      court.courtRisk = clamp(court.courtRisk - 20); court.imperialTrust -= 4;
      court.courtCapital = clamp(court.courtCapital - 3, 0, 1000);
      message = '你承认失察，保住了家族没有被继续追问，但官员短期内不能再争先。';
      break;
    case 'reform:people':
      court.policyMomentum = clamp(court.policyMomentum + 16); court.courtCapital += 7; court.courtRisk += 6;
      changeFaction(court, '清议', 12); changeFaction(court, '财赋', -5);
      addConsequence(court, 'reform-people', state.year + 2, '民生新法在两地试行，地方反馈比预期稳定。', { courtCapital: 10, imperialTrust: 4, influence: 15 });
      message = '你把改革的第一笔账记在百姓身上，后续执行会决定它是不是空话。';
      break;
    case 'reform:finance':
      court.policyMomentum = clamp(court.policyMomentum + 14); court.courtCapital += 5; court.courtRisk += 4;
      changeFaction(court, '财赋', 12); changeFaction(court, '清议', -4);
      addConsequence(court, 'reform-finance', state.year + 2, '新法让税粮周转更快，但地方请求增加公开核查。', { courtCapital: 8, imperialTrust: 3, courtRisk: 2 });
      message = '财政方案进入试行，账面漂亮只是第一步，地方能否承受才是第二步。';
      break;
    case 'reform:stability':
      court.policyMomentum = clamp(court.policyMomentum + 6); court.imperialTrust += 8; court.courtRisk = clamp(court.courtRisk - 5);
      changeFaction(court, '宫廷', 12);
      message = '你选择先稳住朝局，改革没有停，只是给了各方更长的缓冲。';
      break;
    case 'succession:neutral':
      court.imperialTrust += 4; court.courtRisk = clamp(court.courtRisk - 8); court.courtCapital += 3;
      changeFaction(court, '宫廷', 6);
      message = '你不替任何一方写名帖，暂时保住了家族的回旋余地。';
      break;
    case 'succession:mediate':
      if (FACTIONS.filter((faction) => court.factionStanding[faction] >= 10).length < 2) {
        refundCourtAction(state, spent);
        return { ok: false, message: '至少要有两个阵营愿意听你说话，才谈得上缓和储位风声。' };
      }
      court.policyMomentum += 10; court.courtRisk = clamp(court.courtRisk - 10); court.courtCapital += 10;
      message = '你促成了一次不公开的缓和会面，没人完全满意，却也没人立刻翻桌。';
      break;
    case 'succession:support':
      court.courtRisk = clamp(court.courtRisk + 24); court.courtCapital += 20; court.imperialTrust -= 10;
      changeFaction(court, '宫廷', -12);
      addConsequence(court, 'succession-reckoning', state.year + 2, '储位风声再起，旧日站队被人拿来检验家族是否可靠。', { courtRisk: 18, courtCapital: 8 });
      message = '你押上了家族的名字，短期获利明确，未来也会有人据此向你索取回报。';
      break;
    case 'ministry-vacancy:merit':
      court.policyMomentum += 5; court.courtCapital += 7; changeVisibility(court, 4);
      court.departments.吏部.reputation = clamp(court.departments.吏部.reputation + 10, -100, 100);
      changeFaction(court, '门生', 9); changeFaction(court, '清议', 4);
      message = '你把缺额交给公开功绩，短期少了几分交易空间，却留下了可被门生复述的清名。';
      break;
    case 'ministry-vacancy:coalition':
      changeVisibility(court, 9); court.courtCapital += 10; court.courtRisk += 5;
      changeFaction(court, '门生', 6); changeFaction(court, '宫廷', 4);
      message = '你用一份互相可追责的盟约换来缺额落定，盟友增加，家族也更容易被人看见。';
      break;
    case 'ministry-vacancy:delay':
      court.policyMomentum = clamp(court.policyMomentum - 6); court.courtRisk = clamp(court.courtRisk - 4);
      court.departments.吏部.vacancy = clamp(court.departments.吏部.vacancy + 8, 0, 100);
      message = '你把名册压回案头，暂时没有得罪任何一方，但六部的空转会在年末找回来。';
      break;
    case 'six-ministry-coalition:rules':
      court.policyMomentum += 7; court.courtRisk = clamp(court.courtRisk - 4);
      changeFaction(court, '清议', 5); changeFaction(court, '财赋', 4); changeFaction(court, '地方', 4);
      addConsequence(court, 'six-ministry-rules', state.year + 2, '六部章程开始按你定下的边界执行，旧势力暂时找不到模糊地带。', { courtCapital: 10, policyMomentum: 6 });
      message = '你让各部把争执写进章程，眼前慢了一步，未来少了一笔模糊账。';
      break;
    case 'six-ministry-coalition:pass':
      court.policyMomentum = clamp(court.policyMomentum + 15); court.courtRisk += 10; court.courtCapital += 5;
      changeFaction(court, '宫廷', 5); changeFaction(court, '财赋', -4);
      addConsequence(court, 'six-ministry-execution', state.year + 1, '议案先行通过，执行细则的争执开始反噬朝局。', { courtRisk: 8, policyMomentum: -4 });
      message = '议案先过，朝堂今日得到了速度，明日要付的是执行与追责。';
      break;
    case 'six-ministry-coalition:split':
      court.policyMomentum += 5; court.courtRisk = clamp(court.courtRisk - 2); changeVisibility(court, 3);
      changeFaction(court, '门生', 3); changeFaction(court, '地方', 3);
      message = '你把大争论拆成三件小事，没人完全满意，但至少没有形成一条反对家族的同盟。';
      break;
    case 'river-breach:inspect':
      applyResourceDelta(state, { influence: 7 });
      court.courtCapital += 9; court.courtRisk += 8; court.policyMomentum += 5;
      changeFaction(court, '地方', 8); changeFaction(court, '财赋', -5);
      addConsequence(court, 'river-inspection', state.year + 1, '河工实勘找出偷工减料的节点，地方督抚被迫补齐工程档案。', { courtCapital: 12, courtRisk: -5 });
      message = '你把案卷送到堤口而不是只留在御前，河工问题因此有了可追溯的责任链。';
      break;
    case 'river-breach:relief':
      applyResourceDelta(state, { influence: 12 });
      court.courtCapital += 5; court.courtRisk += 6; court.policyMomentum += 7;
      changeFaction(court, '地方', 10); changeFaction(court, '清议', 7); changeFaction(court, '财赋', -6);
      message = '你先把人从水里捞出来，账目与责任留到之后；地方民望先站到了你这边。';
      break;
    case 'river-breach:cover':
      court.courtCapital += 4; court.courtRisk += 16; changeVisibility(court, 6);
      changeFaction(court, '地方', 8); changeFaction(court, '清议', -10);
      court.clues.push({
        id: `river-cover:${state.year}`,
        title: '河工压案批注',
        source: '地方督抚私档',
        reliability: 48,
        verified: false,
        tags: ['地方', '河工', '隐瞒'],
        relatedFaction: '地方',
        consequence: '若案卷泄露，朝局风险会迅速上升。',
      });
      message = '你替地方暂压了消息，换到一笔现实的支持，也把一根绳子系在了自己手腕上。';
      break;
    case 'censorship:open':
      changeVisibility(court, -12); court.courtRisk = clamp(court.courtRisk - 5);
      changeFaction(court, '清议', 10); changeFaction(court, '门生', 5);
      message = '你主动公开门生名册，失去了一些暗处的灵活，却让都察院暂时找不到“隐匿结党”的口实。';
      break;
    case 'censorship:hide':
      changeVisibility(court, 12); court.courtRisk += 10; court.familyCourtInfluence += 4;
      changeFaction(court, '门生', 8); changeFaction(court, '清议', -8);
      message = '你把关系转进更隐秘的路径，门生线更牢，朝廷的案卷也更愿意记你的名字。';
      break;
    case 'censorship:counter': {
      // 第一层行动力已在结算前扣除，反查还要再占一层；这里必须真的扣掉，
      // 否则就成了「只检查、不消耗」的免费重手。
      let paidSecondLayer = false;
      if (court.courtActionPoints > 0) {
        court.courtActionPoints -= 1;
        court.actionUsed = court.courtActionPoints <= 0;
        paidSecondLayer = true;
      } else if (globalActionPowerOf(state) > 0) {
        state.globalActionPower = globalActionPowerOf(state) - 1;
        paidSecondLayer = true;
      }
      if (!paidSecondLayer) {
        refundCourtAction(state, spent);
        return { ok: false, message: '反查弹劾者需要第二层行动力，当前无法同时铺开两条线。' };
      }
      court.courtRisk = clamp(court.courtRisk - 10); court.courtCapital += 14;
      changeFaction(court, '清议', 6); changeFaction(court, '宫廷', -3);
      message = '你没有直接反咬，而是把对方的证据链倒着核了一遍，弹劾暂时失去锋芒。';
      break;
    }
    case 'ritual-exam:academy':
      court.policyMomentum += 8; court.courtCapital += 6; changeVisibility(court, 3);
      changeFaction(court, '门生', 12); changeFaction(court, '地方', 6); changeFaction(court, '勋贵', -4);
      addConsequence(court, 'ritual-academy', state.year + 2, '寒门名额带来的新进士开始回望提携者，门生线逐渐成形。', { courtCapital: 10, influence: 14 });
      message = '你给寒门留出名额，朝廷多了一批不欠旧勋贵人情的新面孔。';
      break;
    case 'ritual-exam:family':
      court.courtCapital += 10; changeVisibility(court, 12); court.courtRisk += 8;
      changeFaction(court, '门生', 5); changeFaction(court, '清议', -6);
      message = '你把家族子弟送进名册，家族影响立刻增长，清议也开始记住这份名单。';
      break;
    case 'ritual-exam:balance':
      court.policyMomentum += 5; court.courtRisk = clamp(court.courtRisk - 3);
      changeFaction(court, '门生', 5); changeFaction(court, '地方', 5); changeFaction(court, '勋贵', 2);
      message = '你没有把取士变成一家人的私门，三方都拿到一部分名分，暂时形成了中立缓冲。';
      break;
    case 'inner-edict:verify':
      court.imperialTrust = clamp(court.imperialTrust - 4); court.courtRisk = clamp(court.courtRisk - 8);
      changeFaction(court, '宫廷', -6); changeFaction(court, '清议', 5);
      const innerClue = court.clues.find((clue) => clue.id === 'inner-edict');
      if (innerClue) innerClue.verified = true;
      message = '你沿着传递链核验，发现口谕确有缺口；它没有立刻变成密诏，也没有继续追到你身上。';
      break;
    case 'inner-edict:obey':
      court.imperialTrust += 10; court.courtCapital += 8; court.courtRisk += 13; changeVisibility(court, 8);
      changeFaction(court, '宫廷', 12); changeFaction(court, '清议', -7);
      addConsequence(court, 'inner-edict-reckoning', state.year + 2, '内廷旧口谕被重新翻出，执行痕迹开始要求家族解释。', { courtRisk: 14, imperialTrust: -4 });
      message = '你按口谕办了事，圣眷给得很快，追问也会来得很快。';
      break;
    case 'inner-edict:refuse':
      court.imperialTrust = clamp(court.imperialTrust - 8); court.courtRisk = clamp(court.courtRisk + 4);
      changeFaction(court, '宫廷', -10); changeFaction(court, '清议', 7);
      message = '你以无诏不行为由回绝，制度底线保住了，内廷会把这份“不识时务”记在账上。';
      break;
    default:
      refundCourtAction(state, spent);
      return { ok: false, message: '朝局选择无法结算。' };
  }

  court.courtCapital = Math.max(0, Math.min(1000, court.courtCapital));
  court.imperialTrust = clamp(court.imperialTrust);
  court.courtRisk = clamp(court.courtRisk);
  court.policyMomentum = clamp(court.policyMomentum);
  if (silverCost > 0) applyResourceDelta(state, { silver: -silverCost });
  court.resolvedEventIds = [...court.resolvedEventIds, `${event.id}:${state.year}`].slice(-120);
  court.activeEventIds = [];
  court.activeCrisisId = null;
  court.lastReport = message;
  state.eventHistory.unshift(`第${state.year}年，朝局「${event.title}」已处理：${message}`);
  return { ok: true, message };
}

export function resolveCourtAction(state: FamilyState, action: CourtActionId): CourtResult {
  const access = canAccessCourt(state);
  if (!access.ok) return access;
  const ended = courtEndedGuard(state);
  if (ended) return ended;
  prepareCourtYear(state);
  const court = state.court!;
  if (court.activeEventIds.length) return { ok: false, message: '先处理朝堂上悬着的案件，不能绕过当前议题另起炉灶。' };
  const official = courtOfficial(state);
  if (!official || !activeCourtOfficials(state).length) return { ok: false, message: '在世官员已经退仕或离世，只能查看旧臣线，暂不能执行主动朝局行动。' };
  const silverCost = courtActionCost(action);
  if (state.silver < silverCost) {
    return { ok: false, message: `${action}需要 ${silverCost} 银，当前银钱不足，不能先动用皇城行动力。` };
  }
  const spent = spendCourtAction(state);
  if (!spent.ok) return spent;
  let message = '';
  switch (action) {
    case '上疏':
      court.policyMomentum = clamp(court.policyMomentum + 10);
      court.courtCapital += 6; court.courtRisk += 5; changeFaction(court, '清议', 5);
      addConsequence(court, 'memorial-review', state.year + 1, '上疏被列入复议，朝廷要求补充地方执行细目。', { courtCapital: 5, policyMomentum: 5 });
      message = '奏疏递入，议题进入了朝堂视线，但也让反对者知道了你的立场。';
      break;
    case '举荐':
      court.courtCapital += 7; court.courtRisk += 4; changeFaction(court, '宫廷', 4); changeFaction(court, '清议', 2);
      addConsequence(court, 'recommendation', state.year + 2, '被举荐者通过一次考核，回报了一笔门生人情。', { courtCapital: 8, influence: 12 });
      message = '你替一个有才干的人递上名帖，朝中多了一条可追溯的人情线。';
      break;
    case '查账':
      court.courtCapital += 5; court.courtRisk += 9; changeFaction(court, '清议', 9); changeFaction(court, '财赋', -7);
      message = '你把手伸向账册，清名与风险同时增长。';
      break;
    case '结交':
      court.courtCapital += 4; court.courtRisk += 3;
      const faction = FACTIONS[(state.year + official.id) % FACTIONS.length];
      changeFaction(court, faction, 12);
      message = `你在权贵府邸结识了${faction}一位关键人物，关系改善但也留下了来往痕迹。`;
      break;
    case '退让':
      court.courtRisk = clamp(court.courtRisk - 12); court.policyMomentum = clamp(court.policyMomentum - 5); court.imperialTrust += 2;
      message = '你主动退让一步，保留了继续做事的资格。';
      break;
    case '保举家族子弟': {
      const candidate = livingMembers(state)
        .filter((member) => member.id !== official.id && member.age >= state.adultAge && !member.inPalace && !member.officialRank)
        .sort((a, b) => b.culture + b.morality + b.insight - (a.culture + a.morality + a.insight))[0];
      if (!candidate) { refundCourtAction(state, spent); return { ok: false, message: '家中没有成年、未入仕且有基本文才与品行的子弟可供保举。' }; }
      const score = candidate.culture + candidate.morality + candidate.insight + official.officialInfluence / 10;
      court.courtRisk += score >= 170 ? 4 : 12;
      court.courtCapital += score >= 170 ? 10 : 2;
      changeFaction(court, '清议', score >= 170 ? 6 : -8);
      addConsequence(court, 'family-recommendation', state.year + 1, `${candidate.name}的入仕考核结果传回，保举是否得体将影响家族名声。`, { courtCapital: score >= 170 ? 8 : -4, courtRisk: score >= 170 ? -2 : 8 });
      message = `你把${candidate.name}的名字递上去，才华与品行会在真正的考核中接受检验。`;
      break;
    }
    case '办部务': {
      const department = official.courtDepartment ?? '政事堂';
      const meta = DEPARTMENT_META[department];
      const departmentState = court.departments[department];
      departmentState.reputation = clamp(departmentState.reputation + 8, -100, 100);
      departmentState.vacancy = clamp(departmentState.vacancy - 8, 0, 100);
      departmentState.factionPressure = clamp(departmentState.factionPressure + 3, -100, 100);
      court.policyMomentum = clamp(court.policyMomentum + 8);
      court.courtCapital += Math.round(meta.authority / 4);
      court.courtRisk += department === '都察院' || department === '刑部' ? 6 : 3;
      changeFaction(court, meta.faction, 5);
      addConsequence(court, `department-work:${department}`, state.year + 1, `${department}的部务结算回报传回，官署开始认可族中官员的办事能力。`, { courtCapital: 5, policyMomentum: 3 });
      message = `${official.name}在${department}办完一件可追责的部务，政务推进与家族朝望同步增加。`;
      break;
    }
    case '探听消息': {
      const clue = court.clues
        .filter((item) => !item.verified)
        .sort((a, b) => a.reliability - b.reliability)[0];
      if (clue) {
        clue.reliability = clamp(clue.reliability + 12);
        changeVisibility(court, 3);
        message = `你沿着${clue.source}的线索继续探听，「${clue.title}」的可靠度提升到 ${clue.reliability}。`;
      } else {
        court.clues.push({
          id: `rumor:${state.year}`,
          title: '新近朝局传闻',
          source: '内外朝耳目',
          reliability: 35,
          verified: false,
          tags: ['未知', '耳目'],
          relatedFaction: '地方',
          consequence: '查证后可能打开一条新的地方关系线。',
        });
        message = '你没有急着下结论，只把一条尚待核实的传闻写进了案卷。';
      }
      court.courtCapital += 3;
      break;
    }
    case '交换案卷':
      court.courtRisk += 4; changeVisibility(court, 4); court.courtCapital += 9;
      court.clues.forEach((clue) => {
        if (!clue.verified) clue.reliability = clamp(clue.reliability + 5);
      });
      changeFaction(court, '财赋', 4); changeFaction(court, '地方', 4);
      message = '你用一份可交叉核对的案卷换到另一份案卷，信息变多，留下的抄录痕迹也变多。';
      break;
    case '保护证人':
      court.courtRisk = clamp(court.courtRisk - 9); court.courtCapital += 4; changeVisibility(court, 5);
      court.supportCoverage = clamp(court.supportCoverage + 8);
      changeFaction(court, '清议', 8); changeFaction(court, '地方', 5);
      addConsequence(court, 'witness-protection', state.year + 2, '被保护的证人补交了关键证词，旧案的责任链没有断在家族这里。', { courtCapital: 10, courtRisk: -5 });
      message = '你没有把证人当成一次性筹码，而是为他留下退路；这会让清议记住家族的选择。';
      break;
    case '培养门生':
      court.courtCapital += 6; court.familyCourtInfluence += 8; changeVisibility(court, 8); court.courtRisk += 4;
      changeFaction(court, '门生', 12); changeFaction(court, '清议', 3);
      addConsequence(court, 'student-network', state.year + 3, '新进门生在外任上站稳脚跟，开始回馈家族早年的提携。', { courtCapital: 14, influence: 20 });
      message = '你把一次举荐变成长期门生线，回报不会立即到账，但它会改变未来的朝局地形。';
      break;
    case '断尾保族':
      changeVisibility(court, -18); court.courtRisk = clamp(court.courtRisk - 18);
      court.courtCapital = clamp(court.courtCapital - 12, 0, 1000); court.supportCoverage = clamp(court.supportCoverage - 5);
      changeFaction(court, '宫廷', 3); changeFaction(court, '清议', -5);
      message = '你主动切断一条最显眼的人情线，家族少了些朝望，却暂时保住了根基与退路。';
      break;
    default:
      refundCourtAction(state, spent);
      return { ok: false, message: '朝局行动无法结算。' };
  }
  court.courtCapital = Math.max(0, Math.min(1000, court.courtCapital));
  court.imperialTrust = clamp(court.imperialTrust);
  court.courtRisk = clamp(court.courtRisk);
  court.policyMomentum = clamp(court.policyMomentum);
  if (silverCost > 0) applyResourceDelta(state, { silver: -silverCost });
  court.lastReport = message;
  state.eventHistory.unshift(`第${state.year}年，朝局行动「${action}」：${message}`);
  return { ok: true, message };
}

function defaultPostForDepartment(department: CourtDepartmentId): CourtPostId {
  if (department === '都察院') return '御史';
  if (department === '政事堂') return '中书';
  if (department === '枢密院') return '枢密使';
  if (department === '内廷') return '内廷近侍';
  if (department === '地方督抚') return '侍郎';
  if (department === '吏部' || department === '户部' || department === '兵部') return '郎中';
  return '主事';
}

function postRequirement(post: CourtPostId): number {
  if (post === '首辅') return 210;
  if (post === '丞相') return 165;
  if (post === '枢密使') return 120;
  if (post === '内廷近侍') return 105;
  if (post === '尚书' || post === '都御史') return 88;
  if (post === '侍郎') return 58;
  if (post === '中书') return 64;
  if (post === '御史') return 42;
  if (post === '郎中') return 26;
  return 12;
}

function officeScore(state: FamilyState, member: FamilyMember): number {
  const court = ensureCourtModel(state)!;
  const base = member.officialInfluence
    + (member.courtMerit ?? 0) * 0.8
    + court.familyCourtInfluence
    + court.courtCapital * 0.55;
  // §3.5 同盟同进：有效盟约把升迁评分整体抬 5%/份（上限 15%）。
  return base * (1 + allyPromotionBonus(state) / 100);
}

export interface CourtPromotionStatus {
  nextRank: string | null;
  score: number;
  requiredScore: number;
  merit: number;
  requiredMerit: number;
  ready: boolean;
  /** 升迁成本（银）；京察一等优惠期内 −20%。 */
  silverCost: number;
  /** 本年是否被京察四等禁升。 */
  blockedByJingcha: boolean;
  detail: string;
}

export function courtPromotionStatus(state: FamilyState, memberId: number): CourtPromotionStatus {
  const member = getMember(state, memberId);
  const court = ensureCourtModel(state);
  const empty: CourtPromotionStatus = {
    nextRank: null,
    score: 0,
    requiredScore: 0,
    merit: 0,
    requiredMerit: 0,
    ready: false,
    silverCost: 80,
    blockedByJingcha: false,
    detail: '只有已经入品的在世官员可以继续升品。',
  };
  if (!member || !court || !member.officialRank) return empty;

  const currentIndex = COURT_RANK_ORDER.indexOf(member.officialRank);
  const nextRank = currentIndex >= 0 && currentIndex < COURT_RANK_ORDER.length - 1
    ? COURT_RANK_ORDER[currentIndex + 1]
    : null;
  if (!nextRank) {
    return {
      ...empty,
      score: Math.round(officeScore(state, member)),
      merit: Math.round(member.courtMerit ?? 0),
      detail: '此人已经位列一品，暂时没有更高品级。',
    };
  }

  const requirement = COURT_PROMOTION_REQUIREMENTS[nextRank];
  const score = officeScore(state, member);
  const merit = member.courtMerit ?? 0;
  const active = member.alive && !member.departed && !member.retired && !member.inPalace;
  const hasDepartment = Boolean(member.courtDepartment);
  // 京察一等优惠（dutyYears['京察优惠'] = 年 + 1）→ 升迁银 −20%；四等当年禁升。
  const courtDiscount = court.dutyYears['京察优惠'] === state.year ? 0.8 : 1;
  const blockedByJingcha = court.promotionBlockedYear === state.year;
  const silverCost = Math.round(80 * courtDiscount);
  const ready = active && hasDepartment && score >= requirement.score && merit >= requirement.merit && !blockedByJingcha;
  const missing: string[] = [];
  if (!active) missing.push('需在世、未退仕且不在后宫');
  if (!hasDepartment) missing.push('需先入任一个朝廷部门');
  if (score < requirement.score) missing.push(`朝局评分还差 ${Math.ceil(requirement.score - score)}`);
  if (merit < requirement.merit) missing.push(`功绩还差 ${Math.ceil(requirement.merit - merit)}`);
  if (blockedByJingcha) missing.push('京察四等，本年不得升迁');
  return {
    nextRank,
    score: Math.round(score),
    requiredScore: requirement.score,
    merit: Math.round(merit),
    requiredMerit: requirement.merit,
    ready,
    silverCost,
    blockedByJingcha,
    detail: ready
      ? `条件已齐，可由${member.officialRank}升为${nextRank}（需 ${silverCost} 银）。`
      : missing.join('；'),
  };
}

export function promoteCourtOfficial(state: FamilyState, memberId: number): CourtResult {
  const access = canAccessCourt(state);
  if (!access.ok) return access;
  const ended = courtEndedGuard(state);
  if (ended) return ended;
  prepareCourtYear(state);
  const member = getMember(state, memberId);
  const court = ensureCourtModel(state)!;
  if (!member || !member.alive || member.departed || member.retired || member.inPalace || !member.officialRank) {
    return { ok: false, message: '只有在世、未退仕、未入后宫且已经入品的族人可以升官。' };
  }
  const status = courtPromotionStatus(state, memberId);
  if (!status.nextRank) return { ok: false, message: status.detail };
  if (!status.ready) {
    return {
      ok: false,
      message: `暂不能升为${status.nextRank}：${status.detail}。`,
    };
  }
  if (state.silver < status.silverCost) {
    return { ok: false, message: `升迁需 ${status.silverCost} 银，还差 ${status.silverCost - state.silver} 银。` };
  }

  const spent = spendCourtAction(state);
  if (!spent.ok) return spent;
  applyResourceDelta(state, { silver: -status.silverCost });
  const previousRank = member.officialRank;
  const previousInfluence = member.officialInfluence;
  member.officialRank = status.nextRank;
  member.officialInfluence = OFFICIAL_INFLUENCE[status.nextRank] ?? previousInfluence;
  member.courtMerit = clamp((member.courtMerit ?? 0) + 5, 0, 100);
  // 同盟同进：有有效盟约时，升迁当场再补 5 点功绩。
  const allyBonus = allyPromotionBonus(state);
  if (allyBonus > 0) {
    member.courtMerit = clamp((member.courtMerit ?? 0) + 5, 0, 100);
    noteAllyPromotion(state, allyBonus);
  }
  member.courtTenure = (member.courtTenure ?? 0) + 1;
  court.courtCapital = Math.min(1000, court.courtCapital + Math.max(4, Math.floor(status.requiredScore / 8)));
  changeVisibility(court, 4);
  court.courtRisk = clamp(court.courtRisk + (status.nextRank === '三品' || status.nextRank === '二品' || status.nextRank === '一品' ? 4 : 2));
  changeFaction(court, member.courtFactionTie ?? '门生', 4);
  const influenceGain = member.officialInfluence - previousInfluence;
  if (influenceGain > 0) applyResourceDelta(state, { influence: influenceGain });
  syncCourtNetwork(state);
  court.courtActionCap = calculateCourtActionCap(state);
  const message = `${member.name}由${previousRank}升为${status.nextRank}，${member.courtDepartment ?? '朝廷'}的任用与家族朝望同步上升。`;
  court.lastReport = message;
  state.eventHistory.unshift(`第${state.year}年，皇城升迁：${message}`);
  return { ok: true, message, usedGlobal: spent.usedGlobal };
}

export function courtOfficeOptions(state: FamilyState, memberId: number): CourtOfficeOption[] {
  const member = getMember(state, memberId);
  const court = ensureCourtModel(state);
  if (!member || !court) return [];
  const score = officeScore(state, member);
  return COURT_DEPARTMENT_IDS.map((department) => {
    const meta = DEPARTMENT_META[department];
    const post = member.courtDepartment === department
      ? (member.courtPost ?? defaultPostForDepartment(department))
      : defaultPostForDepartment(department);
    const locked = score < postRequirement(post);
    return {
      id: `${department}:${post}`,
      department,
      post,
      label: `${department} · ${POST_LABEL[post]}`,
      detail: `${meta.detail} ${locked ? `需要朝局评分 ${postRequirement(post)}，当前 ${Math.round(score)}。` : `权柄 ${POST_AUTHORITY[post]}，可提升行动力。`}`,
      authority: POST_AUTHORITY[post],
      locked,
    };
  });
}

export function assignCourtDepartment(
  state: FamilyState,
  memberId: number,
  department: CourtDepartmentId,
): CourtResult {
  const access = canAccessCourt(state);
  if (!access.ok) return access;
  const ended = courtEndedGuard(state);
  if (ended) return ended;
  prepareCourtYear(state);
  const member = getMember(state, memberId);
  const court = ensureCourtModel(state)!;
  const meta = DEPARTMENT_META[department];
  if (!member || !member.alive || member.retired || !member.officialRank) {
    return { ok: false, message: '只有在世、未退仕且已经入品的族人可以进入朝廷部门。' };
  }
  if (!meta) return { ok: false, message: '该部门尚未纳入皇城任用表。' };
  const spent = spendCourtAction(state);
  if (!spent.ok) return spent;
  const post = member.courtPost ?? defaultPostForDepartment(department);
  member.courtDepartment = department;
  member.courtCareer = meta.career;
  member.courtFactionTie = meta.faction;
  member.courtPost = post;
  member.courtMerit = clamp((member.courtMerit ?? 0) + 6);
  member.courtTenure = (member.courtTenure ?? 0) + 1;
  member.courtLoyalty = clamp(member.courtLoyalty ?? 50);
  member.courtWillingness = clamp(member.courtWillingness ?? 50);
  court.departments[department].reputation = clamp(court.departments[department].reputation + 6, -100, 100);
  court.departments[department].factionPressure = clamp(court.departments[department].factionPressure + 3, -100, 100);
  changeVisibility(court, 4);
  court.courtCapital += Math.max(2, Math.floor(DEPARTMENT_META[department].authority / 5));
  changeFaction(court, meta.faction, 4);
  const message = `${member.name}已调入${department}，任${POST_LABEL[post]}；${meta.faction}开始把家族视作可合作对象。`;
  court.lastReport = message;
  state.eventHistory.unshift(`第${state.year}年，皇城任用：${message}`);
  syncCourtNetwork(state);
  court.courtActionCap = calculateCourtActionCap(state);
  return { ok: true, message };
}

export function assignCourtPost(
  state: FamilyState,
  memberId: number,
  post: CourtPostId,
): CourtResult {
  const access = canAccessCourt(state);
  if (!access.ok) return access;
  const ended = courtEndedGuard(state);
  if (ended) return ended;
  prepareCourtYear(state);
  const member = getMember(state, memberId);
  const court = ensureCourtModel(state)!;
  if (!member || !member.alive || member.retired || !member.officialRank) {
    return { ok: false, message: '只有在世、未退仕且已经入品的族人可以承接官职。' };
  }
  if (!member.courtDepartment) return { ok: false, message: '请先选择任职部门，再确定部门内官职。' };
  const score = officeScore(state, member);
  if (score < postRequirement(post)) {
    return { ok: false, message: `当前朝局评分 ${Math.round(score)}，不足以承接${POST_LABEL[post]}（需要 ${postRequirement(post)}）。` };
  }
  const spent = spendCourtAction(state);
  if (!spent.ok) return spent;
  const meta = DEPARTMENT_META[member.courtDepartment];
  member.courtPost = post;
  member.courtMerit = clamp((member.courtMerit ?? 0) + Math.max(4, Math.floor(POST_AUTHORITY[post] / 3)));
  member.courtTenure = (member.courtTenure ?? 0) + 1;
  member.courtFactionTie = meta.faction;
  court.courtCapital += Math.floor(POST_AUTHORITY[post] / 2);
  court.familyCourtInfluence += Math.floor(POST_AUTHORITY[post] / 3);
  changeVisibility(court, post === '首辅' || post === '丞相' ? 15 : 5);
  court.courtRisk += post === '首辅' || post === '丞相' ? 8 : 2;
  changeFaction(court, meta.faction, Math.max(3, Math.floor(POST_AUTHORITY[post] / 4)));
  const message = `${member.name}在${member.courtDepartment}升任${POST_LABEL[post]}，皇城行动力与家族可见度同步提高。`;
  court.lastReport = message;
  state.eventHistory.unshift(`第${state.year}年，皇城任用：${message}`);
  syncCourtNetwork(state);
  court.courtActionCap = calculateCourtActionCap(state);
  return { ok: true, message };
}

export function verifyCourtClue(state: FamilyState, clueId: string): CourtResult {
  const access = canAccessCourt(state);
  if (!access.ok) return access;
  const ended = courtEndedGuard(state);
  if (ended) return ended;
  prepareCourtYear(state);
  const court = ensureCourtModel(state)!;
  const clue = court.clues.find((item) => item.id === clueId);
  const official = courtOfficial(state);
  if (!clue) return { ok: false, message: '案卷已经移交或不存在。' };
  if (clue.verified) return { ok: false, message: '这份案卷已经完成查验。' };
  if (!official) return { ok: false, message: '没有在世官员可以为案卷提供核验资格。' };
  const spent = spendCourtAction(state);
  if (!spent.ok) return spent;
  const certainty = clue.reliability + official.insight * 0.42 + (official.courtMerit ?? 0) * 0.35;
  if (certainty >= 78) {
    clue.verified = true;
    clue.reliability = clamp(Math.max(clue.reliability, 78));
    court.courtRisk = clamp(court.courtRisk - 7);
    court.courtCapital += 8;
    changeFaction(court, clue.relatedFaction, 6);
    court.networkEdges = court.networkEdges.map((edge) => edge.toId === `faction:${clue.relatedFaction}`
      ? { ...edge, hidden: false, strength: clamp(edge.strength + 8) }
      : edge);
    const message = `案卷「${clue.title}」查验成立：${clue.consequence}`;
    court.lastReport = message;
    state.eventHistory.unshift(`第${state.year}年，案卷查验：${message}`);
    return { ok: true, message };
  }
  clue.reliability = clamp(clue.reliability + 5);
  court.courtRisk = clamp(court.courtRisk + 6);
  const message = `案卷「${clue.title}」暂不能定案，线索可靠度升至 ${clue.reliability}，但有人察觉你在查。`;
  court.lastReport = message;
  state.eventHistory.unshift(`第${state.year}年，案卷查验未定：${message}`);
  return { ok: true, message };
}

export function courtForceMap(state: FamilyState): CourtForceMapView {
  prepareCourtYear(state);
  const court = ensureCourtModel(state)!;
  syncCourtNetwork(state);
  return {
    familyInfluence: court.familyCourtInfluence,
    supportCoverage: court.supportCoverage,
    isolationLevel: court.isolationLevel,
    visibility: court.familyVisibility,
    factions: FACTIONS.map((id) => {
      const node = court.factionNodes[id];
      const attitude = courtFactionAttitudeOf(state, id);
      return {
        id,
        label: id,
        standing: court.factionStanding[id],
        strength: node.strength,
        // 河工满值：地方派态度在展示与判定层面 +15（见 effectiveFactionAttitude），不写回存档。
        attitude,
        foothold: node.foothold,
        debt: node.debt,
        relation: relationForStanding(attitude, node.revealed),
        focus: node.focus,
        representative: node.representative,
      };
    }),
    edges: court.networkEdges,
  };
}

function crisisRank(stage: CourtCrisisStage): number {
  return stage === 'none' ? 0 : stage === 'warning' ? 1 : stage === 'isolated' ? 2 : stage === 'investigation' ? 3 : 4;
}

export function updateHighOfficeCrisis(state: FamilyState): void {
  const court = ensureCourtModel(state);
  if (!court) return;
  const high = highOfficeMember(state);
  if (!high) {
    court.highOfficeCrisis = {
      stage: 'none',
      yearsAtRisk: 0,
      replacementCandidateId: null,
      investigationDepartment: null,
      reason: '',
    };
    if (court.activeCrisisId === 'high-office-crisis') court.activeCrisisId = null;
    return;
  }
  syncCourtNetwork(state);
  // 刑名满值：抄家/破产判定压力 -10%（只参与计算，不写回字段）。
  const confiscationGuard = (court.achievements.刑名 ?? 0) >= 100 ? 0.9 : 1;
  const pressure = (court.courtRisk + court.isolationLevel * 0.62 - court.supportCoverage * 0.22) * confiscationGuard;
  const previous = court.highOfficeCrisis.stage;
  let next: CourtCrisisStage = 'none';
  // 抄家是终局级裁决：一旦进入就不再回落，否则压力仍高的年份会被判回「调查」，
  // 下一年又升回「抄家」，导致「一年抄一次家」的重复扣款。
  if (previous === 'confiscation') next = 'confiscation';
  else if (pressure >= 104 && previous === 'investigation') next = 'confiscation';
  else if (pressure >= 88) next = 'investigation';
  else if (pressure >= 68) next = 'isolated';
  else if (pressure >= 48) next = 'warning';
  if (crisisRank(next) > crisisRank(previous)) court.highOfficeCrisis.yearsAtRisk += 1;
  if (next === 'none') court.highOfficeCrisis.yearsAtRisk = 0;
  court.highOfficeCrisis.stage = next;
  court.highOfficeCrisis.replacementCandidateId = activeCourtOfficials(state)
    .find((member) => member.id !== high.id)?.id ?? null;
  court.highOfficeCrisis.investigationDepartment = next === 'investigation' || next === 'confiscation'
    ? (court.courtRisk >= 86 ? '都察院' : '刑部')
    : null;
  court.highOfficeCrisis.reason = next === 'none'
    ? ''
    : `${high.name}任${POST_LABEL[high.courtPost ?? '丞相']}，支持覆盖 ${Math.round(court.supportCoverage)}，孤立度 ${Math.round(court.isolationLevel)}。`;
  court.activeCrisisId = next === 'none' ? null : 'high-office-crisis';
  if (next !== previous) {
    const report = next === 'none'
      ? `${high.name}暂时摆脱高位危机。`
      : `${high.name}触发「${CRISIS_LABEL[next]}」：${court.highOfficeCrisis.reason}`;
    court.lastReport = report;
    state.eventHistory.unshift(`第${state.year}年，皇城高位危机：${report}`);
    if (next === 'confiscation' && court.confiscatedYear == null) {
      // 抄家只结算一次：即使阶段被外力重置再回到抄家，也不允许再次扣款。
      court.confiscatedYear = state.year;
      court.courtCapital = 0;
      court.imperialTrust = clamp(court.imperialTrust - 28);
      court.courtRisk = 100;
      // IAA「打点关系」：抄家损失银钱与朝望各减两成，只生效一次。
      const bribed = court.confiscationBribeReady === true;
      const cut = (value: number): number => Math.floor(value * (bribed ? 0.8 : 1));
      applyResourceDelta(state, {
        silver: -cut(Math.min(60, state.silver)),
        influence: -cut(Math.min(40, state.influence)),
      });
      if (bribed) {
        court.confiscationBribeReady = false;
        state.eventHistory.unshift(`第${state.year}年，皇城：早先打点的关系起了作用，抄家损失减轻两成。`);
      }
      state.eventHistory.unshift(`第${state.year}年，皇帝下令抄家裁决，家族资产与朝望被重创。`);
    }
  }
}

export function courtCrisisSummary(state: FamilyState): string {
  const court = ensureCourtModel(state);
  if (!court) return '皇城状态不可用。';
  const crisis = court.highOfficeCrisis;
  return `${CRISIS_LABEL[crisis.stage]} · ${crisis.reason || '暂无丞相级高位危机'}${crisis.investigationDepartment ? ` · 调查：${crisis.investigationDepartment}` : ''}`;
}

export function resolveHighOfficeAction(state: FamilyState, action: HighOfficeActionId): CourtResult {
  const access = canAccessCourt(state);
  if (!access.ok) return access;
  const ended = courtEndedGuard(state);
  if (ended) return ended;
  prepareCourtYear(state);
  const court = ensureCourtModel(state)!;
  const high = highOfficeMember(state);
  if (!high) return { ok: false, message: '家族尚未有人做到丞相或首辅，暂不能处理高位危机。' };
  const spent = spendCourtAction(state);
  if (!spent.ok) return spent;
  let message = '';
  switch (action) {
    case '安抚盟友':
      court.supportCoverage = clamp(court.supportCoverage + 16);
      court.isolationLevel = clamp(court.isolationLevel - 16);
      court.courtRisk = clamp(court.courtRisk - 10);
      FACTIONS.filter((faction) => court.factionStanding[faction] < 15)
        .slice(0, 2)
        .forEach((faction) => changeFaction(court, faction, 7));
      message = '你把盟友从口头支持拉回到可兑现的承诺，孤立度暂时下降。';
      break;
    case '提交自证': {
      const verified = court.clues.filter((clue) => clue.verified).length;
      if (verified >= 2 || high.insight + (high.courtMerit ?? 0) >= 100) {
        court.courtRisk = clamp(court.courtRisk - 22);
        court.imperialTrust += 8;
        message = '你拿出可交叉核对的证据链，奉诏查问暂时没有找到足够的缺口。';
      } else {
        court.courtRisk = clamp(court.courtRisk + 10);
        court.imperialTrust = clamp(court.imperialTrust - 8);
        message = '自证材料彼此咬合不足，皇帝没有立刻裁决，却把怀疑留了下来。';
      }
      break;
    }
    case '收束门生':
      changeVisibility(court, -12);
      court.supportCoverage = clamp(court.supportCoverage - 3);
      court.courtRisk = clamp(court.courtRisk - 12);
      changeFaction(court, '门生', -4);
      message = '你让门生暂时停止公开声援，牺牲一部分外部声势，换取高位不再继续扩张。';
      break;
    case '断尾保族':
      changeVisibility(court, -24);
      court.courtCapital = clamp(court.courtCapital - 18, 0, 1000);
      court.courtRisk = clamp(court.courtRisk - 24);
      court.highOfficeCrisis.stage = 'warning';
      court.highOfficeCrisis.reason = '主动舍弃显眼关系，家族保住了根基。';
      message = '你把最显眼的一支人情线交出去，丞相之位暂时保住，家族也失去了一部分朝望。';
      break;
    case '暗中布局': {
      const result = resolveCourtPlotAction(state, '隐藏线索', true);
      if (!result.ok) {
        refundCourtAction(state, spent);
        return result;
      }
      message = `高位暗局启动：${result.message}`;
      break;
    }
  }
  updateHighOfficeCrisis(state);
  court.lastReport = message;
  state.eventHistory.unshift(`第${state.year}年，高位处置「${action}」：${message}`);
  return { ok: true, message };
}

function ensureCourtPlot(court: CourtState, year: number): CourtPlotState {
  const existing = court.activePlots[0];
  if (existing) return existing;
  const plot: CourtPlotState = {
    id: `hidden-court-plot:${year}`,
    stage: 1,
    legitimacy: 0,
    logistics: 0,
    military: 0,
    secrecy: 58,
    exposure: 12,
    supports: [],
    lastActionYear: null,
  };
  court.activePlots.push(plot);
  return plot;
}

export function courtPlotSummary(state: FamilyState): string {
  const court = ensureCourtModel(state);
  const plot = court?.activePlots[0];
  if (!plot) return '暂无暗局 · 可从高位危机或案卷线索中启动布局。';
  return `暗局阶段 ${plot.stage}/5 · 名分 ${plot.legitimacy} · 军需 ${plot.logistics} · 勋贵 ${plot.military} · 隐秘 ${plot.secrecy} · 暴露 ${plot.exposure}`;
}

export function resolveCourtPlotAction(
  state: FamilyState,
  action: CourtPlotActionId,
  alreadySpent = false,
): CourtResult {
  const access = canAccessCourt(state);
  if (!access.ok) return access;
  const ended = courtEndedGuard(state);
  if (ended) return ended;
  prepareCourtYear(state);
  const court = ensureCourtModel(state)!;
  const spent = alreadySpent ? { ok: true, message: '', usedGlobal: false } : spendCourtAction(state);
  if (!spent.ok) return spent;
  const plot = ensureCourtPlot(court, state.year);
  let message = '';
  switch (action) {
    case '筹集军需':
      if (!availableSilver(state, 18)) {
        if (!alreadySpent) refundCourtAction(state, spent);
        return { ok: false, message: '筹集军需至少需要 18 银。' };
      }
      applyResourceDelta(state, { silver: -18 });
      plot.logistics += 24; plot.military += 5; plot.exposure += 4;
      message = '军需转进三处隐秘仓点，暗局终于有了能支撑下一步的现实重量。';
      break;
    case '联络勋贵':
      plot.military += 22; plot.supports = [...new Set([...plot.supports, '勋贵'])]; plot.exposure += 8;
      changeFaction(court, '勋贵', 8);
      message = '你让勋贵看见“事成之后”的位置，军方支持增加，但这条线最容易留下兵部痕迹。';
      break;
    case '收买清议':
      if (!availableSilver(state, 12)) {
        if (!alreadySpent) refundCourtAction(state, spent);
        return { ok: false, message: '收买清议至少需要 12 银的文章、门生与传递成本。' };
      }
      applyResourceDelta(state, { silver: -12 });
      plot.legitimacy += 22; plot.exposure += 7; plot.supports = [...new Set([...plot.supports, '清议'])];
      changeFaction(court, '清议', 5);
      message = '你把“为何而变”写成几份能被人接受的文章，暗局开始拥有名分外衣。';
      break;
    case '稳住地方':
      plot.logistics += 17; plot.legitimacy += 8; plot.exposure += 5; plot.supports = [...new Set([...plot.supports, '地方'])];
      changeFaction(court, '地方', 8);
      message = '地方督抚愿意暂时不表态，粮道与驿站因此没有在第一时间把你卖出去。';
      break;
    case '伪造名分':
      plot.legitimacy += 28; plot.secrecy -= 5; plot.exposure += 12;
      message = '你为暗局补上一层合法外衣，名分更像真的，伪造的痕迹也更像证据。';
      break;
    case '隐藏线索':
      plot.secrecy += 18; plot.exposure = Math.max(0, plot.exposure - 10); plot.stage = Math.max(plot.stage, 2);
      message = '你把最危险的案卷拆成互不相认的片段，暗局暂时从朝局表面消失。';
      break;
    case '择时起事':
      if (plot.legitimacy < 45 || plot.logistics < 40 || plot.military < 35 || plot.secrecy < 45 || plot.exposure > 55) {
        plot.exposure += 18; court.courtRisk = clamp(court.courtRisk + 24);
        updateHighOfficeCrisis(state);
        message = '起事条件尚未齐备，仓促试探反而让暗局露出破绽，奉诏查问的阴影靠近了。';
        break;
      }
      plot.stage = 5; plot.exposure = Math.max(0, plot.exposure - 8);
      court.courtCapital += 30; court.imperialTrust = clamp(court.imperialTrust - 25); court.courtRisk = 100;
      message = '暗局正式掀桌：军需、名分与退路都已经准备，朝局进入“改朝换局”的终局线。';
      state.eventHistory.unshift(`第${state.year}年，暗局起事：${message}`);
      break;
    case '请罪退隐':
      court.activePlots = [];
      court.courtRisk = clamp(court.courtRisk - 28);
      court.courtCapital = clamp(court.courtCapital - 20, 0, 1000);
      changeVisibility(court, -18);
      message = '你先把名字从风口上拿下来，暗局终止，家族保住了继续经营的余地。';
      break;
  }
  plot.stage = Math.max(plot.stage, plot.legitimacy >= 35 ? 2 : 1);
  if (plot.logistics >= 35 && plot.military >= 25) plot.stage = Math.max(plot.stage, 3);
  if (plot.legitimacy >= 45 && plot.secrecy >= 45) plot.stage = Math.max(plot.stage, 4);
  plot.lastActionYear = state.year;
  court.lastReport = message;
  state.eventHistory.unshift(`第${state.year}年，暗局行动「${action}」：${message}`);
  updateHighOfficeCrisis(state);
  return { ok: true, message };
}

export function courtNodeStatus(state: FamilyState, node: CourtNodeId): string {
  const court = ensureCourtModel(state)!;
  const event = courtEvent(state);
  if (event?.node === node) return `待处置 · ${event.title} · 可暂缓`;
  if (node === '朝堂') return `政策推进 ${court.policyMomentum}/100 · 行动力 ${court.courtActionPoints}/${court.courtActionCap}`;
  if (node === '吏部值房') return `风险 ${court.courtRisk}/100 · 孤立 ${court.isolationLevel}/100`;
  if (node === '户部银库') return `钱粮 ${court.achievements.钱粮}/100 · 疑心 ${court.imperialSuspicion}/100`;
  if (node === '都察院') return `刑名 ${court.achievements.刑名}/100 · 铁证 ${court.evidence.length}/3`;
  if (node === '文渊阁') return `教化 ${court.achievements.教化}/100 · 门生 ${court.proteges.length}/5`;
  return `支持覆盖 ${court.supportCoverage}/100 · 可见度 ${court.familyVisibility}/100`;
}

export function courtSummary(state: FamilyState): string {
  const court = ensureCourtModel(state)!;
  syncCourtNetwork(state);
  updateHighOfficeCrisis(state);
  const official = courtOfficial(state);
  const officialText = official
    ? `${official.name} · ${official.courtPost ?? official.officialRank}${official.retired ? ' · 退仕' : ''}`
    : '暂无在世官员';
  return `朝望 ${court.courtCapital} · 圣眷 ${court.imperialTrust} · 风险 ${court.courtRisk} · 皇城行动 ${court.courtActionPoints}/${court.courtActionCap} · 全局储备 ${globalActionPowerOf(state)} · 当前承接：${officialText}`;
}
