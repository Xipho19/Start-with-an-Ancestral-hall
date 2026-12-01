import { cloneValue } from './compat';
import {
  DEFAULT_POLICY,
  POLICY_OPTIONS,
  estateLevy,
  estateScaleLevy,
  economyStyleOf,
  ECONOMY_STYLE_UPKEEP,
  granaryCostRelief,
  farmUpkeepRelief,
  dailySubsidyCap,
  industryIncomeBreakdown,
  investmentHoldingCap,
  industryRoll,
  marketPrices,
  prepareIndustryYear,
  settleIndustryCash,
  totalMaintenanceOf,
} from './industrySpecial';

export type MemberGender = '男' | '女';
export type MemberRole = '家主' | '正室'
  | '长子' | '次子' | '三子' | '四子' | '五子' | '六子' | '七子' | '八子' | '幼子'
  | '长女' | '次女' | '三女' | '四女' | '五女' | '六女' | '七女' | '八女' | '幼女'
  | '老太爷' | '太夫人' | '旁支';

/** 同代同性别排行称呼：超过八人后统一称幼子 / 幼女，避免族谱里出现两个「三子」。 */
export const BIRTH_ROLE_TITLES: Record<MemberGender, MemberRole[]> = {
  男: ['长子', '次子', '三子', '四子', '五子', '六子', '七子', '八子', '幼子'],
  女: ['长女', '次女', '三女', '四女', '五女', '六女', '七女', '八女', '幼女'],
};

/** 产妇恢复期：两次生育之间至少间隔的年数。 */
export const MOTHER_RECOVERY_YEARS = 3;
/** 单个母亲一生的生育上限。 */
export const MAX_BIRTHS_PER_MOTHER = 3;
/** 可以被送走（遗弃）的孩子年龄上限。 */
export const ABANDON_MAX_AGE = 10;
/** 药材越过正常寿命线后最多续命两年，避免库存充足时无限延寿。 */
export const MEDICINE_LIFE_EXTENSION_YEARS = 2;
/** 正常寿命线的硬上限，保证药房和药材不会把平均寿命推到过高。 */
export const NATURAL_LIFE_CAP = 78;
/** 包含药材续命后的绝对寿命上限。 */
export const ABSOLUTE_LIFE_CAP = 80;
export type Division = '闲置' | '修文' | '习武' | '酿造' | '远行' | '学医' | '经商' | '务农';
export type Tab = 'family' | 'industry' | 'events';
export type IndustryKey =
  | 'farm' | 'shop' | 'granary' | 'school' | 'martialHall' | 'clinic' | 'tavern'
  // ↓ 第 21 卷「杂业」8 项：与祖产 7 项共用同一套等级/升级结构，只是门槛更高、玩法更花。
  | 'teahill' | 'kiln' | 'quarry' | 'bookshop' | 'ferry' | 'pawnshop' | 'troupe' | 'stable';
export type ExamType = '文试' | '武试';
export type Ceremony = '普通婚礼' | '豪华婚礼' | '盛大婚礼';
export type FestivalKey = '祭祖' | '宴席' | '成人礼' | '看戏' | '做寿';
export type AnomalyKey = '过目不忘' | '足智多谋' | '声如洪钟' | '天生丽质' | '臂似大鹏' | '体弱多病' | '骨相清奇' | '心性坚忍' | '天生神力' | '慧根深种' | '清平之骨' | '福星高照' | '寒门贵相' | '沉着冷静' | '妙手回春' | '商贾奇才' | '农桑熟手' | '鸿运当头' | '早慧' | '百折不挠';
export type SystemId = 'family' | 'industry' | 'marriage' | 'division' | 'folk' | 'exam' | 'palace' | 'sword' | 'market' | 'garden' | 'expedition';
export type MapRegionId = 'wilderness' | 'market' | 'ferry' | 'academy' | 'martial' | 'palace' | 'residence' | 'garden';
export type MapEncounterTone = 'opportunity' | 'risk' | 'rare';
export type CourtFactionId = '清议' | '勋贵' | '财赋' | '宫廷' | '门生' | '地方';
export type CourtDepartmentId =
  | '吏部'
  | '户部'
  | '礼部'
  | '兵部'
  | '刑部'
  | '工部'
  | '都察院'
  | '政事堂'
  | '枢密院'
  | '内廷'
  | '翰林院'
  | '地方督抚';
export type CourtPostId =
  | '主事'
  | '郎中'
  | '侍郎'
  | '尚书'
  | '御史'
  | '都御史'
  | '中书'
  | '枢密使'
  | '内廷近侍'
  | '丞相'
  | '首辅';
export type CourtCareer = '文官' | '财赋' | '军务' | '刑名' | '礼学' | '工程';
export type CourtNetworkRelation = 'support' | 'neutral' | 'hostile' | 'unknown';
export type CourtCrisisStage = 'none' | 'warning' | 'isolated' | 'investigation' | 'confiscation';

/** 仕途阶段：只负责解锁功能，不额外发放行动力（行动力仍由 calculateCourtActionCap 统管）。 */
export type CareerStage = '新科' | '部曹' | '郎中' | '侍郎' | '尚书' | '阁臣' | '首辅';
export const CAREER_STAGE_ORDER: CareerStage[] = ['新科', '部曹', '郎中', '侍郎', '尚书', '阁臣', '首辅'];
/** 四轨政绩：钱粮 / 刑名 / 河工 / 教化。 */
export type AchievementId = '钱粮' | '刑名' | '河工' | '教化';
export const ACHIEVEMENT_IDS: AchievementId[] = ['钱粮', '刑名', '河工', '教化'];
export type CourtStorylineId = 'none' | '新政' | '边患' | '储位';
export type CourtEndingId = 'CE1' | 'CE2' | 'CE3' | 'CE4' | 'CE5' | 'CE6' | 'CE7';
/** 一代仕途的落幕记录；跨代重开朝局时把旧结局归档，成就与史册不回滚。 */
export interface CourtEndingArchiveEntry {
  ending: CourtEndingId;
  year: number;
  memberId: number | null;
  name: string;
}
export type CourtAgendaKind = '常朝' | '京察';
export type CourtAgendaResult = '大胜' | '通过' | '搁置' | '驳回';
export type CourtEdictKind = '中旨' | '廷寄' | '密诏';

/**
 * 第 19 卷「皇城剧情丰富点」落地状态。
 * 这些字段都属于同一存档主键，旧档缺失时由 normalizeCourtState 补默认值。
 */
export type CourtPlanEventKind =
  | '礼仪' | '互揭' | '反噬' | '廷辩' | '秘会' | '背叛'
  | '称帝' | '主线' | '门生' | '即位';

export interface CourtPlanChoice {
  id: string;
  label: string;
  detail: string;
}

/** 统一的「时局要闻」事件卡：所有新增剧情点都走这一套结构，UI 只需一个面板。 */
export interface CourtPlanEvent {
  id: string;
  kind: CourtPlanEventKind;
  title: string;
  body: string;
  choices: CourtPlanChoice[];
  year: number;
  /** 附加数据：派系 / 门生 id / 议题 id / 阶段等，统一存字符串。 */
  meta: Record<string, string>;
}

export interface CourtPlanState {
  /** 邸报连续识真次数（连续 ≥3 触发「邸报立信」）。 */
  dailyTruthStreak: number;
  /** 邸报真率加成（百分点），总真率上限 85%。 */
  dailyTrueBonus: number;
  /** 邸报立信奖励是否已发放。 */
  dailyTrusted: boolean;
  /** 最近一次反查写报之人的年份（每年 1 次）。 */
  reverseCheckYear: number;
  /** 秘会：各派最近一次年份（每年每派 1 次）。 */
  secretMeetingYear: Partial<Record<CourtFactionId, number>>;
  /** 秘会换情报当年已用次数（每年 1 次）。 */
  secretIntelYear: number;
  /** 已廷辩的议题（`议题id:年份`）。 */
  debated: string[];
  /** 御前凭证（IAA）：本年廷辩权重 ×1.5。 */
  imperialTokenYear: number;
  /** 祭天 / 赈济 / 翰林进讲 / 宫闱密事最近年份。 */
  riteYear: number;
  reliefYear: number;
  lectureYear: number;
  innerCourtYear: number;
  /** 称帝三幕进度（0 未开、1 蓄势、2 布局、3 可发难）。 */
  usurpStage: number;
  /** 拥兵年资（累计年数，参与宫变成功率加成，上限 +10）。 */
  usurpYears: number;
  /** 即位恩典：大赦 / 改元 / 封赏。 */
  enthroned: string | null;
  /** 已完成第 3 幕抉择的主线（新政 / 边患 / 储位）。 */
  mainlineAct3: string[];
  /** 门生外放：门生 id → 外放起始年。 */
  protegeOutpost: Record<string, number>;
  /** 门生年度回馈最近年份。 */
  protegeTribute: Record<string, number>;
  /** 师徒羁绊加成（宫变成功率，一次）。 */
  coupBondBonus: number;
  /** 待决的时局要闻队列（上限 6 条）。 */
  pending: CourtPlanEvent[];
  /** IAA 使用计数（每年重置）。 */
  iaaYear: number;
  iaaDutyUsed: number;
  iaaSecretUsed: number;
  iaaEdictUsed: number;
  /** 本年已触发的规划事件数（反过载：单年新增 ≤3）。 */
  eventsThisYear: number;
  /** 本年已回放过的要闻日志（最多 12 条）。 */
  log: string[];
}
export type CourtEdictOutcome = 'pending' | 'done' | 'overdue' | 'refused';

export interface CourtAgendaConsequence {
  dueYearOffset: number;
  text: string;
  /** 到期生效概率（百分数），缺省 100。用年份与 id 做确定性判定，不引入随机数。 */
  chance?: number;
  track?: AchievementId;
  trackDelta?: number;
  silver?: number;
  influence?: number;
  suspicion?: number;
  courtRisk?: number;
  faction?: Partial<Record<CourtFactionId, number>>;
  /** 到期后门生案发率加成（百分数，如 C21 +10 / C31 +5）。 */
  protegeRisk?: number;
}

export interface CourtAgendaOption {
  id: string;
  label: string;
  detail: string;
  silverCost: number;
  actionCost: 0 | 1;
  scoreBonus: number;
  trackBonus: number;
  suspicion: number;
  factionDelta: Partial<Record<CourtFactionId, number>>;
  consequence?: CourtAgendaConsequence;
  /** 需要 at least 该数量的已验证线索才可点选。 */
  requireVerifiedClues?: number;
  /** 要求线索 tags 至少出现该次数（用于「翻案」类选项）。 */
  requireTagClues?: number;
  /** 选中并在大胜/通过且主线同轨、幕数未满时推进主线（如 C32-B 密建储贰）。 */
  storylineBoost?: boolean;
  /** 选中后现存门生忠诚扣减（如 C31-A 严查监生 −10，下限 0）。 */
  protegeLoyaltyPenalty?: number;
}

export interface CourtAgendaDef {
  id: string;
  title: string;
  body: string;
  track: AchievementId;
  baseGain: number;
  support: CourtFactionId[];
  oppose: CourtFactionId[];
  minStage: CareerStage;
  storyline?: '新政' | '边患' | '储位';
  options: CourtAgendaOption[];
}

export interface CourtAssemblyState {
  year: number;
  kind: CourtAgendaKind;
  agendaIds: string[];
  chosenId: string | null;
  chosenOptionId: string | null;
  lobbiedFaction: CourtFactionId | null;
  /** 议题页显式引用的本年邸报条目（已查证）；真报 +4 / 伪证 −12。 */
  referencedDailyId?: string | null;
  resolved: boolean;
  result: CourtAgendaResult | null;
  score: number;
}

export interface CourtEdict {
  id: string;
  year: number;
  kind: CourtEdictKind;
  title: string;
  body: string;
  dueYear: number;
  resolved: boolean;
  outcome: CourtEdictOutcome;
  /** 是否已由「进入皇城」事件弹窗提示过；只影响提示，不影响旨意有效期。 */
  prompted: boolean;
  /** 中旨「奉诏」接下的差事 ID；办完或逾期后 dutyDone 置 true。 */
  dutyId?: string;
  /** 奉诏差事的完成期限（= 奉诏年 + 2）；到期未办疑心 +8。 */
  dutyDueYear?: number;
  /** 奉诏差事是否已办完 / 已逾期结清；避免重复扣疑心。 */
  dutyDone?: boolean;
  /** 两难型旨意变体（督军粮草 / 主持秋祭 / 会审钦案 / 密诏留证），旧档无此字段。 */
  variant?: string;
}

export interface CourtProtege {
  id: string;
  name: string;
  rank: string;
  ability: number;
  loyalty: number;
  faction: CourtFactionId;
  appointedYear: number;
  lastPromotionYear: number | null;
  scandal: boolean;
  dutyYear: number | null;
}

export interface CourtEvidence {
  id: string;
  tag: string;
  clueIds: string[];
  year: number;
  used: boolean;
}

export interface CourtPurge {
  id: string;
  faction: CourtFactionId;
  year: number;
  text: string;
  resolved: boolean;
}

export interface CourtDailyItem {
  id: string;
  text: string;
  truth: 'true' | 'half' | 'false';
  tag: string;
  faction: CourtFactionId;
  checked: boolean;
  leaked: boolean;
}

export interface CourtDailyReport {
  year: number;
  items: CourtDailyItem[];
  checkedCount: number;
}

export const COURT_FACTION_IDS: CourtFactionId[] = ['宫廷', '清议', '勋贵', '财赋', '门生', '地方'];
export const COURT_DEPARTMENT_IDS: CourtDepartmentId[] = [
  '吏部',
  '户部',
  '礼部',
  '兵部',
  '刑部',
  '工部',
  '都察院',
  '政事堂',
  '枢密院',
  '内廷',
  '翰林院',
  '地方督抚',
];
export type HouseholdRole = '正室' | '妾室' | '子女' | '管事' | '其他';
/** 独立地图页的稳定 ID；美术替换时只需保持 assetKey，不改存档里的场景状态。 */
export type DedicatedSceneId =
  | 'mansion'
  | 'court'
  | 'ancestral-hall'
  | 'academy'
  | 'estate-hub'
  | 'martial'
  | 'garden'
  | 'market'
  | 'wilderness'
  | 'ferry';

export type RelationshipActorType = 'member' | 'npc' | 'institution';
export type RelationshipStatus = 'present' | 'away' | 'dead' | 'estranged';
export type MemoryTone = 'warm' | 'turning' | 'tense' | 'quiet';
export type ReturnHookStatus = 'pending' | 'claimed' | 'expired-safe';
/**
 * 次日回响的来源类型。
 * - `old-genealogy`：旧族谱线（渡口来信），旧存档缺字段时按它处理；
 * - `scene-echo`：最近走过的场景留下的回响；
 * - `npc-echo`：关系最深的人想说的话；
 * - `crisis-echo`：药材或银钱撑不住时的提醒。
 */
export type ReturnHookKind = 'old-genealogy' | 'scene-echo' | 'npc-echo' | 'crisis-echo';
export const RETURN_HOOK_KINDS: ReturnHookKind[] = ['old-genealogy', 'scene-echo', 'npc-echo', 'crisis-echo'];
export type PromiseStatus = 'active' | 'kept' | 'broken' | 'reframed';
export type StoryArcStatus = 'active' | 'resolved' | 'paused';

export interface CharacterMemory {
  id: string;
  year: number;
  sceneId: DedicatedSceneId | string;
  eventId: string;
  text: string;
  tone: MemoryTone;
  tags: string[];
  actorId?: string;
}

/** 家族称号：家族目标达成后授予，记录授予年份用于称号册排序。 */
export interface FamilyTitleRecord {
  id: string;
  title: string;
  year: number;
}

export interface RelationshipState {
  id: string;
  actorType: RelationshipActorType;
  memberId?: number;
  name: string;
  role: string;
  portraitKey?: string;
  affinity: number;
  trust: number;
  grievance: number;
  respect: number;
  currentGoal: string;
  currentFear: string;
  status: RelationshipStatus;
  lastInteractionYear: number;
  memories: string[];
  milestoneIds: string[];
  /**
   * 最近一次「关系阈值事件」触发的年份。
   * 全局每年最多触发 1 条（见 relationshipExpansion.settleNpcThresholds），
   * 这个字段用于把「同一年内不重复刷」写进存档，避免读档后重刷。
   */
  lastThresholdYear?: number;
}

export interface PlayerPromise {
  id: string;
  actorId: string;
  sceneId: DedicatedSceneId | string;
  text: string;
  createdAt: number;
  dueYear?: number;
  dueAt?: number;
  status: PromiseStatus;
  consequenceKey: string;
}

export interface ReturnHook {
  id: string;
  createdAt: number;
  availableAt: number;
  title: string;
  body: string;
  /**
   * 回响类型。旧存档没有这个字段时，一律按 `old-genealogy` 处理，
   * 保证老玩家的渡口来信仍是原来那封信。
   */
  hookKind?: ReturnHookKind;
  /** 回响的细分键（场景 id 或危机类型），只给数据层判断用，界面不展示。 */
  echoKey?: string;
  actorId?: string;
  sceneId: DedicatedSceneId | string;
  eventId: string;
  status: ReturnHookStatus;
  safeMissed: boolean;
  missedDays: number;
}

export interface SceneState {
  sceneId: DedicatedSceneId;
  visitCount: number;
  lastVisitedAt: number | null;
  lastVisitedYear: number | null;
  activeEventId?: string | null;
  resolvedEventIds: string[];
  visibleFlags: string[];
  relationshipNpcIds: string[];
}

export interface StoryArcState {
  arcId: string;
  stage: string;
  status: StoryArcStatus;
  startedYear: number;
  lastUpdatedYear: number;
  involvedActorIds: string[];
  flags: string[];
}

export interface CourtConsequence {
  id: string;
  dueYear: number;
  text: string;
  chance?: number;
  courtCapital?: number;
  imperialTrust?: number;
  courtRisk?: number;
  policyMomentum?: number;
  influence?: number;
  silver?: number;
  /** 第 18 卷新增：四轨政绩与疑心也允许挂入延迟后果。 */
  achievement?: AchievementId;
  achievementDelta?: number;
  suspicion?: number;
  faction?: Partial<Record<CourtFactionId, number>>;
  /** 到期后门生案发率加成（百分数）。 */
  protegeRisk?: number;
}

export interface CourtObligation {
  targetId: string;
  type: 'favor' | 'debt' | 'secret' | 'promise';
  value: number;
  dueYear: number | null;
}

export interface CourtDepartmentState {
  reputation: number;
  vacancy: number;
  factionPressure: number;
}

export interface CourtFactionNodeState {
  strength: number;
  attitude: number;
  foothold: number;
  debt: number;
  revealed: boolean;
  focus: string;
  representative: string;
}

export interface CourtNetworkEdge {
  fromId: string;
  toId: string;
  relation: CourtNetworkRelation;
  strength: number;
  hidden: boolean;
}

export interface CourtClue {
  id: string;
  title: string;
  source: string;
  reliability: number;
  verified: boolean;
  /** 邸报风闻的真伪；旧线索缺省按 unknown 处理，避免旧档被判成伪证。 */
  truth?: 'true' | 'half' | 'false' | 'unknown';
  tags: string[];
  relatedFaction: CourtFactionId;
  consequence: string;
}

export interface CourtPlotState {
  id: string;
  stage: number;
  legitimacy: number;
  logistics: number;
  military: number;
  secrecy: number;
  exposure: number;
  supports: string[];
  lastActionYear: number | null;
}

export interface CourtHighOfficeCrisis {
  stage: CourtCrisisStage;
  yearsAtRisk: number;
  replacementCandidateId: number | null;
  investigationDepartment: CourtDepartmentId | null;
  reason: string;
}

export interface CourtState {
  unlocked: boolean;
  year: number;
  courtCapital: number;
  imperialTrust: number;
  courtRisk: number;
  policyMomentum: number;
  factionStanding: Record<CourtFactionId, number>;
  activeCrisisId: string | null;
  activeEventIds: string[];
  resolvedEventIds: string[];
  actionUsed: boolean;
  courtActionPoints: number;
  courtActionCap: number;
  familyCourtInfluence: number;
  supportCoverage: number;
  isolationLevel: number;
  familyVisibility: number;
  /**
   * 行动带来的可见度修正项（−60~60）。
   * 可见度本体是派生值，由影响力/朝望/风险算出；行动只改这个修正项，
   * 否则会被 syncCourtNetwork() 的整块重算覆盖。每年向 0 回落 25%。旧档缺失默认 0。
   */
  visibilityModifier?: number;
  /** 本年生效的门生案发率加成（百分数，年度重置，由到期后果累加）。 */
  protegeRiskBonus: number;
  departments: Record<CourtDepartmentId, CourtDepartmentState>;
  factionNodes: Record<CourtFactionId, CourtFactionNodeState>;
  networkEdges: CourtNetworkEdge[];
  clues: CourtClue[];
  activePlots: CourtPlotState[];
  highOfficeCrisis: CourtHighOfficeCrisis;
  pendingConsequences: CourtConsequence[];
  lastReport: string;
  // ===== 第 18 卷皇城玩法扩展（同存档主键，旧档缺失时归一化补默认值） =====
  careerStage: CareerStage;
  achievements: Record<AchievementId, number>;
  imperialSuspicion: number;
  assembly: CourtAssemblyState | null;
  edicts: CourtEdict[];
  purges: CourtPurge[];
  proteges: CourtProtege[];
  evidence: CourtEvidence[];
  storyline: CourtStorylineId;
  storylineStage: number;
  storylineStallYears: number;
  lastMemorialYear: number;
  dutyYears: Record<string, number>;
  ending: CourtEndingId | null;
  endingYear: number | null;
  /** 落幕主官 id：跨代重开仕途时用来排除"同一代人"。旧档缺失默认 null。 */
  endingMemberId?: number | null;
  /** 历代仕途落幕归档（重开朝局时追加，不覆盖图鉴与史册）。旧档缺失默认空。 */
  endingArchive?: CourtEndingArchiveEntry[];
  dailyReport: CourtDailyReport | null;
  lobbiedFaction: CourtFactionId | null;
  lobbiedYear: number;
  giftYear: number;
  tradeYearGain: Record<string, number>;
  /** 交易额度所属年份（自愈用）：与 state.year 不同时说明跨年了，额度需清零。旧档缺失默认 0。 */
  tradeYear?: number;
  alliances: Partial<Record<CourtFactionId, number>>;
  promotionBlockedYear: number;
  stageLockYear: number;
  systemsYear: number;
  edictPromptYear: number;
  /** 派系势力年度漂移记录年，保证一年只漂移一次。 */
  factionDriftYear: number;
  /** 拥兵自重积累的兵权（0-100）；登基称帝隐藏路线专用，旧档缺失默认 0。 */
  militaryPower: number;
  /** 上次拥兵自重的年份，保证一年最多一次；旧档缺失默认 0。 */
  usurpYear: number;
  /** 第 19 卷规划落地状态（邸报立信 / 秘会 / 廷辩 / 礼仪民生 / 称帝三幕等）。 */
  plan: CourtPlanState;
  /**
   * 抄家打点（IAA）：看广告预先打点关系后置 true，下一次抄家结算时损失 −20% 并消费掉。
   * 全局限一次；旧档缺失默认 false。
   */
  confiscationBribeReady?: boolean;
  /** 抄家打点是否已用过（全局 1 次，旧档缺失默认 false）。 */
  confiscationBribeUsed?: boolean;
  /**
   * 抄家生效年份：抄家是一次性重创（接 CE5 身败名裂），
   * 记下年份后扣款永不二次执行；旧档缺失为 null。
   */
  confiscatedYear?: number | null;
}

export interface HouseholdProfile {
  memberId: number;
  householdRole: HouseholdRole;
  affection: number;
  trust: number;
  grievance: number;
  allianceIds: number[];
  lastHouseholdEventYear?: number;
  /** 月例档位（P0 后宅）：俭 8 / 中 16 / 丰 32 银/年，默认 '中'。 */
  allowance?: '俭' | '中' | '丰';
  /** 名分（P2 支线 C/D 用）：正室 65 / 妾室 35 / 子女 30 基准，事件可增减；旧档缺失按身份兜底。 */
  prestige?: number;
}

/** 月例档位常量：年费、教养成长、压力/怨气/好感年变化。 */
export const ALLOWANCE_LEVELS: Record<'俭' | '中' | '丰', { cost: number; growth: number; pressure: number; grievance: number; affection: number }> = {
  俭: { cost: 8, growth: 2, pressure: -1, grievance: 2, affection: -2 },
  中: { cost: 16, growth: 4, pressure: 0, grievance: 0, affection: 0 },
  丰: { cost: 32, growth: 6, pressure: 2, grievance: -3, affection: 4 },
};

/** 家学四道（P1-家学）：家族性格的长期烙印，0-300 点，每 60 点一级，5 级满。 */
export type StyleKey = '诗礼' | '商贾' | '武勋' | '医道';
export const STYLE_KEYS: StyleKey[] = ['诗礼', '商贾', '武勋', '医道'];
export const STYLE_POINT_CAP = 300;
export const STYLE_LEVEL_STEP = 60;

/** 某道家学当前等级（0-5）：点数 ÷ 60 向下取整。 */
export function styleLevelOf(state: FamilyState, key: StyleKey): number {
  const points = state.household?.stylePoints?.[key] ?? 0;
  return Math.max(0, Math.min(5, Math.floor(points / STYLE_LEVEL_STEP)));
}

/** 某道家学当前点数（0-300）。 */
export function stylePointsOf(state: FamilyState, key: StyleKey): number {
  return state.household?.stylePoints?.[key] ?? 0;
}

/** 追加家学点数并封顶 300；返回实际加点数。 */
export function addStylePoints(state: FamilyState, key: StyleKey, amount: number): number {
  if (!state.household) return 0;
  const before = stylePointsOf(state, key);
  const next = Math.max(0, Math.min(STYLE_POINT_CAP, before + Math.max(0, Math.floor(amount))));
  state.household.stylePoints[key] = next;
  return next - before;
}

/**
 * 家学四道的「当前已生效效果」提示（给后宅报告页用）。
 * 只写代码里真实存在的判定，不写策划案里未落地的条目；文案分成
 * 「当前已生效」+「下一档能解锁什么」，避免玩家看到四条进度条却不知道收益。
 */
export function styleEffectSummary(state: FamilyState, key: StyleKey): string {
  const level = styleLevelOf(state, key);
  // 商贾分号上限的实情：min(3 + 船帮改造加成, 商贾等级)，所以 3 级以后要写 3 家而不是等级数。
  const branchCap = level <= 0 ? 0 : Math.min(3, level);
  switch (key) {
    case '诗礼':
      if (level <= 0) return '尚未生效：族学开课、抄书考课可点起诗礼，2 级起科举总分 +2。';
      if (level === 1) return '已积累 1 级：再满 60 点（2 级）科举总分 +2、子嗣文才 +2。';
      if (level < 4) return '当前：科举总分 +2、子嗣文才 +2。5 级：科举 +4、备考可多一阶段。';
      if (level < 5) return '当前：科举总分 +2、子嗣文才 +2。书香结局已满足诗礼门槛（族学满级 + 三人文试中榜）；5 级再升到科举 +4、备考多一阶段。';
      return '满级：科举总分 +4、备考上限 4 阶段、子嗣文才 +2（书香结局要求诗礼 ≥4 级）。';
    case '商贾':
      if (level <= 0) return '尚未生效：经商、核账可点起商贾，1 级起才能给母店开分号。';
      if (level === 1) return `当前：分号上限 ${branchCap} 家、府中有妾室时可触发私房钱家事。2 级：产业年入 +2%，随商队远行（或自有渡口）。`;
      if (level < 3) return `当前：产业年入 +2%、分号上限 ${branchCap} 家、可随商队远行。3 级：投资持仓 3→4 笔。`;
      if (level < 5) return `当前：产业年入 +2%、分号 ${branchCap} 家、投资持仓 4 笔。5 级：持仓 5 笔、变卖返还 +10%、投资成功率 +6%。`;
      return '满级：产业年入 +2%、分号 3 家（船帮改造再 +1）、投资持仓 5 笔、变卖返还 +10%、投资成功率 +6%。';
    case '武勋':
      if (level <= 0) return '尚未生效：演武、比武、武馆可点起武勋，2 级起子嗣体魄 +2。';
      if (level === 1) return '已积累 1 级：再满 60 点（2 级）子嗣体魄 +2，论剑夺魁的珍宝门槛 −2。';
      if (level < 5) return '当前：子嗣体魄 +2、论剑夺魁的珍宝门槛 −2。5 级：比武冠军必得珍宝。';
      return '满级：子嗣体魄 +2、论剑夺魁的珍宝门槛 −2、比武冠军必得珍宝。';
    case '医道':
      if (level <= 0) return '尚未生效：药坊、学医可点起医道，2 级起族人更少生病、寿命 +0.2 年。';
      if (level === 1) return '已积累 1 级：再满 60 点（2 级）族人更少生病、寿命 +0.2 年。';
      if (level < 5) return '当前：生病更少、寿命 +0.2 年。5 级：学医药材 +2/年、重病可耗药材二次判定。';
      return '满级：生病更少、寿命 +0.2 年、学医药材 +2/年、重病可耗药材二次判定。';
    default:
      return '';
  }
}

/** 待兑现账本（钩子1 延迟结算）：关键决策不即时结算，到 revealYear 揭晓。 */
export interface PendingPromise {
  year: number;          // 立账年份
  kind: '月例' | '择师' | '站队' | '私房';
  targetId: number;      // 人物 id
  payload: string;       // 决策摘要（编年史文案源）
  revealYear: number;    // 揭晓年份（R6 广告可提前 1 年）
  settled: boolean;
}

export interface HouseholdConsequence {
  id: string;
  dueYear: number;
  text: string;
  silver?: number;
  harmony?: number;
  householdPressure?: number;
  memberId?: number;
  memberMorality?: number;
  memberCulture?: number;
  /** 放养奇才回归：闯荡归来见闻增长。 */
  memberInsight?: number;
  /** 放养奇才回归：带回的名声与助力。 */
  influence?: number;
}

/** 分出去的旁支（P2-分家）：供奉率、关系与成员快照；旧档缺失默认 []。 */
export interface BranchFamily {
  id: number;
  name: string;
  foundedYear: number;
  splitType: 'eldest' | 'equal' | 'branch';
  /** 旁支每年向主家供奉产业年入的百分比（2/1/3）。 */
  tributeRate: number;
  /** 旁支与主家的亲疏（0-100），影响供奉与召回。 */
  relation: number;
  /** 旁支之长（分出去的长子/独子）。 */
  headMemberId: number;
  /** branch 方案中被带走产业的旁支生母。 */
  motherMemberId?: number;
  /** 被带走的产业 key（branch 方案）。 */
  takenIndustryKey?: string;
  /** 成员快照（分家时在世成员）。 */
  members: Array<{ memberId: number; name: string; gender: '男' | '女'; age: number }>;
  /** 最近一次召回流年份（每 10 年 1 次）。 */
  lastRecallYear?: number | null;
  /**
   * 已经召回过主家的子弟 id。
   * 旧档没有该字段（按空数组兜底），用于阻止「同一个子弟每十年被反复召回刷属性」。
   */
  recalledMemberIds?: number[];
}

export interface HouseholdState {
  unlocked: boolean;
  harmony: number;
  householdPressure: number;
  /**
   * 压力基线：上次年度结算时按人口/银钱算出的基础压力。
   * 用来算出「上一年事件留下的偏移」，使其按半衰带入下一年，而不是被公式整年抹平。旧档缺失默认 undefined。
   */
  pressureBase?: number;
  managementAuthority: number;
  annualActions: number;
  maxAnnualActions: number;
  lastResolvedYear: number | null;
  activeEventIds: string[];
  resolvedEventIds: string[];
  profiles: Record<string, HouseholdProfile>;
  pendingConsequences: HouseholdConsequence[];
  /** 待兑现账本（钩子1）：月例/择师/站队/私房的延迟结算；旧档缺失默认 []。 */
  pendingPromises: PendingPromise[];
  /** 月例连续欠发年数（≥2 触发 H21 内库亏空）；旧档缺失默认 0。 */
  unpaidAllowanceYears: number;
  /** 西席在聘截止年份：聘期内 6-14 岁孩子每年教养 +4；旧档缺失默认 0（未在聘）。 */
  tutorUntilYear: number;
  /** 家学四道点数（P1-家学）：诗礼/商贾/武勋/医道，0-300，每 60 点一级，5 级满。旧档缺失默认四道 0。 */
  stylePoints: Record<StyleKey, number>;
  /** 独宠追踪（P1-宅斗连锁）：被连续独宠的妾室 id（宠爱差 ≥20 且连年独宠同一人）。 */
  petFavoredMemberId?: number;
  /** 独宠连续年数；中断归零。满 5 年 → 该妾之子分家多分 10%（P2 分家结算引用）。 */
  petFavoredYears: number;
  /** 分家多分 10% 的成员 id（独宠 5 年/支线 B 夺权终局同款合并，P2 结算引用）。 */
  splitBonusMemberId?: number;
  /** 分家阶段（P2-分家）：none → ready（可立约）→ settled。旧档缺失默认 'none'。 */
  splitStage: 'none' | 'ready' | 'settled';
  /**
   * 支线 C「承宗」记下的分家意向（member id）。
   * 触发条件未满足时不硬推 splitStage，只记账，由统一触发判定放行后再开立。
   */
  pendingSplitIntentMemberId?: number;
  /** 已分出去的旁支（P2-分家）。旧档缺失默认 []。 */
  branchFamilies: BranchFamily[];
  /**
   * 族老主持分家（IAA）：看广告请族老出面后置 true，下一次立约各房带走比例 −5%，
   * 结算成功即消费掉。本代限一次，旧档缺失默认 false。
   */
  splitElderReady?: boolean;
  /** 补发月例（IAA）最近使用年份：每年 1 次，旧档缺失默认 0。 */
  allowanceReliefYear?: number;
  /** 人物支线幕数（P3-支线 A-D）：memberId → 0-5，0=未开线。旧档缺失默认 {}。 */
  storyStep: Record<string, number>;
  /** 支线上次推进年份（幕间防速通）。旧档缺失默认 {}。 */
  storyAdvanceYear: Record<string, number>;
  /** 支线终局已定（P3 幕5 双分支）：'交印'|'共治'|'安分'|'夺权'|'承宗'|'外放'|'联姻'|'自立'。旧档缺失默认 {}。 */
  storyEnding: Record<string, string>;
  lastReport: string;
}

export interface CricketRecord {
  id: string;
  name: string;
  origin: string;
  quality: number;
  temperament: number;
  purchasePrice: number;
  age: number;
  wins: number;
  losses: number;
}

export interface CricketState {
  owned: CricketRecord[];
  nextId: number;
  marketYear: number;
  matchesThisYear: number;
  lastReport: string;
}

export interface FamilyConsequence {
  id: string;
  dueYear: number;
  text: string;
  silver?: number;
  jade?: number;
  medicine?: number;
  influence?: number;
  targetId?: number;
  targetAll?: boolean;
  talent?: number;
  culture?: number;
  martial?: number;
  insight?: number;
  morality?: number;
  vitality?: number;
}

/**
 * 红颜剧情专属立绘白名单。
 *
 * 这些资源只服务于对应的红颜剧情和入府后的妾室成员，不进入普通婚配、
 * 外姓随机人物或其他随机头像池。新增专属资源时必须同时补充这里的键。
 */
export const RED_ROMANCE_PORTRAIT_SLOTS = [
  'portrait-concubine-merchant',
  'portrait-concubine-tea',
  'portrait-concubine-washer',
  'portrait-concubine-herb',
  'portrait-concubine-mourning',
  'portrait-concubine-tavern',
  'portrait-concubine-ransom',
  'portrait-concubine-opera',
  'portrait-concubine-boatman',
  'portrait-concubine-lotus',
  'portrait-concubine-flood',
  'portrait-concubine-swordswoman',
  'portrait-concubine-escort',
  'portrait-concubine-healer',
  'portrait-concubine-daoist',
  'portrait-concubine-noble-lady',
] as const;

export type RedRomancePortraitSlot = typeof RED_ROMANCE_PORTRAIT_SLOTS[number];

export function isRedRomancePortraitSlot(value: unknown): value is RedRomancePortraitSlot {
  return typeof value === 'string'
    && (RED_ROMANCE_PORTRAIT_SLOTS as readonly string[]).includes(value);
}

/** 大地图上的短期剧情标记：只活到本年岁末，避免地图变成固定按钮墙。 */
export interface MapEncounterMarker {
  id: string;
  eventId: string;
  region: MapRegionId;
  nx: number;
  ny: number;
  tone: MapEncounterTone;
  expiresYear: number;
}

export const ANOMALY_DEFS: Record<AnomalyKey, { detail: string; stat: keyof Pick<FamilyMember, 'talent' | 'vitality' | 'culture' | 'martial' | 'insight'>; rate: number }> = {
  过目不忘: { detail: '文才成长提高 20%', stat: 'culture', rate: 0.2 },
  足智多谋: { detail: '见识成长提高 20%', stat: 'insight', rate: 0.2 },
  声如洪钟: { detail: '武艺成长提高 15%', stat: 'martial', rate: 0.15 },
  天生丽质: { detail: '谋略成长提高 8%；族中有人带此相时，外姓婚配候选全属性 +8', stat: 'insight', rate: 0.08 },
  臂似大鹏: { detail: '体魄成长提高 20%', stat: 'vitality', rate: 0.2 },
  体弱多病: { detail: '体魄成长降低 15%', stat: 'vitality', rate: -0.15 },
  骨相清奇: { detail: '天资成长提高 15%', stat: 'talent', rate: 0.15 },
  心性坚忍: { detail: '疾病与意外损耗降低 15%', stat: 'vitality', rate: 0.1 },
  天生神力: { detail: '武艺成长提高 25%', stat: 'martial', rate: 0.25 },
  慧根深种: { detail: '天资成长提高 20%', stat: 'talent', rate: 0.2 },
  清平之骨: { detail: '体魄成长提高 10%', stat: 'vitality', rate: 0.1 },
  福星高照: { detail: '见识成长提高 6%；族中有人带此相时，家事正向收益 +10%', stat: 'insight', rate: 0.06 },
  寒门贵相: { detail: '文才成长提高 10%；本人参加科举时评分 +8', stat: 'culture', rate: 0.1 },
  沉着冷静: { detail: '备考成长提高 15%', stat: 'insight', rate: 0.15 },
  妙手回春: { detail: '学医分工药材产出提高 50%；体魄成长提高 12%', stat: 'vitality', rate: 0.12 },
  商贾奇才: { detail: '经商分工银钱产出提高 15%；见识成长提高 15%', stat: 'insight', rate: 0.15 },
  农桑熟手: { detail: '务农分工银钱产出提高 15%；体魄成长提高 15%', stat: 'vitality', rate: 0.15 },
  鸿运当头: { detail: '谋略成长提高 10%；远行带回传家宝的周期由 7 年缩短为 5 年', stat: 'insight', rate: 0.1 },
  早慧: { detail: '1–3 岁每年文才 +1；文才成长提高 8%', stat: 'culture', rate: 0.08 },
  百折不挠: { detail: '体魄成长提高 12%；体魄低于 55 时，衰弱致死风险减半', stat: 'vitality', rate: 0.12 },
};

/** 族中是否有在世族人带着指定异相：用于婚配、家事收益等家族级加成。 */
export function familyHasAnomaly(state: FamilyState, key: AnomalyKey): boolean {
  return livingMembers(state).some((member) => member.anomaly === key);
}

// ===== 出身与家训的实际结算效果 =====
// 开局第 4 步选「落脚地」、第 5 步立「家训」，此前只用于文案展示。
// 这里把它们接进岁末结算，并保证旧档（字段为空）不会拿到任何加成或惩罚。

/** 出身 → 该出身的说明文案；short 用于族谱右上角的单行窄位，effect 用于详情弹层。 */
export function houseOriginInfo(origin: string | null | undefined): { name: string; effect: string; short: string } | null {
  switch (origin) {
    case '溪州河谷': return { name: '溪州河谷', effect: '水田丰足：家用用度 −5%', short: '家用用度 −5%' };
    case '南城旧坊': return { name: '南城旧坊', effect: '商路熟稔：产业与经商收入 +5%', short: '产业收入 +5%' };
    case '北关山麓': return { name: '北关山麓', effect: '山风淬体：族人意外与重病风险 −10%', short: '意外/重病 −10%' };
    default: return null;
  }
}

/** 家训 → 该家训的说明文案；short 用于族谱摘要卡窄位，effect 用于详情弹层。 */
export function houseRuleInfo(rule: string | null | undefined): { name: string; effect: string; short: string } | null {
  switch (rule) {
    case '厚生 · 慎行': return { name: '厚生', effect: '先顾温饱：家用用度 −4%', short: '家用用度 −4%' };
    case '砺学 · 明志': return { name: '砺学', effect: '读书明理：6–14 岁孩子每年教养 +1', short: '6–14 岁教养 +1/年' };
    case '守义 · 守信': return { name: '守义', effect: '以信立家：各类摊派 −15%', short: '各类摊派 −15%' };
    default: return null;
  }
}

/** 出身 + 家训带来的用度减免（合计上限 15%，避免叠成免费用度）。 */
export function houseUpkeepRelief(state: FamilyState): number {
  let relief = 0;
  if (state.houseOrigin === '溪州河谷') relief += 0.05;
  if (state.houseRule === '厚生 · 慎行') relief += 0.04;
  return Math.min(0.15, relief);
}

/** 出身 + 家训带来的摊派减免；守义专治大户摊派与产业规模摊派。 */
export function houseLevyRelief(state: FamilyState): number {
  return state.houseRule === '守义 · 守信' ? 0.15 : 0;
}

/** 出身带来的产业收入加成（南城旧坊 +5%），由产业收入拆解统一乘算。 */
export function houseOriginIncomeMultiplier(state: FamilyState): number {
  return state.houseOrigin === '南城旧坊' ? 1.05 : 1;
}

/** 出身带来的意外 / 重病风险系数（北关山麓 ×0.9）。 */
export function houseRiskMultiplier(state: FamilyState): number {
  return state.houseOrigin === '北关山麓' ? 0.9 : 1;
}

/** 家训带来的幼年教养加成（砺学 +1/年），接在 settleUpbringing 的统一公式上。 */
export function houseUpbringingBonus(state: FamilyState): number {
  return state.houseRule === '砺学 · 明志' ? 1 : 0;
}
// —— 教养 · 异相契合（P0-子女，见 15 号 §2.4）——

/** 异相所属的轨道：文 / 武 / 商 / 医 / 万金油 / 负面 / 福。 */
export type AnomalyTrack = '文' | '武' | '商' | '医' | '万金油' | '负面' | '福';

/** 20 种异相 → 轨道映射（按 15 号 §2.4 契合表；农桑熟手归产业向的「商」）。 */
export const ANOMALY_TRACK_FIT: Record<AnomalyKey, AnomalyTrack> = {
  过目不忘: '文',
  寒门贵相: '文',
  早慧: '文',
  沉着冷静: '文',
  天生神力: '武',
  声如洪钟: '武',
  臂似大鹏: '武',
  心性坚忍: '武',
  商贾奇才: '商',
  足智多谋: '商',
  鸿运当头: '商',
  农桑熟手: '商',
  妙手回春: '医',
  清平之骨: '医',
  百折不挠: '医',
  骨相清奇: '万金油',
  慧根深种: '万金油',
  体弱多病: '负面',
  天生丽质: '福',
  福星高照: '福',
};

/** 分工 → 四道：修文为文，习武为武，学医为医，其余产出向归商。 */
export function divisionTrackOf(division: Division): '文' | '武' | '商' | '医' | null {
  switch (division) {
    case '修文': return '文';
    case '习武': return '武';
    case '学医': return '医';
    case '经商': case '酿造': case '远行': case '务农': return '商';
    default: return null;
  }
}

/**
 * 教养成长率修正：异相轨道契合当前分工 → ×1.2；不契合 → ×0.8；
 * 万金油 ×1.1；体弱 ×0.75；福相不参与 ×1；无异相为基准 1。
 */
export function upbringingFitMult(state: FamilyState, member: FamilyMember): number {
  if (!member.anomaly) return 1;
  const track = ANOMALY_TRACK_FIT[member.anomaly];
  if (track === '万金油') return 1.1;
  if (track === '负面') return 0.75;
  if (track === '福') return 1;
  const divisionTrack = divisionTrackOf(member.division);
  return divisionTrack === track ? 1.2 : 0.8;
}

/** 分工对应的主属性：成年转化把教养落到这条属性上。 */
export function divisionTrackStat(division: Division): keyof Pick<FamilyMember, 'talent' | 'vitality' | 'culture' | 'martial' | 'insight'> {
  switch (division) {
    case '修文': return 'culture';
    case '习武': return 'martial';
    case '学医': case '务农': return 'vitality';
    case '经商': case '酿造': case '远行': return 'insight';
    default: return 'talent';
  }
}

/**
 * 出生指引文案：出生报喜（「襁褓之中已显出…之相」）之后追加一句「宜…」。
 * 只说方向不说死，数值只看契合表；无异相不追加。
 */
export function upbringingGuideText(state: FamilyState, member: FamilyMember): string {
  if (!member.anomaly) return '';
  switch (ANOMALY_TRACK_FIT[member.anomaly]) {
    case '文': return '此子眉目清朗，宜读书，可期文试。';
    case '武': return '此子筋骨强健，宜习武，他日或为族中虎将。';
    case '商': return '此子心思活络，宜经商，是个算账的料。';
    case '医': return '此子性静心细，宜学医，可济族中老幼。';
    case '万金油': return '此子天资聪颖，四途皆可一试。';
    case '负面': return '此子先天体弱，宜好生调养，莫强求课业。';
    case '福': return '此子生得福相，日后再看缘分。';
  }
}

/** 成年兑现档位：教养成长率 ×1.2（契合）+4 / ×1.1 或 ×1（万金油·福·无相）+3 / ≤×0.8（不契合·体弱）+2。 */
export function upbringingPayoffBonus(state: FamilyState, member: FamilyMember): number {
  const mult = upbringingFitMult(state, member);
  if (mult >= 1.2) return 4;
  if (mult <= 0.8) return 2;
  return 3;
}

// 属性品质：用颜色直观表达数值高低，凡→良→上→极→绝→神 六档
export interface QualityTier { min: number; name: string; color: number }
export const QUALITY_TIERS: QualityTier[] = [
  { min: 0, name: '凡品', color: 0xd7ddd6 },
  { min: 40, name: '良品', color: 0x7cc58d },
  { min: 60, name: '上品', color: 0x69a7d8 },
  { min: 80, name: '极品', color: 0xa87fd8 },
  { min: 95, name: '绝品', color: 0xd95757 },
  { min: 110, name: '神品', color: 0xf2cf6b },
];
export function qualityOf(value: number): QualityTier {
  let tier = QUALITY_TIERS[0];
  for (const item of QUALITY_TIERS) if (value >= item.min) tier = item;
  return tier;
}
export function qualityColor(value: number): number {
  return qualityOf(value).color;
}

// 异相归类到六枚徽章：1 文 / 2 武 / 3 智 / 4 福 / 5 体 / 6 技
export function anomalyBadgeIndex(key: AnomalyKey | null | undefined): number {
  const groups: Record<number, AnomalyKey[]> = {
    1: ['过目不忘', '早慧'],
    2: ['声如洪钟', '臂似大鹏', '天生神力'],
    3: ['足智多谋', '沉着冷静'],
    5: ['体弱多病', '心性坚忍', '百折不挠'],
    6: ['妙手回春', '商贾奇才', '农桑熟手'],
  };
  if (key) {
    for (const k of Object.keys(groups)) {
      if (groups[Number(k)].includes(key)) return Number(k);
    }
  }
  return 4; // 其余福相 / 无异相，归福
}

/** 开局与换姓共用的常用姓氏池，保持单字姓以适配现有姓名与族谱排版。 */
export const SURNAME_POOL = [
  '沈', '李', '王', '张', '刘', '陈', '杨', '赵', '黄', '周', '吴', '林',
  '徐', '孙', '裴', '胡', '朱', '高', '何', '郭', '马', '罗', '梁', '宋',
  '郑', '谢', '韩', '唐', '冯', '于', '董', '萧', '程', '曹', '袁', '邓',
  '许', '傅', '曾', '彭', '吕', '苏', '卢', '蒋', '蔡', '贾', '丁', '魏',
] as const;
  const GIVEN_NAMES_MALE = [
    '怀瑾', '伯渊', '述祖', '敬之', '慎独', '修远', '景行', '维桢', '明远', '承业',
    '克让', '思齐', '彦博', '世昌', '守拙', '安仁', '秉德', '云舟', '鹤年', '松涛',
    '之渊', '云逸', '书言', '墨林', '玉珩', '景明', '景曜', '子安', '子衡', '子谦',
    '君泽', '君衡', '君实', '元恺', '允中', '伯言', '仲谋', '仲达', '守成', '守正',
    '怀远', '怀川', '昭文', '昭武', '明德', '明礼', '修齐', '端方', '观澜', '既白',
    '砚舟', '砚之', '长卿', '长风', '清和', '清晏', '远之', '逸之', '安澜', '承安',
    '承礼', '承志', '思远', '思衡', '允恭', '德昭',
  ];
  const GIVEN_NAMES_FEMALE = [
    '婉清', '静姝', '宜修', '令仪', '徽音', '德音', '思柔', '静好', '佩玖', '舜英',
    '依依', '霏霏', '楚楚', '袅袅', '芸香', '兰泽', '若英', '蓁蓁', '采蘩', '文茵',
    '语燕', '灵素', '清砚', '疏桐', '月婵', '昭宁', '昭华', '昭仪', '云裳', '云锦',
    '云容', '云舒', '知微', '知意', '书瑶', '书宁', '书仪', '清妍', '清嘉', '清漪',
    '清晗', '明珠', '明棠', '映雪', '映秋', '采薇', '采芹', '采蓝', '令月', '令婉',
    '容华', '之瑶', '之晴', '依华', '依宁', '以宁', '以棠', '见月', '听兰', '听雪',
    '望舒', '含章', '含烟', '若棠', '若华', '语嫣', '语宁', '书晚',
  ];

  const CHINESE_NAME_NUMBERS = [
    '', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十',
    '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
  ];

  /**
   * 取名时不能只靠随机重掷：家族人口变多后，有限名字池迟早会撞名。
   * 这里给重复名字追加可读的族谱序号，保证新档和旧档迁移都不会留下同名族人。
   */
  function uniqueNameWithSuffix(base: string, existing: Set<string>): string {
    const normalized = base.trim() || '无名';
    if (!existing.has(normalized)) return normalized;
    let suffix = 2;
    let candidate = `${normalized}${CHINESE_NAME_NUMBERS[suffix] ?? suffix}`;
    while (existing.has(candidate)) {
      suffix += 1;
      candidate = `${normalized}${CHINESE_NAME_NUMBERS[suffix] ?? suffix}`;
    }
    return candidate;
  }


export function randomGivenName(gender: MemberGender): string {
  const pool = gender === '男' ? GIVEN_NAMES_MALE : GIVEN_NAMES_FEMALE;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function randomSurname(): string {
  return SURNAME_POOL[Math.floor(Math.random() * SURNAME_POOL.length)];
}

export function randomFullName(gender: MemberGender): string {
  return randomSurname() + randomGivenName(gender);
}

/** Generate a name that doesn't already exist among current members */
export function uniqueRandomName(state: FamilyState, gender: MemberGender): string {
  const existing = new Set(state.members.map(m => m.name));
  for (let i = 0; i < 20; i++) {
    const name = randomFullName(gender);
    if (!existing.has(name)) return name;
  }
  // 随机 20 次仍撞名时，遍历完整姓氏 × 名字组合，避免人口较多后退回重复姓名。
  const pool = gender === '男' ? GIVEN_NAMES_MALE : GIVEN_NAMES_FEMALE;
  const unused = SURNAME_POOL
    .flatMap((surname) => pool.map((given) => `${surname}${given}`))
    .filter((name) => !existing.has(name));
  if (unused.length) return unused[Math.floor(Math.random() * unused.length)];
  return uniqueNameWithSuffix(randomFullName(gender), existing);
}

/** 本家添丁取名：固定用家族姓氏，只按名字查重（外姓随机会把孩子取成别家姓）。 */
export function uniqueFamilyName(state: FamilyState, gender: MemberGender): string {
  const existing = new Set(state.members.map((m) => m.name));
  const pool = gender === '男' ? GIVEN_NAMES_MALE : GIVEN_NAMES_FEMALE;
  const unused = pool.filter((given) => !existing.has(`${state.surname}${given}`));
  if (unused.length) return `${state.surname}${unused[Math.floor(Math.random() * unused.length)]}`;
  for (let i = 0; i < 20; i++) {
    const name = `${state.surname}${randomGivenName(gender)}`;
    if (!existing.has(name)) return name;
  }
  return uniqueNameWithSuffix(`${state.surname}${randomGivenName(gender)}`, existing);
}

export interface FamilyMember {
  id: number;
  name: string;
  gender: MemberGender;
  role: MemberRole;
  generation: number;
  age: number;
  talent: number;
  vitality: number;
  culture: number;
  martial: number;
  insight: number;
  morality: number;
  alive: boolean;
  spouseId: number | null;
  childrenIds: number[];
  parentsIds?: number[];
  /** 正室 / 妾室只描述家内身份，role 仍保留族谱排行或家主等称呼。 */
  householdRole?: '正室' | '妾室';
  division: Division;
  examUsed: boolean;
  examType: ExamType | null;
  /** 落榜次数；科举允许重整旗鼓再考，因此不写入 examUsed。 */
  examFailures?: number;
  /** 最近一次参加正式科举的年份，用于界面提示。 */
  examLastYear?: number | null;
  examPreparation?: number;
  examPreparationType?: ExamType | null;
  examPreparationYear?: number | null;
  officialRank: string | null;
  officialInfluence: number;
  /** 皇城 2.0：品级与实际职位分离，旧存档缺失时按人物属性自动补齐。 */
  courtDepartment?: CourtDepartmentId | null;
  courtPost?: CourtPostId | null;
  courtCareer?: CourtCareer | null;
  courtMerit?: number;
  courtTenure?: number;
  courtFactionTie?: CourtFactionId | null;
  courtLoyalty?: number;
  courtObligations?: CourtObligation[];
  courtRedLine?: string | null;
  courtWillingness?: number;
  retired: boolean;
  inPalace: boolean;
  palaceRank: string | null;
  portraitVariant?: number;
  /** 红颜剧情入府后的固定专属立绘资源键，不参与随机立绘。 */
  exclusivePortraitSlot?: RedRomancePortraitSlot;
  /** 绑定的红颜剧情事件 ID，仅用于追溯固定关系。 */
  romanceEventId?: string;
  maxAge: number;
  deathYear: number | null;
  grabWeekDone?: boolean;
  grabWeekItem?: string;
  examBlessing?: number;
  sickUntilYear?: number | null;
  sickSeverity?: number;
  /** 婚事被服丧、重病或家中纠纷暂缓到哪一年；到期前不能说媒或自动成婚。 */
  marriageBlockedUntilYear?: number | null;
  marriageBlockReason?: string | null;
  anomaly?: AnomalyKey | null;
  /** 教养值 0-100：6-14 岁按年增长（开蒙/月例/西席/考课 ×异相契合修正），成年时按档转化。 */
  upbringing?: number;
  origin?: '本族' | '外姓' | '收养';
  /** 家道中落后外出谋生 / 投奔外亲，仍留在族谱但不再算作在家族人。 */
  departed?: boolean;
  departYear?: number | null;
  /** 离族原因：遗弃（族中送走）或谋生（自行外出）。 */
  departReason?: '遗弃' | '谋生' | '出走' | '分家';
  /** 出生后尚未赐名：出生只报喜，赐名后才算正式入谱。 */
  unnamed?: boolean;
  /** 最近一次生育的年份，用于产妇恢复期。 */
  lastBirthYear?: number | null;
  /** 已生育次数，用于按身体情况限制总量。 */
  birthCount?: number;
}

export interface IndustryState {
  key: IndustryKey;
  name: string;
  detail: string;
  level: number;
  maxLevel: number;
  annualIncome: number;
  upgradeCost: number;
  unlockInfluence: number;
}

export interface IndustryDamageEffect {
  /** 指定受损产业；random 会从当前有等级的产业中稳定选取一项。 */
  key?: IndustryKey | 'random';
  /** 非破产事故降掉的等级数，至少按 1 级处理。 */
  levels?: number;
  /** 事故严重时直接停业，但保留最后 1 级根基（不至于永远翻不了身）。 */
  bankrupt?: boolean;
  reason?: string;
}

// ===== 产业与投资拓展（第 21 卷）存档结构 =====

/** 祖产改造记录：一家产业同时只有一个改造方向，改向要付全价。 */
export interface IndustryBuildRecord {
  branch: string;
  builtYear: number;
  changedYear?: number;
}

/** 分号连锁：count 为已开分号数，years 记录每家分号的开业年（用于事故与叙述）。 */
export interface IndustryBranchState {
  count: number;
  years?: number[];
}

/** 存茶窖位。 */
export interface TeaCaskRecord {
  year: number;
  slot: number;
  value: number;
}

/** 族藏瓷器：goodName 只用于叙述，value 为到期兑现基数。 */
export interface KilnStoreRecord {
  year: number;
  value: number;
  dueYear: number;
}

/** 戏班角儿。 */
export interface TroupeActorRecord {
  name: string;
  grade: '上' | '中' | '下';
  hiredYear: number;
}

/** 马场马匹。 */
export interface HorseRecord {
  name: string;
  grade: '良' | '常' | '劣';
  boughtYear: number;
  dispose?: '留用' | '出售';
  /** 广告位 `stable-vet` 用过一次：该马延寿一年，单马只认一次。 */
  vetUsed?: boolean;
}

/**
 * 杂业年度经营状态：由 `prepareIndustryYear()` 每年刷新一次，
 * 再由 `industryIncomeBreakdown()` 与 `settleIndustryCash()` 读取。
 * 全部 optional，旧存档缺字段时按默认值处理。
 */
export interface IndustryExtraState {
  /** 经营方针（茶山明前/雨前/粗茶 等），非法值回落到默认方针。 */
  policy?: string;
  /** 瓷窑保底计数。 */
  pity?: number;
  /** 瓷窑本年结果。 */
  kilnTier?: string;
  kilnMultiplier?: number;
  kilnInfluence?: number;
  kilnTreasure?: boolean;
  kilnStore?: KilnStoreRecord[];
  /** 石矿本年矿脉。 */
  lastVeinYear?: number;
  veinPity?: number;
  veinMultiplier?: number;
  veinUntilYear?: number;
  /** 茶山。 */
  teaStore?: boolean;
  teaCasks?: TeaCaskRecord[];
  /** 戏班。 */
  troupe?: TroupeActorRecord[];
  showReaction?: number;
  lastCastYear?: number;
  castYear?: number;
  /** 候选池，格式 `index|名字|资质`。 */
  castCandidates?: string[];
  lastTourYear?: number;
  tourStreak?: number;
  /** 书坊查封。 */
  closedUntilYear?: number;
  /** 马场。 */
  horses?: HorseRecord[];
  /** 渡口。 */
  ferryWreck?: boolean;
  /** 义渡累计人次（「义渡」方针专用，成就目标 g-yi-du 读取，不参与任何银钱结算）。 */
  ferryCharity?: number;
  lastPawnYear?: number;
  /** 当铺：3 级请下的「老朝奉」（赝品率 −6%、每年 +2 势力）。旧档缺失默认 false。 */
  managerHired?: boolean;
  /** 戏班：本年选定的外演路线（court 献艺京城 / hall 入府唱堂会 / caravan 随商队远行 / none 不外演）。 */
  tourOption?: string;
  /** 戏班：外演决策年份。票房倍率按「决策年 + 1」那次岁末结算生效，见 tourBoxOfficeOf()。 */
  tourYear?: number;
  /** 戏班：随商队远行的出发年与归来年（归来年岁末一次性结算带回来的银钱）。 */
  caravanYear?: number;
  caravanReturnYear?: number;
  /** 戏班：本年外演所得（单列：不计入产业年入、不进分家供奉基数，见策划案 §4.5.6 Q10）。 */
  lastTourIncome?: number;
  lastTourIncomeYear?: number;
  /** 本年待结算的杂项增减（prepare 阶段写入，现金流阶段归零）。 */
  influenceBonus?: number;
  influencePenalty?: number;
  silverCost?: number;
  silverGain?: number;
  // ---- 广告护栏：全部按「本年有效」记录，跨年自然失效，不写进年入 ----
  /** 茶窖护茶：本年不入霉变。 */
  teaGuardYear?: number;
  /** 戏班名角助演：本年外演收益 ×1.5。 */
  tourBonusYear?: number;
  /** 渡口护船：翻船当年把那 20 银修船费退回来（翻船本身照旧发生）。 */
  ferryRescueYear?: number;
  /** 行情洞察：额外多看两年行情的年份。 */
  marketInsightYear?: number;
}

/** 借款：民间银号「专项抵押」，到期本息一次还清。 */
export interface LoanState {
  principal: number;
  takenYear: number;
  dueYear: number;
  /** 整期总利率：0.3 表示两年期共还本息的 1.3 倍（年息一成五，单利）。 */
  rate: number;
}

/** 年金：投资到期后转成的分期收入。 */
export interface AnnuityState {
  id: string;
  yearly: number;
  remaining: number;
  startYear: number;
}

/** 投资到期但玩家尚未选择「一次取回 / 转年金」的待定款项。 */
export interface PendingInvestmentPayout {
  id: string;
  optionName: string;
  amount: number;
  dueYear: number;
}

/** 家风格：俭省 / 常例 / 体面（第 8 年解锁）。 */
export type EconomyStyle = '俭省' | '常例' | '体面';

export interface EventChoice {
  label: string;
  detail: string;
  silver?: number;
  jade?: number;
  influence?: number;
  culture?: number;
  martial?: number;
  insight?: number;
  morality?: number;
  vitality?: number;
  talent?: number;
  medicine?: number;
  target?: 'head' | 'random' | 'all';
  /** 选择后离族外出谋生的成年族人数。 */
  depart?: number;
  /** 让目标族人的婚事延期；目标不满足时不会偷偷写入状态。 */
  marriageBlockYears?: number;
  marriageBlockReason?: string;
  /** 产业事故或经营失败造成的真实等级损失。 */
  industryDamage?: IndustryDamageEffect;
  /** 可在数年后兑现的后续影响，避免重大家事只在当年结算。 */
  followUp?: {
    years: number;
    text: string;
    silver?: number;
    jade?: number;
    medicine?: number;
    influence?: number;
    target?: 'head' | 'random' | 'all';
    talent?: number;
    culture?: number;
    martial?: number;
    insight?: number;
    morality?: number;
    vitality?: number;
  };
}

export interface FamilyEvent {
  id: string;
  title: string;
  body: string;
  choices: EventChoice[];
  /** 入池条件：返回 false 时本年不抽取该事件。缺省表示始终可抽。 */
  when?: (state: FamilyState) => boolean;
  /** 所属衰落阶段（1 拮据 / 2 危急 / 3 亏空）。家道中落时优先入池。 */
  decline?: 1 | 2 | 3;
  /** 只在存档中出现一次：同一桩事不会年年重演，也堵住反复刷银的漏洞。 */
  once?: boolean;
  /** 紧急事件会优先进入本年待办，但仍受 when 前置条件限制。 */
  urgency?: 'normal' | 'urgent';
  /** 大族事件在满足条件的年份优先出现，避免后期被普通家事完全挤掉。 */
  major?: boolean;
  /** 开局事件包：前六年在有空余事件槽位时优先出现，帮助玩家建立经营与家事预期。 */
  early?: boolean;
}

export type InvestmentStyle = '稳健' | '风投';

export interface InvestmentOption {
  id: string;
  name: string;
  style: InvestmentStyle;
  principal: number;
  termYears: number;
  successRate: number;
  successPayout: number;
  failurePayout: number;
  detail: string;
  riskText: string;
  /** 梭哈型项目：本金按购买当年的可支配银钱动态计算。 */
  allIn?: boolean;
  /** 梭哈型项目需要保留的年度家用安全垫。 */
  reserveYears?: number;
  /** 梭哈型项目成功 / 失败时按实际本金计算回收额。 */
  successMultiplier?: number;
  failureMultiplier?: number;
}

export interface InvestmentHolding {
  id: string;
  optionId: string;
  name: string;
  style: InvestmentStyle;
  principal: number;
  purchasedYear: number;
  dueYear: number;
}

export interface FamilyState {
  year: number;
  silver: number;
  jade: number;
  influence: number;
  tier: string;
  selectedTab: Tab;
  pendingEvent: string | null;
  pendingEvents: string[];
  eventHistory: string[];
  introComplete: boolean;
  dynasty: string | null;
  policy: string | null;
  activePolicies?: string[];
  houseOrigin: string | null;
  houseRule: string | null;
  surname: string;
  generationCharacter: string;
  adultAge: 16 | 18 | 20;
  nextMemberId: number;
  currentHeadId: number | null;
  designatedHeirId: number | null;
  members: FamilyMember[];
  industries: Record<IndustryKey, IndustryState>;
  /** 产业之外的定期投资持仓；旧存档缺失时为空表。 */
  investments?: InvestmentHolding[];
  /** 本年是否已经买过一笔投资，限制反复刷同年高收益。 */
  investmentPurchaseYear?: number;
  investmentSequence?: number;
  /** 产业投资广告：每年最多领取一张投资券，未使用的投资券不会重复叠加。 */
  investmentAdClaims?: number;
  investmentAdClaimYear?: number;
  investmentAdCredit?: number;
  /** 祖产改造方向（7 项祖产各一）。 */
  industryBuilds?: Partial<Record<IndustryKey, IndustryBuildRecord>>;
  /** 分号连锁。 */
  industryBranches?: Partial<Record<IndustryKey, IndustryBranchState>>;
  /** 杂业年度经营状态（茶山/瓷窑/石矿/书坊/渡口/当铺/戏班/马场）。 */
  industryExtras?: Partial<Record<IndustryKey, IndustryExtraState>>;
  /** 家风格：影响用度、摊派与势力，第 8 年起每年可改一次。 */
  economyStyle?: EconomyStyle;
  economyStyleYear?: number;
  /** 上一年各产业实际到账（含倍率链），产业页用来对照预测。 */
  lastIndustryIncome?: Partial<Record<IndustryKey, number>>;
  lastIndustryBranchIncome?: number;
  /** 民间银号借款。 */
  loan?: LoanState;
  /** 到期投资转成的年金。 */
  annuities?: AnnuityState[];
  /** 到期但仍待玩家处理的投资款（不处理就一直挂着，不会丢）。 */
  pendingInvestmentPayouts?: PendingInvestmentPayout[];
  /** 杂业广告位领取年份（键为广告位 id），每年各一次。 */
  industryAdClaims?: Partial<Record<string, number>>;
  treasures: string[];
  medicine: number;
  expeditionYear: number | null;
  /** 大地图拓展包：每年可结转、最多积攒三次的亲自远行动力。 */
  travelActions: number;
  travelActionYear: number;
  /** 本年通过激励视频补充家主行动力的次数，跨年自动归零。 */
  travelActionAdClaims?: number;
  travelActionAdClaimYear?: number;
  /** 全局行动力储备：广告获得，可被皇城、后宅、远行等需要家主裁量的系统消耗。 */
  globalActionPower: number;
  /** 旧版存档兼容字段：历史上记录过全局行动力广告领取次数，但现在不再用于年度限制。 */
  globalActionAdClaims?: number;
  globalActionAdClaimYear?: number;
  mapEncounters: MapEncounterMarker[];
  pendingMapEncounterId: string | null;
  mapEncounterHistory: string[];
  /** 本年派遣出去办事的族人；岁末结算时跳过其当前分工产出。 */
  mapDispatchMemberId: number | null;
  mapDispatchYear: number | null;
  swordTrialYear: number | null;
  activityCooldowns: Partial<Record<FestivalKey, number>>;
  divisionSlots: number;
  achievements: string[];
  /** 家族称号册：家族目标达成后授予，只增不减，随存档落盘。 */
  familyTitles?: FamilyTitleRecord[];
  /**
   * 已发放奖励的家族目标 id 台账（记 goal.id，不带前缀）。
   * 单独开字段而不是塞 achievements，是为了不让底栏「成就 N」被目标奖励虚增。
   */
  familyGoalClaims?: string[];
  lastYearSummary: string;
  lastSavedAt?: number;
  /**
   * 图鉴永久解锁记录（结局 CG CE1–CE7 + 里程碑 CG CE8–CE12）。
   * 随存档一起落盘，因此也随云存档同步：换设备、清缓存不会清零。
   * 旧版本把它单独存在 localStorage，读档时由 normalizeLoadedState 兜底合并。
   */
  cgUnlocked?: string[];
  /** 图鉴解锁年份（键为 CG id，值为解锁时的家族年），仅用于画廊标注，缺失不影响解锁。 */
  cgYears?: Record<string, number>;
  pendingEventTargetId?: number | null;
  tutorialMilestones?: string[];
  /** 开局后的第一年经营引导：0~6 为引导节点，7 表示已结束。 */
  tutorialStep?: number;
  tutorialSkipped?: boolean;
  tutorialCompleted?: boolean;
  unlockedSystems?: SystemId[];
  seenUnlockTutorial?: SystemId[];
  lastAnnualIncome?: number;
  yearsSinceBirth?: number;
  /** 每对夫妻独立累计的生育等待年数，旧存档缺失时自动补为空表。 */
  coupleBirthWaitYears?: Record<string, number>;
  /** 上年度的族人用度与产业维护合计。 */
  lastAnnualExpense?: number;
  /** 上年度净结余 = 全部进项 - 年开支。 */
  lastNetBalance?: number;
  /** 本次版本更新礼物是否已在某个家族档案中领取，旧存档缺失时按未领取处理。 */
  updateGiftClaimed?: boolean;
  /**
   * 已领取过的更新礼物 ID（按版本区分）。
   * 旧存档只有布尔 `updateGiftClaimed`，没有这一项，因此新版礼物仍可领；
   * 领过之后写入当前礼物 ID，保证同一份存档换设备也不会重复发放。
   */
  updateGiftClaimedFor?: string;
  /** 上年度岁末结算的定格明细，供结算页原样展示（数字必须自洽）。 */
  lastSettlement?: SettlementBreakdown;
  /** 连续净结余为负的年数，用于提前预警。 */
  deficitYears?: number;
  /** 连续亏空（银钱见底仍在亏）的年数。 */
  ruinYears?: number;
  /** 兴衰阶段：0 殷实 / 1 拮据 / 2 危急 / 3 亏空。 */
  declineStage?: number;
  /** 历史最高势力，用于失败结算的一生回顾。 */
  peakInfluence?: number;
  /** 已触发的失败结局；非空时该存档不再继续经营。 */
  ending?: EndingId | null;
  endingYear?: number | null;
  /**
   * 待玩家确认的成功结局。与 `ending` 分开存：
   * `ending` 是封档的失败线，成功线只在这里挂一次，玩家点「继续经营」后清空。
   */
  successEnding?: EndingId | null;
  successEndingYear?: number | null;
  /** 已经庆祝过的成功结局，保证同一档每条只弹一次。 */
  successEndingsSeen?: EndingId[];
  /** 领取过赈济的年份，限制救济频率。 */
  reliefYears?: number[];
  /** 已用过的"一次性"家事，避免反复触发。 */
  usedEvents?: string[];
  /**
   * 待办家事已滞留的年数（eventId -> 连续跨年次数）。
   * 跨年时累加，超过 PENDING_EVENT_MAX_YEARS 自动归档，
   * 避免 `when` 恒为真的常驻家事（如「春水漫田」）永久占住待办队列。
   */
  pendingEventAges?: Record<string, number>;
  /** 当前家事实例已领取的广告援手，只能抵扣该事件当年的银钱成本。 */
  eventAdRelief?: {
    eventId: string;
    year: number;
    silver: number;
  };
  /** 普通家事的延迟后续，旧存档缺失时由 normalizeLoadedState 补齐。 */
  familyConsequences?: FamilyConsequence[];
  /** 关系、记忆与次日回响：均为可选字段，保证旧存档仍能按原结构读回。 */
  relationships?: Record<string, RelationshipState>;
  memoryLog?: CharacterMemory[];
  returnHook?: ReturnHook | null;
  /** 上一次生成过哪一条次日回响（`scene:xxx` / `npc:xxx` / `crisis:xxx`），用于轮换，避免天天同一句。 */
  lastEchoKey?: string;
  activePromises?: PlayerPromise[];
  sceneStates?: Partial<Record<DedicatedSceneId, SceneState>>;
  storyArcs?: StoryArcState[];
  playerVow?: string | null;
  /** 日用补贴：本年限领次数与已领次数，跨年自动重置。 */
  adClaims?: number;
  adClaimYear?: number;
  /** 皇城专属地图与朝局经营状态。旧存档缺失时由 normalizeLoadedState 补齐。 */
  court?: CourtState;
  /** 大宅专属地图与后宅家事状态。旧存档缺失时由 normalizeLoadedState 补齐。 */
  household?: HouseholdState;
  /** 京城虫市与斗蛐蛐记录。旧存档缺失时由 normalizeLoadedState 补齐。 */
  cricket?: CricketState;
  /** 命数盐：新档随机生成，让病故/意外的检定在不同档之间不同，避免固定 id 在某年必然死亡。 */
  fateSalt?: number;
}

export const DEFAULT_COURT_FACTION_STANDING: Record<CourtFactionId, number> = {
  清议: 0,
  勋贵: 0,
  财赋: 0,
  宫廷: 0,
  门生: 0,
  地方: 0,
};

const COURT_FACTION_FOCUS: Record<CourtFactionId, string> = {
  宫廷: '皇权稳定与宫中保密',
  清议: '名分、清誉与公开证据',
  勋贵: '军饷、边功与兵权',
  财赋: '税粮、仓储与商路',
  门生: '科举、文脉与仕途网络',
  地方: '政令执行、工程与地方自治',
};

const COURT_FACTION_REPRESENTATIVES: Record<CourtFactionId, string> = {
  宫廷: '内廷掌印',
  清议: '都察院御史',
  勋贵: '兵部老将',
  财赋: '户部尚书',
  门生: '翰林学士',
  地方: '巡抚与边镇',
};

function defaultCourtDepartments(): Record<CourtDepartmentId, CourtDepartmentState> {
  return COURT_DEPARTMENT_IDS.reduce((departments, department) => {
    departments[department] = {
      reputation: 0,
      vacancy: 1,
      factionPressure: 0,
    };
    return departments;
  }, {} as Record<CourtDepartmentId, CourtDepartmentState>);
}

function defaultCourtFactionNodes(): Record<CourtFactionId, CourtFactionNodeState> {
  return COURT_FACTION_IDS.reduce((nodes, faction) => {
    nodes[faction] = {
      strength: faction === '宫廷' ? 70 : 50,
      attitude: DEFAULT_COURT_FACTION_STANDING[faction],
      foothold: 0,
      debt: 0,
      revealed: faction === '宫廷' || faction === '清议' || faction === '勋贵' || faction === '财赋',
      focus: COURT_FACTION_FOCUS[faction],
      representative: COURT_FACTION_REPRESENTATIVES[faction],
    };
    return nodes;
  }, {} as Record<CourtFactionId, CourtFactionNodeState>);
}

function defaultCourtHighOfficeCrisis(): CourtHighOfficeCrisis {
  return {
    stage: 'none',
    yearsAtRisk: 0,
    replacementCandidateId: null,
    investigationDepartment: null,
    reason: '',
  };
}

export function defaultCourtState(): CourtState {
  return {
    unlocked: false,
    year: 1,
    courtCapital: 0,
    imperialTrust: 50,
    courtRisk: 0,
    policyMomentum: 0,
    factionStanding: { ...DEFAULT_COURT_FACTION_STANDING },
    activeCrisisId: null,
    activeEventIds: [],
    resolvedEventIds: [],
    actionUsed: false,
    // 皇城与大宅统一从 2 点起步；后续只通过官职、势力和支持网络逐步解锁。
    courtActionPoints: 2,
    courtActionCap: 2,
    familyCourtInfluence: 0,
    supportCoverage: 0,
    isolationLevel: 0,
    familyVisibility: 0,
    visibilityModifier: 0,
    protegeRiskBonus: 0,
    departments: defaultCourtDepartments(),
    factionNodes: defaultCourtFactionNodes(),
    networkEdges: [],
    clues: [],
    activePlots: [],
    highOfficeCrisis: defaultCourtHighOfficeCrisis(),
    pendingConsequences: [],
    lastReport: '尚未入朝，朝局仍隔在宫门之后。',
    careerStage: '新科',
    achievements: { 钱粮: 0, 刑名: 0, 河工: 0, 教化: 0 },
    imperialSuspicion: 0,
    assembly: null,
    edicts: [],
    purges: [],
    proteges: [],
    evidence: [],
    storyline: 'none',
    storylineStage: 0,
    storylineStallYears: 0,
    lastMemorialYear: -99,
    dutyYears: {},
    ending: null,
    endingYear: null,
    endingMemberId: null,
    endingArchive: [],
    dailyReport: null,
    lobbiedFaction: null,
    lobbiedYear: 0,
    giftYear: 0,
    tradeYearGain: {},
    tradeYear: 0,
    alliances: {},
    promotionBlockedYear: 0,
    stageLockYear: 0,
    systemsYear: 0,
    edictPromptYear: 0,
    factionDriftYear: 0,
    militaryPower: 0,
    usurpYear: 0,
    plan: defaultCourtPlanState(),
    confiscationBribeReady: false,
    confiscationBribeUsed: false,
    confiscatedYear: null,
  };
}

function bounded(value: unknown, fallback: number, min = 0, max = 100): number {
  return Number.isFinite(value as number)
    ? Math.max(min, Math.min(max, Math.floor(value as number)))
    : fallback;
}

export function defaultHouseholdState(): HouseholdState {
  return {
    unlocked: false,
    harmony: 68,
    householdPressure: 0,
    managementAuthority: 40,
    annualActions: 2,
    maxAnnualActions: 3,
    lastResolvedYear: null,
    activeEventIds: [],
    resolvedEventIds: [],
    profiles: {},
    pendingConsequences: [],
    pendingPromises: [],
    unpaidAllowanceYears: 0,
    tutorUntilYear: 0,
    stylePoints: { 诗礼: 0, 商贾: 0, 武勋: 0, 医道: 0 },
    petFavoredYears: 0,
    splitStage: 'none',
    branchFamilies: [],
    splitElderReady: false,
    allowanceReliefYear: 0,
    storyStep: {},
    storyAdvanceYear: {},
    storyEnding: {},
    lastReport: '家宅尚未形成需要专门治理的秩序。',
  };
}

export function defaultCourtPlanState(): CourtPlanState {
  return {
    dailyTruthStreak: 0,
    dailyTrueBonus: 0,
    dailyTrusted: false,
    reverseCheckYear: 0,
    secretMeetingYear: {},
    secretIntelYear: 0,
    debated: [],
    imperialTokenYear: 0,
    riteYear: 0,
    reliefYear: 0,
    lectureYear: 0,
    innerCourtYear: 0,
    usurpStage: 0,
    usurpYears: 0,
    enthroned: null,
    mainlineAct3: [],
    protegeOutpost: {},
    protegeTribute: {},
    coupBondBonus: 0,
    pending: [],
    iaaYear: 0,
    iaaDutyUsed: 0,
    iaaSecretUsed: 0,
    iaaEdictUsed: 0,
    eventsThisYear: 0,
    log: [],
  };
}

export const COURT_PLAN_KINDS: CourtPlanEventKind[] = [
  '礼仪', '互揭', '反噬', '廷辩', '秘会', '背叛', '称帝', '主线', '门生', '即位',
];

/** 规划状态归一化：字段多但都向后兼容，缺失即默认值。 */
export function normalizeCourtPlanState(raw: unknown): CourtPlanState {
  const base = defaultCourtPlanState();
  const source = raw && typeof raw === 'object' ? raw as Partial<CourtPlanState> : {};
  const yearMap = (value: unknown): Record<string, number> => {
    const result: Record<string, number> = {};
    if (value && typeof value === 'object') {
      Object.entries(value as Record<string, unknown>).forEach(([key, item]) => {
        if (Number.isFinite(item)) result[key] = Math.max(0, Math.floor(item as number));
      });
    }
    return result;
  };
  const secretMeetingYear: Partial<Record<CourtFactionId, number>> = {};
  if (source.secretMeetingYear && typeof source.secretMeetingYear === 'object') {
    COURT_FACTION_IDS.forEach((id) => {
      const value = (source.secretMeetingYear as Record<string, unknown>)[id];
      if (Number.isFinite(value)) secretMeetingYear[id] = Math.max(0, Math.floor(value as number));
    });
  }
  const safeString = (value: unknown, fallback = ''): string =>
    typeof value === 'string' ? value.slice(0, 400) : fallback;
  const pending: CourtPlanEvent[] = Array.isArray(source.pending)
    ? source.pending
      .filter((item): item is CourtPlanEvent => Boolean(item) && typeof item === 'object')
      .map((item) => {
        const choices: CourtPlanChoice[] = Array.isArray(item.choices)
          ? item.choices
            .filter((choice): choice is CourtPlanChoice => Boolean(choice) && typeof choice === 'object')
            .map((choice) => ({
              id: safeString(choice.id),
              label: safeString(choice.label),
              detail: safeString(choice.detail),
            }))
            .filter((choice) => choice.id.length > 0)
            .slice(0, 4)
          : [];
        const meta: Record<string, string> = {};
        if (item.meta && typeof item.meta === 'object') {
          Object.entries(item.meta as Record<string, unknown>).forEach(([key, value]) => {
            if (typeof value === 'string' || typeof value === 'number') meta[key] = String(value);
          });
        }
        return {
          id: safeString(item.id),
          kind: COURT_PLAN_KINDS.includes(item.kind) ? item.kind : '礼仪' as CourtPlanEventKind,
          title: safeString(item.title),
          body: safeString(item.body),
          choices,
          year: Number.isFinite(item.year) ? Math.floor(item.year) : 0,
          meta,
        };
      })
      .filter((event) => event.id.length > 0 && event.choices.length > 0)
      .slice(0, 6)
    : [];
  return {
    ...base,
    dailyTruthStreak: bounded(source.dailyTruthStreak, 0, 0, 99),
    dailyTrueBonus: bounded(source.dailyTrueBonus, 0, 0, 60),
    dailyTrusted: Boolean(source.dailyTrusted),
    reverseCheckYear: Number.isFinite(source.reverseCheckYear) ? Math.floor(source.reverseCheckYear as number) : 0,
    secretMeetingYear,
    secretIntelYear: Number.isFinite(source.secretIntelYear) ? Math.floor(source.secretIntelYear as number) : 0,
    debated: Array.isArray(source.debated)
      ? source.debated.filter((item): item is string => typeof item === 'string').slice(-60)
      : [],
    imperialTokenYear: Number.isFinite(source.imperialTokenYear) ? Math.floor(source.imperialTokenYear as number) : 0,
    riteYear: Number.isFinite(source.riteYear) ? Math.floor(source.riteYear as number) : 0,
    reliefYear: Number.isFinite(source.reliefYear) ? Math.floor(source.reliefYear as number) : 0,
    lectureYear: Number.isFinite(source.lectureYear) ? Math.floor(source.lectureYear as number) : 0,
    innerCourtYear: Number.isFinite(source.innerCourtYear) ? Math.floor(source.innerCourtYear as number) : 0,
    usurpStage: bounded(source.usurpStage, 0, 0, 3),
    usurpYears: bounded(source.usurpYears, 0, 0, 60),
    enthroned: ['大赦', '改元', '封赏'].includes(source.enthroned as string) ? source.enthroned as string : null,
    mainlineAct3: Array.isArray(source.mainlineAct3)
      ? source.mainlineAct3.filter((item): item is string => typeof item === 'string').slice(-6)
      : [],
    protegeOutpost: yearMap(source.protegeOutpost),
    protegeTribute: yearMap(source.protegeTribute),
    coupBondBonus: bounded(source.coupBondBonus, 0, 0, 20),
    pending,
    iaaYear: Number.isFinite(source.iaaYear) ? Math.floor(source.iaaYear as number) : 0,
    iaaDutyUsed: bounded(source.iaaDutyUsed, 0, 0, 9),
    iaaSecretUsed: bounded(source.iaaSecretUsed, 0, 0, 9),
    iaaEdictUsed: bounded(source.iaaEdictUsed, 0, 0, 9),
    eventsThisYear: bounded(source.eventsThisYear, 0, 0, 9),
    log: Array.isArray(source.log)
      ? source.log.filter((item): item is string => typeof item === 'string').slice(-12)
      : [],
  };
}

export function normalizeCourtState(raw: unknown, year: number): CourtState {
  const base = defaultCourtState();
  const source = raw && typeof raw === 'object' ? raw as Partial<CourtState> : {};
  const standing = source.factionStanding && typeof source.factionStanding === 'object'
    ? source.factionStanding as Partial<Record<CourtFactionId, number>>
    : {};
  const sourceDepartments = source.departments && typeof source.departments === 'object'
    ? source.departments as Partial<Record<CourtDepartmentId, Partial<CourtDepartmentState>>>
    : {};
  const sourceFactionNodes = source.factionNodes && typeof source.factionNodes === 'object'
    ? source.factionNodes as Partial<Record<CourtFactionId, Partial<CourtFactionNodeState>>>
    : {};
  const departments = defaultCourtDepartments();
  COURT_DEPARTMENT_IDS.forEach((department) => {
    const item = sourceDepartments[department];
    if (!item) return;
    departments[department] = {
      reputation: bounded(item.reputation, departments[department].reputation, -100, 100),
      vacancy: bounded(item.vacancy, departments[department].vacancy, 0, 5),
      factionPressure: bounded(item.factionPressure, departments[department].factionPressure, -100, 100),
    };
  });
  const factionNodes = defaultCourtFactionNodes();
  COURT_FACTION_IDS.forEach((faction) => {
    const item = sourceFactionNodes[faction];
    if (!item) return;
    factionNodes[faction] = {
      strength: bounded(item.strength, factionNodes[faction].strength),
      attitude: bounded(item.attitude, standing[faction] ?? factionNodes[faction].attitude, -100, 100),
      foothold: bounded(item.foothold, factionNodes[faction].foothold),
      debt: bounded(item.debt, factionNodes[faction].debt, 0, 100),
      revealed: Boolean(item.revealed),
      focus: typeof item.focus === 'string' ? item.focus : factionNodes[faction].focus,
      representative: typeof item.representative === 'string'
        ? item.representative
        : factionNodes[faction].representative,
    };
  });
  const rawCrisis = source.highOfficeCrisis && typeof source.highOfficeCrisis === 'object'
    ? source.highOfficeCrisis as Partial<CourtHighOfficeCrisis>
    : {};
  const sourceCourtActionCap = Number.isFinite(source.courtActionCap)
    ? Math.floor(source.courtActionCap as number)
    : null;
  const normalizedCourtActionCap = bounded(source.courtActionCap, 2, 2, 5);
  const normalizedCourtActionPoints = source.actionUsed
    ? 0
    : Math.min(
      normalizedCourtActionCap,
      Math.max(
        sourceCourtActionCap === null || sourceCourtActionCap < 2 ? 2 : 0,
        bounded(source.courtActionPoints, 2, 0, 5),
      ),
    );
  return {
    ...base,
    unlocked: Boolean(source.unlocked),
    year: Number.isFinite(source.year) ? Math.max(1, Math.floor(source.year as number)) : year,
    courtCapital: bounded(source.courtCapital, 0, 0, 1000),
    imperialTrust: bounded(source.imperialTrust, 50),
    courtRisk: bounded(source.courtRisk, 0),
    policyMomentum: bounded(source.policyMomentum, 0),
    factionStanding: {
      清议: bounded(standing.清议, 0, -100, 100),
      勋贵: bounded(standing.勋贵, 0, -100, 100),
      财赋: bounded(standing.财赋, 0, -100, 100),
      宫廷: bounded(standing.宫廷, 0, -100, 100),
      门生: bounded(standing.门生, 0, -100, 100),
      地方: bounded(standing.地方, 0, -100, 100),
    },
    activeCrisisId: typeof source.activeCrisisId === 'string' ? source.activeCrisisId : null,
    activeEventIds: Array.isArray(source.activeEventIds)
      ? source.activeEventIds.filter((id): id is string => typeof id === 'string').slice(0, 3)
      : [],
    resolvedEventIds: Array.isArray(source.resolvedEventIds)
      ? source.resolvedEventIds.filter((id): id is string => typeof id === 'string').slice(-120)
      : [],
    actionUsed: Boolean(source.actionUsed),
    courtActionPoints: normalizedCourtActionPoints,
    courtActionCap: normalizedCourtActionCap,
    familyCourtInfluence: bounded(source.familyCourtInfluence, 0, 0, 100),
    supportCoverage: bounded(source.supportCoverage, 0, 0, 100),
    isolationLevel: bounded(source.isolationLevel, 0, 0, 100),
    familyVisibility: bounded(source.familyVisibility, 0, 0, 100),
    visibilityModifier: bounded(source.visibilityModifier, 0, -60, 60),
    protegeRiskBonus: bounded(source.protegeRiskBonus, 0, 0, 100),
    departments,
    factionNodes,
    networkEdges: Array.isArray(source.networkEdges)
      ? source.networkEdges.filter((item): item is CourtNetworkEdge => Boolean(item)
        && typeof item === 'object'
        && typeof (item as CourtNetworkEdge).fromId === 'string'
        && typeof (item as CourtNetworkEdge).toId === 'string'
        && ['support', 'neutral', 'hostile', 'unknown'].includes((item as CourtNetworkEdge).relation))
        .map((item) => ({
          fromId: item.fromId,
          toId: item.toId,
          relation: item.relation,
          strength: bounded(item.strength, 0, 0, 100),
          hidden: Boolean(item.hidden),
        }))
        .slice(-80)
      : [],
    clues: Array.isArray(source.clues)
      ? source.clues.filter((item): item is CourtClue => Boolean(item)
        && typeof item === 'object'
        && typeof (item as CourtClue).id === 'string'
        && typeof (item as CourtClue).title === 'string')
        .map((item) => ({
          id: item.id,
          title: item.title,
          source: typeof item.source === 'string' ? item.source : '未知来源',
          reliability: bounded(item.reliability, 0, 0, 100),
          verified: Boolean(item.verified),
          truth: ['true', 'half', 'false', 'unknown'].includes(item.truth as string)
            ? item.truth as CourtClue['truth']
            : 'unknown',
          tags: Array.isArray(item.tags) ? item.tags.filter((tag): tag is string => typeof tag === 'string').slice(0, 8) : [],
          relatedFaction: COURT_FACTION_IDS.includes(item.relatedFaction) ? item.relatedFaction : '清议',
          consequence: typeof item.consequence === 'string' ? item.consequence : '',
        }))
        .slice(-80)
      : [],
    activePlots: Array.isArray(source.activePlots)
      ? source.activePlots.filter((item): item is CourtPlotState => Boolean(item)
        && typeof item === 'object'
        && typeof (item as CourtPlotState).id === 'string')
        .map((item) => ({
          id: item.id,
          stage: bounded(item.stage, 1, 1, 5),
          legitimacy: bounded(item.legitimacy, 0),
          logistics: bounded(item.logistics, 0),
          military: bounded(item.military, 0),
          secrecy: bounded(item.secrecy, 0),
          exposure: bounded(item.exposure, 0),
          supports: Array.isArray(item.supports)
            ? item.supports.filter((support): support is string => typeof support === 'string').slice(0, 12)
            : [],
          lastActionYear: Number.isFinite(item.lastActionYear as number) ? Math.floor(item.lastActionYear as number) : null,
        }))
        .slice(-6)
      : [],
    highOfficeCrisis: {
      stage: ['none', 'warning', 'isolated', 'investigation', 'confiscation'].includes(rawCrisis.stage ?? '')
        ? rawCrisis.stage as CourtCrisisStage
        : 'none',
      yearsAtRisk: bounded(rawCrisis.yearsAtRisk, 0, 0, 8),
      replacementCandidateId: Number.isFinite(rawCrisis.replacementCandidateId as number)
        ? Math.floor(rawCrisis.replacementCandidateId as number)
        : null,
      investigationDepartment: COURT_DEPARTMENT_IDS.includes(rawCrisis.investigationDepartment as CourtDepartmentId)
        ? rawCrisis.investigationDepartment as CourtDepartmentId
        : null,
      reason: typeof rawCrisis.reason === 'string' ? rawCrisis.reason : '',
    },
    pendingConsequences: Array.isArray(source.pendingConsequences)
      ? source.pendingConsequences.filter((item): item is CourtConsequence => Boolean(item)
        && typeof item === 'object'
        && typeof (item as CourtConsequence).id === 'string'
        && Number.isFinite((item as CourtConsequence).dueYear))
        .slice(-24)
      : [],
    lastReport: typeof source.lastReport === 'string' ? source.lastReport : base.lastReport,
    careerStage: CAREER_STAGE_ORDER.includes(source.careerStage as CareerStage)
      ? source.careerStage as CareerStage
      : '新科',
    achievements: {
      钱粮: bounded((source.achievements as Record<string, unknown> | undefined)?.钱粮, 0),
      刑名: bounded((source.achievements as Record<string, unknown> | undefined)?.刑名, 0),
      河工: bounded((source.achievements as Record<string, unknown> | undefined)?.河工, 0),
      教化: bounded((source.achievements as Record<string, unknown> | undefined)?.教化, 0),
    },
    imperialSuspicion: bounded(source.imperialSuspicion, Math.round((source.courtRisk ?? 0) * 0.4)),
    assembly: (() => {
      const raw = source.assembly;
      if (!raw || typeof raw !== 'object') return null;
      const agendaIds = Array.isArray(raw.agendaIds)
        ? raw.agendaIds.filter((id): id is string => typeof id === 'string').slice(0, 3)
        : [];
      if (!agendaIds.length) return null;
      return {
        year: Number.isFinite(raw.year) ? Math.floor(raw.year) : year,
        kind: raw.kind === '京察' ? '京察' as const : '常朝' as const,
        agendaIds,
        chosenId: typeof raw.chosenId === 'string' ? raw.chosenId : null,
        chosenOptionId: typeof raw.chosenOptionId === 'string' ? raw.chosenOptionId : null,
        lobbiedFaction: COURT_FACTION_IDS.includes(raw.lobbiedFaction as CourtFactionId)
          ? raw.lobbiedFaction as CourtFactionId
          : null,
        referencedDailyId: typeof raw.referencedDailyId === 'string' ? raw.referencedDailyId : null,
        resolved: Boolean(raw.resolved),
        result: ['大胜', '通过', '搁置', '驳回'].includes(raw.result as string)
          ? raw.result as CourtAgendaResult
          : null,
        score: Number.isFinite(raw.score) ? Math.floor(raw.score) : 0,
      };
    })(),
    edicts: Array.isArray(source.edicts)
      ? source.edicts.filter((item): item is CourtEdict => Boolean(item)
        && typeof item === 'object'
        && typeof (item as CourtEdict).id === 'string'
        && ['中旨', '廷寄', '密诏'].includes((item as CourtEdict).kind))
        .map((item) => ({
          id: item.id,
          year: Number.isFinite(item.year) ? Math.floor(item.year) : year,
          kind: item.kind,
          title: typeof item.title === 'string' ? item.title : '未题旨意',
          body: typeof item.body === 'string' ? item.body : '',
          dueYear: Number.isFinite(item.dueYear) ? Math.floor(item.dueYear) : year + 2,
          resolved: Boolean(item.resolved),
          outcome: ['pending', 'done', 'overdue', 'refused'].includes(item.outcome)
            ? item.outcome
            : 'pending',
          prompted: Boolean((item as CourtEdict).prompted),
        }))
        .slice(-6)
      : [],
    purges: Array.isArray(source.purges)
      ? source.purges.filter((item): item is CourtPurge => Boolean(item)
        && typeof item === 'object'
        && typeof (item as CourtPurge).id === 'string'
        && COURT_FACTION_IDS.includes((item as CourtPurge).faction))
        .map((item) => ({
          id: item.id,
          faction: item.faction,
          year: Number.isFinite(item.year) ? Math.floor(item.year) : year,
          text: typeof item.text === 'string' ? item.text : '',
          resolved: Boolean(item.resolved),
        }))
        .slice(-12)
      : [],
    proteges: Array.isArray(source.proteges)
      ? source.proteges.filter((item): item is CourtProtege => Boolean(item)
        && typeof item === 'object'
        && typeof (item as CourtProtege).id === 'string')
        .map((item) => ({
          id: item.id,
          name: typeof item.name === 'string' ? item.name : '门生',
          rank: typeof item.rank === 'string' ? item.rank : '举人',
          ability: bounded(item.ability, 50),
          loyalty: bounded(item.loyalty, 60),
          faction: COURT_FACTION_IDS.includes(item.faction) ? item.faction : '门生',
          appointedYear: Number.isFinite(item.appointedYear) ? Math.floor(item.appointedYear) : year,
          lastPromotionYear: Number.isFinite(item.lastPromotionYear as number)
            ? Math.floor(item.lastPromotionYear as number)
            : null,
          scandal: Boolean(item.scandal),
          dutyYear: Number.isFinite(item.dutyYear as number) ? Math.floor(item.dutyYear as number) : null,
        }))
        .slice(-8)
      : [],
    evidence: Array.isArray(source.evidence)
      ? source.evidence.filter((item): item is CourtEvidence => Boolean(item)
        && typeof item === 'object'
        && typeof (item as CourtEvidence).id === 'string'
        && Array.isArray((item as CourtEvidence).clueIds))
        .map((item) => ({
          id: item.id,
          tag: typeof item.tag === 'string' ? item.tag : '案卷',
          clueIds: item.clueIds.filter((id): id is string => typeof id === 'string').slice(0, 6),
          year: Number.isFinite(item.year) ? Math.floor(item.year) : year,
          used: Boolean(item.used),
        }))
        .slice(-12)
      : [],
    storyline: ['none', '新政', '边患', '储位'].includes(source.storyline as string)
      ? source.storyline as CourtStorylineId
      : 'none',
    storylineStage: bounded(source.storylineStage, 0, 0, 5),
    storylineStallYears: bounded(source.storylineStallYears, 0, 0, 20),
    lastMemorialYear: Number.isFinite(source.lastMemorialYear)
      ? Math.floor(source.lastMemorialYear as number)
      : -99,
    dutyYears: source.dutyYears && typeof source.dutyYears === 'object'
      ? Object.entries(source.dutyYears)
        .filter((entry): entry is [string, number] => Number.isFinite(entry[1]))
        .reduce((map, [key, value]) => {
          map[key] = Math.floor(value);
          return map;
        }, {} as Record<string, number>)
      : {},
    ending: ['CE1', 'CE2', 'CE3', 'CE4', 'CE5', 'CE6', 'CE7'].includes(source.ending as string)
      ? source.ending as CourtEndingId
      : null,
    endingYear: Number.isFinite(source.endingYear as number)
      ? Math.floor(source.endingYear as number)
      : null,
    dailyReport: (() => {
      const raw = source.dailyReport;
      if (!raw || typeof raw !== 'object' || !Array.isArray(raw.items)) return null;
      const items = raw.items
        .filter((item): item is CourtDailyItem => Boolean(item)
          && typeof item === 'object'
          && typeof (item as CourtDailyItem).id === 'string'
          && typeof (item as CourtDailyItem).text === 'string')
        .map((item) => ({
          id: item.id,
          text: item.text,
          truth: ['true', 'half', 'false'].includes(item.truth) ? item.truth : 'half' as const,
          tag: typeof item.tag === 'string' ? item.tag : '风闻',
          faction: COURT_FACTION_IDS.includes(item.faction) ? item.faction : '清议',
          checked: Boolean(item.checked),
          leaked: Boolean(item.leaked),
        }))
        .slice(0, 3);
      if (!items.length) return null;
      return {
        year: Number.isFinite(raw.year) ? Math.floor(raw.year) : year,
        items,
        checkedCount: bounded(raw.checkedCount, 0, 0, 3),
      };
    })(),
    lobbiedFaction: COURT_FACTION_IDS.includes(source.lobbiedFaction as CourtFactionId)
      ? source.lobbiedFaction as CourtFactionId
      : null,
    lobbiedYear: Number.isFinite(source.lobbiedYear) ? Math.floor(source.lobbiedYear as number) : 0,
    giftYear: Number.isFinite(source.giftYear) ? Math.floor(source.giftYear as number) : 0,
    tradeYearGain: source.tradeYearGain && typeof source.tradeYearGain === 'object'
      ? Object.entries(source.tradeYearGain)
        .filter((entry): entry is [string, number] => Number.isFinite(entry[1]))
        .reduce((map, [key, value]) => {
          map[key] = Math.floor(value);
          return map;
        }, {} as Record<string, number>)
      : {},
    tradeYear: Number.isFinite(source.tradeYear) ? Math.floor(source.tradeYear as number) : 0,
    alliances: source.alliances && typeof source.alliances === 'object'
      ? COURT_FACTION_IDS.reduce((map, faction) => {
        const expiry = (source.alliances as Partial<Record<CourtFactionId, number>>)[faction];
        if (Number.isFinite(expiry as number)) map[faction] = Math.floor(expiry as number);
        return map;
      }, {} as Partial<Record<CourtFactionId, number>>)
      : {},
    promotionBlockedYear: Number.isFinite(source.promotionBlockedYear)
      ? Math.floor(source.promotionBlockedYear as number)
      : 0,
    stageLockYear: Number.isFinite(source.stageLockYear) ? Math.floor(source.stageLockYear as number) : 0,
    systemsYear: Number.isFinite(source.systemsYear) ? Math.floor(source.systemsYear as number) : 0,
    edictPromptYear: Number.isFinite(source.edictPromptYear)
      ? Math.floor(source.edictPromptYear as number)
      : 0,
    factionDriftYear: Number.isFinite(source.factionDriftYear)
      ? Math.floor(source.factionDriftYear as number)
      : 0,
    militaryPower: bounded(source.militaryPower, 0, 0, 100),
    usurpYear: Number.isFinite(source.usurpYear) ? Math.floor(source.usurpYear as number) : 0,
    plan: normalizeCourtPlanState(source.plan),
    confiscationBribeReady: source.confiscationBribeReady === true,
    confiscationBribeUsed: source.confiscationBribeUsed === true,
    confiscatedYear: Number.isFinite(source.confiscatedYear as number)
      ? Math.floor(source.confiscatedYear as number)
      : null,
  };
}

export function normalizeHouseholdState(raw: unknown, year: number): HouseholdState {
  const base = defaultHouseholdState();
  const source = raw && typeof raw === 'object' ? raw as Partial<HouseholdState> : {};
  const profiles: Record<string, HouseholdProfile> = {};
  if (source.profiles && typeof source.profiles === 'object') {
    Object.entries(source.profiles as Record<string, Partial<HouseholdProfile>>).forEach(([key, value]) => {
      if (!value || !Number.isFinite(value.memberId)) return;
      profiles[key] = {
        memberId: Math.floor(value.memberId as number),
        householdRole: value.householdRole ?? '其他',
        affection: bounded(value.affection, 50),
        trust: bounded(value.trust, 50),
        grievance: bounded(value.grievance, 0),
        allianceIds: Array.isArray(value.allianceIds)
          ? value.allianceIds.filter((id): id is number => Number.isFinite(id)).map((id) => Math.floor(id))
          : [],
        lastHouseholdEventYear: Number.isFinite(value.lastHouseholdEventYear)
          ? Math.floor(value.lastHouseholdEventYear as number)
          : undefined,
        allowance: value.allowance === '俭' || value.allowance === '丰' ? value.allowance : '中',
        prestige: Number.isFinite(value.prestige) ? bounded(value.prestige, 40, 0, 100) : undefined,
      };
    });
  }
  return {
    ...base,
    unlocked: Boolean(source.unlocked),
    harmony: bounded(source.harmony, 68),
    householdPressure: bounded(source.householdPressure, 0),
    pressureBase: Number.isFinite(source.pressureBase as number)
      ? bounded(source.pressureBase, 0, 0, 100)
      : undefined,
    managementAuthority: bounded(source.managementAuthority, 40),
    annualActions: bounded(source.annualActions, 2, 0, 3),
    maxAnnualActions: bounded(source.maxAnnualActions, 3, 2, 3),
    lastResolvedYear: Number.isFinite(source.lastResolvedYear)
      ? Math.floor(source.lastResolvedYear as number)
      : null,
    activeEventIds: Array.isArray(source.activeEventIds)
      ? source.activeEventIds.filter((id): id is string => typeof id === 'string').slice(0, 3)
      : [],
    resolvedEventIds: Array.isArray(source.resolvedEventIds)
      ? source.resolvedEventIds.filter((id): id is string => typeof id === 'string').slice(-120)
      : [],
    profiles,
    pendingConsequences: Array.isArray(source.pendingConsequences)
      ? source.pendingConsequences.filter((item): item is HouseholdConsequence => Boolean(item)
        && typeof item === 'object'
        && typeof (item as HouseholdConsequence).id === 'string'
        && Number.isFinite((item as HouseholdConsequence).dueYear))
        .slice(-24)
      : [],
    pendingPromises: Array.isArray(source.pendingPromises)
      ? source.pendingPromises.filter((item): item is PendingPromise => Boolean(item)
        && typeof item === 'object'
        && Number.isFinite((item as PendingPromise).year)
        && Number.isFinite((item as PendingPromise).revealYear)
        && Number.isFinite((item as PendingPromise).targetId))
        .slice(-40)
      : [],
    unpaidAllowanceYears: bounded(source.unpaidAllowanceYears, 0, 0, 99),
    tutorUntilYear: Number.isFinite(source.tutorUntilYear as number)
      ? Math.max(0, Math.floor(source.tutorUntilYear as number))
      : 0,
    stylePoints: (() => {
      const points: Record<StyleKey, number> = { 诗礼: 0, 商贾: 0, 武勋: 0, 医道: 0 };
      if (source.stylePoints && typeof source.stylePoints === 'object') {
        (Object.keys(points) as StyleKey[]).forEach((key) => {
          const value = (source.stylePoints as Partial<Record<StyleKey, number>>)[key];
          if (Number.isFinite(value)) points[key] = Math.max(0, Math.min(300, Math.floor(value as number)));
        });
      }
      return points;
    })(),
    petFavoredMemberId: Number.isFinite(source.petFavoredMemberId)
      ? Math.floor(source.petFavoredMemberId as number)
      : undefined,
    petFavoredYears: bounded(source.petFavoredYears, 0, 0, 99),
    splitBonusMemberId: Number.isFinite(source.splitBonusMemberId)
      ? Math.floor(source.splitBonusMemberId as number)
      : undefined,
    splitStage: source.splitStage === 'ready' || source.splitStage === 'settled' ? source.splitStage : 'none',
    pendingSplitIntentMemberId: Number.isFinite(source.pendingSplitIntentMemberId)
      ? Math.floor(source.pendingSplitIntentMemberId as number)
      : undefined,
    branchFamilies: Array.isArray(source.branchFamilies)
      ? source.branchFamilies.filter((item): item is BranchFamily => Boolean(item)
        && typeof item === 'object'
        && Number.isFinite((item as BranchFamily).id)
        && Number.isFinite((item as BranchFamily).relation))
        .map((item) => ({
          ...item,
          relation: bounded(item.relation, 50, 0, 100),
          tributeRate: Math.max(1, Math.min(5, Math.round(item.tributeRate))),
          members: Array.isArray(item.members) ? item.members.slice(0, 24) : [],
          // 旧档缺失该字段：按「没有召回过任何人」处理，向后兼容。
          recalledMemberIds: Array.isArray(item.recalledMemberIds)
            ? item.recalledMemberIds.filter((id): id is number => Number.isFinite(id)).slice(0, 24)
            : [],
        }))
        .slice(0, 8)
      : [],
    splitElderReady: source.splitElderReady === true,
    allowanceReliefYear: Number.isFinite(source.allowanceReliefYear as number)
      ? Math.max(0, Math.floor(source.allowanceReliefYear as number))
      : 0,
    storyStep: (() => {
      const steps: Record<string, number> = {};
      if (source.storyStep && typeof source.storyStep === 'object') {
        Object.entries(source.storyStep as Record<string, unknown>).forEach(([key, value]) => {
          if (Number.isFinite(value)) steps[key] = Math.max(0, Math.min(5, Math.floor(value as number)));
        });
      }
      return steps;
    })(),
    storyAdvanceYear: (() => {
      const years: Record<string, number> = {};
      if (source.storyAdvanceYear && typeof source.storyAdvanceYear === 'object') {
        Object.entries(source.storyAdvanceYear as Record<string, unknown>).forEach(([key, value]) => {
          if (Number.isFinite(value)) years[key] = Math.max(0, Math.floor(value as number));
        });
      }
      return years;
    })(),
    storyEnding: (() => {
      const endings: Record<string, string> = {};
      if (source.storyEnding && typeof source.storyEnding === 'object') {
        Object.entries(source.storyEnding as Record<string, unknown>).forEach(([key, value]) => {
          if (typeof value === 'string') endings[key] = value;
        });
      }
      return endings;
    })(),
    lastReport: typeof source.lastReport === 'string' ? source.lastReport : base.lastReport,
  };
}

/** 读档修复族谱中不可能的亲子年龄，按出生当年至少 18 岁的常识约束父母年龄。 */
const MIN_PARENT_AGE_AT_BIRTH = 18;

function repairParentChildAges(state: FamilyState): void {
  state.members.forEach((child) => {
    if (!child.parentsIds?.length) return;
    const childReferenceYear = Number.isFinite(child.deathYear)
      ? child.deathYear as number
      : state.year;
    const childBirthYear = childReferenceYear - Math.max(0, Math.floor(child.age));
    child.parentsIds.forEach((parentId) => {
      const parent = state.members.find((candidate) => candidate.id === parentId);
      if (!parent) return;
      const parentReferenceYear = Number.isFinite(parent.deathYear)
        ? parent.deathYear as number
        : state.year;
      const latestValidParentBirthYear = childBirthYear - MIN_PARENT_AGE_AT_BIRTH;
      const requiredAge = parentReferenceYear - latestValidParentBirthYear;
      if (!Number.isFinite(requiredAge) || requiredAge <= parent.age) return;
      parent.age = Math.max(parent.age, Math.floor(requiredAge));
      parent.maxAge = Math.max(parent.maxAge, parent.age);
    });
  });
}

/** 纪事只保留最近记录，避免长期运行后存档和日志渲染线性膨胀。 */
export const MAX_EVENT_HISTORY = 240;
/**
 * 待办家事最多连续停留的年数。
 * 超过后自动归档进历史记录，避免 `when` 恒为真的常驻家事
 * （如「春水漫田」）永久占住待办位、让玩家看不到新家事。
 * 3 年足够玩家在两三回合内自由安排，又不会造成长期堆积。
 */
export const PENDING_EVENT_MAX_YEARS = 3;

export function trimEventHistory(state: Pick<FamilyState, 'eventHistory'>, limit = MAX_EVENT_HISTORY): void {
  if (!Array.isArray(state.eventHistory)) {
    state.eventHistory = [];
    return;
  }
  if (state.eventHistory.length > limit) state.eventHistory.length = limit;
}

export const OFFICIAL_INFLUENCE: Record<string, number> = {
  一品: 1000,
  二品: 500,
  三品: 200,
  四品: 100,
  五品: 50,
  六品: 30,
  七品: 20,
  八品: 10,
  九品: 5,
};

export const OFFICIAL_SALARY: Record<string, number> = {
  一品: 120,
  二品: 100,
  三品: 80,
  四品: 60,
  五品: 45,
  六品: 32,
  七品: 22,
  八品: 15,
  九品: 10,
};

// ===== 系统剧情包解锁 =====
// 开荒谋生的基础项，开局即有；其余系统随家族发展、由剧情触发解锁。
export const DEFAULT_SYSTEMS: SystemId[] = ['family', 'industry', 'division', 'folk', 'expedition'];

export interface SystemUnlockDef {
  id: SystemId;
  name: string;
  hint: string;
  test: (state: FamilyState) => boolean;
  storyTitle: string;
  storyBody: string;
}

export const SYSTEM_UNLOCK_DEFS: SystemUnlockDef[] = [
  {
    id: 'marriage', name: '婚配',
    hint: '有族人成年，自有媒人登门说亲。',
    test: (state) => state.members.some((m) => m.alive && !m.departed && !m.inPalace && !m.spouseId
      && (m.origin === '本族' || m.origin === '收养')
      && m.age >= state.adultAge),
    storyTitle: '红线初至',
    storyBody: '这日，一位媒人笑盈盈登门：「令郎（令嫒）已然长大，人品出众，早有好人家托我来问这桩亲事。男大当婚，女大当嫁，也是该为家族开枝散叶的时候了。」说罢，她从袖中取出几份庚帖。',
  },
  {
    id: 'exam', name: '科举',
    hint: '先在产业中建成「族学书院」，子弟方可读书应考。',
    test: (state) => (state.industries.school?.level ?? 0) >= 1,
    storyTitle: '族学既成',
    storyBody: '书院落成，窗明几净。族中长者捻须而笑：「家中子弟如今有了读书处，若肯寒窗苦读，来年便可应考；一旦金榜题名，便是改换门庭、光宗耀祖。」',
  },
  {
    id: 'palace', name: '选秀',
    hint: '家族势力达到100，且有成年至三十岁、尚未出嫁的女眷。',
    test: (state) => state.influence >= 100
      && state.members.some((m) => m.alive && !m.departed && m.gender === '女' && !m.inPalace && !m.spouseId
        && m.age >= state.adultAge && m.age <= 30),
    storyTitle: '选秀诏书',
    storyBody: '宫中降下选秀诏书，凡适龄良家女子皆可参选。族中长辈道：「若有女儿得选入宫，不论是否得宠，于家族都是一层体面，朝中也多一分照应。」',
  },
  {
    id: 'sword', name: '比武',
    hint: '先在产业中建成「武馆演武场」，子弟方可习武较技。',
    test: (state) => (state.industries.martialHall?.level ?? 0) >= 1,
    storyTitle: '演武场开',
    storyBody: '武馆演武场落成，刀枪棍棒齐备。「子弟们可在此习武强身，每年演武较技；武艺出众者，或能武举出仕，或能护卫宗族。」',
  },
  {
    id: 'market', name: '市场',
    hint: '先在产业中建成「临街商铺」，即可通易百物。',
    test: (state) => (state.industries.shop?.level ?? 0) >= 1,
    storyTitle: '商铺开张',
    storyBody: '临街商铺开张，四方商旅往来。「往后家中银钱、玉简、药材，都可在市集通有无、贵贱相易，不必再受困于一时短缺。」',
  },
  {
    id: 'garden', name: '药园',
    hint: '族中有带「妙手回春」异相的族人，方可开辟药园。',
    test: (state) => state.members.some((m) => m.alive && !m.departed && m.anomaly === '妙手回春'
      && (m.origin === '本族' || m.origin === '收养')),
    storyTitle: '灵药有主',
    storyBody: '族中降生了个带「妙手回春」之相的孩子，小手拨弄草木便格外精神，似与药材有缘。长者道：「不如辟一方药园，待这孩子长大，或能种出济世活人的药材。」',
  },
];

// 检查并写入新解锁的系统，返回本次刚解锁（用于触发剧情）
export function checkSystemUnlocks(state: FamilyState): SystemId[] {
  const unlocked = new Set<SystemId>(state.unlockedSystems ?? DEFAULT_SYSTEMS);
  const newly: SystemId[] = [];
  for (const def of SYSTEM_UNLOCK_DEFS) {
    if (!unlocked.has(def.id) && def.test(state)) {
      unlocked.add(def.id);
      newly.push(def.id);
    }
  }
  state.unlockedSystems = Array.from(unlocked);
  return newly;
}

export function isSystemUnlocked(state: FamilyState, id: SystemId): boolean {
  return (state.unlockedSystems ?? DEFAULT_SYSTEMS).includes(id);
}

export interface FestivalDef {
  name: string;
  desc: string;
  apply: (state: FamilyState) => void;
}

export const FESTIVAL_DEFS: FestivalDef[] = [
  { name: '元宵看花灯', desc: '全族文才 +2',
    apply: (s) => { livingMembers(s).forEach((m) => { m.culture = Math.min(999, m.culture + 2); }); } },
  { name: '清明祭祖', desc: '全族品行 +2，势力 +3',
    apply: (s) => { livingMembers(s).forEach((m) => { m.morality = Math.min(999, m.morality + 2); }); applyResourceDelta(s, { influence: 3 }); } },
  { name: '端午竞渡', desc: '全族体魄 +2',
    apply: (s) => { livingMembers(s).forEach((m) => { m.vitality = Math.min(999, m.vitality + 2); }); } },
  { name: '中秋赏月', desc: '全族天资 +1，银钱 +24',
    apply: (s) => { livingMembers(s).forEach((m) => { m.talent = Math.min(999, m.talent + 1); }); s.silver += 24; } },
  { name: '重阳登高', desc: '成年族人武艺 +2',
    apply: (s) => { livingMembers(s).filter((m) => m.age >= s.adultAge).forEach((m) => { m.martial = Math.min(999, m.martial + 2); }); } },
  { name: '过年守岁', desc: '全族体魄、文才各 +1',
    apply: (s) => { livingMembers(s).forEach((m) => { m.vitality = Math.min(999, m.vitality + 1); m.culture = Math.min(999, m.culture + 1); }); } },
];

// 本年当令节日：按年轮转，自动给全族小幅加成并纪事
export function settleFestival(state: FamilyState): string | null {
  const festival = FESTIVAL_DEFS[(state.year - 1) % FESTIVAL_DEFS.length];
  if (!festival) return null;
  festival.apply(state);
  state.eventHistory.unshift(`第${state.year}年节令「${festival.name}」，${festival.desc}。`);
  return festival.name;
}

export const INDUSTRY_DEFS: Record<IndustryKey, Omit<IndustryState, 'level'>> = {
  farm: { key: 'farm', name: '溪畔良田', detail: '稳定产出 · 适合起步', maxLevel: 5, annualIncome: 32, upgradeCost: 60, unlockInfluence: 0 },
  shop: { key: 'shop', name: '南街铺面', detail: '风险略高 · 收益更旺', maxLevel: 5, annualIncome: 35, upgradeCost: 80, unlockInfluence: 100 },
  granary: { key: 'granary', name: '义仓粮秣', detail: '灾年减损 · 提高生育', maxLevel: 5, annualIncome: 10, upgradeCost: 110, unlockInfluence: 500 },
  school: { key: 'school', name: '族学书院', detail: '培养文才 · 解锁科举 · 不直接产银', maxLevel: 5, annualIncome: 0, upgradeCost: 80, unlockInfluence: 120 },
  martialHall: { key: 'martialHall', name: '武馆演武场', detail: '磨炼武艺 · 解锁比武 · 不直接产银', maxLevel: 5, annualIncome: 0, upgradeCost: 120, unlockInfluence: 120 },
  clinic: { key: 'clinic', name: '仁心药坊', detail: '积累药材 · 延养族人 · 不直接产银', maxLevel: 5, annualIncome: 0, upgradeCost: 80, unlockInfluence: 500 },
  tavern: { key: 'tavern', name: '临河酒肆', detail: '招揽商客 · 增加人脉', maxLevel: 5, annualIncome: 42, upgradeCost: 160, unlockInfluence: 1000 },
  // ===== 杂业 8 项（第 21 卷）：门槛更高、年入更厚，各自带一套玩法。 =====
  teahill: { key: 'teahill', name: '岭上茶山', detail: '明前存茶 · 越陈越贵', maxLevel: 3, annualIncome: 11, upgradeCost: 90, unlockInfluence: 150 },
  kiln: { key: 'kiln', name: '云窑', detail: '一年一窑 · 窑变可传家', maxLevel: 3, annualIncome: 12, upgradeCost: 100, unlockInfluence: 200 },
  quarry: { key: 'quarry', name: '西山石矿', detail: '三年一脉 · 富矿翻数倍', maxLevel: 3, annualIncome: 10, upgradeCost: 120, unlockInfluence: 300 },
  bookshop: { key: 'bookshop', name: '墨林书坊', detail: '印书卖文 · 有查禁之险', maxLevel: 3, annualIncome: 14, upgradeCost: 110, unlockInfluence: 400 },
  ferry: { key: 'ferry', name: '青溪渡口', detail: '客渡货运 · 义渡得名', maxLevel: 3, annualIncome: 15, upgradeCost: 130, unlockInfluence: 500 },
  pawnshop: { key: 'pawnshop', name: '永昌当', detail: '收当赚息 · 会收赝品', maxLevel: 3, annualIncome: 20, upgradeCost: 140, unlockInfluence: 600 },
  troupe: { key: 'troupe', name: '同庆班', detail: '养角儿 · 外演出彩', maxLevel: 3, annualIncome: 10, upgradeCost: 160, unlockInfluence: 800 },
  stable: { key: 'stable', name: '北郊马场', detail: '相马养马 · 良驹升值', maxLevel: 3, annualIncome: 20, upgradeCost: 170, unlockInfluence: 1000 },
};

/** 产业外的定期投资：用固定预设代替自由输入，兼容当前小游戏的交互约束。 */
export const INVESTMENT_OPTIONS: InvestmentOption[] = [
  {
    id: 'grain-note',
    name: '义仓稳票',
    style: '稳健',
    principal: 300,
    termYears: 2,
    successRate: 0.94,
    // P0-0：回款回到 21 卷 §14.6 的 360，EV 年化 12.6% → 8.4%。
    successPayout: 360,
    failurePayout: 230,
    detail: '认购义仓周转票，回报不高，但有粮仓和乡绅共同担保。',
    riskText: '两年后大多能收回本息，极少数灾年只退回部分本金。',
  },
  {
    id: 'canal-bond',
    name: '漕运稳债',
    style: '稳健',
    principal: 800,
    termYears: 3,
    successRate: 0.82,
    // P0-0：回款回到 1080，EV 年化 9.8% → 7.5%，从贴线回到安全带。
    successPayout: 1080,
    failurePayout: 600,
    detail: '跟投漕运修缮，收益受水路与官府拨款影响，适合稳步积累。',
    riskText: '三年锁定资金，失利时通常还能收回大半本金。',
  },
  {
    id: 'salt-venture',
    name: '盐路合股',
    style: '风投',
    principal: 500,
    termYears: 2,
    successRate: 0.52,
    // P0-0：回款回到 1120，EV 年化 15.4% → 7.9%。
    successPayout: 1120,
    failurePayout: 0,
    detail: '押注一条新盐路，若商路打通可翻倍，若遇查禁则血本无归。',
    riskText: '两年后五成左右机会大赚，失败时不返还本金。',
  },
  {
    id: 'jade-mine',
    name: '玉矿探股',
    style: '风投',
    principal: 1200,
    termYears: 4,
    successRate: 0.34,
    // P0-0：回款回到 4400，EV 年化 0.5% → 5.7%，高风险项重新值得下注。
    successPayout: 4400,
    failurePayout: 0,
    detail: '为山场探矿队提供本钱，赌的是矿脉与运输两重运气。',
    riskText: '四年后少数大成，多数项目停摆，适合闲钱而非家用。',
  },
  {
    id: 'lone-wolf-venture',
    name: '孤狼风投',
    style: '风投',
    principal: 0,
    termYears: 4,
    successRate: 0.2,
    successPayout: 0,
    failurePayout: 0,
    detail: '这是梭哈型风投：留下两年家用，其余闲钱一次押给没有靠山的新商路。',
    riskText: '四年后一次结算，成则六倍回收，败则本金归零；只适合搏翻盘的闲钱。',
    allIn: true,
    reserveYears: 2,
    successMultiplier: 6,
    failureMultiplier: 0,
  },
];

export function investmentOptionById(optionId: string): InvestmentOption | undefined {
  return INVESTMENT_OPTIONS.find((option) => option.id === optionId);
}

export interface InvestmentQuote {
  principal: number;
  payable: number;
  creditUsed: number;
  cashAvailable: number;
  reserve: number;
  successPayout: number;
  failurePayout: number;
}

/**
 * 计算本次投资的实际报价。
 *
 * 普通项目使用固定本金；孤狼风投则只拿年度家用安全垫以外的现金，
 * 再叠加已有投资券，一次性全部押入，避免把养家和产业维护资金卷进梭哈。
 */
export function investmentQuote(state: FamilyState, option: InvestmentOption): InvestmentQuote {
  const availableCredit = Math.max(0, Math.floor(state.investmentAdCredit ?? 0));
  if (!option.allIn) {
    const creditUsed = Math.min(availableCredit, option.principal);
    return {
      principal: option.principal,
      payable: option.principal - creditUsed,
      creditUsed,
      cashAvailable: Math.max(0, Math.floor(state.silver)),
      reserve: 0,
      successPayout: option.successPayout,
      failurePayout: option.failurePayout,
    };
  }

  const annualRunRate = Math.max(1, annualExpense(state).total);
  const reserve = Math.max(300, Math.ceil(annualRunRate * (option.reserveYears ?? 2)));
  const cashAvailable = Math.max(0, Math.floor(state.silver) - reserve);
  const principal = cashAvailable + availableCredit;
  const creditUsed = Math.min(availableCredit, principal);
  const payable = principal - creditUsed;
  const successPayout = Math.max(
    principal,
    Math.round(principal * (option.successMultiplier ?? 1)),
  );
  const failurePayout = Math.max(
    0,
    Math.round(principal * (option.failureMultiplier ?? 0)),
  );
  return {
    principal,
    payable,
    creditUsed,
    cashAvailable,
    reserve,
    successPayout,
    failurePayout,
  };
}

// ===== 家道用度：人口不是白添的嘴 =====
// 口径：不新增"粮食"资源，口粮衣食统一折算成银钱，在岁末结算时扣除。
export const MEMBER_UPKEEP = {
  child: 3,   // 幼童 0–5 岁
  teen: 5,    // 少年 6 岁～成年前
  adult: 8,   // 成年族人
  elder: 6,   // 50 岁及以上
  spouse: 12, // 正室
  head: 14,   // 现任家主
  away: 4,    // 入宫 / 在外做官，只留少量补贴
} as const;

export interface AnnualExpense {
  upkeep: number;
  maintenance: number;
  /** 大户摊派：按年初存银三档边际计征，3 千银以下免征。 */
  levy: number;
  total: number;
  heads: number;
  lifestyle: number;
}

/**
 * 一次性定格上一年岁末结算的每一行。
 * 结算页若改用"当前人口"重算，生老病死会让明细与结余对不上账，所以这里原样存下来。
 */
export interface SettlementBreakdown {
  /** 产业进项（当年结算时计入的产业收入）。 */
  income: number;
  /** 其他进项：俸禄、节令赏银、家事所得等。 */
  otherIncome: number;
  upkeep: number;
  maintenance: number;
  /** 大户摊派（旧存档没有这一行，缺省按 0 展示）。 */
  levy?: number;
  heads: number;
  lifestyle: number;
  net: number;
}

/** 单个族人一年的用度（银）。在外当差者只计少量补贴。 */
export function memberUpkeep(state: FamilyState, member: FamilyMember): number {
  if (member.inPalace || (member.officialRank && !member.retired)) return MEMBER_UPKEEP.away;
  if (member.role === '家主') return MEMBER_UPKEEP.head;
  if (member.role === '正室') return MEMBER_UPKEEP.spouse;
  if (member.age <= 5) return MEMBER_UPKEEP.child;
  if (member.age < state.adultAge) return MEMBER_UPKEEP.teen;
  if (member.age >= 50) return MEMBER_UPKEEP.elder;
  return MEMBER_UPKEEP.adult;
}

/** 大族管理成本：人口超过十人后，族学、祭祀、管事和人情往来会持续抬高固定支出。 */
function greatClanManagementSurcharge(state: FamilyState): number {
  const population = state.members.filter((member) => member.alive && !member.departed).length;
  if (population <= 10) return 0;
  const excess = population - 10;
  return Math.floor(excess * (population >= 20 ? 1.5 : 1));
}

/**
 * 全年开支 = 在世族人用度（含家风格与良田口粮自给）
 *          + 大族管理成本（义仓可抵）
 *          + 产业维护（祖产等级和 + 杂业×2 + 改造 + 分号）
 *          + 大户摊派。
 * `silverAtStart` 不传时按当前存银估算，仅用于面板预览。
 */
export function annualExpense(state: FamilyState, silverAtStart?: number): AnnualExpense {
  let upkeep = 0;
  let heads = 0;
  const lifestyle = lifestyleMultiplier(state);
  livingMembers(state).forEach((member) => { upkeep += memberUpkeep(state, member); heads += 1; });
  const style = economyStyleOf(state);
  // 口径统一到 industrySpecial 的常量表：以后调家风格只改一处，账本与面板不会各说各话。
  const styleUpkeep = ECONOMY_STYLE_UPKEEP[style];
  const farmRelief = farmUpkeepRelief(state.industries.farm?.level ?? 0);
  const granaryRelief = granaryCostRelief(state.industries.granary?.level ?? 0);
  // 出身（溪州河谷）与家训（厚生）在这里叠加减免，让开局第 4、5 步的选择真正落到账上。
  const houseRelief = houseUpkeepRelief(state);
  upkeep = Math.round(upkeep * lifestyle * styleUpkeep * (1 - farmRelief) * (1 - houseRelief))
    + Math.round(greatClanManagementSurcharge(state) * (1 - granaryRelief));
  const maintenance = totalMaintenanceOf(state);
  // 摊派分两笔：存银越高档位越重（防后期银钱无限堆叠），产业越铺越大越绕不开（规模成本）。
  // 家训「守义」按比例减免摊派。
  const rawLevy = estateLevy(Math.max(0, silverAtStart ?? state.silver), style) + estateScaleLevy(state);
  const levy = Math.round(rawLevy * (1 - houseLevyRelief(state)));
  return { upkeep, maintenance, levy, total: upkeep + maintenance + levy, heads, lifestyle };
}

/**
 * 糊口营生：家中银钱已撑不到下一年用度时，闲置的成年族人会自行出门打短工。
 * 只动「闲置」的人，绝不覆盖玩家已安排的分工；每人只挣回自己的用度，
 * 所以它是「饿不死」的保底阀，而不是「全员闲置」的最优解——
 * 想攒钱、想涨属性，仍然只能靠正经分工与产业。
 */
export function idleLivelihoodIncome(
  state: FamilyState,
  expenseTotal?: number,
  cashOnHand?: number,
): { income: number; workers: FamilyMember[] } {
  const yearly = expenseTotal ?? annualExpense(state).total;
  const cash = cashOnHand ?? state.silver;
  // 还够一年家用就不必惊动族人，避免正常经营时凭空多出一笔钱。
  if (cash >= yearly) return { income: 0, workers: [] };
  const workers = livingMembers(state)
    .filter((member) => member.division === '闲置'
      && !member.inPalace
      && !member.departed
      // 十二岁起就能帮着做轻省活计，少年只算半份工。
      && member.age >= 12
      && member.age <= 55
      && member.role !== '家主'
      && member.role !== '正室')
    .sort((a, b) => b.vitality - a.vitality || a.id - b.id);
  if (!workers.length) return { income: 0, workers };
  // 短工要养家：成人按自己用度的 1.5 倍帮补，半大孩子算七成半，体弱者再少一点。
  const earned = workers.reduce(
    (sum, member) => {
      const share = member.age >= state.adultAge ? 1.5 : 0.75;
      const frail = member.vitality >= 45 ? 1 : 0.85;
      return sum + Math.max(1, Math.round(memberUpkeep(state, member) * share * frail));
    },
    0,
  );
  // 补上窟窿后只留两成周转：挂机能「活着」，但攒不下家业，也涨不了属性。
  const gap = Math.max(0, yearly - cash);
  const income = Math.min(earned, Math.round(gap * 1.2) + 2);
  return { income, workers };
}

/**
 * 体面用度：产业铺得越大，家中排场越足，吃穿用度也跟着水涨船高（上限 ×1.5）。
 * 这是"盛极而衰"的抓手——扩张本身会抬高每年的固定开支。
 */
export function lifestyleMultiplier(state: FamilyState): number {
  const levels = totalIndustryLevels(state);
  return Math.min(1.5, Math.round((1 + levels * 0.03) * 100) / 100);
}

export type DeclineStage = 0 | 1 | 2 | 3;
export const DECLINE_STAGE_LABEL: Record<DeclineStage, string> = { 0: '殷实', 1: '拮据', 2: '危急', 3: '亏空' };
export const DECLINE_STAGE_HINT: Record<DeclineStage, string> = {
  0: '家用充裕，人丁与产业俱安。',
  1: '家用渐紧，需开源节流。',
  2: '积蓄仅够数月，速谋出路。',
  3: '银钱见底，唯有变卖家产、遣散人口。',
};

export function totalIndustryLevels(state: FamilyState): number {
  return (Object.keys(INDUSTRY_DEFS) as IndustryKey[])
    .reduce((sum, key) => sum + (state.industries[key]?.level ?? 0), 0);
}

export interface FinanceSummary {
  income: number;
  expense: AnnualExpense;
  net: number;
  /** 现有积蓄相当于几年家用。 */
  yearsLeft: number;
  stage: DeclineStage;
  stageLabel: string;
}

export function declineStageOf(state: FamilyState, yearsLeft?: number, net?: number): DeclineStage {
  const expense = annualExpense(state);
  const ratio = yearsLeft ?? (expense.total <= 0 ? 99 : state.silver / expense.total);
  const balance = net ?? (state.lastNetBalance ?? 0);
  if (state.silver <= 0 && balance < 0) return 3;
  if (ratio < 0.5) return 2;
  if (ratio < 1 || (state.deficitYears ?? 0) >= 2) return 1;
  return 0;
}

export function financeSummary(state: FamilyState): FinanceSummary {
  const expense = annualExpense(state);
  const income = state.lastAnnualIncome ?? 0;
  const net = state.lastNetBalance ?? income - expense.total;
  const yearsLeft = expense.total <= 0 ? 99 : state.silver / expense.total;
  const stage = declineStageOf(state, yearsLeft, net);
  return { income, expense, net, yearsLeft, stage, stageLabel: DECLINE_STAGE_LABEL[stage] };
}

/**
 * 家族结局分两类：
 * - failure：族灭 / 破产 / 无人执掌门户，出现即封档。
 * - success：把某一条长线（书香、门楣、庙堂）走到顶，出现后给玩家一次「继续经营」的机会。
 *
 * 判定顺序固定为「先失败、后成功」：只要族中已经走到断代或破产，成功结局一律不再判定，
 * 避免出现「债主刚上门、系统还在道贺」的错位。
 */
export type EndingId = 'extinction' | 'ruin' | 'heirless' | 'glory' | 'scholar' | 'power';
export type EndingKind = 'failure' | 'success';

export const ENDING_DEFS: Record<EndingId, { title: string; subtitle: string; body: string; kind: EndingKind }> = {
  extinction: {
    title: '香火断绝',
    subtitle: '族谱翻到最后一页，再无人落笔',
    body: '最后一位族人也已离去。祠堂的香火灭了，族谱停在最后一页空白处——再没有后人能续写这一脉。',
    kind: 'failure',
  },
  ruin: {
    title: '破产抄家',
    subtitle: '产业荡尽，余粮已空',
    body: '田产铺面尽数变卖，仍填不满用度的窟窿。债主上门，族人星散，一世家业就此归零。',
    kind: 'failure',
  },
  heirless: {
    title: '门楣失继',
    subtitle: '府中已无执掌门户之人',
    body: '家主辞世时，府中再无人能接过钥匙与账册。留在族谱上的名字各自散在天涯，这一支的香火从此无人续写。',
    kind: 'failure',
  },
  scholar: {
    title: '书香门第',
    subtitle: '三代金榜，一门笔墨，自此有了来处',
    body: '族学满级、诗礼家学登堂，族中先后三人金榜题名。乡里提起这一门，先说的是「那家的书房」，再说家业。',
    kind: 'success',
  },
  glory: {
    title: '门楣鼎盛',
    subtitle: '五世同堂，家声传至州府',
    body: '宅里五世同堂，势力跨过两千。祠堂前的旗杆换了新的，远处的人家也开始拿这一族当例子教孩子。',
    kind: 'success',
  },
  power: {
    title: '庙堂柱石',
    subtitle: '一门之内，已有人能替这座朝堂说话',
    body: '族中主官位极人臣，圣眷与朝望俱在。奏疏递进宫里，先问的常是「这一族怎么说」。',
    kind: 'success',
  },
};

/** 失败结局清单：出现即封档。 */
export const FAILURE_ENDING_IDS: EndingId[] = ['extinction', 'ruin', 'heirless'];
/** 成功结局清单：出现后玩家可以选择继续经营。 */
export const SUCCESS_ENDING_IDS: EndingId[] = ['scholar', 'glory', 'power'];

/** 判定失败结局；返回 null 表示家族仍在存续。 */
export function checkEnding(state: FamilyState): EndingId | null {
  const living = livingMembers(state);
  if (living.length === 0) return 'extinction';
  // 族人还在世，却全都身在宫墙之内：府中无人能执掌门户，家业照样难以为继。
  if (living.every((member) => member.inPalace)) return 'heirless';
  // 连续五年填不上用度的窟窿，债主就要上门清点家产了
  if ((state.ruinYears ?? 0) >= 5) return 'ruin';
  return null;
}

/**
 * 判定成功结局；返回 null 表示还没走到，或这一条已经领过。
 *
 * 只读状态、不发任何奖励（奖励走 showEnding 之外的常驻结算），因此可以被岁末与界面
 * 反复调用而不会产生副作用。优先级：庙堂 > 书香 > 门楣，与三条线的「稀缺度」一致。
 */
export function checkSuccessEnding(state: FamilyState): EndingId | null {
  // 失败结局优先：族都没了，不能再报喜。
  if (checkEnding(state)) return null;
  const seen = state.successEndingsSeen ?? [];
  const living = livingMembers(state);
  const court = state.court;
  // 庙堂：皇城走到 CE2 权倾朝野 / CE6 九五之尊，或当下就有一位一二品主官且圣眷朝望俱足。
  const powerEnding = Boolean(court?.unlocked) && (
    court?.ending === 'CE2'
    || court?.ending === 'CE6'
    || ((court?.imperialTrust ?? 0) >= 75
      && (court?.courtCapital ?? 0) >= 120
      && living.some((member) => member.officialRank === '一品' || member.officialRank === '二品'))
  );
  if (powerEnding && !seen.includes('power')) return 'power';
  // 书香：族学满级 + 诗礼家学四级 + 累计三人文试中榜。
  const wenExamPassed = state.members.filter((member) => member.examUsed && member.examType === '文试').length;
  const scholarEnding = (state.industries.school?.level ?? 0) >= 5
    && styleLevelOf(state, '诗礼') >= 4
    && wenExamPassed >= 3;
  if (scholarEnding && !seen.includes('scholar')) return 'scholar';
  // 门楣：势力两千 + 在世五代同堂。
  const generations = new Set(living.map((member) => member.generation)).size;
  const gloryEnding = state.influence >= 2000 && generations >= 5;
  if (gloryEnding && !seen.includes('glory')) return 'glory';
  return null;
}

/** 赈济：仅作雪中送炭，且不能连着领。 */
export function reliefAvailable(state: FamilyState): boolean {
  const years = state.reliefYears ?? [];
  if (!years.length) return true;
  return state.year - years[years.length - 1] >= 5;
}

export function applyRelief(state: FamilyState, amount: number): void {
  applyResourceDelta(state, { silver: amount, influence: -4 });
  state.reliefYears = [...(state.reliefYears ?? []), state.year];
  state.eventHistory.unshift(`第${state.year}年，族中求得赈济银 ${amount}，暂解燃眉之急，只是名声也淡了几分。`);
}

/** 日用补贴：家事簿里的固定激励视频栏位，每年只能领一次。 */
export const DAILY_SUBSIDY_LIMIT = 1;
/** 家主行动力：每年最多通过激励视频补充一次，避免无限远行。 */
export const TRAVEL_ACTION_AD_LIMIT = 1;
/** 每次完整观看全局行动力广告的奖励。 */
export const GLOBAL_ACTION_REWARD = 5;
/** 版本更新礼物里的全局行动力点数（一次性，按更新版本只发一次）。 */
export const UPDATE_GIFT_ACTION_POWER = 8;
/** 全局行动力储备上限，避免长期囤积后完全绕过年度资源约束。 */
export const GLOBAL_ACTION_CAP = 20;

/** 补贴数额：够贴补一点家用，但远不够顶掉一整年开销。 */
export function dailySubsidyAmount(state: FamilyState): number {
  // 广告补贴封顶「年家用的 1/4」，防止后期看一条广告就拿几百两、把经济压力彻底抹平。
  const base = Math.max(12, Math.round(subsidyBaseAmount(state) * subsidyDeclineFactor(state)));
  const cap = Math.max(12, dailySubsidyCap(annualExpense(state).total));
  return Math.min(base, cap);
}

/** 补贴定额：家业越厚，族中给的补贴越体面，看广告才划算。 */
const SUBSIDY_STAGE_BONUS: Record<string, number> = {
  开荒: 0,
  尚可: 30,
  盈余: 60,
  盛名: 120,
  显族: 240,
  高门大族: 480,
  名门世族: 900,
};

/** 阶段保底：开局家用极少，若只看比例，补贴会少到没人愿意看广告。 */
const SUBSIDY_STAGE_FLOOR: Record<string, number> = {
  开荒: 80,
  尚可: 160,
  盈余: 260,
  盛名: 380,
  显族: 600,
  高门大族: 1000,
  名门世族: 1800,
};

function subsidyBaseAmount(state: FamilyState): number {
  const upkeep = annualExpense(state).total;
  const tier = familyTier(state.influence);
  const scaled = Math.round(upkeep * 0.5) + (SUBSIDY_STAGE_BONUS[tier] ?? 0);
  return Math.max(SUBSIDY_STAGE_FLOOR[tier] ?? 0, scaled);
}

/** 家道中落时族中无余力，补贴逐级缩水；中兴后自然回到满额。 */
function subsidyDeclineFactor(state: FamilyState): number {
  const stage = state.declineStage ?? 0;
  if (stage >= 3) return 0.4;
  if (stage === 2) return 0.6;
  if (stage === 1) return 0.8;
  return 1;
}

/** 本年已领取的补贴次数，跨年自动归零。 */
export function dailySubsidyClaims(state: FamilyState): number {
  if (state.adClaimYear !== state.year) return 0;
  const claims = state.adClaims ?? 0;
  if (!Number.isFinite(claims)) return 0;
  return Math.max(0, Math.min(DAILY_SUBSIDY_LIMIT, Math.floor(claims)));
}

export function dailySubsidyRemaining(state: FamilyState): number {
  return Math.max(0, DAILY_SUBSIDY_LIMIT - dailySubsidyClaims(state));
}

/** 领取一次日用补贴：在上限之内才发钱。 */
export function claimDailySubsidy(state: FamilyState): { ok: boolean; amount: number; message: string } {
  if (dailySubsidyRemaining(state) <= 0) {
    return { ok: false, amount: 0, message: '本年的日用补贴已经领完了，明年再来。' };
  }
  if (state.adClaimYear !== state.year) {
    state.adClaimYear = state.year;
    state.adClaims = 0;
  }
  const amount = dailySubsidyAmount(state);
  state.adClaims = (state.adClaims ?? 0) + 1;
  applyResourceDelta(state, { silver: amount });
  return { ok: true, amount, message: `日用补贴到账，家中进账 ${amount} 银。` };
}

/** 本年已通过激励视频补充的家主行动力次数，跨年自动归零。 */
export function travelActionAdClaims(state: FamilyState): number {
  if (state.travelActionAdClaimYear !== state.year) return 0;
  const claims = state.travelActionAdClaims ?? 0;
  if (!Number.isFinite(claims)) return 0;
  return Math.max(0, Math.min(TRAVEL_ACTION_AD_LIMIT, Math.floor(claims)));
}

export function travelActionAdRemaining(state: FamilyState): number {
  return Math.max(0, TRAVEL_ACTION_AD_LIMIT - travelActionAdClaims(state));
}

/** 看完一次激励视频，补充一点家主亲自远行动力。 */
export function claimTravelActionByAd(state: FamilyState): { ok: boolean; message: string } {
  if (state.travelActions >= 3) {
    return { ok: false, message: '本年家主行动力已经满了。' };
  }
  if (travelActionAdRemaining(state) <= 0) {
    return { ok: false, message: '本年的行动力补充已经用过了，明年再来。' };
  }
  if (state.travelActionAdClaimYear !== state.year) {
    state.travelActionAdClaimYear = state.year;
    state.travelActionAdClaims = 0;
  }
  state.travelActions = Math.min(3, state.travelActions + 1);
  state.travelActionAdClaims = (state.travelActionAdClaims ?? 0) + 1;
  state.eventHistory.unshift(`第${state.year}年，看完激励广告，家主行动力恢复 1 点。`);
  return { ok: true, message: '家主行动力恢复 1 点，可以继续远行。' };
}

/** 兼容旧版调用：返回历史记录中的全局行动力广告领取次数，不再用于限制广告领取。 */
export function globalActionAdClaims(state: FamilyState): number {
  const claims = state.globalActionAdClaims ?? 0;
  if (!Number.isFinite(claims)) return 0;
  return Math.max(0, Math.floor(claims));
}

/** 全局行动力广告不设年度次数上限；保留该函数供旧版界面或外部调用兼容。 */
export function globalActionAdRemaining(_state: FamilyState): number {
  return Number.POSITIVE_INFINITY;
}

export function globalActionPowerOf(state: FamilyState): number {
  const value = state.globalActionPower;
  return Number.isFinite(value)
    ? Math.max(0, Math.min(GLOBAL_ACTION_CAP, Math.floor(value)))
    : 0;
}

/** 消耗一格全局行动力；调用方应先确认该行动没有更具体的基础行动可用。 */
export function spendGlobalActionPower(state: FamilyState, amount = 1): boolean {
  const cost = Math.max(1, Math.floor(amount));
  const available = globalActionPowerOf(state);
  if (available < cost) return false;
  state.globalActionPower = available - cost;
  return true;
}

/**
 * 更新奖励发的是全局行动力（皇城 / 后宅 / 远行通用、可跨年）。
 * 超出上限的部分直接截断，不溢出囤积；返回实际发放的点数，便于界面如实播报。
 */
export function grantUpdateGiftActionPower(
  state: FamilyState,
  amount = UPDATE_GIFT_ACTION_POWER,
): number {
  const before = globalActionPowerOf(state);
  const room = Math.max(0, GLOBAL_ACTION_CAP - before);
  const granted = Math.min(room, Math.max(0, Math.floor(amount)));
  if (granted > 0) state.globalActionPower = before + granted;
  return granted;
}

/** 看完一次激励视频，获得 5 点可跨系统支配的行动力。 */
export function claimGlobalActionByAd(state: FamilyState): { ok: boolean; message: string } {
  const before = globalActionPowerOf(state);
  if (before + GLOBAL_ACTION_REWARD > GLOBAL_ACTION_CAP) {
    return { ok: false, message: `全局行动力需要先降到 ${GLOBAL_ACTION_CAP - GLOBAL_ACTION_REWARD} 点或以下，才能完整领取 ${GLOBAL_ACTION_REWARD} 点。` };
  }
  state.globalActionPower = before + GLOBAL_ACTION_REWARD;
  state.eventHistory.unshift(`第${state.year}年，看完激励广告，获得全局行动力 ${GLOBAL_ACTION_REWARD} 点。`);
  return { ok: true, message: `全局行动力增加 ${GLOBAL_ACTION_REWARD} 点，可在朝局、后宅或远行中支配使用。` };
}

/** 变卖 / 降级产业：降一级并回收约一半投入，用于家道中落后的救急。 */
export function sellRefund(state: FamilyState, key: IndustryKey): number {
  const industry = state.industries[key];
  if (!industry || industry.level <= 0) return 0;
  const invested = industry.upgradeCost + Math.max(0, industry.level - 1) * 40;
  // P1-家学：商贾 5 级专属「变卖返还 +10%」。
  const commerceMaster = state.household && styleLevelOf(state, '商贾') >= 5 ? 1.1 : 1;
  return Math.max(10, Math.round(invested * 0.5 * commerceMaster));
}

export function sellIndustry(state: FamilyState, key: IndustryKey): { ok: boolean; message: string; refund: number } {
  const industry = state.industries[key];
  if (!industry || industry.level <= 0) {
    return { ok: false, message: `${INDUSTRY_DEFS[key]?.name ?? '产业'}尚未置办，无物可卖。`, refund: 0 };
  }
  const invested = industry.upgradeCost + Math.max(0, industry.level - 1) * 40;
  const refund = sellRefund(state, key);
  industry.level -= 1;
  applyResourceDelta(state, { silver: refund, influence: -Math.max(2, Math.round(invested * 0.06)) });
  const detail = industry.level === 0 ? '被变卖关停' : `降至${industry.level}级`;
  state.eventHistory.unshift(`第${state.year}年，${industry.name}${detail}，换回 ${refund} 银。`);
  return { ok: true, message: `变卖${industry.name}，换回 ${refund} 银。`, refund };
}

/** 大族判定：人口和势力任一项达到规模后，开始进入需要治理的阶段。 */
function isGreatClan(state: FamilyState): boolean {
  return state.year >= 12 && (livingMembers(state).length >= 10 || state.influence >= 800);
}

export const FAMILY_EVENTS: FamilyEvent[] = [
  {
    id: 'tutorial-first-year',
    title: '先理清家账',
    body: '账房把银钱、产业和族人安排摊在案上。先处理一件小家事，熟悉这一年该怎么过。',
    when: (state) => state.introComplete
      && !state.tutorialSkipped
      && !state.tutorialCompleted
      && (state.year === 1 || state.tutorialStep === 5),
    once: true,
    choices: [
      { label: '自己理账', detail: '不花银钱，先把本年的节奏摸清。势力 +2。', influence: 2 },
      { label: '请账房先生', detail: '支付 12 银换取更稳妥的安排。势力 +5。', silver: -12, influence: 5 },
    ],
  },
  {
    id: 'village-scholar',
    title: '族学开课',
    body: '一位落第秀才愿意在族中授课，只求一处安身之所。',
    choices: [
      { label: '延请入族', detail: '支付 20 银，让孩子们从今日开始读书。', silver: -20, influence: 6, culture: 3, target: 'all' },
      { label: '暂且观望', detail: '暂不花钱，但错过这一轮启蒙。', influence: 1 },
    ],
  },
  {
    id: 'river-flood',
    title: '春水漫田',
    body: '河水突然上涨，良田和粮仓都面临损失。',
    choices: [
      { label: '开仓赈济', detail: '家族声望提高，但要拿出 30 银。', silver: -30, influence: 12 },
      { label: '加固堤岸', detail: '投入 15 银，良田今年不会减产。', silver: -15, influence: 4 },
      { label: '听天由命', detail: '省下眼前的钱，势力暂时受损。', influence: -8 },
    ],
  },
  {
    id: 'travel-merchant',
    title: '远客来访',
    body: '一位来自北地的商旅愿意交换见闻，也带来了一笔小生意。',
    choices: [
      { label: '以礼相待', detail: '花 5 银结交，换来 40 银的货路。', silver: 35, jade: -1, influence: 5 },
      { label: '请他讲一段北地见闻', detail: '不花钱，但族人获得见识。', insight: 4, target: 'all' },
    ],
  },
  {
    id: 'family-birthday',
    title: '孩子抓周',
    body: '家中幼儿到了抓周之日，族人都在猜他会走上哪一条路。',
    choices: [
      { label: '书卷', detail: '文才永久 +5。', culture: 5, influence: 3, target: 'random' },
      { label: '木弓', detail: '武艺永久 +5，体魄 +2。', martial: 5, vitality: 2, target: 'random' },
      { label: '算盘', detail: '见识永久 +5，往后经商更稳。', insight: 5, influence: 2, target: 'random' },
      { label: '药草', detail: '体魄永久 +5，并获得 1 份药材。', vitality: 5, medicine: 1, target: 'random' },
      { label: '棋子', detail: '天资永久 +5，见识 +2。', insight: 2, talent: 5, influence: 2, target: 'random' },
      { label: '画笔', detail: '文才永久 +3，见识 +3。', culture: 3, insight: 3, target: 'random' },
    ],
  },
  {
    id: 'official-crisis',
    title: '仕途风声',
    body: '族中官员收到一封匿名信，若处理不当，可能牵连家族名声。',
    when: (state) => livingMembers(state).some((member) => member.officialRank),
    choices: [
      { label: '托人查清', detail: '花 15 银，保住官声。', silver: -15, influence: 8 },
      { label: '闭门自守', detail: '不花钱，但名望暂时下降。', influence: -5 },
    ],
  },
  {
    id: 'exam-invitation',
    title: '贡院发来名册',
    body: '地方贡院提前发来名册，族中读书人可以先去听讲，再决定是否参加科举。',
    choices: [
      { label: '送去听讲', detail: '花 12 银，随机一位族人获得文才与见识。', silver: -12, culture: 3, insight: 1, influence: 3, target: 'random' },
      { label: '留在族学苦读', detail: '不花钱，全族获得少量文才。', culture: 2, target: 'all' },
    ],
  },
  {
    id: 'palace-edict',
    title: '宫中选秀诏',
    body: '新诏传到乡里，适龄女眷可以先入册待选，但入宫后将与家族生育安排分开。',
    when: (state) => livingMembers(state).some((member) => member.gender === '女' && member.age >= 18 && member.age <= 30 && !member.spouseId && member.role !== '正室'),
    choices: [
      { label: '登记入册', detail: '提升一位女性族人的见识，为下一次选秀做准备。', insight: 4, influence: 2, target: 'random' },
      { label: '暂不入册', detail: '守住家族内部的婚配与生育安排。', vitality: 2, target: 'all' },
    ],
  },
  {
    id: 'harvest',
    title: '秋收入仓',
    body: '今年雨水得宜，田里的谷物长势喜人，正是决定如何处置收成的时候。',
    choices: [
      { label: '优先入仓', detail: '花 8 银修缮粮仓，今冬更稳妥。', silver: -8, influence: 8 },
      { label: '趁价出售', detail: '立即换得 28 银，但家族声望只略有增长。', silver: 28, influence: 2 },
      { label: '分给乡邻', detail: '少赚一些钱，却能积累乡里口碑。', influence: 14 },
    ],
  },
  {
    id: 'shop-thief',
    title: '商铺失窃',
    body: '南街铺面夜里遭了贼，掌柜拿不准是内部疏忽还是外来盗匪。',
    choices: [
      { label: '报官追查', detail: '花 15 银查清来路，保住商铺名声。', silver: -15, influence: 10 },
      { label: '私下赔付', detail: '花 25 银安抚客商，避免事情扩大。', silver: -25, influence: 4 },
      { label: '自行整顿', detail: '不花钱，但短期内商铺收益受影响。', influence: -8 },
    ],
  },
  {
    id: 'illness',
    title: '族人染病',
    body: '入冬后有族人染上时疫，需要尽快决定是否动用药材和银钱。',
    choices: [
      { label: '开药救治', detail: '消耗 1 份药材与银钱，降低本年病故风险。', silver: -12, medicine: -1, vitality: 5, target: 'random' },
      { label: '请医坐诊', detail: '支付 30 银，让医馆和族学一起受益。', silver: -30, vitality: 8, culture: 2, target: 'all' },
      { label: '静养观察', detail: '节省开支，但可能留下体魄损耗。', vitality: -3, target: 'random' },
    ],
  },
  {
    id: 'accident',
    title: '意外惊变',
    body: '族人在劳作或出行时遭遇意外，伤势并不致命，但需要及时处置。',
    choices: [
      { label: '请医救治', detail: '消耗 1 份药材与 18 银，避免留下长期伤势。', silver: -18, medicine: -1, vitality: 6, target: 'random' },
      { label: '静养一季', detail: '不花药材，但会暂时停下分工并损失少量体魄。', vitality: -4, target: 'random' },
      { label: '强撑做事', detail: '保住眼前事务，但可能让伤势拖到下一年。', vitality: -8, influence: -3, target: 'random' },
    ],
  },
  {
    id: 'neighbor-dispute',
    title: '邻里田界争端',
    body: '河道改道后，邻里两家都说新露出的田地属于自己。',
    choices: [
      { label: '请长者调解', detail: '花 6 银换取体面和解。', silver: -6, influence: 8 },
      { label: '据理力争', detail: '可能保住田界，也可能损伤乡里关系。', influence: 5 },
      { label: '退让一步', detail: '损失眼前利益，但为家族留下宽厚名声。', silver: -10, influence: 12 },
    ],
  },
  {
    id: 'deep-mountain',
    title: '深山奇遇',
    body: '远行族人在山中遇见一座废弃石室，里面既有灵药，也有难以判断的机关。',
    choices: [
      { label: '谨慎取药', detail: '获得 2 份药材，族人平安归来。', medicine: 2, influence: 4 },
      { label: '冒险探室', detail: '有机会获得宝物，也可能损失体魄。', martial: 3, insight: 3, target: 'random' },
      { label: '记下位置', detail: '不取眼前之物，为日后留下线索。', insight: 4, target: 'random' },
    ],
  },
  {
    id: 'orphan-at-gate',
    title: '孤儿叩门',
    body: '逃荒路上，一名失去双亲的孩子来到祖屋门前。收留他会增加家族负担，却也可能留下真正的族人。',
    choices: [
      { label: '收留入族', detail: '花 12 银置办衣食，收为养子，获得一名幼年族人。', silver: -12, influence: 10 },
      { label: '请乡邻照看', detail: '花 4 银托付给乡里，留下仁厚名声。', silver: -4, influence: 5 },
      { label: '婉拒此事', detail: '不增加负担，但家族声望下降。', influence: -6 },
    ],
  },
  {
    id: 'official-visit',
    title: '州府来访',
    body: '州府官员巡视乡里，愿意为守规矩、肯担责的家族留下名册评语。',
    choices: [
      { label: '设宴接待', detail: '花 24 银维护礼数，官府关系和家族声望都会提升。', silver: -24, influence: 18 },
      { label: '据实陈情', detail: '不铺张花费，若族中有官员则可获得额外声望。', influence: 8 },
      { label: '闭门不见', detail: '避开应酬，但容易被视为不合群。', influence: -10 },
    ],
  },
  {
    id: 'neighbor-marriage',
    title: '邻族求亲',
    body: '附近家族递来婚书，愿以一段正式联姻换取互市与互助。',
    choices: [
      { label: '允诺联姻', detail: '花 5 玉简置办婚书，换取长期人脉与势力。', jade: -5, influence: 22 },
      { label: '先互市往来', detail: '花 10 银试探关系，不急着牵涉婚姻。', silver: -10, influence: 8 },
      { label: '婉拒求亲', detail: '守住家族安排，不额外增加关系负担。', influence: 2 },
    ],
  },
  {
    id: 'war-migration',
    title: '边地烽烟',
    body: '北方战事传来，商路和粮价都开始波动，家族必须先做取舍。',
    choices: [
      { label: '囤粮避险', detail: '花 40 银储备粮食，今后两年受灾影响降低。', silver: -40, influence: 12 },
      { label: '护送商路', detail: '让习武族人护送商队，可能换来银钱和势力。', silver: 35, influence: 8 },
      { label: '迁入城郭', detail: '花费 20 银保全族人，暂时放弃部分田产。', silver: -20, influence: -2 },
    ],
  },
  {
    id: 'ancestral-hall',
    title: '祖祠漏雨',
    body: '祖祠年久失修，一场雨后梁下滴水不断。族人议论，是倾力翻修，还是先补眼前的漏洞。',
    when: (state) => state.year >= 3,
    choices: [
      { label: '出银翻修', detail: '拿出 40 银重修祖祠，全族品行 +2，势力 +16。', silver: -40, influence: 16, morality: 2, target: 'all' },
      { label: '只补漏处', detail: '花 12 银补瓦固梁，先把屋子稳住。', silver: -12, influence: 6 },
      { label: '暂且不动', detail: '省下银钱，却难免被人说薄待先人。', influence: -3 },
    ],
  },
  {
    id: 'genealogy-revision',
    title: '族谱写满',
    body: '旧谱已经写满，新添的族人与婚配都无处置笔，续修一事拖不得太久。',
    when: (state) => state.year >= 5,
    choices: [
      { label: '延请先生续修', detail: '花 20 银请先生重抄装帧，全族文才 +1，势力 +12。', silver: -20, influence: 12, culture: 1, target: 'all' },
      { label: '自家抄录', detail: '不花银钱，由族中读书人自行誊抄，全族文才 +2。', culture: 2, target: 'all' },
      { label: '押后再议', detail: '续谱之事暂且搁置，族中难免怨言。', influence: -4 },
    ],
  },
  {
    id: 'peddler-medicine',
    title: '游方郎中',
    body: '一位游方郎中在村口摆摊，药箱里药材齐整，只是要价不低。',
    choices: [
      { label: '买下整箱药材', detail: '花 16 银买下药箱，得药材 2 份，势力 +2。', silver: -16, medicine: 2, influence: 2 },
      { label: '请他为族人诊脉', detail: '花 22 银请郎中过府，全族体魄 +4。', silver: -22, vitality: 4, target: 'all' },
      { label: '婉言谢过', detail: '不花银钱，只留一份人情。', influence: 1 },
    ],
  },
  {
    id: 'silkworm-looms',
    title: '蚕桑新利',
    body: '邻县蚕桑正盛，有人劝族中女眷也置机织绸，只是本钱不轻。',
    choices: [
      { label: '置办织机', detail: '花 18 银置办织机，家中多一条进项。', silver: -18, influence: 10 },
      { label: '先学手艺', detail: '暂不置办产业，先让族人学会这门手艺。', insight: 2, target: 'all' },
      { label: '只作自家穿用', detail: '不图外利，只求冬衣厚实，全族体魄 +1。', vitality: 1, target: 'all' },
    ],
  },
  {
    id: 'drought',
    title: '赤地百里',
    body: '入夏无雨，田土龟裂，今年的收成眼看无着。',
    choices: [
      { label: '掘井引水', detail: '花 26 银掘井引水，全族体魄 +1，势力 +10。', silver: -26, influence: 10, vitality: 1, target: 'all' },
      { label: '籴米平粜', detail: '拿出 34 银买米平粜，乡里称颂。', silver: -34, influence: 16 },
      { label: '设坛祈雨', detail: '花 8 银设坛祈雨，聊安人心。', silver: -8, influence: 4 },
      { label: '听天由命', detail: '不救灾荒，全族体魄 -2，势力 -10。', influence: -10, vitality: -2, target: 'all' },
    ],
  },
  {
    id: 'locust-plague',
    title: '蝗过田野',
    body: '蝗虫自东而来，遮天蔽日，田里的青苗一夜之间所剩无几。',
    choices: [
      { label: '举族扑蝗', detail: '花 10 银并全族上阵，全族体魄 -1，势力 +12。', silver: -10, influence: 12, vitality: -1, target: 'all' },
      { label: '出钱雇工', detail: '花 24 银雇人扑蝗，族中少受劳苦。', silver: -24, influence: 8 },
      { label: '焚香避蝗', detail: '只焚香祷祝，任由虫过，全族体魄 -1，势力 -6。', influence: -6, vitality: -1, target: 'all' },
    ],
  },
  {
    id: 'bandit-road',
    title: '商路匪警',
    body: '商路近来不太平，有匪徒专挑殷实人家下手，族中商队不敢轻出。',
    when: (state) => state.influence >= 120,
    choices: [
      { label: '结寨自保', detail: '花 30 银结寨练丁，全族武艺 +2，势力 +14。', silver: -30, influence: 14, martial: 2, target: 'all' },
      { label: '贿赂买路', detail: '花 18 银买一条平安路，却难免被人看轻。', silver: -18, influence: -2 },
      { label: '绕道远行', detail: '绕远路反而做成几笔生意，势力略损。', silver: 8, influence: -4 },
    ],
  },
  {
    id: 'jade-mine',
    title: '山开玉脉',
    body: '族人在山中凿出玉脉，只是采玉要下大本钱，也得担几分风险。',
    when: (state) => state.influence >= 300,
    choices: [
      { label: '合资开采', detail: '投入 40 银合资开采，得玉简 6 枚，势力 +12。', silver: -40, jade: 6, influence: 12 },
      { label: '转卖矿权', detail: '把矿权让与他人，换得 60 银。', silver: 60, influence: 4 },
      { label: '封存待时', detail: '暂不开采，只把方位记下，留待后人。', insight: 3, target: 'all' },
    ],
  },
  {
    id: 'gambling-relative',
    title: '族人嗜赌',
    body: '有族人在镇上赌坊输了不少，债主已经找上门来。',
    when: (state) => livingMembers(state).length >= 5,
    choices: [
      { label: '严加管教', detail: '当众责罚并立下家规，全族品行 +2，势力 +6。', influence: 6, morality: 2, target: 'all' },
      { label: '代为偿还', detail: '拿出 28 银替他还债，只求息事宁人。', silver: -28, influence: -2 },
      { label: '逐出族门', detail: '将他逐出族门，以正家声，但乡里议论不休。', influence: -8 },
    ],
  },
  {
    id: 'noble-visit',
    title: '贵人借宿',
    body: '一位京中贵人取道过境，随行仪仗浩荡，乡里都在看哪一家敢出面接待。',
    when: (state) => state.influence >= 200,
    choices: [
      { label: '倾力款待', detail: '花 36 银倾力款待，贵人离去时留下一句称许。', silver: -36, influence: 26 },
      { label: '以礼相待', detail: '花 12 银备一席便饭，不失礼数。', silver: -12, influence: 10 },
      { label: '闭门谢客', detail: '闭门不见，事后难免被人议论。', influence: -12 },
    ],
  },
  {
    id: 'wet-nurse',
    title: '乳母之选',
    body: '家中幼儿体弱，长辈提议雇一位乳母，也有人主张自家哺育。',
    when: (state) => livingMembers(state).some((member) => member.age <= 1),
    choices: [
      { label: '雇请乳母', detail: '花 10 银雇请乳母，全族体魄 +2。', silver: -10, vitality: 2, target: 'all' },
      { label: '自家哺育', detail: '辛劳换得体面，全族体魄 -1，势力 +3。', influence: 3, vitality: -1, target: 'all' },
      { label: '托付姻亲', detail: '花 4 银托付姻亲照看，两家往来更密。', silver: -4, influence: 6 },
    ],
  },
  {
    id: 'exam-scandal',
    title: '科场风波',
    body: '科场传出舞弊风声，族中应考的子弟被点了名，必须尽快拿个主意。',
    when: (state) => livingMembers(state).some((member) => member.officialRank || member.examPreparationYear),
    choices: [
      { label: '出银打点', detail: '花 30 银上下打点，把风声压下去。', silver: -30, influence: 6 },
      { label: '据实申辩', detail: '据实申辩，随机一位族人文才 +3，势力 +4。', culture: 3, influence: 4, target: 'random' },
      { label: '令其弃考', detail: '令他弃考避风头，随机一位族人文才 -2。', culture: -2, influence: -6, target: 'random' },
    ],
  },
  {
    id: 'emergency-house-fire',
    title: '夜半走水',
    body: '夜半风紧，厨房火星卷上偏屋，火势已经逼近粮仓与族谱。此时先救人、先救家产还是先保祖宗名物，三者不能同时做到。',
    urgency: 'urgent',
    once: true,
    when: (state) => state.year >= 4
      && livingMembers(state).length >= 3
      && ((state.industries.farm?.level ?? 0) > 0
        || (state.industries.shop?.level ?? 0) > 0
        || (state.industries.granary?.level ?? 0) > 0),
    choices: [
      {
        label: '调水救火',
        detail: '花 24 银组织全族救火，尽量保住家产；忙乱中所有人都要受些劳累。',
        silver: -24,
        influence: 10,
        vitality: -1,
        target: 'all',
        followUp: { years: 1, text: '走水后的梁柱与屋瓦需要重新修缮，账房又支出 18 银。', silver: -18, influence: -2 },
      },
      {
        label: '拆墙断火',
        detail: '花 8 银拆掉连屋，牺牲一间偏屋换取主屋平安；家中读书与账房也会被打乱。',
        silver: -8,
        influence: 4,
        culture: -1,
        target: 'all',
        followUp: { years: 1, text: '拆墙留下的空缺让家中修缮拖了一年，族里仍需补贴 8 银。', silver: -8 },
      },
      {
        label: '先救族谱与祖像',
        detail: '花 2 枚玉简和 12 银抢救宗谱、祖像与账册，家声保住，但产业损失难免。',
        silver: -12,
        jade: -2,
        influence: 14,
        culture: 2,
        target: 'all',
      },
      {
        // 无银钱时的保底选项：把「人命优先」写成真正付得起的代价，
        // 避免内库见底时这件急事变成死局。
        label: '先撤出族人',
        detail: '不花银钱，先把人撤到院外；火势蔓延，家声受损，全族也要累上一场。',
        influence: -10,
        vitality: -1,
        target: 'all',
        followUp: {
          years: 1,
          text: '被火燎过的偏屋拖了一年才补上，邻里议论未歇，家族声势再减。',
          influence: -4,
        },
      },
    ],
  },
  {
    id: 'emergency-child-lost',
    title: '幼子失踪',
    body: '家中年幼的孩子在赶集日走失，门房说看见过一个陌生脚夫在附近徘徊。天黑前若找不回来，事情就不只是孩子贪玩。',
    urgency: 'urgent',
    once: true,
    when: (state) => state.year >= 3 && livingMembers(state).some((member) => member.age <= 12),
    choices: [
      {
        label: '立刻搜山寻人',
        detail: '花 20 银发动乡邻和脚夫寻找，孩子会累上一阵，但找回的机会最大。',
        silver: -20,
        influence: 8,
        vitality: -1,
        target: 'random',
        followUp: { years: 1, text: '孩子受惊后夜里不安，需要额外请人照看，花去 6 银。', silver: -6, target: 'random', vitality: -1 },
      },
      {
        label: '托乡绅递话',
        detail: '花 8 银请乡绅出面传话，动静小一些，但会给对方留下讨价还价的余地。',
        silver: -8,
        influence: 2,
        target: 'random',
        followUp: { years: 2, text: '乡绅的人情要还，族中在两年后送出一份 10 银的谢礼。', silver: -10 },
      },
      {
        label: '封锁消息',
        detail: '不惊动外人，暂时保住家声；若孩子迟迟不归，家中人心与品行都会受损。',
        influence: -10,
        morality: -2,
        target: 'all',
        followUp: { years: 1, text: '失踪旧事在乡里重新被提起，家族还要花 5 银安抚邻里。', silver: -5, influence: -4 },
      },
    ],
  },
  {
    id: 'emergency-granary-mold',
    title: '粮仓返潮',
    body: '连日阴雨，粮仓墙角返潮，底层粮袋已经发出霉味。若现在不开仓清理，到了冬天全族都可能吃到坏粮。',
    urgency: 'urgent',
    once: true,
    when: (state) => state.year >= 4 && (state.industries.granary?.level ?? 0) > 0,
    choices: [
      {
        label: '开仓清理',
        detail: '花 10 银把受潮粮食挑出，损失一部分存粮，但能保住家中信誉。',
        silver: -10,
        influence: 6,
        followUp: { years: 1, text: '清出的坏粮需要重新补齐，账房来年少收一笔进项。', silver: -10 },
      },
      {
        label: '熏蒸封仓',
        detail: '花 18 银并消耗 1 份药材熏蒸粮仓，处理彻底但会耽误一季周转。',
        silver: -18,
        medicine: -1,
        influence: 8,
        followUp: { years: 1, text: '熏蒸后的粮仓需要复检，来年仍要花 8 银雇人看护。', silver: -8 },
      },
      {
        label: '混粮继续用',
        detail: '先把霉粮混入好粮，省下眼前开支；若家中体弱者多，后患会更明显。',
        influence: -12,
        vitality: -2,
        target: 'all',
        followUp: { years: 1, text: '霉粮引发的腹病没有立刻消失，药材库存少了 1 份。', medicine: -1, influence: -4 },
      },
    ],
  },
  {
    id: 'emergency-official-impeachment',
    title: '弹章压门',
    body: '族中入仕者被同僚递了弹章，罪名不算坐实，却足以让家族的账册、婚姻和往来都被翻出来查。现在的处理决定，会影响明年的仕途。',
    urgency: 'urgent',
    once: true,
    when: (state) => state.year >= 5
      && (state.influence >= 160 || livingMembers(state).some((member) => Boolean(member.officialRank))),
    choices: [
      {
        label: '呈证自辩',
        detail: '花 18 银整理证据，正面回应弹章；若证据站得住，家声反而更稳。',
        silver: -18,
        influence: 14,
        culture: 2,
        target: 'random',
        followUp: { years: 1, text: '弹章虽暂时压下，仍有一轮复核要应付，族中再花 8 银打点文书。', silver: -8, influence: 4 },
      },
      {
        label: '请同年作保',
        detail: '花 2 枚玉简请旧日同年联名作保，短期稳住局面，但会欠下一笔人情。',
        jade: -2,
        influence: 8,
        followUp: { years: 2, text: '当年作保的人情到了偿还的时候，家族声望与银钱都要给出回报。', silver: -12, influence: -3 },
      },
      {
        label: '暂退避嫌',
        detail: '不与弹章硬顶，先让族中官员退到幕后；官声保守，朝中势力会暂时下降。',
        influence: -12,
        morality: 2,
        target: 'all',
        followUp: { years: 1, text: '退避让朝中关系冷了一层，来年需要重新经营旧交。', influence: -6 },
      },
    ],
  },
  {
    id: 'emergency-shop-collapse',
    title: '商路断供',
    body: '南街商铺的货路突然断了，几家供货商同时要求现银结算。若停业，伙计和客商会散；若硬撑，家底可能被一季拖空。',
    urgency: 'urgent',
    once: true,
    when: (state) => state.year >= 5 && (state.industries.shop?.level ?? 0) > 0,
    choices: [
      {
        label: '保住伙计',
        detail: '花 25 银发足工钱、稳住铺面，先保住熟手和信誉。',
        silver: -25,
        influence: 8,
        followUp: { years: 1, text: '货路恢复得比预想慢，铺面又花去 12 银补齐旧账。', silver: -12 },
      },
      {
        label: '停业避风',
        detail: '暂时关门，不再把银钱投进断掉的货路，但家族声望会受损。',
        influence: -4,
        followUp: { years: 1, text: '停业后的老客重新回来，商铺恢复周转并带回 20 银。', silver: 20, influence: 5 },
      },
      {
        label: '趁乱囤货',
        detail: '花 40 银低价收货，赌货路在两年内恢复；赌赢有回报，赌输只剩积压。',
        silver: -40,
        followUp: { years: 2, text: '当年的囤货终于遇上好价，除去损耗后换回 70 银，但商路名声仍需慢慢修复。', silver: 70, influence: -5 },
      },
    ],
  },
  {
    id: 'emergency-village-plague',
    title: '乡里时疫',
    body: '邻村有人突然高热不退，乡里开始传言是时疫。此事尚未烧到家门，却已经有人来求药、求粮，家族不能只看自家门槛。',
    urgency: 'urgent',
    once: true,
    when: (state) => state.year >= 6
      && livingMembers(state).length >= 6
      && state.medicine <= 1,
    choices: [
      {
        label: '隔离病患',
        detail: '花 16 银搭棚隔离，尽量把病势挡在门外；全族也要付出劳累。',
        silver: -16,
        influence: 10,
        vitality: -1,
        target: 'all',
        followUp: { years: 1, text: '隔离棚拆除后仍需清理旧物，族里再花 6 银收尾。', silver: -6, influence: 4 },
      },
      {
        label: '开仓施药',
        detail: '花 24 银并耗去 1 份药材救治乡邻，最能积累口碑，但库存会见底。',
        silver: -24,
        medicine: -1,
        influence: 18,
      },
      {
        label: '闭门自保',
        detail: '不向外伸手，家中眼下最省事；乡里会记住这份冷淡，全族也难免惴惴不安。',
        influence: -14,
        vitality: -3,
        target: 'all',
        followUp: { years: 1, text: '乡里对家族的冷眼尚未散去，下一年仍少有商旅愿意上门。', influence: -6 },
      },
    ],
  },
  // ===== 大族事件包：人口和势力起来后，家族内部的治理本身会变成新的玩法 =====
  {
    id: 'great-clan-branch-council',
    title: '旁支争席',
    body: '族谱越写越长，旁支开始要求参与分红、祭祀和继承议事。若仍把他们当成只会领用度的人，下一次争执就会直接落到家门口。',
    major: true,
    urgency: 'urgent',
    when: (state) => isGreatClan(state) && state.year % 5 === 0,
    choices: [
      {
        label: '按族规分账',
        detail: '拿出 28 银按房分配，先把旁支的怨气化开；全族品行 +1，势力 +14。两年后还要继续补贴。',
        silver: -28,
        influence: 14,
        morality: 1,
        target: 'all',
        followUp: { years: 2, text: '当年分账留下的规矩被旁支认可，族里又拿出 12 银维持各房往来。', silver: -12, influence: 4 },
      },
      {
        label: '设旁支议事席',
        detail: '花 10 银给旁支一个正式位置，族中见识 +1，势力 +8；三年后需要继续维护这套议事安排。',
        silver: -10,
        influence: 8,
        insight: 1,
        target: 'all',
        followUp: { years: 3, text: '旁支议事席开始真正运转，族里花 16 银补贴记录、祭祀和调解。', silver: -16, influence: 6 },
      },
      {
        label: '压下争议',
        detail: '省下眼前的钱，但全族品行 -2、势力 -16；一年后旁支还会再来讨说法。',
        influence: -16,
        morality: -2,
        target: 'all',
        followUp: { years: 1, text: '旁支把旧账重新翻出来，家族势力再降 10。', influence: -10 },
      },
    ],
  },
  {
    id: 'great-clan-heir-dispute',
    title: '继承人争衡',
    body: '家中已经有不止一位成年继承候选，长辈、正室和各房都在试探下一任家主。拖得越久，族人越会把家产和亲疏看成一回事。',
    major: true,
    urgency: 'urgent',
    when: (state) => isGreatClan(state)
      && state.year >= 16
      && eligibleHeirs(state).filter((member) => member.age >= state.adultAge).length >= 2
      && state.year % 7 === 2,
    choices: [
      {
        label: '立嫡定序',
        detail: '立即定下继承顺序，势力 +18、全族文才 +2；落选的一房会在两年后提出新的要求。',
        influence: 18,
        culture: 2,
        target: 'all',
        followUp: { years: 2, text: '落选的一房要求给出明确安置，家族势力再降 6。', influence: -6 },
      },
      {
        label: '分房安置',
        detail: '拿出 36 银为各房安排产业和住处，势力 +8；两年后还要补贴分出去的门户。',
        silver: -36,
        influence: 8,
        followUp: { years: 2, text: '分出去的门户尚未站稳，家族又拨出 18 银帮他们过冬。', silver: -18, influence: 4 },
      },
      {
        label: '留待再看',
        detail: '暂不表态，省下眼前支出，但势力 -16；一年后争执会进一步扩大。',
        influence: -16,
        followUp: { years: 1, text: '继承顺序迟迟没有定论，各房公开争执，势力再降 10。', influence: -10 },
      },
    ],
  },
  {
    id: 'great-clan-account-audit',
    title: '账房查账',
    body: '家族产业越铺越开，账房先生发现各房私下借支、货款拖欠和祭祀开销混在一起。账目再不理清，表面上的富足很快就会变成一笔笔说不清的亏空。',
    major: true,
    urgency: 'urgent',
    when: (state) => isGreatClan(state)
      && state.year >= 18
      && totalIndustryLevels(state) >= 4
      && state.year % 9 === 0,
    choices: [
      {
        label: '开账清查',
        detail: '花 32 银彻底清点产业和各房账目，全族见识 +2，势力 +16。',
        silver: -32,
        influence: 16,
        insight: 2,
        target: 'all',
      },
      {
        label: '改换账房',
        detail: '花 14 银请新人接手，势力 +5；一年后还要花钱补齐旧账。',
        silver: -14,
        influence: 5,
        followUp: { years: 1, text: '新账房接手后发现旧账缺口，家族又支出 12 银补录凭据。', silver: -12 },
      },
      {
        label: '遮掩亏空',
        detail: '先把问题压下去，省下眼前开支，但全族品行 -2、势力 -18；两年后会出现更大的缺口。',
        influence: -18,
        morality: -2,
        target: 'all',
        followUp: { years: 2, text: '被压下的账目终于对不上，家族补亏 30 银，势力再降 10。', silver: -30, influence: -10 },
      },
    ],
  },
  {
    id: 'great-clan-granary-crisis',
    title: '大族粮价',
    body: '家中人口一多，粮价稍有波动就会影响全族。今春粮商抬价，乡里也来求助，账房问是先保族人，还是先保银钱。',
    major: true,
    urgency: 'urgent',
    when: (state) => isGreatClan(state)
      && livingMembers(state).length >= 14
      && state.year >= 15
      && state.year % 11 === 4,
    choices: [
      {
        label: '开仓济人',
        detail: '花 40 银开仓平价供粮，全族体魄 +1，势力 +18；名声起来后，往后的人情往来也会增加。',
        silver: -40,
        influence: 18,
        vitality: 1,
        target: 'all',
        followUp: { years: 2, text: '当年的施粮让乡里记住了家族，族里再花 12 银维护这份人情。', silver: -12, influence: 6 },
      },
      {
        label: '高价购粮',
        detail: '花 65 银把粮食买回家，只保住本族人的口粮，势力 +8。',
        silver: -65,
        influence: 8,
      },
      {
        label: '只保各房',
        detail: '优先把粮食留给族内各房，省下外部开支，但全族体魄 -2、势力 -20。',
        influence: -20,
        vitality: -2,
        target: 'all',
        followUp: { years: 1, text: '乡里对家族的冷眼尚未散去，下一年势力再降 8。', influence: -8 },
      },
    ],
  },
  // ===== 家道中落事件包：仅在兴衰阶段触发，是压力线的主要剧情载体 =====
  {
    id: 'decline-thrift',
    title: '裁减月例',
    body: '账房把这一年的流水摊在桌上：进项还是那么多，人口却比去年多了几口。管事的低声问，要不要把各房的月例减一减。',
    decline: 1,
    when: (state) => (state.declineStage ?? 0) >= 1,
    choices: [
      { label: '全族裁减', detail: '紧缩月例，省下 15 银，族中难免怨言。', silver: 15, influence: -4, vitality: -1, target: 'all' },
      { label: '只减旁支', detail: '各房不动，只裁旁支用度，省下 10 银，难免有人说闲话。', silver: 10, influence: -6 },
      { label: '照旧撑着', detail: '体面要紧，一分不减，全族品行 +2、势力 +5。', influence: 5, morality: 2, target: 'all' },
    ],
  },
  {
    id: 'decline-gossip',
    title: '邻里议论',
    body: '溪州河谷的乡邻近来在背后议论沈家的排场不如从前了，连祠堂前的石阶都许久没人冲洗。',
    decline: 1,
    when: (state) => (state.declineStage ?? 0) >= 1,
    choices: [
      { label: '闭门谢客', detail: '不与人争，省下开销，势力 -3。', influence: -3 },
      { label: '设宴遮掩', detail: '花 12 银摆一桌，把话头压下去，势力 +8。', silver: -12, influence: 8 },
      { label: '坦然承认', detail: '坦言家中拮据，乡邻反倒称其诚实，全族品行 +1。', morality: 1, target: 'all' },
    ],
  },
  {
    id: 'decline-marriage-off',
    title: '媒人却步',
    body: '往年踏破门槛的媒人今年来得少了。有人直言：家底薄了，好人家总要掂量掂量。',
    decline: 1,
    when: (state) => (state.declineStage ?? 0) >= 1
      && state.members.some((m) => m.alive && !m.departed && !m.spouseId && m.age >= state.adultAge),
    choices: [
      { label: '厚礼相请', detail: '花 16 银托媒人再走一趟，势力 +6。', silver: -16, influence: 6 },
      { label: '暂缓议亲', detail: '先顾眼前生计，全族品行 +1。', morality: 1, target: 'all' },
    ],
  },
  {
    id: 'decline-pawn',
    title: '典当首饰',
    body: '正室取下陪嫁的一支银钗，推到你面前：「先当了吧，家里等着米下锅。」',
    decline: 2,
    when: (state) => (state.declineStage ?? 0) >= 2,
    choices: [
      { label: '当掉首饰', detail: '换回 20 银，正室心中酸楚，全族体魄 -1。', silver: 20, vitality: -1, target: 'all' },
      { label: '变卖宝物', detail: '拿一件宝物换钱，得 34 银。', silver: 34, jade: -1 },
      { label: '咬牙不典', detail: '宁可清粥小菜，也不动她的嫁妆，全族品行 +2。', morality: 2, target: 'all' },
    ],
  },
  {
    id: 'decline-credit',
    title: '赊账度日',
    body: '南街的米铺肯赊，但开春要加息还。掌柜提笔等着你回话。',
    decline: 2,
    when: (state) => (state.declineStage ?? 0) >= 2,
    choices: [
      { label: '先赊后还', detail: '赊得 28 银米粮，势力 -5，来年终究要还。', silver: 28, influence: -5 },
      { label: '现钱买贵粮', detail: '只买得起半担，全族体魄 -1。', vitality: -1, target: 'all' },
    ],
  },
  {
    id: 'decline-hungry-child',
    title: '粥少人多',
    body: '锅里只剩半锅清粥，孩子们端着碗站在灶边，谁也没有先动，只看着你。',
    decline: 2,
    when: (state) => (state.declineStage ?? 0) >= 2 && state.members.some((m) => m.alive && !m.departed && m.age <= state.adultAge),
    choices: [
      { label: '先给年幼的', detail: '孩子吃饱，长辈归咎自身，全族品行 +2，成年族人势力 -2。', morality: 2, influence: -2 },
      { label: '全族均分', detail: '人人半饱，共渡难关，全族体魄 -1、品行 +1。', vitality: -1, morality: 1, target: 'all' },
    ],
  },
  {
    id: 'decline-sell-land',
    title: '田产变卖',
    body: '牙行的人又来问价，说溪畔那几亩水田正是好价钱，只要肯割爱。',
    decline: 3,
    when: (state) => (state.declineStage ?? 0) >= 3 && (state.industries.farm?.level ?? 0) > 0,
    choices: [
      { label: '割让一亩', detail: '变卖部分田产，得 30 银，全族心里发凉（体魄 -1）。', silver: 30, vitality: -1, target: 'all' },
      { label: '誓守祖田', detail: '田是根本，不能动，全族品行 +2、势力 +4。', morality: 2, influence: 4 },
    ],
  },
  {
    id: 'decline-dismiss',
    title: '遣散门客',
    body: '家中养着的几位门客已无俸可发。管家问：是让他们各自寻去处，还是再撑一撑？',
    decline: 3,
    when: (state) => (state.declineStage ?? 0) >= 3,
    choices: [
      { label: '遣散门客', detail: '省下一笔嚼用，一位成年族人另谋生路（离族），势力 -6。', depart: 1, influence: -6 },
      { label: '苦撑体面', detail: '花 20 银留住门客，势力 +6。', silver: -20, influence: 6 },
    ],
  },
  {
    id: 'decline-left-home',
    title: '族人外出谋生',
    body: '族中一位成年子弟收拾了行囊，说要随商队去州府闯一闯，「家里少一张嘴，也算替家里出力。」',
    decline: 3,
    when: (state) => (state.declineStage ?? 0) >= 3 && livingMembers(state).filter((m) => m.age >= state.adultAge).length >= 2,
    choices: [
      { label: '允他远行', detail: '少一张嘴，他留下 22 银盘缠（离族一位成年族人）。', silver: 22, depart: 1 },
      { label: '苦留不放', detail: '一家人总要在一处，全族品行 +1、体魄 -1。', morality: 1, vitality: -1, target: 'all' },
    ],
  },
  {
    id: 'decline-borrow',
    title: '登门求借',
    body: '族中长辈说，城里那位显贵的姻亲还欠着一份旧情，如今只能厚着脸皮走一趟了。',
    decline: 3,
    when: (state) => (state.declineStage ?? 0) >= 3 && state.influence >= 20,
    choices: [
      { label: '求显贵接济', detail: '借得 36 银，从此在姻亲面前低了一头，势力 -10。', silver: 36, influence: -10 },
      { label: '变卖祖祠祭器', detail: '换回 26 银，族人心中难安，品行 -3。', silver: 26, morality: -3, target: 'all' },
      { label: '宁折不弯', detail: '宁可饿着，也不开口求人，全族品行 +3、势力 +6。', morality: 3, influence: 6, target: 'all' },
    ],
  },
  {
    id: 'early-well-repair',
    title: '井栏开裂',
    body: '刚落脚的院子里，老井的石栏裂开了一道缝。若不修整，孩子和挑水的下人都容易失足。',
    when: (state) => state.year <= 3,
    once: true,
    early: true,
    choices: [
      { label: '请石匠修井', detail: '花 12 银换来一口稳当的水井，家族势力 +5。', silver: -12, influence: 5 },
      { label: '先围栏再说', detail: '花 4 银做临时木栏，全族体魄 +1，但井水仍不算方便。', silver: -4, vitality: 1, target: 'all' },
      { label: '凑合使用', detail: '省下银钱，但家中上下都得小心，势力 -3。', influence: -3 },
    ],
  },
  {
    id: 'early-seed-merchant',
    title: '商贩赊种',
    body: '外乡种商带来一批耐旱稻种，愿意先赊给沈家，等秋收后再连本带利结算。',
    when: (state) => state.year <= 4 && (state.industries.farm?.level ?? 0) > 0,
    once: true,
    early: true,
    choices: [
      {
        label: '赊下稻种',
        detail: '先得一笔周转，三年后若收成顺利可多进一笔银。',
        silver: 18,
        followUp: { years: 2, text: '赊种账到期，庄户按约还清了本息。', silver: 28 },
      },
      { label: '卖掉旧器换种', detail: '花 10 银购种，全族务农者体魄 +2。', silver: -10, vitality: 2, target: 'all' },
      { label: '不冒这个险', detail: '守住账面上的现银，农事按旧法慢慢做。势力 +2。', influence: 2 },
    ],
  },
  {
    id: 'early-apprentice',
    title: '落魄学徒求门',
    body: '一位识字的少年拿着旧砚来投，说愿意替族中抄账、送信，只求一口饭和一处学艺的地方。',
    when: (state) => state.year >= 2 && state.year <= 6,
    once: true,
    early: true,
    choices: [
      { label: '收作账房学徒', detail: '花 16 银教他读书，族中见识与势力各有增长。', silver: -16, insight: 2, influence: 5, target: 'head' },
      { label: '让他跟商队学买卖', detail: '花 4 银置办盘缠，下一年带回一笔小利。', silver: -4, followUp: { years: 1, text: '学徒随商队归来，带回一笔谢礼。', silver: 22 } },
      { label: '婉拒收留', detail: '不添一张嘴，但名声显得冷淡，势力 -2。', influence: -2 },
    ],
  },
  {
    id: 'early-ferry-contract',
    title: '渡口短契',
    body: '河对岸的渡口缺一个固定供货的农户，船户愿意给沈家一个短契，只是要先缴押金。',
    when: (state) => state.year >= 2 && state.year <= 7 && (state.industries.farm?.level ?? 0) > 0,
    once: true,
    early: true,
    choices: [
      {
        label: '缴押金接契',
        detail: '花 8 银稳住销路，两年后渡口按约结清一笔货款。',
        silver: -8,
        followUp: { years: 2, text: '渡口短契到期，船户结清了沈家的货款。', silver: 35, influence: 4 },
      },
      { label: '只做散货', detail: '不缴押金，挣得少些，但不被一纸契约绑住，银钱 +8。', silver: 8 },
      { label: '不去河对岸', detail: '留在本地守田，势力 +2。', influence: 2 },
    ],
  },
  {
    id: 'early-market-lease',
    title: '南街空铺',
    body: '南街有间小铺换了东家，牙行来问沈家是否愿意先租后买。铺面能做，但前两年都要靠经营撑住。',
    when: (state) => state.year >= 3 && state.year <= 9 && (state.industries.shop?.level ?? 0) === 0,
    once: true,
    early: true,
    choices: [
      {
        label: '租下试营',
        detail: '先付 18 银，若守住两年，铺面会带来一笔转让回报。',
        silver: -18,
        influence: 4,
        followUp: { years: 2, text: '南街铺面经营渐稳，东家愿意按约让出一笔红利。', silver: 42 },
      },
      { label: '请掌柜合营', detail: '花 6 银请熟手代管，家族见识 +2，但收益少一些。', silver: -6, insight: 2, target: 'head', followUp: { years: 2, text: '合营掌柜结算了小半红利。', silver: 24 } },
      { label: '暂不置业', detail: '把本钱留给田地与家用，势力 +2。', influence: 2 },
    ],
  },
  {
    id: 'early-ancestor-portrait',
    title: '祖像待补',
    body: '族中老人翻出一幅残缺的祖像，说这是沈家在本地立足前留下的唯一凭证。',
    when: (state) => state.year >= 2 && state.year <= 8,
    once: true,
    early: true,
    choices: [
      { label: '请画师补全', detail: '花 14 银修缮祖像，族人心气和势力都提高。', silver: -14, influence: 8, morality: 1, target: 'all' },
      { label: '先收进祠堂', detail: '不花钱，保留残像，家族品行 +2。', morality: 2, target: 'all' },
      { label: '当作旧纸处理', detail: '得 3 银，却让长辈心寒，势力 -5。', silver: 3, influence: -5 },
    ],
  },
  {
    id: 'early-grain-price',
    title: '春荒米价',
    body: '春日多雨，城中米价一日三涨。账房问是现在囤粮，还是等新粮上市。',
    when: (state) => state.year <= 5 && (state.industries.granary?.level ?? 0) > 0,
    once: true,
    early: true,
    choices: [
      { label: '按高价囤粮', detail: '花 18 银买下余粮，灾情过去后能少花一笔家用。', silver: -18, influence: 5 },
      { label: '平价卖出余粮', detail: '手里的粮食救了邻里，得 16 银，品行 +3。', silver: 16, morality: 3, target: 'all' },
      { label: '不插手米市', detail: '不赚不赔，先保住自家账面，势力 +1。', influence: 1 },
    ],
  },
  {
    id: 'early-guest-shelter',
    title: '雨夜借宿',
    body: '连日暴雨，有一户赶路的书商带着孩子来求宿。收留他们会占几天粮食，也可能结下一份人情。',
    when: (state) => state.year <= 6,
    once: true,
    early: true,
    choices: [
      { label: '开门留宿', detail: '花 6 银备饭，族中见识 +2，来年书商或许再来。', silver: -6, insight: 2, target: 'head', followUp: { years: 1, text: '借宿的书商送来几册旧书作谢礼。', culture: 4, target: 'all' } },
      { label: '只给干粮', detail: '花 2 银尽一点心意，品行 +2。', silver: -2, morality: 2, target: 'all' },
      { label: '闭门不纳', detail: '守住家中余粮，势力 -2。', influence: -2 },
    ],
  },
  {
    id: 'marriage-match-delay',
    title: '说亲临门又生变',
    body: '媒人带着两家八字上门，礼单刚摊开，女方家却传来长辈病重的消息。对方要先守孝，婚事不能按原日操办。',
    when: (state) => marriageEventCandidates(state).length > 0,
    once: true,
    urgency: 'normal',
    choices: [
      { label: '依礼延期', detail: '守孝期间不催婚，目标族人的婚事顺延两年，但保全了名声。', target: 'random', marriageBlockYears: 2, marriageBlockReason: '对方家中守孝' },
      { label: '另寻一门', detail: '花 12 银请媒人重新寻亲，势力 +4。', silver: -12, influence: 4 },
      { label: '强行催办', detail: '省下等待的时间，却得罪对方家族，婚事顺延一年、势力 -6。', target: 'random', marriageBlockYears: 1, marriageBlockReason: '两家因催婚失和', influence: -6 },
    ],
  },
  {
    id: 'marriage-road-accident',
    title: '迎亲路遇翻车',
    body: '迎亲队伍出城时车轴折断，聘礼散了一地。人没有大碍，但短期内无法按原计划成婚。',
    when: (state) => marriageEventCandidates(state).length > 0,
    once: true,
    urgency: 'urgent',
    choices: [
      { label: '出钱救场', detail: '花 24 银补齐车马与礼数，婚事顺延一年，势力 +5。', silver: -24, target: 'random', marriageBlockYears: 1, marriageBlockReason: '迎亲事故待善后', influence: 5 },
      { label: '暂缓迎亲', detail: '保住余钱，等来年重新备礼，目标婚事顺延两年。', target: 'random', marriageBlockYears: 2, marriageBlockReason: '聘礼损毁待重备' },
      { label: '就此退亲', detail: '不再补礼，目标婚事顺延三年并损失名声。', target: 'random', marriageBlockYears: 3, marriageBlockReason: '迎亲事故后退亲', influence: -8 },
    ],
  },
  {
    id: 'marriage-household-dispute',
    title: '婚书上的争执',
    body: '两家议定婚书时，对方长辈突然提出改换礼数，还翻出旧日的一桩田界纠纷，婚事卡在门槛上。',
    when: (state) => marriageEventCandidates(state).length > 0,
    once: true,
    choices: [
      { label: '补一份体面礼', detail: '花 20 银把旧怨压下，目标婚事顺延一年，势力 +3。', silver: -20, target: 'random', marriageBlockYears: 1, marriageBlockReason: '两家正在重订婚书', influence: 3 },
      { label: '请族老调停', detail: '花 6 银请中人说和，目标婚事顺延一年，品行 +2。', silver: -6, target: 'random', marriageBlockYears: 1, marriageBlockReason: '婚书争执待族老调停', morality: 2 },
      { label: '当场退让', detail: '不再纠缠礼数，婚事顺延两年，势力 -4。', target: 'random', marriageBlockYears: 2, marriageBlockReason: '两家因礼数暂未和解', influence: -4 },
    ],
  },
  {
    id: 'industry-fire',
    title: '作坊走水',
    body: '夜里风急，产业里突然冒出火星。火势还未烧到邻家，但账房、工匠和库房都在等家主决断。',
    when: (state) => totalIndustryLevels(state) > 0,
    once: true,
    urgency: 'urgent',
    major: true,
    choices: [
      { label: '动员全力救火', detail: '花 24 银请人拆墙、救出库物，产业降一级但家族势力 +6。', silver: -24, industryDamage: { key: 'random', levels: 1, reason: '救火仍损失部分设施' }, influence: 6 },
      { label: '先保账本与契约', detail: '花 10 银保住文书，产业降一级，家族谋略 +2。', silver: -10, industryDamage: { key: 'random', levels: 1, reason: '火势烧毁部分生产设施' }, insight: 2, target: 'head' },
      { label: '无力修复', detail: '不再追加银钱，最受损的产业直接停业，势力 -8。', industryDamage: { key: 'random', bankrupt: true, reason: '无力承担复建成本' }, influence: -8 },
    ],
  },
  {
    id: 'industry-fraud',
    title: '掌柜卷账',
    body: '南街铺面或酒肆的账册少了几页，掌柜已经带着现银连夜离城。留下的伙计说，货款和租契都要重新核对。',
    when: (state) => (state.industries.shop?.level ?? 0) > 0 || (state.industries.tavern?.level ?? 0) > 0,
    once: true,
    urgency: 'urgent',
    choices: [
      { label: '请巡检追账', detail: '花 18 银追查两月，产业不降级，但势力 +3。', silver: -18, influence: 3 },
      { label: '赔钱保住招牌', detail: '花 26 银补上缺口，随机商铺产业降一级，势力 +6。', silver: -26, industryDamage: { key: 'random', levels: 1, reason: '补账后只能缩小经营' }, influence: 6 },
      { label: '认赔关门', detail: '不再追查，相关产业直接破产，势力 -10。', industryDamage: { key: 'random', bankrupt: true, reason: '卷账后无力继续经营' }, influence: -10 },
    ],
  },
  {
    id: 'industry-crop-failure',
    title: '霜灾伤田',
    body: '一场倒春寒打坏了田里的新苗，粮仓尚能撑住一阵，但若不补种，下一季收成会断档。',
    when: (state) => (state.industries.farm?.level ?? 0) > 0,
    once: true,
    choices: [
      { label: '买种补种', detail: '花 30 银保住大半田亩，产业不降级，族中势力 +4。', silver: -30, influence: 4 },
      { label: '缩小耕作', detail: '省下补种银钱，田产降一级，家主谋略 +1。', industryDamage: { key: 'farm', levels: 1, reason: '只保住部分田亩' }, insight: 1, target: 'head' },
      { label: '听天由命', detail: '田产直接停摆，家族势力 -6。', industryDamage: { key: 'farm', bankrupt: true, reason: '霜灾后无力复耕' }, influence: -6 },
    ],
  },
  {
    id: 'industry-collapse',
    title: '扩张后的断裂',
    body: '连年扩张的产业开始暴露隐患：账房、运输和人手都跟不上，若此刻不收缩，下一处断裂就会牵连整个家业。',
    when: (state) => totalIndustryLevels(state) >= 6,
    once: true,
    major: true,
    choices: [
      { label: '花钱整顿', detail: '花 40 银请人清账修缮，随机产业降一级，保住家族声势。', silver: -40, industryDamage: { key: 'random', levels: 1, reason: '整顿期间缩减规模' }, influence: 10 },
      { label: '签短契转包', detail: '花 18 银把一部分经营交给外部掌柜，随机产业降两级，保留现金流。', silver: -18, industryDamage: { key: 'random', levels: 2, reason: '转包后收缩经营' }, insight: 2, target: 'head' },
      { label: '彻底停掉一处', detail: '不再追加本钱，随机产业直接破产，避免继续拖累家账。', industryDamage: { key: 'random', bankrupt: true, reason: '主动止损停业' }, influence: -4 },
    ],
  },
  // ===== P2 投资失败后续（策划案 §6.7）：只由 settleInvestments 推进队列，不进随机池 =====
  {
    id: 'invest-debtor',
    title: '债主登门',
    body: '先前那桩投资折了本，债主拿着契据堵在门口，说要么今日还清，要么明日就去县衙递状子。',
    when: (state) => investmentFollowUpQueued(state, 'invest-debtor'),
    urgency: 'urgent',
    choices: [
      { label: '如数还清', detail: '花 50 银一次了结，契据当场撕毁，势力 -3。', silver: -50, influence: -3 },
      { label: '拖着不见', detail: '不花银钱，势力 -18；两年后利滚利再来讨一次。', influence: -18, followUp: { years: 2, text: '当初拖着的债被利滚利翻了一倍，债主又带人上门。', silver: -30 } },
      { label: '请族老调停', detail: '花 20 银请族中长辈出面说和，势力 +3。', silver: -20, influence: 3 },
    ],
  },
  {
    id: 'invest-seized',
    title: '货物查禁',
    body: '投资的那批货被巡检验出私货名目，堆在码头不许发卖。差役说，是交罚银还是听候查封，只等家主一句话。',
    when: (state) => investmentFollowUpQueued(state, 'invest-seized'),
    choices: [
      { label: '打点关系', detail: '花 45 银上下疏通，货物放行，势力 -5。', silver: -45, influence: -5 },
      { label: '认罚销毁', detail: '只交 10 银罚金当场销毁，势力 -12。', silver: -10, influence: -12 },
      { label: '连夜转运', detail: '花 20 银雇船转运，两年后若被举发还要再赔一笔。', silver: -20, followUp: { years: 2, text: '当年连夜转运的私货被人举发，官府上门索罚。', silver: -40, influence: -10 } },
    ],
  },
  {
    id: 'invest-partner',
    title: '合伙人跑路',
    body: '合伙的商贾卷了剩下的本钱连夜出城，只留下一间空铺子。伙计等着发工钱，中人等着你给个说法。',
    when: (state) => investmentFollowUpQueued(state, 'invest-partner'),
    choices: [
      { label: '报官缉拿', detail: '花 15 银递状子，势力 +5，人未必追得回来。', silver: -15, influence: 5 },
      { label: '自认倒霉', detail: '不花银钱，也不报官，势力 -10。', influence: -10 },
      { label: '带人堵门', detail: '花 25 银雇人堵他老家，两年后对簿公堂再赔一笔。', silver: -25, followUp: { years: 2, text: '当年堵门的人反被对方告了，赔了一笔讼费。', silver: -30, influence: -8 } },
    ],
  },
];

/** P2（策划案 §6.7）：投资失利后 20% 概率牵出一桩后续家事，让失败留下可记忆的剧情。 */
export const INVESTMENT_FOLLOWUP_CHANCE = 0.2;
export const INVESTMENT_FOLLOWUP_EVENT_IDS = ['invest-debtor', 'invest-seized', 'invest-partner'];
export const INVESTMENT_FOLLOWUP_TITLES: Record<string, string> = {
  'invest-debtor': '债主登门',
  'invest-seized': '货物查禁',
  'invest-partner': '合伙人跑路',
};

/**
 * 后续家事只在「队列里还挂着这条 id」时成立：
 * 处理完 `pendingEvent/pendingEvents` 自然推进，事件不会再被随机抽到。
 */
function investmentFollowUpQueued(state: FamilyState, id: string): boolean {
  return state.pendingEvent === id || (state.pendingEvents ?? []).includes(id);
}

/** 单次负面家事广告援手的上限。奖励不直接入账，只能抵扣当前事件的银钱成本。 */
export const EVENT_AD_RELIEF_SILVER = 15;
/** 投资广告券：只抵扣下一笔本金，不直接变成可自由支出的银钱。 */
export const INVESTMENT_AD_CREDIT = 200;

export function investmentAdCreditAvailable(state: FamilyState): boolean {
  const claimYear = Number.isFinite(state.investmentAdClaimYear)
    ? Math.floor(state.investmentAdClaimYear as number)
    : 0;
  const claims = claimYear === state.year
    ? Math.max(0, Math.floor(state.investmentAdClaims ?? 0))
    : 0;
  return claims < 1 && Math.max(0, Math.floor(state.investmentAdCredit ?? 0)) <= 0;
}

/** 观看一次真实激励广告，领取一张抵扣下一笔投资本金的投资券。 */
export function claimInvestmentAdCredit(state: FamilyState): { ok: boolean; message: string } {
  const claimYear = Number.isFinite(state.investmentAdClaimYear)
    ? Math.floor(state.investmentAdClaimYear as number)
    : 0;
  const claims = claimYear === state.year
    ? Math.max(0, Math.floor(state.investmentAdClaims ?? 0))
    : 0;
  const credit = Math.max(0, Math.floor(state.investmentAdCredit ?? 0));
  if (credit > 0) return { ok: false, message: `先用完手上的 ${credit} 银投资券，再领取下一张。` };
  if (claims >= 1) return { ok: false, message: '本年投资券已经领取过了，明年再来。' };
  state.investmentAdClaimYear = state.year;
  state.investmentAdClaims = claims + 1;
  state.investmentAdCredit = INVESTMENT_AD_CREDIT;
  state.eventHistory.unshift(`第${state.year}年，看完激励广告，获得一张 ${INVESTMENT_AD_CREDIT} 银投资券。`);
  return { ok: true, message: `获得 ${INVESTMENT_AD_CREDIT} 银投资券，只能抵扣下一笔投资本金。` };
}

function choiceHasNegativeOutcome(choice: EventChoice): boolean {
  const immediateKeys: Array<keyof EventChoice> = [
    'influence',
    'culture',
    'martial',
    'insight',
    'morality',
    'vitality',
    'talent',
  ];
  if (immediateKeys.some((key) => Number(choice[key] ?? 0) < 0)) return true;
  if ((choice.marriageBlockYears ?? 0) > 0) return true;
  if (choice.industryDamage && (choice.industryDamage.bankrupt || (choice.industryDamage.levels ?? 0) > 0)) return true;
  const followUp = choice.followUp;
  if (!followUp) return false;
  return [
    followUp.silver,
    followUp.jade,
    followUp.medicine,
    followUp.influence,
    followUp.culture,
    followUp.martial,
    followUp.insight,
    followUp.morality,
    followUp.vitality,
    followUp.talent,
  ].some((value) => Number(value ?? 0) < 0);
}

function eventHasNegativeOutcome(event: FamilyEvent): boolean {
  return event.urgency === 'urgent'
    || event.decline !== undefined
    || event.choices.some(choiceHasNegativeOutcome);
}

/** 返回当前事件尚未使用的援手额度；跨年、换事件或脏存档都会自动视为无效。 */
export function eventAdReliefFor(state: FamilyState, eventId: string): number {
  const relief = state.eventAdRelief;
  if (!relief || relief.eventId !== eventId || relief.year !== state.year) return 0;
  return Number.isFinite(relief.silver) ? Math.max(0, Math.floor(relief.silver)) : 0;
}

/** 当前事件是否允许展示“家事援手”广告入口。 */
export function eventAdReliefAvailable(state: FamilyState, eventId: string): boolean {
  const event = FAMILY_EVENTS.find((item) => item.id === eventId);
  if (!event || state.pendingEvent !== eventId || !eventHasNegativeOutcome(event)) return false;
  if (eventAdReliefFor(state, eventId) > 0) return false;
  return event.choices.some((choice) => Number(choice.silver ?? 0) < 0
    || (choice.marriageBlockYears ?? 0) > 0
    || Boolean(choice.industryDamage));
}

/** 领取一次当前负面家事援手，额度只在该事件结算时抵扣银钱。 */
export function claimEventAdRelief(state: FamilyState, eventId: string): { ok: boolean; message: string } {
  const event = FAMILY_EVENTS.find((item) => item.id === eventId);
  if (!event || state.pendingEvent !== eventId) {
    return { ok: false, message: '这件家事已经变化，暂时不能领取援手。' };
  }
  if (event.when && !event.when(state)) {
    return { ok: false, message: '这件家事的前置条件已经变化，不能再领取援手。' };
  }
  if (!eventAdReliefAvailable(state, eventId)) {
    return { ok: false, message: '这件家事暂时没有可领取的援手，或本件已经领取过。' };
  }
  state.eventAdRelief = {
    eventId,
    year: state.year,
    silver: EVENT_AD_RELIEF_SILVER,
  };
  state.eventHistory.unshift(`第${state.year}年，看完激励广告，乡里为家事「${event.title}」筹得一份援手。`);
  return { ok: true, message: '家事援手已备妥；有现金成本时抵银，没有现金成本时减轻本件损失。' };
}

function createMember(input: Omit<FamilyMember, 'maxAge' | 'deathYear'>): FamilyMember {
  // 旧公式会把高体魄族人的寿命推到 85~90 岁，改为 62~78 岁的正常寿命区间。
  const maxAge = Math.max(62, Math.min(NATURAL_LIFE_CAP, 62 + Math.floor(input.vitality * 0.16)));
  // 开局两人与读档兜底都必须带 origin，否则说媒/自动婚配会把他们当成外姓而永远匹配不到人。
  return { ...input, origin: input.origin ?? '本族', maxAge, deathYear: null };
}

function rollAnomaly(state: FamilyState, childNumber: number): AnomalyKey {
  const keys = Object.keys(ANOMALY_DEFS) as AnomalyKey[];
  return keys[(state.year * 17 + childNumber * 13 + state.nextMemberId) % keys.length];
}

export const initialState: FamilyState = {
  year: 1,
  silver: 260,
  jade: 18,
  influence: 28,
  tier: '开荒',
  selectedTab: 'family',
  pendingEvent: null,
  pendingEvents: [],
  pendingEventAges: {},
  eventHistory: [],
  introComplete: false,
  dynasty: null,
  policy: null,
  activePolicies: [],
  houseOrigin: null,
  houseRule: null,
  surname: '沈',
  generationCharacter: '昭',
  adultAge: 18,
  nextMemberId: 3,
  currentHeadId: 1,
  designatedHeirId: null,
  members: [
    createMember({ id: 1, name: '沈砚川', gender: '男', role: '家主', generation: 1, age: 26, morality: 72, talent: 86, vitality: 92, culture: 61, martial: 34, insight: 42, alive: true, spouseId: 2, childrenIds: [], division: '修文', examUsed: false, examType: null, officialRank: null, officialInfluence: 0, retired: false, inPalace: false, palaceRank: null }),
    createMember({ id: 2, name: '陆清禾', gender: '女', role: '正室', householdRole: '正室', generation: 1, age: 23, morality: 68, talent: 79, vitality: 88, culture: 48, martial: 21, insight: 48, alive: true, spouseId: 1, childrenIds: [], division: '学医', examUsed: false, examType: null, officialRank: null, officialInfluence: 0, retired: false, inPalace: false, palaceRank: null }),
  ],
  industries: {
    farm: { ...INDUSTRY_DEFS.farm, level: 1 },
    shop: { ...INDUSTRY_DEFS.shop, level: 0 },
    school: { ...INDUSTRY_DEFS.school, level: 0 },
    clinic: { ...INDUSTRY_DEFS.clinic, level: 0 },
    granary: { ...INDUSTRY_DEFS.granary, level: 0 },
    martialHall: { ...INDUSTRY_DEFS.martialHall, level: 0 },
    tavern: { ...INDUSTRY_DEFS.tavern, level: 0 },
    teahill: { ...INDUSTRY_DEFS.teahill, level: 0 },
    kiln: { ...INDUSTRY_DEFS.kiln, level: 0 },
    quarry: { ...INDUSTRY_DEFS.quarry, level: 0 },
    bookshop: { ...INDUSTRY_DEFS.bookshop, level: 0 },
    ferry: { ...INDUSTRY_DEFS.ferry, level: 0 },
    pawnshop: { ...INDUSTRY_DEFS.pawnshop, level: 0 },
    troupe: { ...INDUSTRY_DEFS.troupe, level: 0 },
    stable: { ...INDUSTRY_DEFS.stable, level: 0 },
  },
  investments: [],
  investmentPurchaseYear: 0,
  investmentSequence: 0,
  investmentAdClaims: 0,
  investmentAdClaimYear: 0,
  investmentAdCredit: 0,
  industryBuilds: {},
  industryBranches: {},
  industryExtras: {},
  economyStyle: '常例',
  economyStyleYear: 0,
  lastIndustryIncome: {},
  lastIndustryBranchIncome: 0,
  annuities: [],
  pendingInvestmentPayouts: [],
  industryAdClaims: {},
  treasures: [],
  medicine: 0,
  expeditionYear: null,
  travelActions: 2,
  travelActionYear: 1,
  travelActionAdClaims: 0,
  travelActionAdClaimYear: 0,
  globalActionPower: 0,
  globalActionAdClaims: 0,
  globalActionAdClaimYear: 0,
  mapEncounters: [],
  pendingMapEncounterId: null,
  mapEncounterHistory: [],
  mapDispatchMemberId: null,
  mapDispatchYear: null,
  swordTrialYear: null,
  activityCooldowns: {},
  divisionSlots: 4,
  achievements: [],
  familyTitles: [],
  familyGoalClaims: [],
  lastYearSummary: '家族刚刚落脚，第一炷香还没有燃尽。',
  lastSavedAt: Date.now(),
  coupleBirthWaitYears: {},
  pendingEventTargetId: null,
  tutorialMilestones: [],
  tutorialStep: 0,
  tutorialSkipped: false,
  tutorialCompleted: false,
  lastAnnualIncome: 0,
  lastAnnualExpense: 0,
  lastNetBalance: 0,
  updateGiftClaimed: false,
  deficitYears: 0,
  ruinYears: 0,
  declineStage: 0,
  peakInfluence: 28,
  ending: null,
  endingYear: null,
  successEnding: null,
  successEndingYear: null,
  successEndingsSeen: [],
  reliefYears: [],
  adClaims: 0,
  adClaimYear: 0,
  familyConsequences: [],
  relationships: {},
  memoryLog: [],
  returnHook: null,
  lastEchoKey: '',
  activePromises: [],
  sceneStates: {},
  storyArcs: [],
  playerVow: null,
  court: {
    ...defaultCourtState(),
  },
  household: {
    ...defaultHouseholdState(),
    unlocked: true,
    lastReport: '正室与家主已经成婚，大宅从今日起不只是住处，也是需要经营的家。',
  },
  cricket: {
    owned: [],
    nextId: 1,
    marketYear: 0,
    matchesThisYear: 0,
    lastReport: '尚未置办蛐蛐，京城虫市只在入品官员的往来中开放。',
  },
  fateSalt: 0,
};

export function familyTier(influence: number): string {
  if (influence >= 200000) return '名门世族';
  if (influence >= 50000) return '高门大族';
  if (influence >= 10000) return '显族';
  if (influence >= 2000) return '盛名';
  if (influence >= 500) return '盈余';
  if (influence >= 100) return '尚可';
  return '开荒';
}

export function getMember(state: FamilyState, id: number | null): FamilyMember | undefined {
  return id === null ? undefined : state.members.find((member) => member.id === id);
}

export function livingMembers(state: FamilyState): FamilyMember[] {
  // 离族外出者仍在族谱上，但不再算作在家族人：不参与用度、生育、分工与婚配。
  // 入宫族人仍算在世（会被 checkEnding 单独判为门楣失继），所以这里不能滤掉。
  return state.members.filter((member) => member.alive && !member.departed);
}

function coupleBirthKey(firstId: number, secondId: number): string {
  return firstId < secondId ? `${firstId}-${secondId}` : `${secondId}-${firstId}`;
}

export function stableRoll(year: number, memberId: number, salt: number): number {
  const value = Math.sin(year * 12.9898 + memberId * 78.233 + salt * 37.719) * 43758.5453;
  return value - Math.floor(value);
}

function naturalMortalityRisk(age: number, vitality: number, anomaly?: AnomalyKey | null): number {
  if (age < 55) return 0;
  const ageRisk = age >= 79 ? 0.62
    : age >= 76 ? 0.2
      : age >= 71 ? 0.1
        : age >= 66 ? 0.05
          : age >= 61 ? 0.025
            : age >= 56 ? 0.012
              : 0.005;
  // 百折不挠：体魄跌破 55 后，衰弱致死风险减半。
  const frailtyResistance = anomaly === '百折不挠' && vitality < 55 ? 0.5 : 1;
  const frailtyRisk = Math.max(0, 60 - vitality) * 0.002 * frailtyResistance;
  return Math.min(0.9, ageRisk + frailtyRisk);
}

function accidentalDeathRisk(member: FamilyMember, mapDispatched: boolean): number {
  if (member.age < 16 || member.age > 70) return 0;
  const divisionRisk: Record<Division, number> = {
    闲置: 0.001,
    修文: 0.002,
    习武: 0.018,
    酿造: 0.005,
    远行: 0.028,
    学医: 0.003,
    经商: 0.005,
    务农: 0.006,
  };
  const dispatchRisk = mapDispatched ? 0.018 : 0;
  const frailtyRisk = Math.max(0, 55 - member.vitality) * 0.0015;
  // 心性坚忍：描述写的是「疾病与意外损耗降低」，这里按 15% 折减意外风险，
  // 重病风险在同一处调用点一起折减，避免文案与结算不符。
  const endurance = member.anomaly === '心性坚忍' ? 0.85 : 1;
  return Math.min(0.12, (divisionRisk[member.division] + dispatchRisk + frailtyRisk) * endurance);
}

/** 供数值校验与调试使用：返回某位族人当年的意外/衰弱死亡风险明细。 */
export function mortalityRiskOf(member: FamilyMember, mapDispatched = false): { accident: number; natural: number } {
  return {
    accident: accidentalDeathRisk(member, mapDispatched),
    natural: naturalMortalityRisk(member.age, member.vitality, member.anomaly),
  };
}

/** 遣散 / 外出谋生：让成年族人离族，族谱留名但不再计入家中人口。 */
export function departMembers(state: FamilyState, count: number): FamilyMember[] {
  if (count <= 0) return [];
  // 离族保护名单：家主、家主配偶，以及「走了就没人能延嗣」的最后一名育龄女眷。
  // 不加这层保护时，家道中落事件会优先挑走体质最弱的成年族人——往往正是正室，
  // 家主一旦身故便成无嗣可继的死局，玩家看到的就是「第一任家主死了游戏就结束」。
  const head = getMember(state, state.currentHeadId);
  const protectedIds = new Set<number>();
  if (head) {
    protectedIds.add(head.id);
    if (head.spouseId !== null) protectedIds.add(head.spouseId);
    // 家主的妾室也是子嗣来源，一并保护
    livingMembers(state)
      .filter((member) => member.householdRole === '妾室' && member.spouseId === head.id)
      .forEach((member) => protectedIds.add(member.id));
  }
  const fertileWomen = livingMembers(state).filter((member) =>
    member.gender === '女' && member.age >= 18 && member.age <= 42 && !member.inPalace);
  if (fertileWomen.length <= 1) fertileWomen.forEach((member) => protectedIds.add(member.id));
  // 全族最后一个成年男丁同样不能再走，否则连送终的人都留不下。
  const adultMen = livingMembers(state).filter((member) =>
    member.gender === '男' && member.age >= state.adultAge && !member.inPalace);
  if (adultMen.length <= 1) adultMen.forEach((member) => protectedIds.add(member.id));
  const candidates = livingMembers(state)
    .filter((member) => member.age >= state.adultAge && !member.inPalace && !protectedIds.has(member.id))
    .sort((a, b) => (a.talent + a.vitality) - (b.talent + b.vitality));
  const leaving = candidates.slice(0, count);
  leaving.forEach((member) => {
    member.departed = true;
    member.departYear = state.year;
    member.division = '闲置';
    state.eventHistory.unshift(`第${state.year}年，${member.name}离族外出谋生，族谱上只留一行小字。`);
  });
  return leaving;
}

export function adultMembers(state: FamilyState): FamilyMember[] {
  return livingMembers(state).filter((member) => member.age >= state.adultAge);
}

export function eligibleHeirs(state: FamilyState): FamilyMember[] {
  const head = getMember(state, state.currentHeadId);
  const descendantIds = new Set<number>();
  const visit = (memberId: number): void => {
    const member = getMember(state, memberId);
    if (!member) return;
    member.childrenIds.forEach((childId) => {
      if (descendantIds.has(childId)) return;
      descendantIds.add(childId);
      visit(childId);
    });
  };
  if (head) visit(head.id);
  const candidates = livingMembers(state)
    .filter((member) => member.id !== state.currentHeadId && !member.inPalace
      && (descendantIds.size === 0 || descendantIds.has(member.id)));
  return rankHeirs(candidates, state.adultAge);
}

/** 继承排序：男丁优先（外姓女婿不继本族，收养子视同本族），成年优先，再按年龄与资质。 */
function rankHeirs(candidates: FamilyMember[], adultAge: number): FamilyMember[] {
  const male = candidates.filter((m) => m.gender === '男' && m.origin !== '外姓');
  const female = candidates.filter((m) => m.gender === '女');
  // 哪怕只有未成年男性，也由男性继承（成年优先，否则最年长男丁）
  const preferred = male.length ? male : female;
  const adults = preferred.filter((m) => m.age >= adultAge);
  const pool = adults.length ? adults : preferred;
  return pool.sort((a, b) => {
    const agePriority = b.age - a.age;
    if (agePriority !== 0) return agePriority;
    return (b.talent + b.vitality + b.culture + b.insight) - (a.talent + a.vitality + a.culture + a.insight);
  });
}

/**
 * 实际可承嗣的族人：先按嫡系继承规则挑人；若这一支已经断绝
 * （子嗣全部夭折、只剩旁支，或者族谱断代），退一步允许任何在府族人承嗣，
 * 避免出现「族中还有活人却无家主」，把整局卡在无法经营的死局里。
 */
export function successionCandidates(state: FamilyState): FamilyMember[] {
  const primary = eligibleHeirs(state);
  if (primary.length) return primary;
  const atHome = livingMembers(state)
    .filter((member) => member.id !== state.currentHeadId && !member.inPalace);
  const ranked = rankHeirs(atHome, state.adultAge);
  // 只剩外姓姻亲时，仍由最年长的在府族人撑起门户，总好过无人主事。
  return ranked.length ? ranked : [...atHome].sort((a, b) => b.age - a.age);
}

export function availableMarriageMembers(state: FamilyState): FamilyMember[] {
  // 用统一资格判定：鳏夫寡妇的 spouseId 虽然还挂着已故配偶，但他们是可以续弦的。
  return adultMembers(state).filter((member) => marriageEligibility(state, member).ok);
}

export function divisionSlotLimit(influence: number): number {
  // 开局至少能安排四名成年族人，后续随家势扩充，减少人口增长后的长期闲置。
  if (influence >= 6000) return 8;
  if (influence >= 3000) return 7;
  if (influence >= 1500) return 6;
  if (influence >= 700) return 5;
  return 4;
}

/** 妾室名额跟随家族势力开放，保持与策划案中的分档一致。 */
export function concubineLimit(influence: number): number {
  if (influence >= 2000) return 4;
  if (influence >= 800) return 3;
  if (influence >= 300) return 2;
  if (influence >= 100) return 1;
  return 0;
}

export function concubinesOf(state: FamilyState): FamilyMember[] {
  return livingMembers(state).filter((member) => member.householdRole === '妾室');
}

export function concubineCount(state: FamilyState): number {
  return concubinesOf(state).length;
}

export function canAddConcubine(state: FamilyState): { ok: boolean; message: string } {
  const head = currentHead(state);
  const wife = head ? getMember(state, head.spouseId) : undefined;
  if (!head || !head.alive || head.gender !== '男') return { ok: false, message: '现任家主须在世且为男性，才能议纳妾室。' };
  if (head.inPalace || head.departed) return { ok: false, message: '家主当前不在府中，暂不能议纳妾室。' };
  if (head.sickUntilYear === state.year) {
    const severity = head.sickSeverity ?? 0;
    return {
      ok: false,
      message: severity >= 2 ? '家主正值重病，先养病稳住家中，再议纳妾室。' : '家主当前抱恙，先养病稳住家中，再议纳妾室。',
    };
  }
  if (!wife || !wife.alive || wife.departed || wife.inPalace || wife.gender !== '女') return { ok: false, message: '府中需有在世正室，才能议纳妾室。' };
  const limit = concubineLimit(state.influence);
  const count = concubineCount(state);
  if (count >= limit) return { ok: false, message: `当前势力只容纳 ${limit} 位妾室，先经营家声再谈此事。` };
  if (state.silver < 30) return { ok: false, message: '至少要留出 30 银安置与礼聘开销。' };
  return { ok: true, message: `当前妾室 ${count}/${limit}，可再议一位。` };
}

export function applyResourceDelta(state: FamilyState, delta: Partial<Pick<FamilyState, 'silver' | 'jade' | 'medicine' | 'influence'>>): void {
  state.silver = Math.max(0, state.silver + (delta.silver ?? 0));
  state.jade = Math.max(0, state.jade + (delta.jade ?? 0));
  state.medicine = Math.max(0, state.medicine + (delta.medicine ?? 0));
  state.influence = Math.max(0, state.influence + (delta.influence ?? 0));
  state.tier = familyTier(state.influence);
}

export interface MarriageEligibility {
  ok: boolean;
  message: string;
}

/**
 * 清掉指向「已亡故 / 已离族 / 已入宫」配偶的过期婚配指针。
 * 旧存档里配偶去世后 spouseId 不会被清理，配偶那一侧也仍然指回来，
 * 结果生者无法再议亲、生育判定也拿不到有效夫妻，下一代就此断掉。
 */
function clearStaleSpouseLink(state: FamilyState, member: FamilyMember): void {
  if (member.spouseId === null) return;
  const spouse = getMember(state, member.spouseId);
  const stale = !spouse || !spouse.alive || spouse.departed || spouse.inPalace;
  if (!stale) return;
  if (spouse && spouse.spouseId === member.id) spouse.spouseId = null;
  member.spouseId = null;
}

/** 供读档与年度结算复用：批量清理过期婚配指针，返回清理条数。 */
export function pruneStaleSpouseLinks(state: FamilyState): number {
  let cleared = 0;
  state.members.forEach((member) => {
    if (member.alive && !member.departed && !member.inPalace && member.spouseId !== null) {
      const before = member.spouseId;
      clearStaleSpouseLink(state, member);
      if (member.spouseId !== before) cleared += 1;
    }
  });
  return cleared;
}

/** 婚配资格的唯一判定入口，手动说媒、自动婚配和随机婚事都共用。 */
export function marriageEligibility(state: FamilyState, member: FamilyMember | null | undefined): MarriageEligibility {
  if (!member || !member.alive || member.departed) return { ok: false, message: '这位族人已不在族中，不能安排婚配。' };
  if (member.age < state.adultAge) return { ok: false, message: `需年满 ${state.adultAge} 岁才能议亲。` };
  // 只有「对方还在世上」才算有婚配。配偶病故或离族后，旧存档里的 spouseId
  // 会一直挂着死人，导致鳏夫寡妇终身不能再娶再嫁，家族从此断嗣。
  const spouse = getMember(state, member.spouseId);
  const hasLivingSpouse = Boolean(spouse && spouse.alive && !spouse.departed && !spouse.inPalace);
  if (hasLivingSpouse) return { ok: false, message: '这位族人已经有婚配。' };
  if (member.inPalace) return { ok: false, message: '入宫族人不再安排民间婚配。' };
  if (member.sickUntilYear != null && member.sickUntilYear >= state.year) {
    const severity = member.sickSeverity ?? 0;
    return {
      ok: false,
      message: severity >= 2 ? '这位族人正在重病，婚事需等康复后再议。' : '这位族人正在抱恙，婚事需暂缓。',
    };
  }
  if ((member.marriageBlockedUntilYear ?? 0) >= state.year) {
    const remaining = Math.max(1, (member.marriageBlockedUntilYear ?? state.year) - state.year + 1);
    return {
      ok: false,
      message: `${member.marriageBlockReason ?? '家中有事'}，婚事还需顺延 ${remaining} 年。`,
    };
  }
  return { ok: true, message: '当前可以议亲。' };
}

function marriageEventCandidates(state: FamilyState): FamilyMember[] {
  return livingMembers(state).filter((member) =>
    (member.origin === '本族' || member.origin === '收养')
    && marriageEligibility(state, member).ok,
  );
}

/** 定期投资购买：最多三笔持仓，且每年只能新投一笔，避免重复点击刷收益。 */
export function buyInvestment(state: FamilyState, optionId: string): { ok: boolean; message: string } {
  const option = investmentOptionById(optionId);
  if (!option) return { ok: false, message: '这项投资已经失效。' };
  const holdings = Array.isArray(state.investments) ? state.investments : [];
  const active = holdings.filter((holding) => holding.dueYear > state.year);
  state.investments = active;
  const holdCap = investmentHoldingCap(state);
  if (active.length >= holdCap) {
    return { ok: false, message: `最多同时持有 ${holdCap} 笔投资（商贾家学越高名额越多），先等旧项目结算。` };
  }
  if (state.investmentPurchaseYear === state.year) return { ok: false, message: '本年已经投过一笔，先观察项目进展，明年再投。' };
  const quote = investmentQuote(state, option);
  if (option.allIn && quote.cashAvailable <= 0) {
    return {
      ok: false,
      message: `银钱不足以留出 ${quote.reserve} 银家用安全垫，暂时不能梭哈。`,
    };
  }
  if (state.silver < quote.payable) return { ok: false, message: `银钱不足，还差 ${quote.payable - state.silver} 银。` };
  const sequence = Math.max(0, Math.floor(state.investmentSequence ?? 0)) + 1;
  state.investmentSequence = sequence;
  state.investmentPurchaseYear = state.year;
  state.silver -= quote.payable;
  state.investmentAdCredit = Math.max(0, (state.investmentAdCredit ?? 0) - quote.creditUsed);
  state.investments.push({
    id: `investment-${state.year}-${sequence}`,
    optionId: option.id,
    name: option.name,
    style: option.style,
    principal: quote.principal,
    purchasedYear: state.year,
    dueYear: state.year + option.termYears,
  });
  const creditText = quote.creditUsed > 0 ? `，投资券抵扣 ${quote.creditUsed} 银` : '';
  const allInText = option.allIn ? `，留出 ${quote.reserve} 银家用安全垫后全押` : '';
  state.eventHistory.unshift(`第${state.year}年，投下 ${quote.principal} 银认购「${option.name}」${allInText}${creditText}，${option.termYears} 年后结算。`);
  return {
    ok: true,
    message: `已认购「${option.name}」，本金 ${quote.principal} 银${allInText}${creditText}，预计第 ${state.year + option.termYears} 年结算。`,
  };
}

function investmentRoll(holding: InvestmentHolding, option: InvestmentOption, year: number): number {
  const text = `${holding.id}:${option.id}:${holding.purchasedYear}:${year}`;
  let hash = 0;
  for (let index = 0; index < text.length; index += 1) hash = (hash * 31 + text.charCodeAt(index)) % 1000003;
  return (hash % 10000) / 10000;
}

/** 年初兑现到期投资，结算结果完全由持仓和年份决定，读档后不会重新随机。 */
export function settleInvestments(state: FamilyState): string[] {
  const holdings = Array.isArray(state.investments) ? state.investments : [];
  const settled: string[] = [];
  // 到期未领取的回款：给玩家「一次取回 / 转年金」的选择，但三年不动就自动入账，避免忘领卡住资金。
  const pendingKeep: PendingInvestmentPayout[] = [];
  (state.pendingInvestmentPayouts ?? []).forEach((payout) => {
    if (state.year - payout.dueYear >= 3) {
      state.silver += payout.amount;
      const line = `「${payout.optionName}」回款 ${payout.amount} 银搁置三年，已自动入账。`;
      state.eventHistory.unshift(`第${state.year}年，${line}`);
      settled.push(line);
    } else {
      pendingKeep.push(payout);
    }
  });
  state.pendingInvestmentPayouts = pendingKeep;
  const active: InvestmentHolding[] = [];
  holdings.forEach((holding) => {
    const option = investmentOptionById(holding.optionId);
    if (!option || holding.dueYear > state.year) {
      if (option) active.push(holding);
      return;
    }
    // P1-家学：商贾 5 级专属「投资成功率 +6%」。
    const commerceMasterBonus = state.household && styleLevelOf(state, '商贾') >= 5 ? 0.06 : 0;
    const success = investmentRoll(holding, option, state.year) < option.successRate + commerceMasterBonus;
    const successPayout = option.allIn
      ? Math.max(holding.principal, Math.round(holding.principal * (option.successMultiplier ?? 1)))
      : option.successPayout;
    const failurePayout = option.allIn
      ? Math.max(0, Math.round(holding.principal * (option.failureMultiplier ?? 0)))
      : option.failurePayout;
    const payout = success ? successPayout : failurePayout;
    const result = success
      ? `「${option.name}」如期兑现，${payout} 银待取回。`
      : `「${option.name}」项目失利，可收回 ${payout} 银。`;
    if (payout > 0) {
      state.pendingInvestmentPayouts = [
        ...(state.pendingInvestmentPayouts ?? []),
        {
          id: `po-${holding.id}-${state.year}`.slice(0, 40),
          optionName: option.name.slice(0, 16),
          amount: payout,
          dueYear: state.year,
        },
      ].slice(-8);
    }
    state.eventHistory.unshift(`第${state.year}年，${result}`);
    settled.push(result);
    // P2（策划案 §6.7）：失败不止数字归零，20% 概率牵出一桩后续家事。
    if (!success) {
      const followUpRoll = industryRoll(`invest-followup:${holding.id}:${state.year}`);
      if (followUpRoll < INVESTMENT_FOLLOWUP_CHANCE) {
        const queued = Array.isArray(state.pendingEvents) ? state.pendingEvents : [];
        const pickIndex = Math.floor(
          industryRoll(`invest-followup-pick:${holding.id}`) * INVESTMENT_FOLLOWUP_EVENT_IDS.length,
        ) % INVESTMENT_FOLLOWUP_EVENT_IDS.length;
        const pick = INVESTMENT_FOLLOWUP_EVENT_IDS[pickIndex];
        if (state.pendingEvent !== pick && !queued.includes(pick)) {
          state.pendingEvents = [...queued, pick].slice(-6);
          state.eventHistory.unshift(
            `第${state.year}年，「${option.name}」失利之后，${INVESTMENT_FOLLOWUP_TITLES[pick]}的事还没完。`,
          );
        }
      }
    }
  });
  state.investments = active.slice(-3);
  return settled;
}

function applyFamilyConsequences(state: FamilyState): string[] {
  const due = (state.familyConsequences ?? []).filter((item) => item.dueYear <= state.year);
  state.familyConsequences = (state.familyConsequences ?? []).filter((item) => item.dueYear > state.year).slice(-24);
  const lines: string[] = [];
  due.forEach((item) => {
    applyResourceDelta(state, {
      silver: item.silver,
      jade: item.jade,
      medicine: item.medicine,
      influence: item.influence,
    });
    const targets = item.targetAll
      ? livingMembers(state)
      : item.targetId
        ? [getMember(state, item.targetId)].filter((member): member is FamilyMember => Boolean(member))
        : [];
    targets.forEach((member) => {
      member.talent = Math.max(0, Math.min(999, member.talent + (item.talent ?? 0)));
      member.culture = Math.max(0, Math.min(999, member.culture + (item.culture ?? 0)));
      member.martial = Math.max(0, Math.min(999, member.martial + (item.martial ?? 0)));
      member.insight = Math.max(0, Math.min(999, member.insight + (item.insight ?? 0)));
      member.vitality = Math.max(1, Math.min(999, member.vitality + (item.vitality ?? 0)));
      member.morality = Math.max(0, Math.min(999, member.morality + (item.morality ?? 0)));
    });
    state.eventHistory.unshift(`第${state.year}年，紧急家事后续：${item.text}`);
    lines.push(item.text);
  });
  return lines;
}

function hasPolicy(state: FamilyState, policy: string): boolean {
  const active = state.activePolicies?.length
    ? state.activePolicies
    : state.policy
      ? [state.policy]
      : [];
  return active.includes(policy);
}

/**
 * 家风 / 国策的可选条目。
 *
 * 这份清单必须与所有实际结算引用保持一致：开局选择、家风面板和存档迁移
 * 都从这里取，避免再出现「面板能选、结算里没有」的假选项。
 */
export const FAMILY_POLICIES = [
  '生子嗣玉简 +3',
  '农桑本位',
  '科举兴学',
] as const;

export function isFamilyPolicy(value: string): boolean {
  return (FAMILY_POLICIES as readonly string[]).includes(value);
}

/** 排行称呼：按同代同性别的孩子数往下排，超过八人统一称幼子 / 幼女。 */
function birthRoleOf(state: FamilyState, generation: number, gender: MemberGender): MemberRole {
  const sameGender = state.members.filter((member) => member.generation === generation && member.gender === gender && member.role !== '旁支').length;
  const titles = BIRTH_ROLE_TITLES[gender];
  return titles[Math.min(sameGender, titles.length - 1)];
}

/** 出生时的暂用名（沈家长子 / 沈家次女），族中赐名后覆盖。 */
function unbornName(state: FamilyState, role: MemberRole): string {
  const base = `${state.surname}家${role}`;
  return uniqueNameWithSuffix(base, new Set(state.members.map((member) => member.name)));
}

/** 判断家中是否还有一对满足基本生育条件、只是等待恢复期或下一次生育机会的夫妻。 */
function hasActiveBirthCouple(state: FamilyState): boolean {
  return livingMembers(state).some((member) => {
    if (!member.spouseId || member.inPalace || member.age < state.adultAge || member.age > 55) return false;
    const spouse = getMember(state, member.spouseId);
    if (!spouse || !spouse.alive || spouse.departed || spouse.inPalace || spouse.gender === member.gender
      || spouse.age < state.adultAge || spouse.age > 55) return false;
    const mother = member.gender === '女' ? member : spouse;
    return mother.age >= 18
      && mother.age <= 42
      && (mother.birthCount ?? 0) < MAX_BIRTHS_PER_MOTHER;
  });
}

/**
 * 生育链路兜底：首代夫妻生育次数用尽后，自动为已经成年的本族/养子女安排一桩普通婚配。
 * 只撮合一对、只在没有可生育夫妻时触发，仍保留玩家手动安排高规格婚礼的价值。
 */
function arrangeAutomaticMarriage(state: FamilyState): string | null {
  if (hasActiveBirthCouple(state)) return null;
  // 当年刚丧偶的族人先守一年：否则会出现「夫君年初下葬、年尾改嫁」的荒诞日志。
  // 仅推迟一年，不影响后续续弦，也不会造成断嗣。
  const freshWidowed = (member: FamilyMember): boolean => {
    const late = getMember(state, member.spouseId);
    return Boolean(late && !late.alive && late.deathYear === state.year);
  };
  const candidates = livingMembers(state)
    .filter((member) => (member.origin === '本族' || member.origin === '收养')
      && marriageEligibility(state, member).ok)
    .filter((member) => !freshWidowed(member))
    .filter((member) => member.gender === '女'
      ? member.age <= 42 && (member.birthCount ?? 0) < MAX_BIRTHS_PER_MOTHER
      : member.age <= 55)
    .sort((left, right) => {
      const leftPriority = left.gender === '女' ? 0 : 1;
      const rightPriority = right.gender === '女' ? 0 : 1;
      return leftPriority - rightPriority || Math.abs(left.age - 26) - Math.abs(right.age - 26) || left.id - right.id;
    });
  const member = candidates[0];
  if (!member) return null;

  const partner = createExternalSuitor(
    state,
    member.gender === '女' ? '男' : '女',
    state.year + member.id,
    member.generation,
  );
  state.members.push(partner);
  member.spouseId = partner.id;
  partner.spouseId = member.id;
  const notice = `${member.name}与${partner.name}结亲`;
  state.eventHistory.unshift(`第${state.year}年，${member.name}成年后迟迟未婚，族中请媒人与${partner.name}结亲。新成员入族，往后的生育与家用也纳入家账。`);
  return notice;
}

/** 家族添丁：出生只报喜、不落名，等族中赐名后再正式入谱。 */
export function addChild(state: FamilyState, spouseIdOverride: number | null = null): FamilyMember | null {
  const head = getMember(state, state.currentHeadId);
  const spouse = getMember(state, spouseIdOverride ?? head?.spouseId ?? null);
  if (!head || !spouse || !head.alive || !spouse.alive || head.departed || spouse.departed || head.inPalace || spouse.inPalace) return null;
  // 生育要看母亲的身体：年龄、产后恢复期与一生生育总数都要过关
  const mother = head.gender === '女' ? head : spouse;
  const father = head.gender === '男' ? head : spouse;
  if (mother.age < 18 || mother.age > 42 || father.age < state.adultAge || father.age > 55) return null;
  if (mother.lastBirthYear != null && state.year - mother.lastBirthYear < MOTHER_RECOVERY_YEARS) return null;
  if ((mother.birthCount ?? 0) >= MAX_BIRTHS_PER_MOTHER) return null;

  const id = state.nextMemberId++;
  const childGen = Math.max(head.generation, spouse.generation) + 1;
  const childNumber = state.members.filter((member) => member.generation === childGen).length + 1;
  const gender: MemberGender = (state.year + childNumber) % 3 === 0 ? '女' : '男';
  const childRole = birthRoleOf(state, childGen, gender);
  const talentBonus = hasPolicy(state, '科举兴学') ? 3 : 0;
  const inherit = (first: number, second: number, weight = 0.58, variance = 4): number => {
    const blended = first * weight + second * (1 - weight);
    const luck = ((state.year * 7 + childNumber * 11 + Math.round(first + second)) % (variance * 2 + 1)) - variance;
    return Math.max(1, Math.min(999, Math.round(blended + luck)));
  };
  const child: FamilyMember = createMember({
    id,
    // 出生先给一个「沈家长子」式的暂用名，赐名后才换成真名
    name: unbornName(state, childRole),
    unnamed: true,
    gender,
    role: childRole,
    generation: childGen,
    age: 0,
    talent: Math.min(999, inherit(head.talent, spouse.talent, 0.65, 5) + talentBonus),
    vitality: Math.min(999, inherit(head.vitality, spouse.vitality, 0.58, 4) + (state.industries.granary?.level ?? 0) + (state.household && styleLevelOf(state, '武勋') >= 2 ? 2 : 0)),
    culture: inherit(head.culture, spouse.culture, 0.58, 3) + (state.household && styleLevelOf(state, '诗礼') >= 2 ? 2 : 0),
    martial: inherit(head.martial, spouse.martial, 0.58, 3),
    insight: inherit(head.insight, spouse.insight, 0.58, 3),
    morality: inherit(head.morality ?? 60, spouse.morality ?? 60, 0.58, 5),
    alive: true,
    spouseId: null,
    childrenIds: [],
    parentsIds: [head.id, spouse.id],
    division: '闲置',
    examUsed: false,
    examType: null,
    examPreparation: 0,
    examPreparationType: null,
    examPreparationYear: null,
    officialRank: null,
    officialInfluence: 0,
    retired: false,
    inPalace: false,
    palaceRank: null,
    anomaly: rollAnomaly(state, childNumber),
    origin: '本族',
  });
  state.members.push(child);
  head.childrenIds.push(id);
  spouse.childrenIds.push(id);
  mother.lastBirthYear = state.year;
  mother.birthCount = (mother.birthCount ?? 0) + 1;
  applyResourceDelta(state, { influence: 3 });
  state.eventHistory.unshift(`第${state.year}年，${head.name}与${spouse.name}添了${gender === '男' ? '一子' : '一女'}，孩子尚未取名，等待族中赐名。${child.anomaly ? `襁褓之中已显出「${child.anomaly}」之相。${upbringingGuideText(state, child)}` : ''}`);
  if (hasPolicy(state, '生子嗣玉简 +3')) state.jade += 3;
  return child;
}

/** 赐名：把襁褓中的暂用名换成正式名字，孩子从此正式入谱。 */
export function giveName(state: FamilyState, memberId: number, name: string): { ok: boolean; message: string } {
  const member = getMember(state, memberId);
  if (!member) return { ok: false, message: '找不到这位族人。' };
  const trimmed = name.trim().slice(0, 6);
  if (!trimmed) return { ok: false, message: '名字不能为空。' };
  if (state.members.some((candidate) => candidate.id !== member.id && candidate.name === trimmed)) {
    return { ok: false, message: `族谱中已有“${trimmed}”，请换一个名字。` };
  }
  const previous = member.name;
  member.name = trimmed;
  member.unnamed = false;
  state.eventHistory.unshift(`第${state.year}年，${previous}得名${trimmed}，正式入谱。`);
  return { ok: true, message: `${trimmed}正式入谱。` };
}

/** 遗弃：把年幼的孩子送出族门，族谱留名，但家风与势力都要受折损。 */
export function abandonChild(state: FamilyState, memberId: number): { ok: boolean; message: string } {
  const member = getMember(state, memberId);
  if (!member || !member.alive || member.departed) return { ok: false, message: '找不到这位族人。' };
  if (member.id === state.currentHeadId) return { ok: false, message: '家主不能送出族门。' };
  if (member.age > ABANDON_MAX_AGE) return { ok: false, message: `只有 ${ABANDON_MAX_AGE} 岁以下的幼年族人可以被送走。` };
  member.departed = true;
  member.departYear = state.year;
  member.departReason = '遗弃';
  member.division = '闲置';
  const head = getMember(state, state.currentHeadId);
  if (head) head.morality = Math.max(1, head.morality - 6);
  applyResourceDelta(state, { influence: -10 });
  state.silver = Math.max(0, state.silver - 15);
  state.eventHistory.unshift(`第${state.year}年，族中将幼年的${member.name}送出族门，外人议论纷纷：品行 -6，势力 -10，银钱 -15。`);
  return { ok: true, message: `${member.name}已被送走。家风受损：势力 -10、银钱 -15。` };
}

interface GrabWeekItem {
  item: string;
  detail: string;
  apply: (state: FamilyState, member: FamilyMember) => void;
  revert: (state: FamilyState, member: FamilyMember) => void;
}

const cap999 = (value: number): number => Math.min(999, value);
const clamp0n = (value: number): number => Math.max(0, value);

export const GRAB_WEEK_ITEMS: GrabWeekItem[] = [
  { item: '书卷', detail: '文才 +5',
    apply: (s, m) => { m.culture = cap999(m.culture + 5); },
    revert: (s, m) => { m.culture = clamp0n(m.culture - 5); } },
  { item: '木弓', detail: '武艺 +5，体魄 +2',
    apply: (s, m) => { m.martial = cap999(m.martial + 5); m.vitality = cap999(m.vitality + 2); },
    revert: (s, m) => { m.martial = clamp0n(m.martial - 5); m.vitality = clamp0n(m.vitality - 2); } },
  { item: '算盘', detail: '见识 +5',
    apply: (s, m) => { m.insight = cap999(m.insight + 5); },
    revert: (s, m) => { m.insight = clamp0n(m.insight - 5); } },
  { item: '药草', detail: '体魄 +5，药材 +1',
    apply: (s, m) => { m.vitality = cap999(m.vitality + 5); s.medicine += 1; },
    revert: (s, m) => { m.vitality = clamp0n(m.vitality - 5); s.medicine = clamp0n(s.medicine - 1); } },
  { item: '棋子', detail: '天资 +5，见识 +2',
    apply: (s, m) => { m.talent = cap999(m.talent + 5); m.insight = cap999(m.insight + 2); },
    revert: (s, m) => { m.talent = clamp0n(m.talent - 5); m.insight = clamp0n(m.insight - 2); } },
  { item: '画笔', detail: '文才 +3，见识 +3',
    apply: (s, m) => { m.culture = cap999(m.culture + 3); m.insight = cap999(m.insight + 3); },
    revert: (s, m) => { m.culture = clamp0n(m.culture - 3); m.insight = clamp0n(m.insight - 3); } },
  { item: '官印', detail: '品行 +5，势力 +2',
    apply: (s, m) => { m.morality = cap999(m.morality + 5); applyResourceDelta(s, { influence: 2 }); },
    revert: (s, m) => { m.morality = clamp0n(m.morality - 5); s.influence = clamp0n(s.influence - 2); } },
  { item: '玉佩', detail: '天资 +5，体魄 +2',
    apply: (s, m) => { m.talent = cap999(m.talent + 5); m.vitality = cap999(m.vitality + 2); },
    revert: (s, m) => { m.talent = clamp0n(m.talent - 5); m.vitality = clamp0n(m.vitality - 2); } },
  { item: '铜钱', detail: '见识 +2，银钱 +30',
    apply: (s, m) => { m.insight = cap999(m.insight + 2); s.silver += 30; },
    revert: (s, m) => { m.insight = clamp0n(m.insight - 2); s.silver = clamp0n(s.silver - 30); } },
  { item: '木鱼', detail: '品行 +5，体魄 +2',
    apply: (s, m) => { m.morality = cap999(m.morality + 5); m.vitality = cap999(m.vitality + 2); },
    revert: (s, m) => { m.morality = clamp0n(m.morality - 5); m.vitality = clamp0n(m.vitality - 2); } },
];

function resolveAutomaticGrabWeek(state: FamilyState, member: FamilyMember): string {
  // 同一家庭（同父）的兄弟姐妹已抓到的物品，本次不再重复
  const father = state.members.find((m) => m.gender === '男' && m.childrenIds.includes(member.id));
  const usedItems = new Set<string>();
  if (father) {
    father.childrenIds.forEach((sid) => {
      if (sid === member.id) return;
      const sib = state.members.find((m) => m.id === sid);
      if (sib && sib.grabWeekItem) usedItems.add(sib.grabWeekItem);
    });
  }
  let available = GRAB_WEEK_ITEMS.filter((o) => !usedItems.has(o.item));
  if (available.length === 0) available = GRAB_WEEK_ITEMS; // 孩子多于结果数时兜底
  const result = available[(state.year * 19 + member.id * 7) % available.length];
  result.apply(state, member);
  member.grabWeekDone = true;
  member.grabWeekItem = result.item;
  state.eventHistory.unshift(`第${state.year}年，${member.name}满一岁自动抓周，抓到${result.item}，${result.detail}。`);
  return result.item;
}

// 异相重刷（IAA 点位）：看完激励广告后，为族人换一个不同的异相
export function rerollAnomaly(state: FamilyState, memberId: number): { ok: boolean; message: string } {
  const member = getMember(state, memberId);
  if (!member || !member.alive || member.departed) return { ok: false, message: '找不到这位族人。' };
  const pool = (Object.keys(ANOMALY_DEFS) as AnomalyKey[]).filter((key) => key !== member.anomaly);
  const next = pool[Math.floor(Math.random() * pool.length)];
  member.anomaly = next;
  state.eventHistory.unshift(`第${state.year}年，${member.name}重换异相，显出「${next}」之相：${ANOMALY_DEFS[next].detail}。`);
  return { ok: true, message: `${member.name}显出「${next}」异相：${ANOMALY_DEFS[next].detail}` };
}

export function assignDivision(state: FamilyState, memberId: number, division: Division): string {
  const member = getMember(state, memberId);
  if (!member || !member.alive || member.departed) return '找不到这位族人。';
  if (member.age < 4 && division !== '闲置') return '幼儿尚未启蒙，满 4 岁后才能安排分工。';
  const requirement = DIVISION_REQUIREMENTS[division];
  if (requirement && member[requirement.stat] < requirement.value) {
    return `${division}需要${requirement.hint}，${member.name}目前还不满足。`;
  }
  const activeDivisions = state.members.filter((candidate) => candidate.alive && !candidate.departed && candidate.division !== '闲置' && candidate.id !== memberId).length;
  const slotLimit = divisionSlotLimit(state.influence);
  state.divisionSlots = Math.max(state.divisionSlots, slotLimit);
  if (division !== '闲置' && member.division === '闲置' && activeDivisions >= slotLimit) {
    return `当前只有 ${slotLimit} 个分工名额，请先提升家族势力或调整现有族人的分工。`;
  }
  member.division = division;
  const population = livingMembers(state).length;
  const bonus = population <= 4 ? 2 : population <= 8 ? 1 : 0;
  state.eventHistory.unshift(`第${state.year}年，${member.name}被安排从事${division}${bonus ? `，人少红利使年度成长额外 +${bonus}` : ''}。`);
  return `${member.name}已分配至${division}${bonus ? `，当前享有人少红利 +${bonus}` : ''}。`;
}

/** 分工的入门门槛：远行看体魄，酿造 / 学医看天资。结算与界面共用这一张表。 */
const DIVISION_REQUIREMENTS: Partial<Record<Division, { stat: DivisionStatKey; value: number; hint: string }>> = {
  远行: { stat: 'vitality', value: 70, hint: '体魄达到 70' },
  酿造: { stat: 'talent', value: 70, hint: '天资达到 70' },
  学医: { stat: 'talent', value: 60, hint: '天资达到 60' },
};

/** 每年结算时会被分工影响的属性。 */
export type DivisionStatKey = 'talent' | 'vitality' | 'culture' | 'martial' | 'insight';

export const DIVISION_STAT_LABEL: Record<DivisionStatKey, string> = {
  talent: '天资',
  vitality: '体魄',
  culture: '文才',
  martial: '武力',
  insight: '谋略',
};

/** 收益拆解里的一个小项，例如「族学书院 2」。 */
export interface DivisionGainPart {
  label: string;
  amount: number;
}

export interface DivisionStatGain {
  key: DivisionStatKey;
  label: string;
  amount: number;
  parts: DivisionGainPart[];
}

/** 某位族人从事某项分工时，每年结算能拿到的全部收益。 */
export interface DivisionAnnualGain {
  division: Division;
  stats: DivisionStatGain[];
  silver: number;
  silverParts: DivisionGainPart[];
  medicine: number;
  medicineParts: DivisionGainPart[];
  /** 远行专属：每 7 年带回一件传家宝。 */
  treasure: { everyYears: number; due: boolean; name: string } | null;
  /** 当前是否满足这项分工的入门门槛。 */
  metRequirement: boolean;
  requirementHint: string | null;
  /** 非空表示按当前状态本年拿不到收益（例如远行体魄跌破 70）。 */
  inactiveReason: string | null;
}

/**
 * 计算某位族人从事指定分工时每年结算的收益。
 * 岁末结算（advanceYear）与界面上的「每年产出」提示都走这里，避免两处数字对不上。
 */
export function divisionAnnualGain(state: FamilyState, member: FamilyMember, division: Division): DivisionAnnualGain {
  const population = livingMembers(state).length;
  const peopleBonus = population <= 4 ? 2 : population <= 8 ? 1 : 0;
  const anomaly = member.anomaly ? ANOMALY_DEFS[member.anomaly] : undefined;
  const growth = (base: number, stat: DivisionStatKey): number => {
    const rate = anomaly && anomaly.stat === stat ? anomaly.rate : 0;
    return Math.max(0, Math.round(base * (1 + rate)));
  };
  const statGain = (key: DivisionStatKey, parts: DivisionGainPart[]): DivisionStatGain | null => {
    const base = parts.reduce((sum, part) => sum + part.amount, 0);
    if (base <= 0) return null;
    const amount = growth(base, key);
    const shown = parts.filter((part) => part.amount !== 0);
    const anomalyDelta = amount - base;
    if (anomalyDelta !== 0) shown.push({ label: member.anomaly ?? '异相', amount: anomalyDelta });
    return { key, label: DIVISION_STAT_LABEL[key], amount, parts: shown };
  };
  const schoolLevel = state.industries.school?.level ?? 0;
  const martialHallLevel = state.industries.martialHall?.level ?? 0;
  const clinicLevel = state.industries.clinic?.level ?? 0;
  const farmLevel = state.industries.farm?.level ?? 0;
  const shopLevel = state.industries.shop?.level ?? 0;
  const result: DivisionAnnualGain = {
    division,
    stats: [],
    silver: 0,
    silverParts: [],
    medicine: 0,
    medicineParts: [],
    treasure: null,
    metRequirement: true,
    requirementHint: null,
    inactiveReason: null,
  };
  const requirement = DIVISION_REQUIREMENTS[division];
  if (requirement && member[requirement.stat] < requirement.value) {
    result.metRequirement = false;
    const current = member[requirement.stat];
    result.requirementHint = `${division}需要${requirement.hint}，当前 ${current}（还差 ${requirement.value - current}）`;
  }
  switch (division) {
    case '修文': {
      const gain = statGain('culture', [
        { label: '基础', amount: 3 },
        { label: '族学书院', amount: schoolLevel },
        { label: '人少红利', amount: peopleBonus },
        { label: '百家争鸣', amount: state.dynasty === '百家争鸣' ? 1 : 0 },
      ]);
      if (gain) result.stats.push(gain);
      break;
    }
    case '习武': {
      const martial = statGain('martial', [
        { label: '基础', amount: 3 },
        { label: '武馆演武场', amount: martialHallLevel },
        { label: '人少红利', amount: peopleBonus },
        { label: '边陲乱世', amount: state.dynasty === '边陲乱世' ? 1 : 0 },
      ]);
      if (martial) result.stats.push(martial);
      const vitality = statGain('vitality', [{ label: '基础', amount: 1 }]);
      if (vitality) result.stats.push(vitality);
      break;
    }
    case '酿造': {
      const insight = statGain('insight', [
        { label: '基础', amount: 3 },
        { label: '人少红利', amount: peopleBonus },
      ]);
      if (insight) result.stats.push(insight);
      result.medicine = 1;
      result.medicineParts = [{ label: '基础', amount: 1 }];
      break;
    }
    case '远行': {
      if (member.vitality < 70) {
        result.inactiveReason = `体魄不足 70（当前 ${member.vitality}），本年没有收益`;
        break;
      }
      const insight = statGain('insight', [
        { label: '基础', amount: 4 },
        { label: '人少红利', amount: peopleBonus },
      ]);
      if (insight) result.stats.push(insight);
      const dueYear = state.year + 1;
      // 鸿运当头：远行带回传家宝的周期由 7 年缩短为 5 年。
      const treasureCycle = member.anomaly === '鸿运当头' ? 5 : 7;
      result.treasure = {
        everyYears: treasureCycle,
        due: (dueYear + member.id) % treasureCycle === 0,
        name: (dueYear + member.id) % 2 === 0 ? '赤芝' : '沉海珠',
      };
      break;
    }
    case '学医': {
      const talent = statGain('talent', [
        { label: '基础', amount: 1 },
        { label: '人少红利', amount: peopleBonus },
      ]);
      if (talent) result.stats.push(talent);
      const vitality = statGain('vitality', [
        { label: '基础', amount: 2 },
        { label: '医馆', amount: clinicLevel },
      ]);
      if (vitality) result.stats.push(vitality);
      // P1-家学：医道 5 级专属「药材年产 +2」。
      const yiMasterBonus = state.household && styleLevelOf(state, '医道') >= 5 ? 2 : 0;
      // 妙手回春：描述写的是「学医分工药材产出提高」，此前只影响属性成长，这里补上药材。
      const herbBase = 1 + clinicLevel + yiMasterBonus;
      const herbSilver = member.anomaly === '妙手回春' ? Math.max(1, Math.round(herbBase * 1.5)) : herbBase;
      result.medicine = herbSilver;
      result.medicineParts = [
        { label: '基础', amount: 1 },
        { label: '医馆', amount: clinicLevel },
        ...(yiMasterBonus > 0 ? [{ label: '医道家学', amount: yiMasterBonus }] : []),
        ...(herbSilver !== herbBase ? [{ label: '妙手回春', amount: herbSilver - herbBase }] : []),
      ];
      break;
    }
    case '经商': {
      const insight = statGain('insight', [
        { label: '基础', amount: 2 },
        { label: '人少红利', amount: peopleBonus },
      ]);
      if (insight) result.stats.push(insight);
      // 商贾奇才：描述写的是「经商分工银钱产出提高」，必须落在银钱上。
      const tradeBase = 4 + peopleBonus * 2 + shopLevel * 4;
      const tradeSilver = Math.round(tradeBase * (member.anomaly === '商贾奇才' ? 1.15 : 1));
      result.silver = tradeSilver;
      result.silverParts = [
        { label: '基础', amount: 4 },
        { label: '人少红利', amount: peopleBonus * 2 },
        { label: `南街铺面 ${shopLevel} 级`, amount: shopLevel * 4 },
        ...(tradeSilver !== tradeBase ? [{ label: '商贾奇才', amount: tradeSilver - tradeBase }] : []),
      ];
      break;
    }
    case '务农': {
      const vitality = statGain('vitality', [
        { label: '基础', amount: 2 },
        { label: '人少红利', amount: peopleBonus },
      ]);
      if (vitality) result.stats.push(vitality);
      // 农桑熟手：务农银钱产出 +15%。
      const farmBase = 3 + peopleBonus + farmLevel * 3;
      const farmSilver = Math.round(farmBase * (member.anomaly === '农桑熟手' ? 1.15 : 1));
      result.silver = farmSilver;
      result.silverParts = [
        { label: '基础', amount: 3 },
        { label: '人少红利', amount: peopleBonus },
        { label: `溪畔良田 ${farmLevel} 级`, amount: farmLevel * 3 },
        ...(farmSilver !== farmBase ? [{ label: '农桑熟手', amount: farmSilver - farmBase }] : []),
      ];
      break;
    }
    default:
      break;
  }
  return result;
}

export type ActiveDivision = Exclude<Division, '闲置'>;

/** 可以由「智能分工」自动安排的岗位顺序，也决定同分时的稳定排序。 */
export const ACTIVE_DIVISIONS: ActiveDivision[] = [
  '修文',
  '习武',
  '酿造',
  '远行',
  '学医',
  '经商',
  '务农',
];

export interface DivisionPlanItem {
  memberId: number;
  memberName: string;
  from: Division;
  to: ActiveDivision;
  reason: string;
  score: number;
}

export interface DivisionPlan {
  assignments: DivisionPlanItem[];
  slotLimit: number;
  activeBefore: number;
  eligibleIdle: number;
  message: string;
}

export interface DivisionPlanApplyResult {
  ok: boolean;
  count: number;
  message: string;
}

const DIVISION_SCORE_PROFILES: Record<ActiveDivision, Array<[DivisionStatKey, number]>> = {
  修文: [['culture', 1.1], ['talent', 0.55], ['insight', 0.25]],
  习武: [['martial', 1.1], ['vitality', 0.55], ['talent', 0.2]],
  酿造: [['talent', 0.9], ['insight', 0.65], ['vitality', 0.2]],
  远行: [['vitality', 0.9], ['insight', 0.65], ['martial', 0.2]],
  学医: [['talent', 0.85], ['vitality', 0.7], ['insight', 0.2]],
  经商: [['insight', 1.0], ['talent', 0.35], ['culture', 0.15]],
  务农: [['vitality', 0.95], ['insight', 0.35], ['talent', 0.15]],
};

function divisionPlanReason(member: FamilyMember, division: ActiveDivision): string {
  const profile = DIVISION_SCORE_PROFILES[division];
  const strongest = [...profile]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([stat]) => `${DIVISION_STAT_LABEL[stat]} ${member[stat]}`);
  const anomalyDef = member.anomaly ? ANOMALY_DEFS[member.anomaly] : undefined;
  const anomaly = anomalyDef
    && profile.some(([stat]) => stat === anomalyDef.stat)
    ? ` · ${member.anomaly}`
    : '';
  return `${strongest.join(' · ')}${anomaly}`;
}

function scoreDivisionCandidate(
  state: FamilyState,
  member: FamilyMember,
  division: ActiveDivision,
  assignedCounts: ReadonlyMap<ActiveDivision, number>,
): number {
  const gain = divisionAnnualGain(state, member, division);
  if (!gain.metRequirement) return Number.NEGATIVE_INFINITY;

  const profileScore = DIVISION_SCORE_PROFILES[division]
    .reduce((sum, [stat, weight]) => sum + member[stat] * weight, 0);
  const gainScore = gain.stats.reduce((sum, stat) => sum + stat.amount * 8, 0);
  const silverUrgency = state.silver < 100 ? 3 : 1.2;
  const medicineUrgency = state.medicine < 3 ? 8 : 2;
  let score = profileScore
    + gainScore
    + gain.silver * silverUrgency
    + gain.medicine * medicineUrgency
    + (gain.treasure?.due ? 12 : 0);

  // 异相对岗位收益的正负影响纳入排序，避免把负面体质优先派去吃同类成长。
  if (member.anomaly) {
    const anomaly = ANOMALY_DEFS[member.anomaly];
    if (DIVISION_SCORE_PROFILES[division].some(([stat]) => stat === anomaly.stat)) {
      score += anomaly.rate * 100;
    }
  }
  if (state.silver < 80) {
    if (division === '经商') score += 26;
    if (division === '务农') score += 16;
  }
  if (state.medicine < 2) {
    if (division === '学医') score += 30;
    if (division === '酿造') score += 14;
  }

  // 贪多会让所有人挤在同一岗位，轻微的多样性惩罚让计划更稳定、也更容易读懂。
  score -= (assignedCounts.get(division) ?? 0) * 12;
  return score;
}

/** 生成只补闲置名额的分工方案，不修改存档。 */
export function planDivisionAssignments(state: FamilyState): DivisionPlan {
  const living = livingMembers(state);
  const activeBefore = living.filter((member) => member.division !== '闲置').length;
  const slotLimit = divisionSlotLimit(state.influence);
  const eligible = living.filter((member) =>
    member.division === '闲置'
    && member.age >= 4
    && !member.inPalace,
  );
  const room = Math.max(0, slotLimit - activeBefore);
  const assignments: DivisionPlanItem[] = [];
  const remaining = [...eligible];
  const assignedCounts = new Map<ActiveDivision, number>();
  ACTIVE_DIVISIONS.forEach((division) => assignedCounts.set(
    division,
    living.filter((member) => member.division === division).length,
  ));

  for (let i = 0; i < room && remaining.length; i += 1) {
    const ranked: Array<{ member: FamilyMember; division: ActiveDivision; score: number; divisionIndex: number }> = [];
    remaining.forEach((member) => {
      ACTIVE_DIVISIONS.forEach((division, divisionIndex) => {
        const score = scoreDivisionCandidate(state, member, division, assignedCounts);
        if (Number.isFinite(score)) ranked.push({ member, division, score, divisionIndex });
      });
    });
    ranked.sort((a, b) => b.score - a.score
      || a.member.id - b.member.id
      || a.divisionIndex - b.divisionIndex);
    const best = ranked[0];
    if (!best) break;
    assignments.push({
      memberId: best.member.id,
      memberName: best.member.name,
      from: '闲置',
      to: best.division,
      reason: divisionPlanReason(best.member, best.division),
      score: Math.round(best.score),
    });
    assignedCounts.set(best.division, (assignedCounts.get(best.division) ?? 0) + 1);
    remaining.splice(remaining.findIndex((member) => member.id === best.member.id), 1);
  }

  const message = assignments.length
    ? `可为 ${assignments.length} 位闲置族人补齐分工，已有安排不会被改动。`
    : room <= 0
      ? `当前分工名额已满（${activeBefore}/${slotLimit}）。`
      : eligible.length === 0
        ? '暂无满足年龄、在府且处于闲置状态的族人。'
        : '暂无满足岗位门槛的自动安排。';
  return {
    assignments,
    slotLimit,
    activeBefore,
    eligibleIdle: eligible.length,
    message,
  };
}

/** 应用已预览的分工方案，只生成一条纪事并由调用方统一保存。 */
export function applyDivisionPlan(state: FamilyState, plan: DivisionPlan): DivisionPlanApplyResult {
  const slotLimit = divisionSlotLimit(state.influence);
  state.divisionSlots = Math.max(state.divisionSlots, slotLimit);
  const active = livingMembers(state).filter((member) => member.division !== '闲置').length;
  const room = Math.max(0, slotLimit - active);
  if (room <= 0) return { ok: false, count: 0, message: `当前分工名额已满（${active}/${slotLimit}）。` };

  const accepted: Array<{ member: FamilyMember; division: ActiveDivision }> = [];
  const seen = new Set<number>();
  for (const item of plan.assignments) {
    if (accepted.length >= room || seen.has(item.memberId)) continue;
    const member = getMember(state, item.memberId);
    if (!member || !member.alive || member.departed || member.inPalace
      || member.division !== '闲置' || member.age < 4) continue;
    const gain = divisionAnnualGain(state, member, item.to);
    if (!gain.metRequirement) continue;
    accepted.push({ member, division: item.to });
    seen.add(member.id);
  }
  if (!accepted.length) return { ok: false, count: 0, message: '方案已失效，请重新生成智能分工预览。' };

  accepted.forEach(({ member, division }) => { member.division = division; });
  const names = accepted.map(({ member, division }) => `${member.name}→${division}`).join('、');
  state.eventHistory.unshift(`第${state.year}年，智能分工安排：${names}。已有分工保持不变。`);
  return {
    ok: true,
    count: accepted.length,
    message: `已为 ${accepted.length} 位族人安排分工，原有安排保持不变。`,
  };
}

/** 把收益拆成「一行结论 + 一行明细」，人物卡与分工界面都直接用这两行字。 */
export function formatDivisionGain(gain: DivisionAnnualGain, compact = false): { headline: string; detail: string } {
  const summary: string[] = gain.stats.map((stat) => `${stat.label} +${stat.amount}`);
  if (gain.silver) summary.push(`银钱 +${gain.silver}`);
  if (gain.medicine) summary.push(`药材 +${gain.medicine}`);
  if (gain.treasure?.due) summary.push('传家宝');
  const shortPartLabel = (label: string): string => label
    .replace('人少红利', '人少')
    .replace(/^溪畔良田 /, '良田 ')
    .replace(/^南街铺面 /, '铺面 ')
    .replace('族学书院', '书院')
    .replace('武馆演武场', '武馆');
  const partText = (list: DivisionGainPart[]): string =>
    list
      .filter((part) => part.amount !== 0)
      .map((part) => `${shortPartLabel(part.label)}${compact ? '' : ' '}${part.amount}`)
      .join(compact ? '+' : ' + ');
  if (gain.inactiveReason) {
    return {
      headline: '每年无产出',
      detail: summary.length ? `${gain.inactiveReason}；达标后：${summary.join(' · ')}` : gain.inactiveReason,
    };
  }
  if (!summary.length) {
    return { headline: '每年无产出', detail: '闲置：不产出' };
  }
  const parts: string[] = gain.stats.map((stat) => `${stat.label}：${partText(stat.parts)}`);
  // 没建起来的产业（0 级）不写进明细，免得出现「铺面 0 级 0」这种噪音
  if (gain.silver) parts.push(`银钱：${partText(gain.silverParts)}`);
  if (gain.medicine) parts.push(`药材：${partText(gain.medicineParts)}`);
  if (gain.treasure) parts.push(`远行：每${compact ? '' : ' '}${gain.treasure.everyYears}年可能带回传家宝`);
  return { headline: `每年 ${summary.join(' · ')}`, detail: parts.join('；') };
}

export function applyOfflineIncome(state: FamilyState, elapsedMs: number): number {
  const offlineYears = Math.min(30, Math.floor(Math.max(0, elapsedMs) / (24 * 60 * 60 * 1000)));
  if (offlineYears <= 0) return 0;
  // 离线按「逐年重算」而不是「年均值 × 年数」：行情、矿脉、窑口、维护、摊派都是逐年变化的，
  // 一次算完会让面板预测和实际到账长期对不上账。
  const startSilver = state.silver;
  let totalIncome = 0;
  let totalExpense = 0;
  for (let index = 0; index < offlineYears; index += 1) {
    const year = state.year + index;
    prepareIndustryYear(state, INDUSTRY_DEFS, year);
    const breakdown = industryIncomeBreakdown(
      state,
      INDUSTRY_DEFS,
      year,
      courtIndustryIncomeMultiplier(state) * houseOriginIncomeMultiplier(state),
    );
    const cash = settleIndustryCash(state, INDUSTRY_DEFS, year);
    const gross = breakdown.totalIncome + cash.silver;
    const silverAtStart = state.silver;
    state.silver = Math.max(0, state.silver + gross);
    const expense = annualExpense(state, silverAtStart);
    state.silver = Math.max(0, state.silver - expense.total);
    totalIncome += gross;
    totalExpense += expense.total;
    state.lastAnnualIncome = breakdown.totalIncome;
    state.lastIndustryIncome = breakdown.perIndustry;
    state.lastIndustryBranchIncome = breakdown.branchIncome;
  }
  const net = state.silver - startSilver;
  state.eventHistory.unshift(
    `离线 ${offlineYears} 年，产业与杂项共得银 ${totalIncome}，家用与摊派支出 ${totalExpense}，净 ${net >= 0 ? '+' : ''}${net} 银。`,
  );
  state.lastSavedAt = Date.now();
  return net;
}

export function investIndustry(state: FamilyState, key: IndustryKey): { ok: boolean; message: string } {
  const definition = INDUSTRY_DEFS[key];
  const industry = state.industries[key];
  if (!definition || !industry) return { ok: false, message: '产业不存在。' };
  if (state.influence < definition.unlockInfluence) return { ok: false, message: `${definition.name}需要家族势力达到 ${definition.unlockInfluence} 才能置办。` };
  if (industry.level >= industry.maxLevel) return { ok: false, message: `${industry.name}已经达到最高等级。` };
  const cost = industry.upgradeCost + industry.level * 40;
  if (state.silver < cost) return { ok: false, message: `还差 ${cost - state.silver} 银钱。` };
  state.silver -= cost;
  industry.level += 1;
  applyResourceDelta(state, { influence: industry.level === 1 ? 8 : 4 });
  state.eventHistory.unshift(`第${state.year}年，${industry.name}升至${industry.level}级。`);
  return { ok: true, message: `${industry.name}已升至${industry.level}级，花费 ${cost} 银。` };
}

/** 产业事故结算：只会损伤当前有等级的产业，不会凭空让未置办的产业破产。 */
export function applyIndustryDamage(state: FamilyState, effect: IndustryDamageEffect, eventTitle = '产业事故'): string {
  const activeKeys = (Object.keys(INDUSTRY_DEFS) as IndustryKey[])
    .filter((key) => (state.industries[key]?.level ?? 0) > 0);
  if (!activeKeys.length) return '当前没有已置办的产业受损。';
  const requested = effect.key && effect.key !== 'random' ? effect.key : undefined;
  const key = requested && activeKeys.includes(requested)
    ? requested
    : activeKeys[(state.year + eventTitle.length + livingMembers(state).length) % activeKeys.length];
  const industry = state.industries[key];
  const oldLevel = industry.level;
  // 产业事故不再把家业直接清零：破产也保留最后 1 级根基，
  // 避免「田被打回 0 级 → 永远没钱恢复」的死亡螺旋。
  const nextLevel = effect.bankrupt
    ? 1
    : Math.max(1, oldLevel - Math.max(1, Math.floor(effect.levels ?? 1)));
  industry.level = nextLevel;
  const detail = nextLevel >= oldLevel
    ? `${industry.name}已只剩最后一点根基（${oldLevel} 级），勉强撑住没有彻底断掉`
    : effect.bankrupt
      ? `${industry.name}被迫停业，只剩最后一点根基（${nextLevel} 级）`
      : `${industry.name}由 ${oldLevel} 级降至 ${nextLevel} 级`;
  const reason = effect.reason ? `（${effect.reason}）` : '';
  state.eventHistory.unshift(`第${state.year}年，${eventTitle}：${detail}${reason}。`);
  return detail;
}

/** 重整 1 级产业的最低银钱门槛：远低于正常升级，给破产后的家族一条翻身路。 */
export const INDUSTRY_RECOVERY_COST = 40;

/**
 * 单项产业的重整价：约为「正常升到 2 级」的 2/3，既救得起急，
 * 又必然高于「2 级变卖所得」，避免「重整→变卖→再重整」刷银钱。
 */
export function industryRecoveryCost(key: IndustryKey): number {
  const definition = INDUSTRY_DEFS[key];
  if (!definition) return INDUSTRY_RECOVERY_COST;
  return Math.max(INDUSTRY_RECOVERY_COST, Math.round((definition.upgradeCost + 40) * 0.66));
}

/**
 * 重整家业：仅在产业停在 1 级（被事故打断或刚置办）时可用。
 * 花少量银钱换回 1 级元气，避免玩家在谷底只能等广告赈济。
 */
export function recoverIndustry(
  state: FamilyState,
  key: IndustryKey,
  options: { free?: boolean } = {},
): { ok: boolean; message: string } {
  const definition = INDUSTRY_DEFS[key];
  const industry = state.industries[key];
  if (!definition || !industry) return { ok: false, message: '产业不存在。' };
  if (industry.level <= 0) return { ok: false, message: `${industry.name}已经不在了，需要重新置办。` };
  if (industry.level >= industry.maxLevel) return { ok: false, message: `${industry.name}已经达到最高等级。` };
  if (industry.level > 1) return { ok: false, message: `${industry.name}尚有 ${industry.level} 级根基，无需重整。` };
  // 求助位「求匠人重整」发的是免单券：本年第一次重整不花银，券由调用方作废。
  const cost = options.free ? 0 : industryRecoveryCost(key);
  if (state.silver < cost) {
    return { ok: false, message: `还差 ${cost - state.silver} 银钱才能重整家业。` };
  }
  if (cost > 0) state.silver -= cost;
  industry.level += 1;
  applyResourceDelta(state, { influence: 3 });
  state.eventHistory.unshift(
    cost > 0
      ? `第${state.year}年，${industry.name}重整复业，花去 ${cost} 银，恢复至 ${industry.level} 级。`
      : `第${state.year}年，${industry.name}得匠人相助重整复业，未费银钱，恢复至 ${industry.level} 级。`,
  );
  return {
    ok: true,
    message: cost > 0
      ? `${industry.name}已重整至 ${industry.level} 级，花费 ${cost} 银。`
      : `${industry.name}已重整至 ${industry.level} 级，匠人分文未取。`,
  };
}

export function marryMembers(state: FamilyState, firstId: number, secondId: number, ceremony: Ceremony): { ok: boolean; message: string } {
  const first = getMember(state, firstId);
  const second = getMember(state, secondId);
  const jadeCost: Record<Ceremony, number> = { 普通婚礼: 0, 豪华婚礼: 5, 盛大婚礼: 20 };
  const influenceGain: Record<Ceremony, number> = { 普通婚礼: 5, 豪华婚礼: 20, 盛大婚礼: 50 };
  // 亲友随礼：婚礼越隆重，礼金越厚（部分抵充办婚开销）
  const giftSilver: Record<Ceremony, number> = { 普通婚礼: 20, 豪华婚礼: 60, 盛大婚礼: 150 };
  if (!first || !second || first.id === second.id || !first.alive || !second.alive || first.departed || second.departed) return { ok: false, message: '婚配对象不存在。' };
  const firstEligibility = marriageEligibility(state, first);
  const secondEligibility = marriageEligibility(state, second);
  if (!firstEligibility.ok) return { ok: false, message: `${first.name}：${firstEligibility.message}` };
  if (!secondEligibility.ok) return { ok: false, message: `${second.name}：${secondEligibility.message}` };
  if (first.gender === second.gender) return { ok: false, message: '需要两位达到成年年龄的异性族人。' };
  if (first.inPalace || second.inPalace) return { ok: false, message: '其中一位族人已入宫，不能另行婚配。' };
  const firstParents = first.parentsIds ?? [];
  const secondParents = second.parentsIds ?? [];
  if (firstParents.some((parentId) => secondParents.includes(parentId))) return { ok: false, message: '近亲之间不能安排婚配。' };
  if (state.jade < jadeCost[ceremony]) return { ok: false, message: `玉简不足，需要 ${jadeCost[ceremony]} 枚。` };
  state.jade -= jadeCost[ceremony];
  // 再婚（续弦）：把亡故 / 离族配偶留下的旧 spouseId 清掉，双方族谱链一并解绑。
  clearStaleSpouseLink(state, first);
  clearStaleSpouseLink(state, second);
  first.spouseId = second.id;
  second.spouseId = first.id;
  applyResourceDelta(state, { influence: influenceGain[ceremony] });
  state.silver += giftSilver[ceremony];
  state.eventHistory.unshift(`第${state.year}年，${first.name}与${second.name}结为夫妻，举行${ceremony}，亲友随礼 ${giftSilver[ceremony]} 银。`);
  return { ok: true, message: `${ceremony}完成，势力 +${influenceGain[ceremony]}，随礼 ${giftSilver[ceremony]} 银。` };
}

const SUITOR_MALE_NAMES = ['顾远舟','萧承礼','韩知行','裴长庚','陆文昭','谢砚秋','方既明','柳风眠','江临溪','温伯阳','霍青山','傅斯年','尤少卿','云逸飞','穆怀安','秦若水','魏惊鸿','尤在田','孟疏桐','崔季陵'];
const SUITOR_FEMALE_NAMES = ['苏晚棠','沈月白','顾青萝','林婉清','许念慈','宋伊人','柳如是','方灵素','江采苹','孟冬儿','薛若兰','韩佩珊','云书雁','温静娴','霍明曦','谢云袖','裴语燕','陆婉莹','崔凝霜','邓紫菱'];

export function createExternalSuitor(state: FamilyState, gender: MemberGender, seed = 0, generation = 2): FamilyMember {
  const id = state.nextMemberId++;
  const pool = gender === '男' ? SUITOR_MALE_NAMES : SUITOR_FEMALE_NAMES;
  // 族谱里不能出现两个同名的人：先挑还没被占用的候选名，池子用尽才随机凑一个
  const existing = new Set(state.members.map((member) => member.name));
  const unused = pool.filter((candidate) => !existing.has(candidate));
  const name = unused.length ? unused[Math.floor(Math.random() * unused.length)] : uniqueRandomName(state, gender);
  const portraitVariant = gender === '女' ? Math.floor(Math.random() * 8) : Math.floor(Math.random() * 4);
  // 天生丽质：族中有人带此相时，媒人更愿意引荐门第更好的候选。
  const charmBonus = familyHasAnomaly(state, '天生丽质') ? 8 : 0;
  const r = () => Math.floor(Math.random() * 60) + 30 + charmBonus;
  const suitor = createMember({
    id,
    name,
    gender,
    role: '旁支',
    portraitVariant,
    generation,
    age: 20 + Math.floor(Math.random() * 8),
    talent: r() + 20,
    vitality: r() + 25,
    culture: r(),
    martial: r(),
    insight: r(),
    morality: r() + 20,
    alive: true,
    spouseId: null,
    childrenIds: [],
    division: '闲置',
    examUsed: false,
    examType: null,
    examPreparation: 0,
    examPreparationType: null,
    examPreparationYear: null,
    officialRank: null,
    officialInfluence: 0,
    retired: false,
    inPalace: false,
    palaceRank: null,
    origin: '外姓',
  });
  return suitor;
}

export function addExternalSuitor(state: FamilyState, gender: MemberGender): FamilyMember {
  const suitor = createExternalSuitor(state, gender);
  state.members.push(suitor);
  return suitor;
}

/** 「神品」下限：激励广告奖励里「全属性金色」的判定线 */
export const GOLDEN_STAT_MIN = QUALITY_TIERS[QUALITY_TIERS.length - 1].min;

/** 金相：天资 / 体魄 / 文才 / 武艺 / 谋略 五项全部达到金色线。 */
export function isGoldenMember(member: FamilyMember): boolean {
  return (['talent', 'vitality', 'culture', 'martial', 'insight'] as const).every((key) => member[key] >= GOLDEN_STAT_MIN);
}

/** 光荣堂收录：金相之才、朝堂显贵、后宫高位。 */
export const GLORY_OFFICIAL_RANKS = ['一品', '二品'];
export const GLORY_PALACE_RANKS = ['皇后', '贵妃', '妃'];

export function gloryTagsOf(member: FamilyMember): string[] {
  const tags: string[] = [];
  if (isGoldenMember(member)) tags.push('金相');
  if (member.officialRank && GLORY_OFFICIAL_RANKS.includes(member.officialRank)) tags.push(`${member.officialRank}官员`);
  if (member.palaceRank && GLORY_PALACE_RANKS.includes(member.palaceRank)) tags.push(`宫中${member.palaceRank}`);
  return tags;
}

function gloryWeight(member: FamilyMember): number {
  const tags = gloryTagsOf(member);
  let weight = 0;
  if (tags.includes('金相')) weight += 40;
  if (tags.includes('宫中皇后')) weight += 40;
  if (tags.includes('一品官员')) weight += 30;
  if (tags.includes('宫中贵妃')) weight += 24;
  if (tags.includes('二品官员')) weight += 22;
  if (tags.includes('宫中妃')) weight += 16;
  return weight;
}

/** 光荣堂名录：按荣耀分量排序，已故族人也照旧入堂。 */
export function gloryMembers(state: FamilyState): FamilyMember[] {
  return state.members
    .filter((member) => gloryTagsOf(member).length > 0)
    .sort((a, b) => gloryWeight(b) - gloryWeight(a) || a.generation - b.generation || a.id - b.id);
}

/** IAA 奖励专用：五项属性全部在金色线以上的媒人候选。 */
export function createGoldenSuitor(state: FamilyState, gender: MemberGender, seed = 0, generation = 2): FamilyMember {
  const suitor = createExternalSuitor(state, gender, seed, generation);
  const gold = (): number => GOLDEN_STAT_MIN + 2 + Math.floor(Math.random() * 7);
  suitor.talent = gold();
  suitor.vitality = gold();
  suitor.culture = gold();
  suitor.martial = gold();
  suitor.insight = gold();
  suitor.morality = gold();
  return suitor;
}

export interface ExamTier { min: number; rank: string }
/** 科举品级线：录取名额收紧后，达到低品不再等同于轻松入仕。 */
export const EXAM_TIERS: ExamTier[] = [
  { min: 292, rank: '一品' },
  { min: 258, rank: '二品' },
  { min: 228, rank: '三品' },
  { min: 204, rank: '四品' },
  { min: 183, rank: '五品' },
  { min: 165, rank: '六品' },
  { min: 148, rank: '七品' },
  { min: 132, rank: '八品' },
  { min: 118, rank: '九品' },
];

function examAttribute(value: number): number {
  const normalized = Math.max(0, value);
  if (normalized <= 110) return normalized;
  // 高属性仍然有价值，但不能只靠多年堆数值把科场变成必胜按钮。
  return 110 + Math.min(90, (normalized - 110) * 0.22);
}

/**
 * 本届科场的竞争压力：
 * - 年代越晚，朝廷取士越严；
 * - 同科已完成备考的人越多，名额越挤；
 * - 同方向已有入仕者越多，评卷标准越容易被抬高。
 */
export function examPressureOf(state: FamilyState, examType: ExamType): number {
  const readyCandidates = livingMembers(state).filter((member) => !member.examUsed
    && !member.inPalace
    && member.gender === '男'
    && member.age >= state.adultAge
    && member.examPreparationType === examType
    && (member.examPreparation ?? 0) >= 3).length;
  const experiencedCandidates = state.members.filter((member) => member.examUsed && member.examType === examType).length;
  const eraPressure = Math.min(24, Math.floor(Math.max(0, state.year - 1) / 6) * 3);
  const cohortPressure = Math.min(12, Math.max(0, readyCandidates - 1) * 3);
  const priorPressure = Math.min(10, Math.floor(experiencedCandidates / 2));
  return eraPressure + cohortPressure + priorPressure;
}

export function examRankOf(score: number, pressure = 0): string | null {
  const evaluatedScore = Math.max(0, score - Math.max(0, pressure));
  return EXAM_TIERS.find((tier) => evaluatedScore >= tier.min)?.rank ?? null;
}

function hasHighRankAncestor(state: FamilyState, member: FamilyMember): boolean {
  const parents = (member.parentsIds ?? []).map((parentId) => getMember(state, parentId)).filter((parent): parent is FamilyMember => Boolean(parent));
  return parents.some((parent) => parent.officialRank === '一品' || parent.officialRank === '二品'
    || (parent.parentsIds ?? []).some((grandparentId) => ['一品', '二品'].includes(getMember(state, grandparentId)?.officialRank ?? '')));
}

/** 皇城四轨满值被动：钱粮满值让产业年入 +5%，只参与计算、不写回字段。 */
export function courtIndustryIncomeMultiplier(state: FamilyState): number {
  return (state.court?.achievements.钱粮 ?? 0) >= 100 ? 1.05 : 1;
}

/** 皇城四轨满值被动与结局赐予的科举永久加成（教化满值 +5；致仕荣归 +5；清流领袖 +3）。 */
export function courtExamBonus(state: FamilyState): number {
  let bonus = (state.court?.achievements.教化 ?? 0) >= 100 ? 5 : 0;
  if (state.court?.ending === 'CE1') bonus += 5;
  if (state.court?.ending === 'CE3') bonus += 3;
  return bonus;
}

/** 鸿胪寺折算用的地方派加成：河工满值时，地方派态度在计算层面 +15。 */
export function courtLocalFactionBonus(state: FamilyState): number {
  return courtLocalFactionBonusOf(state.court);
}

/** CourtState 版本的地方派加成（供只持有 CourtState 的判定复用）。 */
export function courtLocalFactionBonusOf(court: CourtState | null | undefined): number {
  return (court?.achievements?.河工 ?? 0) >= 100 ? 15 : 0;
}

/**
 * 派系「有效态度」：节点原始 attitude 叠加四轨满值被动后参与一切计算与展示。
 *
 * 河工满 100 时地方派 +15（见 18 卷「满值被动」：只参与计算，不写回字段）。
 * 集中到一个函数里取值，避免出现「势力图 +15、判定没加」的撕裂。
 * 只读 CourtState 的调用方（courtSystems / courtPlanV2）用这个；
 * 手上只有 FamilyState 时用 courtFactionAttitudeOf。
 */
export function courtFactionAttitude(court: CourtState | null | undefined, faction: CourtFactionId): number {
  const base = court?.factionNodes?.[faction]?.attitude ?? 0;
  // 加成来源固定在 courtLocalFactionBonusOf，避免两处各写一遍阈值。
  const bonus = faction === '地方' ? courtLocalFactionBonusOf(court) : 0;
  return Math.max(-100, Math.min(100, base + bonus));
}

/** FamilyState 版本的派系有效态度。 */
export function courtFactionAttitudeOf(state: FamilyState, faction: CourtFactionId): number {
  return courtFactionAttitude(state.court, faction);
}

/** 科举评分 = 软化后的本科主项 + 天资 + 副项 + 品行 + 备考阶段 + 家世荫庇 + 临场祈福。 */
export function examScoreOf(state: FamilyState, member: FamilyMember, examType: ExamType): number {
  const main = examType === '文试' ? member.culture : member.martial;
  const support = examType === '文试' ? member.insight : member.vitality;
  // P1-家学被动：诗礼 ≥2 级 → 科举总分 +2；诗礼 5 级专属额外 +2（与「备考 +1 阶段」共同体现家学加成）。
  const styleBonus = state.household ? (styleLevelOf(state, '诗礼') >= 5 ? 4 : styleLevelOf(state, '诗礼') >= 2 ? 2 : 0) : 0;
  return Math.round(
    examAttribute(main)
    + examAttribute(member.talent) * 0.35
    + examAttribute(support) * 0.25
    + examAttribute(member.morality) * 0.1
    + (member.examPreparation ?? 0) * 6
    + (hasHighRankAncestor(state, member) ? 10 : 0)
    + (member.anomaly === '寒门贵相' ? 8 : 0)
    + courtExamBonus(state)
    + (member.examBlessing ?? 0)
    + styleBonus,
  );
}

export interface ExamEvaluation {
  rawScore: number;
  pressure: number;
  evaluatedScore: number;
  rank: string | null;
}

export function examEvaluationOf(state: FamilyState, member: FamilyMember, examType: ExamType): ExamEvaluation {
  const rawScore = examScoreOf(state, member, examType);
  const pressure = examPressureOf(state, examType);
  const evaluatedScore = Math.max(0, rawScore - pressure);
  return {
    rawScore,
    pressure,
    evaluatedScore,
    rank: examRankOf(rawScore, pressure),
  };
}

export function runExam(state: FamilyState, memberId: number, examType: ExamType): { ok: boolean; message: string } {
  const member = getMember(state, memberId);
  if (!member || !member.alive || member.departed || member.age < state.adultAge) return { ok: false, message: '只有达到成年年龄且在世的族人可以参加科举。' };
  if (member.gender !== '男') return { ok: false, message: '本朝科举只收男丁，女眷另有选秀与持家之路。' };
  if ((state.industries.school?.level ?? 0) < 1) return { ok: false, message: '先置办族学书院，族人才有资格参加正式科举。' };
  if (member.examUsed || member.inPalace) return { ok: false, message: '这位族人已经中过科举，或已入宫。' };
  if ((member.examPreparation ?? 0) < 3 || member.examPreparationType !== examType) {
    return { ok: false, message: `请先完成${examType}三阶段备考，再参加正式科举。` };
  }
  const evaluation = examEvaluationOf(state, member, examType);
  const score = evaluation.evaluatedScore;
  const rank = evaluation.rank;
  // 期待-落差：教养 ≥80 却落榜，家中压力与该子怨气同涨；教养 <40 落榜无额外惩罚。
  const upbringingRebound = !rank && (member.upbringing ?? 0) >= 80;
  if (upbringingRebound && state.household) {
    state.household.householdPressure = Math.min(100, state.household.householdPressure + 6);
    const reboundProfile = state.household.profiles[String(member.id)];
    if (reboundProfile) reboundProfile.grievance = Math.min(100, reboundProfile.grievance + 8);
  }
  member.examType = examType;
  member.examPreparation = 0;
  member.examPreparationType = null;
  member.examPreparationYear = null;
  member.examBlessing = undefined; // 祈福临场生效一次，考完即清
  member.examLastYear = state.year;
  if (rank) {
    member.examUsed = true;
    member.officialRank = rank;
    member.officialInfluence = OFFICIAL_INFLUENCE[rank];
    applyResourceDelta(state, { influence: member.officialInfluence });
    // P1-家学：科举中榜 → 诗礼家学 +10（文试）或武勋家学 +10（武试）。
    addStylePoints(state, examType === '文试' ? '诗礼' : '武勋', 10);
  } else {
    // 落榜不再终身禁考：允许重新完成三阶段备考后再赴考，
    // 否则一次低分就把整条科举线彻底锁死。
    member.examFailures = (member.examFailures ?? 0) + 1;
  }
  state.eventHistory.unshift(rank
    ? `第${state.year}年，${member.name}参加${examType}，高中${rank}（实评 ${score} 分，竞争折损 ${evaluation.pressure}），家族势力 +${member.officialInfluence}。`
    : `第${state.year}年，${member.name}参加${examType}，实评 ${score} 分（竞争折损 ${evaluation.pressure}）未能入品；这是第 ${member.examFailures} 次落榜，仍可重新备考。${upbringingRebound ? `他教养 ${member.upbringing ?? 0} 却落榜，家中压力与怨气同涨。` : ''}`);
  return {
    ok: true,
    message: rank
      ? `${member.name}高中${rank}，实评 ${score} 分，势力 +${member.officialInfluence}。`
      : `${member.name}以 ${score} 分落榜（第 ${member.examFailures} 次），仍可重新备考再考。${upbringingRebound ? ' 家中压力与怨气同涨。' : ''}`,
  };
}

// 考前祈福：对已完成三阶段备考、即将赴考的族人施加临场分数加成（IAA 点位）
export function blessReadyCandidates(state: FamilyState): number {
  let count = 0;
  state.members.forEach((member) => {
    if (member.alive && !member.departed && !member.examUsed && !member.inPalace && member.gender === '男'
      && (member.examPreparation ?? 0) >= 3 && member.examPreparationType) {
      member.examBlessing = 10;
      count += 1;
    }
  });
  return count;
}

export function prepareForExam(state: FamilyState, memberId: number, examType: ExamType): { ok: boolean; message: string } {
  const member = getMember(state, memberId);
  if (!member || !member.alive || member.departed || member.age < state.adultAge) return { ok: false, message: '只有达到成年年龄且在世的族人可以备考。' };
  if (member.gender !== '男') return { ok: false, message: '本朝科举只收男丁，女眷不必备考。' };
  if ((state.industries.school?.level ?? 0) < 1) return { ok: false, message: '先置办族学书院，才能开始科举备考。' };
  if (member.examUsed || member.inPalace) return { ok: false, message: '这位族人已经中过科举，或已入宫。' };
  if (member.examPreparationType && member.examPreparationType !== examType) return { ok: false, message: '文武方向已经确定，不能中途改考另一科。' };
  // P1-家学：诗礼 5 级专属「备考 +1 阶段」——可多备一阶段（阶段数计入科举总分，多 6 分）。
  const prepCap = state.household && styleLevelOf(state, '诗礼') >= 5 ? 4 : 3;
  if ((member.examPreparation ?? 0) >= prepCap) return { ok: false, message: `${member.name}已经完成${prepCap}阶段备考，可以参加正式科举。` };
  if (member.examPreparationYear === state.year) return { ok: false, message: '今年已经完成一次备考，推进一年后再继续。' };
  member.examPreparationType = examType;
  member.examPreparation = (member.examPreparation ?? 0) + 1;
  member.examPreparationYear = state.year;
  const growth = member.division === (examType === '文试' ? '修文' : '习武') ? 5 : 3;
  if (examType === '文试') member.culture = Math.min(999, member.culture + growth);
  else member.martial = Math.min(999, member.martial + growth);
  member.insight = Math.min(999, member.insight + 1);
  state.eventHistory.unshift(`第${state.year}年，${member.name}完成${examType}第${member.examPreparation}阶段备考，${examType === '文试' ? '文才' : '武艺'}有所精进。`);
  return { ok: true, message: `${member.name}完成${examType}第${member.examPreparation}阶段备考。` };
}

export interface PalaceTier { min: number; rank: string; gain: number }
/** 选秀位号线：见识为主，文才、品行、天资为辅，全部由族人自身数值决定。 */
export const PALACE_TIERS: PalaceTier[] = [
  { min: 172, rank: '皇后', gain: 180 },
  { min: 148, rank: '贵妃', gain: 120 },
  { min: 125, rank: '妃', gain: 80 },
  { min: 105, rank: '嫔', gain: 50 },
  { min: 88, rank: '贵人', gain: 30 },
  { min: 72, rank: '常在', gain: 15 },
];
export const PALACE_MIN_SCORE = PALACE_TIERS[PALACE_TIERS.length - 1].min;

export function palaceScoreOf(member: FamilyMember): number {
  return Math.round(member.insight * 0.6 + member.culture * 0.25 + member.morality * 0.2 + member.talent * 0.2);
}

export function palaceTierOf(score: number): PalaceTier | null {
  return PALACE_TIERS.find((tier) => score >= tier.min) ?? null;
}

export function runPalaceSelection(state: FamilyState, memberId: number): { ok: boolean; message: string } {
  const member = getMember(state, memberId);
  if (!member || !member.alive || member.departed || member.gender !== '女' || member.age < 18 || member.age > 30) return { ok: false, message: '选秀要求女性族人年龄在 18 至 30 岁。' };
  if (member.inPalace) return { ok: false, message: '这位族人已经入宫。' };
  if (state.year % 5 !== 0) return { ok: false, message: '选秀每五年举行一次，等诏期到了再报名。' };
  if (member.spouseId) return { ok: false, message: '已婚女眷不能参加选秀，先守住婚姻与家族生育安排。' };
  if (member.role === '正室') return { ok: false, message: '家主正室不能参加选秀。' };
  if (member.id === state.currentHeadId) return { ok: false, message: '家主需坐镇家宅，不能入宫。' };
  // 入宫后不再算作在府族人：若她是府中最后一个可执掌门户的人，家宅会当场断主。
  const remainingAtHome = livingMembers(state).filter((item) => item.id !== member.id && !item.inPalace);
  if (!remainingAtHome.length) return { ok: false, message: '她是府中最后一位族人，入宫后家宅将无人执掌门户。' };
  const palaceScore = palaceScoreOf(member);
  const tier = palaceTierOf(palaceScore);
  if (!tier) return { ok: false, message: `选秀评分 ${palaceScore}，未达入选标准（需 ${PALACE_MIN_SCORE}）。先让她读书习礼，或换一位更出色的女眷。` };
  member.inPalace = true;
  member.palaceRank = tier.rank;
  applyResourceDelta(state, { influence: tier.gain });
  state.eventHistory.unshift(`第${state.year}年，${member.name}应选入宫，获封${tier.rank}（选秀评分 ${palaceScore}），家族势力 +${tier.gain}。`);
  return { ok: true, message: `${member.name}入宫获封${tier.rank}，势力 +${tier.gain}。` };
}

export function runExpedition(state: FamilyState, type: '赶山' | '赶海'): { ok: boolean; message: string } {
  if (state.expeditionYear === state.year) return { ok: false, message: '今年已经派人出行，等下一年再探。' };
  const candidates = livingMembers(state).filter((member) => member.age >= 16 && member.vitality >= 60 && !member.inPalace);
  if (!candidates.length) return { ok: false, message: '没有合适的族人可以出行。' };
  const traveler = candidates[(state.year + candidates.length) % candidates.length];
  state.expeditionYear = state.year;
  const quality = (traveler.talent + traveler.insight + state.year) % 3;
  if (type === '赶山') {
    state.medicine += 1 + quality;
    state.silver += 8 + quality * 8;
    if (quality === 2) state.treasures.unshift('赤芝');
  } else {
    state.silver += 15 + quality * 10;
    state.jade += quality === 2 ? 2 : 1;
    if (quality === 2) state.treasures.unshift('沉海珠');
  }
  state.eventHistory.unshift(`第${state.year}年，${traveler.name}被派去${type}，带回了${quality === 2 ? '珍稀宝物' : '一批物资'}。`);
  return { ok: true, message: `${type}完成，${traveler.name}带回了${quality === 2 ? '珍稀宝物与额外收益' : '一批物资'}。` };
}

export function useTreasure(state: FamilyState, memberId: number, treasureIndex: number): { ok: boolean; message: string } {
  const member = getMember(state, memberId);
  const treasure = state.treasures[treasureIndex];
  if (!member || !member.alive || member.departed || !treasure) return { ok: false, message: '找不到可使用的宝物。' };
  const effects: Record<string, Partial<Pick<FamilyMember, 'talent' | 'vitality' | 'culture' | 'martial' | 'insight'>>> = {
    赤芝: { vitality: 12, talent: 3 },
    沉海珠: { insight: 12, culture: 3 },
    龙纹玉佩: { talent: 8, vitality: 8 },
    祖传铁券: { martial: 8, insight: 5 },
  };
  const effect = effects[treasure] ?? { talent: 4, vitality: 4 };
  Object.entries(effect).forEach(([key, value]) => {
    const attribute = key as keyof typeof effect;
    member[attribute] = Math.min(999, member[attribute] + (value ?? 0));
  });
  state.treasures.splice(treasureIndex, 1);
  state.eventHistory.unshift(`第${state.year}年，${member.name}使用${treasure}，资质得到永久提升。`);
  return { ok: true, message: `${member.name}使用${treasure}，属性永久提升。` };
}

export function runSwordTrial(state: FamilyState): { ok: boolean; message: string } {
  if ((state.industries.martialHall?.level ?? 0) < 1) return { ok: false, message: '先置办武馆演武场，才能举办族中比武。' };
  if (state.swordTrialYear === state.year) return { ok: false, message: '今年已经举办过比武，明年再来。' };
  const candidates = livingMembers(state).filter((member) => member.age >= 11 && member.age <= 45 && !member.inPalace);
  if (candidates.length < 2) return { ok: false, message: '至少需要两位适龄族人参加比武。' };
  // 族内论剑只比武力 + 体魄。注意：这里不能把家学加成写进排序键——
  // 之前 `(b.martial + b.vitality + wuBonus) - (a.martial + a.vitality + wuBonus)` 两侧同值，
  // 等于「论剑评分 +2」对所有人一视同仁，排序不变、被动完全空转。
  const ranked = [...candidates].sort((a, b) => (b.martial + b.vitality) - (a.martial + a.vitality));
  const champion = ranked[0];
  state.swordTrialYear = state.year;
  // 珍宝判定要用「颁奖前」的武力：先 +4 再比对会把门槛悄悄从 80 变成 76，
  // 玩家算不明白，家学 +2 也会被这 4 点吞掉看不出效果。
  // P1-家学：武勋 ≥2 级 → 论剑评分 +2，落在唯一有绝对门槛的地方（夺魁后珍宝判定）。
  const wuBonus = state.household && styleLevelOf(state, '武勋') >= 2 ? 2 : 0;
  const championScore = champion.martial + wuBonus;
  champion.martial = Math.min(999, champion.martial + 4);
  const runnerUp = ranked[1];
  const third = ranked[2];
  applyResourceDelta(state, { silver: 12 + state.industries.martialHall.level * 5, influence: 8 + ranked.length * 2 });
  if (runnerUp) runnerUp.martial = Math.min(999, runnerUp.martial + 2);
  if (third) third.martial = Math.min(999, third.martial + 1);
  // P1-家学：武勋 5 级专属「比武必得珍宝」——冠军无条件得珍宝。
  const wuMaster = state.household && styleLevelOf(state, '武勋') >= 5;
  if ((wuMaster || championScore >= 80) && state.treasures.length < 12) state.treasures.unshift(championScore >= 110 ? '祖传铁券' : '青锋佩');
  // P1-家学：比武当年 → 武勋家学 +4。
  addStylePoints(state, '武勋', 4);
  state.eventHistory.unshift(`第${state.year}年论剑赛季，${champion.name}夺魁${runnerUp ? `，${runnerUp.name}居次` : ''}${third ? `，${third.name}列第三` : ''}，榜单将在明年重置。`);
  return { ok: true, message: `${champion.name}夺得本年论剑魁首，前三名获得成长奖励。` };
}

export function performFestival(state: FamilyState, key: FestivalKey): { ok: boolean; message: string } {
  const costs: Record<FestivalKey, number> = { 祭祖: 3, 宴席: 20, 成人礼: 2, 看戏: 4, 做寿: 2 };
  if (state.activityCooldowns[key] === state.year) return { ok: false, message: `${key}今年已经办过了。` };
  const living = livingMembers(state);
  if (key === '成人礼' && !living.some((member) => member.age === state.adultAge)) {
    return { ok: false, message: `今年没有刚达到${state.adultAge}岁的族人，暂时不能举办成人礼。` };
  }
  if (key === '做寿' && !living.some((member) => [60, 70, 80, 90, 100].includes(member.age))) {
    return { ok: false, message: '今年没有逢六十、七十、八十、九十或百岁寿辰的族人。' };
  }
  if (state.jade < costs[key]) return { ok: false, message: `${key}需要 ${costs[key]} 枚玉简。` };
  state.jade -= costs[key];
  state.activityCooldowns[key] = state.year;
  const members = living;
  if (key === '祭祖') {
    members.forEach((member) => { member.vitality = Math.min(999, member.vitality + 1); });
    applyResourceDelta(state, { influence: Math.max(4, members.length * 2) });
  } else if (key === '宴席') {
    members.forEach((member) => { member.culture = Math.min(999, member.culture + 2); member.martial = Math.min(999, member.martial + 2); });
    applyResourceDelta(state, { influence: 10 });
  } else if (key === '成人礼') {
    const adult = members.find((member) => member.age === state.adultAge);
    if (adult) adult.talent = Math.min(999, adult.talent + 5);
    applyResourceDelta(state, { influence: 4 });
  } else if (key === '看戏') {
    members.forEach((member) => { member.insight = Math.min(999, member.insight + 2); });
    applyResourceDelta(state, { influence: 3 });
  } else {
    const elder = members.find((member) => [60, 70, 80, 90, 100].includes(member.age));
    applyResourceDelta(state, { influence: elder?.age === 100 ? 20 : 4 });
  }
  state.eventHistory.unshift(`第${state.year}年，家族举办${key}，花费 ${costs[key]} 玉简。`);
  return { ok: true, message: `${key}完成，家族获得了相应的属性与势力。` };
}

/**
 * 家事选项最终直接到手的银钱与势力。
 * 福星高照只放大正向收益，负向银钱与属性、玉简、后续收益都不受影响。
 * 界面预览与真实结算共用这一份算法，避免「显示 28、实收 31」。
 */
export function eventChoiceResourceGain(
  state: FamilyState,
  choice: { silver?: number; influence?: number },
  relief = 0,
): { silver: number; influence: number; luckyBonus: boolean } {
  const silverCost = choice.silver ?? 0;
  const silverRelief = silverCost < 0 ? Math.min(relief, Math.abs(silverCost)) : 0;
  const effectiveSilver = silverCost + silverRelief;
  const baseInfluence = choice.influence ?? 0;
  const lucky = familyHasAnomaly(state, '福星高照');
  return {
    silver: lucky && effectiveSilver > 0 ? Math.round(effectiveSilver * 1.1) : effectiveSilver,
    influence: lucky && baseInfluence > 0 ? Math.round(baseInfluence * 1.1) : baseInfluence,
    luckyBonus: lucky && (effectiveSilver > 0 || baseInfluence > 0),
  };
}

export function applyEventChoice(state: FamilyState, eventId: string, choiceIndex: number): { ok: boolean; message: string } {
  const event = FAMILY_EVENTS.find((item) => item.id === eventId);
  if (!event || !state.pendingEvent || state.pendingEvent !== eventId) return { ok: false, message: '这件家事已经处理过了。' };
  if (event.when && !event.when(state)) return { ok: false, message: '这件家事的前置条件已经变化，不能再按原方案处理。' };
  const choice = event.choices[choiceIndex];
  if (!choice) return { ok: false, message: '没有这项选择。' };
  const relief = eventAdReliefFor(state, eventId);
  const silverCost = choice.silver ?? 0;
  const silverRelief = silverCost < 0 ? Math.min(relief, Math.abs(silverCost)) : 0;
  const effectiveSilver = silverCost + silverRelief;
  const sideEffectRelief = relief > 0
    && silverRelief <= 0
    && ((choice.marriageBlockYears ?? 0) > 0 || Boolean(choice.industryDamage));
  const effectiveMarriageBlockYears = sideEffectRelief
    ? Math.max(0, Math.floor(choice.marriageBlockYears ?? 0) - 1)
    : Math.max(0, Math.floor(choice.marriageBlockYears ?? 0));
  const effectiveIndustryDamage = choice.industryDamage && sideEffectRelief
    ? {
      ...choice.industryDamage,
      bankrupt: false,
      levels: choice.industryDamage.bankrupt
        ? 1
        : Math.max(0, Math.floor(choice.industryDamage.levels ?? 1) - 1),
      reason: `${choice.industryDamage.reason ?? '产业受损'}，广告援手减轻损失`,
    }
    : choice.industryDamage;
  if (effectiveSilver < 0 && state.silver < Math.abs(effectiveSilver)) {
    return { ok: false, message: `银钱不足，需要 ${Math.abs(effectiveSilver)} 银。` };
  }
  if ((choice.jade ?? 0) < 0 && state.jade < Math.abs(choice.jade ?? 0)) {
    return { ok: false, message: `玉简不足，需要 ${Math.abs(choice.jade ?? 0)} 枚。` };
  }
  if ((choice.medicine ?? 0) < 0 && state.medicine < Math.abs(choice.medicine ?? 0)) {
    return { ok: false, message: `药材不足，需要 ${Math.abs(choice.medicine ?? 0)} 份。` };
  }
  // 福星高照的加成统一走 eventChoiceResourceGain，界面显示与真实结算不会两套算法。
  const { silver: finalSilver, influence: finalInfluence } = eventChoiceResourceGain(state, choice, relief);
  applyResourceDelta(state, { silver: finalSilver, jade: choice.jade, influence: finalInfluence });
  state.medicine = Math.max(0, state.medicine + (choice.medicine ?? 0));
  const living = livingMembers(state);
  const targetPool = familyEventTargetPool(state, eventId);
  const randomTarget = targetPool.length ? targetPool[state.year % targetPool.length] : undefined;
  const eventTarget = getMember(state, state.pendingEventTargetId ?? null) ?? randomTarget;
  const headTarget = getMember(state, state.currentHeadId);
  const targets: FamilyMember[] = choice.target === 'all' ? living : [choice.target === 'random' ? eventTarget : headTarget].filter((member): member is FamilyMember => Boolean(member));
  targets.forEach((member) => {
    member.talent = Math.min(999, member.talent + (choice.talent ?? 0));
    member.culture = Math.min(999, member.culture + (choice.culture ?? 0));
    member.martial = Math.min(999, member.martial + (choice.martial ?? 0));
    member.insight = Math.min(999, member.insight + (choice.insight ?? 0));
    member.vitality = Math.min(999, member.vitality + (choice.vitality ?? 0));
    member.morality = Math.max(0, Math.min(999, (member.morality ?? 60) + (choice.morality ?? 0)));
  });
  if (effectiveMarriageBlockYears > 0 && eventTarget) {
    const blockedUntilYear = state.year + effectiveMarriageBlockYears - 1;
    eventTarget.marriageBlockedUntilYear = Math.max(
      eventTarget.marriageBlockedUntilYear ?? 0,
      blockedUntilYear,
    );
    eventTarget.marriageBlockReason = choice.marriageBlockReason ?? '家中有事，婚事暂缓';
    state.eventHistory.unshift(
      `第${state.year}年，${eventTarget.name}因${eventTarget.marriageBlockReason}，婚事暂缓至第${eventTarget.marriageBlockedUntilYear}年。`,
    );
  }
  if (effectiveIndustryDamage && (effectiveIndustryDamage.bankrupt || (effectiveIndustryDamage.levels ?? 0) > 0)) {
    applyIndustryDamage(state, effectiveIndustryDamage, event.title);
  }
  if (eventId === 'family-birthday' && eventTarget) {
    eventTarget.grabWeekDone = true;
    state.eventHistory.unshift(`第${state.year}年，${eventTarget.name}完成抓周，今后的成长方向初见端倪。`);
  }
  if ((eventId === 'illness' || eventId === 'accident') && eventTarget) {
    if (choiceIndex === 0 || choiceIndex === 1) {
      eventTarget.sickUntilYear = null;
      eventTarget.sickSeverity = 0;
      eventTarget.vitality = Math.min(999, eventTarget.vitality + (choiceIndex === 0 ? 5 : 2));
      if (eventId === 'accident' && choiceIndex === 1) {
        eventTarget.division = '闲置';
      }
    } else {
      eventTarget.sickUntilYear = state.year + 1;
      eventTarget.sickSeverity = Math.max(1, eventTarget.sickSeverity ?? 1);
    }
  }
  if (eventId === 'orphan-at-gate' && choiceIndex === 0) {
    const guardian = getMember(state, state.currentHeadId);
    if (guardian) {
      const id = state.nextMemberId++;
      const adoptedGender: MemberGender = state.year % 2 === 0 ? '男' : '女';
      const child = createMember({
        id,
        name: uniqueRandomName(state, adoptedGender),
        gender: adoptedGender,
        role: '旁支',
    portraitVariant: id % 4,
        generation: guardian.generation + 1,
        age: 4,
        talent: 42 + (state.year % 18),
        vitality: 48 + (state.year % 20),
        culture: 12,
        martial: 14,
        insight: 18,
        morality: 55,
        alive: true,
        spouseId: null,
        childrenIds: [],
        parentsIds: [],
        division: '闲置',
        examUsed: false,
        examType: null,
        examPreparation: 0,
        examPreparationType: null,
        examPreparationYear: null,
        officialRank: null,
        officialInfluence: 0,
        retired: false,
        inPalace: false,
        palaceRank: null,
        origin: '收养',
      });
      state.members.push(child);
      state.eventHistory.unshift(`第${state.year}年，${child.name}被收留入族，族谱添入一名养子女。`);
    }
  }
  if (eventId === 'deep-mountain' && choiceIndex === 1 && state.treasures.length < 12 && (state.year + living.length) % 2 === 0) {
    state.treasures.unshift('龙纹玉佩');
    state.eventHistory.unshift(`第${state.year}年，族人在石室中找到龙纹玉佩。`);
  }
  if (choice.depart && choice.depart > 0) {
    const leaving = departMembers(state, choice.depart);
    if (!leaving.length) state.eventHistory.unshift(`第${state.year}年，族中遣散门客，却再无人可出族。`);
  }
  if (eventId === 'official-visit' && choiceIndex === 1
    && living.some((member) => member.officialRank && !member.retired)) {
    applyResourceDelta(state, { influence: 12 });
    state.eventHistory.unshift(`第${state.year}年，族中官员出面陈情，州府额外留下了嘉许。`);
  }
  if (choice.followUp) {
    const followUp = choice.followUp;
    const followUpTargetId = followUp.target === 'head'
      ? headTarget?.id
      : followUp.target === 'random'
        ? eventTarget?.id
        : undefined;
    state.familyConsequences = [...(state.familyConsequences ?? []), {
      id: `${eventId}:${state.year}:${choiceIndex}`,
      dueYear: state.year + Math.max(1, Math.floor(followUp.years)),
      text: followUp.text,
      silver: followUp.silver,
      jade: followUp.jade,
      influence: followUp.influence,
      targetId: followUpTargetId,
      targetAll: followUp.target === 'all',
      talent: followUp.talent,
      culture: followUp.culture,
      martial: followUp.martial,
      insight: followUp.insight,
      morality: followUp.morality,
      vitality: followUp.vitality,
    }].slice(-24);
  }
  state.pendingEvent = state.pendingEvents?.shift() ?? null;
  state.pendingEventTargetId = state.pendingEvent ? resolveEventTargetId(state, state.pendingEvent) : null;
  // 处理掉的事件不再计入滞留年数，清掉它的计数，避免下次重入时被“继承”成超期。
  if (state.pendingEventAges) {
    delete state.pendingEventAges[eventId];
  }
  // 援手是当前事件的一次性抵扣，事件处理完即失效，避免切换事件后串用。
  state.eventAdRelief = undefined;
  state.eventHistory.unshift(`第${state.year}年，家事「${event.title}」已处理：${choice.label}。`);
  // 衰落家事与标记为一次性的家事：处理过就不再重复出现
  if (event.once || event.decline) {
    state.usedEvents = [...new Set([...(state.usedEvents ?? []), event.id])];
  }
  const reliefMessage = silverRelief > 0
    ? ` 已由家事援手抵扣 ${silverRelief} 银。`
    : sideEffectRelief
      ? ' 广告援手已减轻本件延期或产业损失。'
      : '';
  return { ok: true, message: `${choice.label}：${choice.detail}${reliefMessage}` };
}

export interface AdvanceResult {
  ok: boolean;
  message: string;
  child: FamilyMember | null;
  deaths: FamilyMember[];
}

/**
 * 待办家事是可选事项，允许玩家先推进年份。
 * 跨年后仍满足条件的事件继续保留；只对已经失效的时效性事件做清理，
 * 避免"跳过一年"后留下永远无法处理的病患、意外等旧事件。
 *
 * 另外按 PENDING_EVENT_MAX_YEARS 做超期归档：`when` 恒为真的常驻家事
 * （例如「春水漫田」）以前会永久占住待办队列，玩家既无法感知它是否过期，
 * 也拿不到新的事件。超期后归档并记一笔轻微后果，队列恢复流动。
 */
function carryPendingEventsIntoNewYear(state: FamilyState): void {
  const queuedIds = [
    ...(state.pendingEvent ? [state.pendingEvent] : []),
    ...(Array.isArray(state.pendingEvents) ? state.pendingEvents : []),
  ].filter((eventId, index, ids) => Boolean(eventId) && ids.indexOf(eventId) === index);
  const previousAges = state.pendingEventAges ?? {};
  const nextAges: Record<string, number> = {};
  const retainedIds: string[] = [];
  const expiredTitles: string[] = [];
  const overdueTitles: string[] = [];

  queuedIds.forEach((eventId) => {
    const event = FAMILY_EVENTS.find((item) => item.id === eventId);
    if (!event) return;
    if (event.when && !event.when(state)) {
      expiredTitles.push(event.title);
      return;
    }
    // 只在「本年该事件仍留在队列里」时累加滞留年数；处理掉的事件已在 applyEventChoice 里清空。
    const age = Math.max(0, Math.floor(previousAges[eventId] ?? 0)) + 1;
    if (age > PENDING_EVENT_MAX_YEARS) {
      overdueTitles.push(event.title);
      return;
    }
    nextAges[eventId] = age;
    retainedIds.push(eventId);
  });

  state.pendingEventAges = nextAges;
  state.pendingEvent = retainedIds[0] ?? null;
  state.pendingEvents = retainedIds.slice(1);
  state.pendingEventTargetId = state.pendingEvent
    ? resolveEventTargetId(state, state.pendingEvent)
    : null;
  expiredTitles.forEach((title) => {
    state.eventHistory.unshift(`第${state.year}年，家事「${title}」未及时处理，事情随年景暂告一段落。`);
  });
  overdueTitles.forEach((title) => {
    state.eventHistory.unshift(`第${state.year}年，家事「${title}」拖了太久，最终不了了之。`);
  });
}

export function advanceYear(state: FamilyState): AdvanceResult {
  if (state.pendingMapEncounterId) {
    const pendingMarker = (state.mapEncounters ?? []).some(
      (marker) => marker.id === state.pendingMapEncounterId && marker.expiresYear >= state.year,
    );
    if (pendingMarker) {
      return { ok: false, message: '地图上还有一桩遭遇未处理，请先回到地图收尾。', child: null, deaths: [] };
    }
    // 标记已经过期或丢失：这是旧存档/异常状态，不该继续拦住整年。
    // 与 ensureMapEncounters 的清理逻辑保持一致，直接解除待处理状态。
    state.pendingMapEncounterId = null;
  }
  // 记下推进前的年份：本函数里所有「上一年度留下的标记」都要用旧年份比对。
  // 以前直接拿 state.year（已自增）去比 mapDispatchYear / travelActionYear，
  // 条件恒假，导致派遣当年的分工产出与意外风险双双失效。
  const settledYear = state.year;
  state.year += 1;
  // 负面家事广告援手只对领取当年的当前事件有效，跨年不继承。
  state.eventAdRelief = undefined;
  const familyFollowUps = applyFamilyConsequences(state);
  // 岁末结算的起点：年底用全部进项（产业 + 分工 + 俸禄）减去全年开支。
  const silverAtStart = state.silver;
  const settledInvestments = settleInvestments(state);
  // ===== 产业结算（第 21 卷）：先推进杂业本年状态，再拆解收入，最后一次性现金流 =====
  const industryNotes = prepareIndustryYear(state, INDUSTRY_DEFS, state.year);
  const breakdown = industryIncomeBreakdown(
    state,
    INDUSTRY_DEFS,
    state.year,
    courtIndustryIncomeMultiplier(state) * houseOriginIncomeMultiplier(state),
  );
  const industryCash = settleIndustryCash(state, INDUSTRY_DEFS, state.year);
  const income = breakdown.totalIncome;
  state.silver += income + industryCash.silver;
  state.lastAnnualIncome = income;
  state.lastIndustryIncome = breakdown.perIndustry;
  state.lastIndustryBranchIncome = breakdown.branchIncome;
  if (industryCash.influence) {
    const styleName = economyStyleOf(state);
    const styleInfluence = styleName === '体面' ? 1.1 : styleName === '俭省' ? 0.8 : 1;
    applyResourceDelta(state, { influence: Math.round(industryCash.influence * styleInfluence) });
  }
  if (industryCash.medicine) state.medicine = Math.max(0, (state.medicine ?? 0) + industryCash.medicine);
  industryCash.treasures.forEach((treasure) => {
    if (!state.treasures.includes(treasure)) state.treasures.push(treasure);
  });
  industryCash.styleAdds.forEach((entry) => addStylePoints(state, entry.key, entry.amount));
  if (industryCash.cultureAll > 0) {
    livingMembers(state)
      .filter((member) => member.age >= 6 && !member.inPalace)
      .forEach((member) => { member.culture = Math.min(999, member.culture + industryCash.cultureAll); });
  }
  industryCash.lines.forEach((line) => state.eventHistory.unshift(`第${state.year}年，${line}`));
  industryNotes.forEach((line) => state.eventHistory.unshift(`第${state.year}年，${line}`));
  const schoolLevel = state.industries.school?.level ?? 0;
  const tavernLevel = state.industries.tavern?.level ?? 0;
  if (tavernLevel > 0) applyResourceDelta(state, { influence: tavernLevel * 2 });
  const deaths: FamilyMember[] = [];
  let officialSalaryTotal = 0;
  const ageTransitions: string[] = [];
  livingMembers(state).forEach((member) => {
    const previousAge = member.age;
    member.age += 1;
    // 一年过去还没赐名：由族中长辈代取一个名字，避免族谱一直挂着暂用名
    if (member.unnamed && member.age >= 1) {
      const previousName = member.name;
      member.name = uniqueFamilyName(state, member.gender);
      member.unnamed = false;
      state.eventHistory.unshift(`第${state.year}年，${previousName}由族中长辈取名${member.name}，正式入谱。`);
    }
    if (previousAge === 0 && member.age === 1) ageTransitions.push(`${member.name}完成抓周`);
    // 早慧：四岁前也能获得少量修文成长；此前描述写着有、实际没有，这里补上。
    if (member.anomaly === '早慧' && member.age >= 1 && member.age < 4 && !member.inPalace) {
      member.culture = Math.min(999, member.culture + 1);
    }
    if (member.age === state.adultAge) {
      ageTransitions.push(`${member.name}行成人礼`);
      const upbringing = member.upbringing ?? 0;
      // 教养达成转化：≥60 → 主属性 +3；≥80 → +6；≥100 → +6 且附带一项特长。
      if (upbringing >= 60) {
        const trackStat = divisionTrackStat(member.division);
        const tier = upbringing >= 80 ? 6 : 3;
        member[trackStat] = Math.min(999, member[trackStat] + tier);
        let adultLine = `第${state.year}年，${member.name}行成人礼，教养 ${upbringing}，学有所成，${DIVISION_STAT_LABEL[trackStat]} +${tier}`;
        if (upbringing >= 100) {
          const extras = ['culture', 'martial', 'insight', 'vitality'] as const;
          const extra = extras[(state.year + member.id) % extras.length];
          member[extra] = Math.min(999, member[extra] + 2);
          adultLine += `，并得一项特长（${DIVISION_STAT_LABEL[extra]} +2）`;
        }
        // 因材而教：契合异相兑现 +4 / 基准 +3 / 不契合 +2，加到异相对应的属性上。
        const payoff = upbringingPayoffBonus(state, member);
        if (payoff > 0) {
          const payoffStat = member.anomaly ? ANOMALY_DEFS[member.anomaly].stat : trackStat;
          member[payoffStat] = Math.min(999, member[payoffStat] + payoff);
          adultLine += `；因材而教，${DIVISION_STAT_LABEL[payoffStat]}再 +${payoff}`;
        }
        state.eventHistory.unshift(adultLine);
      }
      // 放养奇才：教养不足 40 却生闯劲，独自外出三年后回归。
      if (upbringing < 40 && stableRoll(state.year, member.id, 53) < 0.1 && state.household) {
        state.household.pendingConsequences.push({
          id: `wander-return-${member.id}`,
          dueYear: state.year + 3,
          text: `${member.name}在外闯荡三年归来，见闻大涨，也为家族带回一份名声与助力。`,
          memberId: member.id,
          memberInsight: 5,
          influence: 10,
        });
        ageTransitions.push(`${member.name}自行闯荡，三年后归`);
        state.eventHistory.unshift(`第${state.year}年，${member.name}教养不足却生出一股闯劲，独自外出闯荡三年。`);
      }
    }
    // 分工收益统一由 divisionAnnualGain 计算：界面上的「每年产出」用的是同一套数字。
    // 派遣族人办事会占用本年的分工产出，回报由大地图事件单独结算。
    // 派遣标记写的是「派遣当年」的年份，而这里已经是新年份，必须与上一次结算年份比对。
    const mapDispatched = state.mapDispatchYear === settledYear && state.mapDispatchMemberId === member.id;
    if (mapDispatched) {
      state.eventHistory.unshift(`第${state.year}年，${member.name}奉命外出办事，本年分工产出让位于远行。`);
    } else {
      const divisionGain = divisionAnnualGain(state, member, member.division);
      if (!divisionGain.inactiveReason) {
        divisionGain.stats.forEach((stat) => {
          member[stat.key] = Math.min(999, member[stat.key] + stat.amount);
        });
        if (divisionGain.silver) state.silver += divisionGain.silver;
        if (divisionGain.medicine) state.medicine += divisionGain.medicine;
        if (divisionGain.treasure?.due) {
          if (state.treasures.length < 12) state.treasures.unshift(divisionGain.treasure.name);
          state.eventHistory.unshift(`第${state.year}年，${member.name}远行归来，带回${divisionGain.treasure.name}。`);
        }
      }
    }
    if (member.officialRank && !member.retired) {
      const officialSalary = OFFICIAL_SALARY[member.officialRank] ?? 0;
      state.silver += officialSalary;
      officialSalaryTotal += officialSalary;
    }
    if (member.officialRank && !member.retired && member.age >= 65) {
      member.retired = true;
      applyResourceDelta(state, { influence: -member.officialInfluence });
      state.eventHistory.unshift(`第${state.year}年，${member.name}年满 65 岁退仕，家族收回官位势力 ${member.officialInfluence}。`);
    }
    if (member.sickUntilYear && member.sickUntilYear < state.year) {
      member.sickUntilYear = null;
      member.sickSeverity = 0;
    }
    // P1-家学：医道 ≥2 级 → 疾病率 −3%（判定模从 29 升到 30，年患病概率约降 0.1 个百分点、合相对 −3%）。
    const sickDivisor = state.household && styleLevelOf(state, '医道') >= 2 ? 30 : 29;
    if (!member.sickUntilYear && member.age >= 8 && (state.year * 13 + member.id * 17) % sickDivisor === 0) {
      member.sickUntilYear = state.year + 1;
      // 老年更易重病；中年也有小概率演变为重病
      member.sickSeverity = (member.age >= 60 || (state.year * 7 + member.id * 5) % 11 === 0) ? 2 : 1;
    }
    const isSickNow = member.sickUntilYear === state.year;
    const severity = member.sickSeverity ?? 0;
    if (isSickNow && severity > 0 && member.vitality < 35) {
      member.vitality = Math.max(1, member.vitality - severity * 3);
    }
    // 重病时若有药材，消耗一份转危为安。
    // P1-家学：医道 5 级专属「疾病可花药材二次判定」——首次 roll 失败可再耗 1 份药材二次判定。
    const yiMaster = state.household && styleLevelOf(state, '医道') >= 5;
    const firstRollSick = isSickNow && severity >= 2 && state.medicine > 0;
    let medicineCuresSick = firstRollSick;
    if (firstRollSick) {
      state.medicine -= 1;
      if (yiMaster) {
        const secondRoll = (state.year * 11 + member.id * 7) % 5 < 3;
        if (!secondRoll && state.medicine > 0) {
          state.medicine -= 1;
          medicineCuresSick = true;
        } else if (!secondRoll) {
          medicineCuresSick = false;
        }
      }
    }
    // 兼容旧存档：旧 maxAge 可能仍是 80 多岁，但新的寿命曲线按体魄重新收敛。
    const vitalityBasedLife = Math.max(62, Math.min(NATURAL_LIFE_CAP, 62 + Math.floor(member.vitality * 0.16)));
    const clinicLifeBonus = Math.min(4, (state.industries.clinic?.level ?? 0) * 2);
    // P1-家学：医道 ≥2 级 → 寿命 +0.2 年。
    const yiLifeBonus = state.household && styleLevelOf(state, '医道') >= 2 ? 0.2 : 0;
    const naturalDeathAge = Math.min(
      NATURAL_LIFE_CAP,
      Math.min(member.maxAge || NATURAL_LIFE_CAP, vitalityBasedLife) + clinicLifeBonus + yiLifeBonus,
    );
    const absoluteDeathAge = Math.min(ABSOLUTE_LIFE_CAP, naturalDeathAge + MEDICINE_LIFE_EXTENSION_YEARS);
    const medicineProtection = member.age >= naturalDeathAge
      && member.age < absoluteDeathAge
      && state.medicine > 0;
    if (medicineProtection) {
      state.medicine -= 1;
      state.eventHistory.unshift(`第${state.year}年，${member.name}服用药材调养，寿数得延一年。`);
    }
    // 死亡判定：寿终正寝 / 重病不治 / 分工或远行意外，三者满足其一。
    const fateSalt = state.fateSalt ?? 0;
    let diesThisYear = false;
    let deathReason: '寿终正寝' | '重病不治' | '意外' | null = null;
    // 医馆提供有限延寿，药材只能再续两年；达到绝对寿命上限后必定寿终。
    if (member.age >= absoluteDeathAge) {
      diesThisYear = true;
      deathReason = '寿终正寝';
    } else if (member.age >= naturalDeathAge && !medicineProtection) {
      diesThisYear = true;
      deathReason = '寿终正寝';
    } else {
      // 出身「北关山麓」的山风淬体把重病与意外风险一并压低。
      const houseRisk = houseRiskMultiplier(state);
      // 心性坚忍同样应对「疾病」：与意外风险共用 15% 折减。
      const illnessEndurance = member.anomaly === '心性坚忍' ? 0.85 : 1;
      const severeIllnessRisk = isSickNow && severity >= 2 && !medicineCuresSick
        ? Math.min(0.65, 0.08 + Math.max(0, member.age - 40) * 0.006 + Math.max(0, 40 - member.vitality) * 0.008)
          * houseRisk * illnessEndurance
        : 0;
      const accidentRisk = accidentalDeathRisk(member, mapDispatched) * houseRisk;
      const naturalRisk = naturalMortalityRisk(member.age, member.vitality, member.anomaly);
      if (severeIllnessRisk > 0 && stableRoll(state.year, member.id, 11 + fateSalt) < severeIllnessRisk) {
        diesThisYear = true;
        deathReason = '重病不治';
      } else if (accidentRisk > 0 && stableRoll(state.year, member.id, 23 + fateSalt) < accidentRisk) {
        diesThisYear = true;
        deathReason = '意外';
      } else if (naturalRisk > 0 && stableRoll(state.year, member.id, 47 + fateSalt) < naturalRisk) {
        diesThisYear = true;
        deathReason = '寿终正寝';
      }
    }
    if (diesThisYear) {
      member.alive = false;
      member.deathYear = state.year;
      deaths.push(member);
      if (deathReason === '意外') {
        const scene = mapDispatched || member.division === '远行'
          ? '远行途中'
          : member.division === '习武'
            ? '习武时'
            : `${member.division}时`;
        state.eventHistory.unshift(`第${state.year}年，${member.name}在${scene}遭遇意外，享年 ${member.age} 岁。`);
      } else if (deathReason === '重病不治') {
        state.eventHistory.unshift(`第${state.year}年，${member.name}重病不治，享年 ${member.age} 岁。`);
      } else {
        state.eventHistory.unshift(`第${state.year}年，${member.name}寿终正寝，享年 ${member.age} 岁。`);
      }
    }
  });
  if (officialSalaryTotal > 0) {
    state.eventHistory.unshift(`第${state.year}年，族中在仕官员本年俸禄共 ${officialSalaryTotal} 银。`);
  }
  carryPendingEventsIntoNewYear(state);
  // ===== 年金到账 =====
  if (state.annuities?.length) {
    state.annuities = state.annuities.filter((annuity) => {
      if (annuity.remaining <= 0) return false;
      state.silver += annuity.yearly;
      annuity.remaining -= 1;
      state.eventHistory.unshift(`第${state.year}年，年金到账 ${annuity.yearly} 银（还可领 ${annuity.remaining} 年）。`);
      return annuity.remaining > 0;
    });
  }
  // ===== 借款到期：还不清就展期一年，只加息不逼死 =====
  if (state.loan) {
    const loan = state.loan;
    const due = Math.floor(loan.principal * (1 + loan.rate));
    if (state.year >= loan.dueYear) {
      if (state.silver >= due) {
        state.silver -= due;
        state.eventHistory.unshift(`第${state.year}年，还清银号本息 ${due} 银，账目两清。`);
        state.loan = undefined;
      } else {
        // 违约按策划案 §6.6 处理：不展期，直接折价抵产业，名声大跌。
        // 展期会让「借钱」变成无限续杯，代价永远不用付。
        const sellable = (Object.keys(INDUSTRY_DEFS) as IndustryKey[])
          .filter((key) => (state.industries[key]?.level ?? 0) > 1)
          .sort((a, b) => (state.industries[a].level - state.industries[b].level));
        const seized = sellable[0];
        const seizedName = seized ? state.industries[seized].name : '';
        if (seized) state.industries[seized].level -= 1;
        applyResourceDelta(state, { influence: -30 });
        state.loan = undefined;
        state.eventHistory.unshift(
          `第${state.year}年，银号那 ${due} 银到底没凑齐。${seized ? `${seizedName}被折价抵去一级，` : ''}族中名声一落千丈。`,
        );
      }
    }
  }
  // ===== 岁末用度结算：进项 -（族人用度 + 产业维护） =====
  // 银钱正常不为负；见底（0）即进入"亏空"，由衰落阶段与结局逻辑接管。
  const expense = annualExpense(state, silverAtStart);
  // 家用撑不到下一年时，闲置的成年族人自行出门打短工。只补窟窿、不改分工。
  const livelihood = idleLivelihoodIncome(state, expense.total);
  if (livelihood.income > 0) {
    state.silver += livelihood.income;
    const names = livelihood.workers.map((member) => member.name).join('、');
    state.eventHistory.unshift(
      `第${state.year}年，家中银钱见底，${names}出门打短工糊口，添补 ${livelihood.income} 银。`,
    );
  }
  const grossIncome = state.silver - silverAtStart;
  state.lastAnnualExpense = expense.total;
  state.lastNetBalance = grossIncome - expense.total;
  state.deficitYears = state.lastNetBalance < 0 ? (state.deficitYears ?? 0) + 1 : 0;
  state.silver = Math.max(0, state.silver - expense.total);
  state.declineStage = declineStageOf(state);
  state.peakInfluence = Math.max(state.peakInfluence ?? 0, state.influence);
  state.ruinYears = state.declineStage === 3 ? (state.ruinYears ?? 0) + 1 : 0;
  // 定格这一年的账目：结算页按此展示，才与"本年结余"对得上
  state.lastSettlement = {
    income,
    otherIncome: grossIncome - income,
    upkeep: expense.upkeep,
    maintenance: expense.maintenance,
    levy: expense.levy,
    heads: expense.heads,
    lifestyle: expense.lifestyle,
    net: state.lastNetBalance ?? 0,
  };
  livingMembers(state)
    .filter((member) => member.age === 1 && !member.grabWeekDone)
    .forEach((member) => resolveAutomaticGrabWeek(state, member));
  let child: FamilyMember | null = null;
  let marriageNotice: string | null = null;
  if (!hasActiveBirthCouple(state)) {
    marriageNotice = arrangeAutomaticMarriage(state);
  }
  const granaryBonus = (state.industries.granary?.level ?? 0) * 0.04;
  const eligibleCouples = livingMembers(state).filter((member) => {
    if (!member.spouseId || member.inPalace || member.age < state.adultAge || member.age > 55) return false;
    const spouse = getMember(state, member.spouseId);
    if (!spouse || !spouse.alive || spouse.departed || spouse.inPalace || spouse.gender === member.gender || spouse.age < state.adultAge || spouse.age > 55) return false;
    // 生育要按现实里的女性身体来：只有母亲受限，产后还要坐足恢复期
    const mother = member.gender === '女' ? member : spouse;
    if (mother.age < 18 || mother.age > 42) return false;
    if (mother.lastBirthYear != null && state.year - mother.lastBirthYear < MOTHER_RECOVERY_YEARS) return false;
    if ((mother.birthCount ?? 0) >= MAX_BIRTHS_PER_MOTHER) return false;
    return true;
  });
  const uniqueCouples = eligibleCouples.filter((member) => {
    const spouse = getMember(state, member.spouseId);
    // 普通夫妻只处理一次；妾室的 spouseId 指向家主，但家主的 spouseId 仍指向正室，
    // 因此需要额外允许「配偶是现任家主」这一种非对称婚配记录。
    return Boolean(spouse && (member.id < spouse.id || spouse.id === state.currentHeadId));
  });
  const familyChance = 0.18 + granaryBonus + (hasPolicy(state, '生子嗣玉简 +3') ? 0.12 : 0);
  state.yearsSinceBirth = (state.yearsSinceBirth ?? 0) + 1;
  const birthWaits = state.coupleBirthWaitYears ?? {};
  state.coupleBirthWaitYears = birthWaits;
  const activeCoupleKeys = new Set(uniqueCouples.map((parent) => coupleBirthKey(parent.id, parent.spouseId as number)));
  Object.keys(birthWaits).forEach((key) => {
    if (!activeCoupleKeys.has(key)) delete birthWaits[key];
  });
  const birthCandidates = uniqueCouples
    .map((parent) => {
      const key = coupleBirthKey(parent.id, parent.spouseId as number);
      birthWaits[key] = Math.min(6, Math.max(0, Math.floor(birthWaits[key] ?? 0)) + 1);
      return { parent, key, waitYears: birthWaits[key] };
    })
    .sort((left, right) => right.waitYears - left.waitYears || left.parent.id - right.parent.id);
  for (const candidate of birthCandidates) {
    // 每对夫妻独立保底，家族扩大后也不会让二代夫妻永远失去生育机会。
    const guaranteed = candidate.waitYears >= 6;
    if (!guaranteed && Math.random() >= familyChance) continue;
    const parent = candidate.parent;
    const spouse = getMember(state, parent.spouseId);
    if (!spouse) continue;
    const oldHead = state.currentHeadId;
    const parentId = spouse.id === oldHead ? spouse.id : parent.id;
    const partnerId = parentId === parent.id ? spouse.id : parent.id;
    state.currentHeadId = parentId;
    child = addChild(state, partnerId);
    state.currentHeadId = oldHead;
    if (child) {
      birthWaits[candidate.key] = 0;
      state.yearsSinceBirth = 0;
      break;
    }
  }
  // 配偶亡故 / 离族的旧指针先清掉，否则鳏寡者既不能再娶，生育判定也拿不到夫妻。
  pruneStaleSpouseLinks(state);
  const head = getMember(state, state.currentHeadId);
  // 家主亡故、离族或入宫时都必须立刻交接；此外家主位若已经空着（旧存档或
  // 上一年无人可继），也要在本年重新补选一次，绝不能把空家主位一年年拖下去。
  if (!head || !head.alive || head.departed || head.inPalace) {
    // designatedHeirId 可能仍指向死者本人；必须确认候选在世，否则回退到合法继承人
    const designated = getMember(state, state.designatedHeirId);
    const validDesignated = Boolean(designated && designated.alive && !designated.departed
      && !designated.inPalace && designated.id !== state.currentHeadId);
    // successionCandidates 在嫡系断绝时会退到旁支，尽最大可能避免无人承嗣。
    const heir = validDesignated ? designated : successionCandidates(state)[0];
    // 死后自动交接：若无成年继承人，允许最年长族人（含未成年）继位。
    // 未成年继位会记一条「幼主临事」，不会让家宅整年停摆。
    if (heir) selectHeir(state, heir.id, true);
    else state.currentHeadId = null;
  }
  // 本年当令节日，自动结算小幅加成（风俗系统）
  settleFestival(state);
  ageTransitions.forEach((entry) => state.eventHistory.unshift(`第${state.year}年，${entry}，族谱记下了新的成长节点。`));
  if (!state.pendingEvent) {
    const sickMember = livingMembers(state).find((member) => member.sickUntilYear === state.year);
    const accidentMember = livingMembers(state).find((member) => member.age >= 4 && member.age <= 70 && member.division !== '闲置'
      && (state.year * 19 + member.id * 23) % 41 === 0);
    const eventPool = FAMILY_EVENTS.filter((event) => {
      if (event.id === 'family-birthday') return false;
      if (event.id === 'illness') return Boolean(sickMember);
      if (event.id === 'accident') return Boolean(accidentMember);
      if ((event.once || event.decline) && (state.usedEvents ?? []).includes(event.id)) return false;
      if (event.when && !event.when(state)) return false;
      return true;
    });
    const previousEvent = state.eventHistory[0]?.match(/家事「([^」]+)」/)?.[1];
    const available = eventPool.filter((event) => event.title !== previousEvent);
    const pool = available.length ? available : eventPool;
    // 每年需玩家决策的家事上限 2 件，避免长文案 + 多选项造成决策疲劳
    const eventCount = Math.min(2, 1 + ((state.year + livingMembers(state).length) % 2));
    const priorityEvent = sickMember ? 'illness' : accidentMember ? 'accident' : null;
    const selected: FamilyEvent[] = [];
    const addSelected = (event: FamilyEvent | undefined): void => {
      if (event && !selected.some((item) => item.id === event.id) && selected.length < eventCount) selected.push(event);
    };
    // 病患和意外是直接影响族人安危的事项，优先级高于普通紧急事件。
    if (priorityEvent) addSelected(FAMILY_EVENTS.find((event) => event.id === priorityEvent));
    const urgentPool = pool.filter((event) => event.urgency === 'urgent');
    if (!priorityEvent && urgentPool.length) {
      const majorUrgentPool = urgentPool.filter((event) => event.major);
      const selectedPool = majorUrgentPool.length ? majorUrgentPool : urgentPool;
      addSelected(selectedPool[(state.year + livingMembers(state).length) % selectedPool.length]);
    }
    if (state.year <= 6 && pool.some((event) => event.early)) {
      const earlyPool = pool.filter((event) => event.early);
      const earlyEvent = earlyPool[(state.year + livingMembers(state).length) % earlyPool.length];
      addSelected(earlyEvent);
    }
    if (pool.length) {
      const start = (state.year + livingMembers(state).length) % pool.length;
      for (let index = 0; selected.length < eventCount && index < pool.length * 2; index += 1) {
        addSelected(pool[(start + index) % pool.length]);
      }
    }
    // 家道中落：每年至少压进一件衰落家事，让下坠过程有具体的事要处理
    const stageNow = state.declineStage ?? 0;
    if (stageNow >= 1) {
      const declinePool = FAMILY_EVENTS.filter((event) => event.decline === Math.min(3, stageNow)
        && !(state.usedEvents ?? []).includes(event.id));
      if (declinePool.length) {
        const forcedDecline = declinePool[(state.year * 7 + livingMembers(state).length) % declinePool.length];
        const slot = selected.length > 1 ? 1 : 0;
        if (selected[slot]?.id !== forcedDecline.id) {
          if (selected.length > slot) selected[slot] = forcedDecline;
          else selected.push(forcedDecline);
        }
      }
    }
    state.pendingEvent = selected[0]?.id ?? null;
    state.pendingEvents = selected.slice(1).map((event) => event.id);
    state.pendingEventTargetId = priorityEvent === 'illness'
      ? sickMember?.id ?? null
      : priorityEvent === 'accident'
        ? accidentMember?.id ?? null
        : resolveEventTargetId(state, state.pendingEvent ?? '');
  }
  state.lastYearSummary = `第${state.year}年结算：产业 ${income} 银，进项共 ${grossIncome} 银，家用 ${expense.total} 银，结余 ${state.lastNetBalance >= 0 ? '+' : ''}${state.lastNetBalance} 银${schoolLevel ? '，族学加深了读书成长' : ''}${settledInvestments.length ? `，投资结算 ${settledInvestments.length} 笔` : ''}${marriageNotice ? `，${marriageNotice}` : ''}${child ? `，${child.name}出生` : ''}${deaths.length ? `，${deaths.length} 位族人离世` : ''}${familyFollowUps.length ? `，兑现 ${familyFollowUps.length} 项紧急后续` : ''}。`;
  state.eventHistory.unshift(state.lastYearSummary);
  state.tier = familyTier(state.influence);
  state.divisionSlots = divisionSlotLimit(state.influence);
  const milestones: Array<[number, string]> = [
    [100, '家族势力达到百数，晋入尚可之门。'],
    [500, '家族势力达到五百，族中开始有余粮。'],
    [2000, '家族声名传至州府，晋入盛名。'],
    [10, '家中成员达到十人，族谱初具规模。'],
  ];
  milestones.forEach(([threshold, label]) => {
    const key = `milestone-${threshold}`;
    const reached = threshold === 10 ? livingMembers(state).length >= threshold : state.influence >= threshold;
    if (!state.achievements.includes(key) && reached) {
      state.achievements.push(key);
      state.eventHistory.unshift(`成就达成：${label}`);
    }
  });
  const specialAchievements: Array<[string, boolean, string, number]> = [
    ['first-birth', Boolean(child), '族谱迎来第一位新生儿。', 10],
    ['first-official', state.members.some((member) => member.officialRank), '族中诞生第一位入品官员。', 30],
    ['first-top-rank', state.members.some((member) => member.officialRank === '一品'), '族中诞生第一位一品官员。', 100],
    ['population-50', livingMembers(state).length >= 50, '家族人口达到五十人。', 150],
    ['five-generations', new Set(livingMembers(state).map((member) => member.generation)).size >= 5, '五代同堂，家声绵延。', 120],
  ];
  specialAchievements.forEach(([key, reached, label, reward]) => {
    if (reached && !state.achievements.includes(key)) {
      state.achievements.push(key);
      applyResourceDelta(state, { influence: reward });
      state.eventHistory.unshift(`成就达成：${label} 势力 +${reward}。`);
    }
  });
  // 家族目标达成奖励：放在成就之后结算，让年内新增的势力能立刻参与下一轮目标判定。
  settleFamilyGoalRewards(state);
  const tutorialByYear: Record<number, [string, string]> = {
    1: ['tutorial-1', '新手提示：先安排分工，再置办第一项产业；处理完家事后才能推进下一年。'],
    3: ['tutorial-3', '新手提示：幼儿满一岁会自动抓周，成年族人可以备考、婚配或参与分工。'],
    10: ['tutorial-10', '新手提示：留意产业解锁门槛、药材储备和继承候选，家族开始进入分支经营。'],
    20: ['tutorial-20', '新手提示：官员 65 岁退仕，选秀每五年一次，继承人最好提前培养。'],
  };
  const tutorial = tutorialByYear[state.year];
  if (tutorial && !state.tutorialMilestones?.includes(tutorial[0])) {
    state.tutorialMilestones = [...(state.tutorialMilestones ?? []), tutorial[0]];
    state.eventHistory.unshift(`第${state.year}年，${tutorial[1]}`);
  }
  // ===== 家道中落的连锁反应 =====
  // 亏空两年以上，家中开始有人自寻生路；每两年走一位，直到养得起为止。
  if ((state.declineStage ?? 0) >= 3 && (state.ruinYears ?? 0) >= 2 && (state.ruinYears ?? 0) % 2 === 0) {
    const leaving = departMembers(state, 1);
    if (leaving.length) {
      state.eventHistory.unshift(`第${state.year}年，家中已养不起这许多人，${leaving[0].name}收拾行囊，自去投亲。`);
    }
  }
  // 亏空满五年：债主上门，田产铺面尽数抵债，家业归零
  if ((state.ruinYears ?? 0) >= 5) {
    (Object.keys(INDUSTRY_DEFS) as IndustryKey[]).forEach((key) => { state.industries[key].level = 0; });
    state.treasures = [];
    state.jade = 0;
    state.silver = 0;
    state.eventHistory.unshift(`第${state.year}年，债主上门清点家产，田产铺面尽数抵了债。`);
  }
  const ending = checkEnding(state);
  if (ending && !state.ending) {
    state.ending = ending;
    state.endingYear = state.year;
    state.eventHistory.unshift(`第${state.year}年，${ENDING_DEFS[ending].title}。`);
  }
  // 成功结局：只挂一次、不封档。玩家在结局页选择「继续经营」后清空，
  // 已经庆祝过的线写入 successEndingsSeen，同一档不会重复弹。
  if (!state.ending && !state.successEnding) {
    const success = checkSuccessEnding(state);
    if (success) {
      state.successEnding = success;
      state.successEndingYear = state.year;
      state.successEndingsSeen = [...(state.successEndingsSeen ?? []), success];
      state.eventHistory.unshift(`第${state.year}年，${ENDING_DEFS[success].title}——${ENDING_DEFS[success].subtitle}。`);
    }
  }
  return { ok: true, message: state.lastYearSummary, child, deaths };
}

export function designateHeir(state: FamilyState, memberId: number): { ok: boolean; message: string } {
  const member = getMember(state, memberId);
  if (!member || !successionCandidates(state).some((candidate) => candidate.id === memberId)) return { ok: false, message: '这位族人暂不符合继承条件。' };
  state.designatedHeirId = memberId;
  state.eventHistory.unshift(`第${state.year}年，${member.name}被指定为下一任家主候选。`);
  return { ok: true, message: `${member.name}已被记入继承候选。` };
}

export function selectHeir(state: FamilyState, memberId: number, allowUnderage = false): { ok: boolean; message: string } {
  const member = getMember(state, memberId);
  if (!member || !member.alive || member.departed || member.inPalace || (!allowUnderage && member.age < state.adultAge)) return { ok: false, message: `这位族人不能继承家主之位，需达到 ${state.adultAge} 岁且在世。` };
  const oldHead = getMember(state, state.currentHeadId);
  const inheritanceBonus = oldHead && !oldHead.alive && oldHead.id !== member.id ? 0.3 : 0;
  // 家主空缺（首任亡故且尚未交接）时 allowUnderage 才放开年龄限制。
  // 正常传位仍要求成年，避免玩家把家业随手交给幼童。
  const isVacantSuccession = allowUnderage && (!oldHead || !oldHead.alive || oldHead.departed || oldHead.inPalace);
  if (inheritanceBonus && oldHead) {
    member.talent = Math.min(999, member.talent + Math.floor(oldHead.talent * inheritanceBonus));
    member.vitality = Math.min(999, member.vitality + Math.floor(oldHead.vitality * inheritanceBonus));
    member.culture = Math.min(999, member.culture + Math.floor(oldHead.culture * inheritanceBonus));
    member.martial = Math.min(999, member.martial + Math.floor(oldHead.martial * inheritanceBonus));
    member.insight = Math.min(999, member.insight + Math.floor(oldHead.insight * inheritanceBonus));
  }
  if (oldHead && oldHead.id !== member.id && oldHead.alive) {
    // 主动传位：旧家主退为老太爷 / 太夫人；已故旧家主保留先代身份
    oldHead.role = oldHead.gender === '女' ? '太夫人' : '老太爷';
  } else if (oldHead && oldHead.id !== member.id && !oldHead.alive) {
    // 已故家主不能继续挂着「家主」身份，否则族谱上会出现两位家主。
    oldHead.role = oldHead.gender === '女' ? '太夫人' : '老太爷';
  }

  member.role = '家主';
  state.currentHeadId = member.id;
  state.designatedHeirId = member.id;
  if (isVacantSuccession && member.age < state.adultAge) {
    state.eventHistory.unshift(`第${state.year}年，${member.name}年幼临事，族老扶幼主接掌门户，${state.surname}氏一脉继续传承。`);
    return { ok: true, message: `${member.name}以幼主之身接掌门户，族老暂代辅政。` };
  }
  state.eventHistory.unshift(`第${state.year}年，${member.name}接任家主${inheritanceBonus ? '，承接了先代三成资质' : ''}，${state.surname}氏一脉继续传承。`);
  return { ok: true, message: `${member.name}已接任家主。` };
}

/** 家主年满六十可主动传位给继承人，提前完成代际交接。 */
export function abdicateHead(state: FamilyState, heirId: number): { ok: boolean; message: string } {
  const head = getMember(state, state.currentHeadId);
  const heir = getMember(state, heirId);
  if (!head || !heir) return { ok: false, message: '家主或继承人不存在。' };
  if (head.id === heir.id) return { ok: false, message: '对方已是现任家主。' };
  if (head.age < 60) return { ok: false, message: '家主需年满六十，方可传位退养。' };
  if (!successionCandidates(state).some((candidate) => candidate.id === heirId)) {
    return { ok: false, message: '所选继承人不符合继承条件。' };
  }
  return selectHeir(state, heirId);
}

export function canAffordChoice(state: FamilyState, choice: EventChoice, eventId?: string): boolean {
  const relief = eventId ? eventAdReliefFor(state, eventId) : 0;
  const silverCost = choice.silver ?? 0;
  const effectiveSilver = silverCost < 0 ? silverCost + Math.min(relief, Math.abs(silverCost)) : silverCost;
  if (effectiveSilver < 0 && state.silver < Math.abs(effectiveSilver)) return false;
  if ((choice.jade ?? 0) < 0 && state.jade < Math.abs(choice.jade as number)) return false;
  if ((choice.medicine ?? 0) < 0 && state.medicine < Math.abs(choice.medicine as number)) return false;
  return true;
}

export function currentEvent(state: FamilyState): FamilyEvent | undefined {
  return FAMILY_EVENTS.find((event) => event.id === state.pendingEvent);
}

/** 待办家事：当前事件 + 队列，去重并过滤已失效事件。 */
export function pendingEventList(state: FamilyState): string[] {
  const ids: string[] = [];
  if (state.pendingEvent) ids.push(state.pendingEvent);
  (state.pendingEvents ?? []).forEach((id) => {
    if (id && !ids.includes(id) && FAMILY_EVENTS.some((event) => event.id === id)) ids.push(id);
  });
  return ids;
}

function familyEventTargetPool(state: FamilyState, eventId: string): FamilyMember[] {
  const living = livingMembers(state);
  if (eventId === 'family-birthday') {
    return living.filter((member) => member.age === 1 && !member.grabWeekDone);
  }
  if (eventId === 'emergency-child-lost') {
    return living.filter((member) => member.age <= 12);
  }
  if (eventId === 'illness' || eventId === 'accident') {
    return living.filter((member) => member.sickUntilYear === state.year);
  }
  if (eventId === 'palace-edict') {
    return living.filter((member) => member.gender === '女' && member.age >= 18 && member.age <= 30
      && !member.spouseId && member.role !== '正室');
  }
  if (eventId === 'marriage-match-delay' || eventId === 'marriage-road-accident' || eventId === 'marriage-household-dispute') {
    return marriageEventCandidates(state);
  }
  return living;
}

/** 依据事件类型定位相关族人（抓周孩童 / 病患 / 失踪幼子 / 适龄女眷 / 议亲对象）。 */
export function resolveEventTargetId(state: FamilyState, eventId: string): number | null {
  const targetSpecificEvent = eventId === 'family-birthday'
    || eventId === 'emergency-child-lost'
    || eventId === 'illness'
    || eventId === 'accident'
    || eventId === 'palace-edict'
    || eventId === 'marriage-match-delay'
    || eventId === 'marriage-road-accident'
    || eventId === 'marriage-household-dispute';
  if (targetSpecificEvent) {
    const target = familyEventTargetPool(state, eventId)[0];
    if (target) return target.id;
  }
  return state.pendingEventTargetId ?? null;
}

/** 点选某条待办家事：提为当前事件，原当前事件放回队首。 */
export function selectEventForProcessing(state: FamilyState, eventId: string): { ok: boolean; message: string } {
  const event = FAMILY_EVENTS.find((item) => item.id === eventId);
  if (!event) return { ok: false, message: '这件家事已经失效。' };
  if (event.when && !event.when(state)) return { ok: false, message: '这件家事的前置条件已经变化，不能再处理。' };
  if (state.pendingEvent === eventId) return { ok: true, message: '' };
  const queue = Array.isArray(state.pendingEvents) ? [...state.pendingEvents] : [];
  const index = queue.indexOf(eventId);
  if (index < 0) return { ok: false, message: '这件家事不在待办之列。' };
  queue.splice(index, 1);
  const previous = state.pendingEvent;
  state.pendingEvent = eventId;
  if (previous) queue.unshift(previous);
  state.pendingEvents = queue;
  state.pendingEventTargetId = resolveEventTargetId(state, eventId);
  return { ok: true, message: '' };
}

export function currentHead(state: FamilyState): FamilyMember | undefined {
  return getMember(state, state.currentHeadId);
}

function officialRankNumber(rank: string | null): number {
  if (!rank) return 99;
  const chineseRank: Record<string, number> = {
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
  if (chineseRank[rank]) return chineseRank[rank];
  const num = Number(rank.replace(/[^0-9]/g, ''));
  return Number.isFinite(num) && num > 0 ? num : 99;
}

/** 家族目标达成后的一次性奖励：只发一次，靠 achievements 里的 `goal:<id>` 记账去重。 */
export interface FamilyGoalReward {
  silver?: number;
  influence?: number;
  /** 授给家族的称号，写入 state.familyTitles，可在称号册回看。 */
  title?: string;
}

export interface FamilyGoal {
  id: string;
  desc: string;
  target: number;
  reward?: FamilyGoalReward;
  progress: (state: FamilyState) => number;
}

// 家族目标链：按建议的游玩节奏排列，始终给玩家短期 + 长期目标
export const FAMILY_GOALS: FamilyGoal[] = [
  { id: 'g-influence-100', desc: '开荒立足 · 家族势力达到百数', target: 100, reward: { influence: 20, silver: 20, title: '开荒立户' }, progress: (s) => s.influence },
  { id: 'g-pop-5', desc: '人丁初旺 · 在世族人达到五人', target: 5, reward: { silver: 30, title: '人丁初旺' }, progress: (s) => livingMembers(s).length },
  { id: 'g-school', desc: '兴办族学 · 族学书院开门授业', target: 1, reward: { influence: 15, silver: 20 }, progress: (s) => s.industries.school.level },
  { id: 'g-martial', desc: '兴办武馆 · 武馆演武场落成', target: 1, reward: { influence: 15, silver: 20 }, progress: (s) => s.industries.martialHall.level },
  { id: 'g-farm-3', desc: '良田丰足 · 溪畔良田升到三级', target: 3, reward: { silver: 50 }, progress: (s) => s.industries.farm.level },
  { id: 'g-official-wen', desc: '诗书入仕 · 族中诞生文试官员', target: 1, reward: { influence: 40, title: '诗书传家' }, progress: (s) => s.members.filter((m) => Boolean(m.officialRank) && m.examType === '文试').length },
  { id: 'g-official-wu', desc: '武德入仕 · 族中诞生武试官员', target: 1, reward: { influence: 40, title: '武德传家' }, progress: (s) => s.members.filter((m) => Boolean(m.officialRank) && m.examType === '武试').length },
  { id: 'g-pop-10', desc: '瓜瓞绵绵 · 在世族人达到十人', target: 10, reward: { silver: 60, influence: 20 }, progress: (s) => livingMembers(s).length },
  { id: 'g-influence-500', desc: '家业殷实 · 家族势力达到五百', target: 500, reward: { influence: 60, title: '家业殷实' }, progress: (s) => s.influence },
  { id: 'g-rank-3', desc: '官居通贵 · 有人官至三品及以上', target: 1, reward: { influence: 80, title: '通贵之门' }, progress: (s) => s.members.filter((m) => officialRankNumber(m.officialRank) <= 3).length },
  { id: 'g-five-gen', desc: '五世其昌 · 族中五代同堂', target: 5, reward: { influence: 100, title: '五世同堂' }, progress: (s) => new Set(livingMembers(s).map((m) => m.generation)).size },
  { id: 'g-rank-1', desc: '一品当朝 · 族中诞生一品官员', target: 1, reward: { influence: 150, title: '一品当朝' }, progress: (s) => s.members.filter((m) => m.officialRank === '一品').length },
  { id: 'g-influence-2000', desc: '声名远播 · 家族势力达到两千', target: 2000, reward: { influence: 200, title: '声名远播' }, progress: (s) => s.influence },
  // P1-家学四道对应家族目标 G14-G17（家学规划 §4.2）
  { id: 'g-shi-li', desc: '三代书香 · 族谱上累计三人金榜题名', target: 3, reward: { influence: 60, title: '三代书香' }, progress: (s) => s.members.filter((m) => m.examUsed && m.examType === '文试').length },
  { id: 'g-tao-zhu', desc: '陶朱之富 · 产业年入达到八百银', target: 800, reward: { silver: 200, title: '陶朱之富' }, progress: (s) => s.lastAnnualIncome ?? 0 },
  { id: 'g-jiang-men', desc: '将门虎子 · 族中同有两位武官在朝', target: 2, reward: { influence: 60, title: '将门虎子' }, progress: (s) => s.members.filter((m) => Boolean(m.officialRank) && m.examType === '武试' && !m.retired).length },
  { id: 'g-xing-lin', desc: '杏林世家 · 族人平均享年达到五十五', target: 55, reward: { silver: 150, title: '杏林世家' }, progress: (s) => {
    const recorded = s.members.filter((m) => Number.isFinite(m.age));
    if (recorded.length === 0) return 0;
    return Math.round(recorded.reduce((sum, m) => sum + Math.max(0, m.age), 0) / recorded.length);
  } },
  // P2-分家对应家族目标 G18（分家规划 §5.5）
  { id: 'g-zhi-fan', desc: '枝繁叶茂 · 族中拥有两门亲近旁支', target: 2, reward: { influence: 40, title: '枝繁叶茂' }, progress: (s) => (s.household?.branchFamilies ?? []).filter((b) => b.relation >= 50).length },
  // P2-产业与投资：三条长线目标，专收「后期银钱过多、没事可做」（策划案 §14.4）
  { id: 'g-jia-cang', desc: '富甲一方 · 产业年入达到一千五百银', target: 1500, reward: { silver: 300, title: '富甲一方' }, progress: (s) => Math.max(0, Math.floor(s.lastAnnualIncome ?? 0)) },
  { id: 'g-fen-hao', desc: '商路通达 · 名下分号开到五家', target: 5, reward: { silver: 200 }, progress: (s) => Object.values(s.industryBranches ?? {}).reduce((sum, branch) => sum + (branch?.count ?? 0), 0) },
  { id: 'g-nian-jin', desc: '坐收年金 · 年领年金合计达到五百银', target: 500, reward: { silver: 200 }, progress: (s) => (s.annuities ?? []).filter((annuity) => annuity.remaining > 0).reduce((sum, annuity) => sum + annuity.yearly, 0) },
  // P2-产业成就（策划案 §12 P2-4 / P2-6）：只读已有产业状态，不再新增存档字段。
  { id: 'g-yao-bian', desc: '窑变传家 · 云窑开出一件窑变', target: 1, reward: { influence: 30 }, progress: (s) => s.treasures.filter((item) => item.startsWith('窑变')).length },
  { id: 'g-jiao-er', desc: '名动一方 · 戏班养满三名上等角儿', target: 3, reward: { influence: 30 }, progress: (s) => (s.industryExtras?.troupe?.troupe ?? []).filter((actor) => actor.grade === '上').length },
  { id: 'g-san-jiao', desc: '茶香三窖 · 茶山同时窖藏三窖茶', target: 3, reward: { silver: 60 }, progress: (s) => (s.industryExtras?.teahill?.teaCasks ?? []).length },
  { id: 'g-liang-ju', desc: '伯乐相马 · 一匹良驹养到第四年', target: 1, reward: { silver: 60 }, progress: (s) => (s.industryExtras?.stable?.horses ?? []).filter((horse) => horse.grade === '良' && s.year - horse.boughtYear >= 3).length },
  { id: 'g-hang-qing', desc: '行情老手 · 连续三年市面行情走高一成', target: 1, reward: { silver: 80 }, progress: (s) => {
    const hot = (year: number) => Math.max(...Object.values(marketPrices(year))) >= 1.1;
    return hot(s.year) && hot(s.year - 1) && hot(s.year - 2) ? 1 : 0;
  } },
  { id: 'g-yi-du', desc: '义渡百人 · 渡口累计义渡百人', target: 100, reward: { influence: 40, title: '义渡之名' }, progress: (s) => s.industryExtras?.ferry?.ferryCharity ?? 0 },
];

/**
 * 家族目标达成奖励。
 *
 * 每次岁末结算调用一次；用 familyGoalClaims 记 goal.id 台账，保证一次性发放。
 * 目标之间会互相抬高（比如发势力奖励后触发下一个势力目标），所以最多跑三轮，
 * 直到没有新奖励为止；重复轮次不会重复发奖，靠的就是上面那本台账。
 * 注意：台账不复用 achievements，否则底栏「成就 N」会被目标奖励虚增。
 */
export function settleFamilyGoalRewards(state: FamilyState): string[] {
  const messages: string[] = [];
  state.familyTitles ??= [];
  state.familyGoalClaims ??= [];
  for (let pass = 0; pass < 3; pass += 1) {
    let awarded = false;
    FAMILY_GOALS.forEach((goal) => {
      if (state.familyGoalClaims!.includes(goal.id)) return;
      if (goal.progress(state) < goal.target) return;
      state.familyGoalClaims!.push(goal.id);
      awarded = true;
      const reward = goal.reward;
      const details: string[] = [];
      if (reward?.silver) {
        applyResourceDelta(state, { silver: reward.silver });
        details.push(`银 +${reward.silver}`);
      }
      if (reward?.influence) {
        applyResourceDelta(state, { influence: reward.influence });
        details.push(`势力 +${reward.influence}`);
      }
      if (reward?.title && !state.familyTitles!.some((item) => item.id === goal.id)) {
        state.familyTitles!.push({ id: goal.id, title: reward.title, year: state.year });
        details.push(`授称号「${reward.title}」`);
      }
      const text = `家族目标达成：${goal.desc}${details.length ? `（${details.join('，')}）` : ''}`;
      state.eventHistory.unshift(`第${state.year}年，${text}`);
      messages.push(text);
    });
    if (!awarded) break;
  }
  return messages;
}

/** 把产业拓展的 optional 字段全部归一化，旧存档缺字段时补默认值。 */
function normalizeIndustryExpansion(state: FamilyState): void {
  const int = (value: unknown, fallback = 0, min = 0, max = 99999): number => (
    Number.isFinite(value as number)
      ? Math.max(min, Math.min(max, Math.floor(value as number)))
      : fallback
  );

  // ---- 祖产改造 ----
  const builds: Partial<Record<IndustryKey, IndustryBuildRecord>> = {};
  const rawBuilds = state.industryBuilds && typeof state.industryBuilds === 'object' ? state.industryBuilds : {};
  (Object.keys(rawBuilds) as IndustryKey[]).forEach((key) => {
    if (!INDUSTRY_DEFS[key]) return;
    const record = rawBuilds[key];
    if (!record || typeof record !== 'object' || typeof record.branch !== 'string') return;
    builds[key] = {
      branch: record.branch.slice(0, 24),
      builtYear: int(record.builtYear, state.year, 1, 99999),
      changedYear: Number.isFinite(record.changedYear as number) ? int(record.changedYear, state.year, 1, 99999) : undefined,
    };
  });
  state.industryBuilds = builds;

  // ---- 分号 ----
  const branches: Partial<Record<IndustryKey, IndustryBranchState>> = {};
  const rawBranches = state.industryBranches && typeof state.industryBranches === 'object' ? state.industryBranches : {};
  (Object.keys(rawBranches) as IndustryKey[]).forEach((key) => {
    if (!INDUSTRY_DEFS[key]) return;
    const record = rawBranches[key];
    if (!record || typeof record !== 'object') return;
    const count = int(record.count, 0, 0, 4);
    if (count <= 0) return;
    branches[key] = {
      count,
      years: Array.isArray(record.years)
        ? record.years.filter((year) => Number.isFinite(year)).slice(0, 4).map((year) => int(year, state.year, 1, 99999))
        : [],
    };
  });
  state.industryBranches = branches;

  // ---- 杂业经营状态：只保留合法 key，方针非法时回落默认 ----
  const extras: Partial<Record<IndustryKey, IndustryExtraState>> = {};
  const rawExtras = state.industryExtras && typeof state.industryExtras === 'object' ? state.industryExtras : {};
  (Object.keys(rawExtras) as IndustryKey[]).forEach((key) => {
    if (!INDUSTRY_DEFS[key]) return;
    const source = rawExtras[key];
    if (!source || typeof source !== 'object') return;
    const allowedPolicies = POLICY_OPTIONS[key] ?? [];
    const policy = typeof source.policy === 'string' && allowedPolicies.includes(source.policy)
      ? source.policy
      : undefined;
    const extra: IndustryExtraState = {
      policy,
      pity: int(source.pity, 0, 0, 99),
      kilnTier: typeof source.kilnTier === 'string' ? source.kilnTier.slice(0, 8) : undefined,
      kilnMultiplier: Number.isFinite(source.kilnMultiplier as number) ? Number(source.kilnMultiplier) : undefined,
      kilnInfluence: int(source.kilnInfluence, 0, -99, 99),
      kilnTreasure: source.kilnTreasure === true,
      kilnStore: Array.isArray(source.kilnStore)
        ? source.kilnStore
          .filter((item) => Boolean(item) && Number.isFinite(item.year) && Number.isFinite(item.value))
          .slice(0, 6)
          .map((item) => ({
            year: int(item.year, state.year, 1, 99999),
            value: int(item.value, 0, 0, 999999),
            dueYear: int(item.dueYear, state.year + 5, 1, 99999),
          }))
        : [],
      lastVeinYear: int(source.lastVeinYear, 0, 0, 99999),
      veinPity: int(source.veinPity, 0, 0, 9),
      veinMultiplier: Number.isFinite(source.veinMultiplier as number) ? Number(source.veinMultiplier) : 0,
      veinUntilYear: int(source.veinUntilYear, 0, 0, 99999),
      teaStore: source.teaStore === true,
      teaCasks: Array.isArray(source.teaCasks)
        ? source.teaCasks
          .filter((item) => Boolean(item) && Number.isFinite(item.year) && Number.isFinite(item.value))
          .slice(0, 4)
          .map((item, index) => ({
            year: int(item.year, state.year, 1, 99999),
            slot: int(item.slot, index, 0, 3),
            value: int(item.value, 0, 0, 999999),
          }))
        : [],
      troupe: Array.isArray(source.troupe)
        ? source.troupe
          .filter((actor) => Boolean(actor) && typeof actor.name === 'string')
          .slice(0, 6)
          .map((actor) => ({
            name: actor.name.slice(0, 12),
            grade: actor.grade === '上' || actor.grade === '下' ? actor.grade : '中',
            hiredYear: int(actor.hiredYear, state.year, 1, 99999),
          }))
        : [],
      showReaction: Number.isFinite(source.showReaction as number) ? Number(source.showReaction) : 1,
      lastCastYear: int(source.lastCastYear, -99, -99, 99999),
      castYear: int(source.castYear, 0, 0, 99999),
      castCandidates: Array.isArray(source.castCandidates)
        ? source.castCandidates.filter((line) => typeof line === 'string').slice(0, 4).map((line) => line.slice(0, 40))
        : [],
      lastTourYear: int(source.lastTourYear, 0, 0, 99999),
      tourStreak: int(source.tourStreak, 0, 0, 99),
      closedUntilYear: int(source.closedUntilYear, 0, 0, 99999),
      horses: Array.isArray(source.horses)
        ? source.horses
          .filter((horse) => Boolean(horse) && typeof horse.name === 'string')
          .slice(0, 4)
          .map((horse) => ({
            name: horse.name.slice(0, 12),
            grade: horse.grade === '良' || horse.grade === '劣' ? horse.grade : '常',
            boughtYear: int(horse.boughtYear, state.year, 1, 99999),
            dispose: horse.dispose === '留用' ? '留用' as const : '出售' as const,
            vetUsed: horse.vetUsed === true,
          }))
        : [],
      ferryWreck: source.ferryWreck === true,
      ferryCharity: int(source.ferryCharity, 0, 0, 9999),
      lastPawnYear: int(source.lastPawnYear, 0, 0, 99999),
      managerHired: source.managerHired === true,
      tourOption: typeof source.tourOption === 'string' ? source.tourOption.slice(0, 12) : undefined,
      tourYear: int(source.tourYear, 0, 0, 99999),
      caravanYear: int(source.caravanYear, 0, 0, 99999),
      caravanReturnYear: int(source.caravanReturnYear, 0, 0, 99999),
      lastTourIncome: int(source.lastTourIncome, 0, -99999, 99999),
      lastTourIncomeYear: int(source.lastTourIncomeYear, 0, 0, 99999),
      influenceBonus: 0,
      influencePenalty: 0,
      silverCost: 0,
      silverGain: 0,
      teaGuardYear: int(source.teaGuardYear, 0, 0, 99999),
      tourBonusYear: int(source.tourBonusYear, 0, 0, 99999),
      ferryRescueYear: int(source.ferryRescueYear, 0, 0, 99999),
      marketInsightYear: int(source.marketInsightYear, 0, 0, 99999),
    };
    // 没有存过方针的杂业补上默认方针，产业详情页才不会显示「未定」。
    if (!extra.policy && DEFAULT_POLICY[key]) extra.policy = DEFAULT_POLICY[key];
    extras[key] = extra;
  });
  state.industryExtras = extras;

  // ---- 家风格 ----
  const style = state.economyStyle;
  state.economyStyle = style === '俭省' || style === '体面' ? style : '常例';
  state.economyStyleYear = int(state.economyStyleYear, 0, 0, 99999);

  // ---- 上一年产业到账 ----
  const lastIncome: Partial<Record<IndustryKey, number>> = {};
  const rawLast = state.lastIndustryIncome && typeof state.lastIndustryIncome === 'object' ? state.lastIndustryIncome : {};
  (Object.keys(rawLast) as IndustryKey[]).forEach((key) => {
    if (!INDUSTRY_DEFS[key]) return;
    const value = rawLast[key];
    if (Number.isFinite(value as number)) lastIncome[key] = Math.floor(Number(value));
  });
  state.lastIndustryIncome = lastIncome;
  state.lastIndustryBranchIncome = int(state.lastIndustryBranchIncome, 0, 0, 999999);

  // ---- 借款 ----
  const rawLoan = state.loan;
  if (rawLoan && typeof rawLoan === 'object' && Number.isFinite(rawLoan.principal) && rawLoan.principal > 0) {
    state.loan = {
      principal: int(rawLoan.principal, 0, 1, 999999),
      takenYear: int(rawLoan.takenYear, state.year, 1, 99999),
      dueYear: int(rawLoan.dueYear, state.year + 3, 1, 99999),
      rate: Number.isFinite(rawLoan.rate) ? Math.max(0, Math.min(0.5, Number(rawLoan.rate))) : 0.15,
    };
  } else {
    state.loan = undefined;
  }

  // ---- 年金 ----
  state.annuities = Array.isArray(state.annuities)
    ? state.annuities
      .filter((annuity) => Boolean(annuity) && typeof annuity.id === 'string' && Number.isFinite(annuity.yearly))
      .slice(0, 6)
      .map((annuity) => ({
        id: annuity.id.slice(0, 40),
        yearly: int(annuity.yearly, 0, 0, 99999),
        remaining: int(annuity.remaining, 0, 0, 12),
        startYear: int(annuity.startYear, state.year, 1, 99999),
      }))
      .filter((annuity) => annuity.remaining > 0 && annuity.yearly > 0)
    : [];

  // ---- 待处理投资款 ----
  state.pendingInvestmentPayouts = Array.isArray(state.pendingInvestmentPayouts)
    ? state.pendingInvestmentPayouts
      .filter((payout) => Boolean(payout) && typeof payout.id === 'string' && Number.isFinite(payout.amount))
      .slice(0, 8)
      .map((payout) => ({
        id: payout.id.slice(0, 40),
        optionName: typeof payout.optionName === 'string' ? payout.optionName.slice(0, 16) : '定期投资',
        amount: int(payout.amount, 0, 0, 999999),
        dueYear: int(payout.dueYear, state.year, 1, 99999),
      }))
    : [];

  // ---- 杂业广告位 ----
  const claims: Partial<Record<string, number>> = {};
  const rawClaims = state.industryAdClaims && typeof state.industryAdClaims === 'object' ? state.industryAdClaims : {};
  Object.keys(rawClaims).slice(0, 16).forEach((id) => {
    const value = rawClaims[id];
    if (Number.isFinite(value as number)) claims[id.slice(0, 32)] = int(value, 0, 0, 99999);
  });
  state.industryAdClaims = claims;
  // 家风格字段与常量保持一致，避免出现系统里读不到风格值的情况。
  void economyStyleOf(state);
}

export function normalizeLoadedState(raw: FamilyState): FamilyState {
  const state = cloneValue(raw ?? initialState);
  if (!state || typeof state !== 'object') return cloneValue(initialState);
  const tutorialTracked = Number.isFinite(raw?.tutorialStep as number)
    || raw?.tutorialSkipped === true
    || raw?.tutorialCompleted === true;
  if (!Array.isArray(state.members)) state.members = cloneValue(initialState.members);
  state.surname = typeof state.surname === 'string' && state.surname.trim()
    ? state.surname.trim().slice(0, 2)
    : initialState.surname;
  state.year = Number.isFinite(state.year) && state.year >= 1 ? Math.floor(state.year) : initialState.year;
  state.silver = Number.isFinite(state.silver) ? Math.max(0, Math.floor(state.silver)) : initialState.silver;
  state.jade = Number.isFinite(state.jade) ? Math.max(0, Math.floor(state.jade)) : initialState.jade;
  state.influence = Number.isFinite(state.influence) ? Math.max(0, Math.floor(state.influence)) : initialState.influence;
  state.tier = familyTier(state.influence);
  state.pendingEvent ??= null;
  state.pendingEvents = Array.isArray(state.pendingEvents)
    ? state.pendingEvents.filter((eventId) => FAMILY_EVENTS.some((event) => event.id === eventId))
    : [];
  state.pendingEventTargetId ??= null;
  state.eventHistory = Array.isArray(state.eventHistory) ? state.eventHistory : [];
  trimEventHistory(state);
  const savedEventAdRelief = state.eventAdRelief;
  state.eventAdRelief = savedEventAdRelief
    && typeof savedEventAdRelief.eventId === 'string'
    && FAMILY_EVENTS.some((event) => event.id === savedEventAdRelief.eventId)
    && Number.isFinite(savedEventAdRelief.year)
    && savedEventAdRelief.year === state.year
    && Number.isFinite(savedEventAdRelief.silver)
    && savedEventAdRelief.silver > 0
    ? {
      eventId: savedEventAdRelief.eventId,
      year: state.year,
      silver: Math.min(EVENT_AD_RELIEF_SILVER, Math.floor(savedEventAdRelief.silver)),
    }
    : undefined;
  state.dynasty ??= null;
  // 旧存档里的朝代名已改名，读档时归一到现行选项，避免旧名继续显示或失去加成。
  if (state.dynasty && !['永昌盛世', '边陲乱世', '百家争鸣'].includes(state.dynasty)) {
    state.dynasty = '永昌盛世';
  }
  state.adultAge = state.adultAge === 16 || state.adultAge === 20 ? state.adultAge : 18;
  state.policy ??= null;
  const savedPolicies = Array.isArray(state.activePolicies)
    ? state.activePolicies.filter((policy): policy is string => typeof policy === 'string')
    : state.policy
      ? [state.policy]
      : [];
  // 旧存档里残留的「农桑厚生 / 医馆济世」从未接入结算，属于假选项；
  // 读档时直接剔除，避免它们永久占住两个家风槽位却没有任何效果。
  state.activePolicies = [...new Set(savedPolicies.filter(isFamilyPolicy))].slice(0, 2);
  state.policy = state.activePolicies[0] ?? null;
  state.industries = { ...cloneValue(initialState.industries), ...(state.industries ?? {}) };
  (Object.keys(INDUSTRY_DEFS) as IndustryKey[]).forEach((key) => {
    // 静态字段（门槛/价格/收益/名称）永远以配置表为准，仅保留存档中的等级
    const savedLevel = state.industries[key]?.level ?? 0;
    state.industries[key] = { ...INDUSTRY_DEFS[key], level: savedLevel };
  });
  normalizeIndustryExpansion(state);
  const rawInvestments = Array.isArray(state.investments) ? state.investments : [];
  const normalizedInvestments: InvestmentHolding[] = [];
  rawInvestments.forEach((item) => {
    const option = investmentOptionById(item?.optionId);
    if (!option || typeof item.id !== 'string') return;
    const purchasedYear = Number.isFinite(item.purchasedYear)
      ? Math.max(1, Math.floor(item.purchasedYear))
      : Math.max(1, state.year);
    const dueYear = Number.isFinite(item.dueYear)
      ? Math.max(purchasedYear + 1, Math.floor(item.dueYear))
      : purchasedYear + option.termYears;
    const savedPrincipal = Number.isFinite(item.principal)
      ? Math.max(0, Math.floor(item.principal))
      : option.principal;
    normalizedInvestments.push({
      id: item.id.slice(0, 48),
      optionId: option.id,
      name: option.name,
      style: option.style,
      principal: option.allIn ? Math.max(1, savedPrincipal) : option.principal,
      purchasedYear,
      dueYear,
    });
  });
  state.investments = normalizedInvestments.slice(-3);
  state.investmentPurchaseYear = Number.isFinite(state.investmentPurchaseYear)
    ? Math.max(0, Math.floor(state.investmentPurchaseYear as number))
    : 0;
  state.investmentSequence = Number.isFinite(state.investmentSequence)
    ? Math.max(state.investments.length, Math.floor(state.investmentSequence as number))
    : state.investments.length;
  state.investmentAdClaimYear = Number.isFinite(state.investmentAdClaimYear)
    ? Math.max(0, Math.floor(state.investmentAdClaimYear as number))
    : 0;
  state.investmentAdClaims = state.investmentAdClaimYear === state.year
    ? Math.min(1, Math.max(0, Math.floor(state.investmentAdClaims ?? 0)))
    : 0;
  state.investmentAdCredit = Math.min(
    INVESTMENT_AD_CREDIT,
    Math.max(0, Math.floor(state.investmentAdCredit ?? 0)),
  );
  state.treasures ??= [];
  state.medicine ??= 0;
  state.lastAnnualIncome ??= 0;
  // 旧存档没有称号册：补成空数组，并丢掉形状非法的记录。
  state.achievements = Array.isArray(state.achievements)
    ? state.achievements.filter((item) => typeof item === 'string').slice(-240)
    : [];
  // 早期开发版把目标台账写进 achievements（`goal:<id>`）。这里迁移回专用字段，
  // 以免底栏「成就 N」被目标奖励撑大；迁移后同一个目标不会被再发一次奖。
  const legacyGoalClaims = state.achievements
    .filter((item) => item.startsWith('goal:'))
    .map((item) => item.slice('goal:'.length));
  if (legacyGoalClaims.length) {
    state.achievements = state.achievements.filter((item) => !item.startsWith('goal:'));
  }
  state.familyGoalClaims = Array.isArray(state.familyGoalClaims)
    ? state.familyGoalClaims.filter((item) => typeof item === 'string').slice(-60)
    : [];
  legacyGoalClaims.forEach((id) => {
    if (id && !state.familyGoalClaims!.includes(id)) state.familyGoalClaims!.push(id);
  });
  state.familyTitles = Array.isArray(state.familyTitles)
    ? state.familyTitles
      .filter((item): item is FamilyTitleRecord => Boolean(item)
        && typeof item === 'object'
        && typeof (item as FamilyTitleRecord).id === 'string'
        && typeof (item as FamilyTitleRecord).title === 'string')
      .map((item): FamilyTitleRecord => ({
        id: item.id,
        title: item.title.slice(0, 24),
        year: Number.isFinite(item.year) ? Math.max(1, Math.floor(item.year)) : state.year,
      }))
      .slice(-120)
    : [];
  const savedBirthWaits = state.coupleBirthWaitYears;
  state.coupleBirthWaitYears = savedBirthWaits && typeof savedBirthWaits === 'object' && !Array.isArray(savedBirthWaits)
    ? Object.fromEntries(Object.entries(savedBirthWaits)
      .filter(([, value]) => Number.isFinite(value))
      .map(([key, value]) => [key, Math.max(0, Math.min(6, Math.floor(value)))]))
    : {};
  state.lastAnnualExpense ??= 0;
  state.lastNetBalance ??= 0;
  state.updateGiftClaimed = state.updateGiftClaimed === true;
  state.updateGiftClaimedFor = typeof state.updateGiftClaimedFor === 'string'
    ? state.updateGiftClaimedFor.slice(0, 64)
    : undefined;
  // 旧存档没有定格明细：丢掉脏数据，结算页会退回按现状估算
  state.lastSettlement = state.lastSettlement && Number.isFinite(state.lastSettlement.net) ? state.lastSettlement : undefined;
  state.deficitYears ??= 0;
  state.ruinYears ??= 0;
  state.declineStage = Math.min(3, Math.max(0, Math.floor(state.declineStage ?? 0)));
  state.peakInfluence = Math.max(state.peakInfluence ?? 0, state.influence);
  // 只有失败结局才允许封档；脏值（含误写进来的成功结局）一律清空，避免存档被永久锁死。
  state.ending = FAILURE_ENDING_IDS.includes(state.ending as EndingId) ? state.ending as EndingId : null;
  // endingYear 只跟失败结局配套；结局清空后残留的年份同样丢弃。
  state.endingYear = state.ending && Number.isFinite(state.endingYear as number)
    ? Math.floor(state.endingYear as number)
    : null;
  // 成功结局：非法值一律丢弃，不写回脏数据；只在读档时补齐，不改动玩法判定。
  state.successEnding = SUCCESS_ENDING_IDS.includes(state.successEnding as EndingId)
    ? state.successEnding as EndingId
    : null;
  state.successEndingYear = Number.isFinite(state.successEndingYear as number)
    ? Math.floor(state.successEndingYear as number)
    : null;
  state.successEndingsSeen = Array.isArray(state.successEndingsSeen)
    ? Array.from(new Set(state.successEndingsSeen.filter((id): id is EndingId => SUCCESS_ENDING_IDS.includes(id as EndingId))))
    : [];
  state.reliefYears = Array.isArray(state.reliefYears)
    ? state.reliefYears.filter((value) => Number.isFinite(value))
    : [];
  state.usedEvents = Array.isArray(state.usedEvents)
    ? state.usedEvents.filter((value) => typeof value === 'string')
    : [];
  // 旧存档没有 pendingEventAges；只保留当前仍在队列里的事件计数，形状非法一律丢弃。
  if (state.pendingEventAges && typeof state.pendingEventAges === 'object') {
    const queuedNow = new Set([
      ...(state.pendingEvent ? [state.pendingEvent] : []),
      ...(Array.isArray(state.pendingEvents) ? state.pendingEvents : []),
    ]);
    const sanitized: Record<string, number> = {};
    Object.entries(state.pendingEventAges).forEach(([eventId, age]) => {
      if (!queuedNow.has(eventId)) return;
      if (!Number.isFinite(age)) return;
      const clamped = Math.max(0, Math.min(PENDING_EVENT_MAX_YEARS, Math.floor(age)));
      if (clamped > 0) sanitized[eventId] = clamped;
    });
    state.pendingEventAges = sanitized;
  } else {
    state.pendingEventAges = {};
  }
  state.familyConsequences = Array.isArray(state.familyConsequences)
    ? state.familyConsequences.filter((item): item is FamilyConsequence => Boolean(item)
      && typeof item === 'object'
      && typeof (item as FamilyConsequence).id === 'string'
      && typeof (item as FamilyConsequence).text === 'string'
      && Number.isFinite((item as FamilyConsequence).dueYear))
      .slice(-24)
    : [];
  const relationshipRecord = state.relationships
    && typeof state.relationships === 'object'
    && !Array.isArray(state.relationships)
    ? state.relationships
    : {};
  state.relationships = Object.fromEntries(
    Object.entries(relationshipRecord)
      .filter(([, value]) => Boolean(value) && typeof value === 'object')
      .map(([id, value]) => {
        const item = value as RelationshipState;
        return [id, {
          ...item,
          id: typeof item.id === 'string' && item.id ? item.id : id,
          actorType: item.actorType === 'npc' || item.actorType === 'institution' ? item.actorType : 'member',
          name: typeof item.name === 'string' && item.name ? item.name : '未名关系',
          role: typeof item.role === 'string' ? item.role : '族人',
          affinity: Math.max(0, Math.min(100, Math.floor(item.affinity ?? 50))),
          trust: Math.max(0, Math.min(100, Math.floor(item.trust ?? 50))),
          grievance: Math.max(0, Math.min(100, Math.floor(item.grievance ?? 0))),
          respect: Math.max(0, Math.min(100, Math.floor(item.respect ?? 50))),
          currentGoal: typeof item.currentGoal === 'string' ? item.currentGoal : '让这段关系继续下去',
          currentFear: typeof item.currentFear === 'string' ? item.currentFear : '被家族遗忘',
          status: item.status === 'away' || item.status === 'dead' || item.status === 'estranged' ? item.status : 'present',
          lastInteractionYear: Number.isFinite(item.lastInteractionYear)
            ? Math.max(1, Math.floor(item.lastInteractionYear as number))
            : state.year,
          memories: Array.isArray(item.memories)
            ? item.memories.filter((memoryId) => typeof memoryId === 'string').slice(-20)
            : [],
          milestoneIds: Array.isArray(item.milestoneIds)
            ? item.milestoneIds.filter((milestoneId) => typeof milestoneId === 'string').slice(-20)
            : [],
          lastThresholdYear: Number.isFinite(item.lastThresholdYear)
            ? Math.max(0, Math.floor(item.lastThresholdYear as number))
            : undefined,
        } satisfies RelationshipState];
      }),
  ) as Record<string, RelationshipState>;
  state.memoryLog = Array.isArray(state.memoryLog)
    ? state.memoryLog.filter((memory): memory is CharacterMemory => Boolean(memory)
      && typeof memory === 'object'
      && typeof (memory as CharacterMemory).id === 'string'
      && typeof (memory as CharacterMemory).text === 'string'
      && typeof (memory as CharacterMemory).sceneId === 'string')
      .map((memory): CharacterMemory => ({
        ...memory,
        year: Number.isFinite(memory.year) ? Math.max(1, Math.floor(memory.year)) : state.year,
        tone: memory.tone === 'warm' || memory.tone === 'turning' || memory.tone === 'tense' ? memory.tone : 'quiet',
        tags: Array.isArray(memory.tags) ? memory.tags.filter((tag) => typeof tag === 'string').slice(0, 8) : [],
      }))
      .slice(-80)
    : [];
  state.activePromises = Array.isArray(state.activePromises)
    ? state.activePromises.filter((promise): promise is PlayerPromise => Boolean(promise)
      && typeof promise === 'object'
      && typeof (promise as PlayerPromise).id === 'string'
      && typeof (promise as PlayerPromise).text === 'string')
      .map((promise): PlayerPromise => ({
        ...promise,
        actorId: typeof promise.actorId === 'string' ? promise.actorId : 'member:2',
        sceneId: typeof promise.sceneId === 'string' ? promise.sceneId : 'ancestral-hall',
        createdAt: Number.isFinite(promise.createdAt) ? promise.createdAt : Date.now(),
        status: promise.status === 'kept' || promise.status === 'broken' || promise.status === 'reframed' ? promise.status : 'active',
        consequenceKey: typeof promise.consequenceKey === 'string' ? promise.consequenceKey : 'family-vow',
      }))
      .slice(-12)
    : [];
  const sceneRecord = state.sceneStates
    && typeof state.sceneStates === 'object'
    && !Array.isArray(state.sceneStates)
    ? state.sceneStates
    : {};
  state.sceneStates = Object.fromEntries(
    Object.entries(sceneRecord)
      .filter(([, value]) => Boolean(value) && typeof value === 'object')
      .map(([sceneId, value]) => {
        const item = value as SceneState;
        return [sceneId, {
          ...item,
          sceneId: (typeof item.sceneId === 'string' ? item.sceneId : sceneId) as DedicatedSceneId,
          visitCount: Number.isFinite(item.visitCount) ? Math.max(0, Math.floor(item.visitCount)) : 0,
          lastVisitedAt: Number.isFinite(item.lastVisitedAt) ? item.lastVisitedAt : null,
          lastVisitedYear: Number.isFinite(item.lastVisitedYear) ? item.lastVisitedYear : null,
          activeEventId: typeof item.activeEventId === 'string' ? item.activeEventId : null,
          resolvedEventIds: Array.isArray(item.resolvedEventIds)
            ? item.resolvedEventIds.filter((eventId) => typeof eventId === 'string').slice(-30)
            : [],
          visibleFlags: Array.isArray(item.visibleFlags)
            ? item.visibleFlags.filter((flag) => typeof flag === 'string').slice(-30)
            : [],
          relationshipNpcIds: Array.isArray(item.relationshipNpcIds)
            ? item.relationshipNpcIds.filter((actorId) => typeof actorId === 'string').slice(-12)
            : [],
        } satisfies SceneState];
      }),
  ) as Partial<Record<DedicatedSceneId, SceneState>>;
  state.storyArcs = Array.isArray(state.storyArcs)
    ? state.storyArcs.filter((arc): arc is StoryArcState => Boolean(arc)
      && typeof arc === 'object'
      && typeof (arc as StoryArcState).arcId === 'string')
      .map((arc): StoryArcState => ({
        ...arc,
        stage: typeof arc.stage === 'string' ? arc.stage : 'started',
        status: arc.status === 'resolved' || arc.status === 'paused' ? arc.status : 'active',
        startedYear: Number.isFinite(arc.startedYear) ? Math.max(1, Math.floor(arc.startedYear)) : state.year,
        lastUpdatedYear: Number.isFinite(arc.lastUpdatedYear) ? Math.max(1, Math.floor(arc.lastUpdatedYear)) : state.year,
        involvedActorIds: Array.isArray(arc.involvedActorIds)
          ? arc.involvedActorIds.filter((actorId) => typeof actorId === 'string').slice(0, 12)
          : [],
        flags: Array.isArray(arc.flags) ? arc.flags.filter((flag) => typeof flag === 'string').slice(-20) : [],
      }))
      .slice(-16)
    : [];
  state.playerVow = typeof state.playerVow === 'string' && state.playerVow.trim()
    ? state.playerVow.trim().slice(0, 40)
    : null;
  if (state.returnHook && typeof state.returnHook === 'object') {
    const hook = state.returnHook;
    state.returnHook = typeof hook.id === 'string'
      && typeof hook.title === 'string'
      && typeof hook.body === 'string'
      && typeof hook.sceneId === 'string'
      ? {
        ...hook,
        createdAt: Number.isFinite(hook.createdAt) ? hook.createdAt : Date.now(),
        availableAt: Number.isFinite(hook.availableAt) ? hook.availableAt : Date.now(),
        // 旧存档没有 hookKind：一律认作旧族谱来信，保证老玩家的信不会被判成未知类型。
        hookKind: RETURN_HOOK_KINDS.includes(hook.hookKind as ReturnHookKind)
          ? (hook.hookKind as ReturnHookKind)
          : 'old-genealogy',
        echoKey: typeof hook.echoKey === 'string' ? hook.echoKey.slice(0, 48) : undefined,
        status: hook.status === 'claimed' || hook.status === 'expired-safe' ? hook.status : 'pending',
        safeMissed: Boolean(hook.safeMissed),
        missedDays: Number.isFinite(hook.missedDays) ? Math.max(0, Math.floor(hook.missedDays)) : 0,
      }
      : null;
  } else {
    state.returnHook = null;
  }
  state.lastEchoKey = typeof state.lastEchoKey === 'string' ? state.lastEchoKey.slice(0, 48) : '';
  const adClaims = state.adClaims ?? 0;
  state.adClaims = Number.isFinite(adClaims)
    ? Math.max(0, Math.min(DAILY_SUBSIDY_LIMIT, Math.floor(adClaims)))
    : 0;
  state.adClaimYear = Number.isFinite(state.adClaimYear) ? Math.floor(state.adClaimYear as number) : 0;
  state.expeditionYear ??= null;
  state.travelActions = Number.isFinite(state.travelActions)
    ? Math.max(0, Math.min(3, Math.floor(state.travelActions)))
    : initialState.travelActions;
  state.travelActionYear = Number.isFinite(state.travelActionYear)
    ? Math.max(1, Math.floor(state.travelActionYear))
    : state.year;
  const travelActionAdClaimsValue = state.travelActionAdClaims ?? 0;
  state.travelActionAdClaims = Number.isFinite(travelActionAdClaimsValue)
    ? Math.max(0, Math.min(TRAVEL_ACTION_AD_LIMIT, Math.floor(travelActionAdClaimsValue)))
    : 0;
  state.travelActionAdClaimYear = Number.isFinite(state.travelActionAdClaimYear)
    ? Math.floor(state.travelActionAdClaimYear as number)
    : 0;
  state.globalActionPower = Number.isFinite(state.globalActionPower)
    ? Math.max(0, Math.min(GLOBAL_ACTION_CAP, Math.floor(state.globalActionPower)))
    : 0;
  const globalActionAdClaimsValue = state.globalActionAdClaims ?? 0;
  state.globalActionAdClaims = Number.isFinite(globalActionAdClaimsValue)
    ? Math.max(0, Math.floor(globalActionAdClaimsValue))
    : 0;
  state.globalActionAdClaimYear = Number.isFinite(state.globalActionAdClaimYear)
    ? Math.floor(state.globalActionAdClaimYear as number)
    : 0;
  state.mapEncounters = Array.isArray(state.mapEncounters)
    ? state.mapEncounters.filter((marker) => Boolean(marker) && typeof marker.id === 'string'
      && typeof marker.eventId === 'string' && typeof marker.region === 'string'
      && Number.isFinite(marker.nx) && Number.isFinite(marker.ny)
      && Number.isFinite(marker.expiresYear)
      && marker.expiresYear >= state.year)
    : [];
  state.pendingMapEncounterId = typeof state.pendingMapEncounterId === 'string'
    ? state.pendingMapEncounterId
    : null;
  // 旧存档可能停在「遭遇已过期、待处理标记还在」的状态。若不在这里解开，
  // 玩家会看到年度推进被一个地图上根本不存在的遭遇永久拦住。
  if (state.pendingMapEncounterId
    && !state.mapEncounters.some((marker) => marker.id === state.pendingMapEncounterId)) {
    state.pendingMapEncounterId = null;
  }
  state.mapEncounterHistory = Array.isArray(state.mapEncounterHistory)
    ? state.mapEncounterHistory.filter((eventId) => typeof eventId === 'string')
    : [];
  const sourceCricket = state.cricket && typeof state.cricket === 'object'
    ? state.cricket as Partial<CricketState>
    : undefined;
  const rawCrickets = Array.isArray(sourceCricket?.owned) ? sourceCricket.owned : [];
  state.cricket = {
    owned: rawCrickets
      .filter((item): item is CricketRecord => Boolean(item)
        && typeof item === 'object'
        && typeof (item as CricketRecord).id === 'string'
        && typeof (item as CricketRecord).name === 'string')
      .slice(-4)
      .map((item) => ({
        id: item.id.slice(0, 40),
        name: item.name.slice(0, 12),
        origin: typeof item.origin === 'string' ? item.origin.slice(0, 20) : '京城虫市',
        quality: Number.isFinite(item.quality) ? Math.max(1, Math.min(100, Math.floor(item.quality))) : 50,
        temperament: Number.isFinite(item.temperament)
          ? Math.max(1, Math.min(100, Math.floor(item.temperament)))
          : 50,
        purchasePrice: Number.isFinite(item.purchasePrice)
          ? Math.max(1, Math.min(999, Math.floor(item.purchasePrice)))
          : 20,
        age: Number.isFinite(item.age) ? Math.max(0, Math.min(8, Math.floor(item.age))) : 0,
        wins: Number.isFinite(item.wins) ? Math.max(0, Math.min(99, Math.floor(item.wins))) : 0,
        losses: Number.isFinite(item.losses) ? Math.max(0, Math.min(99, Math.floor(item.losses))) : 0,
      })),
    nextId: Number.isFinite(sourceCricket?.nextId)
      ? Math.max(1, Math.floor(sourceCricket?.nextId as number))
      : 1,
    marketYear: Number.isFinite(sourceCricket?.marketYear)
      ? Math.max(0, Math.floor(sourceCricket?.marketYear as number))
      : 0,
    matchesThisYear: Number.isFinite(sourceCricket?.matchesThisYear)
      ? Math.max(0, Math.min(2, Math.floor(sourceCricket?.matchesThisYear as number)))
      : 0,
    lastReport: typeof sourceCricket?.lastReport === 'string' && sourceCricket.lastReport.trim()
      ? sourceCricket.lastReport.slice(0, 120)
      : '尚未置办蛐蛐，京城虫市只在入品官员的往来中开放。',
  };
  state.mapDispatchMemberId = Number.isFinite(state.mapDispatchMemberId as number)
    ? (state.mapDispatchMemberId as number)
    : null;
  state.mapDispatchYear = Number.isFinite(state.mapDispatchYear as number)
    ? (state.mapDispatchYear as number)
    : null;
  state.swordTrialYear ??= null;
  state.activityCooldowns ??= {};
  state.divisionSlots = Math.max(state.divisionSlots ?? 4, divisionSlotLimit(state.influence));
  state.achievements ??= [];
  state.tutorialMilestones ??= [];
  state.tutorialStep = Number.isFinite(state.tutorialStep as number)
    ? Math.max(0, Math.min(7, Math.floor(state.tutorialStep as number)))
    : 0;
  state.tutorialSkipped = state.tutorialSkipped === true;
  state.tutorialCompleted = state.tutorialCompleted === true;
  // 旧存档若已经走过第一年，不在加载时突然打断经营；第一年存档仍可从引导继续。
  if (!tutorialTracked && state.introComplete && state.year > 1) {
    state.tutorialStep = 7;
    state.tutorialCompleted = true;
  }
  if (state.tutorialSkipped || state.tutorialCompleted) state.tutorialStep = 7;
  state.lastSavedAt ??= Date.now();
  state.currentHeadId ??= state.members.find((member) => member.role === '家主')?.id ?? null;
  state.designatedHeirId ??= null;
  // 旧存档的选秀位号是「五品」式品级，换成新的后宫位号再入档
  const legacyPalaceRanks: Record<string, string> = { 五品: '妃', 六品: '嫔', 七品: '贵人', 九品: '常在' };
  state.members = state.members.map((member) => ({
    ...member,
    name: typeof member.name === 'string' && member.name.trim()
      ? member.name.trim().slice(0, 6)
      : `${state.surname}家${member.role}`,
    gender: member.gender ?? (member.role === '正室' || member.role === '长女' ? '女' : '男'),
    generation: member.generation ?? 1,
    insight: member.insight ?? 0,
    morality: member.morality ?? 50,
    spouseId: member.spouseId ?? null,
    childrenIds: member.childrenIds ?? [],
    parentsIds: member.parentsIds ?? [],
    householdRole: member.householdRole ?? (member.role === '正室' ? '正室' : undefined),
    division: member.division ?? '闲置',
    examUsed: member.examUsed ?? false,
    examType: member.examType ?? null,
    examPreparation: member.examPreparation ?? 0,
    examPreparationType: member.examPreparationType ?? null,
    examPreparationYear: member.examPreparationYear ?? null,
    officialRank: member.officialRank ?? null,
    officialInfluence: member.officialInfluence ?? 0,
    courtDepartment: COURT_DEPARTMENT_IDS.includes(member.courtDepartment as CourtDepartmentId)
      ? member.courtDepartment as CourtDepartmentId
      : null,
    courtPost: Object.values({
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
    }).includes(member.courtPost as CourtPostId)
      ? member.courtPost as CourtPostId
      : null,
    courtCareer: ['文官', '财赋', '军务', '刑名', '礼学', '工程'].includes(member.courtCareer ?? '')
      ? member.courtCareer as CourtCareer
      : null,
    courtMerit: Number.isFinite(member.courtMerit as number) ? Math.max(0, Math.min(100, Math.floor(member.courtMerit as number))) : 0,
    courtTenure: Number.isFinite(member.courtTenure as number) ? Math.max(0, Math.floor(member.courtTenure as number)) : 0,
    courtFactionTie: COURT_FACTION_IDS.includes(member.courtFactionTie as CourtFactionId)
      ? member.courtFactionTie as CourtFactionId
      : null,
    courtLoyalty: Number.isFinite(member.courtLoyalty as number) ? Math.max(-100, Math.min(100, Math.floor(member.courtLoyalty as number))) : 50,
    courtObligations: Array.isArray(member.courtObligations)
      ? member.courtObligations.filter((obligation): obligation is CourtObligation => Boolean(obligation)
        && typeof obligation === 'object'
        && typeof (obligation as CourtObligation).targetId === 'string'
        && ['favor', 'debt', 'secret', 'promise'].includes((obligation as CourtObligation).type))
        .map((obligation) => ({
          targetId: obligation.targetId,
          type: obligation.type,
          value: Math.max(-100, Math.min(100, Math.floor(obligation.value ?? 0))),
          dueYear: Number.isFinite(obligation.dueYear as number) ? Math.floor(obligation.dueYear as number) : null,
        }))
        .slice(-24)
      : [],
    courtRedLine: typeof member.courtRedLine === 'string' ? member.courtRedLine : null,
    courtWillingness: Number.isFinite(member.courtWillingness as number)
      ? Math.max(0, Math.min(100, Math.floor(member.courtWillingness as number)))
      : Math.max(0, Math.min(100, Math.floor((member.morality + member.insight) / 2))),
    retired: member.retired ?? false,
    inPalace: member.inPalace ?? false,
    palaceRank: legacyPalaceRanks[member.palaceRank ?? ''] ?? member.palaceRank ?? null,
    maxAge: member.maxAge ?? Math.max(62, Math.min(NATURAL_LIFE_CAP, 62 + Math.floor((member.vitality ?? 60) * 0.16))),
    deathYear: member.deathYear ?? null,
    exclusivePortraitSlot: isRedRomancePortraitSlot(member.exclusivePortraitSlot)
      ? member.exclusivePortraitSlot
      : undefined,
    romanceEventId: typeof member.romanceEventId === 'string' && member.romanceEventId.trim()
      ? member.romanceEventId
      : undefined,
    grabWeekDone: member.grabWeekDone ?? false,
    grabWeekItem: member.grabWeekItem,
    examBlessing: member.examBlessing,
    sickUntilYear: member.sickUntilYear ?? null,
    sickSeverity: member.sickSeverity ?? 0,
    marriageBlockedUntilYear: Number.isFinite(member.marriageBlockedUntilYear as number)
      ? Math.floor(member.marriageBlockedUntilYear as number)
      : null,
    marriageBlockReason: typeof member.marriageBlockReason === 'string' && member.marriageBlockReason.trim()
      ? member.marriageBlockReason.trim().slice(0, 40)
      : null,
    anomaly: member.anomaly ?? null,
    origin: member.origin ?? '本族',
    departed: Boolean(member.departed),
    departYear: member.departYear ?? null,
    departReason: member.departReason ?? (member.departed ? '谋生' : undefined),
    unnamed: Boolean(member.unnamed),
    lastBirthYear: Number.isFinite(member.lastBirthYear as number) ? (member.lastBirthYear as number) : null,
    birthCount: Number.isFinite(member.birthCount as number) ? Math.max(0, Math.floor(member.birthCount as number)) : 0,
  }));
  // 旧存档可能已经存在爷孙同名：加载时保留族谱顺序中的第一人，其余自动加序号。
  const seenMemberNames = new Set<string>();
  state.members.forEach((member) => {
    const uniqueName = uniqueNameWithSuffix(member.name, seenMemberNames);
    if (member.name !== uniqueName) member.name = uniqueName;
    seenMemberNames.add(uniqueName);
  });
  // 旧版只有商队之女一条纳妾剧情，已有的唯一外姓妾室补回这条固定绑定。
  // 如果存档里出现多名无法追溯来源的妾室，则不擅自把同一张专属图分给她们。
  const legacyConcubines = state.members.filter((member) =>
    member.householdRole === '妾室'
    && member.origin === '外姓'
    && !member.exclusivePortraitSlot
    && !member.romanceEventId,
  );
  if (legacyConcubines.length === 1) {
    legacyConcubines[0].exclusivePortraitSlot = 'portrait-concubine-merchant';
    legacyConcubines[0].romanceEventId = 'market-merchant-daughter';
  }
  // 旧存档里可能有两个「三子」：按同代同性别的出生顺序重排排行称呼
  const birthRoleSet = new Set<string>([...BIRTH_ROLE_TITLES.男, ...BIRTH_ROLE_TITLES.女]);
  const roleCounters = new Map<string, number>();
  [...state.members]
    .filter((member) => birthRoleSet.has(member.role))
    .sort((a, b) => a.id - b.id)
    .forEach((member) => {
      const key = `${member.generation}-${member.gender}`;
      const index = roleCounters.get(key) ?? 0;
      const titles = BIRTH_ROLE_TITLES[member.gender];
      member.role = titles[Math.min(index, titles.length - 1)];
      roleCounters.set(key, index + 1);
    });
  if (state.currentHeadId !== null && !state.members.some((member) => member.id === state.currentHeadId)) {
    state.currentHeadId = state.members.find((member) => member.alive && !member.departed && member.role === '家主')?.id ?? null;
  }
  if (state.designatedHeirId !== null && !state.members.some((member) => member.id === state.designatedHeirId && member.alive && !member.departed)) {
    state.designatedHeirId = null;
  }
  // 旧存档里配偶过世后 spouseId 仍挂着的，读档时一次性清干净，让鳏寡者能续弦。
  pruneStaleSpouseLinks(state);
  const memberIds = new Set(state.members.map((member) => member.id));
  state.members.forEach((member) => {
    member.childrenIds = member.childrenIds.filter((childId) => memberIds.has(childId) && childId !== member.id);
    member.parentsIds = (member.parentsIds ?? []).filter((parentId) => memberIds.has(parentId) && parentId !== member.id);
    if (member.spouseId === member.id || (member.spouseId !== null && !memberIds.has(member.spouseId))) {
      member.spouseId = null;
    }
    member.upbringing = Math.max(0, Math.min(100, Math.round(member.upbringing ?? 0)));
    if (!member.alive) {
      member.division = '闲置';
      member.inPalace = false;
      member.sickUntilYear = null;
      member.marriageBlockedUntilYear = null;
      member.marriageBlockReason = null;
    }
    if (member.departed) member.division = '闲置';
  });
  state.members.forEach((member) => {
    if (member.spouseId !== null) {
      const spouse = state.members.find((candidate) => candidate.id === member.spouseId);
      const isConcubineLink = member.householdRole === '妾室' && spouse?.id === state.currentHeadId;
      if (!spouse || (!isConcubineLink && spouse.spouseId !== member.id)) member.spouseId = null;
    }
  });
  // 旧版「一次落榜即终身禁考」留下的标记：考过科举却没有任何官位，
  // 说明当年只是落榜。迁回可重考状态，避免老存档整条科举线永久锁死。
  state.members.forEach((member) => {
    if (member.examUsed && !member.officialRank && member.examType) {
      member.examUsed = false;
      member.examFailures = Math.max(1, member.examFailures ?? 0);
    }
  });
  repairParentChildAges(state);
  state.court = normalizeCourtState(state.court, state.year);
  if (!state.court.unlocked && state.members.some((member) => member.alive && Boolean(member.officialRank))) {
    state.court.unlocked = true;
  }
  state.household = normalizeHouseholdState(state.household, state.year);
  const hasFormalMarriage = state.members.some((member) =>
    member.alive
    && (member.householdRole === '正室' || member.role === '正室')
    && member.spouseId !== null,
  );
  if (!state.household.unlocked && (hasFormalMarriage
    || (livingMembers(state).length >= 2 && (state.houseRule || (state.industries.farm?.level ?? 0) > 0)))) {
    state.household.unlocked = true;
  }
  // 旧存档兜底：家主若已离世、离族或入宫，载入时立刻交接给在府族人，
  // 避免留下「还有活人却没有家主」的空位，让整局无法继续经营。
  const loadedHead = getMember(state, state.currentHeadId);
  if (!loadedHead || !loadedHead.alive || loadedHead.departed || loadedHead.inPalace) {
    const successor = successionCandidates(state)[0];
    if (successor) {
      if (loadedHead && loadedHead.alive && !loadedHead.departed && loadedHead.id !== successor.id) {
        loadedHead.role = loadedHead.gender === '女' ? '太夫人' : '老太爷';
      }
      successor.role = '家主';
      state.currentHeadId = successor.id;
      state.designatedHeirId = successor.id;
      state.eventHistory.unshift(`第${state.year}年，${successor.name}接掌家业，${state.surname}氏门楣得以延续。`);
    } else {
      state.currentHeadId = null;
    }
  }
  // 全族皆已入宫：没有在府族人能承嗣，直接落入门楣失继结局，而不是卡在空家主位。
  if (!state.ending && livingMembers(state).length > 0
    && livingMembers(state).every((member) => member.inPalace)) {
    state.ending = 'heirless';
    state.endingYear = state.year;
  }
  state.nextMemberId = Math.max(state.nextMemberId ?? 1, ...state.members.map((member) => member.id + 1));
  if (!Number.isFinite(state.fateSalt) || (state.fateSalt as number) < 0) {
    state.fateSalt = Math.floor(Math.random() * 100000);
  }
  // 图鉴解锁：只保留合法 CG 键（CE1–CE12），去重；旧存档没有这个字段时补空表。
  state.cgUnlocked = Array.isArray(state.cgUnlocked)
    ? Array.from(new Set(state.cgUnlocked.filter(
      (key): key is string => typeof key === 'string' && /^CE([1-9]|1[0-2])$/.test(key),
    )))
    : [];
  const cgYears: Record<string, number> = {};
  if (state.cgYears && typeof state.cgYears === 'object') {
    Object.entries(state.cgYears).forEach(([key, value]) => {
      if (/^CE([1-9]|1[0-2])$/.test(key) && Number.isFinite(Number(value))) {
        cgYears[key] = Number(value);
      }
    });
  }
  state.cgYears = cgYears;
  return state;
}
