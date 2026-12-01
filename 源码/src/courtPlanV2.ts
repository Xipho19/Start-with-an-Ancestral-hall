/**
 * 第 19 卷「皇城剧情丰富点与 CG 规划」全部规划项的落地实现。
 *
 * 三条设计原则：
 * 1. 本模块只依赖 data.ts，避免与 courtSystems.ts 形成循环引用；反过来
 *    courtSystems.ts 可以安全调用这里的事件入队、邸报连续性等能力。
 * 2. 所有新增剧情点统一走「时局要闻」事件队列（`court.plan.pending`），
 *    UI 只需要一个通用面板即可承载，不会出现半成品入口。
 * 3. 数值全部走确定性哈希，不使用 Math.random，回归脚本可复现。
 */
import {
  ACHIEVEMENT_IDS,
  CAREER_STAGE_ORDER,
  COURT_FACTION_IDS,
  applyResourceDelta,
  courtFactionAttitude,
  defaultCourtPlanState,
  globalActionPowerOf,
  spendGlobalActionPower,
  type AchievementId,
  type CareerStage,
  type CourtClue,
  type CourtFactionId,
  type CourtPlanChoice,
  type CourtPlanEvent,
  type CourtPlanEventKind,
  type CourtPlanState,
  type CourtState,
  type FamilyState,
} from './data';

export interface PlanResult {
  ok: boolean;
  message: string;
  /** 需要界面解锁的 CG 键（CE8–CE12 里程碑）。 */
  cg?: string;
  /** 是否消耗了行动力。 */
  spentAction?: boolean;
}

const clamp = (value: number, min = 0, max = 100): number =>
  Math.max(min, Math.min(max, Math.round(value)));

function hashOf(text: string): number {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

// ===== 基础读写 =====

/** 取规划状态；老档 / 测试构造的 state 缺失时按默认值补齐，保证幂等。 */
export function planOf(state: FamilyState): CourtPlanState | null {
  const court = state.court;
  if (!court) return null;
  if (!court.plan) court.plan = defaultCourtPlanState();
  return court.plan;
}

function bumpFaction(court: CourtState, faction: CourtFactionId, delta: number): void {
  const node = court.factionNodes?.[faction];
  const next = clamp((node?.attitude ?? 0) + delta, -100, 100);
  if (node) node.attitude = next;
  court.factionStanding[faction] = next;
}

function addTrack(court: CourtState, track: AchievementId, delta: number): void {
  court.achievements[track] = clamp((court.achievements[track] ?? 0) + delta);
}

function addSuspicion(court: CourtState, delta: number): void {
  court.imperialSuspicion = clamp(court.imperialSuspicion + delta);
}

function addRisk(court: CourtState, delta: number): void {
  court.courtRisk = clamp(court.courtRisk + delta);
}

function pushClue(court: CourtState, clue: CourtClue): void {
  if (court.clues.some((item) => item.id === clue.id)) return;
  court.clues = [...court.clues, clue].slice(-80);
}

function stageAtLeast(court: CourtState, stage: CareerStage): boolean {
  return CAREER_STAGE_ORDER.indexOf(court.careerStage) >= CAREER_STAGE_ORDER.indexOf(stage);
}

/** 消耗 1 点行动力：先扣皇城行动，再扣全局储备。 */
function spendAction(state: FamilyState): boolean {
  const court = state.court;
  if (!court) return false;
  if (court.courtActionPoints > 0) {
    court.courtActionPoints -= 1;
    court.actionUsed = court.courtActionPoints <= 0;
    return true;
  }
  return spendGlobalActionPower(state);
}

function actionLeft(state: FamilyState): number {
  const court = state.court;
  if (!court) return 0;
  return Math.max(0, court.courtActionPoints) + globalActionPowerOf(state);
}

/** 拥兵入口的本地判定（与 courtSystems.usurpUnlock 同口径，避免循环引用）。 */
function usurpGateOk(court: CourtState): boolean {
  if (court.ending) return false;
  if (court.careerStage !== '首辅') return false;
  const support = COURT_FACTION_IDS.filter((id) => courtFactionAttitude(court, id) >= 50).length;
  return support >= 3;
}

// ===== 派系人物卡 / 秘会场景 =====

export interface FactionLeaderView {
  name: string;
  title: string;
  trait: string;
  quote: string;
  venue: string;
}

export const FACTION_LEADERS: Record<CourtFactionId, FactionLeaderView> = {
  宫廷: {
    name: '魏九思',
    title: '东厂提督',
    trait: '城府极深，只认利害',
    quote: '咱家不问对错，只问陛下的心思落在哪一边。',
    venue: '私宅密谈',
  },
  清议: {
    name: '沈鹤年',
    title: '清流盟主',
    trait: '清名自负，寸步不让',
    quote: '天下事非黑即白，含糊其辞者最可恨。',
    venue: '郊寺清谈',
  },
  勋贵: {
    name: '英国公',
    title: '勋贵之首',
    trait: '重义气，认刀不认笔',
    quote: '咱们这号人，只认并肩站过的人。',
    venue: '校场夜宴',
  },
  财赋: {
    name: '钱惟庸',
    title: '户部尚书',
    trait: '精算毫厘，厌恶空谈',
    quote: '账上少一两，朝堂上就要多十句空话。',
    venue: '船行别院',
  },
  门生: {
    name: '赵时雍',
    title: '吏部天官',
    trait: '掌铨选，门生故吏遍天下',
    quote: '一部名录在手，胜过十万雄兵。',
    venue: '书院雅集',
  },
  地方: {
    name: '周秉衡',
    title: '两江总督',
    trait: '只问实惠，不问是非',
    quote: '京里怎么说都行，别动我们的粮。',
    venue: '驿馆便宴',
  },
};

export function factionLeader(faction: CourtFactionId): FactionLeaderView {
  return FACTION_LEADERS[faction];
}

/** 秘会是否还能去（每年每派 1 次）。 */
export function secretMeetingState(
  state: FamilyState,
  faction: CourtFactionId,
): { ok: boolean; reason: string; intelUsed: boolean } {
  const plan = planOf(state);
  const court = state.court;
  if (!court || !plan) return { ok: false, reason: '皇城尚未开启', intelUsed: false };
  if (court.ending) return { ok: false, reason: '仕途已落幕', intelUsed: true };
  if ((plan.secretMeetingYear[faction] ?? 0) === state.year) {
    return { ok: false, reason: '本年已与这位见过面', intelUsed: plan.secretIntelYear === state.year };
  }
  if (actionLeft(state) <= 0) return { ok: false, reason: '行动力已用尽', intelUsed: plan.secretIntelYear === state.year };
  return { ok: true, reason: '', intelUsed: plan.secretIntelYear === state.year };
}

export type SecretMeetingMode = 'chat' | 'intel';

/** 秘会：叙旧（该派 +6）或换情报（线索 +1、他派 −3）。 */
export function holdSecretMeeting(
  state: FamilyState,
  faction: CourtFactionId,
  mode: SecretMeetingMode,
  boost = false,
): PlanResult {
  const court = state.court;
  const plan = planOf(state);
  if (!court || !plan) return { ok: false, message: '皇城尚未开启。' };
  const view = secretMeetingState(state, faction);
  if (!view.ok) return { ok: false, message: view.reason };
  if (mode === 'intel' && plan.secretIntelYear === state.year) {
    return { ok: false, message: '本年已经换过一次情报了，再问就惹人疑心。' };
  }
  if (!spendAction(state)) return { ok: false, message: '行动力已用尽。' };
  plan.secretMeetingYear[faction] = state.year;
  const leader = FACTION_LEADERS[faction];
  if (mode === 'chat') {
    bumpFaction(court, faction, 6);
    court.lastReport = `你在${leader.venue}与${leader.name}叙旧，${faction}关系 +6。`;
    return { ok: true, message: court.lastReport, spentAction: true };
  }
  plan.secretIntelYear = state.year;
  const others = COURT_FACTION_IDS.filter((id) => id !== faction);
  const target = others[hashOf(`secret:${state.year}:${faction}`) % others.length];
  bumpFaction(court, target, -3);
  const clueCount = boost && plan.iaaSecretUsed < 1 ? 2 : 1;
  if (boost && plan.iaaSecretUsed < 1) plan.iaaSecretUsed = 1;
  for (let index = 0; index < clueCount; index += 1) {
    pushClue(court, {
      id: `clue-secret-${state.year}-${faction}-${index}`,
      title: `${leader.name}酒后透露：${target}有人在暗中挪动银两`,
      source: '秘会',
      reliability: 72,
      verified: true,
      truth: 'half',
      tags: [target, '钱粮'],
      relatedFaction: target,
      consequence: '秘会所得线索可入案卷，但被追问来源时会牵连这位朋友。',
    });
  }
  court.lastReport = `你在${leader.venue}换得 ${clueCount} 条情报，${target}关系 −3。`;
  return { ok: true, message: court.lastReport, spentAction: true };
}

// ===== 廷辩 =====

export interface DebateAgendaView {
  id: string;
  label: string;
  support: CourtFactionId[];
  oppose: CourtFactionId[];
}

/** 两派立场差：支持派平均好感 − 反对派平均好感，取绝对值。 */
export function debateDivergence(court: CourtState, support: CourtFactionId[], oppose: CourtFactionId[]): number {
  const avg = (ids: CourtFactionId[]): number => (ids.length
    ? ids.reduce((sum, id) => sum + courtFactionAttitude(court, id), 0) / ids.length
    : 0);
  return Math.round(Math.abs(avg(support) - avg(oppose)));
}

export function debateState(
  state: FamilyState,
  agenda: DebateAgendaView,
): { ok: boolean; reason: string; divergence: number } {
  const court = state.court;
  const plan = planOf(state);
  if (!court || !plan) return { ok: false, reason: '皇城尚未开启', divergence: 0 };
  const divergence = debateDivergence(court, agenda.support, agenda.oppose);
  if (plan.debated.includes(`${agenda.id}:${state.year}`)) return { ok: false, reason: '本议题已经廷辩过', divergence };
  if (divergence < 40) return { ok: false, reason: `两派分歧 ${divergence}/40，尚不足以开廷辩`, divergence };
  if (actionLeft(state) <= 0) return { ok: false, reason: '行动力已用尽', divergence };
  return { ok: true, reason: '', divergence };
}

export type DebateSide = 'support' | 'oppose';

/** 廷辩：消耗 1 行动，立场决定 ±5~8 派系关系与清议。 */
export function startDebate(
  state: FamilyState,
  agenda: DebateAgendaView,
  side: DebateSide,
  boost = false,
): PlanResult {
  const court = state.court;
  const plan = planOf(state);
  if (!court || !plan) return { ok: false, message: '皇城尚未开启。' };
  const view = debateState(state, agenda);
  if (!view.ok) return { ok: false, message: view.reason };
  if (!spendAction(state)) return { ok: false, message: '行动力已用尽。' };
  const powerful = boost && plan.imperialTokenYear !== state.year;
  if (powerful) plan.imperialTokenYear = state.year;
  const swing = powerful ? 8 : 5;
  plan.debated = [...plan.debated, `${agenda.id}:${state.year}`].slice(-60);
  if (side === 'support') {
    agenda.support.forEach((id) => bumpFaction(court, id, swing));
    agenda.oppose.forEach((id) => bumpFaction(court, id, -3));
    bumpFaction(court, '清议', 3);
  } else {
    agenda.oppose.forEach((id) => bumpFaction(court, id, swing));
    agenda.support.forEach((id) => bumpFaction(court, id, -3));
    bumpFaction(court, '清议', 3);
  }
  court.lastReport = `廷辩「${agenda.label}」你为${side === 'support' ? '支持' : '反对'}一方张目`
    + `${powerful ? '（御前凭证生效，权重 ×1.5）' : ''}，清议 +3。`;
  return { ok: true, message: court.lastReport, spentAction: true };
}

// ===== 邸报：立信 / 真率 / 反查 =====

/** 邸报真率（百分数）：基础 33%，每识破一条真报 +2，上限 85%。 */
export function dailyTrueRate(state: FamilyState): number {
  const plan = planOf(state);
  const bonus = plan?.dailyTrueBonus ?? 0;
  return Math.min(85, 33 + bonus);
}

/** 每次查证后调用：维护连续识真、邸报立信奖励与真率加成。 */
export function noteDailyCheck(state: FamilyState, truth: 'true' | 'half' | 'false'): string {
  const plan = planOf(state);
  const court = state.court;
  if (!plan || !court) return '';
  if (truth !== 'true') {
    plan.dailyTruthStreak = 0;
    return '';
  }
  plan.dailyTruthStreak = Math.min(99, plan.dailyTruthStreak + 1);
  plan.dailyTrueBonus = Math.min(60, plan.dailyTrueBonus + 2);
  // 连续识真 ≥3 触发「邸报立信」：清议 +8，一次性。
  if (plan.dailyTruthStreak >= 3 && !plan.dailyTrusted) {
    plan.dailyTrusted = true;
    bumpFaction(court, '清议', 8);
    court.lastReport = '连续三次查得实据，朝野开始信你这份邸报——邸报立信，清议 +8。';
    return court.lastReport;
  }
  return '';
}

export type DailyReverseMode = 'case' | 'suppress';

/** 反查写报之人：每年 1 次，1 行动；归案得线索，压消息换关系。 */
export function reverseDailySource(
  state: FamilyState,
  itemId: string,
  mode: DailyReverseMode,
): PlanResult {
  const court = state.court;
  const plan = planOf(state);
  if (!court || !plan) return { ok: false, message: '皇城尚未开启。' };
  if (court.ending) return { ok: false, message: '仕途已经落幕。' };
  const report = court.dailyReport;
  if (!report || report.year !== state.year) return { ok: false, message: '本年邸报尚未送达。' };
  const item = report.items.find((entry) => entry.id === itemId);
  if (!item) return { ok: false, message: '找不到这条邸报。' };
  if (!item.checked) return { ok: false, message: '先查证这条风闻，才知道是谁写的。' };
  if (item.truth !== 'false') return { ok: false, message: '这条不是伪报，反查不到写报之人。' };
  if (plan.reverseCheckYear === state.year) return { ok: false, message: '本年已经反查过一次，风声太紧。' };
  if (!spendAction(state)) return { ok: false, message: '行动力已用尽。' };
  plan.reverseCheckYear = state.year;
  if (mode === 'case') {
    pushClue(court, {
      id: `clue-reverse-${item.id}`,
      title: `反查「${item.text}」的执笔人，指向${item.faction}的暗手`,
      source: '邸报反查',
      reliability: 80,
      verified: true,
      truth: 'half',
      tags: [item.tag, item.faction],
      relatedFaction: item.faction,
      consequence: '反查所得线索可靠度不随年月衰减，是弹劾的稳定底牌。',
    });
    court.lastReport = `你顺着纸墨与传抄链，摸到了写报之人的门路：线索 +1（${item.tag}）。`;
  } else {
    bumpFaction(court, item.faction, -5);
    court.lastReport = `你把风声按住，${item.faction}知道你手里有东西，关系 −5。`;
  }
  return { ok: true, message: court.lastReport, spentAction: true };
}

// ===== 事件队列 =====

interface EventDraft {
  kind: CourtPlanEventKind;
  key: string;
  title: string;
  body: string;
  choices: CourtPlanChoice[];
  meta?: Record<string, string>;
  force?: boolean;
  dueYear?: number;
}

function queueEvent(state: FamilyState, draft: EventDraft): boolean {
  const plan = planOf(state);
  if (!plan) return false;
  const id = `plan-${draft.kind}-${draft.key}-${state.year}`;
  if (plan.pending.some((event) => event.id === id)) return false;
  if (!draft.force && plan.eventsThisYear >= 3) return false;
  const meta: Record<string, string> = { ...(draft.meta ?? {}) };
  if (draft.dueYear != null) meta.dueYear = String(draft.dueYear);
  plan.pending = [...plan.pending, {
    id,
    kind: draft.kind,
    title: draft.title,
    body: draft.body,
    choices: draft.choices,
    year: state.year,
    meta,
  }].slice(-6);
  if (!draft.force) plan.eventsThisYear += 1;
  return true;
}

/** 当前可处理的要闻（未到 dueYear 的延后事件先隐藏）。 */
export function planEvents(state: FamilyState): CourtPlanEvent[] {
  const plan = planOf(state);
  if (!plan) return [];
  return plan.pending.filter((event) => {
    const due = Number(event.meta.dueYear ?? 0);
    return !Number.isFinite(due) || due <= state.year;
  });
}

export function planPendingCount(state: FamilyState): number {
  return planEvents(state).length;
}

function hasPending(state: FamilyState, kind: CourtPlanEventKind, which?: string): boolean {
  return planEvents(state).some((event) => event.kind === kind
    && (which == null || event.meta.which === which));
}

// ===== 年度推进 =====

export function prepareCourtPlanYear(state: FamilyState): void {
  const court = state.court;
  const plan = planOf(state);
  if (!court || !plan) return;
  if (plan.iaaYear === state.year) return;
  plan.iaaYear = state.year;
  plan.iaaDutyUsed = 0;
  plan.iaaSecretUsed = 0;
  plan.iaaEdictUsed = 0;
  plan.eventsThisYear = 0;
  if (court.ending) {
    maybeEnthrone(state);
    return;
  }
  advancePlanYear(state);
}

function advancePlanYear(state: FamilyState): void {
  const court = state.court!;
  const plan = court.plan;
  // 拥兵年资：兵权 ≥30 起每年累计，参与宫变成功率（上限 +10）。
  if (court.militaryPower >= 30) plan.usurpYears = Math.min(30, plan.usurpYears + 1);
  // 顺序即优先级：每年只有 3 个要闻名额，先排有长线后果的事件（称帝 / 储位主线 / 门生），
  // 礼仪放在最后只补空位，否则年年「翰林进讲」会把称帝三幕和主线全部挤掉。
  maybeUsurpStage(state);
  maybeMainlineAct3(state);
  maybeEnthrone(state);
  protegeTributes(state);
  protegeOutpostReviews(state);
  maybeMutualExpose(state);
  maybeDefection(state);
  queueRites(state);
}

const RITE_COOLDOWN: Record<'祭天' | '赈济' | '进讲' | '宫闱', number> = {
  祭天: 3,
  赈济: 5,
  进讲: 1,
  宫闱: 4,
};

function queueRites(state: FamilyState): void {
  const court = state.court!;
  const plan = court.plan;
  const year = state.year;
  // 礼仪每年最多 1 条：用已有的四个「上次年份」字段判定，不额外占存档字段。
  if (plan.riteYear === year || plan.reliefYear === year
    || plan.lectureYear === year || plan.innerCourtYear === year) return;
  const candidates: Array<{ which: '祭天' | '赈济' | '进讲' | '宫闱'; gate: CareerStage; last: number }> = [
    { which: '祭天', gate: '郎中', last: plan.riteYear },
    { which: '赈济', gate: '郎中', last: plan.reliefYear },
    { which: '宫闱', gate: '侍郎', last: plan.innerCourtYear },
    { which: '进讲', gate: '部曹', last: plan.lectureYear },
  ];
  const eligible = candidates.filter((item) => stageAtLeast(court, item.gate)
    && !hasPending(state, '礼仪', item.which)
    && !(item.last > 0 && year - item.last < RITE_COOLDOWN[item.which]));
  if (!eligible.length) return;
  // 最久没办的那一场优先；从未办过按 -999 算，同分按上面的固定顺序。
  eligible.sort((a, b) => ((a.last || -999) - (b.last || -999)));
  const pick = eligible[0].which;
  if (!queueEvent(state, RITE_EVENTS[pick])) return;
  if (pick === '祭天') plan.riteYear = year;
  if (pick === '赈济') plan.reliefYear = year;
  if (pick === '进讲') plan.lectureYear = year;
  if (pick === '宫闱') plan.innerCourtYear = year;
}

const RITE_EVENTS: Record<'祭天' | '赈济' | '进讲' | '宫闱', EventDraft> = {
  祭天: {
    kind: '礼仪',
    key: 'jitian',
    title: '祭天大典',
    body: '三年一次的郊祀将至，礼部把仪注递了上来。隆重能压住百官的心，简省能留下银钱与清名。',
    choices: [
      { id: 'grand', label: '隆重', detail: '银 −150 · 圣眷 +6 · 清议 −2' },
      { id: 'plain', label: '从简', detail: '银 −50 · 圣眷 +2 · 清议 +3' },
      { id: 'defer', label: '托病缓办', detail: '圣眷 −2 · 疑心 +1（不耗银）' },
    ],
    meta: { which: '祭天' },
  },
  赈济: {
    kind: '礼仪',
    key: 'zhenji',
    title: '灾年赈济',
    body: '南直隶大水，流民已到城外。朝廷的粮仓与民间的善堂，都在等一句准话。',
    choices: [
      { id: 'grain', label: '朝廷拨粮', detail: '银 −120 · 圣眷 +5' },
      { id: 'donate', label: '民间募捐', detail: '银 −60 · 清议 +4 · 财赋 −3' },
      { id: 'defer', label: '先报后办', detail: '清议 −3 · 疑心 +1（不耗银）' },
    ],
    meta: { which: '赈济' },
  },
  进讲: {
    kind: '礼仪',
    key: 'jinjiang',
    title: '翰林进讲',
    body: '文渊阁轮到你为陛下进讲。讲经可以立清名，也可以顺着陛下的心意讲一段他爱听的。',
    choices: [
      { id: 'classic', label: '引经据典', detail: '清议 +4 · 教化 +2' },
      { id: 'flatter', label: '投其所好', detail: '圣眷 +5 · 清议 −2' },
      { id: 'skip', label: '称病辞讲', detail: '疑心 +1（不耗银）' },
    ],
    meta: { which: '进讲' },
  },
  宫闱: {
    kind: '礼仪',
    key: 'gongwei',
    title: '宫闱密事',
    body: '太后寿宴刚过，宫里传出「废长立幼」的流言。查，是把刀递到自己手里；压，是把刀递给别人。',
    choices: [
      { id: 'probe', label: '查实', detail: '疑心 +3 · 线索 +1' },
      { id: 'suppress', label: '弹压', detail: '疑心 +5 · 清议 −2' },
      { id: 'ignore', label: '装作不知', detail: '无得失' },
    ],
    meta: { which: '宫闱' },
  },
};

/** 门生回馈：第 2 年起每年 +20 银或 +2 教化（按是否重名节）。 */
function protegeTributes(state: FamilyState): void {
  const court = state.court!;
  const plan = court.plan;
  court.proteges.forEach((protege) => {
    if ((plan.protegeTribute[protege.id] ?? 0) === state.year) return;
    if (state.year - protege.appointedYear < 2) return;
    if (protege.loyalty < 20) return;
    plan.protegeTribute[protege.id] = state.year;
    if (protege.loyalty >= 60) {
      addTrack(court, '教化', 2);
      plan.log = [...plan.log, `第${state.year}年，门生${protege.name}送来一封谢师帖：教化 +2。`].slice(-12);
    } else {
      applyResourceDelta(state, { silver: 20 });
      plan.log = [...plan.log, `第${state.year}年，门生${protege.name}孝敬仪程：银 +20。`].slice(-12);
    }
  });
}

/** 外放述职：3 年期满回京，带政绩或带亏空。 */
function protegeOutpostReviews(state: FamilyState): void {
  const court = state.court!;
  const plan = court.plan;
  const finished: string[] = [];
  Object.entries(plan.protegeOutpost).forEach(([id, start]) => {
    if (state.year - start < 3) return;
    finished.push(id);
    const protege = court.proteges.find((item) => item.id === id);
    if (!protege) return;
    if (protege.dutyYear === null && protege.loyalty < 50) {
      applyResourceDelta(state, { silver: -60 });
      addSuspicion(court, 2);
      plan.log = [...plan.log, `第${state.year}年，外放的门生${protege.name}回京述职，任上留下亏空：银 −60、疑心 +2。`].slice(-12);
      return;
    }
    if (hashOf(`review:${id}:${state.year}`) % 2 === 0) {
      addTrack(court, '钱粮', 6);
      plan.log = [...plan.log, `第${state.year}年，外放的门生${protege.name}回京，政绩卓然：钱粮 +6。`].slice(-12);
    } else {
      bumpFaction(court, '清议', 4);
      plan.log = [...plan.log, `第${state.year}年，外放的门生${protege.name}回京，官声颇佳：清议 +4。`].slice(-12);
    }
  });
  finished.forEach((id) => { delete plan.protegeOutpost[id]; });
}

function maybeMutualExpose(state: FamilyState): void {
  const court = state.court!;
  if (!stageAtLeast(court, '郎中')) return;
  if (hasPending(state, '互揭')) return;
  if (hashOf(`expose:${state.year}`) % 100 >= 45) return;
  const a = COURT_FACTION_IDS[hashOf(`exposeA:${state.year}`) % COURT_FACTION_IDS.length];
  const others = COURT_FACTION_IDS.filter((id) => id !== a);
  const b = others[hashOf(`exposeB:${state.year}`) % others.length];
  queueEvent(state, {
    kind: '互揭',
    key: `${a}-${b}`,
    title: '密折互揭',
    body: `${a}与${b}的官员互相递了密折，两份折子都指对方结党。你可以压下去，也可以借这一把火烧别人。`,
    choices: [
      { id: 'mediate', label: '居中调停', detail: `${a}、${b} 各 −2 · 清议 +3` },
      { id: 'exploit', label: '借势取利', detail: '线索 +1 · 疑心 +3' },
      { id: 'ignore', label: '袖手旁观', detail: '无得失' },
    ],
    meta: { which: '互揭', a, b },
  });
}

function maybeDefection(state: FamilyState): void {
  const court = state.court!;
  const plan = court.plan;
  if (hasPending(state, '背叛')) return;
  const weak = court.proteges.filter((protege) => protege.loyalty < 30);
  if (!weak.length) return;
  if (hashOf(`defect:${state.year}`) % 100 >= 40) return;
  const protege = weak[hashOf(`defectPick:${state.year}`) % weak.length];
  const others = COURT_FACTION_IDS.filter((id) => id !== protege.faction);
  const faction = others[hashOf(`defectF:${state.year}`) % others.length];
  queueEvent(state, {
    kind: '背叛',
    key: protege.id,
    title: '门生投名状',
    body: `${protege.name}近来频繁出入${faction}的府邸。${FACTION_LEADERS[faction].name}递来一句话：这个人，你留不留？`,
    choices: [
      { id: 'keep', label: '挽留', detail: '银 −80 · 忠诚回到 40' },
      { id: 'release', label: '放行', detail: `${faction} +4 · 门生离队` },
    ],
    meta: { which: '背叛', protegeId: protege.id, faction },
  });
  plan.log = plan.log.slice(-12);
}

function maybeUsurpStage(state: FamilyState): void {
  const court = state.court!;
  const plan = court.plan;
  if (!usurpGateOk(court)) return;
  const mp = clamp(court.militaryPower, 0, 100);
  const stage = plan.usurpStage;
  if (stage >= 3) return;
  if (hasPending(state, '称帝')) return;
  if (stage === 0 && mp >= 30) {
    queueEvent(state, {
      kind: '称帝',
      key: 'yexun',
      title: '京营夜巡',
      body: '京营都指挥使深夜来访，只带了两名亲兵。他说：今夜巡营，想请大人同行一段。',
      choices: [
        { id: 'join', label: '结纳', detail: '兵权 +8 · 疑心 +3' },
        { id: 'refuse', label: '拒之', detail: '疑心 −2' },
      ],
      meta: { which: '称帝', stage: '1' },
    });
    return;
  }
  if (stage === 1 && mp >= 50) {
    queueEvent(state, {
      kind: '称帝',
      key: 'huanfang',
      title: '换防密奏',
      body: '枢密院递来一份换防名单，只要朱笔一点，你的亲信就能调入京畿。代价是宫里一定会问一句：谁批的。',
      choices: [
        { id: 'swap', label: '换防', detail: '兵权 +10 · 风险 +6 · 圣眷 −5' },
        { id: 'hold', label: '按兵不动', detail: '无变化' },
      ],
      meta: { which: '称帝', stage: '2' },
    });
    return;
  }
  if (stage === 2 && mp >= 60) {
    queueEvent(state, {
      kind: '称帝',
      key: 'doge',
      title: '禁军倒戈',
      body: '禁军中有三营愿听你号令。再往前一步就是九族连坐，但此刻收手，这些名字就都成了把柄。',
      choices: [
        { id: 'inner', label: '布下内应', detail: '兵权 +5 · 疑心 +2' },
        { id: 'withdraw', label: '收手', detail: '兵权 −5' },
      ],
      meta: { which: '称帝', stage: '3' },
    });
  }
}

function maybeMainlineAct3(state: FamilyState): void {
  const court = state.court!;
  const plan = court.plan;
  const which = court.storyline;
  if (which === 'none') return;
  if (court.storylineStage < 3) return;
  if (plan.mainlineAct3.includes(which)) return;
  if (hasPending(state, '主线')) return;
  const draft = MAINLINE_ACT3[which];
  if (draft) queueEvent(state, draft);
}

const MAINLINE_ACT3: Record<string, EventDraft> = {
  新政: {
    kind: '主线',
    key: 'xinzheng',
    title: '新政 · 豪强阻挠',
    body: '新法推到州县，豪强联名上书说「与民争利」。硬推会得罪一整片地方，缓行则让新政成了一张空文。',
    choices: [
      { id: 'hard', label: '硬推', detail: '钱粮 +12 · 风险 +8 · 地方/财赋 −8' },
      { id: 'soft', label: '让步缓行', detail: '钱粮 +4 · 风险 +2 · 地方/财赋 +4' },
    ],
    meta: { which: '新政' },
  },
  边患: {
    kind: '主线',
    key: 'bianhuan',
    title: '边患 · 敌酋请和',
    body: '敌酋遣使请和，愿以马匹换岁币。主战者说这是缓兵之计，主和者说这一仗打不起。',
    choices: [
      { id: 'war', label: '主战', detail: '兵权 +8 · 河工 +8 · 风险 +6' },
      { id: 'peace', label: '主和', detail: '圣眷 +6 · 河工 −2' },
    ],
    meta: { which: '边患' },
  },
  储位: {
    kind: '主线',
    key: 'chuwei',
    title: '储位 · 密旨问计',
    body: '二王相争，宫里递出一封没有落款的问计密札。中立能保住清名，押宝能换来从龙之功。',
    choices: [
      { id: 'neutral', label: '中立', detail: '清议 +5 · 疑心 +2' },
      { id: 'bet', label: '押宝', detail: '宫廷 +15 · 清议 −12 · 疑心 +5' },
    ],
    meta: { which: '储位' },
  },
};

function maybeEnthrone(state: FamilyState): void {
  const court = state.court!;
  const plan = court.plan;
  if (court.ending !== 'CE6') return;
  if (plan.enthroned) return;
  if (plan.pending.some((event) => event.kind === '即位')) return;
  queueEvent(state, {
    kind: '即位',
    key: 'dengji',
    title: '即位三件套',
    body: '黄袍加身的第一日，百官在丹墀下等着第一道恩诏。大赦、改元、封赏，只能先取其一。',
    choices: [
      { id: 'amnesty', label: '大赦天下', detail: '疑心清零 · 清议 +10' },
      { id: 'reign', label: '改元', detail: '朝望 +20' },
      { id: 'reward', label: '封赏功臣', detail: '勋贵 +15' },
    ],
    meta: { which: '即位' },
    force: true,
  });
}

/** 供宫变成功时立即调用：把「即位三件套」送进要闻队列。 */
export function queuePlanEnthrone(state: FamilyState): void {
  maybeEnthrone(state);
}

// ===== 事件结算 =====

export function resolvePlanEvent(
  state: FamilyState,
  eventId: string,
  choiceId: string,
  boost = false,
): PlanResult {
  const court = state.court;
  const plan = planOf(state);
  if (!court || !plan) return { ok: false, message: '皇城尚未开启。' };
  const event = plan.pending.find((item) => item.id === eventId);
  if (!event) return { ok: false, message: '这张要闻已经处置过了。' };
  if (court.ending && event.kind !== '即位') {
    return { ok: false, message: '仕途已经落幕，此事不再处置。' };
  }
  const due = Number(event.meta.dueYear ?? 0);
  if (Number.isFinite(due) && due > state.year) return { ok: false, message: '此事还未到发作的时候。' };
  if (!event.choices.some((choice) => choice.id === choiceId)) return { ok: false, message: '没有这个选项。' };
  const result = dispatchPlanEvent(state, event, choiceId, boost);
  if (!result.ok) return result;
  plan.pending = plan.pending.filter((item) => item.id !== eventId);
  plan.log = [...plan.log, `第${state.year}年，${event.title}：${result.message}`].slice(-12);
  court.lastReport = result.message;
  state.eventHistory.unshift(`第${state.year}年，时局要闻「${event.title}」：${result.message}`);
  return result;
}

function dispatchPlanEvent(
  state: FamilyState,
  event: CourtPlanEvent,
  choiceId: string,
  boost: boolean,
): PlanResult {
  switch (event.kind) {
    case '礼仪': return resolveRite(state, event, choiceId);
    case '互揭': return resolveExpose(state, event, choiceId);
    case '反噬': return resolveBacklash(state, event, choiceId);
    case '背叛': return resolveDefection(state, event, choiceId);
    case '称帝': return resolveUsurpStage(state, event, choiceId, boost);
    case '主线': return resolveMainline(state, event, choiceId);
    case '即位': return resolveEnthrone(state, event, choiceId);
    default: return { ok: true, message: '此事不了了之。' };
  }
}

function paySilver(state: FamilyState, cost: number): boolean {
  if (cost <= 0) return true;
  if (state.silver < cost) return false;
  applyResourceDelta(state, { silver: -cost });
  return true;
}

function resolveRite(state: FamilyState, event: CourtPlanEvent, choiceId: string): PlanResult {
  const court = state.court!;
  const which = event.meta.which;
  const costMap: Record<string, Record<string, number>> = {
    祭天: { grand: 150, plain: 50 },
    赈济: { grain: 120, donate: 60 },
  };
  const cost = costMap[which]?.[choiceId] ?? 0;
  if (cost > 0 && !paySilver(state, cost)) return { ok: false, message: `还差 ${cost - state.silver} 银。` };
  let message = '';
  if (which === '祭天') {
    if (choiceId === 'grand') {
      court.imperialTrust = clamp(court.imperialTrust + 6);
      bumpFaction(court, '清议', -2);
      message = '郊祀隆重，百官屏息，圣眷 +6，清议嫌你铺张 −2。';
    } else if (choiceId === 'plain') {
      court.imperialTrust = clamp(court.imperialTrust + 2);
      bumpFaction(court, '清议', 3);
      message = '仪注从简，省下的银钱比香火更让人记得：圣眷 +2，清议 +3。';
    } else {
      court.imperialTrust = clamp(court.imperialTrust - 2);
      addSuspicion(court, 1);
      message = '你托病未赴郊祀，宫里记了一笔：圣眷 −2，疑心 +1。';
    }
  } else if (which === '赈济') {
    if (choiceId === 'grain') {
      court.imperialTrust = clamp(court.imperialTrust + 5);
      message = '朝廷拨粮出仓，流民散去：圣眷 +5。';
    } else if (choiceId === 'donate') {
      bumpFaction(court, '清议', 4);
      bumpFaction(court, '财赋', -3);
      message = '你以募捐代官赈，清议 +4，财赋嫌你绕过账目 −3。';
    } else {
      bumpFaction(court, '清议', -3);
      addSuspicion(court, 1);
      message = '你先报后办，灾民等了三日：清议 −3，疑心 +1。';
    }
  } else if (which === '进讲') {
    if (choiceId === 'classic') {
      bumpFaction(court, '清议', 4);
      addTrack(court, '教化', 2);
      message = '你引经据典直陈时弊，清议 +4，教化 +2。';
    } else if (choiceId === 'flatter') {
      court.imperialTrust = clamp(court.imperialTrust + 5);
      bumpFaction(court, '清议', -2);
      message = '你讲了陛下最爱听的那一段，圣眷 +5，清议 −2。';
    } else {
      addSuspicion(court, 1);
      message = '你称病辞讲，疑心 +1。';
    }
  } else if (choiceId === 'probe') {
    addSuspicion(court, 3);
    pushClue(court, {
      id: `clue-inner-${state.year}`,
      title: '宫闱流言：有人替幼主铺路',
      source: '宫闱密事',
      reliability: 75,
      verified: true,
      truth: 'half',
      tags: ['宫廷', '教化'],
      relatedFaction: '宫廷',
      consequence: '宫闱线索可入案卷，但一旦被查出，太后不会认这笔账。',
    });
    message = '你顺着宫人的话一路查下去，摸到一条脉络：疑心 +3，线索 +1。';
  } else if (choiceId === 'suppress') {
    addSuspicion(court, 5);
    bumpFaction(court, '清议', -2);
    message = '你把流言弹压下去，宫里反倒更疑心：疑心 +5，清议 −2。';
  } else {
    message = '你装作不知，此事不了了之。';
  }
  return { ok: true, message };
}

function resolveExpose(state: FamilyState, event: CourtPlanEvent, choiceId: string): PlanResult {
  const court = state.court!;
  const a = (event.meta.a ?? '清议') as CourtFactionId;
  const b = (event.meta.b ?? '财赋') as CourtFactionId;
  if (choiceId === 'mediate') {
    bumpFaction(court, a, -2);
    bumpFaction(court, b, -2);
    bumpFaction(court, '清议', 3);
    return { ok: true, message: `你把两份密折都压了下来，${a}、${b} 各 −2，清议 +3。` };
  }
  if (choiceId === 'exploit') {
    addSuspicion(court, 3);
    pushClue(court, {
      id: `clue-expose-${state.year}`,
      title: `${a}与${b}互揭的密折抄本`,
      source: '密折互揭',
      reliability: 70,
      verified: true,
      truth: 'half',
      tags: [a, '刑名'],
      relatedFaction: a,
      consequence: '借势所得线索可用，但你递刀的手也被看见了。',
    });
    return { ok: true, message: '你把两份折子的要处抄了下来：线索 +1，疑心 +3。' };
  }
  return { ok: true, message: '你袖手旁观，两份密折各自石沉大海。' };
}

function resolveBacklash(state: FamilyState, event: CourtPlanEvent, choiceId: string): PlanResult {
  const court = state.court!;
  const faction = (event.meta.faction ?? '清议') as CourtFactionId;
  const solid = event.meta.solid === '1';
  if (choiceId === 'confront') {
    if (!spendAction(state)) return { ok: false, message: '行动力已用尽，无法当廷对质。' };
    if (solid) {
      const node = court.factionNodes[faction];
      if (node) node.strength = clamp(node.strength - 6);
      bumpFaction(court, '清议', 3);
      addSuspicion(court, 2);
      return { ok: true, message: `你当廷抖出铁证，${faction}势力 −6，清议 +3，疑心 +2。`, spentAction: true };
    }
    addSuspicion(court, 8);
    court.imperialTrust = clamp(court.imperialTrust - 5);
    return { ok: true, message: '你的案卷经不起细看，反被咬住：疑心 +8，圣眷 −5。', spentAction: true };
  }
  if (choiceId === 'admit') {
    addSuspicion(court, 4);
    court.imperialTrust = clamp(court.imperialTrust - 2);
    return { ok: true, message: '你上表认过，把大事化成小事：疑心 +4，圣眷 −2。' };
  }
  addSuspicion(court, 2);
  court.courtCapital = clamp(court.courtCapital - 3, 0, 1000);
  return { ok: true, message: '你称病避朝，风波自去，朝望 −3、疑心 +2。' };
}

function resolveDefection(state: FamilyState, event: CourtPlanEvent, choiceId: string): PlanResult {
  const court = state.court!;
  const protegeId = event.meta.protegeId ?? '';
  const faction = (event.meta.faction ?? '财赋') as CourtFactionId;
  const protege = court.proteges.find((item) => item.id === protegeId);
  if (!protege) return { ok: true, message: '这个人已经不在门下，此事作罢。' };
  if (choiceId === 'keep') {
    if (!paySilver(state, 80)) return { ok: false, message: `还差 ${80 - state.silver} 银。` };
    protege.loyalty = 40;
    return { ok: true, message: `你以八十两留住了${protege.name}，忠诚回到 40。` };
  }
  bumpFaction(court, faction, 4);
  court.proteges = court.proteges.filter((item) => item.id !== protegeId);
  return { ok: true, message: `你放${protege.name}去了${faction}，${faction} +4，门生录上少了一人。` };
}

function resolveUsurpStage(
  state: FamilyState,
  event: CourtPlanEvent,
  choiceId: string,
  boost: boolean,
): PlanResult {
  const court = state.court!;
  const plan = court.plan;
  const stage = Number(event.meta.stage ?? '1');
  plan.usurpStage = Math.max(plan.usurpStage, stage);
  if (stage === 1) {
    if (choiceId === 'join') {
      court.militaryPower = clamp(court.militaryPower + 8);
      addSuspicion(court, 3);
      // 京营夜巡 CG 与这一幕绑定。
      return { ok: true, message: '夜巡归来，京营的花名册上多了几个你的人：兵权 +8，疑心 +3。', cg: 'CE12' };
    }
    addSuspicion(court, -2);
    return { ok: true, message: '你婉拒了这场夜巡，疑心 −2。' };
  }
  if (stage === 2) {
    if (choiceId === 'swap') {
      court.militaryPower = clamp(court.militaryPower + 10);
      addRisk(court, boost ? 3 : 6);
      court.imperialTrust = clamp(court.imperialTrust - 5);
      return {
        ok: true,
        message: boost
          ? '换防名单朱笔一批，又使了一手调虎离山，风险只 +3；兵权 +10，圣眷 −5。'
          : '换防名单朱笔一批：兵权 +10，风险 +6，圣眷 −5。',
      };
    }
    return { ok: true, message: '你把名单压在案头，按兵不动。' };
  }
  if (choiceId === 'inner') {
    court.militaryPower = clamp(court.militaryPower + 5);
    addSuspicion(court, 2);
    return { ok: true, message: '三营内应已经布好：兵权 +5，疑心 +2。' };
  }
  court.militaryPower = clamp(court.militaryPower - 5);
  return { ok: true, message: '你选择收手，撤去内应：兵权 −5。' };
}

function resolveMainline(state: FamilyState, event: CourtPlanEvent, choiceId: string): PlanResult {
  const court = state.court!;
  const plan = court.plan;
  const which = event.meta.which ?? court.storyline;
  plan.mainlineAct3 = [...new Set([...plan.mainlineAct3, which])].slice(-6);
  if (which === '新政') {
    if (choiceId === 'hard') {
      addTrack(court, '钱粮', 12);
      addRisk(court, 8);
      bumpFaction(court, '地方', -8);
      bumpFaction(court, '财赋', -8);
      return { ok: true, message: '新政硬推下去：钱粮 +12、风险 +8，地方与财赋各 −8。', cg: 'CE8' };
    }
    addTrack(court, '钱粮', 4);
    addRisk(court, 2);
    bumpFaction(court, '地方', 4);
    bumpFaction(court, '财赋', 4);
    return { ok: true, message: '你让步缓行：钱粮 +4、风险 +2，地方与财赋各 +4。', cg: 'CE8' };
  }
  if (which === '边患') {
    if (choiceId === 'war') {
      court.militaryPower = clamp(court.militaryPower + 8);
      addTrack(court, '河工', 8);
      addRisk(court, 6);
      return { ok: true, message: '你主战：兵权 +8、河工 +8、风险 +6。', cg: 'CE9' };
    }
    court.imperialTrust = clamp(court.imperialTrust + 6);
    addTrack(court, '河工', -2);
    return { ok: true, message: '你主和：圣眷 +6，河工 −2。', cg: 'CE9' };
  }
  if (choiceId === 'neutral') {
    bumpFaction(court, '清议', 5);
    addSuspicion(court, 2);
    return { ok: true, message: '你守住中立：清议 +5，疑心 +2。', cg: 'CE10' };
  }
  bumpFaction(court, '宫廷', 15);
  bumpFaction(court, '清议', -12);
  addSuspicion(court, 5);
  return { ok: true, message: '你把筹码押了出去：宫廷 +15，清议 −12，疑心 +5。', cg: 'CE10' };
}

function resolveEnthrone(state: FamilyState, event: CourtPlanEvent, choiceId: string): PlanResult {
  const court = state.court!;
  const plan = court.plan;
  const label = choiceId === 'amnesty' ? '大赦' : choiceId === 'reign' ? '改元' : '封赏';
  plan.enthroned = label;
  if (choiceId === 'amnesty') {
    court.imperialSuspicion = 0;
    bumpFaction(court, '清议', 10);
    return { ok: true, message: `新朝第一诏：大赦天下，疑心清零，清议 +10。`, cg: 'CE11' };
  }
  if (choiceId === 'reign') {
    court.courtCapital = clamp(court.courtCapital + 20, 0, 1000);
    return { ok: true, message: `改元建号，朝望 +20。`, cg: 'CE11' };
  }
  bumpFaction(court, '勋贵', 15);
  return { ok: true, message: `封赏功臣，勋贵 +15。`, cg: 'CE11' };
}

// ===== 连锁弹劾反噬 =====

/** 弹劾成功后由 courtSystems 调用：被弹者派系关系 ≥60 时，来年反咬一口。 */
export function queueBacklash(state: FamilyState, faction: CourtFactionId, solid: boolean): void {
  const court = state.court;
  const plan = planOf(state);
  if (!court || !plan) return;
  if (hasPending(state, '反噬')) return;
  queueEvent(state, {
    kind: '反噬',
    key: faction,
    title: '弹劾反噬',
    body: `${faction}被打疼了，反过来在御前递了一本，说你构陷同僚。你手里的案卷干净不干净，此刻要见真章。`,
    choices: [
      { id: 'confront', label: '当廷对质', detail: '1 行动 · 铁证：对方势力 −6 · 有瑕：疑心 +8 圣眷 −5' },
      { id: 'admit', label: '上表认过', detail: '疑心 +4 · 圣眷 −2' },
      { id: 'feign', label: '称病避朝', detail: '疑心 +2 · 朝望 −3' },
    ],
    meta: { which: '反噬', faction, solid: solid ? '1' : '0' },
    dueYear: state.year + 1,
    force: true,
  });
}

// ===== 门生仕途 =====

/** 派门生外放知县：3 年后回京述职。 */
export function outpostProtege(state: FamilyState, protegeId: string): PlanResult {
  const court = state.court;
  const plan = planOf(state);
  if (!court || !plan) return { ok: false, message: '皇城尚未开启。' };
  if (court.ending) return { ok: false, message: '仕途已经落幕。' };
  const protege = court.proteges.find((item) => item.id === protegeId);
  if (!protege) return { ok: false, message: '找不到这位门生。' };
  if (plan.protegeOutpost[protegeId]) return { ok: false, message: `${protege.name}已经在外任上。` };
  if (!spendAction(state)) return { ok: false, message: '行动力已用尽。' };
  plan.protegeOutpost[protegeId] = state.year;
  protege.rank = '知县（外放）';
  court.lastReport = `${protege.name}外放知县，三年后回京述职。`;
  return { ok: true, message: court.lastReport, spentAction: true };
}

/** 师徒羁绊：保全门生后忠诚 +30，并给宫变一次性 +3。 */
export function bondProtege(state: FamilyState, protegeId: string): void {
  const court = state.court;
  const plan = planOf(state);
  if (!court || !plan) return;
  const protege = court.proteges.find((item) => item.id === protegeId);
  if (!protege) return;
  protege.loyalty = clamp(protege.loyalty + 30);
  plan.coupBondBonus = Math.min(20, plan.coupBondBonus + 3);
  if (court.achievements) {
    state.eventHistory.unshift(`第${state.year}年，${protege.name}案发，你出手保全，他立誓「士为知己者死」。`);
  }
}

// ===== 称帝加成 / 汇总 =====

/** 同盟同进：有效盟约数 ×5%（上限 15%）的升迁评分加成。 */
export function allyPromotionBonus(state: FamilyState): number {
  const court = state.court;
  if (!court) return 0;
  const active = Object.entries(court.alliances ?? {})
    .filter(([, endYear]) => Number(endYear) >= state.year).length;
  return Math.min(15, active * 5);
}

/** 升迁成功时调用：把「同盟同进」写进皇城近事，便于玩家回溯。 */
export function noteAllyPromotion(state: FamilyState, bonus: number): void {
  const plan = planOf(state);
  if (!plan || bonus <= 0) return;
  plan.log = [...plan.log, `第${state.year}年，盟友同年同进：功绩 +5，升迁评分 +${bonus}%。`].slice(-12);
}

/** 宫变成功率加成：拥兵年资 ×2（上限 +10）+ 师徒羁绊。 */
export function coupPlanBonus(state: FamilyState): number {
  const plan = planOf(state);
  if (!plan) return 0;
  return Math.min(10, plan.usurpYears * 2) + plan.coupBondBonus;
}

export function usurpStageLabel(state: FamilyState): string {
  const plan = planOf(state);
  const stage = plan?.usurpStage ?? 0;
  if (stage <= 0) return '尚未蓄势（兵权 30 起触发京营夜巡）';
  if (stage === 1) return '第一幕已过（兵权 50 起触发换防密奏）';
  if (stage === 2) return '第二幕已过（兵权 60 起触发禁军倒戈）';
  return '三幕俱备，可以发难';
}

/** 皇城「时局要闻」面板用的摘要行。 */
export function planSummary(state: FamilyState): string[] {
  const court = state.court;
  const plan = planOf(state);
  if (!court || !plan) return [];
  const lines: string[] = [];
  lines.push(`邸报立信：${plan.dailyTrusted ? '已立信' : `连续识真 ${plan.dailyTruthStreak}/3`} · 真率 ${dailyTrueRate(state)}%`);
  lines.push(`廷辩：本年已辩 ${plan.debated.filter((item) => item.endsWith(`:${state.year}`)).length} 场`);
  lines.push(`称帝线：${usurpStageLabel(state)}`);
  if (plan.mainlineAct3.length) lines.push(`主线第 3 幕已完成：${plan.mainlineAct3.join('、')}`);
  if (plan.log.length) lines.push(`近事：${plan.log[plan.log.length - 1]}`);
  return lines;
}

/** 供 UI 提示的剩余加成信息（差事 ×1.5 次数等）。 */
export function iaaStatus(state: FamilyState): { dutyLeft: number; secretUsed: boolean; edictLeft: number } {
  const plan = planOf(state);
  if (!plan) return { dutyLeft: 0, secretUsed: true, edictLeft: 0 };
  return {
    dutyLeft: Math.max(0, 2 - plan.iaaDutyUsed),
    secretUsed: plan.iaaSecretUsed >= 1,
    edictLeft: Math.max(0, 1 - plan.iaaEdictUsed),
  };
}

/** 差事看视频加成：记录本年使用次数（返回是否允许加成）。 */
export function consumeDutyBoost(state: FamilyState): boolean {
  const plan = planOf(state);
  if (!plan) return false;
  if (plan.iaaDutyUsed >= 2) return false;
  plan.iaaDutyUsed += 1;
  return true;
}

/** 会审钦案「从宽」看视频领取封口费：每年 1 次。 */
export function consumeEdictBoost(state: FamilyState): boolean {
  const plan = planOf(state);
  if (!plan) return false;
  if (plan.iaaEdictUsed >= 1) return false;
  plan.iaaEdictUsed += 1;
  return true;
}

/** 差事加成后的额外产出（与 resolveDuty 的 gain 同口径，避免改原有结算）。 */
export function dutyBoostTrack(dutyTrack: AchievementId): AchievementId {
  return ACHIEVEMENT_IDS.includes(dutyTrack) ? dutyTrack : '钱粮';
}

/** 门生背叛事件里引用的派系名。 */
export function factionLabel(faction: CourtFactionId): string {
  return `${faction}（${FACTION_LEADERS[faction].name}）`;
}
