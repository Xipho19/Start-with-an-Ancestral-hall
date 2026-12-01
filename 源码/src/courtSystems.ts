/**
 * 皇城玩法第 18 卷实现：仕途考成、部务差事、大朝会、京察、邸报、中旨、
 * 密折、门生、证据链、派系棋局、仕途主线与结局。
 *
 * 约束：
 * - 不新增存档主键，全部字段挂在 FamilyState.court 上；
 * - 不新增独立货币，银钱统一走 FamilyState.silver；
 * - 不新增随机数，所有"概率"用年份与 id 的确定性哈希判定，方便回归测试。
 */
import {
  ACHIEVEMENT_IDS,
  CAREER_STAGE_ORDER,
  COURT_FACTION_IDS,
  applyResourceDelta,
  courtFactionAttitude,
  globalActionPowerOf,
  spendGlobalActionPower,
  type AchievementId,
  type CareerStage,
  type CourtAgendaConsequence,
  type CourtAgendaDef,
  type CourtAgendaOption,
  type CourtAssemblyState,
  type CourtConsequence,
  type CourtEdict,
  type CourtEndingId,
  type CourtFactionId,
  type CourtProtege,
  type CourtState,
  type CourtStorylineId,
  type FamilyMember,
  type FamilyState,
} from './data';
import {
  bondProtege,
  consumeDutyBoost,
  consumeEdictBoost,
  coupPlanBonus,
  dailyTrueRate,
  iaaStatus,
  noteDailyCheck,
  prepareCourtPlanYear,
  queueBacklash,
  queuePlanEnthrone,
} from './courtPlanV2';

export interface CourtActionResult {
  ok: boolean;
  message: string;
  usedGlobal?: boolean;
}

/**
 * 结局之后整座皇城转为只读：所有写操作先走这道闸，避免落幕后再经营关系。
 * 返回 null 表示可以继续。
 */
function endedGuard(state: FamilyState): CourtActionResult | null {
  if (state.court?.ending) {
    return { ok: false, message: '仕途已经落幕，皇城只可查看。' };
  }
  return null;
}

/**
 * 供旧朝局模块复用的结局闸门。
 * 第 18 卷的写操作全部在 courtSystems 内；第 16 卷遗留的上疏、升迁、
 * 调岗、线索核验等入口在 courtExpansionV2 里，必须共用同一句话术。
 */
export function courtEndedGuard(state: FamilyState): CourtActionResult | null {
  return endedGuard(state);
}

export const clamp = (value: number, min = 0, max = 100): number =>
  Math.max(min, Math.min(max, Math.round(value)));

/** 稳定哈希：同一 id / 年份永远得到同一结果，避免读档刷概率。 */
function hashOf(text: string): number {
  let hash = 7;
  for (let i = 0; i < text.length; i += 1) hash = (hash * 31 + text.charCodeAt(i)) % 100003;
  return hash;
}

/**
 * 低位数取模专用混合哈希。
 * `hashOf` 以 31 为乘数、只对字符串末几位敏感，`% 3` 这类小模会出现成片同值
 * （实测「督军粮草」2000 年只出 1 次），所以凡是要取小模的地方都用这个。
 */
function mixOf(text: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  hash ^= hash >>> 15;
  hash = Math.imul(hash, 0x2545f491);
  hash ^= hash >>> 13;
  return hash >>> 0;
}

const RANK_NUMBER: Record<string, number> = {
  一品: 1, 二品: 2, 三品: 3, 四品: 4, 五品: 5, 六品: 6, 七品: 7, 八品: 8, 九品: 9,
};

function rankNumberOf(rank: string | null): number {
  if (!rank) return 99;
  if (RANK_NUMBER[rank]) return RANK_NUMBER[rank];
  const value = Number(rank.replace(/[^0-9]/g, ''));
  return Number.isFinite(value) && value > 0 ? value : 99;
}

export function stageIndex(stage: CareerStage): number {
  return Math.max(0, CAREER_STAGE_ORDER.indexOf(stage));
}

export function stageLabel(stage: CareerStage): string {
  return stage;
}

/** 当前承接朝局的主官：品级最高、在世、未退仕、未入宫。 */
export function courtLead(state: FamilyState): FamilyMember | undefined {
  const active = state.members
    .filter((member) => member.alive && !member.departed && !member.retired && !member.inPalace && Boolean(member.officialRank))
    .sort((a, b) => rankNumberOf(a.officialRank) - rankNumberOf(b.officialRank)
      || b.officialInfluence - a.officialInfluence
      || a.id - b.id);
  if (active.length) return active[0];
  return state.members
    .filter((member) => member.alive && Boolean(member.officialRank))
    .sort((a, b) => rankNumberOf(a.officialRank) - rankNumberOf(b.officialRank) || a.id - b.id)[0];
}

/** 由官品、职位与考成共同推导阶段；阶段只用于解锁，不发放行动力。 */
export function derivedCareerStage(state: FamilyState): CareerStage {
  const member = courtLead(state);
  if (!member?.officialRank || member.retired) return '新科';
  const rank = rankNumberOf(member.officialRank);
  const merit = meritCount(state);
  const trust = state.court?.imperialTrust ?? 0;
  if (member.courtPost === '首辅' && merit >= 10 && trust >= 70) return '首辅';
  if (rank <= 1 && merit >= 10 && trust >= 70) return '首辅';
  if (rank <= 2 && merit >= 8) return '阁臣';
  if (rank <= 3 && merit >= 5) return '尚书';
  if (rank <= 4 && merit >= 3) return '侍郎';
  if (rank <= 6 && merit >= 1) return '郎中';
  // 部曹只对应七品（以及尚未攒到考成的六品），八、九品仍算新科初授。
  if (rank === 6 || rank === 7) return '部曹';
  return '新科';
}

/** 考成：四轨政绩每 20 点折算 1 考成。 */
export function meritCount(state: FamilyState): number {
  const court = state.court;
  if (!court) return 0;
  return ACHIEVEMENT_IDS.reduce(
    (sum, id) => sum + Math.floor(court.achievements[id] / 20),
    0,
  );
}

export function refreshCareerStage(state: FamilyState): CareerStage {
  const court = state.court;
  if (!court) return '新科';
  const derived = derivedCareerStage(state);
  const lockedThisYear = court.stageLockYear === state.year
    && stageIndex(derived) > stageIndex(court.careerStage);
  if (!lockedThisYear && stageIndex(derived) > stageIndex(court.careerStage)) {
    court.careerStage = derived;
  }
  return court.careerStage;
}

/** 消耗 1 点皇城行动，不足时尝试动用全局储备。 */
export function spendCourtAction(state: FamilyState): CourtActionResult {
  const court = state.court;
  if (!court) return { ok: false, message: '皇城尚未开启。' };
  if (court.courtActionPoints > 0) {
    court.courtActionPoints -= 1;
    court.actionUsed = court.courtActionPoints <= 0;
    return { ok: true, message: '', usedGlobal: false };
  }
  if (spendGlobalActionPower(state)) {
    return { ok: true, message: '', usedGlobal: true };
  }
  return { ok: false, message: '本年皇城行动已用尽；可等来年，或使用已储备的全局行动力。' };
}

export function refundCourtAction(state: FamilyState, spent: CourtActionResult): void {
  if (!spent.ok) return;
  if (spent.usedGlobal) {
    state.globalActionPower = globalActionPowerOf(state) + 1;
    return;
  }
  const court = state.court;
  if (!court) return;
  court.courtActionPoints = Math.min(court.courtActionCap, court.courtActionPoints + 1);
  court.actionUsed = court.courtActionPoints <= 0;
}

export function changeAttitude(court: CourtState, faction: CourtFactionId, delta: number): void {
  const node = court.factionNodes[faction];
  if (!node) return;
  node.attitude = clamp(node.attitude + delta, -100, 100);
  court.factionStanding[faction] = node.attitude;
}

function changeStrength(court: CourtState, faction: CourtFactionId, delta: number): void {
  const node = court.factionNodes[faction];
  if (!node) return;
  node.strength = clamp(node.strength + delta, 0, 100);
}

export function addAchievement(state: FamilyState, track: AchievementId, delta: number): void {
  const court = state.court;
  if (!court) return;
  court.achievements[track] = clamp(court.achievements[track] + delta);
}

export function addSuspicion(state: FamilyState, delta: number): void {
  const court = state.court;
  if (!court) return;
  court.imperialSuspicion = clamp(court.imperialSuspicion + delta);
}

function addConsequence(state: FamilyState, consequence: CourtAgendaConsequence): void {
  const court = state.court;
  if (!court) return;
  const item: CourtConsequence = {
    id: `c${state.year}-${hashOf(consequence.text) % 100000}`,
    dueYear: state.year + Math.max(1, consequence.dueYearOffset),
    text: consequence.text,
    chance: consequence.chance,
    achievement: consequence.track,
    achievementDelta: consequence.trackDelta,
    suspicion: consequence.suspicion,
    courtRisk: consequence.courtRisk,
    silver: consequence.silver,
    influence: consequence.influence,
    faction: consequence.faction,
    protegeRisk: consequence.protegeRisk,
  };
  court.pendingConsequences = [...court.pendingConsequences, item].slice(-24);
}

export function achievementTotal(state: FamilyState): number {
  const court = state.court;
  if (!court) return 0;
  return ACHIEVEMENT_IDS.reduce((sum, id) => sum + court.achievements[id], 0);
}

/** 四轨满值被动：每年只结算一次，不写回政绩字段，避免反复叠加。 */
export function achievementPassiveSummary(state: FamilyState): string[] {
  const court = state.court;
  if (!court) return [];
  const lines: string[] = [];
  if (court.achievements.钱粮 >= 100) lines.push('钱粮满值 · 产业年入 +5%');
  if (court.achievements.刑名 >= 100) lines.push('刑名满值 · 抄家风险 -10%');
  if (court.achievements.河工 >= 100) lines.push('河工满值 · 地方派加成 +15');
  if (court.achievements.教化 >= 100) lines.push('教化满值 · 科举成功率 +5');
  return lines;
}

// ===== 部务差事 =====

export type CourtDutyNode = '朝堂' | '户部银库' | '都察院' | '文渊阁';

export interface CourtDutyDef {
  id: string;
  name: string;
  node: CourtDutyNode;
  track: AchievementId;
  minStage: CareerStage;
  silverCost: number;
  baseGain: number;
  factionDelta: Partial<Record<CourtFactionId, number>>;
  /** 检定阈值；未设置表示无检定。 */
  check?: number;
  failSilver?: number;
  failSuspicion?: number;
  failCourtRisk?: number;
  failFactionDelta?: Partial<Record<CourtFactionId, number>>;
  /** 未达标时挂入的延迟后果文本（河工类）。 */
  failConsequence?: string;
  /** 本轨政绩低于该阈值时：产出折减 / 挂延迟后果（与 failConsequence 搭配）。 */
  attrThreshold?: Partial<Record<AchievementId, number>>;
  /** 低于 attrThreshold 时产出扣减量（默认 −2）。 */
  thresholdGainPenalty?: number;
  /** 结算即加疑心（成功失败都加；区别于 failSuspicion 的失败才加）。 */
  settleSuspicion?: number;
  /** 办差失败后门生案发率加成（如 DY-J2 乡试主考未达标 +5）。 */
  failProtegeRisk?: number;
  attr: 'insight' | 'morality' | 'culture';
}

export const COURT_DUTIES: CourtDutyDef[] = [
  {
    id: 'DY-Q1', name: '盘库清账', node: '户部银库', track: '钱粮', minStage: '新科',
    silverCost: 40, baseGain: 6, factionDelta: { 财赋: 4, 宫廷: -2 }, attr: 'insight',
  },
  {
    id: 'DY-Q2', name: '漕运押运', node: '户部银库', track: '钱粮', minStage: '部曹',
    silverCost: 120, baseGain: 8, factionDelta: { 财赋: 5, 地方: -3 },
    check: 70, failSilver: 80, failFactionDelta: { 地方: -5 }, attr: 'insight',
  },
  {
    id: 'DY-Q3', name: '盐引核销', node: '户部银库', track: '钱粮', minStage: '郎中',
    silverCost: 200, baseGain: 10, factionDelta: { 财赋: 6, 勋贵: -4, 清议: 3 },
    check: 80, failSuspicion: 3, failCourtRisk: 6, attr: 'insight',
  },
  {
    id: 'DY-X1', name: '查案取证', node: '都察院', track: '刑名', minStage: '新科',
    silverCost: 0, baseGain: 6, factionDelta: { 清议: 4, 财赋: -2 },
    attrThreshold: { 刑名: 20 }, thresholdGainPenalty: 2, attr: 'morality',
  },
  {
    id: 'DY-X2', name: '三司会审', node: '都察院', track: '刑名', minStage: '部曹',
    silverCost: 60, baseGain: 8, factionDelta: { 清议: 5, 宫廷: -3 },
    check: 70, failSuspicion: 4, attr: 'morality',
  },
  {
    id: 'DY-X3', name: '巡按地方', node: '都察院', track: '刑名', minStage: '侍郎',
    silverCost: 100, baseGain: 10, factionDelta: { 清议: 6, 地方: -4, 勋贵: -3 },
    check: 85, failFactionDelta: { 地方: -10 }, failCourtRisk: 8, attr: 'morality',
  },
  {
    id: 'DY-H1', name: '河工奏议', node: '朝堂', track: '河工', minStage: '新科',
    silverCost: 120, baseGain: 6, factionDelta: { 地方: 4, 财赋: -2 }, attr: 'insight',
  },
  {
    id: 'DY-H2', name: '海塘督工', node: '朝堂', track: '河工', minStage: '部曹',
    silverCost: 180, baseGain: 8, factionDelta: { 地方: 5, 财赋: -4 },
    attrThreshold: { 河工: 40 },
    failConsequence: '海塘督工失察，河工与地方声望受损。', attr: 'insight',
  },
  {
    id: 'DY-H3', name: '赈灾督办', node: '朝堂', track: '河工', minStage: '郎中',
    silverCost: 150, baseGain: 10, factionDelta: { 地方: 6, 清议: 3, 财赋: -5 },
    settleSuspicion: 2, attr: 'insight',
  },
  {
    id: 'DY-J1', name: '书院讲学', node: '文渊阁', track: '教化', minStage: '新科',
    silverCost: 30, baseGain: 6, factionDelta: { 门生: 4 }, attr: 'culture',
  },
  {
    id: 'DY-J2', name: '乡试主考', node: '文渊阁', track: '教化', minStage: '郎中',
    silverCost: 60, baseGain: 8, factionDelta: { 门生: 5, 清议: 3, 勋贵: -2 },
    check: 70, failFactionDelta: { 清议: -6 }, failProtegeRisk: 5, attr: 'culture',
  },
  {
    id: 'DY-J3', name: '礼制修订', node: '文渊阁', track: '教化', minStage: '侍郎',
    silverCost: 80, baseGain: 10, factionDelta: { 宫廷: 4, 门生: -2, 清议: 3 },
    settleSuspicion: 2, attr: 'culture',
  },
];

export function dutyById(id: string): CourtDutyDef | undefined {
  return COURT_DUTIES.find((duty) => duty.id === id);
}

// ===== 差事分支事件（v2 规划 3.1 · P0-A） =====

export interface CourtDutyBranchEffect {
  /** 银两增减 */
  silver?: number;
  /** 疑心增减 */
  suspicion?: number;
  /** 朝局风险增减 */
  courtRisk?: number;
  /** 圣眷增减 */
  trust?: number;
  /** 轨政绩增减（作用于关联差事所属轨） */
  merit?: number;
  /** 产出线索（证据链源，可靠度 70、来源不衰减） */
  clue?: { title: string; faction: CourtFactionId };
  /** 派系关系增减 */
  faction?: Partial<Record<CourtFactionId, number>>;
  /** 结算叙事（写入 eventHistory 与 lastReport） */
  text: string;
}

export interface CourtDutyBranchOption {
  id: string;
  label: string;
  detail: string;
  effect: CourtDutyBranchEffect;
}

export interface CourtDutyBranch {
  id: string;
  dutyId: string;
  title: string;
  desc: string;
  options: CourtDutyBranchOption[];
}

export const COURT_DUTY_BRANCHES: CourtDutyBranch[] = [
  {
    id: 'br-Q1-库银', dutyId: 'DY-Q1',
    title: '库银短少', desc: '盘库清账时发现账实不符，短了三百两。库吏跪地求饶，说前任挪借未还。',
    options: [
      { id: 'a', label: '据实上报', detail: '奏明户部堂官，风险由我担，功绩在账上。', effect: { courtRisk: 5, merit: 6, faction: { 财赋: 4 }, text: '如实上报，户部震怒彻查。' } },
      { id: 'b', label: '密报中堂', detail: '把窟窿瞒下，私下报给当朝中堂讨个人情。', effect: { silver: 0, suspicion: 3, faction: { 财赋: 8 }, text: '中堂记下这份人情，短银由他出面抹平。' } },
    ],
  },
  {
    id: 'br-Q2-漕汛', dutyId: 'DY-Q2',
    title: '漕船遇汛', desc: '漕船行至淮河口遇汛，延误三日。船帮头目塞来银票，求报「风浪阻行」。',
    options: [
      { id: 'a', label: '如实呈报', detail: '延误即延误，如实写进漕册。', effect: { merit: 4, faction: { 清议: 2 }, text: '漕册如实，来年考成多了「不欺」二字。' } },
      { id: 'b', label: '谎报风浪', detail: '收下银票，按「风浪阻行」上报。', effect: { silver: 40, merit: 6, suspicion: 5, text: '风浪之说无人深究，银票入了私囊。' } },
    ],
  },
  {
    id: 'br-X1-请托', dutyId: 'DY-X1',
    title: '同乡请托', desc: '查案取证时，同乡故旧登门求情：案卷里牵连他家子侄，求网开一面。',
    options: [
      { id: 'a', label: '秉公查办', detail: '情面让路，证据照取。', effect: { faction: { 清议: 4, 财赋: -6 }, text: '秉公而断，清议称许，财赋一方却记了仇。' } },
      { id: 'b', label: '通融放水', detail: '收下礼单，把牵连的部分按下不表。', effect: { silver: 40, suspicion: 3, courtRisk: 2, text: '礼单入袖，案卷上少了一行字。' } },
    ],
  },
  {
    id: 'br-X2-疑点', dutyId: 'DY-X2',
    title: '案卷疑点', desc: '三司会审的案卷有疑点，可复核期限将至，勾决还是缓决只在一念之间。',
    options: [
      { id: 'a', label: '缓决复核', detail: '人命关天，宁可拖一期，也要复核清楚。', effect: { merit: -2, faction: { 清议: 3 }, text: '缓决复核，清议替你记了一笔仁厚。' } },
      { id: 'b', label: '照拟勾决', detail: '按原拟勾决，免得耽搁圣意。', effect: { trust: 3, faction: { 清议: -4 }, text: '勾决如期，圣眷见你办事利落。' } },
    ],
  },
  {
    id: 'br-H1-河银', dutyId: 'DY-H1',
    title: '河银挪用', desc: '河工奏议时查到一笔银子的流向可疑——像是被河臣挪去修了私宅。',
    options: [
      { id: 'a', label: '弹劾河臣', detail: '把实证递到都察院，撕开这个口子。', effect: { courtRisk: 4, clue: { title: '河银挪用实证', faction: '地方' }, text: '弹劾递上，河臣连夜派人来探口风。' } },
      { id: 'b', label: '装聋作哑', detail: '银子的去处大家心照不宣，不戳破。', effect: { suspicion: 2, faction: { 地方: 5 }, text: '河臣投桃报李，地方上多了一门人情。' } },
    ],
  },
  {
    id: 'br-H2-夫役', dutyId: 'DY-H2',
    title: '夫役逃亡', desc: '海塘督工途中，十几名夫役夜间逃走，监工报「溺于风浪」。',
    options: [
      { id: 'a', label: '追缉查实', detail: '命人追查去向，查一个明白。', effect: { merit: 4, courtRisk: 2, faction: { 地方: -4 }, text: '追回大半，塘工照旧，地方上怨声四起。' } },
      { id: 'b', label: '抚恤了事', detail: '按「溺于风浪」抚恤，息事宁人。', effect: { merit: -2, faction: { 地方: 4 }, text: '抚恤发下，无人再提，只是账上多了一笔糊涂钱。' } },
    ],
  },
  {
    id: 'br-J1-请愿', dutyId: 'DY-J1',
    title: '学子请愿', desc: '书院讲学散后，数名学子联名请愿：要求查办监院克扣膏火银。',
    options: [
      { id: 'a', label: '引经据典', detail: '借圣人之言点拨学子，教他们走正途陈情。', effect: { faction: { 清议: 4 }, text: '一番讲论，学子折服，清议又添几分。' } },
      { id: 'b', label: '训斥了事', detail: '以「妄议师长」训斥，把请愿压下去。', effect: { faction: { 宫廷: 4, 清议: -2 }, text: '学监感激，学子们却在背后摇头。' } },
    ],
  },
  {
    id: 'br-J3-加封', dutyId: 'DY-J3',
    title: '太后加封', desc: '礼制修订期间，太后身边的内侍传话：太后欲给自己娘家加封一等。',
    options: [
      { id: 'a', label: '遵太后意', detail: '依内侍之意，把加封写进礼单。', effect: { suspicion: 3, faction: { 宫廷: 8 }, text: '加封照办，宫里递出话来，记你一功。' } },
      { id: 'b', label: '依祖制驳', detail: '援引祖制，把加封驳回。', effect: { faction: { 清议: 4, 宫廷: -6 }, text: '祖制挡驾，清议称快，宫里却冷了脸色。' } },
    ],
  },
  {
    id: 'br-Q3-盐引', dutyId: 'DY-Q3',
    title: '盐引夹私', desc: '核销盐引时发现总商夹带私盐三千引，账面上却写成「途耗」。总商连夜送来一封没有落款的信。',
    options: [
      { id: 'a', label: '据实参奏', detail: '把私盐与账面对不上的一节写成参本。', effect: { merit: 6, courtRisk: 6, faction: { 清议: 4, 财赋: -6 }, text: '参本递上，盐运司连夜封了三处引窝，财赋一方开始疏远你。' } },
      { id: 'b', label: '收下补账', detail: '让对方把亏空补进账，私盐之事按下不表。', effect: { silver: 120, suspicion: 4, faction: { 财赋: 8 }, text: '亏空补齐，账目干净得像从未出过事。' } },
    ],
  },
  {
    id: 'br-X3-程仪', dutyId: 'DY-X3',
    title: '程仪三百', desc: '巡按到任，知府奉上三百两「程仪」，另附一卷请「过目」的旧案。案卷里缺了三页。',
    options: [
      { id: 'a', label: '退还并查案', detail: '把程仪原封退回，命人调出缺页的原本。', effect: { merit: 5, clue: { title: '地方馈赠名册', faction: '地方' }, faction: { 清议: 5, 地方: -8 }, text: '程仪退回，地方官场一夜之间安静下来，却也有人开始收拾行装。' } },
      { id: 'b', label: '收下程仪', detail: '收下银子，只按送来的案卷写复查结论。', effect: { silver: 100, suspicion: 4, faction: { 地方: 6 }, text: '复查结论写得工整，缺的三页始终没有出现。' } },
    ],
  },
  {
    id: 'br-H3-赈粮', dutyId: 'DY-H3',
    title: '赈粮缩水', desc: '赈灾督办开仓放粮，斗斛比官制小了三分。胥吏躬身说这是「沿途损耗」，百姓已在仓门外排到街尾。',
    options: [
      { id: 'a', label: '当场换斗彻查', detail: '换上官制斗斛，把缩水的部分一笔一笔追回来。', effect: { merit: 6, courtRisk: 4, faction: { 清议: 5, 地方: -6 }, text: '新斗一量，仓外哭声顿住；地方胥吏被押走时还在喊冤。' } },
      { id: 'b', label: '默认沿途损耗', detail: '照旧发放，把损耗写进奏报的附页。', effect: { silver: 60, suspicion: 3, faction: { 地方: 6 }, text: '奏报上「损耗」二字写得很轻，地方上却记住了你的默许。' } },
    ],
  },
  {
    id: 'br-J2-夹带', dutyId: 'DY-J2',
    title: '场内夹带', desc: '乡试第三场搜出举子夹带，其座师递来一张条子，只写了四个字：「念其年少」。',
    options: [
      { id: 'a', label: '依律黜落', detail: '按科场条例黜落，并把条子一并封存。', effect: { merit: 5, faction: { 清议: 4, 门生: -6 }, text: '榜下少了这个名字，贡院外的士子却在传你不徇私。' } },
      { id: 'b', label: '从轻发落', detail: '只罚停考一场，条子按原样退回。', effect: { silver: 50, suspicion: 4, courtRisk: 3, faction: { 门生: 8 }, text: '举子保住了功名，座师的人情也记在了你名下。' } },
    ],
  },
];

export function dutyBranchById(id: string): CourtDutyBranch | undefined {
  return COURT_DUTY_BRANCHES.find((branch) => branch.id === id);
}

/** 差事办结后 60% 概率触发分支事件；force 仅测试断言强制触发用。 */
export function rollDutyBranch(dutyId: string, force = false): CourtDutyBranch | undefined {
  const branch = COURT_DUTY_BRANCHES.find((item) => item.dutyId === dutyId);
  if (!branch) return undefined;
  if (!force && Math.random() >= 0.6) return undefined;
  return branch;
}

export function resolveDutyBranch(state: FamilyState, branchId: string, optionId: string): CourtActionResult {
  const ended = endedGuard(state);
  if (ended) return ended;
  const court = state.court;
  const branch = dutyBranchById(branchId);
  const duty = dutyById(branch?.dutyId ?? '');
  if (!court || !branch || !duty) return { ok: false, message: '找不到这件事。' };
  // 同年同一条分支只处置一次，防刷线索与数值。
  if (court.dutyYears[`分支:${branch.id}`] === state.year) {
    return { ok: false, message: '这件事今年已经处置过。' };
  }
  const option = branch.options.find((item) => item.id === optionId);
  if (!option) return { ok: false, message: '没有这个选择。' };
  const fx = option.effect;
  const parts: string[] = [];
  if (fx.silver) {
    applyResourceDelta(state, { silver: fx.silver });
    parts.push(`银 ${fx.silver > 0 ? '+' : ''}${fx.silver}`);
  }
  if (fx.suspicion) {
    addSuspicion(state, fx.suspicion);
    parts.push(`疑心 ${fx.suspicion > 0 ? '+' : ''}${fx.suspicion}`);
  }
  if (fx.courtRisk) {
    court.courtRisk = clamp(court.courtRisk + fx.courtRisk);
    parts.push(`风险 +${fx.courtRisk}`);
  }
  if (fx.trust) {
    court.imperialTrust = clamp(court.imperialTrust + fx.trust);
    parts.push(`圣眷 ${fx.trust > 0 ? '+' : ''}${fx.trust}`);
  }
  if (fx.merit) {
    addAchievement(state, duty.track, fx.merit);
    parts.push(`${duty.track} ${fx.merit > 0 ? '+' : ''}${fx.merit}`);
  }
  if (fx.faction) {
    Object.entries(fx.faction).forEach(([faction, delta]) => {
      changeAttitude(court, faction as CourtFactionId, Number(delta));
      parts.push(`${faction}${Number(delta) >= 0 ? '+' : ''}${delta}`);
    });
  }
  if (fx.clue) {
    const clueId = `clue-branch-${branch.id}-${state.year}`;
    if (!court.clues.some((clue) => clue.id === clueId)) {
      court.clues = [...court.clues, {
        id: clueId,
        title: fx.clue.title,
        source: '差事查办',
        reliability: 70,
        verified: true,
        truth: 'true' as const,
        tags: [duty.track, fx.clue.faction],
        relatedFaction: fx.clue.faction,
        consequence: '查办差事时得来的实据，可用于弹劾。',
      }].slice(-80);
      parts.push('线索 +1');
    }
  }
  court.dutyYears[`分支:${branch.id}`] = state.year;
  state.eventHistory.unshift(`第${state.year}年，${branch.title}：${option.label}，${fx.text}`);
  court.lastReport = `差事余波：${branch.title} · ${option.label} · ${fx.text}`;
  return { ok: true, message: `${branch.title}（${option.label}）· ${parts.join(' · ')}` };
}

export function dutiesForNode(node: string): CourtDutyDef[] {
  return COURT_DUTIES.filter((duty) => duty.node === node);
}

export function dutyCountThisYear(state: FamilyState): number {
  const court = state.court;
  if (!court) return 0;
  // 排除非差事标记（如「反噬」一年一次记号、差事分支余波），避免占用每年 2 件的差事配额。
  return Object.entries(court.dutyYears)
    .filter(([id, year]) => id !== '反噬' && !id.startsWith('分支:') && year === state.year)
    .length;
}

/** 引用某差事且尚未办完 / 未逾期的奉诏旨意；办完与逾期都会置 dutyDone，避免重复惩罚。 */
export function edictForDuty(state: FamilyState, dutyId: string): CourtEdict | undefined {
  return state.court?.edicts.find((edict) =>
    edict.kind === '中旨' && edict.dutyId === dutyId && !edict.dutyDone);
}

/** 奉诏时从已解锁差事里确定性取 1 条；中旨标题与轨同名，优先同轨。 */
function pickEdictDuty(state: FamilyState, title: string): CourtDutyDef | undefined {
  const court = state.court;
  if (!court) return undefined;
  const trackOf: Record<string, AchievementId> = {
    查勘河工: '河工',
    清理积案: '刑名',
    督办漕粮: '钱粮',
  };
  const preferred = trackOf[title];
  const unlocked = COURT_DUTIES.filter((duty) => stageIndex(court.careerStage) >= stageIndex(duty.minStage));
  if (!unlocked.length) return undefined;
  const sameTrack = preferred ? unlocked.filter((duty) => duty.track === preferred) : [];
  const pool = sameTrack.length ? sameTrack : unlocked;
  return pool[hashOf(`edict-duty:${title}`) % pool.length];
}

export interface DutyStatus {
  ok: boolean;
  reason: string;
  /** 0–1，属性对检定的把握，用于界面展示。 */
  odds: number;
}

function dutyAttribute(member: FamilyMember, attr: CourtDutyDef['attr']): number {
  if (attr === 'culture') return member.culture;
  if (attr === 'morality') return member.morality;
  return member.insight;
}

export function dutyCheckValue(state: FamilyState, duty: CourtDutyDef): number {
  const court = state.court;
  const member = courtLead(state);
  if (!court || !member) return 0;
  return dutyAttribute(member, duty.attr)
    + Math.floor(court.achievements[duty.track] / 4)
    + Math.floor(court.courtCapital / 5);
}

export function dutyStatus(state: FamilyState, duty: CourtDutyDef): DutyStatus {
  const court = state.court;
  const member = courtLead(state);
  if (!court || !member) return { ok: false, reason: '族中无人入品', odds: 0 };
  if (stageIndex(court.careerStage) < stageIndex(duty.minStage)) {
    return { ok: false, reason: `升至${duty.minStage}后解锁`, odds: 0 };
  }
  if (court.dutyYears[duty.id] === state.year) {
    return { ok: false, reason: '本年已办过此差', odds: 0 };
  }
  if (dutyCountThisYear(state) >= 2) {
    return { ok: false, reason: '本年差事已满 2 件', odds: 0 };
  }
  // 奉诏差事免银钱：跳过银不足检查，并在界面标明期限。
  const decree = edictForDuty(state, duty.id);
  if (decree && decree.dutyDueYear != null) {
    if (court.courtActionPoints <= 0 && globalActionPowerOf(state) <= 0) {
      return { ok: false, reason: '本年皇城行动已用尽', odds: 0 };
    }
    if (duty.check) {
      const value = dutyCheckValue(state, duty);
      return {
        ok: true,
        reason: `奉诏差事（免银 / 剩 ${Math.max(0, decree.dutyDueYear - state.year)} 年）`,
        odds: clamp(value / Math.max(1, duty.check), 0, 1),
      };
    }
    return { ok: true, reason: `奉诏差事（免银 / 剩 ${Math.max(0, decree.dutyDueYear - state.year)} 年）`, odds: 1 };
  }
  if (state.silver < duty.silverCost) {
    return { ok: false, reason: `还差 ${duty.silverCost - state.silver} 银`, odds: 0 };
  }
  if (court.courtActionPoints <= 0 && globalActionPowerOf(state) <= 0) {
    return { ok: false, reason: '本年皇城行动已用尽', odds: 0 };
  }
  const attrThreshold = duty.attrThreshold?.[duty.track];
  if (attrThreshold != null && court.achievements[duty.track] < attrThreshold) {
    return { ok: true, reason: `本轨政绩疲弱（${court.achievements[duty.track]}/${attrThreshold}，产出折减）`, odds: 0.6 };
  }
  if (duty.check) {
    const value = dutyCheckValue(state, duty);
    return { ok: true, reason: `检定 ${value}/${duty.check}`, odds: clamp(value / Math.max(1, duty.check), 0, 1) };
  }
  return { ok: true, reason: '无需检定', odds: 1 };
}

/**
 * 办差。`boost` 为真表示本次结算使用激励视频加成（收益 ×1.5，每年最多 2 次）。
 * 次数由本函数内的 consumeDutyBoost() 落账：次数不足时整笔结算不执行，
 * 也不会扣银 / 扣行动力，调用方无需再自行预检。
 */
export function resolveDuty(state: FamilyState, dutyId: string, boost = false): CourtActionResult {
  const ended = endedGuard(state);
  if (ended) return ended;
  const court = state.court;
  const duty = dutyById(dutyId);
  if (!court || !duty) return { ok: false, message: '找不到这项差事。' };
  const status = dutyStatus(state, duty);
  if (!status.ok) return { ok: false, message: status.reason };
  const member = courtLead(state);
  if (!member) return { ok: false, message: '族中无人入品。' };

  // 广告加成次数在数据层统一把关：原先只有 UI 读 iaaStatus()，
  // 真正结算的 resolveDuty 从不扣次数，导致次数永远用不完。
  // 次数不足时必须在扣银、扣行动力之前退出，保证零副作用。
  if (boost && iaaStatus(state).dutyLeft <= 0) {
    return { ok: false, message: '本年加成次数已用完。' };
  }

  // 奉诏差事免银钱：不扣成本，也不参与「银不足」判定。
  const decree = edictForDuty(state, duty.id);
  if (duty.silverCost > 0 && !decree) applyResourceDelta(state, { silver: -duty.silverCost });
  const spent = spendCourtAction(state);
  if (!spent.ok) {
    if (duty.silverCost > 0 && !decree) applyResourceDelta(state, { silver: duty.silverCost });
    return spent;
  }

  const attrValue = dutyAttribute(member, duty.attr);
  const bonus = Math.floor(attrValue / 25);
  const stageBonus = Math.floor(stageIndex(court.careerStage) / 2);
  const department = member.courtDepartment ?? '';
  const matchNode: Record<CourtDutyNode, string[]> = {
    户部银库: ['户部'],
    都察院: ['都察院', '刑部'],
    朝堂: ['工部'],
    文渊阁: ['礼部', '翰林院'],
  };
  const match = matchNode[duty.node].includes(department) ? 1 : 0;
  const industryBonus = duty.track === '钱粮'
    ? (state.industries.shop.level >= 3 ? 1 : 0)
    : duty.track === '河工'
      ? (state.industries.farm.level >= 3 ? 1 : 0)
      : duty.track === '教化'
        ? (state.industries.school.level >= 3 ? 1 : 0)
        : 0;
  const penalty = Math.floor(court.imperialSuspicion / 40);
  let gain = clamp(duty.baseGain + bonus + stageBonus + match + industryBonus - penalty, 4, 12);
  // 真正落账时才扣次数：上面任何一步失败都不消耗本年额度。
  const boosted = boost && consumeDutyBoost(state);
  if (boosted) gain = Math.round(gain * 1.5);

  // §4.4 属性阈值：本轨政绩低于阈值 → 产出折减（默认 −2）/ 挂延迟后果。
  const attrThreshold = duty.attrThreshold?.[duty.track];
  const underAttr = attrThreshold != null && court.achievements[duty.track] < attrThreshold;
  if (underAttr) {
    gain = Math.max(4, gain - (duty.thresholdGainPenalty ?? 2));
    if (duty.failConsequence) {
      court.pendingConsequences = [...court.pendingConsequences, {
        id: `duty-${duty.id}-${state.year}`,
        dueYear: state.year + 1,
        text: duty.failConsequence,
        achievement: duty.track,
        achievementDelta: -8,
        faction: { 地方: -8 },
      }].slice(-24);
    }
  }

  let failed = false;
  if (duty.check) {
    const value = dutyCheckValue(state, duty);
    failed = value < duty.check;
    if (failed) gain = Math.floor(gain * 0.5);
  }

  addAchievement(state, duty.track, gain);
  Object.entries(duty.factionDelta).forEach(([faction, delta]) => {
    changeAttitude(court, faction as CourtFactionId, Number(delta));
  });
  court.dutyYears[duty.id] = state.year;
  let message = `${failed ? '办差失手' : '办差'}：${duty.name} · ${duty.track} +${gain}`;
  if (boosted) message += ' · 广告加成 ×1.5';
  if (state.industries && duty.track === '钱粮' && state.industries.shop.level >= 3) message += ' · 商铺加成';
  if (underAttr) message += ' · 本轨疲弱';
  // §4.4 结算即加疑心（成功失败都加）。
  if (duty.settleSuspicion) {
    addSuspicion(state, duty.settleSuspicion);
    message += ` · 疑心 +${duty.settleSuspicion}`;
  }
  if (failed) {
    // §2.5 反噬一年只触发一次：同年第二条失败不再结算反噬惩罚（产出减半保留）。
    const backlashDone = court.dutyYears['反噬'] === state.year;
    if (!backlashDone) court.dutyYears['反噬'] = state.year;
    if (!backlashDone) {
      if (duty.failSilver) {
        applyResourceDelta(state, { silver: -duty.failSilver });
        message += ` · 银 -${duty.failSilver}`;
      }
      if (duty.failSuspicion) {
        addSuspicion(state, duty.failSuspicion);
        message += ` · 疑心 +${duty.failSuspicion}`;
      }
      if (duty.failCourtRisk) {
        court.courtRisk = clamp(court.courtRisk + duty.failCourtRisk);
        message += ` · 风险 +${duty.failCourtRisk}`;
      }
      if (duty.failProtegeRisk) {
        court.protegeRiskBonus = clamp(court.protegeRiskBonus + duty.failProtegeRisk, 0, 100);
        message += ` · 门生案发率 +${duty.failProtegeRisk}%`;
      }
      Object.entries(duty.failFactionDelta ?? {}).forEach(([faction, delta]) => {
        changeAttitude(court, faction as CourtFactionId, Number(delta));
        message += ` · ${faction}${Number(delta) >= 0 ? '+' : ''}${delta}`;
      });
      if (duty.failConsequence) {
        court.pendingConsequences = [...court.pendingConsequences, {
          id: `duty-${duty.id}-${state.year}`,
          dueYear: state.year + 1,
          text: duty.failConsequence,
          achievement: duty.track,
          achievementDelta: -8,
          faction: { 地方: -8 },
        }].slice(-24);
      }
    }
  } else {
    Object.entries(duty.factionDelta).forEach(([faction, delta]) => {
      message += ` · ${faction}${Number(delta) >= 0 ? '+' : ''}${delta}`;
    });
  }

  if (decree) {
    decree.dutyDone = true;
    message += ' · 奉诏差事已了';
  }

  court.lastReport = message;
  state.eventHistory.unshift(`第${state.year}年，皇城${message}`);
  return { ok: true, message, usedGlobal: spent.usedGlobal };
}

// ===== 大朝会与 24 条议题 =====

type FactionDelta = Partial<Record<CourtFactionId, number>>;

function opt(
  id: string,
  label: string,
  detail: string,
  silverCost: number,
  actionCost: 0 | 1,
  scoreBonus: number,
  trackBonus: number,
  suspicion: number,
  factionDelta: FactionDelta,
  consequence?: CourtAgendaConsequence,
  requireVerifiedClues?: number,
  requireTagClues?: number,
  storylineBoost?: boolean,
  protegeLoyaltyPenalty?: number,
): CourtAgendaOption {
  return {
    id,
    label,
    detail,
    silverCost,
    actionCost,
    scoreBonus,
    trackBonus,
    suspicion,
    factionDelta,
    consequence,
    requireVerifiedClues,
    requireTagClues,
    storylineBoost,
    protegeLoyaltyPenalty,
  };
}

function agenda(
  id: string,
  title: string,
  body: string,
  track: AchievementId,
  baseGain: number,
  support: CourtFactionId[],
  oppose: CourtFactionId[],
  minStage: CareerStage,
  options: CourtAgendaOption[],
  storyline?: '新政' | '边患' | '储位',
): CourtAgendaDef {
  return { id, title, body, track, baseGain, support, oppose, minStage, options, storyline };
}

const trackConsequence = (
  offset: number,
  text: string,
  track: AchievementId,
  delta: number,
  faction?: FactionDelta,
  protegeRisk?: number,
): CourtAgendaConsequence => ({
  dueYearOffset: offset,
  text,
  track,
  trackDelta: delta,
  faction,
  protegeRisk,
});

export const COURT_AGENDAS: CourtAgendaDef[] = [
  agenda(
    'C13', '漕运改海', '漕船北上连年误期，海运之议再起。走海路能省下大笔盘剥，却要动漕帮与沿河州县的饭碗。',
    '钱粮', 10, ['财赋', '宫廷'], ['地方', '勋贵'], '新科', [
      opt('A', '试运海运', '开一条海路试运，余粮仍走运河。', 800, 0, 4, 2, 3, { 地方: -15, 财赋: 4 }, trackConsequence(2, '海路试运见到成效，漕粮损耗下降。', '钱粮', 8)),
      opt('B', '半改半留', '只改两成漕粮，留出转圜。', 300, 0, 1, 1, 1, { 地方: -6, 财赋: 2 }),
      opt('C', '维持旧制', '不碰漕帮与沿河生计，等下一次决口。', 0, 0, -4, 0, 0, { 地方: 5, 财赋: -8 }),
    ],
  ),
  agenda(
    'C14', '盐引清查', '两淮盐引账目积弊多年，盐商与勋贵互为表里。彻查能追赃，也会把许多人的名字写进案卷。',
    '钱粮', 9, ['财赋', '清议'], ['勋贵', '地方'], '部曹', [
      opt('A', '彻查盐引', '从旧引一路查到现银。', 0, 1, 3, 2, 3, { 勋贵: -15, 财赋: 4 }, trackConsequence(3, '盐引追赃解入户部银库。', '钱粮', 4, { 财赋: 4 })),
      opt('B', '只查两淮', '先动一个盐区，给其余人留出补账时间。', 60, 0, 1, 1, 1, { 勋贵: -8, 财赋: 2 }),
      opt('C', '留中不发', '把折子压在案上。', 0, 0, -3, 0, 0, { 清议: -10 }),
    ],
  ),
  agenda(
    'C15', '清丈田亩', '田亩册与实征差出三成。清丈能补国库，也会把地方乡绅逼到台面上。',
    '钱粮', 12, ['财赋', '清议'], ['地方', '勋贵'], '部曹', [
      opt('A', '全国清丈', '从北直隶推到江南。', 200, 0, 3, 2, 2, { 地方: -20, 财赋: 5 }, trackConsequence(3, '清丈增出的田亩开始起税。', '钱粮', 10, { 地方: -5 })),
      opt('B', '先清一省', '选一个积弊最重的省份试办。', 80, 0, 1, 1, 1, { 地方: -8, 财赋: 2 }),
      opt('C', '缓行清丈', '维持旧册，地方得以喘息。', 0, 0, -2, 0, 0, { 地方: 5, 清议: -8 }),
    ],
  ),
  agenda(
    'C16', '边饷拖欠', '北边军镇已欠饷数月，军中怨气顺着驿路传回京城。补发要银，不补要命。',
    '钱粮', 8, ['勋贵'], ['财赋'], '新科', [
      opt('A', '全额补发', '先稳住军心，再与户部慢慢算账。', 500, 0, 3, 1, 0, { 勋贵: 20, 财赋: -10 }),
      opt('B', '补发一半', '先发三个月，余数分期。', 250, 0, 1, 1, 0, { 勋贵: 8, 财赋: -5 }),
      opt('C', '继续拖延', '让边军再等一个冬天。', 0, 0, -2, 0, 5, { 勋贵: -25 }, trackConsequence(2, '边军怨气上达御前，朝廷被迫追责。', '钱粮', -4, { 勋贵: -10 })),
    ],
  ),
  agenda(
    'C17', '宗禄积欠', '宗室岁禄积压多年，宗人府与户部互相推诿。减禄会得罪宗室，加税会得罪地方。',
    '钱粮', 9, ['宫廷'], ['财赋', '清议'], '新科', [
      opt('A', '议减宗禄', '按支系远近削减远支岁禄。', 0, 0, 1, 1, 1, { 宫廷: -15, 清议: 5 }),
      opt('B', '加征商税', '让商户分担宗禄缺口。', 0, 0, -2, 0, 2, { 清议: -12, 地方: -8 }),
      opt('C', '折银支给', '把本色折成银两，先解眼前。', 100, 0, 2, 1, 0, { 宫廷: 5 }, trackConsequence(2, '折银之策缓解了宗禄压力。', '钱粮', 6)),
    ],
  ),
  agenda(
    'C18', '商税加征', '国库吃紧，户部把目光投向商路。加税能补账，也会让沿路商铺先缩手。',
    '钱粮', 10, ['财赋'], ['地方', '清议'], '部曹', [
      opt('A', '加征商税', '对大宗商货加一道税。', 0, 0, 2, 1, 1, { 地方: -12, 清议: -10, 财赋: 6 }, trackConsequence(2, '商路恢复，税额逐渐稳定。', '钱粮', 6, { 地方: 5 })),
      opt('B', '维持原税', '不加也不减，让户部另想办法。', 0, 0, -1, 0, 0, { 财赋: -8 }),
      opt('C', '减免商税', '以恤商换取地方与清议支持。', 0, 0, -2, 0, 0, { 地方: 10, 清议: 6 }, trackConsequence(2, '商税减免后，市面重新活络。', '钱粮', -4, { 地方: 5 })),
    ],
  ),
  agenda(
    'C19', '库银失窃', '户部银库夜里少了三万两，库吏说是耗损，账册却对不上。查到底会碰到宫里的人。',
    '钱粮', 8, ['财赋', '清议'], ['宫廷'], '新科', [
      opt('A', '查到底', '封库、点册、提审库吏。', 0, 1, 2, 1, 8, { 财赋: 5 }, trackConsequence(2, '库银案牵出内库旧账。', '钱粮', 2, { 宫廷: -5 })),
      opt('B', '补账了事', '用一笔杂项把缺口抹平。', 120, 0, 1, 1, 2, { 财赋: 2 }),
      opt('C', '压下不查', '让这件事停在银库门口。', 0, 0, -2, 0, 0, { 宫廷: 8, 清议: -10 }, trackConsequence(2, '库银旧案被御史重新翻出。', '钱粮', -3, { 宫廷: -6 })),
    ],
  ),
  agenda(
    'C20', '赈灾银下落', '南直隶报灾，赈银拨下去却只见到一半。是灾情被夸大，还是银子在半路换了主人。',
    '钱粮', 9, ['清议', '地方'], ['财赋'], '新科', [
      opt('A', '先垫后查', '让地方先开仓，朝廷随后核账。', 60, 0, 2, 2, 0, { 地方: 3 }, trackConsequence(3, '赈灾账目追回一部分。', '钱粮', 4, { 清议: 3 })),
      opt('B', '只赈不查', '先救眼前的人，账以后再算。', 0, 0, 0, 1, 0, { 清议: -5, 地方: 2 }),
      opt('C', '派员查账', '从拨银一路查到县仓。', 0, 1, 2, 0, 1, { 清议: 4, 财赋: -10 }, trackConsequence(3, '查账追回被侵吞的赈银。', '刑名', 4, { 财赋: -4 })),
    ],
  ),
  agenda(
    'C21', '科场舞弊', '今科乡试有人提前拿到题目，举子们在贡院外烧了号舍。查与不查，都会得罪一批人。',
    '刑名', 10, ['清议', '门生'], ['勋贵'], '新科', [
      opt('A', '彻查科场', '从主考查到递题的书吏。', 0, 1, 3, 2, 0, { 门生: -1, 清议: 10, 勋贵: -6 }, trackConsequence(2, '科场案结，门生网络出现裂缝。', '刑名', 3, { 门生: -4 }, 10)),
      opt('B', '只办主考', '止于主考一人，不再往上追。', 0, 0, 1, 2, 0, { 勋贵: 5, 清议: -5 }),
      opt('C', '压卷不发', '把证据封进礼部库房。', 0, 0, -3, 0, 4, { 清议: -15 }),
    ],
  ),
  agenda(
    'C22', '贪墨案', '一名四品官被查出侵吞河工银。他背后站着谁，决定了这案子能办到哪一步。',
    '刑名', 11, ['清议'], ['财赋', '宫廷'], '部曹', [
      opt('A', '依卷定案', '按已核实的案卷一条条定。', 0, 0, 3, 5, 0, { 清议: 5, 财赋: -12 }, trackConsequence(3, '贪墨案牵扯出的旧账被逐一清算。', '刑名', 4, { 清议: 8 }), 2, 2),
      opt('B', '追赃减刑', '先追回银子，再谈罪名。', 0, 0, 1, 3, 0, { 清议: 3, 财赋: -8 }, { dueYearOffset: 1, text: '追赃入库，户部暂解燃眉。', silver: 150, track: '钱粮', trackDelta: 2 }),
      opt('C', '罚俸了事', '留其官职，罚几年俸禄。', 0, 0, -1, 1, 0, { 宫廷: 5 }),
    ],
  ),
  agenda(
    'C23', '文字狱', '一本地方文集被指讥讽朝政。兴狱能立威，也会让天下读书人闭口。',
    '刑名', 8, ['宫廷'], ['清议', '门生'], '部曹', [
      opt('A', '兴狱究办', '把作者、刻书人、作序者一并拿问。', 0, 0, 1, 0, 10, { 清议: -30, 宫廷: 10 } as FactionDelta),
      opt('B', '只问首犯', '只办作者，不牵连门生。', 0, 0, 0, 1, 3, { 清议: -12, 宫廷: 3 } as FactionDelta),
      opt('C', '封还上谕', '以不合律例为由把案子退回。', 0, 0, 1, 1, 3, { 清议: 15, 宫廷: -15 }, trackConsequence(2, '封还文字狱的余波在士林中发酵。', '刑名', 2, { 清议: 10, 宫廷: -5 })),
    ],
  ),
  agenda(
    'C24', '边将失机', '北边一战折了三千人，边将却把败报写成小挫。军报与塘报对不上。',
    '刑名', 9, ['清议'], ['勋贵'], '部曹', [
      opt('A', '阵前斩将', '以军法立威。', 0, 0, 1, 1, 0, { 勋贵: -20, 清议: 8 } as FactionDelta),
      opt('B', '戴罪立功', '留其职，限期补过。', 100, 0, 2, 1, 0, { 勋贵: 5 }, { dueYearOffset: 2, text: '边将戴罪立功，边线暂稳。', track: '刑名', trackDelta: 2, faction: { 勋贵: 5 } }),
      opt('C', '掩败为胜', '把败报压下去，先保军心。', 0, 0, 0, 0, 5, { 清议: -6, 勋贵: 10 }, { dueYearOffset: 2, text: '掩败之事泄露，朝廷震动。', courtRisk: 10, suspicion: 5, track: '刑名', trackDelta: -6 }),
    ],
  ),
  agenda(
    'C25', '宗室案', '一名宗室被控私蓄甲士。宗人府想自审，清议要求三司会审。',
    '刑名', 9, ['宫廷'], ['清议'], '部曹', [
      opt('A', '宗人府自审', '把案子留在宗室内部。', 0, 0, 1, 0, 1, { 宫廷: 8, 清议: -8 } as FactionDelta),
      opt('B', '三司会审', '让刑部、都察院、大理寺共同问案。', 0, 1, 2, 2, 0, { 宫廷: -10, 清议: 10 } as FactionDelta, trackConsequence(2, '三司会审牵出宗室与地方的旧账。', '刑名', 3, { 清议: 5 })),
      opt('C', '缓办待查', '先把人软禁，不再扩大。', 0, 0, -1, 1, 0, { 宫廷: 3 }),
    ],
  ),
  agenda(
    'C26', '旧案翻案', '十年前的一桩谋逆案，卷宗里出现了不该有的空白。翻案能还人清白，也会把当年的主审拖下水。',
    '刑名', 12, ['清议'], ['宫廷', '勋贵'], '侍郎', [
      opt('A', '上奏翻案', '以三份同源铁证重开旧案。', 0, 0, 4, 3, 0, { 清议: 20, 宫廷: -15, 勋贵: -10 } as FactionDelta, trackConsequence(3, '旧案平反，清议声望大涨。', '刑名', 4, { 清议: 10 }), 3, 3),
      opt('B', '维持原判', '不碰已经落灰的卷宗。', 0, 0, -2, 0, 0, { 清议: -12 }),
      opt('C', '补卷存疑', '把空白处补上，留待后人。', 80, 0, 0, 2, 6, { 清议: 1 }),
    ],
  ),
  agenda(
    'C27', '河决急修', '黄河在曹县决口，运道与农田同时告急。急修要银，不修要命。',
    '河工', 12, ['地方', '财赋'], ['勋贵'], '新科', [
      opt('A', '急修决口', '调民夫、石料，先堵口。', 400, 0, 3, 2, 0, { 地方: 15, 财赋: -8 } as FactionDelta, trackConsequence(2, '决口合龙，沿河秋粮保住。', '河工', 5, { 地方: 3 })),
      opt('B', '以工代赈', '用灾民修堤，银粮一并支给。', 250, 0, 2, 2, 0, { 地方: 8, 财赋: -4 } as FactionDelta, trackConsequence(2, '以工代赈稳住灾民。', '河工', 3, { 地方: 2 })),
      opt('C', '暂不修', '等秋后再议。', 0, 0, -4, 0, 0, { 地方: -30 }, { dueYearOffset: 2, text: '决口扩大，赈灾与重修多耗巨款。', silver: -200, track: '河工', trackDelta: -4 }),
    ],
  ),
  agenda(
    'C28', '海塘工程', '东海海塘年久失修，潮灾一年比一年近。分段修还是三年大工，朝中各有算法。',
    '河工', 11, ['地方'], ['财赋'], '部曹', [
      opt('A', '三年大工', '一次修到百年标准。', 600, 0, 3, 2, 0, { 地方: 12, 财赋: -10 } as FactionDelta, trackConsequence(3, '海塘大工告成，潮灾退去。', '河工', 6, { 地方: 10 })),
      opt('B', '分段兴修', '先修最险的三段。', 300, 0, 1, 1, 0, { 地方: 5, 财赋: -4 } as FactionDelta),
      opt('C', '缓修', '把银子留给别处。', 0, 0, -2, 0, 0, { 地方: -10 }),
    ],
  ),
  agenda(
    'C29', '书院赐额', '江南一座书院求赐御额。赐额能收士心，也会让书院背后的门生网络更显眼。',
    '教化', 7, ['门生', '清议'], ['宫廷'], '新科', [
      opt('A', '赐额', '给书院一块御笔匾额。', 30, 0, 2, 2, 0, { 门生: 8, 宫廷: -5 } as FactionDelta, trackConsequence(2, '书院声名远播，士子来投。', '教化', 3, { 门生: 3 })),
      opt('B', '赐书', '不赐额，只赐一批官书。', 10, 0, 1, 1, 0, { 门生: 4 }),
      opt('C', '不赐', '让书院自行经营。', 0, 0, -1, 0, 0, { 门生: -8 }),
    ],
  ),
  agenda(
    'C30', '礼制之争', '郊祀该遵旧制还是从新议，礼部与内阁各执一词。站错边，会被记很多年。',
    '教化', 8, ['宫廷', '清议'], ['门生'], '部曹', [
      opt('A', '遵旧制', '一切照祖宗成法。', 0, 0, 1, 1, 0, { 宫廷: 8, 门生: -10 } as FactionDelta),
      opt('B', '从新议', '按当朝需要重定仪注。', 0, 0, 0, 2, 8, { 门生: 10, 宫廷: -10 } as FactionDelta),
      opt('C', '付廷议', '让六部九卿各抒己见。', 50, 0, 2, 1, 0, { 宫廷: 2, 清议: 2, 门生: 2, 勋贵: 2, 财赋: 2, 地方: 2 } as FactionDelta),
    ],
  ),
  agenda(
    'C31', '国子监案', '国子监祭酒被控卖监生名额。门生网络与清议同时盯着这份名单。',
    '教化', 8, ['门生'], ['宫廷'], '部曹', [
      opt('A', '严查监生', '从捐监名册一路查到授课。', 0, 1, 2, 2, 1, { 门生: -6, 宫廷: -5 } as FactionDelta, trackConsequence(2, '国子监案牵连门生，案发率上升。', '教化', -2, { 门生: -3 }, 5), undefined, undefined, undefined, 10),
      opt('B', '革退监生', '只革除冒名者，不追上官。', 0, 0, 1, 1, 0, { 门生: -6 }),
      opt('C', '压案', '把名册锁进礼部。', 0, 0, -1, 0, 0, { 宫廷: 5, 清议: -8 } as FactionDelta, { dueYearOffset: 2, text: '国子监旧案被门生带出。', suspicion: 4, faction: { 门生: -4, 清议: -4 } }),
    ],
  ),
  agenda(
    'C32', '立储风波', '储位久悬，宫内外都在猜。明立能安人心，密建能留后手，不表态则两边都记你一笔。',
    '刑名', 10, ['宫廷', '勋贵'], ['清议'], '郎中', [
      opt('A', '明立储君', '请早定名分。', 0, 0, 2, 2, 5, { 宫廷: 12, 清议: -15 } as FactionDelta, trackConsequence(3, '储位既定，朝局暂时安稳。', '刑名', 3, { 宫廷: 4 })),
      opt('B', '密建储贰', '把名字写进密匣。', 0, 0, 1, 1, 8, { 宫廷: 8 } as FactionDelta, { dueYearOffset: 3, text: '密匣之事被人窥见。', suspicion: 6, courtRisk: 8 }, undefined, undefined, true),
      opt('C', '不表态', '以“非臣下所当议”回绝。', 0, 0, -1, 0, 0, { 宫廷: -8, 清议: 5 } as FactionDelta),
    ], '储位'),
  agenda(
    'C33', '密诏', '一纸密诏从内廷递出，没有经过内阁。接与不接，都会留下痕迹。',
    '刑名', 0, ['宫廷'], ['清议', '门生', '地方', '勋贵', '财赋'], '郎中', [
      opt('A', '奉诏', '按密诏行事。', 0, 0, 0, 0, 8, { 宫廷: 15 } as FactionDelta),
      opt('B', '缓办', '先拖几日，看看风向。', 0, 0, 0, 0, 3, { 宫廷: -5 } as FactionDelta),
      opt('C', '封还', '以不合祖制为由退回。', 0, 0, 0, 0, 10, { 清议: 15, 宫廷: -20 } as FactionDelta),
    ], '储位'),
  agenda(
    'C34', '宦官干政', '内廷司礼监开始替皇帝批红，六部奏章要先过一道内官的手。',
    '刑名', 10, ['清议'], ['宫廷'], '部曹', [
      opt('A', '上疏弹劾', '点名司礼监越权。', 0, 1, 3, 2, 10, { 清议: 20, 宫廷: -15 } as FactionDelta, trackConsequence(2, '弹劾宦官之后，清议声望上扬。', '刑名', 3, { 清议: 8 })),
      opt('B', '请调离内官', '不撕破脸，只把人调走。', 0, 0, 1, 1, 2, { 宫廷: -5, 清议: 3 } as FactionDelta),
      opt('C', '依附内廷', '借内官的批红推自己的折子。', 0, 0, 0, 0, 5, { 宫廷: 10, 清议: -20 } as FactionDelta),
    ],
  ),
  agenda(
    'C35', '太后寿宴', '太后千秋节将至，办与不办、办多大，都是朝臣对宫廷态度的一次公开表态。',
    '钱粮', 6, ['宫廷', '财赋'], ['清议'], '新科', [
      opt('A', '大办寿宴', '按最高规格操办。', 200, 0, 2, 1, 0, { 宫廷: 15, 清议: -10 } as FactionDelta, trackConsequence(2, '寿宴之后，宫廷对家族多有回护。', '钱粮', 2, { 宫廷: 5 })),
      opt('B', '从简操办', '礼数周到，不事铺张。', 60, 0, 1, 1, 0, { 宫廷: 6, 清议: 3 } as FactionDelta),
      opt('C', '不办', '以国库空虚为由停办。', 0, 0, -1, 0, 0, { 宫廷: -15, 清议: 5 } as FactionDelta),
    ],
  ),
  agenda(
    'C36', '宫变流言', '坊间盛传宫中将有变，禁军连夜换防。流言未必真，但处理不好就会变成真的。',
    '刑名', 11, ['勋贵', '宫廷'], ['清议'], '侍郎', [
      opt('A', '彻查流言', '从禁军与坊市两头查。', 0, 1, 2, 2, 10, { 清议: 4, 勋贵: -4 }, { dueYearOffset: 2, text: '宫变流言查到禁军旧部。', suspicion: 4, faction: { 勋贵: -6 }, track: '刑名', trackDelta: 4 }),
      opt('B', '封锁消息', '先稳住宫门与坊市。', 0, 0, 1, 0, 0, { 宫廷: 8, 清议: -12 } as FactionDelta, { dueYearOffset: 2, text: '封锁流言反而坐实了猜测。', courtRisk: 10, suspicion: 4 }),
      opt('C', '按兵不动', '不查也不封，等它自己过去。', 0, 0, -2, 0, 15, { 清议: -5 }, { dueYearOffset: 2, text: '宫变流言演成一场夜惊。', courtRisk: 25, faction: { 勋贵: -15 } }),
    ], '储位'),
];

export function agendaById(id: string): CourtAgendaDef | undefined {
  return COURT_AGENDAS.find((item) => item.id === id);
}

function shuffleByYear<T>(items: T[], year: number, salt: string): T[] {
  const result = [...items];
  let hash = 23 + hashOf(`${salt}:${year}`);
  for (let i = result.length - 1; i > 0; i -= 1) {
    hash = (hash * 37 + 11) % 100003;
    const j = hash % (i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function ensureAssembly(state: FamilyState): CourtAssemblyState | null {
  const court = state.court;
  if (!court) return null;
  if (court.assembly?.year === state.year) return court.assembly;
  if (stageIndex(court.careerStage) < 0) return null;
  const kind: '京察' | '常朝' = state.year % 6 === 0 ? '京察' : '常朝';
  const pool = COURT_AGENDAS.filter((item) =>
    item.id !== 'C33'
    && stageIndex(court.careerStage) >= stageIndex(item.minStage)
  );
  // 京察年不设常朝三选一，只结算六年一次的考功，界面走京察结果页。
  const picked = kind === '京察'
    ? []
    : shuffleByYear(pool, state.year, 'assembly').slice(0, 3).map((item) => item.id);
  court.assembly = {
    year: state.year,
    kind,
    agendaIds: picked,
    chosenId: null,
    chosenOptionId: null,
    lobbiedFaction: null,
    resolved: false,
    result: null,
    score: 0,
  };
  return court.assembly;
}

export function assemblyAgendas(state: FamilyState): CourtAgendaDef[] {
  const assembly = ensureAssembly(state);
  if (!assembly) return [];
  return assembly.agendaIds
    .map((id) => agendaById(id))
    .filter((item): item is CourtAgendaDef => Boolean(item));
}

export function lobbyAssembly(state: FamilyState, faction: CourtFactionId): CourtActionResult {
  const ended = endedGuard(state);
  if (ended) return ended;
  const court = state.court;
  const assembly = ensureAssembly(state);
  if (!court || !assembly) return { ok: false, message: '朝会尚未开启。' };
  if (assembly.resolved) return { ok: false, message: '本年朝会已经结束。' };
  if (court.lobbiedYear === state.year) return { ok: false, message: '本年已经疏通过一次，不能再递话。' };
  if (state.silver < 60) return { ok: false, message: `还差 ${60 - state.silver} 银。` };
  applyResourceDelta(state, { silver: -60 });
  court.lobbiedFaction = faction;
  court.lobbiedYear = state.year;
  assembly.lobbiedFaction = faction;
  changeAttitude(court, faction, 6);
  addSuspicion(state, 1);
  court.lastReport = `已向${faction}递话，本年朝会得其一臂之力。`;
  // 疏通只花银钱与疑心，不占行动力（规格 §3.1）。
  return { ok: true, message: court.lastReport, usedGlobal: false };
}

export interface AgendaScoreView {
  score: number;
  supportSum: number;
  opposeSum: number;
  achievementBonus: number;
  capitalBonus: number;
  storylineBonus: number;
  lobbyBonus: number;
  /** 引用本年邸报的加成：真报 +4 / 伪证 −12 / 半真 0。 */
  dailyBonus: number;
  suspicionPenalty: number;
}

export function agendaScore(
  state: FamilyState,
  def: CourtAgendaDef,
  option: CourtAgendaOption,
  assembly: CourtAssemblyState,
): AgendaScoreView {
  const court = state.court!;
  const supportSum = def.support.reduce((sum, id) => sum + (court.factionNodes[id]?.strength ?? 0), 0);
  const opposeSum = def.oppose.reduce((sum, id) => sum + (court.factionNodes[id]?.strength ?? 0), 0);
  const achievementBonus = court.achievements[def.track] * 0.12;
  const capitalBonus = court.courtCapital / 30;
  const storylineBonus = def.storyline && court.storyline === def.storyline ? 8 : 0;
  const lobbyBonus = assembly.lobbiedFaction ? 6 : 0;
  const suspicionPenalty = court.imperialSuspicion * 0.1;
  // 议题页显式引用的本年邸报：与议题同题材且已查证才生效。
  let dailyBonus = 0;
  const referenced = assembly.referencedDailyId
    ? court.dailyReport?.items.find((item) => item.id === assembly.referencedDailyId)
    : undefined;
  if (referenced && referenced.tag === def.track && referenced.checked) {
    dailyBonus = referenced.truth === 'true' ? 4 : referenced.truth === 'false' ? -12 : 0;
  }
  const score = Math.round(
    50
    + supportSum / 8
    - opposeSum / 6
    + achievementBonus
    + capitalBonus
    + storylineBonus
    + lobbyBonus
    + option.scoreBonus
    + dailyBonus
    - suspicionPenalty,
  );
  return {
    score,
    supportSum,
    opposeSum,
    achievementBonus,
    capitalBonus,
    storylineBonus,
    lobbyBonus,
    dailyBonus,
    suspicionPenalty,
  };
}

function resultOfScore(score: number): '大胜' | '通过' | '搁置' | '驳回' {
  if (score >= 75) return '大胜';
  if (score >= 55) return '通过';
  if (score >= 45) return '搁置';
  return '驳回';
}

function verifiedClueCount(state: FamilyState): number {
  return state.court?.clues.filter((clue) => clue.verified).length ?? 0;
}

function tagClueCount(state: FamilyState, def: CourtAgendaDef): number {
  const tags = new Set<string>(def.support.map((id) => id as string));
  return state.court?.clues.filter((clue) => clue.verified
    && clue.tags.some((tag) => tags.has(tag) || tag === def.track)).length ?? 0;
}

export function optionAvailable(state: FamilyState, def: CourtAgendaDef, option: CourtAgendaOption): { ok: boolean; reason: string } {
  const court = state.court;
  if (!court) return { ok: false, reason: '皇城尚未开启' };
  if (option.requireVerifiedClues && verifiedClueCount(state) < option.requireVerifiedClues) {
    return { ok: false, reason: `需 ${option.requireVerifiedClues} 条已验证线索` };
  }
  if (option.requireTagClues && tagClueCount(state, def) < option.requireTagClues) {
    return { ok: false, reason: `需 ${option.requireTagClues} 条同源线索` };
  }
  if (state.silver < option.silverCost) return { ok: false, reason: `还差 ${option.silverCost - state.silver} 银` };
  if (option.actionCost > 0 && court.courtActionPoints <= 0 && globalActionPowerOf(state) <= 0) {
    return { ok: false, reason: '本年皇城行动已用尽' };
  }
  return { ok: true, reason: '' };
}

export function resolveAssembly(state: FamilyState, agendaId: string, optionId: string): CourtActionResult {
  const ended = endedGuard(state);
  if (ended) return ended;
  const court = state.court;
  const assembly = ensureAssembly(state);
  if (!court || !assembly) return { ok: false, message: '朝会尚未开启。' };
  if (assembly.resolved) return { ok: false, message: '本年朝会已经结束，结果不可改写。' };
  if (!assembly.agendaIds.includes(agendaId)) return { ok: false, message: '这条议题不在本年朝会之列。' };
  const def = agendaById(agendaId);
  const option = def?.options.find((item) => item.id === optionId);
  if (!def || !option) return { ok: false, message: '找不到这条表态。' };
  const available = optionAvailable(state, def, option);
  if (!available.ok) return { ok: false, message: available.reason };

  const spent = option.actionCost > 0 ? spendCourtAction(state) : { ok: true, message: '', usedGlobal: false };
  if (!spent.ok) return spent;
  if (option.silverCost > 0) applyResourceDelta(state, { silver: -option.silverCost });
  if (option.suspicion) addSuspicion(state, option.suspicion);
  Object.entries(option.factionDelta).forEach(([faction, delta]) => {
    changeAttitude(court, faction as CourtFactionId, Number(delta));
  });

  const scored = agendaScore(state, def, option, assembly);
  const result = resultOfScore(scored.score);
  const trackBonus = option.trackBonus;
  let gain = 0;
  let capitalDelta = 0;
  let trustDelta = 0;
  if (result === '大胜') {
    gain = def.baseGain + trackBonus + 4;
    capitalDelta = 8;
    trustDelta = 4;
    def.support.forEach((id) => changeAttitude(court, id, 6));
  } else if (result === '通过') {
    gain = def.baseGain + trackBonus;
    capitalDelta = 4;
    trustDelta = 1;
    def.support.forEach((id) => changeAttitude(court, id, 3));
  } else if (result === '搁置') {
    gain = Math.floor((def.baseGain + trackBonus) * 0.4);
    addSuspicion(state, 2);
  } else {
    def.support.forEach((id) => changeAttitude(court, id, -5));
    court.courtCapital = clamp(court.courtCapital - 2, 0, 1000);
    addSuspicion(state, 3);
  }
  if (gain) addAchievement(state, def.track, gain);
  if (capitalDelta) court.courtCapital = clamp(court.courtCapital + capitalDelta, 0, 1000);
  if (trustDelta) court.imperialTrust = clamp(court.imperialTrust + trustDelta);
  if ((result === '大胜' || result === '通过') && option.consequence) {
    addConsequence(state, option.consequence);
  }
  // §主线推进：仅 storylineBoost 选项（C32-B 密建储贰）在主线同轨、幕数未满且大胜/通过时推进；
  // 其余情形不白给进度，改为疑心 +4。
  let storylineTail = '';
  if (option.storylineBoost) {
    if (def.storyline && court.storyline === def.storyline && court.storylineStage < 5 && (result === '大胜' || result === '通过')) {
      advanceStoryline(state, `朝会「${def.title}」通过`);
      storylineTail = ' · 储位线 +1 幕';
    } else {
      addSuspicion(state, 4);
      storylineTail = ' · 疑心 +4（推进未成）';
    }
  }
  // C31-A 严查监生：现存门生忠诚 −10（下限 0）。
  if (option.protegeLoyaltyPenalty) {
    court.proteges.forEach((protege) => {
      protege.loyalty = clamp((protege.loyalty ?? 50) - option.protegeLoyaltyPenalty!, 0, 100);
    });
  }
  assembly.chosenId = agendaId;
  assembly.chosenOptionId = optionId;
  assembly.resolved = true;
  assembly.result = result;
  assembly.score = scored.score;
  const dailyTail = scored.dailyBonus > 0 ? ' · 引邸报坐实 +4' : scored.dailyBonus < 0 ? ' · 引伪证翻车 −12' : '';
  const loyaltyTail = option.protegeLoyaltyPenalty ? ` · 门生忠诚 −${option.protegeLoyaltyPenalty}` : '';
  court.lastReport = `大朝会「${def.title}」${result}（${scored.score}分）：${def.track} +${gain}${dailyTail}${storylineTail}${loyaltyTail}`;
  state.eventHistory.unshift(`第${state.year}年，${court.lastReport}`);
  return { ok: true, message: court.lastReport, usedGlobal: spent.usedGlobal };
}

export function assemblyResultLines(state: FamilyState): string[] {
  const court = state.court;
  const assembly = court?.assembly;
  if (!court || !assembly?.resolved || !assembly.chosenId || !assembly.chosenOptionId) return [];
  const def = agendaById(assembly.chosenId);
  const option = def?.options.find((item) => item.id === assembly.chosenOptionId);
  if (!def || !option) return [];
  const gain = assembly.result === '大胜'
    ? def.baseGain + option.trackBonus + 4
    : assembly.result === '通过'
      ? def.baseGain + option.trackBonus
      : assembly.result === '搁置'
        ? Math.floor((def.baseGain + option.trackBonus) * 0.4)
        : 0;
  const factionText = Object.entries(option.factionDelta)
    .map(([id, delta]) => `${id} ${Number(delta) >= 0 ? '+' : ''}${delta}`)
    .join('，');
  const referencedText = (() => {
    const item = assembly.referencedDailyId
      ? court.dailyReport?.items.find((entry) => entry.id === assembly.referencedDailyId)
      : undefined;
    if (!item || !item.checked) return '';
    return item.truth === 'true' ? ' · 引邸报实据 +4' : item.truth === 'false' ? ' · 引伪证翻车 −12' : ' · 引半真风闻 ±0';
  })();
  return [
    `议题：${def.title}`,
    `结果：${assembly.result}（${assembly.score} 分${referencedText}）`,
    `政绩：${def.track} ${gain >= 0 ? '+' : ''}${gain}`,
    `朝野：${factionText || '无变化'}`,
    `代价：${option.silverCost ? `${option.silverCost} 银` : '无银钱支出'}${option.consequence ? `，${option.consequence.dueYearOffset} 年后见效` : ''}`,
    option.consequence ? `明年之后：${option.consequence.text}` : '明年之后：此事暂告一段落。',
  ];
}

// ===== 邸报风闻 =====

const DAILY_POOL: Record<AchievementId, string[]> = {
  钱粮: [
    '户部银库连夜盘账，据说少了三万两。',
    '漕帮在临清换了旗号，有人看见勋贵家的船。',
    '江南盐引又要清查，盐商连夜往京里递信。',
    '太仓存粮只够支到明年开春。',
  ],
  刑名: [
    '都察院连夜提走一名库吏，案由没有写明。',
    '刑部大牢里有人递出一封血书。',
    '十年前的一桩旧案，卷宗忽然被人调走。',
    '有御史准备弹劾一位尚书，折子还压在通政司。',
  ],
  河工: [
    '曹县河堤出现裂缝，河督连夜上奏。',
    '东海潮汛提前，海塘民夫已开始上堤。',
    '工部一笔河银在途中换了三次押运官。',
    '北地连月少雨，州县请求开仓。',
  ],
  教化: [
    '江南一座书院求赐御额，礼部尚未回话。',
    '今科乡试有举子在贡院外烧了号舍。',
    '国子监祭酒告病，监生名册被人借走。',
    '礼制之争再起，六部九卿各有话说。',
  ],
};

export function generateDailyReport(state: FamilyState): void {
  const court = state.court;
  if (!court) return;
  if (court.dailyReport?.year === state.year) return;
  const tracks = shuffleByYear(ACHIEVEMENT_IDS, state.year, 'daily-track').slice(0, 3);
  // §3.3 邸报真率：随「连续识真」提升（33% 起，上限 85%），用确定性哈希分配真伪。
  const trueRate = dailyTrueRate(state);
  const truths = shuffleByYear(['true', 'half', 'false'] as const, state.year, 'daily-truth');
  const luck = (index: number): number => hashOf(`daily-roll:${state.year}:${index}`) % 100;
  const items = tracks.map((tag, index) => {
    const pool = DAILY_POOL[tag];
    const text = pool[hashOf(`${state.year}:${tag}:${index}`) % pool.length];
    const faction = COURT_FACTION_IDS[hashOf(`${state.year}:${tag}:f`) % COURT_FACTION_IDS.length];
    // 真率命中 → 真报；否则沿用原有三等分里的非真报结果，保证伪报依然存在。
    const truth = luck(index) < trueRate ? 'true' : truths[index];
    return {
      id: `daily-${state.year}-${index}`,
      text,
      truth,
      tag,
      faction,
      checked: false,
      leaked: false,
    };
  });
  court.dailyReport = { year: state.year, items, checkedCount: 0 };
}

export function checkDailyReportItem(state: FamilyState, itemId: string): CourtActionResult {
  const ended = endedGuard(state);
  if (ended) return ended;
  const court = state.court;
  const report = court?.dailyReport;
  if (!court || !report || report.year !== state.year) return { ok: false, message: '本年邸报尚未送达。' };
  const item = report.items.find((entry) => entry.id === itemId);
  if (!item) return { ok: false, message: '找不到这条邸报。' };
  if (item.checked) return { ok: false, message: '这条风闻已经查过。' };
  if (report.checkedCount >= 2) return { ok: false, message: '本年最多查证 2 条风闻。' };
  if (state.silver < 20) return { ok: false, message: `还差 ${20 - state.silver} 银。` };
  applyResourceDelta(state, { silver: -20 });
  item.checked = true;
  report.checkedCount += 1;
  const reliability = item.truth === 'true' ? 70 : item.truth === 'half' ? 40 : 60;
  const clueId = `clue-${item.id}`;
  if (!court.clues.some((clue) => clue.id === clueId)) {
    court.clues = [...court.clues, {
      id: clueId,
      title: item.text,
      source: '邸报查证',
      reliability,
      verified: true,
      truth: item.truth,
      tags: [item.tag, item.faction],
      relatedFaction: item.faction,
      consequence: item.truth === 'false' ? '此条为伪证，贸然引用会反噬。' : '已录入案卷，可用于朝会与弹劾。',
    }].slice(-80);
  }
  const label = item.truth === 'true' ? '查得实据' : item.truth === 'half' ? '只查到半截' : '越查越像有人设局';
  const baseMessage = `邸报查证：${label}，线索已录入案卷。`;
  const streakNote = noteDailyCheck(state, item.truth);
  court.lastReport = streakNote ? `${baseMessage}${streakNote}` : baseMessage;
  return { ok: true, message: court.lastReport };
}

/** 议题页显式引用本年邸报：真报撑议题 +4 分，伪证被拆穿 −12 分；点选已引用的条目可撤换。 */
export function referenceDaily(state: FamilyState, itemId: string): CourtActionResult {
  const ended = endedGuard(state);
  if (ended) return ended;
  const court = state.court;
  const report = court?.dailyReport;
  const assembly = ensureAssembly(state);
  if (!court || !report || !assembly) return { ok: false, message: '朝会尚未开启。' };
  if (assembly.resolved) return { ok: false, message: '朝会已经结束，无法再引用邸报。' };
  const item = report.items.find((entry) => entry.id === itemId);
  if (!item) return { ok: false, message: '找不到这条邸报。' };
  if (!item.checked) return { ok: false, message: '需先查证这条风闻，才能引用。' };
  if (assembly.referencedDailyId === itemId) {
    assembly.referencedDailyId = null;
    court.lastReport = '你撤回了对邸报的引用。';
    return { ok: true, message: court.lastReport };
  }
  assembly.referencedDailyId = itemId;
  court.lastReport = item.truth === 'true'
    ? '你引用本年邸报的实据为议题张目，朝野信服。'
    : item.truth === 'false'
      ? '你引用的邸报竟是伪证，朝野哗然。'
      : '你引用了一条查证未明的风闻，半信半疑。';
  return { ok: true, message: court.lastReport };
}

// ===== 中旨 / 廷寄 / 密诏 =====

export function pendingEdict(state: FamilyState): CourtEdict | undefined {
  return state.court?.edicts.find((edict) => !edict.resolved);
}

/** 尚未自动提示过的待复旨意；进入皇城时只弹一次，重进不再打断。 */
export function unpromptedEdict(state: FamilyState): CourtEdict | undefined {
  return state.court?.edicts.find((edict) => !edict.resolved && !edict.prompted);
}

/** 标记旨意已提示；失败或关闭弹窗都不影响期限与结算。 */
export function markEdictPrompted(state: FamilyState, edictId: string): void {
  const edict = state.court?.edicts.find((item) => item.id === edictId);
  if (edict) edict.prompted = true;
}

export interface EdictChoiceView {
  id: string;
  label: string;
  detail: string;
}

/**
 * §3.4 两难型旨意：把"奉诏/缓办/封还"式的一道题，换成两个都有代价的选择。
 * 每个变体只有一个正解错觉，实际收益互斥。
 */
export const EDICT_VARIANTS: Record<string, {
  kind: '中旨' | '密诏';
  title: string;
  body: string;
  choices: EdictChoiceView[];
}> = {
  dujun: {
    kind: '中旨',
    title: '督军粮草',
    body: '中旨着你押解粮草赴边，可边军实额有虚——照旨押运是替人填窟窿，抗旨清册是当众打边将的脸。',
    choices: [
      { id: 'obey', label: '照旨押运', detail: '圣眷 +5 · 钱粮 +4 · 风险 +3' },
      { id: 'refuse', label: '抗旨清册', detail: '疑心 +6 · 清议 +5' },
    ],
  },
  qiuji: {
    kind: '中旨',
    title: '主持秋祭',
    body: '礼部大典由你主持。太后旁敲侧击，想在仪注里给娘家加一封号；祖制上却没有这一条。',
    choices: [
      { id: 'taihou', label: '遵太后意', detail: '宫廷 +8 · 圣眷 −2' },
      { id: 'zuzhi', label: '依祖制', detail: '清议 +4 · 宫廷 −6' },
    ],
  },
  qinshen: {
    kind: '中旨',
    title: '会审钦案',
    body: '钦案落到你手里，犯人却是某位大佬的门生。严办能立清名，宽纵能换人情。',
    choices: [
      { id: 'strict', label: '从严', detail: '门生 −10 · 清议 +5' },
      { id: 'lenient', label: '从宽', detail: '门生 +10 · 疑心 +4' },
    ],
  },
  liuzheng: {
    kind: '密诏',
    title: '密诏留证',
    body: '密诏没有落款，也没有副本。抄一份压在案底，日后是护身符；抄了，也就是把柄。',
    choices: [
      { id: 'copy', label: '抄录存档', detail: '线索 +1 · 疑心 +3' },
      { id: 'nocopy', label: '不抄', detail: '无得无失' },
    ],
  },
};

/** 旨意可选项：两难型用专属选项，普通旨意沿用「奉诏/缓办/封还」三选。 */
export function edictChoices(edict: CourtEdict): EdictChoiceView[] {
  const variant = edict.variant ? EDICT_VARIANTS[edict.variant] : undefined;
  if (variant) return variant.choices;
  if (edict.kind === '中旨') {
    return [
      { id: '奉诏', label: '奉诏', detail: '圣眷 +6 · 朝望 +6，接下一件免银差事' },
      { id: '缓办', label: '缓办', detail: '圣眷 −4 · 疑心 +3' },
      { id: '封还', label: '封还', detail: '清议 +8 · 圣眷 −10 · 疑心 +6' },
    ];
  }
  if (edict.kind === '廷寄') {
    return [
      { id: '实奏', label: '实奏', detail: '圣眷 +3 · 风险 +4 · 门生 −5' },
      { id: '虚奏', label: '虚奏', detail: '圣眷 +5 · 疑心 +6（两年后翻倍）' },
      { id: '拖延', label: '拖延', detail: '圣眷 −4 · 疑心 +3' },
    ];
  }
  return [
    { id: '奉诏', label: '奉诏', detail: '圣眷 +10 · 疑心 +8，推进储位主线' },
    { id: '缓办', label: '缓办', detail: '圣眷 −6，主线停滞' },
    { id: '封还', label: '封还', detail: '清议 +12 · 圣眷 −15 · 疑心 +10' },
  ];
}

export function generateEdict(state: FamilyState): void {
  const court = state.court;
  if (!court) return;
  if (court.edicts.some((edict) => edict.year === state.year)) return;
  // 已有未处置旨意（玩家还没点任何选项）时不再叠加第二条；处置过（含缓办/封还）不拦。
  if (court.edicts.some((edict) => !edict.resolved)) return;
  const likely = court.imperialTrust >= 55 || court.imperialSuspicion >= 45;
  if (!likely) return;
  if (hashOf(`edict:${state.year}`) % 100 >= 35) return;
  const kinds: Array<'中旨' | '廷寄' | '密诏'> = ['中旨', '廷寄'];
  if (court.storyline === '储位' && stageIndex(court.careerStage) >= stageIndex('郎中')) kinds.push('密诏');
  const kind = kinds[hashOf(`kind:${state.year}`) % kinds.length];
  // 两难型旨意：中旨 55% 概率走专属剧本；储位线的密诏 50% 概率变成「密诏留证」。
  const variantId = kind === '中旨'
    ? (hashOf(`variant:${state.year}`) % 100 < 55
      ? ['dujun', 'qiuji', 'qinshen'][mixOf(`variantPick:${state.year}`) % 3]
      : null)
    : kind === '密诏' && hashOf(`variant:${state.year}`) % 100 < 50 ? 'liuzheng' : null;
  if (variantId) {
    const variant = EDICT_VARIANTS[variantId];
    court.edicts = [...court.edicts, {
      id: `edict-${state.year}`,
      year: state.year,
      kind: variant.kind,
      title: variant.title,
      body: variant.body,
      dueYear: state.year + 2,
      resolved: false,
      outcome: 'pending' as const,
      prompted: false,
      variant: variantId,
    }].slice(-6);
    court.edictPromptYear = state.year;
    court.lastReport = `${variant.kind}「${variant.title}」已递到府门。`;
    return;
  }
  const pool: Record<string, Array<[string, string]>> = {
    中旨: [
      ['查勘河工', '着即前往工部查勘河工料银，限两年内回奏。'],
      ['清理积案', '刑部积案过多，着即会同都察院清理，不得拖延。'],
      ['督办漕粮', '漕粮误期，着即督办押运，务于入冬前抵通州。'],
    ],
    廷寄: [
      ['问话', '近来朝中议论颇多，朕欲知你家对此事的实情。'],
      ['风闻', '有人奏你家与地方往来过密，朕问一句，可有此事。'],
    ],
    密诏: [
      ['密诏', '储位之事，朕心中有数。卿可密陈所见，不得外泄。'],
    ],
  };
  const options = pool[kind];
  const [title, body] = options[hashOf(`title:${state.year}`) % options.length];
  court.edicts = [...court.edicts, {
    id: `edict-${state.year}`,
    year: state.year,
    kind,
    title,
    body,
    dueYear: state.year + 2,
    resolved: false,
    outcome: 'pending' as const,
    prompted: false,
  }].slice(-6);
  court.edictPromptYear = state.year;
  court.lastReport = `${kind}「${title}」已递到府门。`;
}

export function resolveEdict(
  state: FamilyState,
  edictId: string,
  choice: string,
  boost = false,
): CourtActionResult {
  const ended = endedGuard(state);
  if (ended) return ended;
  const court = state.court;
  const edict = court?.edicts.find((item) => item.id === edictId);
  if (!court || !edict) return { ok: false, message: '找不到这道旨意。' };
  if (edict.resolved) return { ok: false, message: '这道旨意已经处置。' };
  // 封口费每年只能收一次：次数在真正结算前判定，避免「点了广告却拿不到钱」
  // 或者「反复从宽反复领 80 银」。判失败时尚未改动任何字段。
  // 只有会审钦案（qinshen）有封口费，其他旨意传 boost 不该被这道闸拦住。
  const wantsSealFee = boost && edict.variant === 'qinshen';
  if (wantsSealFee && iaaStatus(state).edictLeft <= 0) {
    return { ok: false, message: '本年这份谢仪已经收过了。' };
  }
  // 两难型旨意走独立结算，不走"奉诏/缓办/封还"三段逻辑。
  if (edict.variant && EDICT_VARIANTS[edict.variant]) {
    const variant = edict.variant;
    let variantMessage = '';
    if (variant === 'dujun') {
      if (choice === 'obey') {
        court.imperialTrust = clamp(court.imperialTrust + 5);
        addAchievement(state, '钱粮', 4);
        court.courtRisk = clamp(court.courtRisk + 3);
        variantMessage = '你照旨押运，账面窟窿先由你填了一角：圣眷 +5、钱粮 +4、风险 +3。';
      } else if (choice === 'refuse') {
        addSuspicion(state, 6);
        changeAttitude(court, '清议', 5);
        variantMessage = '你把边军虚额清册递了上去，清议叫好，内廷却记恨：疑心 +6、清议 +5。';
      } else {
        return { ok: false, message: '没有这个选项。' };
      }
    } else if (variant === 'qiuji') {
      if (choice === 'taihou') {
        changeAttitude(court, '宫廷', 8);
        court.imperialTrust = clamp(court.imperialTrust - 2);
        variantMessage = '你在仪注里替太后添了一笔：宫廷 +8，圣眷却凉了半分（−2）。';
      } else if (choice === 'zuzhi') {
        changeAttitude(court, '清议', 4);
        changeAttitude(court, '宫廷', -6);
        variantMessage = '你捧着祖制顶了回去，清议称是，太后不再问你：清议 +4、宫廷 −6。';
      } else {
        return { ok: false, message: '没有这个选项。' };
      }
    } else if (variant === 'qinshen') {
      if (choice === 'strict') {
        changeAttitude(court, '门生', -10);
        changeAttitude(court, '清议', 5);
        variantMessage = '你从严审结，清议 +5，门生故吏那一头凉了 −10。';
      } else if (choice === 'lenient') {
        changeAttitude(court, '门生', 10);
        addSuspicion(state, 4);
        variantMessage = '你笔下留了一线：门生 +10，疑心 +4。';
        // IAA：会审钦案「封口费」——看视频后额外落袋。
        if (wantsSealFee && consumeEdictBoost(state)) {
          applyResourceDelta(state, { silver: 80 });
          court.imperialSuspicion = clamp(court.imperialSuspicion - 1);
          variantMessage += ' 对方托人送来封口费：银 +80、疑心 −1。';
        }
      } else {
        return { ok: false, message: '没有这个选项。' };
      }
    } else if (variant === 'liuzheng') {
      if (choice === 'copy') {
        const clueId = `clue-edict-${edict.id}`;
        if (!court.clues.some((clue) => clue.id === clueId)) {
          court.clues = [...court.clues, {
            id: clueId,
            title: `密诏抄本：${edict.body}`,
            source: '密诏留证',
            reliability: 90,
            verified: true,
            truth: 'true' as const,
            tags: ['宫廷', '刑名'],
            relatedFaction: '宫廷' as CourtFactionId,
            consequence: '密诏抄本可作铁证材料，但抄录本身就是欺君的把柄。',
          }].slice(-80);
        }
        addSuspicion(state, 3);
        advanceStoryline(state, '密诏留证');
        variantMessage = '你把密诏一字不漏抄进案底：线索 +1、疑心 +3。';
      } else if (choice === 'nocopy') {
        variantMessage = '你读完密诏，把它烧了。';
      } else {
        return { ok: false, message: '没有这个选项。' };
      }
    }
    // 其余两难分支（督军粮草 / 秋祭 / 密诏留证）没有封口费，
    // 传了 boost 也不该白扣一次额度。
    edict.resolved = true;
    edict.outcome = 'done';
    court.lastReport = variantMessage;
    state.eventHistory.unshift(`第${state.year}年，${edict.kind}「${edict.title}」：${variantMessage}`);
    return { ok: true, message: variantMessage };
  }
  let message = '';
  if (edict.kind === '中旨') {
    if (choice === '奉诏') {
      court.imperialTrust = clamp(court.imperialTrust + 6);
      court.courtCapital = clamp(court.courtCapital + 6, 0, 1000);
      const duty = pickEdictDuty(state, edict.title);
      edict.outcome = 'done';
      if (duty) {
        edict.dutyId = duty.id;
        edict.dutyDueYear = state.year + 2;
        edict.dutyDone = false;
        message = `你奉诏接下「${duty.name}」（免银，须于 ${edict.dutyDueYear} 年前办完），圣眷与朝望都有所回暖。`;
      } else {
        message = '你奉诏应下此事，圣眷与朝望都有所回暖。';
      }
    } else if (choice === '缓办') {
      court.imperialTrust = clamp(court.imperialTrust - 4);
      addSuspicion(state, 3);
      edict.outcome = 'overdue';
      message = '你把中旨压了下来，宫里记下了这一笔。';
    } else {
      changeAttitude(court, '清议', 8);
      court.imperialTrust = clamp(court.imperialTrust - 10);
      addSuspicion(state, 6);
      edict.outcome = 'refused';
      message = '你封还中旨，清议称许，内廷不悦。';
    }
  } else if (edict.kind === '廷寄') {
    if (choice === '实奏') {
      court.imperialTrust = clamp(court.imperialTrust + 3);
      court.courtRisk = clamp(court.courtRisk + 4);
      changeAttitude(court, '门生', -5);
      edict.outcome = 'done';
      message = '你据实回奏，牵出同僚，门生网络受了些损伤。';
    } else if (choice === '虚奏') {
      court.imperialTrust = clamp(court.imperialTrust + 5);
      addSuspicion(state, 6);
      // §虚奏被查实后翻倍：2 年后疑心再 +6（共 12），事件史留痕。
      addConsequence(state, {
        dueYearOffset: 2,
        text: `虚奏「${edict.title}」被查实，疑心翻倍。`,
        suspicion: 6,
      });
      edict.outcome = 'done';
      message = '你用一番漂亮话应付过去，疑心却悄悄涨了；此事怕是瞒不过两年。';
    } else {
      court.imperialTrust = clamp(court.imperialTrust - 4);
      addSuspicion(state, 3);
      edict.outcome = 'overdue';
      message = '你选择拖延，廷寄没有回音。';
    }
  } else if (choice === '奉诏') {
    court.imperialTrust = clamp(court.imperialTrust + 10);
    addSuspicion(state, 8);
    advanceStoryline(state, '密诏奉行');
    edict.outcome = 'done';
    message = '你奉密诏行事，储位主线向前推进一格。';
  } else if (choice === '缓办') {
    court.imperialTrust = clamp(court.imperialTrust - 6);
    edict.outcome = 'overdue';
    message = '你把密诏压在案底，主线停滞。';
  } else {
    changeAttitude(court, '清议', 12);
    court.imperialTrust = clamp(court.imperialTrust - 15);
    addSuspicion(state, 10);
    edict.outcome = 'refused';
    message = '你封还密诏，清议赞你守制，内廷却已动怒。';
  }
  edict.resolved = true;
  court.lastReport = message;
  state.eventHistory.unshift(`第${state.year}年，${edict.kind}「${edict.title}」：${message}`);
  return { ok: true, message };
}

function expireEdicts(state: FamilyState): void {
  const court = state.court;
  if (!court) return;
  court.edicts.forEach((edict) => {
    // 奉诏差事逾期：2 年内未完成 → 疑心 +8，只结算一次。
    if (edict.dutyId && !edict.dutyDone && edict.dutyDueYear != null && edict.dutyDueYear <= state.year) {
      edict.dutyDone = true;
      addSuspicion(state, 8);
      state.eventHistory.unshift(`第${state.year}年，奉诏差事「${edict.title}」逾期未办，疑心大增。`);
    }
    if (edict.resolved || edict.dueYear > state.year) return;
    edict.resolved = true;
    edict.outcome = 'overdue';
    court.imperialTrust = clamp(court.imperialTrust - 6);
    addSuspicion(state, 8);
    state.eventHistory.unshift(`第${state.year}年，${edict.kind}「${edict.title}」逾期未复，圣眷受损。`);
  });
}

// ===== 派系清算 / 宫宴 / 站队 =====

const OPPOSITE_FACTION: Record<CourtFactionId, CourtFactionId[]> = {
  宫廷: ['清议', '门生'],
  清议: ['宫廷', '勋贵'],
  勋贵: ['清议', '地方'],
  财赋: ['地方', '勋贵'],
  门生: ['勋贵', '宫廷'],
  地方: ['财赋', '勋贵'],
};

export function settlePurges(state: FamilyState): string[] {
  const court = state.court;
  if (!court) return [];
  const lines: string[] = [];
  court.purges.forEach((purge) => {
    if (purge.resolved) return;
    purge.resolved = true;
    const node = court.factionNodes[purge.faction];
    if (!node) return;
    if (courtFactionAttitude(court, purge.faction) >= 10) {
      court.courtRisk = clamp(court.courtRisk + 8);
      addSuspicion(state, 5);
      lines.push(`${purge.faction}倒台，你与它的旧交成了把柄。`);
    } else {
      court.courtCapital = clamp(court.courtCapital + 3, 0, 1000);
      lines.push(`${purge.faction}倒台，你因早早划清界限而得利。`);
    }
    node.strength = clamp(node.strength - 10);
    state.eventHistory.unshift(`第${state.year}年，派系清算：${purge.text}`);
  });
  return lines;
}

export function maybeGeneratePurge(state: FamilyState): void {
  const court = state.court;
  if (!court) return;
  const target = COURT_FACTION_IDS.find((id) => {
    const node = court.factionNodes[id];
    return node.strength <= 15 && !court.purges.some((purge) => purge.faction === id && !purge.resolved);
  });
  if (!target) return;
  court.purges = [...court.purges, {
    id: `purge-${target}-${state.year}`,
    faction: target,
    year: state.year,
    text: `${target}在朝中失势，旧部被逐一清算。`,
    resolved: false,
  }].slice(-12);
}

export function resolveFactionAction(
  state: FamilyState,
  faction: CourtFactionId,
  action: '站队' | '交易' | '结盟' | '背刺',
): CourtActionResult {
  const ended = endedGuard(state);
  if (ended) return ended;
  const court = state.court;
  const node = court?.factionNodes[faction];
  if (!court || !node) return { ok: false, message: '找不到这个派系。' };
  if (action === '站队') {
    if (courtFactionAttitude(court, faction) < 0) return { ok: false, message: '此派对你闭门不见。' };
    const spent = spendCourtAction(state);
    if (!spent.ok) return spent;
    changeAttitude(court, faction, 15);
    changeStrength(court, faction, 3);
    node.debt = clamp(node.debt + 8);
    node.foothold = clamp(node.foothold + 5);
    addSuspicion(state, 3);
    OPPOSITE_FACTION[faction].forEach((id) => changeAttitude(court, id, -10));
    court.lastReport = `你公开站在${faction}一边。`;
    return { ok: true, message: court.lastReport, usedGlobal: spent.usedGlobal };
  }
  if (action === '交易') {
    if (courtFactionAttitude(court, faction) < -10) return { ok: false, message: '对方不收你的银子。' };
    if (state.silver < 50) return { ok: false, message: `还差 ${50 - state.silver} 银。` };
    // 自愈：无论从哪个入口进来，只要不是本年，先把上年额度清零。
    // （prepareCourtYear 已经会清，但仕途落幕/旧档等路径可能直接调到这里。）
    if ((court.tradeYear ?? 0) !== state.year) {
      court.tradeYearGain = {};
      court.tradeYear = state.year;
    }
    const gained = court.tradeYearGain[faction] ?? 0;
    if (gained >= 12) return { ok: false, message: '今年这条线已经喂饱了。' };
    applyResourceDelta(state, { silver: -50 });
    const delta = Math.min(4, 12 - gained);
    court.tradeYearGain[faction] = gained + delta;
    changeAttitude(court, faction, delta);
    node.debt = clamp(node.debt + 2);
    node.foothold = clamp(node.foothold + 1);
    court.lastReport = `你与${faction}做成一笔交易，关系 +${delta}。`;
    return { ok: true, message: court.lastReport };
  }
  if (action === '结盟') {
    if (courtFactionAttitude(court, faction) < 40 || node.strength < 50) return { ok: false, message: '交情不够，先站队。' };
    if (state.silver < 100) return { ok: false, message: `还差 ${100 - state.silver} 银。` };
    const spent = spendCourtAction(state);
    if (!spent.ok) return spent;
    applyResourceDelta(state, { silver: -100 });
    court.alliances = { ...court.alliances, [faction]: state.year + 3 };
    changeAttitude(court, faction, 10);
    node.foothold = clamp(node.foothold + 8);
    changeStrength(court, faction, 4);
    court.lastReport = `你与${faction}结盟三年，此后议题更易通过。`;
    return { ok: true, message: court.lastReport, usedGlobal: spent.usedGlobal };
  }
  const hasAlliance = (court.alliances[faction] ?? 0) >= state.year;
  if (!hasAlliance && node.debt < 20) return { ok: false, message: '你还没有可卖的盟约。' };
  const spent = spendCourtAction(state);
  if (!spent.ok) return spent;
  node.debt = 0;
  node.foothold = clamp(node.foothold - 10);
  delete court.alliances[faction];
  changeAttitude(court, faction, -35);
  OPPOSITE_FACTION[faction].forEach((id) => changeAttitude(court, id, 8));
  const clueId = `clue-betray-${faction}-${state.year}`;
  if (!court.clues.some((clue) => clue.id === clueId)) {
    court.clues = [...court.clues, {
      id: clueId,
      title: `${faction}暗账`,
      source: '背刺所得',
      reliability: 65,
      verified: true,
      truth: 'true' as const,
      tags: [faction, '背刺'],
      relatedFaction: faction,
      consequence: '一条见不得光的把柄，可用于弹劾。',
    }].slice(-80);
  }
  court.lastReport = `你卖了${faction}的盟约，换回一条隐藏线索。`;
  return { ok: true, message: court.lastReport, usedGlobal: spent.usedGlobal };
}

export function resolveGift(
  state: FamilyState,
  factions: CourtFactionId[],
  tier: '薄礼' | '常礼' | '厚礼',
): CourtActionResult {
  const ended = endedGuard(state);
  if (ended) return ended;
  const court = state.court;
  if (!court) return { ok: false, message: '皇城尚未开启。' };
  if (court.giftYear === state.year) return { ok: false, message: '本年已经送过节敬。' };
  const config = tier === '薄礼'
    ? { cost: 30, targets: 1, gain: 3, suspicion: 0 }
    : tier === '常礼'
      ? { cost: 80, targets: 2, gain: 4, suspicion: 1 }
      : { cost: 200, targets: 1, gain: 10, suspicion: 3 };
  const picked = [...new Set(factions)].slice(0, config.targets);
  if (picked.length !== config.targets) return { ok: false, message: `请选择 ${config.targets} 个派系。` };
  if (state.silver < config.cost) return { ok: false, message: `还差 ${config.cost - state.silver} 银。` };
  const spent = spendCourtAction(state);
  if (!spent.ok) return spent;
  applyResourceDelta(state, { silver: -config.cost });
  // 太后寿宴（本年朝会含 C35）或京察年份：节敬效果 ×1.5。
  const jingchaYear = state.year % 6 === 0;
  const empressYear = Boolean(court.assembly && court.assembly.agendaIds.includes('C35'));
  const multiplier = jingchaYear || empressYear ? 1.5 : 1;
  picked.forEach((faction) => {
    changeAttitude(court, faction, Math.round(config.gain * multiplier));
    if (tier === '厚礼') {
      const node = court.factionNodes[faction];
      node.debt = clamp(node.debt + 4);
    }
  });
  if (tier === '厚礼') changeAttitude(court, '清议', -5);
  addSuspicion(state, config.suspicion);
  court.giftYear = state.year;
  court.lastReport = `宫宴节敬已送到${picked.join('、')}${multiplier > 1 ? `（${jingchaYear ? '京察之年' : '太后寿宴之年'}，效果 ×1.5）` : ''}。`;
  return { ok: true, message: court.lastReport, usedGlobal: spent.usedGlobal };
}

// ===== 京察 =====

export function jingchaScore(state: FamilyState): number {
  const court = state.court;
  if (!court) return 0;
  return Math.round(
    50
    + achievementTotal(state) / 8
    - court.imperialSuspicion * 0.15
    + court.courtCapital / 25
    + court.supportCoverage / 5,
  );
}

/** 京察结果必须落到具体的人：谁替你说话，谁在背后使绊。 */
function jingchaFactionLine(court: CourtState, positive: boolean): string {
  const ranked = [...COURT_FACTION_IDS].sort((a, b) => {
    const diff = courtFactionAttitude(court, b) - courtFactionAttitude(court, a);
    return diff !== 0 ? diff : COURT_FACTION_IDS.indexOf(a) - COURT_FACTION_IDS.indexOf(b);
  });
  const best = ranked[0];
  const worst = ranked[ranked.length - 1];
  const bestAttitude = courtFactionAttitude(court, best);
  const worstAttitude = courtFactionAttitude(court, worst);
  if (bestAttitude === worstAttitude) {
    return `六派态度持平（各 ${bestAttitude}），没人肯替你出头。`;
  }
  return positive
    ? `保你的人：${best}（关系 ${bestAttitude}）；踩你的人：${worst}（关系 ${worstAttitude}）。`
    : `踩你的人：${worst}（关系 ${worstAttitude}）；仍替你说话的只剩 ${best}（关系 ${bestAttitude}）。`;
}

export function resolveJingcha(state: FamilyState): CourtActionResult {
  const ended = endedGuard(state);
  if (ended) return ended;
  const court = state.court;
  const assembly = ensureAssembly(state);
  if (!court || !assembly) return { ok: false, message: '京察尚未开启。' };
  if (state.year % 6 !== 0) return { ok: false, message: '京察每六年一次，本年不逢考。' };
  if (court.dutyYears['京察'] === state.year) return { ok: false, message: '本年京察已经结束。' };
  const spent = spendCourtAction(state);
  if (!spent.ok) return spent;
  const score = jingchaScore(state);
  let message = '';
  if (score >= 75) {
    COURT_FACTION_IDS.forEach((id) => changeAttitude(court, id, 3));
    court.courtCapital = clamp(court.courtCapital + 12, 0, 1000);
    court.dutyYears['京察优惠'] = state.year + 1;
    assembly.result = '大胜';
    message = `京察一等：六部九卿都给你记了一笔，来年升迁可省二十万钱。${jingchaFactionLine(court, true)}`;
  } else if (score >= 55) {
    court.courtCapital = clamp(court.courtCapital + 4, 0, 1000);
    court.imperialTrust = clamp(court.imperialTrust + 2);
    assembly.result = '通过';
    message = `京察二等：无功无过，朝望略增。${jingchaFactionLine(court, true)}`;
  } else if (score >= 40) {
    COURT_FACTION_IDS.forEach((id) => changeAttitude(court, id, -4));
    addSuspicion(state, 4);
    assembly.result = '搁置';
    message = `京察三等：各派都开始与你保持距离。${jingchaFactionLine(court, false)}`;
  } else {
    const current = stageIndex(court.careerStage);
    court.careerStage = CAREER_STAGE_ORDER[Math.max(0, current - 1)];
    court.courtRisk = clamp(court.courtRisk + 15);
    court.promotionBlockedYear = state.year;
    assembly.result = '驳回';
    message = `京察四等：降一阶，本年不得升迁。${jingchaFactionLine(court, false)}`;
  }
  court.dutyYears['京察'] = state.year;
  assembly.resolved = true;
  assembly.score = score;
  assembly.kind = '京察';
  court.lastReport = `京察（${score}分）：${message}`;
  state.eventHistory.unshift(`第${state.year}年，${court.lastReport}`);
  return { ok: true, message: court.lastReport, usedGlobal: spent.usedGlobal };
}

// ===== 门生 =====

const PROTEGE_NAMES = ['沈砚', '顾清和', '陆文昭', '许知白', '周慎行', '韩子敬', '林见山', '崔明远', '谢怀瑾', '叶承宗'];
const PROTEGE_RANKS = ['举人', '进士', '主事', '郎中', '侍郎'];

export function collectProtege(state: FamilyState): CourtActionResult {
  const ended = endedGuard(state);
  if (ended) return ended;
  const court = state.court;
  if (!court) return { ok: false, message: '皇城尚未开启。' };
  if (stageIndex(court.careerStage) < stageIndex('侍郎')) return { ok: false, message: '升至侍郎后才有资格开馆收徒。' };
  if (court.proteges.length >= 5) return { ok: false, message: '门生已满 5 人，先切割或等其退休。' };
  if (state.silver < 40) return { ok: false, message: `还差 ${40 - state.silver} 银。` };
  const spent = spendCourtAction(state);
  if (!spent.ok) return spent;
  applyResourceDelta(state, { silver: -40 });
  const used = new Set(court.proteges.map((item) => item.name));
  const pool = PROTEGE_NAMES.filter((name) => !used.has(name));
  const name = pool[hashOf(`protege:${state.year}:${court.proteges.length}`) % pool.length] ?? `门生${court.proteges.length + 1}`;
  const protege: CourtProtege = {
    id: `protege-${state.year}-${court.proteges.length}`,
    name,
    rank: '举人',
    ability: 40 + hashOf(`ability:${name}:${state.year}`) % 36,
    loyalty: 50 + hashOf(`loyalty:${name}:${state.year}`) % 31,
    faction: '门生',
    appointedYear: state.year,
    lastPromotionYear: null,
    scandal: false,
    dutyYear: null,
  };
  court.proteges = [...court.proteges, protege];
  court.lastReport = `新收门生${protege.name}，才具 ${protege.ability}，忠诚 ${protege.loyalty}。`;
  return { ok: true, message: court.lastReport, usedGlobal: spent.usedGlobal };
}

export function protegeAction(
  state: FamilyState,
  protegeId: string,
  action: '派差' | '保全' | '切割',
  track: AchievementId = '刑名',
): CourtActionResult {
  const ended = endedGuard(state);
  if (ended) return ended;
  const court = state.court;
  const protege = court?.proteges.find((item) => item.id === protegeId);
  if (!court || !protege) return { ok: false, message: '找不到这名门生。' };
  if (action === '派差') {
    if (protege.dutyYear === state.year) return { ok: false, message: '这名门生本年已经办过差。' };
    protege.dutyYear = state.year;
    protege.loyalty = clamp(protege.loyalty - 5);
    addAchievement(state, track, 6);
    court.lastReport = `${protege.name}奉命办差，${track} +6，忠诚 -5。`;
    return { ok: true, message: court.lastReport };
  }
  if (action === '保全') {
    if (!protege.scandal) return { ok: false, message: '此人目前没有污点。' };
    if (state.silver < 120) return { ok: false, message: `还差 ${120 - state.silver} 银。` };
    applyResourceDelta(state, { silver: -120 });
    protege.scandal = false;
    // 师徒羁绊：保全后忠诚 +30，并给宫变线一次性 +3 成功率（士为知己者死）。
    bondProtege(state, protegeId);
    court.lastReport = `你花 120 银替${protege.name}平了事，他当场立誓「士为知己者死」（忠诚 +30，宫变助力 +3）。`;
    return { ok: true, message: court.lastReport };
  }
  court.proteges = court.proteges.filter((item) => item.id !== protegeId);
  changeAttitude(court, '门生', -8);
  changeAttitude(court, '清议', -5);
  court.lastReport = `你与${protege.name}切割，门生网受损。`;
  return { ok: true, message: court.lastReport };
}

function settleProteges(state: FamilyState): void {
  const court = state.court;
  if (!court) return;
  court.proteges.forEach((protege) => {
    court.courtCapital = clamp(court.courtCapital + Math.floor(protege.ability / 10), 0, 1000);
    if (hashOf(`promote:${protege.id}:${state.year}`) % 100 < 20) {
      const index = PROTEGE_RANKS.indexOf(protege.rank);
      if (index >= 0 && index < PROTEGE_RANKS.length - 1) {
        protege.rank = PROTEGE_RANKS[index + 1];
        protege.ability = clamp(protege.ability + 3);
        protege.lastPromotionYear = state.year;
        state.eventHistory.unshift(`第${state.year}年，门生${protege.name}升任${protege.rank}。`);
      }
    }
    const risk = (court.achievements.刑名 < 30 ? 10 : 5) + court.protegeRiskBonus;
    if (hashOf(`scandal:${protege.id}:${state.year}`) % 100 < risk) {
      protege.scandal = true;
      state.eventHistory.unshift(`第${state.year}年，门生${protege.name}卷入案卷污点。`);
    }
  });
}

// ===== 案卷证据链 =====

export interface EvidenceCandidate {
  tag: string;
  clueIds: string[];
}

export function evidenceCandidates(state: FamilyState): EvidenceCandidate[] {
  const court = state.court;
  if (!court) return [];
  const used = new Set(court.evidence.flatMap((item) => item.clueIds));
  const groups = new Map<string, string[]>();
  // 伪证同样可以入链：玩家事后弹劾会失败并反噬，这是证据链的赌注。
  court.clues.filter((clue) => clue.verified && !used.has(clue.id))
    .forEach((clue) => {
      clue.tags.forEach((tag) => {
        const list = groups.get(tag) ?? [];
        if (!list.includes(clue.id)) list.push(clue.id);
        groups.set(tag, list);
      });
    });
  return [...groups.entries()]
    .filter(([, ids]) => ids.length >= 3)
    .map(([tag, ids]) => ({ tag, clueIds: ids.slice(0, 3) }));
}

export function synthesizeEvidence(state: FamilyState, tag: string): CourtActionResult {
  const ended = endedGuard(state);
  if (ended) return ended;
  const court = state.court;
  if (!court) return { ok: false, message: '皇城尚未开启。' };
  if (court.evidence.length >= 3) return { ok: false, message: '铁证至多三份，先用掉旧的。' };
  const candidate = evidenceCandidates(state).find((item) => item.tag === tag);
  if (!candidate) return { ok: false, message: '同源已核验线索不足 3 条。' };
  const spent = spendCourtAction(state);
  if (!spent.ok) return spent;
  court.evidence = [...court.evidence, {
    id: `evidence-${tag}-${state.year}`,
    tag,
    clueIds: candidate.clueIds,
    year: state.year,
    used: false,
  }];
  court.lastReport = `三条同源线索已合成铁证：${tag}。`;
  return { ok: true, message: court.lastReport, usedGlobal: spent.usedGlobal };
}

export function impeachmentScore(state: FamilyState): number {
  const court = state.court;
  if (!court) return 0;
  return Math.round(
    court.evidence.filter((item) => !item.used).length * 30
    + court.achievements.刑名 * 0.4
    + courtFactionAttitude(court, '清议') * 0.2,
  );
}

export function resolveImpeachment(state: FamilyState, faction: CourtFactionId): CourtActionResult {
  const ended = endedGuard(state);
  if (ended) return ended;
  const court = state.court;
  if (!court) return { ok: false, message: '皇城尚未开启。' };
  const score = impeachmentScore(state);
  if (score < 70) return { ok: false, message: `弹劾分不足：${score}/70。` };
  const spent = spendCourtAction(state);
  if (!spent.ok) return spent;
  const evidence = court.evidence.find((item) => !item.used);
  if (evidence) evidence.used = true;
  const target = court.factionNodes[faction];
  const falseClue = court.clues.some((clue) => clue.verified && clue.truth === 'false' && evidence?.clueIds.includes(clue.id));
  if (falseClue) {
    court.courtRisk = clamp(court.courtRisk + 12);
    addSuspicion(state, 6);
    court.lastReport = `弹劾${faction}失败：案卷中混入伪证，反被御史咬了回来。`;
    // 案卷有瑕 → 对方必然反咬（来年时局要闻「弹劾反噬」）。
    queueBacklash(state, faction, false);
  } else {
    target.strength = clamp(target.strength - 25);
    court.courtCapital = clamp(court.courtCapital + 10, 0, 1000);
    addSuspicion(state, 4);
    court.lastReport = `弹劾${faction}成功：铁证见效，其势力大损。`;
    // 铁证弹劾：你与该派关系仍 ≥60（撕破脸的有本钱），对方来年必反咬一口。
    if (courtFactionAttitude(court, faction) >= 60) queueBacklash(state, faction, true);
  }
  court.lastReport += '';
  state.eventHistory.unshift(`第${state.year}年，${court.lastReport}`);
  return { ok: true, message: court.lastReport, usedGlobal: spent.usedGlobal };
}

// ===== 密折 =====

export function memorialCooldown(state: FamilyState): number {
  const court = state.court;
  if (!court) return 99;
  return Math.max(0, court.lastMemorialYear + 2 - state.year);
}

export function resolveMemorial(
  state: FamilyState,
  kind: '表忠' | '密参' | '自辩',
  target?: CourtFactionId,
): CourtActionResult {
  const ended = endedGuard(state);
  if (ended) return ended;
  const court = state.court;
  if (!court) return { ok: false, message: '皇城尚未开启。' };
  if (stageIndex(court.careerStage) < stageIndex('郎中')) return { ok: false, message: '升至郎中（六品 + 考成 1）后开启。' };
  if (memorialCooldown(state) > 0) return { ok: false, message: `本年已递，下一次在第 ${court.lastMemorialYear + 2} 年。` };
  if (state.silver < 20) return { ok: false, message: `还差 ${20 - state.silver} 银。` };
  if (kind === '密参' && !target) return { ok: false, message: '请选择密参对象。' };
  const spent = spendCourtAction(state);
  if (!spent.ok) return spent;
  applyResourceDelta(state, { silver: -20 });
  court.lastMemorialYear = state.year;
  let message = '';
  if (kind === '表忠') {
    court.imperialTrust = clamp(court.imperialTrust + 6);
    addSuspicion(state, -4);
    message = '密折表忠：圣眷 +6，疑心 -4。';
  } else if (kind === '自辩') {
    court.courtRisk = clamp(court.courtRisk - 10);
    court.imperialTrust = clamp(court.imperialTrust - 3);
    message = '密折自辩：朝局风险 -10，圣眷 -3。';
  } else {
    const member = courtLead(state);
    const check = (member?.insight ?? 0) + Math.floor(court.courtCapital / 5) + court.proteges.length * 2;
    if (check >= 75) {
      changeStrength(court, target!, -8);
      changeAttitude(court, '清议', 3);
      message = `密参${target}成功：其势力 -8，清议 +3。`;
    } else {
      addSuspicion(state, 12);
      message = `密参${target}失手：疑心 +12。`;
    }
  }
  court.lastReport = message;
  return { ok: true, message, usedGlobal: spent.usedGlobal };
}

// ===== 仕途志 =====

export interface StorylineInfo {
  id: CourtStorylineId;
  title: string;
  summary: string;
  stages: string[];
}

export const STORYLINES: StorylineInfo[] = [
  {
    id: '新政',
    title: '新政',
    summary: '以钱粮、河工与吏治改造旧制。',
    stages: ['入朝', '条陈', '试办', '推行', '定法'],
  },
  {
    id: '边患',
    title: '边患',
    summary: '从军报、边饷与将帅更替中撑住北线。',
    stages: ['知兵', '筹饷', '整军', '决战', '守成'],
  },
  {
    id: '储位',
    title: '储位',
    summary: '在宫廷与清议之间押注未来。',
    stages: ['窥伺', '入局', '密建', '定名', '托孤'],
  },
];

export function startStoryline(state: FamilyState, id: Exclude<CourtStorylineId, 'none'>): CourtActionResult {
  const ended = endedGuard(state);
  if (ended) return ended;
  const court = state.court;
  if (!court) return { ok: false, message: '皇城尚未开启。' };
  if (court.storyline !== 'none') return { ok: false, message: '主线已经选定，不能中途另起。' };
  const spent = spendCourtAction(state);
  if (!spent.ok) return spent;
  court.storyline = id;
  court.storylineStage = 0;
  court.storylineStallYears = 0;
  court.lastReport = `你选定「${id}」主线，此后朝会与旨意都会围着它转。`;
  return { ok: true, message: court.lastReport, usedGlobal: spent.usedGlobal };
}

function advanceStoryline(state: FamilyState, reason: string): void {
  const court = state.court;
  if (!court || court.storyline === 'none') return;
  if (court.storylineStage >= 5) return;
  court.storylineStage += 1;
  court.storylineStallYears = 0;
  state.eventHistory.unshift(`第${state.year}年，${court.storyline}主线推进至第${court.storylineStage}幕：${reason}。`);
}

export function changeStoryline(state: FamilyState, id: Exclude<CourtStorylineId, 'none'>): CourtActionResult {
  const ended = endedGuard(state);
  if (ended) return ended;
  const court = state.court;
  if (!court) return { ok: false, message: '皇城尚未开启。' };
  if (court.storyline === 'none') return startStoryline(state, id);
  if (court.storylineStallYears < 3) return { ok: false, message: '尚未连续停滞三年，不能改线。' };
  const spent = spendCourtAction(state);
  if (!spent.ok) return spent;
  court.storyline = id;
  court.storylineStage = 0;
  court.storylineStallYears = 0;
  court.lastReport = `你改走「${id}」主线。`;
  return { ok: true, message: court.lastReport, usedGlobal: spent.usedGlobal };
}

export function storylineInfo(state: FamilyState): StorylineInfo | undefined {
  const id = state.court?.storyline;
  return STORYLINES.find((item) => item.id === id);
}

function tickStoryline(state: FamilyState): void {
  const court = state.court;
  if (!court || court.storyline === 'none') return;
  if (court.storylineStage >= 5) return;
  court.storylineStallYears = Math.min(20, court.storylineStallYears + 1);
}

// ===== 第 19 卷：登基称帝（拥兵自重 → 宫变）隐藏路线 =====

/** 拥兵入口解锁：首辅 + 至少 3 派关系≥50（权倾朝野的底盘；圣眷越低越有反心，与 CE2 天然分叉）。 */
export function usurpUnlock(state: FamilyState): { ok: boolean; message: string } {
  const ended = endedGuard(state);
  if (ended) return ended;
  const court = state.court;
  if (!court) return { ok: false, message: '皇城尚未开启。' };
  const lead = courtLead(state);
  if (!lead) return { ok: false, message: '族中已无在世官员。' };
  if (court.careerStage !== '首辅' && lead.courtPost !== '首辅') {
    return { ok: false, message: '须位列首辅、权倾朝野之后，才摸得到兵权。' };
  }
  const support = COURT_FACTION_IDS.filter((id) => courtFactionAttitude(court, id) >= 50).length;
  if (support < 3) {
    return { ok: false, message: `须至少 3 派拥戴（现 ${support} 派），才有底气调动京营。` };
  }
  return { ok: true, message: '' };
}

export interface UsurpStatus {
  unlocked: boolean;
  militaryPower: number;
  chance: number;
  canCoup: boolean;
  message: string;
}

/** 面板状态：解锁情况、兵权进度、宫变成功率（成功率只做预估展示，实际判定在发起时掷点）。 */
export function usurpStatus(state: FamilyState): UsurpStatus {
  const court = state.court;
  const gate = usurpUnlock(state);
  const mp = clamp(court?.militaryPower ?? 0, 0, 100);
  return {
    unlocked: gate.ok,
    militaryPower: mp,
    chance: coupChance(state),
    canCoup: gate.ok && mp >= 60,
    message: gate.ok
      ? (mp >= 60
        ? `兵权 ${mp}/100，可择机宫变。`
        : `兵权 ${mp}/100，至少 60 才敢动手（现差 ${60 - mp}）。`)
      : gate.message,
  };
}

/**
 * 宫变成功率：50 + 兵权×0.4 + 勋贵×0.3 − 疑心×0.25 − 宫廷×0.15 − 圣眷×0.15，
 * 再加称帝线三幕累积加成（拥兵年资 ×2，上限 +10；师徒羁绊每次 +3），夹在 5%~95%。
 */
function coupChance(state: FamilyState): number {
  const court = state.court;
  if (!court) return 5;
  const mp = clamp(court.militaryPower ?? 0, 0, 100);
  const raw =
    50
    + mp * 0.4
    + courtFactionAttitude(court, '勋贵') * 0.3
    - court.imperialSuspicion * 0.25
    - courtFactionAttitude(court, '宫廷') * 0.15
    - court.imperialTrust * 0.15
    + coupPlanBonus(state);
  return Math.round(clamp(raw, 5, 95));
}

/** 拥兵自重：每年限 1 次，1 行动 + 120 银。 */
export function resolveUsurp(state: FamilyState): CourtActionResult {
  const ended = endedGuard(state);
  if (ended) return ended;
  const gate = usurpUnlock(state);
  if (!gate.ok) return gate;
  const court = state.court!;
  if (court.usurpYear === state.year) return { ok: false, message: '本年已扩充过兵权，须等来年。' };
  if (state.silver < 120) return { ok: false, message: `还差 ${120 - state.silver} 银。` };
  const spent = spendCourtAction(state);
  if (!spent.ok) return spent;
  applyResourceDelta(state, { silver: -120 });
  court.militaryPower = clamp(court.militaryPower + 10, 0, 100);
  changeAttitude(court, '勋贵', 5);
  addSuspicion(state, 6);
  changeAttitude(court, '宫廷', -10);
  changeAttitude(court, '清议', -4);
  court.usurpYear = state.year;
  court.lastReport = '你在京营与边镇之间埋下棋子，兵权渐厚，宫里的疑心也渐渐压不住了。';
  return { ok: true, message: court.lastReport, usedGlobal: spent.usedGlobal };
}

/** 宫变：兵权≥60 且解锁后发起，成功称帝（CE6），失败满门抄斩（CE7）。 */
export function resolveCoup(state: FamilyState): CourtActionResult {
  const ended = endedGuard(state);
  if (ended) return ended;
  const gate = usurpUnlock(state);
  if (!gate.ok) return gate;
  const court = state.court!;
  const mp = clamp(court.militaryPower ?? 0, 0, 100);
  if (mp < 60) return { ok: false, message: `兵权 ${mp}/100，至少 60 才敢动手。` };
  const chance = coupChance(state);
  const roll = Math.random() * 100;
  if (roll < chance) {
    court.ending = 'CE6';
    court.endingYear = state.year;
    applyResourceDelta(state, { influence: 1500 });
    if (!state.achievements.includes('九五之尊')) state.achievements.push('九五之尊');
    court.lastReport = '宫变一夜成功，黄袍加身，改朝换代。';
    state.eventHistory.unshift(`第${state.year}年，${court.lastReport}`);
    // 即位三件套（大赦/改元/封赏）立刻进「时局要闻」。
    queuePlanEnthrone(state);
    return { ok: true, message: `${court.lastReport}（成功率 ${chance}%，掷 ${Math.round(roll)}）` };
  }
  court.ending = 'CE7';
  court.endingYear = state.year;
  applyResourceDelta(state, { influence: -500 });
  court.lastReport = '宫变兵败，满门抄斩，九族连坐。';
  state.eventHistory.unshift(`第${state.year}年，${court.lastReport}`);
  return { ok: false, message: `${court.lastReport}（成功率 ${chance}%，掷 ${Math.round(roll)}）` };
}

// ===== 结局 =====

export const COURT_ENDING_NAMES: Record<CourtEndingId, string> = {
  CE1: '致仕荣归',
  CE2: '权倾朝野',
  CE3: '清流领袖',
  CE4: '贬谪',
  CE5: '身败名裂',
  CE6: '九五之尊',
  CE7: '满门抄斩',
};

export function settleCourtEnding(state: FamilyState): CourtEndingId | null {
  const court = state.court;
  if (!court) return null;
  if (court.ending) return court.ending;
  const lead = courtLead(state);
  const high = court.highOfficeCrisis.stage === 'confiscation';
  const age65 = Boolean(lead && lead.age >= 65);
  const supportCount = COURT_FACTION_IDS.filter((id) => courtFactionAttitude(court, id) >= 50).length;
  // 成功弹劾次数没有独立字段，直接数史册里的结算记录，旧档也能正确回溯。
  const impeachSuccess = state.eventHistory.filter(
    (line) => line.includes('弹劾') && line.includes('成功'),
  ).length;
  const allianceCount = Object.keys(court.alliances).length;
  // 在场的资深主官：清流领袖必须是四品以上实任官，
  // 否则跨代重开朝局后，新科小官会被祖上攒下的弹劾战绩立刻"顶"成 CE3。
  const leadSenior = Boolean(lead && !lead.retired && rankNumberOf(lead.officialRank) <= 4);
  let ending: CourtEndingId | null = null;
  if (high || court.imperialSuspicion >= 95) {
    ending = 'CE5';
  } else if (
    (court.careerStage === '首辅' || lead?.courtPost === '首辅')
    && court.imperialTrust >= 75
    && court.imperialSuspicion < 60
    && supportCount >= 3
  ) {
    ending = 'CE2';
  } else if (
    leadSenior
    &&
    courtFactionAttitude(court, '清议') >= 70
    && impeachSuccess >= 3
    && allianceCount <= 1
  ) {
    ending = 'CE3';
  } else if (
    age65
    && court.imperialTrust >= 55
    && court.imperialSuspicion < 45
    && court.courtRisk < 40
  ) {
    ending = 'CE1';
  } else if (age65 || lead?.retired) {
    // 65 岁退仕兜底：不满足荣归条件时就按贬谪软着陆，避免仕途永远不落幕。
    ending = 'CE4';
  }
  if (!ending) return null;
  court.ending = ending;
  court.endingYear = state.year;
  court.endingMemberId = lead?.id ?? null;
  // 结局奖励只在这里发一次；CE5 复用现有抄家结算，不重复扣款。
  if (ending === 'CE1') applyResourceDelta(state, { influence: 300 });
  if (ending === 'CE2') {
    applyResourceDelta(state, { influence: 600 });
    if (!state.achievements.includes('权倾朝野')) state.achievements.push('权倾朝野');
  }
  if (ending === 'CE4') applyResourceDelta(state, { influence: -100 });
  court.lastReport = `仕途落幕：${COURT_ENDING_NAMES[ending]}。`;
  state.eventHistory.unshift(`第${state.year}年，${court.lastReport}`);
  return ending;
}

/**
 * 跨代重开仕途。
 *
 * 旧行为：`court.ending` 一旦落地，本档皇城永久只读——第一代老死之后，
 * 第二代就算考中进士也进不了朝堂，玩家只能开新档。
 * 现在：落幕那一代的主官已经不在其位（身故/退仕/入宫），
 * 而族中另有在世、未退仕、未满 65 岁的入品官员时，把旧结局归档并重开朝局。
 * 图鉴解锁、家族成就、史册记录一律不回滚，只是换一个人重新当值。
 */
export function maybeReopenCareer(state: FamilyState): CourtEndingId | null {
  const court = state.court;
  if (!court?.ending || !court.unlocked) return null;
  // 改朝换代与满门抄斩是世界线终点，不再重开。
  if (court.ending === 'CE6' || court.ending === 'CE7') return null;
  const endedYear = court.endingYear ?? state.year;
  if (state.year <= endedYear) return null;
  // 旧档没有记录落幕主官时，按官品推断：落幕时位最高的人就是他。
  const endedLead = court.endingMemberId != null
    ? state.members.find((member) => member.id === court.endingMemberId)
    : state.members
      .filter((member) => Boolean(member.officialRank))
      .sort((a, b) => rankNumberOf(a.officialRank) - rankNumberOf(b.officialRank)
        || b.officialInfluence - a.officialInfluence
        || a.id - b.id)[0];
  // 老主官仍健在在朝理政：这一代其实没交班，不重开。
  // 顺带堵住「CE2 年年落幕、年年 +600 势力」的刷分口子。
  if (endedLead && endedLead.alive && !endedLead.retired && !endedLead.inPalace && endedLead.age < 65) {
    return null;
  }
  const endedId = endedLead?.id ?? null;
  const heir = state.members
    .filter((member) => member.alive && !member.departed && !member.retired && !member.inPalace
      && Boolean(member.officialRank) && member.age < 65 && member.id !== endedId)
    .sort((a, b) => rankNumberOf(a.officialRank) - rankNumberOf(b.officialRank) || a.id - b.id)[0];
  if (!heir) return null;

  const archived = court.ending;
  const endedMember = court.endingMemberId != null
    ? state.members.find((member) => member.id === court.endingMemberId)
    : undefined;
  court.endingArchive = [
    ...(court.endingArchive ?? []),
    {
      ending: archived,
      year: endedYear,
      memberId: court.endingMemberId ?? null,
      name: endedMember?.name ?? '',
    },
  ];
  court.ending = null;
  court.endingYear = null;
  court.endingMemberId = null;
  // 新人新朝：上任主官的圣眷、疑心与催命案卷都不继承。
  court.imperialTrust = 52;
  court.imperialSuspicion = 12;
  court.courtRisk = 22;
  court.policyMomentum = 30;
  court.isolationLevel = 0;
  court.highOfficeCrisis = {
    stage: 'none',
    yearsAtRisk: 0,
    replacementCandidateId: null,
    investigationDepartment: null,
    reason: '',
  };
  court.activeCrisisId = null;
  court.activeEventIds = [];
  // careerStage 只涨不落，必须显式按新主官重算，否则「首辅」会一直挂在新科头上。
  court.careerStage = derivedCareerStage(state);
  court.stageLockYear = 0;
  court.promotionBlockedYear = 0;
  court.militaryPower = 0;
  court.usurpYear = 0;
  court.storyline = 'none';
  court.storylineStage = 0;
  court.storylineStallYears = 0;
  court.plan = {
    ...court.plan,
    usurpStage: 0,
    usurpYears: 0,
    enthroned: null,
    coupBondBonus: 0,
    mainlineAct3: [],
    pending: [],
    dailyTruthStreak: 0,
    dailyTrusted: false,
  };
  court.actionUsed = false;
  court.courtActionPoints = Math.max(2, court.courtActionCap);
  court.lastReport = `第${state.year}年，${heir.name}以${heir.officialRank}入朝，重开朝局（承上一代：${COURT_ENDING_NAMES[archived]}）。`;
  state.eventHistory.unshift(court.lastReport);
  return archived;
}

export function courtEndingLines(state: FamilyState): string[] {
  const court = state.court;
  if (!court?.ending) return [];
  const lead = courtLead(state);
  const best = ACHIEVEMENT_IDS.reduce(
    (winner, id) => (court.achievements[id] > court.achievements[winner] ? id : winner),
    '钱粮' as AchievementId,
  );
  const comments: Record<CourtEndingId, string> = {
    CE1: `${best}一途终有交代，后人记得你急流勇退。`,
    CE2: `权柄至此，史书会写你，也会防你。`,
    CE3: `清名满天下，未必换来一席安稳。`,
    CE4: `一纸贬书，把半生功过都压进了驿路。`,
    CE5: `抄家之日，旧日门生无一人敢来送行。`,
    CE6: `史笔新起一页，天下从此改姓。`,
    CE7: `兵败京门，九族同戮，史书只留四字。`,
  };
  return [
    `结局：${COURT_ENDING_NAMES[court.ending]}`,
    `起家：新科 · 终官：${lead?.courtPost ?? lead?.officialRank ?? '无品'}`,
    `主线：${court.storyline === 'none' ? '未择主线' : `${court.storyline} · 第${court.storylineStage}幕`}`,
    `家族：势力 ${Math.round(state.influence)} · 银 ${state.silver}`,
    `政绩：钱粮 ${court.achievements.钱粮} · 刑名 ${court.achievements.刑名} · 河工 ${court.achievements.河工} · 教化 ${court.achievements.教化}`,
    `史评：${comments[court.ending]}`,
  ];
}

// ===== 年度总钩子 =====

/** 伪证不可手动删除，每年可靠度 −15，归零自动移出案卷并留痕。 */
function decayFalseClues(state: FamilyState): void {
  const court = state.court;
  if (!court) return;
  const removed: string[] = [];
  court.clues = court.clues.filter((clue) => {
    if (clue.truth !== 'false') return true;
    clue.reliability = Math.max(0, clue.reliability - 15);
    if (clue.reliability <= 0) {
      removed.push(clue.title);
      return false;
    }
    return true;
  });
  removed.forEach((title) => {
    state.eventHistory.unshift(`第${state.year}年，一条伪证「${title}」彻底败露，被移出案卷。`);
  });
}

export function prepareCourtSystemsYear(state: FamilyState): void {
  const court = state.court;
  if (!court) return;
  if (court.systemsYear === state.year) return;
  court.systemsYear = state.year;
  // 第 19 卷「时局要闻」年度推进：先于结局判定跑一次，
  // 这样结局当年挂上的 CE6/CE7 能在同年把即位/身后事送进队列。
  prepareCourtPlanYear(state);
  // 结局已定：只允许读，不再派生邸报、旨意、朝会、门生案发与政绩衰减。
  // systemsYear 已经写好，重复进入同一年会直接跳过，避免任何二次结算。
  if (court.ending) return;
  refreshCareerStage(state);
  settlePurges(state);
  settleProteges(state);
  ACHIEVEMENT_IDS.forEach((id) => {
    court.achievements[id] = Math.max(0, court.achievements[id] - 2);
  });
  decayFalseClues(state);
  generateDailyReport(state);
  expireEdicts(state);
  generateEdict(state);
  ensureAssembly(state);
  tickStoryline(state);
  maybeGeneratePurge(state);
  settleCourtEnding(state);
}
