/**
 * 产业与投资拓展（第 21 卷）——纯逻辑层。
 *
 * 约束：
 * 1. 本文件不 import 任何运行时代码，只用 `import type`，避免与 data.ts 形成循环依赖；
 * 2. 所有随机一律走 `industryRoll()`（31 进制 hash），读档 / 离线 / 页面三处同源；
 * 3. 需要改人物属性、家学点数的部分只返回「待应用」列表，由 data.ts 统一施加；
 * 4. 新增存档字段全部 optional，缺省按默认值处理，存档主键与版本不变。
 */
import type { FamilyState, IndustryExtraState, IndustryKey, StyleKey } from './data';

// ===== 0. 基础类型与常量 =====

/** 杂业（P1.5 新增 8 项）的 key 集合，顺序即产业页「杂业」页签的展示顺序。 */
export const NEW_INDUSTRY_KEYS: IndustryKey[] = [
  'teahill', 'kiln', 'quarry', 'bookshop', 'ferry', 'pawnshop', 'troupe', 'stable',
];

/** 祖产（原有 7 项）。 */
export const LEGACY_INDUSTRY_KEYS: IndustryKey[] = [
  'farm', 'shop', 'granary', 'school', 'martialHall', 'clinic', 'tavern',
];

export function isNewIndustry(key: IndustryKey): boolean {
  return (NEW_INDUSTRY_KEYS as string[]).includes(key);
}

/** 家风格：俭省 / 常例 / 体面，第 8 年解锁，每年可切换一次。 */
export type EconomyStyle = '俭省' | '常例' | '体面';
export const ECONOMY_STYLES: EconomyStyle[] = ['俭省', '常例', '体面'];
export const ECONOMY_STYLE_UPKEEP: Record<EconomyStyle, number> = { 俭省: 0.85, 常例: 1, 体面: 1.15 };
export const ECONOMY_STYLE_LEVY: Record<EconomyStyle, number> = { 俭省: 0.8, 常例: 1, 体面: 1.15 };
export const ECONOMY_STYLE_INFLUENCE: Record<EconomyStyle, number> = { 俭省: 0.8, 常例: 1, 体面: 1.1 };

export function economyStyleOf(state: FamilyState): EconomyStyle {
  const style = (state as { economyStyle?: EconomyStyle }).economyStyle;
  return style === '俭省' || style === '体面' ? style : '常例';
}

/** 家风格解锁年份：第 8 年起可切换。 */
export const ECONOMY_STYLE_UNLOCK_YEAR = 8;

// ===== 1. 确定性随机 =====

/**
 * 31 进制 hash（与 investmentRoll 同实现），返回 [0,1)。
 * 绝不使用 Math.random()：读档、切页、退出重进都必须得到同一个结果。
 */
export function industryRoll(text: string): number {
  // FNV-1a 32 位 + 尾部 avalanche。
  //
  // 旧写法 `(hash * 31 + c) % 1000003` 再取 `% 10000`，低位完全由末位字符主导：
  // 把年份拼在键末尾时（`market:grain:12`），相邻年份只差最后一位，抽到的数几乎相同
  // ——曾导致市面行情连续十年不变、8% 霉变变成「十年不霉、连着几年霉」。
  // 换成 FNV-1a 并补两步 avalanche 后，任意位置改动都会打散全部 32 位。
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 2246822507);
  hash ^= hash >>> 13;
  hash = Math.imul(hash, 3266489909);
  hash ^= hash >>> 16;
  return (hash >>> 0) / 4294967296;
}

// ===== 2. 市面行情 =====

/**
 * 行情档位：均值严格 = 1.00（不制造通胀），但上下极值收窄到 ±10%。
 *
 * 早先一档 0.85 的坏行情配上「霉变 / 事故 / 赝品」三层随机，会让经营良好的家族
 * 连吃两年坏行情后直接断粮（长局抽样里正是这样被拖破产的）。行情应当提供手感，
 * 不该是灭顶之灾，因此把分布做成中间重、两头轻。
 */
export const MARKET_TIERS = [0.9, 0.95, 1, 1, 1, 1.05, 1.1];

export interface MarketPrices {
  grain: number;
  tea: number;
  stone: number;
  show: number;
}

/** 四条年度行情，纯函数：任何年份可随时重算，线上 / 离线 / 读档三处一致。 */
export function marketPrices(year: number): MarketPrices {
  const pick = (kind: string) => MARKET_TIERS[Math.floor(industryRoll(`market:${kind}:${year}`) * 7) % 7];
  return {
    grain: pick('grain'),
    tea: pick('tea'),
    stone: pick('stone'),
    show: pick('show'),
  };
}

/** 明年行情（产业页顶部「明年」列，与研究结论完全同源）。 */
export function marketPeek(year: number): MarketPrices {
  return marketPrices(year + 1);
}

/** 各产业受行情影响的权重；未列出的产业不受行情影响（已有自己的随机，不叠第二层）。 */
const MARKET_WEIGHTS: Partial<Record<IndustryKey, Partial<Record<keyof MarketPrices, number>>>> = {
  farm: { grain: 1 },
  granary: { grain: 0.5 },
  shop: { grain: 0.5, show: 0.5 },
  teahill: { tea: 1 },
  quarry: { stone: 1 },
  troupe: { show: 1 },
};

export function marketFactor(key: IndustryKey, prices: MarketPrices): number {
  const weights = MARKET_WEIGHTS[key];
  if (!weights) return 1;
  let factor = 1;
  (Object.keys(weights) as Array<keyof MarketPrices>).forEach((kind) => {
    const weight = weights[kind] ?? 0;
    if (weight <= 0) return;
    factor += (prices[kind] - 1) * weight;
  });
  return Math.round(factor * 1000) / 1000;
}

/**
 * 这门生意是否「真的挂了行情」。
 *
 * 注意不能用 `marketFactor(key, prices) === 1` 判断：行情恰好落在 1.00 档时，
 * 受影响产业的系数也是 1，会把「茶山吃茶价」误显示成「不受行情影响」（实测第 69 年
 * 茶山与戏班页）。所以判定只看权重表。
 */
export function marketHooksOf(key: IndustryKey): Array<keyof MarketPrices> {
  const weights = MARKET_WEIGHTS[key];
  if (!weights) return [];
  return (Object.keys(weights) as Array<keyof MarketPrices>).filter((kind) => (weights[kind] ?? 0) > 0);
}

export const MARKET_LABEL: Record<keyof MarketPrices, string> = {
  grain: '粮',
  tea: '茶',
  stone: '石',
  show: '戏',
};

/**
 * @param compact 产业册顶部那条只有 300px 宽，用紧凑写法（去掉分隔点和空格）才能和其它元素排在一行。
 */
export function marketLine(prices: MarketPrices, previous?: MarketPrices, compact = false): string {
  return (Object.keys(MARKET_LABEL) as Array<keyof MarketPrices>).map((kind) => {
    const now = prices[kind];
    const arrow = previous
      ? now > previous[kind] + 0.001 ? '↑' : now < previous[kind] - 0.001 ? '↓' : '—'
      : now > 1.001 ? '↑' : now < 0.999 ? '↓' : '—';
    return `${MARKET_LABEL[kind]}${compact ? '' : ' '}${now.toFixed(2)}${arrow}`;
  }).join(compact ? '  ' : ' · ');
}

// ===== 3. 产业改造（祖产 7 项二选一） =====

export interface IndustryBuildDef {
  id: string;
  name: string;
  /** 改造价 = 该产业升级底价 × 5。 */
  cost: number;
  /** 年入增减（比例），0 表示不产银。 */
  incomeBonus: number;
  /** 额外年维护。 */
  maintenance: number;
  /** 每年固定产出。 */
  yield?: { kind: 'medicine' | 'influence' | '诗礼' | '武勋'; amount: number };
  /** 每年固定家学点数。 */
  style?: { key: StyleKey; amount: number };
  /** 每年固定给全族文才 +1。 */
  cultureAll?: number;
  /** 投资成功率加成。 */
  investRate?: number;
  /** 分号上限加成。 */
  branchBonus?: number;
  /** 每年坏账概率与损失比例。 */
  badDebt?: { chance: number };
  /** 每年事故概率（护镖）。 */
  escortRisk?: number;
  /** 产业事故降级减免。 */
  damageShield?: boolean;
  /** 疾病/比武判定加成。 */
  judgeBonus?: number;
  desc: string;
}

export const INDUSTRY_BUILDS: Partial<Record<IndustryKey, IndustryBuildDef[]>> = {
  farm: [
    { id: 'manor', name: '庄园', cost: 300, incomeBonus: 0.25, maintenance: 3,
      desc: '雇长工精耕，年入 +25%，维护 +3。' },
    { id: 'mulberry', name: '桑田', cost: 300, incomeBonus: -0.1, maintenance: 0, yield: { kind: 'medicine', amount: 2 }, damageShield: true,
      desc: '改种桑麻，年入 −10%，每年 +2 药材；产业事故少降 1 级。' },
  ],
  shop: [
    { id: 'brand', name: '字号', cost: 400, incomeBonus: 0.2, maintenance: 0, investRate: 0.03,
      desc: '立起字号，年入 +20%，投资成功率 +3%。' },
    { id: 'warehouse', name: '货栈', cost: 400, incomeBonus: 0.1, maintenance: 0,
      desc: '改作货栈，年入 +10%，远行带货更顺（传家宝周期 −1 年）。' },
  ],
  granary: [
    { id: 'evernormal', name: '常平仓', cost: 550, incomeBonus: 0.1, maintenance: 0, damageShield: true,
      desc: '丰粜歉籴，年入 +10%；产业事故少降 1 级。' },
    { id: 'lending', name: '放贷仓', cost: 550, incomeBonus: 0.2, maintenance: 0, badDebt: { chance: 0.08 },
      desc: '青黄不接时放贷，年入 +20%；每年 8% 坏账，损失该产业当年一半收入、势力 −5。' },
  ],
  school: [
    { id: 'lecture', name: '讲会', cost: 400, incomeBonus: 0, maintenance: 0, style: { key: '诗礼', amount: 2 },
      desc: '每月开讲，诗礼 +2/年。' },
    { id: 'primary', name: '蒙学', cost: 400, incomeBonus: 0, maintenance: 0, cultureAll: 1,
      desc: '收族中幼童开蒙，全体在世族人文才 +1/年。' },
  ],
  martialHall: [
    { id: 'escort', name: '镖局', cost: 600, incomeBonus: 0.3, maintenance: 2, escortRisk: 0.05,
      desc: '接镖走货：年入 +30%、维护 +2。年有 5% 失手，损当年一半收入。' },
    { id: 'drill', name: '演武堂', cost: 600, incomeBonus: 0, maintenance: 0, style: { key: '武勋', amount: 2 },
      desc: '常设演武，武勋 +2/年。' },
  ],
  clinic: [
    { id: 'pharmacy', name: '药行', cost: 400, incomeBonus: 0.2, maintenance: 0, yield: { kind: 'medicine', amount: 2 },
      desc: '兼营药材，年入 +20%，每年 +2 药材。' },
    { id: 'charity', name: '义诊棚', cost: 400, incomeBonus: 0, maintenance: 0, yield: { kind: 'influence', amount: 6 }, judgeBonus: 1,
      desc: '设棚义诊，每年势力 +6；疾病判定更稳。' },
  ],
  tavern: [
    { id: 'restaurant', name: '酒楼', cost: 800, incomeBonus: 0.25, maintenance: 2,
      desc: '扩为酒楼，年入 +25%，维护 +2。' },
    { id: 'boatgang', name: '船帮', cost: 800, incomeBonus: 0, maintenance: 0, investRate: 0.02, branchBonus: 1,
      desc: '结交船帮，投资成功率 +2%，酒肆分号上限 +1（最多 4 家）。' },
  ],
};

export function buildDefOf(key: IndustryKey, branchId?: string): IndustryBuildDef | undefined {
  if (!branchId) return undefined;
  return (INDUSTRY_BUILDS[key] ?? []).find((build) => build.id === branchId);
}

export function currentBuildOf(state: FamilyState, key: IndustryKey): IndustryBuildDef | undefined {
  const record = state.industryBuilds?.[key];
  return buildDefOf(key, record?.branch);
}

/** 改造总维护（庄园 +3 / 镖局 +2 / 酒楼 +2）。 */
export function buildMaintenanceOf(state: FamilyState): number {
  return (Object.keys(INDUSTRY_BUILDS) as IndustryKey[])
    .reduce((sum, key) => sum + (currentBuildOf(state, key)?.maintenance ?? 0), 0);
}

// ===== 4. 分号连锁 =====

export const BRANCH_RATES = [0.3, 0.2, 0.12, 0.08];
export const BRANCH_MAINTENANCE = 3;

/**
 * 分号上限：商贾等级决定基础上限（0 级一家都不能开），船帮改造 +1。
 * 商贾是家学四道之一，只有真的把商贾点起来，分号才开得动。
 */
export function branchCapOf(state: FamilyState, key: IndustryKey): number {
  const commerce = state.household?.stylePoints ? Math.floor((state.household.stylePoints.商贾 ?? 0) / 60) : 0;
  const bonus = currentBuildOf(state, key)?.branchBonus ?? 0;
  if (commerce <= 0) return 0;
  return Math.max(0, Math.min(3 + bonus, commerce));
}

export function branchCountOf(state: FamilyState, key: IndustryKey): number {
  return Math.max(0, Math.floor(state.industryBranches?.[key]?.count ?? 0));
}

export function branchIncomeOf(state: FamilyState, defs: Record<string, { annualIncome: number }>): number {
  let total = 0;
  (Object.keys(state.industryBranches ?? {}) as IndustryKey[]).forEach((key) => {
    const count = branchCountOf(state, key);
    // 分号按母店当前年入折算（不吃行情、不吃倍率链），母店越壮分号越赚。
    const base = (state.industries[key]?.level ?? 0) * (defs[key]?.annualIncome ?? 0);
    if (base <= 0) return;
    for (let index = 0; index < count; index += 1) {
      total += Math.floor(base * (BRANCH_RATES[index] ?? 0));
    }
  });
  return total;
}

export function branchMaintenanceOf(state: FamilyState): number {
  return (Object.keys(state.industryBranches ?? {}) as IndustryKey[])
    .reduce((sum, key) => sum + branchCountOf(state, key) * BRANCH_MAINTENANCE, 0);
}

// ===== 5. 大户摊派与支出 =====

/**
 * 大户摊派：按「年初存银」四档边际累进计征，年节赏赐、亲友告贷、修桥捐输、官府劝捐。
 * 3 千以下完全免征，保证前期攒钱不被卡；
 * 越过 3 千后档位逐级加重，使后期银钱有自然出口，而不是无限堆在账上。
 */
export function estateLevy(silverAtStart: number, style: EconomyStyle): number {
  // 三段边际（5% + 10% + 10%），2 万以上边际 25%，与 21 号策划案 §14.3 完全一致：
  // base(20000) = 0.05×17000 + 0.10×10000 = 1850，第三档从 2 万才真正开始吃。
  const base = Math.max(0, silverAtStart - 3000) * 0.05
    + Math.max(0, silverAtStart - 10000) * 0.1
    + Math.max(0, silverAtStart - 20000) * 0.1;
  return Math.floor(base * ECONOMY_STYLE_LEVY[style]);
}

/**
 * 产业规模摊派：家业铺得越大，乡里修桥、官府劝捐、族中排场越绕不开。
 * 总等级 20 以内免征（中期升级节奏不受打断），超出部分每年每级 3 银，与存银多寡无关，
 * 让「满级产业 = 稳定高收入」不再是无成本的最优解。
 */
export function estateScaleLevy(state: FamilyState): number {
  const levels = [...LEGACY_INDUSTRY_KEYS, ...NEW_INDUSTRY_KEYS]
    .reduce((sum, key) => sum + (state.industries[key]?.level ?? 0), 0);
  return Math.floor(Math.max(0, levels - 20) * 3 * ECONOMY_STYLE_LEVY[economyStyleOf(state)]);
}

/** 良田口粮自给：每级总用度 −3%，上限 −15%。 */
export function farmUpkeepRelief(level: number): number {
  return Math.min(0.15, Math.max(0, level) * 0.03);
}

/** 义仓族内互助：每级大族管理成本 −8%，上限 −40%。 */
export function granaryCostRelief(level: number): number {
  return Math.min(0.4, Math.max(0, level) * 0.08);
}

// ===== 6. 杂业经营状态 =====

export function extraOf(state: FamilyState, key: IndustryKey): IndustryExtraState {
  if (!state.industryExtras) state.industryExtras = {};
  if (!state.industryExtras[key]) state.industryExtras[key] = {};
  return state.industryExtras[key] as IndustryExtraState;
}

export const POLICY_OPTIONS: Partial<Record<IndustryKey, string[]>> = {
  teahill: ['明前', '雨前', '粗茶'],
  kiln: ['发卖', '供奉', '藏器'],
  quarry: ['稳守', '雇工', '勘脉'],
  pawnshop: ['收当', '压价', '拒当'],
  bookshop: ['经史', '时文', '话本'],
  ferry: ['客渡', '货运', '义渡'],
};

export const DEFAULT_POLICY: Partial<Record<IndustryKey, string>> = {
  teahill: '雨前',
  kiln: '发卖',
  quarry: '稳守',
  pawnshop: '收当',
  bookshop: '经史',
  ferry: '客渡',
};

export function policyOf(state: FamilyState, key: IndustryKey): string {
  const policy = extraOf(state, key).policy;
  return policy && (POLICY_OPTIONS[key] ?? []).includes(policy) ? policy : (DEFAULT_POLICY[key] ?? '');
}

/** 外演当年票房倍率表（策划案 §4.5.6）：角儿不在班里，票房自然打折。 */
export const TOUR_BOX_OFFICE: Record<string, number> = { court: 0.6, hall: 0.7, caravan: 0.4 };

/**
 * 本年票房要乘的外演倍率。
 *
 * `advanceYear()` 先自增年份再结算，所以「第 N 年点下的外演」落在「第 N+1 年」的
 * 岁末结算上：`offset 0` 是产业页预览（按当前年算），`offset 1` 才是真结算。
 * 「随商队远行」占两年，`offset 2` 那次结算同样 ×0.4。
 *
 * 只读字段、无副作用，读档重进结果一致；不做任何清账，跨年自然失效。
 */
export function tourBoxOfficeOf(state: FamilyState): number {
  const extra = extraOf(state, 'troupe');
  const rate = TOUR_BOX_OFFICE[extra.tourOption ?? ''] ?? 1;
  if (rate === 1) return 1;
  const tourYear = extra.tourYear ?? 0;
  if (tourYear <= 0) return 1;
  const offset = state.year - tourYear;
  const span = extra.tourOption === 'caravan' ? 2 : 1;
  return offset >= 0 && offset <= span ? rate : 1;
}

/**
 * 本年外演所得（Q10：单列，不进 `lastAnnualIncome`、不进「产业年入」目标、
 * 不进分家供奉基数、不进 `industryIncomeBreakdown()` 的倍率链）。
 * 允许 ±1 年的显示窗口：决策年记下的数要在下一年那份岁末报告里才看得见。
 */
export function tourIncomeOf(state: FamilyState): number {
  const extra = extraOf(state, 'troupe');
  const income = extra.lastTourIncome ?? 0;
  if (!income) return 0;
  const offset = state.year - (extra.lastTourIncomeYear ?? 0);
  return offset >= 0 && offset <= 1 ? income : 0;
}

/** 挑苗子 / 相马候选池。 */
export const TROUPE_NAMES = ['云老板', '柳三娘', '小桃红', '沈玉楼', '赛金花', '石头', '白如意', '韩小乙', '一枝春', '铁嗓子', '花蝴蝶', '周小郎', '月中仙', '韩三宝', '小翠屏'];
export const HORSE_NAMES = ['照夜玉狮子', '乌云踏雪', '黄骠马', '青骢', '赤兔', '的卢', '白龙驹', '铁青马', '枣骝', '花斑豹', '黑麒麟', '银鬃', '踏雪骅骝', '飞霞骠', '追风'];

export interface CastCandidate {
  index: number;
  name: string;
  grade: '上' | '中' | '下';
  blurb: string;
}

export interface HorseCandidate {
  index: number;
  name: string;
  grade: '良' | '常' | '劣';
  blurb: string;
}

const GRADE_BLURB = {
  上: '嗓子一亮，满堂喝彩',
  中: '中规中矩，能撑场子',
  下: '尚欠火候，看运气',
};

function gradeFromRoll(roll: number): '上' | '中' | '下' {
  if (roll < 0.2) return '上';
  if (roll < 0.75) return '中';
  return '下';
}

/** 挑苗子候选：3 个不重复的预设角儿，资质签下后揭示。 */
export function troupeCandidates(year: number): CastCandidate[] {
  const picked: CastCandidate[] = [];
  for (let offset = 0; offset < 3; offset += 1) {
    const roll = industryRoll(`troupe:pool:${year}:${offset}`);
    let index = Math.floor(roll * TROUPE_NAMES.length) % TROUPE_NAMES.length;
    for (let guard = 0; guard < TROUPE_NAMES.length && picked.some((item) => item.name === TROUPE_NAMES[index]); guard += 1) {
      index = (index + 1) % TROUPE_NAMES.length;
    }
    if (picked.some((item) => item.name === TROUPE_NAMES[index])) continue;
    const grade = gradeFromRoll(industryRoll(`troupe:${year}:${offset}`));
    picked.push({ index: offset, name: TROUPE_NAMES[index], grade, blurb: GRADE_BLURB[grade] });
  }
  return picked;
}

/** 相马候选：3 匹预设马，资质买下后揭示。 */
export function horseCandidates(year: number): HorseCandidate[] {
  const picked: HorseCandidate[] = [];
  for (let offset = 0; offset < 3; offset += 1) {
    const roll = industryRoll(`stable:pool:${year}:${offset}`);
    let index = Math.floor(roll * HORSE_NAMES.length) % HORSE_NAMES.length;
    for (let guard = 0; guard < HORSE_NAMES.length && picked.some((item) => item.name === HORSE_NAMES[index]); guard += 1) {
      index = (index + 1) % HORSE_NAMES.length;
    }
    if (picked.some((item) => item.name === HORSE_NAMES[index])) continue;
    const roll2 = industryRoll(`stable:${year}:${offset}`);
    const grade = roll2 < 0.2 ? '良' : roll2 < 0.75 ? '常' : '劣';
    picked.push({ index: offset, name: HORSE_NAMES[index], grade, blurb: `${grade}马` });
  }
  return picked;
}

export const HORSE_BASE_VALUE: Record<'良' | '常' | '劣', number> = { 良: 180, 常: 55, 劣: 15 };
export const HORSE_FODDER = 10;
export const HORSE_PRICE = 40;

/** 马价曲线：升值最多 4 年（+40%），第 9 年起每年 −15%，满 12 年老死归 0。 */
export function horseValue(grade: '良' | '常' | '劣', ageYears: number): number {
  const years = Math.max(0, Math.floor(ageYears));
  if (years >= 12) return 0;
  let value = HORSE_BASE_VALUE[grade] * Math.pow(1.1, Math.min(years, 4));
  if (years >= 9) value *= Math.pow(0.85, years - 8);
  return Math.floor(value);
}

// ===== 7. 岁末经营推进（每产业一年一次） =====

export interface IndustryDefLike {
  annualIncome: number;
  maxLevel: number;
  name: string;
}

export type IndustryDefs = Record<string, IndustryDefLike>;

/** 开窑档位表（普通 60% / 上品 27% / 珍品 10% / 窑变 3%）。 */
const KILN_TIERS = [
  { name: '寻常', multiplier: 1, influence: 0, tier: 1 },
  { name: '上品', multiplier: 2.2, influence: 0, tier: 2 },
  { name: '珍品', multiplier: 4, influence: 2, tier: 3 },
  { name: '窑变', multiplier: 9, influence: 5, tier: 4 },
];

function kilnTierFromRoll(roll: number, pity: number): typeof KILN_TIERS[number] {
  // 保底：连续 4 年未出「上品及以上」，第 5 年强制抬到上品（只抬下限）。
  if (pity >= 4) return KILN_TIERS[1];
  if (roll < 0.03) return KILN_TIERS[3];
  if (roll < 0.13) return KILN_TIERS[2];
  if (roll < 0.4) return KILN_TIERS[1];
  return KILN_TIERS[0];
}

const TEA_POLICY_MULTIPLIER: Record<string, number> = { 明前: 0.7, 雨前: 1, 粗茶: 1.5 };
const BOOK_POLICY_MULTIPLIER: Record<string, number> = { 经史: 0.6, 时文: 1.2, 话本: 1.8 };
const FERRY_POLICY_MULTIPLIER: Record<string, number> = { 客渡: 1, 货运: 1.7, 义渡: 0 };
const TROUPE_GRADE_MULTIPLIER: Record<'上' | '中' | '下', number> = { 上: 1.8, 中: 1.2, 下: 0.8 };

/**
 * 岁末推进杂业状态：把「本年倍率」提前锁进 `industryExtras`，再由
 * `industryIncomeBreakdown()` 统一结算。每年只能调用一次（advanceYear 内部）。
 */
export function prepareIndustryYear(state: FamilyState, defs: IndustryDefs, year: number): string[] {
  const lines: string[] = [];
  const levelOf = (key: IndustryKey) => state.industries[key]?.level ?? 0;

  // ---- 茶山：明前茶入窖陈化，雨前当年发卖，粗茶走量 ----
  if (levelOf('teahill') > 0) {
    const extra = extraOf(state, 'teahill');
    const level = levelOf('teahill');
    const policy = policyOf(state, 'teahill');
    extra.teaStore = policy === '明前';
    const casks = extra.teaCasks ?? [];
    if (extra.teaStore) {
      // 窖位按茶山等级算（1 级 1 窖，3 级 3 窖），有空窖就再存一批。
      if (casks.length < level) {
        const value = Math.floor(level * (defs.teahill?.annualIncome ?? 0) * 1.6);
        extra.teaCasks = [...casks, { year, slot: casks.length, value }];
        lines.push('今年明前茶封了坛，入窖慢慢陈化，没急着出手。');
      } else {
        lines.push('窖位已经满了，本年明前茶只好就地发卖。');
      }
    }
  }

  // ---- 瓷窑：每年一窑，结果一次定局 ----
  if (levelOf('kiln') > 0) {
    const extra = extraOf(state, 'kiln');
    const pity = Math.max(0, Math.floor(extra.pity ?? 0));
    const tier = kilnTierFromRoll(industryRoll(`kiln:${year}:${levelOf('kiln')}`), pity);
    extra.kilnTier = tier.name;
    extra.kilnMultiplier = tier.multiplier;
    extra.kilnInfluence = tier.influence;
    extra.kilnTreasure = tier.name === '窑变';
    extra.pity = tier.tier >= 2 ? 0 : pity + 1;
    const base = levelOf('kiln') * (defs.kiln?.annualIncome ?? 0);
    const policy = policyOf(state, 'kiln');
    if (tier.name !== '寻常') {
      lines.push(`云窑本年开出${tier.name}。`);
    }
    if (policy === '藏器' && tier.tier >= 3) {
      extra.kilnStore = [...(extra.kilnStore ?? []), {
        year,
        value: Math.floor(base * tier.multiplier),
        dueYear: year + 5,
      }];
      lines.push(`这件${tier.name}未曾出手，收进族藏，五年后再看行情。`);
    } else if (tier.name === '窑变') {
      lines.push('窑变一出，釉色如晚霞，窑工都说十年难遇。');
    }
  }

  // ---- 石矿：没有活矿脉就开新脉 ----
  if (levelOf('quarry') > 0) {
    const extra = extraOf(state, 'quarry');
    if ((extra.veinUntilYear ?? 0) <= year) {
      const policy = policyOf(state, 'quarry');
      const roll = industryRoll(`quarry:${year}:${levelOf('quarry')}`);
      const pity = Math.max(0, Math.floor(extra.veinPity ?? 0));
      const adjusted = policy === '雇工' ? roll * 0.9 : policy === '勘脉' ? roll * 0.82 : roll;
      let name = '空脉';
      let multiplier = 0;
      if (pity >= 2) {
        name = '贫矿';
        multiplier = 1.2;
      } else if (adjusted < 0.25) {
        name = '富矿';
        multiplier = 3.4;
      } else if (adjusted < 0.7) {
        name = '贫矿';
        multiplier = 1.2;
      } else if (adjusted < 0.92) {
        name = '空脉';
        multiplier = 0;
      } else {
        name = '塌方';
        multiplier = 0;
      }
      extra.lastVeinYear = year;
      extra.veinMultiplier = multiplier;
      if (multiplier > 0) {
        extra.veinUntilYear = year + 3;
        extra.veinPity = 0;
        lines.push(`西山${name === '富矿' ? '开出一条富矿脉，石料成色极好' : '开出贫矿，聊胜于无'}。`);
      } else {
        extra.veinUntilYear = year + 1;
        extra.veinPity = pity + 1;
        lines.push(name === '塌方'
          ? '矿洞塌了一角，本年颗粒无收，好在人只受了轻伤。'
          : '挖了一年只见碎石，白干一场，来年再开。');
      }
    } else if ((extra.veinMultiplier ?? 0) >= 3) {
      extra.influenceBonus = (extra.influenceBonus ?? 0) + 1;
    }
  }

  // ---- 书坊：查禁停业 ----
  if (levelOf('bookshop') > 0) {
    const extra = extraOf(state, 'bookshop');
    const policy = policyOf(state, 'bookshop');
    // 广告位 `shufang-appeal` 只缩短停业，不再免掉「有伤风化」的判定本身。
    if (policy === '话本' && (extra.closedUntilYear ?? 0) <= year) {
      const risk = industryRoll(`bookshop:risk:${year}`);
      if (risk < 0.05) {
        extra.influencePenalty = (extra.influencePenalty ?? 0) - 8;
        // 被告倒之后要被查封一年，否则「递呈解禁」这个广告位永远无事可做。
        extra.closedUntilYear = year + 1;
        lines.push('书坊印的话本被人告了「有伤风化」，赔了人情，势力折损。');
      }
    }
    if ((extra.closedUntilYear ?? 0) > year) {
      lines.push('墨林书坊仍在查封停业，本年不产银。');
    }
  }

  // ---- 渡口：货运翻船 ----
  if (levelOf('ferry') > 0) {
    const extra = extraOf(state, 'ferry');
    extra.ferryWreck = false;
    // 广告位 `ferry-rescue` 只免修船费，翻船本身照旧发生（收入照样归零）。
    if (policyOf(state, 'ferry') === '货运' && industryRoll(`ferry:ship:${year}`) < 0.08) {
      extra.ferryWreck = true;
      extra.silverCost = (extra.silverCost ?? 0) + 20;
      extra.influencePenalty = (extra.influencePenalty ?? 0) - 3;
      lines.push('船到中流遇上暗礁，货沉了两成，所幸人都回来了；修船花了 20 银。');
    }
  }

  // ---- 戏班：反应与挑苗子 ----
  if (levelOf('troupe') > 0) {
    const extra = extraOf(state, 'troupe');
    const roll = industryRoll(`troupe:show:${year}`);
    extra.showReaction = roll < 0.3 ? 1.6 : roll < 0.85 ? 1 : 0.5;
    if ((extra.lastCastYear ?? -99) + 4 <= year) {
      extra.castCandidates = troupeCandidates(year).map((item) => `${item.index}|${item.name}|${item.grade}`);
      extra.castYear = year;
    }
    const roster = extra.troupe ?? [];
    const retired = roster.filter((actor) => year - actor.hiredYear >= 12);
    if (retired.length) {
      extra.troupe = roster.filter((actor) => year - actor.hiredYear < 12);
      retired.forEach((actor) => {
        const fee = actor.grade === '上' ? 60 : actor.grade === '中' ? 30 : 0;
        // 谢仪是一笔体面钱，由岁末现金流统一扣（silverCost 会在 settleIndustryCash 里归零）。
        if (fee > 0) extra.silverCost = (extra.silverCost ?? 0) + fee;
        lines.push(`同庆班的${actor.name}唱满十二年，嗓子倒了，班主送了一笔谢仪。`);
      });
    }
  }

  // ---- 马场：相马 ----
  if (levelOf('stable') > 0) {
    const extra = extraOf(state, 'stable');
    if ((extra.lastCastYear ?? -99) + 3 <= year) {
      extra.castCandidates = horseCandidates(year).map((item) => `${item.index}|${item.name}|${item.grade}`);
      extra.castYear = year;
    }
  }

  return lines;
}

// ===== 8. 收入拆解（产业页 / 岁末 / 离线三处共用） =====

export interface IndustryBreakdown {
  base: number;
  buildBonus: number;
  specialBonus: number;
  marketBonus: number;
  granaryMultiplier: number;
  dynastyMultiplier: number;
  courtMultiplier: number;
  commerceMultiplier: number;
  industryIncome: number;
  branchIncome: number;
  totalIncome: number;
  maintenance: number;
  net: number;
  perIndustry: Partial<Record<IndustryKey, number>>;
  /** 各产业「本年倍率」= 经营 × 行情，供产业详情解释结果来源。 */
  perIndustryMultiplier: Partial<Record<IndustryKey, number>>;
  /** 各产业「经营倍率」= 改造加成 × 特殊经营（方针 / 矿脉 / 窑口 / 角儿），不含行情。 */
  perIndustryOperation: Partial<Record<IndustryKey, number>>;
  /** 各产业乘完全族加成之前的年入（已向下取整），产业详情用它把算式对齐成一行。 */
  perIndustryPreChain: Partial<Record<IndustryKey, number>>;
  prices: MarketPrices;
}

/**
 * 统一收入拆解。
 * `courtMultiplier` 由 data.ts 传入（皇城钱粮加成），避免本文件反查皇城状态。
 */
export function industryIncomeBreakdown(
  state: FamilyState,
  defs: IndustryDefs,
  year: number,
  courtMultiplier = 1,
): IndustryBreakdown {
  const prices = marketPrices(year);
  const granaryLevel = state.industries.granary?.level ?? 0;
  const dynastyMultiplier = state.dynasty === '永昌盛世' ? 1.08 : 1;
  const granaryMultiplier = 1 + granaryLevel * 0.05 + (dynastyMultiplier - 1);
  const commerceLevel = state.household?.stylePoints ? Math.floor((state.household.stylePoints.商贾 ?? 0) / 60) : 0;
  const commerceMultiplier = state.household && commerceLevel >= 2 ? 1.02 : 1;
  const multiplierChain = granaryMultiplier * courtMultiplier * commerceMultiplier;

  let base = 0;
  let buildBonus = 0;
  let specialBonus = 0;
  let marketBonus = 0;
  const perIndustry: Partial<Record<IndustryKey, number>> = {};
  const perIndustryMultiplier: Partial<Record<IndustryKey, number>> = {};
  const perIndustryOperation: Partial<Record<IndustryKey, number>> = {};
  const perIndustryPreChain: Partial<Record<IndustryKey, number>> = {};

  (Object.keys(defs) as IndustryKey[]).forEach((key) => {
    const level = state.industries[key]?.level ?? 0;
    if (level <= 0) return;
    const rawBase = level * (defs[key]?.annualIncome ?? 0);
    const build = currentBuildOf(state, key);
    const buildMultiplier = 1 + (build?.incomeBonus ?? 0);
    // 只读取，不要在这里写 state：本函数要能在 UI 预览、岁末结算、离线补算三处无副作用地跑。
    const extra: IndustryExtraState = state.industryExtras?.[key] ?? {};
    let specialMultiplier = 1;

    switch (key) {
      case 'teahill': {
        const policy = policyOf(state, 'teahill');
        specialMultiplier = TEA_POLICY_MULTIPLIER[policy] ?? 1;
        // 本年整批入了窖（当年新茶已在 prepare 阶段记进窖位）→ 本年不产现银。
        if (extra.teaStore && (extra.teaCasks ?? []).some((cask) => cask.year === year)) specialMultiplier = 0;
        break;
      }
      case 'kiln': {
        specialMultiplier = extra.kilnMultiplier ?? 1;
        if (policyOf(state, 'kiln') === '藏器' && (extra.kilnStore?.length ?? 0) > 0
          && (extra.kilnStore ?? []).some((item) => item.year === year)) specialMultiplier = 0;
        if (policyOf(state, 'kiln') === '供奉') specialMultiplier *= 0.45;
        break;
      }
      case 'quarry':
        specialMultiplier = extra.veinMultiplier ?? 0;
        break;
      case 'bookshop': {
        const closed = (extra.closedUntilYear ?? 0) > year;
        specialMultiplier = closed ? 0 : (BOOK_POLICY_MULTIPLIER[policyOf(state, 'bookshop')] ?? 1);
        break;
      }
      case 'troupe': {
        const roster = extra.troupe ?? [];
        const gradeSum = roster.reduce((sum, actor) => sum + TROUPE_GRADE_MULTIPLIER[actor.grade], 0);
        const reaction = extra.showReaction ?? 1;
        specialMultiplier = Math.max(1, gradeSum) * reaction;
        // 外演当年角儿不在班里，票房按 tourBoxOfficeOf() 打折（含随商队远行的两年）。
        specialMultiplier *= tourBoxOfficeOf(state);
        break;
      }
      case 'ferry': {
        if (extra.ferryWreck) specialMultiplier = 0;
        else specialMultiplier = FERRY_POLICY_MULTIPLIER[policyOf(state, 'ferry')] ?? 1;
        break;
      }
      default:
        specialMultiplier = 1;
    }

    const market = marketFactor(key, prices);
    const effective = specialMultiplier === 0 ? 0 : specialMultiplier * market;
    const income = Math.floor(rawBase * buildMultiplier * effective);
    const afterBuild = Math.floor(rawBase * buildMultiplier);
    base += rawBase;
    buildBonus += afterBuild - rawBase;
    // 特殊经营（政策 / 矿脉 / 窑口 / 角儿）与行情拆成两笔，便于产业页逐行解释。
    const afterSpecial = Math.floor(rawBase * buildMultiplier * specialMultiplier);
    specialBonus += afterSpecial - afterBuild;
    marketBonus += Math.floor(afterSpecial * market) - afterSpecial;
    perIndustryMultiplier[key] = Math.round(effective * 100) / 100;
    perIndustry[key] = Math.floor(income * multiplierChain);
    // 详情页要能把「基础 × 经营 × 行情 ＝ N，再 × 全族加成」一步步对上标题里的数字，
    // 所以这里把「经营（改造 × 特殊）」与「乘全族加成前的整数年入」都留出来。
    perIndustryOperation[key] = Math.round(buildMultiplier * specialMultiplier * 100) / 100;
    perIndustryPreChain[key] = income;
  });

  const industryIncome = Object.values(perIndustry).reduce((sum, value) => sum + (value ?? 0), 0);
  const branchIncome = branchIncomeOf(state, defs);
  const maintenance = totalMaintenanceOf(state);
  return {
    base,
    buildBonus,
    specialBonus,
    marketBonus,
    granaryMultiplier: Math.round(granaryMultiplier * 1000) / 1000,
    dynastyMultiplier,
    courtMultiplier,
    commerceMultiplier,
    industryIncome,
    branchIncome,
    totalIncome: industryIncome + branchIncome,
    maintenance,
    net: industryIncome + branchIncome - maintenance,
    perIndustry,
    perIndustryMultiplier,
    perIndustryOperation,
    perIndustryPreChain,
    prices,
  };
}

/** 单门产业的基础年维护：祖产 1 银/级、杂业 2 银/级（不含改造与分号）。 */
export function industryUpkeepOf(state: FamilyState, key: IndustryKey): number {
  const level = state.industries[key]?.level ?? 0;
  return LEGACY_INDUSTRY_KEYS.includes(key) ? level : level * 2;
}

/** 产业维护 = 祖产等级和 + 杂业等级和 × 2 + 改造维护 + 分号维护。 */
export function totalMaintenanceOf(state: FamilyState): number {
  let upkeep = 0;
  LEGACY_INDUSTRY_KEYS.forEach((key) => { upkeep += industryUpkeepOf(state, key); });
  NEW_INDUSTRY_KEYS.forEach((key) => { upkeep += industryUpkeepOf(state, key); });
  // 规模递增维护：产业铺开后，管事、修缮与工匠往来的开销不是线性的。
  // 总等级 20 以内不加成，之后每多 1 级 +4%，最多 3 倍，避免单点维持成本压过收益。
  const levels = [...LEGACY_INDUSTRY_KEYS, ...NEW_INDUSTRY_KEYS]
    .reduce((sum, key) => sum + (state.industries[key]?.level ?? 0), 0);
  const scale = Math.min(3, 1 + Math.max(0, levels - 20) * 0.04);
  return Math.round(upkeep * scale) + buildMaintenanceOf(state) + branchMaintenanceOf(state);
}

/** 杂业维护单独拆行显示用。 */
export function miscMaintenanceOf(state: FamilyState): number {
  return NEW_INDUSTRY_KEYS.reduce((sum, key) => sum + (state.industries[key]?.level ?? 0) * 2, 0);
}

// ===== 9. 一次性现金流（押品 / 族藏 / 存茶 / 马匹 / 外演） =====

export const PAWN_ITEMS = ['玉镯', '旧书', '田契副本', '祖传画卷', '铜炉', '紫檀匣', '银锁', '字帖', '玉扳指', '貂裘', '漆盒', '旧砚'];

export interface IndustryCashResult {
  silver: number;
  influence: number;
  medicine: number;
  treasures: string[];
  styleAdds: Array<{ key: StyleKey; amount: number }>;
  cultureAll: number;
  lines: string[];
  perKey: Partial<Record<IndustryKey, number>>;
}

function emptyCash(): IndustryCashResult {
  return { silver: 0, influence: 0, medicine: 0, treasures: [], styleAdds: [], cultureAll: 0, lines: [], perKey: {} };
}

function addKey(cash: IndustryCashResult, key: IndustryKey, amount: number): void {
  cash.perKey[key] = (cash.perKey[key] ?? 0) + amount;
}

/**
 * 岁末一次性现金流：押品、族藏、存茶陈化、马匹、戏班养角、改造副产出。
 * 这些钱不进 `lastAnnualIncome`，只进「其他进项」。
 */
export function settleIndustryCash(state: FamilyState, defs: IndustryDefs, year: number): IndustryCashResult {
  const cash = emptyCash();
  const levelOf = (key: IndustryKey) => state.industries[key]?.level ?? 0;

  // ---- 祖产改造的固定产出 ----
  (Object.keys(INDUSTRY_BUILDS) as IndustryKey[]).forEach((key) => {
    if (levelOf(key) <= 0) return;
    const build = currentBuildOf(state, key);
    if (!build) return;
    if (build.yield?.kind === 'medicine') cash.medicine += build.yield.amount;
    if (build.yield?.kind === 'influence') cash.influence += build.yield.amount;
    if (build.style) cash.styleAdds.push({ key: build.style.key, amount: build.style.amount });
    if (build.cultureAll) cash.cultureAll += build.cultureAll;
    if (build.badDebt) {
      const granaryLevel = levelOf('granary');
      if (industryRoll(`granary:baddebt:${year}`) < build.badDebt.chance) {
        const loss = Math.floor(granaryLevel * (defs.granary?.annualIncome ?? 0) * build.incomeBonus * 0.5);
        cash.silver -= loss;
        cash.influence -= 5;
        addKey(cash, 'granary', -loss);
        cash.lines.push(`放贷仓今年遇上赖账的，折了 ${loss} 银，名声也受了些牵连。`);
      }
    }
    if (build.escortRisk && industryRoll(`martialHall:escort:${year}`) < build.escortRisk) {
      const loss = Math.floor(levelOf('martialHall') * 12);
      cash.silver -= loss;
      cash.influence -= 3;
      addKey(cash, 'martialHall', -loss);
      cash.lines.push(`镖车在路上出了岔子，赔了 ${loss} 银。`);
    }
  });

  // ---- 当铺：年内赎当 ----
  if (levelOf('pawnshop') > 0) {
    const level = levelOf('pawnshop');
    const extra = extraOf(state, 'pawnshop');
    const policy = policyOf(state, 'pawnshop');
    const count = level >= 2 ? 2 : 1;
    for (let index = 0; index < count; index += 1) {
      // 同一年压两件时错开位次，避免出现「漆盒赎回」连写两遍的重复流水。
      const itemSeed = Math.floor(industryRoll(`pawn:item:${year}:${index}`) * PAWN_ITEMS.length) % PAWN_ITEMS.length;
      const item = PAWN_ITEMS[(itemSeed + index) % PAWN_ITEMS.length];
      const valueRoll = industryRoll(`pawn:value:${year}:${index}`);
      const value = Math.floor(level * 30 * (0.8 + valueRoll * 0.4));
      // 3 级且请了「老朝奉」：赝品率再降 6 个点（下限 5%，不给零风险）。
      const managerCut = level >= 3 && extra.managerHired ? 0.06 : 0;
      const fakeRate = Math.max(0.05, (level >= 3 ? 0.15 : level === 2 ? 0.22 : 0.3) - managerCut);
      const f = industryRoll(`pawn:${year}:${index}`);
      const fake = policy === '压价' ? f < fakeRate * 0.5 : f < fakeRate;
      if (policy === '拒当') {
        cash.influence += 1;
        cash.lines.push(`有人拿${item}来押，柜上婉拒了，倒是落了个「不欺客」的名声。`);
        continue;
      }
      const loan = policy === '压价' ? Math.floor(value * 0.6) : value;
      if (fake) {
        const loss = Math.floor(loan * 0.5);
        cash.silver -= loss;
        addKey(cash, 'pawnshop', -loss);
        cash.lines.push(`${item}收到手里才看出是赝品，折了 ${loss} 银。`);
      } else {
        const rate = policy === '压价' ? 0.25 : 0.2;
        const gain = Math.floor(loan * rate);
        cash.silver += gain;
        addKey(cash, 'pawnshop', gain);
        cash.lines.push(`${item}年内赎回，柜上赚了 ${gain} 银。`);
      }
    }
    // 老朝奉坐柜，每年替当铺挣下两分人望（与渡口/马场一样走统一样式倍率）。
    if (level >= 3 && extra.managerHired) cash.influence += 2;
    extra.lastPawnYear = year;
  }

  // ---- 瓷窑：族藏到期 ----
  if (levelOf('kiln') > 0) {
    const extra = extraOf(state, 'kiln');
    const keep: NonNullable<IndustryExtraState['kilnStore']> = [];
    (extra.kilnStore ?? []).forEach((item, index) => {
      if (item.dueYear > year) {
        keep.push(item);
        return;
      }
      const broken = industryRoll(`kiln:store:${item.year}:${index}`) < 0.15;
      if (broken) {
        cash.lines.push('族藏的那件瓷器被猫碰到了地上，碎了。');
        return;
      }
      const gain = Math.floor(item.value * 1.4);
      cash.silver += gain;
      addKey(cash, 'kiln', gain);
      cash.lines.push(`族藏瓷器遇上识货的买家，卖得 ${gain} 银。`);
    });
    extra.kilnStore = keep;
    // 珍品/窑变的固定势力，以及处置额外势力
    const tierInfluence = extra.kilnInfluence ?? 0;
    if (tierInfluence > 0) {
      cash.influence += tierInfluence;
      const policy = policyOf(state, 'kiln');
      const tier = extra.kilnTier === '窑变' ? 4 : extra.kilnTier === '珍品' ? 3 : extra.kilnTier === '上品' ? 2 : 1;
      if (policy === '供奉') {
        cash.influence += tier * 3;
        cash.lines.push('那件好瓷送进了朱门，换回一份人情。');
      } else if (policy === '藏器') {
        cash.influence += tier;
      } else if (extra.kilnTreasure) {
        cash.treasures.push(`窑变${year}`);
        cash.lines.push('窑变瓷器留在家中，成了一桩传家之物。');
      }
    } else if (extra.kilnTreasure && policyOf(state, 'kiln') !== '供奉') {
      cash.treasures.push(`窑变${year}`);
    }
  }

  // ---- 茶山：存茶陈化与霉变 ----
  if (levelOf('teahill') > 0) {
    const extra = extraOf(state, 'teahill');
    const keep: NonNullable<IndustryExtraState['teaCasks']> = [];
    // 广告护栏「请人护住今年茶」：本年免一次霉变，不产银也不改年入。
    const guarded = (extra.teaGuardYear ?? 0) === year;
    (extra.teaCasks ?? []).forEach((cask) => {
      const age = year - cask.year;
      if (!guarded && age >= 4 && industryRoll(`teahill:mold:${cask.year}:${cask.slot}`) < 0.08) {
        cash.lines.push(`窖里${cask.year}年那批茶受了潮，整批霉了。`);
        return;
      }
      const value = age <= 3 ? Math.floor(cask.value * Math.pow(1.35, Math.max(1, age))) : cask.value;
      keep.push({ ...cask, value });
    });
    extra.teaCasks = keep;
  }

  // ---- 戏班：养角与票房外快 ----
  if (levelOf('troupe') > 0) {
    const extra = extraOf(state, 'troupe');
    const roster = extra.troupe ?? [];
    if (roster.length) {
      const cost = roster.length * 8;
      cash.silver -= cost;
      addKey(cash, 'troupe', -cost);
    }
    // ---- 随商队远行归来：决策年第 +1 年岁末一次性结算，hash 定死可复现 ----
    if ((extra.caravanReturnYear ?? 0) === year && (extra.caravanYear ?? 0) > 0) {
      const depart = extra.caravanYear ?? year;
      const bonus = (extra.tourBonusYear ?? 0) === year ? 1.5 : 1;
      const roll = industryRoll(`troupe:caravan:${depart}`);
      const silver = Math.round((100 + Math.floor(roll * 121)) * bonus);
      const loot = industryRoll(`troupe:caravan:loot:${depart}`);
      cash.silver += silver;
      addKey(cash, 'troupe', silver);
      extra.lastTourIncome = silver;
      extra.lastTourIncomeYear = year;
      cash.lines.push(`同庆班跟着漕船回来了，除去盘缠还带回 ${silver} 银。`);
      if (loot < 0.15) {
        const treasure = '漕帮的乌木算盘';
        cash.treasures.push(treasure);
        cash.lines.push(`班主还捎回一件东西：${treasure}。`);
      } else if (loot < 0.3) {
        cash.medicine += 2;
        cash.lines.push('班主捎回两包南边的药材。');
      }
      extra.caravanReturnYear = 0;
    }
  }

  // ---- 马场：草料与留用良驹 ----
  if (levelOf('stable') > 0) {
    const extra = extraOf(state, 'stable');
    const horses = extra.horses ?? [];
    if (horses.length) {
      const fodder = horses.length * HORSE_FODDER;
      cash.silver -= fodder;
      addKey(cash, 'stable', -fodder);
      horses.forEach((horse) => {
        // 广告位 `stable-vet` 用过一次的马多撑一年，第 13 年才倒。
        const lifespan = horse.vetUsed ? 13 : 12;
        const age = year - horse.boughtYear;
        if (age >= lifespan) {
          cash.lines.push(`那匹跟了你十二年的${horse.name}，今冬倒在槽边，槽头还剩半把草。`);
          return;
        }
        if (horse.dispose === '留用' && horse.grade === '良') cash.influence += 1;
      });
      extra.horses = horses.filter((horse) => year - horse.boughtYear < (horse.vetUsed ? 13 : 12));
    }
  }

  // ---- 渡口义渡 / 客渡的势力 ----
  if (levelOf('ferry') > 0) {
    const policy = policyOf(state, 'ferry');
    if (policy === '客渡') cash.influence += 1 + Math.floor(levelOf('ferry') / 3);
    if (policy === '义渡') {
      cash.influence += 4;
      // 「义渡百人」长线成就：按渡口规模累计人次。只做计数，不折算银钱，不影响年入与目标口径。
      const charityExtra = extraOf(state, 'ferry');
      charityExtra.ferryCharity = Math.min(9999, (charityExtra.ferryCharity ?? 0) + 6 + levelOf('ferry') * 2);
    }
  }

  // ---- prepare 阶段记下的杂项 ----
  (Object.keys(state.industryExtras ?? {}) as IndustryKey[]).forEach((key) => {
    const extra = state.industryExtras?.[key];
    if (!extra) return;
    if (extra.influenceBonus) cash.influence += extra.influenceBonus;
    if (extra.influencePenalty) cash.influence += extra.influencePenalty;
    if (extra.silverCost) { cash.silver -= extra.silverCost; addKey(cash, key, -extra.silverCost); }
    if (extra.silverGain) cash.silver += extra.silverGain;
    extra.influenceBonus = 0;
    extra.influencePenalty = 0;
    extra.silverCost = 0;
    extra.silverGain = 0;
  });

  return cash;
}

/** 开窖发卖：把一个窖位的茶变现（玩家操作）。 */
export function sellTeaCask(state: FamilyState, index: number): { ok: boolean; message: string; silver: number } {
  const extra = extraOf(state, 'teahill');
  const casks = extra.teaCasks ?? [];
  const cask = casks[index];
  if (!cask) return { ok: false, message: '这个窖位是空的。', silver: 0 };
  extra.teaCasks = casks.filter((_, position) => position !== index);
  return { ok: true, message: `开窖发卖，得银 ${cask.value}。`, silver: cask.value };
}

// ===== 10. 投资扩展 =====

export function investmentHoldingCap(state: FamilyState): number {
  const commerce = state.household?.stylePoints ? Math.floor((state.household.stylePoints.商贾 ?? 0) / 60) : 0;
  return 3 + (commerce >= 3 ? 1 : 0) + (commerce >= 5 ? 1 : 0);
}

/** 提前转让：持有满 1 年才可转让，回收率随持有年限上浮，封顶 85%。 */
export function investmentTransferValue(principal: number, heldYears: number, termYears: number): number {
  if (heldYears < 1) return 0;
  const rate = Math.min(0.85, 0.55 + 0.1 * Math.floor(heldYears));
  const term = Math.max(1, termYears);
  return Math.round(principal * Math.min(rate, 0.55 + 0.1 * Math.min(heldYears, term)));
}

/** 年金年限：投资年限 + 3，夹在 5–8 年。 */
export function annuityYearsFor(termYears: number): number {
  return Math.max(5, Math.min(8, termYears + 3));
}

// ===== 11. 广告救济池 =====

/** 银钱救济上限：只补当年赤字，且硬顶 400 银。 */
export function reliefCap(incomeOfYear: number, expenseOfYear: number): number {
  return Math.max(0, Math.min(400, Math.round(expenseOfYear - incomeOfYear)));
}

/** 日用补贴上限：最多顶掉 1/4 年家用。 */
export function dailySubsidyCap(expenseOfYear: number): number {
  return Math.max(0, Math.round(expenseOfYear * 0.25));
}
