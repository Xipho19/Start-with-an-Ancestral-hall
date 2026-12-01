/**
 * 产业与投资拓展（第 21 卷）——玩家操作层。
 *
 * 只负责「点一下会发生什么」：校验 → 扣银 → 改 state → 返回文案。
 * 年度推进与收入结算在 `industrySpecial.ts`，UI 在 `FamilyScene.ts`。
 */
import {
  INDUSTRY_DEFS,
  addStylePoints,
  applyResourceDelta,
  declineStageOf,
  industryRecoveryCost,
  styleLevelOf,
  totalIndustryLevels,
  type EconomyStyle,
  type FamilyState,
  type IndustryKey,
  type StyleKey,
} from './data';
import {
  ECONOMY_STYLE_UNLOCK_YEAR,
  ECONOMY_STYLE_INFLUENCE,
  HORSE_PRICE,
  INDUSTRY_BUILDS,
  annuityYearsFor,
  branchCapOf,
  branchCountOf,
  buildDefOf,
  currentBuildOf,
  economyStyleOf,
  extraOf,
  horseCandidates,
  horseValue,
  industryRoll,
  investmentHoldingCap,
  investmentTransferValue,
  policyOf,
  POLICY_OPTIONS,
  sellTeaCask,
  troupeCandidates,
} from './industrySpecial';
import { canAccessCourt } from './courtExpansionV2';
import { canAccessHousehold } from './householdExpansion';

export interface IndustryActionResult {
  ok: boolean;
  message: string;
}

const ok = (message: string): IndustryActionResult => ({ ok: true, message });
const no = (message: string): IndustryActionResult => ({ ok: false, message });

function levelOf(state: FamilyState, key: IndustryKey): number {
  return state.industries[key]?.level ?? 0;
}

/** 改造价：与该产业升级底价挂钩（策划表已按 升级底价×5 定死）。 */
export function buildCostOf(key: IndustryKey, branchId: string): number {
  return buildDefOf(key, branchId)?.cost ?? 0;
}

/** 祖产改造 / 改向。改向要付全价，不退还旧方向的投入。 */
export function setIndustryBuild(state: FamilyState, key: IndustryKey, branchId: string): IndustryActionResult {
  const def = buildDefOf(key, branchId);
  if (!def) return no('没有这个改造方向。');
  if (levelOf(state, key) <= 0) return no(`先置办${INDUSTRY_DEFS[key]?.name ?? '产业'}，才能谈改造。`);
  const current = currentBuildOf(state, key);
  if (current?.id === def.id) return no(`${INDUSTRY_DEFS[key].name}已经是${def.name}了。`);
  if (state.silver < def.cost) return no(`改造成${def.name}需 ${def.cost} 银，还差 ${def.cost - state.silver}。`);
  state.silver -= def.cost;
  const previous = state.industryBuilds?.[key];
  state.industryBuilds = {
    ...(state.industryBuilds ?? {}),
    [key]: {
      branch: def.id,
      builtYear: previous?.builtYear ?? state.year,
      changedYear: previous ? state.year : undefined,
    },
  };
  state.eventHistory.unshift(`第${state.year}年，${INDUSTRY_DEFS[key].name}改作${def.name}，花银 ${def.cost}。`);
  return ok(`${INDUSTRY_DEFS[key].name}已改为${def.name}，花银 ${def.cost}。${def.desc}`);
}

/** 开分号：母店等级 ≥2、商贾家学够级、银钱够用。 */
export function openIndustryBranch(state: FamilyState, key: IndustryKey): IndustryActionResult {
  const def = INDUSTRY_DEFS[key];
  if (!def) return no('产业不存在。');
  const level = levelOf(state, key);
  if (level < 2) return no(`${def.name}要开到 2 级才撑得起分号。`);
  const cap = branchCapOf(state, key);
  if (cap <= 0) return no('家中商贾之道还没入门，族人不服调派，先在家学里点起商贾。');
  const count = branchCountOf(state, key);
  if (count >= cap) return no(`${def.name}的分号已开满 ${cap} 家。`);
  const cost = def.upgradeCost * 2 + 60;
  if (state.silver < cost) return no(`开一家分号需 ${cost} 银，还差 ${cost - state.silver}。`);
  state.silver -= cost;
  const record = state.industryBranches?.[key];
  state.industryBranches = {
    ...(state.industryBranches ?? {}),
    [key]: { count: count + 1, years: [...(record?.years ?? []), state.year] },
  };
  applyResourceDelta(state, { influence: 2 });
  state.eventHistory.unshift(`第${state.year}年，${def.name}在城里新开第 ${count + 1} 家分号，花银 ${cost}。`);
  return ok(`${def.name}第 ${count + 1} 家分号开张，花银 ${cost}，势力 +2。`);
}

/** 家风格：第 8 年起每年可改一次。 */
export function setEconomyStyle(state: FamilyState, style: EconomyStyle): IndustryActionResult {
  if (state.year < ECONOMY_STYLE_UNLOCK_YEAR) {
    return no(`家风格要到第 ${ECONOMY_STYLE_UNLOCK_YEAR} 年才立得住。`);
  }
  const current = economyStyleOf(state);
  if (current === style) return no(`家中已经是「${style}」用度。`);
  if ((state.economyStyleYear ?? 0) === state.year) return no('今年已经改过一次用度，明年再说。');
  state.economyStyle = style;
  state.economyStyleYear = state.year;
  state.eventHistory.unshift(`第${state.year}年，家中用度定为「${style}」。`);
  const hint = style === '俭省'
    ? '用度与摊派各降一成半，产业带来的势力也少了两成。'
    : style === '体面'
      ? '排场更足，用度与摊派各涨一成半，产业带来的势力多一成。'
      : '不增不减，四平八稳。';
  return ok(`用度改为「${style}」。${hint}`);
}

/** 杂业经营方针。 */
export function setIndustryPolicy(state: FamilyState, key: IndustryKey, policy: string): IndustryActionResult {
  const options = POLICY_OPTIONS[key] ?? [];
  if (!options.includes(policy)) return no('没有这个方针。');
  if (levelOf(state, key) <= 0) return no(`${INDUSTRY_DEFS[key]?.name ?? '这处产业'}还没置办。`);
  if (policyOf(state, key) === policy) return no(`已经是「${policy}」了。`);
  const extra = extraOf(state, key);
  extra.policy = policy;
  state.eventHistory.unshift(`第${state.year}年，${INDUSTRY_DEFS[key].name}定为「${policy}」。`);
  return ok(`${INDUSTRY_DEFS[key].name}改为「${policy}」。`);
}

const ACTOR_COST: Record<'上' | '中' | '下', number> = { 上: 120, 中: 70, 下: 30 };

/** 签角儿：从今年候选池里选一位，签下就要付包银。 */
export function signTroupeActor(state: FamilyState, candidateIndex: number): IndustryActionResult {
  if (levelOf(state, 'troupe') <= 0) return no('先置办同庆班。');
  const extra = extraOf(state, 'troupe');
  const candidates = troupeCandidates(extra.castYear || state.year);
  const candidate = candidates.find((item) => item.index === candidateIndex);
  if (!candidate) return no('这位角儿已经不在候选里了。');
  const roster = extra.troupe ?? [];
  if (roster.length >= 3) return no('班里已经有三位角儿，先让一位退下来。');
  const cost = ACTOR_COST[candidate.grade];
  if (state.silver < cost) return no(`签下${candidate.name}要 ${cost} 银包银，还差 ${cost - state.silver}。`);
  state.silver -= cost;
  extra.troupe = [...roster, { name: candidate.name, grade: candidate.grade, hiredYear: state.year }];
  extra.castCandidates = (extra.castCandidates ?? []).filter((line) => !line.startsWith(`${candidate.index}|`));
  state.eventHistory.unshift(`第${state.year}年，同庆班签下${candidate.name}（${candidate.grade}），包银 ${cost}。`);
  return ok(`${candidate.name}入了同庆班，包银 ${cost} 银。${candidate.blurb}。`);
}

/** 相马：买一匹马盲价 40 银，买下即知其资质。 */
export function buyHorse(state: FamilyState, candidateIndex: number): IndustryActionResult {
  if (levelOf(state, 'stable') <= 0) return no('先置办北郊马场。');
  const extra = extraOf(state, 'stable');
  const candidates = horseCandidates(extra.castYear || state.year);
  const candidate = candidates.find((item) => item.index === candidateIndex);
  if (!candidate) return no('这匹马已经被人牵走了。');
  const horses = extra.horses ?? [];
  if (horses.length >= 3) return no('马厩只养得下三匹，先处置旧马。');
  // 买马一律盲价：相马师的用处是给老马续命（见 `stable-vet`），不是打折。
  const price = HORSE_PRICE;
  if (state.silver < price) return no(`相马要 ${price} 银，还差 ${price - state.silver}。`);
  state.silver -= price;
  extra.horses = [...horses, { name: candidate.name, grade: candidate.grade, boughtYear: state.year, dispose: '出售' }];
  extra.castCandidates = (extra.castCandidates ?? []).filter((line) => !line.startsWith(`${candidate.index}|`));
  state.eventHistory.unshift(`第${state.year}年，马场相中${candidate.name}，作价 ${price} 银。`);
  return ok(`牵回${candidate.name}，资质「${candidate.grade}」。`);
}

/** 卖马：按马价曲线即时变现。 */
export function sellHorseAt(state: FamilyState, horseIndex: number): IndustryActionResult {
  const extra = extraOf(state, 'stable');
  const horses = extra.horses ?? [];
  const horse = horses[horseIndex];
  if (!horse) return no('马厩里没有这一匹。');
  const value = horseValue(horse.grade, state.year - horse.boughtYear);
  extra.horses = horses.filter((_, index) => index !== horseIndex);
  applyResourceDelta(state, { silver: value });
  state.eventHistory.unshift(`第${state.year}年，${horse.name}出手，得银 ${value}。`);
  return ok(`${horse.name}卖了 ${value} 银。`);
}

/** 切换留用 / 出售：留用的良驹每年加势力，出售的到期直接变现。 */
export function toggleHorseDispose(state: FamilyState, horseIndex: number): IndustryActionResult {
  const extra = extraOf(state, 'stable');
  const horses = extra.horses ?? [];
  const horse = horses[horseIndex];
  if (!horse) return no('马厩里没有这一匹。');
  horse.dispose = horse.dispose === '留用' ? '出售' : '留用';
  return ok(`${horse.name}改为「${horse.dispose}」。`);
}

/** 开窖发卖存的茶。 */
export function claimTeaCask(state: FamilyState, index: number): IndustryActionResult {
  const result = sellTeaCask(state, index);
  if (!result.ok) return no(result.message);
  applyResourceDelta(state, { silver: result.silver });
  state.eventHistory.unshift(`第${state.year}年，${result.message}`);
  return ok(result.message);
}

/** 老朝奉聘请价：一次性 70 银（策划案 §4.3）。 */
export const PAWN_MANAGER_COST = 70;

/**
 * 请老朝奉坐柜（当铺 3 级后可请，只请一次）。
 *
 * 只做「赝品率 −6% / 每年 +2 势力」，不动任何倍率链；数值侧在
 * `industrySpecial.ts` 的当铺段读取 `extra.managerHired`。
 */
export function hirePawnManager(state: FamilyState): IndustryActionResult {
  const level = levelOf(state, 'pawnshop');
  if (level <= 0) return no('先置办永昌当，才谈得上请朝奉。');
  const extra = extraOf(state, 'pawnshop');
  if (extra.managerHired) return no('柜上已经有老朝奉坐镇了。');
  if (level < 3) return no(`当铺要开到 3 级，老朝奉才肯来坐柜（现在 ${level} 级）。`);
  if (state.silver < PAWN_MANAGER_COST) {
    return no(`请老朝奉要 ${PAWN_MANAGER_COST} 银，还差 ${PAWN_MANAGER_COST - state.silver}。`);
  }
  state.silver -= PAWN_MANAGER_COST;
  extra.managerHired = true;
  state.eventHistory.unshift(`第${state.year}年，永昌当请来一位老朝奉坐柜，赝品再难蒙过他的眼。`);
  return ok('老朝奉坐柜：赝品率再降 6 个点，每年替柜上挣 2 分人望。');
}

/** 戏班外演的四条去向（策划案 §4.5.6，Q7）。 */
export type TroupeTourOption = 'court' | 'hall' | 'caravan' | 'none';

export interface TroupeTourAvailability {
  court: IndustryActionResult;
  hall: IndustryActionResult;
  caravan: IndustryActionResult;
  /** 连续外演两年后强制休整：三个外演选项全灰，只剩「今年不外演」。 */
  resting: boolean;
  /** 班底还在随商队远行的路上，今年回不来。 */
  away: boolean;
}

/**
 * 外演四选项的准入判定：界面灰显与操作层校验共用同一口径，
 * 避免出现「按钮亮着却点不动」或「点得动但结算崩」。任何模块缺失都只灰显、不抛错。
 */
export function troupeTourAvailability(state: FamilyState): TroupeTourAvailability {
  const extra = extraOf(state, 'troupe');
  const level = levelOf(state, 'troupe');
  const roster = extra.troupe ?? [];
  const away = (extra.caravanReturnYear ?? 0) > state.year;
  const resting = (extra.tourStreak ?? 0) >= 2;
  const base: IndustryActionResult | null = level < 2
    ? no('同庆班要到 2 级，才接得住外头的活儿。')
    : !roster.length
      ? no('班里还没有角儿，出去也没人看。')
      : away
        ? no('班底还在随商队远行的路上。')
        : resting
          ? no('连演两年，班子要歇一年。')
          : null;
  if (base) return { court: base, hall: base, caravan: base, resting, away };
  const courtAccess = canAccessCourt(state);
  const hallAccess = canAccessHousehold(state);
  const caravanReady = styleLevelOf(state, '商贾') >= 2 || levelOf(state, 'ferry') > 0;
  return {
    court: courtAccess.ok ? ok('') : no('皇城未启：族中还没有入品的官。'),
    hall: hallAccess.ok ? ok('') : no('府中无宴：大宅后宅还没开起来。'),
    caravan: caravanReady ? ok('') : no('随商队远行要商贾家学 2 级，或自家有渡口。'),
    resting,
    away,
  };
}

/**
 * 戏班外演：一年定一次，四条去向见策划案 §4.5.6。
 *
 * 记账口径（Q10）：外演收益**单列**在 `lastTourIncome`，直接加减银钱 / 势力 / 和睦，
 * 不进 `lastAnnualIncome`、不进「产业年入」目标、不进分家供奉基数。
 * 票房折扣（`tourBoxOfficeOf()`）在次年岁末结算时按 `tourYear` 生效。
 */
export function startTroupeTour(state: FamilyState, option: TroupeTourOption = 'none'): IndustryActionResult {
  if (levelOf(state, 'troupe') <= 0) return no('先置办同庆班。');
  const extra = extraOf(state, 'troupe');
  if ((extra.lastTourYear ?? 0) === state.year) return no('今年已经定过外演的安排了。');
  const availability = troupeTourAvailability(state);

  if (option === 'none') {
    // 班底在外头时，「不外演」只是放弃今年的安排，别把还在生效的票房折扣清掉。
    if (!availability.away) {
      extra.tourOption = 'none';
      extra.tourYear = state.year;
    }
    extra.lastTourYear = state.year;
    extra.tourStreak = 0;
    state.eventHistory.unshift(`第${state.year}年，同庆班留在城里歇一年，只应些零碎的堂会。`);
    return ok('今年不外演：班底留在城里休整，年前不再走动。');
  }

  const blocked = availability[option];
  if (!blocked.ok) return no(blocked.message);
  const roster = extra.troupe ?? [];
  const level = levelOf(state, 'troupe');
  // 广告护栏「包一场堂会」：本年外演银 ×1.5，只在当年有效。
  const tourBonus = (extra.tourBonusYear ?? 0) === state.year ? 1.5 : 1;

  if (option === 'court') {
    const fee = 30;
    if (state.silver < fee) return no(`进京打点要 ${fee} 银，还差 ${fee - state.silver}。`);
    state.silver -= fee;
    const topActors = roster.filter((actor) => actor.grade === '上').length;
    const chance = Math.min(0.85, 0.45 + 0.15 * topActors + 0.05 * (level - 2));
    const roll = industryRoll(`troupe:court:${state.year}`);
    extra.tourOption = 'court';
    extra.tourYear = state.year;
    extra.lastTourYear = state.year;
    extra.tourStreak = (extra.tourStreak ?? 0) + 1;
    if (roll < chance) {
      const reward = Math.round(80 * tourBonus);
      applyResourceDelta(state, { silver: reward, influence: 6 });
      extra.lastTourIncome = reward;
      extra.lastTourIncomeYear = state.year;
      state.eventHistory.unshift(`第${state.year}年，同庆班进京献艺，堂上一声「好」压过了满场锣鼓。`);
      return ok(`献艺京城成了：势力 +6，赏银 ${reward}。`);
    }
    applyResourceDelta(state, { influence: -2 });
    extra.lastTourIncome = 0;
    extra.lastTourIncomeYear = state.year;
    state.eventHistory.unshift(`第${state.year}年，同庆班进京献艺，被别的班子压了一头，打点的银子打了水漂。`);
    return ok('京城这趟没唱出名堂：势力 −2，打点 30 银不退。');
  }

  if (option === 'hall') {
    extra.tourOption = 'hall';
    extra.tourYear = state.year;
    extra.lastTourYear = state.year;
    extra.tourStreak = (extra.tourStreak ?? 0) + 1;
    extra.lastTourIncome = 0;
    extra.lastTourIncomeYear = state.year;
    if (state.household) {
      state.household.harmony = Math.max(0, Math.min(100, (state.household.harmony ?? 68) + 3));
    }
    // 家风势力加成统一读常量表：只有「体面」（系数 ≥ 1.1）在堂会上额外 +1，
    // 俭省 / 常例保持 0，行为与旧版完全一致。
    const styleInfluence = ECONOMY_STYLE_INFLUENCE[economyStyleOf(state)] >= 1.1 ? 1 : 0;
    if (styleInfluence) applyResourceDelta(state, { influence: styleInfluence });
    state.eventHistory.unshift(`第${state.year}年，同庆班进府唱了一场堂会，满堂笑语，宅里和气了不少。`);
    return ok(`堂会唱得热闹：和睦 +3${styleInfluence ? '，体面家风再添势力 +1' : ''}。`);
  }

  // 随商队远行：占两年，出发年与归来年的票房各打折一次，归来年岁末一次性结算。
  const cost = roster.length * 6;
  if (state.silver < cost) return no(`随商队远行的盘缠要 ${cost} 银，还差 ${cost - state.silver}。`);
  state.silver -= cost;
  extra.tourOption = 'caravan';
  extra.tourYear = state.year;
  extra.lastTourYear = state.year;
  extra.tourStreak = (extra.tourStreak ?? 0) + 1;
  extra.caravanYear = state.year;
  extra.caravanReturnYear = state.year + 2;
  extra.lastTourIncome = 0;
  extra.lastTourIncomeYear = state.year;
  state.eventHistory.unshift(`第${state.year}年，同庆班跟着漕船走了，班主说秋后回来，回来时带了两匹缎子和一身风尘。`);
  return ok('班底随商队走了，要两年才回得来。');
}

/**
 * 民间银号「专项抵押借款」（策划案 §6.6）。
 *
 * 与旧版三档定额最大的区别：钱不进自由银库，借来当场变成某项产业的一级。
 * 这样既救得了急，又不可能被玩家拿去套投资、滚成复利。
 */
export const LOAN_TERM_YEARS = 2;
/** 到期应还 = 本金 × 1.30（年息一成五单利，两年）。 */
export const LOAN_TOTAL_RATE = 0.3;

/** 借款额度：min(400, 200 + 产业总等级 × 15)。 */
export function loanCreditLimit(state: FamilyState): number {
  return Math.min(400, 200 + totalIndustryLevels(state) * 15);
}

export interface LoanOffer {
  key: IndustryKey;
  /** upgrade = 升一级；recover = 1 级重整回 2 级。 */
  mode: 'upgrade' | 'recover';
  /** 这一步总共要花多少银。 */
  cost: number;
  /** 银号肯出的部分。 */
  credit: number;
  /** 家里还得自掏的部分。 */
  selfPay: number;
}

/** 某项产业「借钱办下来」要花多少；办不了返回 undefined。 */
function loanCostOf(state: FamilyState, key: IndustryKey, mode: 'upgrade' | 'recover'): number | undefined {
  const definition = INDUSTRY_DEFS[key];
  const industry = state.industries[key];
  if (!definition || !industry) return undefined;
  if (industry.level >= industry.maxLevel) return undefined;
  if (mode === 'recover') {
    if (industry.level !== 1) return undefined;
    return industryRecoveryCost(key);
  }
  if (industry.level < 1) return undefined;
  return industry.upgradeCost + industry.level * 40;
}

/**
 * 列出眼下能借钱办成的事。
 * 只留「银号出得起、家里也凑得出自付额」的项，避免列表里全是点了就失败的按钮。
 */
export function loanOffers(state: FamilyState): LoanOffer[] {
  if (declineStageOf(state) < 1) return [];
  if (state.loan && state.loan.principal > 0) return [];
  const limit = loanCreditLimit(state);
  const keys = Object.keys(INDUSTRY_DEFS) as IndustryKey[];
  const offers: LoanOffer[] = [];
  keys.forEach((key) => {
    (['upgrade', 'recover'] as const).forEach((mode) => {
      const cost = loanCostOf(state, key, mode);
      if (cost === undefined) return;
      const credit = Math.min(limit, cost);
      const selfPay = cost - credit;
      if (selfPay > state.silver) return;
      offers.push({ key, mode, cost, credit, selfPay });
    });
  });
  return offers;
}

export function takeLoan(state: FamilyState, key: IndustryKey, mode: 'upgrade' | 'recover'): IndustryActionResult {
  if (state.loan && state.loan.principal > 0) return no('旧账未清，银号不肯再借。');
  if (declineStageOf(state) < 1) return no('家里还没到揭不开锅的地步，银号不认这笔押。');
  const definition = INDUSTRY_DEFS[key];
  const industry = state.industries[key];
  if (!definition || !industry) return no('产业不存在。');
  const cost = loanCostOf(state, key, mode);
  if (cost === undefined) {
    return no(mode === 'recover' ? `${industry.name}不是停在 1 级，无需重整。` : `${industry.name}眼下办不了抵押。`);
  }
  const credit = Math.min(loanCreditLimit(state), cost);
  const selfPay = cost - credit;
  if (state.silver < selfPay) return no(`这一项要自掏 ${selfPay} 银，家里还差 ${selfPay - state.silver}。`);
  // 钱直接变成产业：不经过自由银库，因此无法被挪去投资。
  state.silver -= selfPay;
  industry.level += 1;
  applyResourceDelta(state, { influence: mode === 'recover' ? 3 : industry.level === 1 ? 8 : 4 });
  state.loan = {
    principal: credit,
    takenYear: state.year,
    dueYear: state.year + LOAN_TERM_YEARS,
    rate: LOAN_TOTAL_RATE,
  };
  const due = Math.floor(credit * (1 + LOAN_TOTAL_RATE));
  state.eventHistory.unshift(
    `第${state.year}年，拿${industry.name}作抵，向银号借用 ${credit} 银${selfPay > 0 ? `，自添 ${selfPay}` : ''}，${industry.name}升到 ${industry.level} 级；第 ${state.year + LOAN_TERM_YEARS} 年应还 ${due} 银。`,
  );
  return ok(`${industry.name}升至 ${industry.level} 级：银号出 ${credit} 银${selfPay > 0 ? `，自添 ${selfPay}` : ''}。第 ${state.year + LOAN_TERM_YEARS} 年还本息 ${due} 银。`);
}

export function repayLoan(state: FamilyState): IndustryActionResult {
  const loan = state.loan;
  if (!loan) return no('眼下没有欠账。');
  const due = Math.floor(loan.principal * (1 + loan.rate));
  if (state.silver < due) return no(`还清需 ${due} 银，还差 ${due - state.silver}。`);
  state.silver -= due;
  state.loan = undefined;
  applyResourceDelta(state, { influence: 2 });
  state.eventHistory.unshift(`第${state.year}年，提前还清银号本息 ${due} 银，信誉更佳。`);
  return ok(`本息 ${due} 银一次结清，势力 +2。`);
}

/** 提前转让投资：持有满 1 年才能转，回收率 55% 起，每多持一年 +10%，封顶 85%。 */
export function transferInvestment(state: FamilyState, holdingId: string): IndustryActionResult {
  const holdings = state.investments ?? [];
  const holding = holdings.find((item) => item.id === holdingId);
  if (!holding) return no('没有这笔投资。');
  const heldYears = state.year - holding.purchasedYear;
  const value = investmentTransferValue(holding.principal, heldYears, holding.dueYear - holding.purchasedYear);
  if (value <= 0) return no('持有不满一年，转让只会白折本钱。');
  state.investments = holdings.filter((item) => item.id !== holdingId);
  applyResourceDelta(state, { silver: value });
  state.eventHistory.unshift(`第${state.year}年，「${holding.name}」提前转让，回收 ${value} 银。`);
  return ok(`「${holding.name}」转让给旁人，回收 ${value} 银（本金 ${holding.principal}）。`);
}

/** 到期款：一次取回。 */
export function claimPendingPayout(state: FamilyState, payoutId: string): IndustryActionResult {
  const list = state.pendingInvestmentPayouts ?? [];
  const payout = list.find((item) => item.id === payoutId);
  if (!payout) return no('没有这笔到期的款项。');
  state.pendingInvestmentPayouts = list.filter((item) => item.id !== payoutId);
  applyResourceDelta(state, { silver: payout.amount });
  state.eventHistory.unshift(`第${state.year}年，「${payout.optionName}」到期，取回 ${payout.amount} 银。`);
  return ok(`取回 ${payout.amount} 银。`);
}

/** 到期款：转年金。 */
export function convertPendingToAnnuity(state: FamilyState, payoutId: string): IndustryActionResult {
  const list = state.pendingInvestmentPayouts ?? [];
  const payout = list.find((item) => item.id === payoutId);
  if (!payout) return no('没有这笔到期的款项。');
  const years = annuityYearsFor(5);
  const yearly = Math.max(1, Math.floor(payout.amount / years));
  state.pendingInvestmentPayouts = list.filter((item) => item.id !== payoutId);
  state.annuities = [
    ...(state.annuities ?? []),
    { id: `annuity-${state.year}-${(state.annuities?.length ?? 0) + 1}`, yearly, remaining: years, startYear: state.year },
  ].slice(-6);
  state.eventHistory.unshift(`第${state.year}年，「${payout.optionName}」转为年金，每年 ${yearly} 银，共 ${years} 年。`);
  return ok(`转为年金：每年 ${yearly} 银，连领 ${years} 年。`);
}

/** 产业页用：某产业本年预估收入与倍率。 */
export function industryForecast(state: FamilyState, key: IndustryKey): {
  level: number;
  buildName: string;
  branchCap: number;
  branchCount: number;
  policy: string;
  holdingCap: number;
} {
  const build = currentBuildOf(state, key);
  return {
    level: levelOf(state, key),
    buildName: build?.name ?? '未改造',
    branchCap: branchCapOf(state, key),
    branchCount: branchCountOf(state, key),
    policy: policyOf(state, key),
    holdingCap: investmentHoldingCap(state),
  };
}

/** 家学点数落点提示：商贾每 60 点解锁一档分号/持仓。 */
export function commerceTierOf(state: FamilyState): number {
  return Math.floor((state.household?.stylePoints?.商贾 ?? 0) / 60);
}

/** 给 UI 用的改造候选列表。 */
export function buildOptionsOf(key: IndustryKey): { id: string; name: string; cost: number; desc: string }[] {
  return (INDUSTRY_BUILDS[key] ?? []).map((build) => ({
    id: build.id,
    name: build.name,
    cost: build.cost,
    desc: build.desc,
  }));
}

export function hasAnyBuildOption(key: IndustryKey): boolean {
  return (INDUSTRY_BUILDS[key]?.length ?? 0) > 0;
}

/** 供外部：把一次性家学点加到某个方向上。 */
export function grantStylePoints(state: FamilyState, key: StyleKey, amount: number): void {
  addStylePoints(state, key, amount);
}
