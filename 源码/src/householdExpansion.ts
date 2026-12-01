import {
  ALLOWANCE_LEVELS,
  STYLE_KEYS,
  addStylePoints,
  applyResourceDelta,
  concubineCount,
  eligibleHeirs,
  getMember,
  globalActionPowerOf,
  houseUpbringingBonus,
  livingMembers,
  spendGlobalActionPower,
  stableRoll,
  styleLevelOf,
  upbringingFitMult,
  type BranchFamily,
  type FamilyMember,
  type FamilyState,
  type HouseholdProfile,
  type HouseholdRole,
  type StyleKey,
} from './data';

export type HouseholdNodeId = '正院' | '东西厢' | '书房' | '内库' | '花园/偏厅';

export interface HouseholdChoice {
  id: string;
  label: string;
  detail: string;
  /** 需要从内库支出的银钱；缺省表示不直接花银。 */
  silverCost?: number;
}

export interface HouseholdEventDef {
  id: string;
  node: HouseholdNodeId;
  title: string;
  body: string;
  when: (state: FamilyState) => boolean;
  choices: HouseholdChoice[];
}

export interface HouseholdResult {
  ok: boolean;
  message: string;
}

function clamp(value: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, Math.round(value)));
}

function head(state: FamilyState): FamilyMember | undefined {
  const member = getMember(state, state.currentHeadId);
  return member && member.alive && !member.departed && !member.inPalace ? member : undefined;
}

function wife(state: FamilyState): FamilyMember | undefined {
  const currentHead = head(state);
  if (!currentHead) return undefined;
  const spouse = getMember(state, currentHead.spouseId);
  return spouse && spouse.alive && !spouse.departed && !spouse.inPalace
    && (spouse.householdRole === '正室' || spouse.role === '正室')
    ? spouse
    : undefined;
}

function roleOf(member: FamilyMember, state: FamilyState): HouseholdRole {
  if (member.householdRole === '正室' || member.role === '正室') return '正室';
  if (member.householdRole === '妾室') return '妾室';
  const currentHead = head(state);
  if (currentHead && member.parentsIds?.includes(currentHead.id)) return '子女';
  return '其他';
}

function profile(state: FamilyState, member: FamilyMember): HouseholdProfile {
  const household = state.household!;
  const key = String(member.id);
  const role = roleOf(member, state);
  const existing = household.profiles[key];
  if (existing) {
    existing.householdRole = role;
    existing.allianceIds = existing.allianceIds.filter((id) => state.members.some((item) => item.id === id));
    // 名分（P2/P3 支线）：旧档缺失按身份兜底，已有值不动。
    if (!Number.isFinite(existing.prestige)) {
      existing.prestige = role === '正室' ? 65 : role === '妾室' ? 35 : role === '子女' ? 30 : 40;
    }
    return existing;
  }
  const created: HouseholdProfile = {
    memberId: member.id,
    householdRole: role,
    affection: clamp(42 + Math.round(member.morality * 0.16)),
    trust: clamp(38 + Math.round(member.insight * 0.18)),
    grievance: clamp(Math.max(0, 58 - member.morality)),
    allianceIds: [],
    prestige: role === '正室' ? 65 : role === '妾室' ? 35 : role === '子女' ? 30 : 40,
  };
  household.profiles[key] = created;
  return created;
}

export function syncHouseholdProfiles(state: FamilyState): void {
  if (!state.household) return;
  livingMembers(state).forEach((member) => profile(state, member));
  const livingIds = new Set(livingMembers(state).map((member) => String(member.id)));
  Object.keys(state.household.profiles).forEach((key) => {
    if (!livingIds.has(key)) delete state.household!.profiles[key];
  });
}

export function householdUnlockIfEligible(state: FamilyState): boolean {
  const household = state.household;
  if (!household) return false;
  const formalMarriage = state.members.some((member) =>
    member.alive
    && (member.householdRole === '正室' || member.role === '正室')
    && member.spouseId !== null,
  );
  const twoInHome = livingMembers(state).filter((member) => !member.inPalace).length >= 2;
  if (!household.unlocked && (formalMarriage || (twoInHome && Boolean(state.houseRule)))) {
    household.unlocked = true;
    state.eventHistory.unshift(`第${state.year}年，大宅家事簿开启，妻妾、子女与家产从此各有牵连。`);
  }
  return household.unlocked;
}

export function canAccessHousehold(state: FamilyState): { ok: boolean; message: string } {
  if (!state.household || !state.household.unlocked) {
    return { ok: false, message: '家族尚未完成正式婚配或形成可治理的家产，大宅专属地图还未开启。' };
  }
  return { ok: true, message: '' };
}

export function householdPressureOf(state: FamilyState): number {
  const women = livingMembers(state).filter((member) => member.householdRole === '妾室');
  const children = livingMembers(state).filter((member) => roleOf(member, state) === '子女' && member.age < state.adultAge);
  const heirs = eligibleHeirs(state).filter((member) => member.age >= state.adultAge && !member.inPalace);
  const resourcePressure = state.silver < 30 ? 12 : state.silver < 80 ? 7 : state.silver < 160 ? 3 : 0;
  const inheritancePressure = heirs.length >= 2 ? 8 : 0;
  const currentWife = wife(state);
  const wifeGovernance = currentWife
    ? Math.round((currentWife.morality * 0.3 + currentWife.insight * 0.35 + currentWife.culture * 0.15) / 4)
    : 0;
  const houseRuleBuffer = state.houseRule ? 5 : 0;
  const stewardBuffer = Math.min(8, Math.floor((state.industries.shop?.level ?? 0) / 2));
  return clamp(
    Math.max(0, women.length - 2) * 12
      + children.length * 2
      + inheritancePressure
      + resourcePressure
      - wifeGovernance
      - houseRuleBuffer
      - stewardBuffer,
  );
}

export function householdPressureLabel(value: number): string {
  if (value >= 75) return '失序';
  if (value >= 50) return '家宅不宁';
  if (value >= 25) return '暗潮';
  return '安稳';
}

function adjustProfile(state: FamilyState, memberId: number | undefined, patch: Partial<Pick<HouseholdProfile, 'affection' | 'trust' | 'grievance'>>): void {
  if (!memberId) return;
  // 面板传的是数字 id，但存档回读/调试调用可能给字符串，这里统一归一再查。
  const member = getMember(state, Number(memberId));
  if (!member) return;
  const target = profile(state, member);
  if (patch.affection !== undefined) target.affection = clamp(target.affection + patch.affection);
  if (patch.trust !== undefined) target.trust = clamp(target.trust + patch.trust);
  if (patch.grievance !== undefined) target.grievance = clamp(target.grievance + patch.grievance);
  target.lastHouseholdEventYear = state.year;
}

function addConsequence(state: FamilyState, id: string, dueYear: number, text: string, patch: { silver?: number; harmony?: number; householdPressure?: number; memberId?: number; memberMorality?: number; memberCulture?: number; memberInsight?: number; influence?: number } = {}): void {
  state.household!.pendingConsequences.push({ id, dueYear, text, ...patch });
}

function applyConsequences(state: FamilyState): string[] {
  const household = state.household!;
  const due = household.pendingConsequences.filter((item) => item.dueYear <= state.year);
  household.pendingConsequences = household.pendingConsequences.filter((item) => item.dueYear > state.year);
  const lines: string[] = [];
  due.forEach((item) => {
    applyResourceDelta(state, { silver: item.silver ?? 0 });
    household.harmony = clamp(household.harmony + (item.harmony ?? 0));
    household.householdPressure = clamp(household.householdPressure + (item.householdPressure ?? 0));
    const member = item.memberId ? getMember(state, item.memberId) : undefined;
    if (member) {
      if (item.memberMorality) member.morality = clamp(member.morality + item.memberMorality, 0, 999);
      if (item.memberCulture) member.culture = clamp(member.culture + item.memberCulture, 0, 999);
      if (item.memberInsight) member.insight = clamp(member.insight + item.memberInsight, 0, 999);
    }
    if (item.influence) applyResourceDelta(state, { influence: item.influence });
    state.eventHistory.unshift(`第${state.year}年，后宅后续：${item.text}`);
    lines.push(item.text);
  });
  return lines;
}

/** 月例档位归一：非法值一律回退 '中'。 */
function allowanceOf(profile: HouseholdProfile | undefined): '俭' | '中' | '丰' {
  return profile?.allowance === '俭' || profile?.allowance === '丰' ? profile.allowance : '中';
}

function allowanceCost(level: '俭' | '中' | '丰'): number {
  return ALLOWANCE_LEVELS[level].cost;
}

/** 每年结算月例：按正室→妾室顺序逐人支付；银不足的记欠发（怨气+8/压力+6），连续 2 年触发 H21。 */
function settleAllowances(state: FamilyState): string[] {
  const household = state.household!;
  const lines: string[] = [];
  const payees = Object.values(household.profiles)
    .filter((p) => state.members.some((m) => m.id === p.memberId && m.alive && !m.departed && !m.inPalace))
    .sort((a, b) => (a.householdRole === '正室' ? 0 : 1) - (b.householdRole === '正室' ? 0 : 1));
  let unpaid = 0;
  for (const p of payees) {
    const level = allowanceOf(p);
    const cost = allowanceCost(level);
    const def = ALLOWANCE_LEVELS[level];
    if (state.silver >= cost) {
      state.silver -= cost;
      household.householdPressure = clamp(household.householdPressure + def.pressure);
      adjustProfile(state, p.memberId, { grievance: def.grievance, affection: def.affection });
    } else {
      unpaid += 1;
      adjustProfile(state, p.memberId, { grievance: 8 });
      household.householdPressure = clamp(household.householdPressure + 6);
      const member = getMember(state, p.memberId);
      if (member) lines.push(`${member.name}的月例未能如数发放，怨气难平。`);
    }
  }
  if (unpaid > 0) household.unpaidAllowanceYears = (household.unpaidAllowanceYears ?? 0) + 1;
  else household.unpaidAllowanceYears = 0;
  return lines;
}

/** 月例失衡护栏（模拟定稿）：总额 > 产银产业年入 40%（年入 ≥100 才判定）→ 压力 +8 + 提示。 */
function allowanceOverflowCheck(state: FamilyState): string[] {
  const household = state.household!;
  const total = Object.values(household.profiles)
    .filter((p) => state.members.some((m) => m.id === p.memberId && m.alive && !m.departed && !m.inPalace))
    .reduce((sum, p) => sum + allowanceCost(allowanceOf(p)), 0);
  const income = Object.values(state.industries)
    .reduce((sum, ind) => sum + ind.level * ind.annualIncome, 0);
  if (income >= 100 && total > income * 0.4) {
    household.householdPressure = clamp(household.householdPressure + 8);
    return [`月例总额 ${total} 银超过家业年入四成，用度失衡，家中上下都看得见。`];
  }
  return [];
}

/** 待兑现账本揭晓（钩子1）：到 revealYear 的条目进报告【旧账】并写编年史文案源。 */
function revealDuePromises(state: FamilyState): string[] {
  const household = state.household!;
  const due = household.pendingPromises.filter((p) => p.revealYear <= state.year && !p.settled);
  if (!due.length) return [];
  due.forEach((p) => { p.settled = true; });
  const payloads = due.map((p) => p.payload);
  state.eventHistory.unshift(`第${state.year}年，家族史回望：${payloads.join('；')}`);
  return payloads.map((payload) => `家族史回望：${payload}`);
}

const HOUSEHOLD_EVENTS: HouseholdEventDef[] = [
  {
    id: 'household-expense',
    node: '内库',
    title: '家用失衡',
    body: '月例、嫁妆、人情与下人用度在同一季里撞到了一处。账面还没有彻底失控，但每个人都认为自己的那一份不能再减。',
    when: (state) => concubineCount(state) >= 3 || state.silver < 80,
    choices: [
      { id: 'pay', label: '补足本季家用', detail: '从内库支出 18 银，降低压力并让家中成员相信家主没有失约。', silverCost: 18 },
      { id: 'cut', label: '按规削减开支', detail: '不花钱，但会增加怨气；若已有家规，伤害较小。' },
      { id: 'wife', label: '交由正室核定', detail: '花 6 银请正室调动管事与账房，兼顾账面与体面；授权会提高她的权威。', silverCost: 6 },
    ],
  },
  {
    id: 'child-favoritism',
    node: '书房',
    title: '子女偏爱',
    body: '书房里有人拿到了更好的先生与纸墨，其他孩子没有立刻争吵，却开始把“谁更受看重”当成了日后站队的理由。',
    when: (state) => eligibleHeirs(state).length >= 2 || livingMembers(state).filter((member) => roleOf(member, state) === '子女').length >= 2,
    choices: [
      { id: 'equal', label: '一视同仁补齐教养', detail: '消耗 12 银，让兄弟姐妹的信任更稳，但没有人获得额外优势。', silverCost: 12 },
      { id: 'heir', label: '集中培养最合适的继承人', detail: '花 8 银添置先生与纸墨，继承准备更快，未被选中的孩子会留下明确记忆。', silverCost: 8 },
      { id: 'wife', label: '让正室安排家塾', detail: '花 5 银请正室重新排定家塾，需要有在世正室，结果取决于她是否被家中信任。', silverCost: 5 },
      { id: 'defer', label: '暂缓处理（不花银钱）', detail: '内库见底时先压住这件事：不花银、不占行动力，但孩子们会各自记下这份沉默。' },
    ],
  },
  {
    id: 'status-dispute',
    node: '东西厢',
    title: '名分争议',
    body: '一件婚配与子女归属的旧事被重新提起。表面争的是座次，实际争的是谁能在家庭决策中被当作“有分量的人”。',
    when: (state) => concubineCount(state) >= 2 && (state.household?.householdPressure ?? 0) >= 25,
    choices: [
      { id: 'rules', label: '按名分与家规处理', detail: '短期平息争执；没有家规时会显得像临时偏袒。' },
      { id: 'mediate', label: '分别听取两边证词', detail: '花 8 银请可信管事查问，可能查出真正的账目或照料问题。', silverCost: 8 },
      { id: 'public', label: '当众裁定一方', detail: '花 12 银请族中长辈见证，立即安静下来，但被裁的一方会长期记住这次羞辱。', silverCost: 12 },
    ],
  },
  {
    id: 'wife-management',
    node: '正院',
    title: '正室管家',
    body: '正室已经替家中挡下几次琐碎冲突，也因此开始要求更明确的授权。给她权力能提高效率，也会让家主必须接受她的判断。',
    when: (state) => Boolean(wife(state)),
    choices: [
      { id: 'delegate', label: '正式交由正室管家', detail: '花 10 银整顿月例与下人名册，提高治理能力与和气；若她信任家主，也会主动保护孩子与账目。', silverCost: 10 },
      { id: 'review', label: '家主亲自复核', detail: '花 6 银请账房逐项复核，保留最终决定权；正室若长期不被信任，会减少主动行动。', silverCost: 6 },
      { id: 'steward', label: '请管事分担事务', detail: '花 16 银雇请可靠管事，降低接触冲突的频率；管事能力不足时可能留下隐瞒账。', silverCost: 16 },
      { id: 'defer', label: '暂缓授权（不花银钱）', detail: '先不表态：不花银、不占行动力，但正室会觉得自己被搁在门外。' },
    ],
  },
  {
    id: 'concubine-alliance',
    node: '东西厢',
    title: '妾室结盟',
    body: '两名妾室因子女与外家往来走得太近。她们未必是在谋害谁，但联盟会让资源分配和继承安排变得更难拆分。',
    when: (state) => concubineCount(state) >= 2,
    choices: [
      { id: 'separate', label: '调整居所与差事', detail: '花 8 银重新安置两房，减少日常摩擦；关系会变淡，长期更难互相照应。', silverCost: 8 },
      { id: 'allow', label: '允许她们共同照料孩子', detail: '花 10 银补充共同用度与乳母，信任足够时能形成互助，信任不足时反会扩大流言。', silverCost: 10 },
      { id: 'ask', label: '分别问话查清动机', detail: '花 6 银请可靠下人分头查问，看清她们是为安全感、子女还是利益结盟，再决定是否干预。', silverCost: 6 },
      { id: 'defer', label: '暂不干预（不花银钱）', detail: '先由她们自行往来：不花银、不占行动力，但两房的结盟会更深一层。' },
    ],
  },
  {
    id: 'rumor',
    node: '花园/偏厅' as HouseholdNodeId,
    title: '流言与误会',
    body: '偏厅里传出一条关于私房与外家往来的消息。没有证据时先处置谁，往往比流言本身更能决定家中的信任。',
    when: (state) => (state.household?.householdPressure ?? 0) >= 25,
    choices: [
      { id: 'verify', label: '先查账与问证', detail: '花 10 银请账房与管事核对，尽量不伤无辜者；查到真相后才决定是否追责。', silverCost: 10 },
      { id: 'scold', label: '先严厉训斥', detail: '立刻压住表面喧闹，但错误判断会留下长期怨气。' },
      { id: 'wait', label: '暂缓裁断', detail: '避免误伤，短期内流言会继续影响家宅气氛。' },
    ],
  },
  {
    id: 'illness-care',
    node: '正院',
    title: '病中照料',
    body: '家中有人抱恙，病本身并不复杂，复杂的是谁愿意放下自己的事去照料，谁又会把照料记成一笔人情。',
    when: (state) => livingMembers(state).some((member) => member.sickUntilYear === state.year),
    choices: [
      { id: 'medicine', label: '动用药材照料', detail: '消耗 1 药材，降低病中损耗，也让病人记住家族没有放弃他。' },
      { id: 'wife', label: '请正室统筹照料', detail: '花 8 银调动乳母、医者与轮值，正室治理能力与病人信任共同决定结果。', silverCost: 8 },
      { id: 'separate', label: '各房自行照料', detail: '不额外消耗资源，但容易让病人感到自己被分出去。' },
    ],
  },
  {
    id: 'inheritance-prep',
    node: '书房',
    title: '继承预案',
    body: '成年子女已经多到不能只靠“日后再说”维持秩序。提前立规会让规则清楚，却也会让没有被选中的孩子提前感到失落。',
    when: (state) => eligibleHeirs(state).filter((member) => member.age >= state.adultAge).length >= 2,
    choices: [
      { id: 'appoint', label: '公布继承原则', detail: '花 15 银请族老与账房共同立约，降低未来突发争执；未被优先考虑者会记住家主的取舍。', silverCost: 15 },
      { id: 'observe', label: '继续考察子女', detail: '保留弹性，但家中会把沉默理解成不同的希望。' },
      { id: 'teach', label: '让所有人参与家业', detail: '消耗 10 银安排差事与教育，降低单一继承人的压力。', silverCost: 10 },
    ],
  },
  {
    id: 'allowance-disparity',
    node: '内库',
    title: '月例不均',
    body: '几房人的月例在账上差出了明显的高低。钱本身不算多，但拿到少的那一份的人，会把这点差别记成自己在家的地位。',
    when: (state) => {
      const profs = Object.values(state.household?.profiles ?? {})
        .filter((p) => state.members.some((m) => m.id === p.memberId && m.alive && !m.departed));
      if (profs.length < 2) return false;
      const costs = profs.map((p) => allowanceCost(allowanceOf(p)));
      return Math.max(...costs) - Math.min(...costs) >= 8;
    },
    choices: [
      { id: 'level-up', label: '补平至最高档', detail: '花 20 银把差额补齐，月例不再有台阶，家中怨气回落。', silverCost: 20 },
      { id: 'keep', label: '维持现状', detail: '不额外花钱，但拿到少一份的人会把这点差别记成自己在家的地位。' },
      { id: 'ledger', label: '公开账目', detail: '花 6 银请账房公开月例条目，说明差异来由，减少猜疑。', silverCost: 6 },
    ],
  },
  {
    id: 'treasury-shortfall',
    node: '内库',
    title: '内库亏空',
    body: '月例连续两年发不全，内库账上出现了一个没人愿意先提的窟窿。下人们开始私下议论，当家的人不能装作没看见。',
    when: (state) => (state.household?.unpaidAllowanceYears ?? 0) >= 2,
    choices: [
      { id: 'pawn', label: '动用私房补发', detail: '动用内库私房 40 银补足欠额，家宅暂时稳住，但家底明显变薄。', silverCost: 40 },
      { id: 'trim', label: '削减月例标准', detail: '把全宅月例降一档，账面立刻平衡，各房会把这次削减记在心上。' },
      { id: 'sell', label: '变卖一项产业应急', detail: '变卖最低级产银产业换 60 银，补足亏空并留下一笔周转。' },
    ],
  },
  {
    id: 'child-rebellion',
    node: '书房',
    title: '叛逆期',
    body: '家中孩子到了不服管的年纪。课业压得越紧，他们越觉得读书是替别人读的——尤其是那份月例还很优厚的时候。',
    when: (state) => {
      const candidates = upbringingChildren(state);
      const target = candidates.find((member) =>
        (member.upbringing ?? 0) >= 60
        && allowanceOf(profile(state, member)) === '丰');
      if (!target) return false;
      // 不契合（异相轨道与分工不符）+ 丰月例：厌学翻倍，20% → 40%。
      const rebellious = upbringingFitMult(state, target) <= 0.8 ? 0.4 : 0.2;
      return stableRoll(state.year, target.id, 41) < rebellious;
    },
    choices: [
      { id: 'strict', label: '严加管教', detail: '课业压得更紧，教养进益，孩子会记下这份严苛。' },
      { id: 'switch', label: '换一条路重学', detail: '花 10 银换方向重开蒙，旧课业作废，孩子反而愿意学。', silverCost: 10 },
      { id: 'letgo', label: '暂且放养', detail: '不再管束，孩子自在了，家宅的压力会多记一分。' },
    ],
  },
  {
    id: 'concubine-rivalry',
    node: '东西厢',
    title: '妾室争宠',
    body: '两位妾室的宠爱与月例都拉开了明显差距。被冷落的那一位不再只是心里不痛快——她开始当着下人的面计较，宅里的气氛跟着紧绷起来。',
    when: (state) => {
      const concubines = concubineProfiles(state);
      if (concubines.length < 2) return false;
      const affections = concubines.map((c) => c.profile.affection);
      const allowanceRanks = concubines.map((c) => (c.profile.allowance === '丰' ? 2 : c.profile.allowance === '中' ? 1 : 0));
      return Math.max(...affections) - Math.min(...affections) >= 20
        && Math.max(...allowanceRanks) - Math.min(...allowanceRanks) >= 1;
    },
    choices: [
      { id: 'gift-both', label: '各赐一份体面', detail: '花 18 银给两房各添一份赏赐，宠爱各涨 4，暂时压住风波。', silverCost: 18 },
      { id: 'favor-one', label: '独宠优者', detail: '不花钱。被偏爱的那一位宠爱 +10，另一位怨气 +12；若她有盟友，盟友怨气再 +6。' },
      { id: 'rotate', label: '定下轮值', detail: '花 8 银立轮值规矩，家宅压力 −5。', silverCost: 8 },
    ],
  },
  {
    id: 'private-hoard',
    node: '内库',
    title: '私房钱',
    body: '下人来报，有妾室瞒着账房攒了私房钱。银钱本身不大，但账外之财意味着她开始为自己留后路。',
    when: (state) => {
      const concubines = concubineProfiles(state);
      if (concubines.length < 1) return false;
      const anyAlliance = concubines.some((c) => c.profile.allianceIds.length > 0);
      return anyAlliance || styleLevelOf(state, '商贾') >= 1;
    },
    choices: [
      { id: 'seize', label: '查抄入库', detail: '把私房收进内库，得银 20~50；该妾怨气 +15，她的盟友怨气连带 +8。' },
      { id: 'tolerate', label: '默许不管', detail: '不追究。但账外之财会记成家宅压力 +4。' },
      { id: 'quota', label: '立定额私房', detail: '花 12 银立下规矩，每人月例外再给一笔定额，怨气 −5、压力 −3。', silverCost: 12 },
    ],
  },
  // ===== H9-H23：后宅系统补齐（2026-10-30）=====
  // 设计约束：每件事至少留一条 0 银出口；花钱的选项必须换回可追踪的收益，
  // 不花钱的出口一律记压力/怨气，避免中后期经济断层被家事二次放大。
  {
    id: 'tutor-conflict',
    node: '书房',
    title: '西席辞馆',
    body: '先生把一封信放在案上：束脩不算薄，族中孩子的资质也不算差，只是这半年里，他始终没能让家主说明白，究竟要教出什么样的人。',
    when: (state) => (state.household?.tutorUntilYear ?? 0) >= state.year && upbringingChildren(state).length > 0,
    choices: [
      { id: 'raise', label: '加束脩留人', detail: '再添 12 银续聘两年：诗礼家学 +4，承教孩子信任各 +2。', silverCost: 12 },
      { id: 'replace', label: '另请高明', detail: '花 18 银换一位更有名的先生，聘期重算三年：诗礼家学 +2，最弱的孩子教养 +3。', silverCost: 18 },
      { id: 'release', label: '好聚好散', detail: '不花银钱，西席解聘：此后孩子只靠开蒙与月例长进，压力 +5、孩子怨气 +3。' },
      { id: 'defer', label: '暂缓答复（不花银钱）', detail: '不占行动力，把信压在案上：压力 +3，孩子怨气 +2。' },
    ],
  },
  {
    id: 'dowry-dispute',
    node: '内库',
    title: '嫁妆归属',
    body: '一份当年随嫁入府的妆奁被重新摆到了账房桌上。按俗，它是女子的私产；按账，它早被算进了公中周转。两种说法都能找出老例子。',
    when: (state) => livingMembers(state).some((member) => member.gender === '女'
      && member.age >= state.adultAge
      && !member.inPalace
      && !member.departed),
    choices: [
      { id: 'return', label: '照单归还本人', detail: '从公中拨 15 银把妆奁补回她自持：压力 −4、诗礼家学 +3，她信任 +8。', silverCost: 15 },
      { id: 'merge', label: '并入公账周转', detail: '不花银钱，账面立得银 25~40；本人怨气 +12、压力 +5。' },
      { id: 'ledger', label: '单独立册两清', detail: '花 6 银请账房另立嫁妆清册：管理权威 +5、压力 −4。', silverCost: 6 },
      { id: 'defer', label: '压后再议（不花银钱）', detail: '不占行动力，妆奁暂押账房：压力 +4，本人怨气 +5。' },
    ],
  },
  {
    id: 'kitchen-corruption',
    node: '内库',
    title: '厨下回扣',
    body: '采买的账目比市价总高出两成，中间那两成去了哪里，灶上的人心里都有数。这种事历来不算大错，只看当家的人愿不愿意把手伸进去。',
    when: (state) => livingMembers(state).length >= 4
      && ((state.industries.shop?.level ?? 0) >= 1 || state.silver >= 60),
    choices: [
      { id: 'audit', label: '逐笔核对采买', detail: '花 6 银请账房对市价，追回 12~28 银：管理权威 +5、压力 −5。', silverCost: 6 },
      { id: 'replace', label: '换掉采买管事', detail: '花 10 银另雇老实人重立规矩：压力 −6、商贾家学 +3。', silverCost: 10 },
      { id: 'ignore', label: '睁一只眼', detail: '不花银钱，回扣年复一年：明年内库少一笔银，压力 +3。' },
      { id: 'defer', label: '暂不追究（不花银钱）', detail: '不占行动力，灶上照旧；家中下人开始掂量家主到底知不知道。' },
    ],
  },
  {
    id: 'servant-flight',
    node: '东西厢',
    title: '下人逃籍',
    body: '节前夜里走了两个粗使丫鬟和一个跟班小厮。行囊很轻，只带走了该带的月钱——府里的日子已经让他们不想再讨价还价。',
    when: (state) => (state.household?.householdPressure ?? 0) >= 35 || state.silver < 40,
    choices: [
      { id: 'raise-wage', label: '加月钱稳住人心', detail: '花 14 银给下人涨一档月钱：压力 −8、和气 +4。', silverCost: 14 },
      { id: 'hunt', label: '派人追回', detail: '花 8 银托人寻回逃籍者：压力 −4，但其余下人信任 −3（这家不讲情面）。', silverCost: 8 },
      { id: 'let-go', label: '任其自去', detail: '不花银钱，压力 +6、管理权威 −3；往后府里的差事更没人愿意接。' },
      { id: 'defer', label: '暂不处置（不花银钱）', detail: '不占行动力，人去楼空；剩下的下人私下议论府里还能撑多久。' },
    ],
  },
  {
    id: 'clan-visit',
    node: '正院',
    title: '族老登门',
    body: '三位族老不请自来，先夸了夸孩子的字，又把话头转到祠堂修缮与族田分法上。他们要看的不是茶点，是这位家主还记不记得自己从哪一支出来。',
    when: (state) => state.influence >= 35 || livingMembers(state).length >= 6,
    choices: [
      { id: 'feast', label: '设宴并议族事', detail: '花 16 银款待留饭议事：势力 +4、权威 +7、压力 −4。', silverCost: 16 },
      { id: 'gift', label: '备程仪送客', detail: '花 8 银各送一份程仪，礼数不缺、话不深谈：势力 +2、权威 +2。', silverCost: 8 },
      { id: 'cold', label: '只按辈分叙礼', detail: '不花银钱，族中会觉得这家眼睛长在头顶：势力 −3、权威 −4、压力 +4。' },
      { id: 'defer', label: '称病不见（不花银钱）', detail: '不占行动力，族老在门房坐了半个时辰才走：权威 −3、压力 +3。' },
    ],
  },
  {
    id: 'ancestral-rite',
    node: '正院',
    title: '祠堂祭祖',
    body: '又到了开祠的日子。供品该摆几色、旁支该不该一并请来，这些年来第一次有人认真问起。问的人不是想省钱，是想知道这家还认不认规矩。',
    when: (state) => livingMembers(state).length >= 3,
    choices: [
      { id: 'grand', label: '备全牲大祭', detail: '花 22 银请乐、备三牲、开祠三日：诗礼家学 +8、和气 +6、权威 +6。', silverCost: 22 },
      { id: 'simple', label: '照旧例简祭', detail: '花 8 银按旧例供一桌：诗礼家学 +3、和气 +2。', silverCost: 8 },
      { id: 'skip', label: '今年从简', detail: '不花银钱，只在牌位前上一炷香：诗礼家学 +1，长辈怨气 +5、和气 −4。' },
      { id: 'defer', label: '改期再祭（不花银钱）', detail: '不占行动力，祠门未开：压力 +3，长辈怨气 +4。' },
    ],
  },
  {
    id: 'wet-nurse',
    node: '东西厢',
    title: '乳母之争',
    body: '两位乳母争着抱同一个孩子，一个说自己奶水足，一个说自己识得规矩。孩子的母亲坐在一边不说话，眼睛却一直盯着那两双手。',
    when: (state) => livingMembers(state).some((member) => roleOf(member, state) === '子女' && member.age < 6),
    choices: [
      { id: 'hire', label: '另聘一位老成乳母', detail: '花 12 银另聘：幼儿体魄 +2，生母信任 +5、和气 +4。', silverCost: 12 },
      { id: 'keep', label: '维持原样', detail: '不花银钱，两位乳母继续明争暗斗：压力 +3。' },
      { id: 'wife-assign', label: '交正室定夺', detail: '花 5 银请正室重排班次：权威 +4、压力 −4。', silverCost: 5 },
      { id: 'defer', label: '暂不定夺（不花银钱）', detail: '不占行动力，孩子两头抱：压力 +4。' },
    ],
  },
  {
    id: 'school-fee',
    node: '书房',
    title: '家塾束脩',
    body: '家塾的先生递来新一年的束脩单子，附了一句：今年添了两个孩子，讲席要不要分。账房在旁边等着家主开口。',
    when: (state) => upbringingChildren(state).length >= 2,
    choices: [
      { id: 'pay', label: '足额纳束脩', detail: '花 14 银请先生加讲席：承教孩子教养各 +4、诗礼家学 +3。', silverCost: 14 },
      { id: 'bargain', label: '与先生议价', detail: '花 8 银只添半席：教养 +2、诗礼家学 +1，先生心里记下一笔。', silverCost: 8 },
      { id: 'self', label: '家主亲自授课', detail: '不花银钱，腾出时间亲自教：诗礼家学 +2，压力 +3，孩子怨气 +3。' },
      { id: 'defer', label: '押后再议（不花银钱）', detail: '不占行动力，今年照旧一席：压力 +5，教养成长少一截。' },
    ],
  },
  {
    id: 'drunken-son',
    node: '花园/偏厅',
    title: '醉酒闯祸',
    body: '偏厅的酒席散到半夜，家中儿子醉后掀了邻桌，把一位外姓客人的袖子扯破了。事不算大，只是那位客人的表兄在县里当着差。',
    when: (state) => adultChildren(state).some((member) => member.gender === '男'),
    choices: [
      { id: 'compensate', label: '出面赔礼并补偿', detail: '花 20 银登门赔礼：压力 −6、权威 +3，儿子道德 +2、信任 +4。', silverCost: 20 },
      { id: 'punish', label: '家法处置', detail: '不花银钱，当众杖责：儿子怨气 +10、道德 +4，压力 −3。' },
      { id: 'cover', label: '压下去不外传', detail: '花 10 银封住消息：压力 +6；两年后若被翻出，官声与势力都要折损。', silverCost: 10 },
      { id: 'defer', label: '暂且不问（不花银钱）', detail: '不占行动力，事情搁着：压力 +6，儿子觉得父亲不会真管他。' },
    ],
  },
  {
    id: 'gambling-debt',
    node: '内库',
    title: '赌债上门',
    body: '三个短打汉子堵在侧门，手里捏着按了手印的借据。数目不算天文，但若传出去，这家从此在街面上抬不起头。',
    when: (state) => adultChildren(state).some((member) => member.gender === '男')
      && (state.household?.householdPressure ?? 0) >= 25,
    choices: [
      { id: 'repay', label: '如数偿还', detail: '花 30 银一次了断：压力 −8，欠债的儿子信任 +5，内库明显见薄。', silverCost: 30 },
      { id: 'negotiate', label: '压价分期', detail: '花 15 银先付一半并立字据：压力 −3；两年内债主还会再来一次。', silverCost: 15 },
      { id: 'refuse', label: '一概不认', detail: '不花银钱，把人赶走：压力 +8、势力 −3，街面上会传这家赖账。' },
      { id: 'defer', label: '避而不见（不花银钱）', detail: '不占行动力，侧门关着：压力 +6，债主改去茶馆讲这件事。' },
    ],
  },
  {
    id: 'marriage-pressure',
    node: '正院',
    title: '催婚逼嫁',
    body: '媒人第三次登门，家里那位到了年纪的儿女却把话说得很明白：宁可再等两年。长辈们已经在堂上坐了半个时辰，等他一句话。',
    when: (state) => unmarriedAdults(state).length > 0,
    choices: [
      { id: 'arrange', label: '托媒正式议亲', detail: '花 12 银请媒人上门：本房亲和 +6、压力 −3，议亲更顺。', silverCost: 12 },
      { id: 'postpone', label: '回绝媒人再等', detail: '不花银钱，本人怨气 −4、信任 +4；长辈怨气 +5、压力 +3。' },
      { id: 'force', label: '强行定下亲事', detail: '花 18 银下聘定亲：压力 −6、权威 +3，本人怨气 +12、信任 −8。', silverCost: 18 },
      { id: 'defer', label: '含糊应下（不花银钱）', detail: '不占行动力，既没答应也没回绝：压力 +4。' },
    ],
  },
  {
    id: 'dowager-intervention',
    node: '正院',
    title: '老夫人插手',
    body: '老夫人在正院坐了一下午，把最近几桩家事一件件数过，最后问了一句：这家里到底还是不是她说话算数的地方。',
    when: (state) => Boolean(eldestElder(state)) && Boolean(wife(state)),
    choices: [
      { id: 'respect', label: '请她主持中馈', detail: '不花银钱，权威 +7、压力 −7；正室觉得位置被人越过，信任 −6。' },
      { id: 'consult', label: '只请参议', detail: '花 6 银备一份补品送去，凡事先问一句：权威 +3，正室信任 +3。', silverCost: 6 },
      { id: 'decline', label: '婉言谢绝', detail: '不花银钱，权威 −4、压力 +5，长辈怨气 +8；但正室会记住家主替她挡了一次。' },
      { id: 'defer', label: '不表态（不花银钱）', detail: '不占行动力，把话头岔开：压力 +4，两边都不满意。' },
    ],
  },
  {
    id: 'illness-epidemic',
    node: '东西厢',
    title: '时疫入府',
    body: '先是西厢的两个孩子咳，接着是看门的老人。城里的医馆已经排到了门外，府里人开始把窗子关紧，谁也不敢先说话。',
    when: (state) => sickMembers(state).length >= 2,
    choices: [
      { id: 'quarantine', label: '分房隔离并动用药材', detail: '消耗 2 药材分房静养：病人体魄 +2、压力 −5、医道家学 +2。' },
      { id: 'doctor', label: '重金延医', detail: '花 20 银请城里名医逐人诊视：病人体魄 +4、医道家学 +4、和气 +3。', silverCost: 20 },
      { id: 'pray', label: '斋戒祈福', detail: '花 8 银斋戒三日：压力 −2、医道家学 +2，但病还是病。', silverCost: 8 },
      { id: 'defer', label: '暂不处置（不花银钱）', detail: '不占行动力，各房自己熬：压力 +8，病人身子更虚。' },
    ],
  },
  {
    id: 'sibling-feud',
    node: '书房',
    title: '兄弟阋墙',
    body: '两个成年的儿子在书房里争一份差事，话越说越硬，最后翻出了十年前的一件旧账。桌角的砚台已经裂了。',
    when: (state) => adultChildren(state).filter((member) => member.gender === '男').length >= 2,
    choices: [
      { id: 'separate-duties', label: '分派两处差事', detail: '花 10 银各给一处产业学做事：压力 −5，两人信任各 +3。', silverCost: 10 },
      { id: 'head-decide', label: '当场裁断', detail: '不花银钱，按长幼定下：压力 −4，落败一方怨气 +10。' },
      { id: 'elder', label: '请族老调停', detail: '花 8 银请族中长辈出面：权威 +3、压力 −7。', silverCost: 8 },
      { id: 'defer', label: '让两人自己了断（不花银钱）', detail: '不占行动力，兄弟各自回房：压力 +6，双方怨气各 +3。' },
    ],
  },
  {
    id: 'secret-letter',
    node: '花园/偏厅',
    title: '外家密信',
    body: '偏厅的花盆底下压着一封信，封口用的是外家的私记。信是写给府里某位妾室的，送信的人在门外等着回话。',
    when: (state) => concubineCount(state) >= 1 && (state.influence >= 50 || styleLevelOf(state, '商贾') >= 2),
    choices: [
      { id: 'read', label: '拆信查验', detail: '花 8 银打点送信人：势力 +2，那位妾室信任 −4、怨气 +5。', silverCost: 8 },
      { id: 'burn', label: '原样焚毁', detail: '不花银钱，把信烧了不问：压力 −2，那位妾室信任 +6（家主替她留了体面）。' },
      { id: 'reply', label: '代写回信', detail: '花 6 银顺水推舟：商贾家学 +3、势力 +3，外家从此欠这家一个人情。', silverCost: 6 },
      { id: 'defer', label: '假装未见（不花银钱）', detail: '不占行动力，信还在花盆底下：压力 +4。' },
    ],
  },
];

export function householdEvents(): HouseholdEventDef[] {
  return HOUSEHOLD_EVENTS;
}

export function householdEvent(state: FamilyState): HouseholdEventDef | undefined {
  const id = state.household?.activeEventIds[0];
  return id ? HOUSEHOLD_EVENTS.find((event) => event.id === id) : undefined;
}

function resolvedThisYear(resolvedEventIds: string[], year: number): boolean {
  return resolvedEventIds.some((id) => id.endsWith(`:${year}`));
}

function clearStaleHouseholdEvent(state: FamilyState): void {
  const household = state.household!;
  const event = householdEvent(state);
  if (!event || event.when(state)) return;
  household.activeEventIds = [];
  household.resolvedEventIds = [...household.resolvedEventIds, `${event.id}:${state.year}`].slice(-120);
  household.lastReport = `家事「${event.title}」暂缓后已随年景淡去，本年不再占用家主行动。`;
  state.eventHistory.unshift(`第${state.year}年，家事「${event.title}」未处理，随年景暂告一段落。`);
}

function chooseHouseholdEvent(state: FamilyState): void {
  const household = state.household!;
  if (household.activeEventIds.length) return;
  if (resolvedThisYear(household.resolvedEventIds, state.year)) return;
  const eligible = HOUSEHOLD_EVENTS.filter((event) =>
    event.when(state) && !household.resolvedEventIds.includes(`${event.id}:${state.year}`),
  );
  if (!eligible.length) return;
  // 一年只抽一条家事，若纯按序号取模，条件苛刻的家事（时疫、西席辞馆等）可能整局都抽不到。
  // 因此先把「本局还没出现过的家事」轮一遍，全部见过之后才回到常规轮转。
  const seenIds = new Set(household.resolvedEventIds.map((id) => id.split(':')[0]));
  const fresh = eligible.filter((event) => !seenIds.has(event.id));
  const candidates = fresh.length ? fresh : eligible;
  const index = (state.year + livingMembers(state).length + concubineCount(state)) % candidates.length;
  household.activeEventIds = [candidates[index].id];
}

export function prepareHouseholdYear(state: FamilyState): void {
  if (!state.household) return;
  householdUnlockIfEligible(state);
  if (!state.household.unlocked) return;
  syncHouseholdProfiles(state);
  const household = state.household;
  clearStaleHouseholdEvent(state);
  if (household.lastResolvedYear !== state.year) {
    household.annualActions = household.maxAnnualActions;
    // 新年度先根据人口、资源和家规建立基础压力，再叠加上一年度留下的后续影响。
    // 家事造成的压力偏移不能跨年被人口公式整年抹平，因此按半衰带到下一年（上限 +30 / 下限 −20）。
    const basePressure = householdPressureOf(state);
    const previousBase = household.pressureBase ?? basePressure;
    const residual = Math.round((household.householdPressure - previousBase) * 0.5);
    household.pressureBase = basePressure;
    household.householdPressure = clamp(basePressure + Math.max(-20, Math.min(30, residual)));
    const followUps = applyConsequences(state);
    const allowanceLines = settleAllowances(state);
    const overflowLines = allowanceOverflowCheck(state);
    const revealLines = revealDuePromises(state);
    const upbringingLines = settleUpbringing(state);
    // P1-宅斗+家学：年末结盟 → 双轨四状态 → 独宠追踪 → 家学四道年点。
    const allianceLines = settleAlliances(state);
    const dualTrackLines = settleDualTrack(state);
    const petLines = settlePetFavor(state);
    const styleLines = settleHouseholdStyle(state);
    // P2-分家：触发检查 → 旁支年度供奉/断供；P3-支线：自动开线 + 共治常驻。
    const branchLines = settleBranchFamilies(state);
    const storyLines = settleStorylines(state);
    if (household.splitStage === 'none' && splitTriggered(state)) {
      household.splitStage = 'ready';
      state.eventHistory.unshift(`第${state.year}年，后宅：两位成年子嗣并立、家业渐重，分家立约的时机到了。`);
      // 支线 C 早先记下的「承宗」意向，此刻才真正兑现：主家权威 +10。
      if (household.pendingSplitIntentMemberId != null) {
        household.managementAuthority = clamp(household.managementAuthority + 10);
        storyLines.push('先前承宗之意已定，分家立约开启，主家权威 +10');
        household.pendingSplitIntentMemberId = undefined;
      }
    }
    const combined = [
      ...followUps,
      ...allowanceLines,
      ...overflowLines,
      ...revealLines,
      ...upbringingLines,
      ...allianceLines,
      ...dualTrackLines,
      ...petLines,
      ...styleLines,
      ...branchLines,
      ...storyLines,
    ];
    household.lastReport = combined.length ? combined.join('；') : '本年家宅尚无延迟后果结算。';
    household.lastResolvedYear = state.year;
  }
  chooseHouseholdEvent(state);
}

// ===== P1-宅斗暗涌：结盟 / 双轨四状态 / 独宠连锁 =====

/** 在册妾室（在世、未离府）及其档案。 */
function concubineProfiles(state: FamilyState): Array<{ member: FamilyMember; profile: HouseholdProfile }> {
  if (!state.household) return [];
  return livingMembers(state)
    .filter((member) => member.householdRole === '妾室' && !member.inPalace && !member.departed)
    .map((member) => ({ member, profile: profile(state, member) }));
}

function memberProfile(state: FamilyState, memberId: number): HouseholdProfile | null {
  const member = getMember(state, memberId);
  if (!member) return null;
  return profile(state, member);
}

// ===== H9-H23 新增家事取人辅助（2026-10-30 补齐）=====

/** 在府成年子女（不分性别，含庶出）：嫁妆、催婚、兄弟阋墙等家事取人用。 */
function adultChildren(state: FamilyState): FamilyMember[] {
  return livingMembers(state)
    .filter((member) => roleOf(member, state) === '子女'
      && member.age >= state.adultAge
      && !member.inPalace
      && !member.departed)
    .sort((a, b) => b.age - a.age);
}

/** 在府未婚成年子女：催婚逼嫁取人用。 */
function unmarriedAdults(state: FamilyState): FamilyMember[] {
  return adultChildren(state).filter((member) => !member.spouseId);
}

/** 在世长辈（非家主、年过六旬）：老夫人插手取人用。 */
function eldestElder(state: FamilyState): FamilyMember | undefined {
  const currentHead = head(state);
  return livingMembers(state)
    .filter((member) => member.id !== currentHead?.id
      && member.age >= 60
      && !member.inPalace
      && !member.departed)
    .sort((a, b) => b.age - a.age)[0];
}

/** 本年卧病在床的族人：时疫入府取人用。 */
function sickMembers(state: FamilyState): FamilyMember[] {
  return livingMembers(state).filter((member) => member.sickUntilYear === state.year);
}

/**
 * 年末结盟（15 号 v4 §3.1）：两妾信任 ≥45 且尚未结盟，30% 互写 allianceIds。
 * 「同院」= 后宅妾室默认同住东西厢（无独立院落字段，按同宅近似）。
 */
export function settleAlliances(state: FamilyState): string[] {
  if (!state.household) return [];
  const concubines = concubineProfiles(state);
  const lines: string[] = [];
  for (let i = 0; i < concubines.length; i += 1) {
    for (let j = i + 1; j < concubines.length; j += 1) {
      const a = concubines[i];
      const b = concubines[j];
      if (a.profile.trust < 45 || b.profile.trust < 45) continue;
      if (a.profile.allianceIds.includes(b.member.id)) continue;
      if (stableRoll(state.year, a.member.id * 1000 + b.member.id, 71) >= 0.3) continue;
      a.profile.allianceIds = [...new Set([...a.profile.allianceIds, b.member.id])];
      b.profile.allianceIds = [...new Set([...b.profile.allianceIds, a.member.id])];
      lines.push(`${a.member.name}与${b.member.name}私下结为同盟`);
    }
  }
  return lines;
}

/** 妾室出走：离府、势力 −8、和气 −6；其子转由正室照看；原盟友信任 −10。 */
function leaveConcubine(state: FamilyState, member: FamilyMember, lines: string[]): void {
  member.departed = true;
  member.departReason = '出走';
  member.departYear = state.year;
  applyResourceDelta(state, { influence: -8 });
  if (state.household) state.household.harmony = clamp(state.household.harmony - 6);
  // 其子转由正室抚养：孩子档案记上正室照看的信任回升与生母离开的名分失落。
  state.members
    .filter((child) => child.parentsIds?.includes(member.id) && child.alive && !child.departed)
    .forEach((child) => {
      const childProfile = profile(state, child);
      childProfile.trust = clamp(childProfile.trust + 2);
      childProfile.affection = clamp(childProfile.affection - 3);
    });
  // 盟友出走 → 结盟另一房信任 −10。
  concubineProfiles(state).forEach(({ profile: allyProfile }) => {
    if (!allyProfile.allianceIds.includes(member.id)) return;
    allyProfile.trust = clamp(allyProfile.trust - 10);
    allyProfile.allianceIds = allyProfile.allianceIds.filter((id) => id !== member.id);
  });
  lines.push(`${member.name}愤而出走，家族势力 −8、和气 −6${member.childrenIds.length ? '，其子由正室照看' : ''}`);
}

/**
 * 年末双轨四状态（15 号 v4 §3.3）：
 * 怨气轨（≥60）：40% 告状（压力 +6、该妾信任 −4）/ 20% 出走；
 * 信任轨（≥60）：30% 帮衬（和气 +4、压力 −2）/ 10% 告密（揭露一条 alliance：压力 −4、被揭者信任 −6）。
 */
export function settleDualTrack(state: FamilyState): string[] {
  if (!state.household) return [];
  const lines: string[] = [];
  concubineProfiles(state).forEach(({ member, profile: p }) => {
    if (p.grievance >= 60) {
      const r = stableRoll(state.year, member.id, 61);
      if (r < 0.4) {
        p.trust = clamp(p.trust - 4);
        state.household!.householdPressure = clamp(state.household!.householdPressure + 6);
        lines.push(`${member.name}向正室告状，家宅压力 +6、其信任 −4`);
      } else if (r < 0.6) {
        leaveConcubine(state, member, lines);
      }
    }
    if (p.trust >= 60) {
      const r2 = stableRoll(state.year, member.id, 73);
      if (r2 < 0.3) {
        state.household!.harmony = clamp(state.household!.harmony + 4);
        state.household!.householdPressure = clamp(state.household!.householdPressure - 2);
        lines.push(`${member.name}帮衬家务，和气 +4、压力 −2`);
      } else if (r2 < 0.4 && p.allianceIds.length > 0) {
        const targetId = p.allianceIds[0];
        const targetMember = getMember(state, targetId);
        const targetProfile = memberProfile(state, targetId);
        if (targetMember && targetProfile) {
          targetProfile.trust = clamp(targetProfile.trust - 6);
          p.allianceIds = p.allianceIds.filter((id) => id !== targetId);
          targetProfile.allianceIds = targetProfile.allianceIds.filter((id) => id !== member.id);
          state.household!.householdPressure = clamp(state.household!.householdPressure - 4);
          lines.push(`${member.name}揭发了同盟，${targetMember.name}信任 −6、压力 −4`);
        }
      }
    }
  });
  return lines;
}

/**
 * 年末独宠追踪（15 号 v4 §3.4）：宠爱差 ≥20 → 记入独宠链；连续 5 年同一人 → splitBonusMemberId
 * （P2 分家结算时该妾之子多分 10%）。宠爱差回落 → 独宠中断归零。
 */
export function settlePetFavor(state: FamilyState): string[] {
  if (!state.household) return [];
  const concubines = concubineProfiles(state);
  const lines: string[] = [];
  if (concubines.length < 2) return lines;
  const affections = concubines.map((c) => c.profile.affection);
  const gap = Math.max(...affections) - Math.min(...affections);
  const favorite = concubines.find((c) => c.profile.affection === Math.max(...affections));
  if (gap >= 20 && favorite) {
    if (state.household.petFavoredMemberId === favorite.member.id) {
      state.household.petFavoredYears += 1;
    } else {
      state.household.petFavoredMemberId = favorite.member.id;
      state.household.petFavoredYears = 1;
    }
    if (state.household.petFavoredYears >= 5 && state.household.splitBonusMemberId !== favorite.member.id) {
      state.household.splitBonusMemberId = favorite.member.id;
      lines.push(`${favorite.member.name}独宠五年，日后分家时其子多分一成家产`);
    } else if (state.household.petFavoredYears >= 2 && state.household.petFavoredYears < 5) {
      lines.push(`${favorite.member.name}连获独宠（第 ${state.household.petFavoredYears} 年）`);
    }
  } else {
    if (state.household.petFavoredYears > 0) lines.push('宠爱差距回落，独宠中断');
    state.household.petFavoredMemberId = undefined;
    state.household.petFavoredYears = 0;
  }
  return lines;
}

// ===== P2-分家大事件 + P3-人物支线 A-D =====

/** 在世成年子（男、成年、未离府/入宫、现任家主之子），按年龄降序（长子在前）。 */
function adultSons(state: FamilyState): FamilyMember[] {
  const currentHead = head(state);
  if (!currentHead) return [];
  return livingMembers(state)
    .filter((member) => member.gender === '男'
      && member.age >= state.adultAge
      && !member.inPalace
      && !member.departed
      && member.parentsIds?.includes(currentHead.id))
    .sort((a, b) => b.age - a.age);
}

/** 分家触发（15 号 v4 §5.1）：两位以上成年子 +（家宅压力 ≥60 或家主年过五旬）。 */
export function splitTriggered(state: FamilyState): boolean {
  if (!state.household || state.household.splitStage !== 'none') return false;
  const currentHead = head(state);
  if (!currentHead) return false;
  return adultSons(state).length >= 2
    && (state.household.householdPressure >= 60 || currentHead.age >= 50);
}

export interface SplitPlanView {
  id: 'eldest' | 'equal' | 'branch';
  label: string;
  detail: string;
  disabled: boolean;
  reason: string;
}

/**
 * 别立旁支时，某一子分出去后主家还剩多少银。
 * 预检与「挑一子」列表必须共用这一把尺子：
 * 独宠/夺权连锁之子要多带 10%，不同子算出来的余额并不一样，
 * 旧预检固定按长子算，出现「预检说能分、实点被拒」的错位。
 */
export function branchKeptSilver(
  state: FamilyState,
  sonId: number | undefined,
  elderArbitrate = false,
): number {
  const household = state.household;
  const sons = adultSons(state);
  if (!sons.length) return state.silver;
  const target = sons.find((son) => son.id === sonId) ?? richestKeptSon(state, elderArbitrate);
  if (!target) return state.silver;
  const rate = Math.max(0.05, 0.2 - (elderArbitrate === true ? 0.05 : 0));
  const bonus = household?.splitBonusMemberId;
  const share = Math.round(state.silver * rate * (target.id === bonus ? 1.1 : 1));
  return state.silver - share;
}

/**
 * 别立旁支的默认人选：分出去后主家留银最多的那个子；同等花费时仍按旧约定取最幼子。
 * 旧实现硬选末子，一旦末子是独宠/夺权连锁之子（多带 10%）就会撞上「预检可行、实点被拒」。
 */
function richestKeptSon(state: FamilyState, elderArbitrate = false): FamilyMember | undefined {
  const bonus = state.household?.splitBonusMemberId;
  const rate = Math.max(0.05, 0.2 - (elderArbitrate === true ? 0.05 : 0));
  const cost = (son: FamilyMember): number => Math.round(state.silver * rate * (son.id === bonus ? 1.1 : 1));
  return adultSons(state)
    .slice()
    .sort((a, b) => (cost(a) - cost(b)) || (a.age - b.age))[0];
}

/**
 * 分家三方案视图（§5.2）：禁用项给出防软锁原因，供面板渲染。
 * elderArbitrate：已请族老主持时，比例与预检都按 −5% 展示/计算，避免面板与实际结算对不上。
 */
export function splitPlans(
  state: FamilyState,
  elderArbitrate = false,
): { stage: 'none' | 'ready' | 'settled'; plans: SplitPlanView[] } {
  const household = state.household!;
  const elder = elderArbitrate === true;
  const rateOf = (base: number): number => Math.max(0.05, base - (elder ? 0.05 : 0));
  const pct = (base: number): string => `${Math.round(rateOf(base) * 100)}%`;
  const sons = adultSons(state);
  const silver = state.silver;
  const industries = Object.values(state.industries);
  const productive = industries.filter((item) => item.level >= 1);
  const plans: SplitPlanView[] = [
    {
      id: 'eldest',
      label: '长房承宗',
      detail: `长子继承家业留守主家，余子各得 ${pct(0.15)} 家财另立旁支；旁支供奉 2%，主家权威 +10。`,
      disabled: false,
      reason: '',
    },
    {
      id: 'equal',
      label: '诸子均分',
      detail: `每个成年子各得 ${pct(0.25)} 家财、各立门户，产业各降一级（最低保留 1 级）；旁支供奉 1%，人才可回流。`,
      disabled: false,
      reason: '',
    },
    {
      id: 'branch',
      label: '别立旁支',
      detail: `挑一子携其生母，带走 ${pct(0.2)} 家财与一项产业另起炉灶；旁支供奉 3%，每十年可召一名子弟回流。`,
      disabled: false,
      reason: '',
    },
  ];
  if (household.splitStage !== 'ready') {
    plans.forEach((plan) => { plan.disabled = true; plan.reason = '分家时机未到。'; });
    return { stage: household.splitStage, plans };
  }
  const bonus = household.splitBonusMemberId;
  // 长房承宗：余子各 15%（独宠/夺权连锁之子 ×1.1），主家须留 ≥100 银与 1 项产业。
  const eldestKept = silver - sons.slice(1).reduce((sum, son) => sum + Math.round(silver * rateOf(0.15) * (son.id === bonus ? 1.1 : 1)), 0);
  if (eldestKept < 100) {
    plans[0].disabled = true;
    plans[0].reason = `分出后主家不足 100 银（现余 ${Math.max(0, eldestKept)} 银）。`;
  }
  // 诸子均分：全部成年子离主家，主家须仍留有至少 1 名成年男丁、1 项产业、100 银。
  const equalCost = sons.reduce((sum, son) => sum + Math.round(silver * rateOf(0.25) * (son.id === bonus ? 1.1 : 1)), 0);
  const equalKept = silver - equalCost;
  const remainingMales = livingMembers(state).filter((m) => m.gender === '男' && m.age >= state.adultAge && !m.departed && !m.inPalace && !sons.some((son) => son.id === m.id)).length;
  const industriesAfterEqual = industries.filter((item) => item.level >= 2).length + industries.filter((item) => item.level === 1 && productive.length > 1).length;
  if (equalKept < 100) { plans[1].disabled = true; plans[1].reason = `分出后主家不足 100 银（现余 ${Math.max(0, equalKept)} 银）。`; }
  else if (remainingMales < 1) { plans[1].disabled = true; plans[1].reason = '诸子尽出后主家将无成年男丁留守。'; }
  else if (industriesAfterEqual < 1) { plans[1].disabled = true; plans[1].reason = '产业均降一级后主家将无产业可依。'; }
  // 别立旁支：带走 20% 银 + 一项产业，主家须仍留 1 项产业、100 银。
  // 每个子带走的比例不同（独宠之子 +10%），方案级预检按「最省的一子」判断能否分；
  // 具体某一子够不够，由 branchKeptSilver() 在「挑一子」列表里逐个判定。
  const branchKeptBest = Math.max(
    ...sons.map((son) => branchKeptSilver(state, son.id, elder)),
    Number.NEGATIVE_INFINITY,
  );
  if (!sons.length || branchKeptBest < 100) {
    plans[2].disabled = true;
    plans[2].reason = `分出后主家不足 100 银（现余 ${Math.max(0, branchKeptBest)} 银）。`;
  }
  else if (productive.length < 2) { plans[2].disabled = true; plans[2].reason = '主家只有一项产业可依，不能再被带走。'; }
  return { stage: household.splitStage, plans };
}

/**
 * 分家结算（§5.2/§5.3/§5.4）：三方案执行、独宠连锁多分 10%、防软锁拦截、创建 BranchFamily。
 * elderArbitrate：IAA「请族老主持分家」，各房带走比例统一 −5%（预检与实际扣款必须同一把尺子）。
 */
export function resolveSplitChoice(
  state: FamilyState,
  choiceId: 'eldest' | 'equal' | 'branch',
  branchChildId?: number,
  elderArbitrate = false,
): HouseholdResult {
  const access = canAccessHousehold(state);
  if (!access.ok) return access;
  prepareHouseholdYear(state);
  const household = state.household!;
  const elder = elderArbitrate === true;
  if (household.splitStage === 'settled') return { ok: false, message: '家业已分，这一代不再立约。' };
  if (household.splitStage !== 'ready') return { ok: false, message: '分家时机未到：需至少两位成年子嗣，且家宅压力积重或家主年过五旬。' };
  const currentHead = head(state);
  if (!currentHead) return { ok: false, message: '家主不在世或不在府中，不能主持分家。' };
  const sons = adultSons(state);
  if (sons.length < 2) return { ok: false, message: '成年子嗣不足两位，分家无从谈起。' };
  const silver = state.silver;
  const bonus = household.splitBonusMemberId;
  // 族老主持：各房少带 5%（0.15→0.10 / 0.25→0.20 / 0.20→0.15），主家留底更厚。
  const rateOf = (base: number): number => Math.max(0.05, base - (elder ? 0.05 : 0));
  const shareOf = (share: number) => (son: FamilyMember) => Math.round(silver * rateOf(share) * (son.id === bonus ? 1.1 : 1));

  // 分家支出必须在改动任何状态之前算清并预检：
  // 旧实现是「先扣银、先赶人，再判主家不足 100 银」，失败分支不回滚，
  // 等于一次误操作就永久吞掉银钱和一个儿子，且分家入口再也点不开。
  // 默认分出去的人选与预检同一把尺子：挑「分出去后主家留银最多」的那个子，
  // 避免默认落到独宠之子时多带 10% 反而凑不够 100 银。
  const branchTarget = sons.find((son) => son.id === branchChildId) ?? richestKeptSon(state, elder)!;
  const payoutSons = choiceId === 'eldest' ? sons.slice(1) : choiceId === 'equal' ? sons : [branchTarget];
  const payoutBaseRate = choiceId === 'eldest' ? 0.15 : choiceId === 'equal' ? 0.25 : 0.2;
  // shareOf 内部已按族老加成折算比例，这里传基准比例，避免二次打折。
  const plannedPayout = payoutSons.reduce((sum, son) => sum + shareOf(payoutBaseRate)(son), 0);
  if (state.silver - plannedPayout < 100) {
    return { ok: false, message: '分出后主家不足 100 银，此案不能成立。' };
  }

  const branchFamilies: BranchFamily[] = [];
  const messages: string[] = [];
  let influenceCost = 0;
  let pressureCost = 0;

  const buildBranch = (son: FamilyMember, tributeRate: number, relation: number, takenIndustryKey?: string, motherMemberId?: number): BranchFamily => {
    // 注意：调用点都在这之后才 moveOut，但顺序上 son 可能已经 departed。
    // livingMembers() 会过滤 departed，导致旁支名册漏掉主事人（甚至为空），
    // 连带让「召回旁支子弟」永远筛不到人。这里按「在世 + 指定成员」直接取，
    // 不复用主家视角的 livingMembers。
    const members = state.members
      .filter((m) => m.alive && (m.id === son.id || m.id === motherMemberId))
      .map((m) => ({ memberId: m.id, name: m.name, gender: m.gender, age: m.age }));
    return {
      id: household.branchFamilies.length + branchFamilies.length + 1,
      name: `${son.name}一支`,
      foundedYear: state.year,
      splitType: choiceId,
      tributeRate,
      relation,
      headMemberId: son.id,
      motherMemberId,
      takenIndustryKey,
      members,
      lastRecallYear: null,
      recalledMemberIds: [],
    };
  };
  const moveOut = (son: FamilyMember, message: string): void => {
    son.departed = true;
    son.departReason = '分家';
    son.departYear = state.year;
    messages.push(message);
  };

  if (choiceId === 'eldest') {
    const heir = sons[0];
    sons.slice(1).forEach((son, index) => {
      const share = shareOf(0.15)(son);
      state.silver -= share;
      moveOut(son, `${son.name}得 ${share} 银另立旁支`);
      branchFamilies.push(buildBranch(son, 2, 60));
      void index;
    });
    influenceCost = Math.floor(state.influence * 0.08);
    pressureCost = 25;
    household.managementAuthority = clamp(household.managementAuthority + 10);
    messages.unshift(`${heir.name}承宗留守主家，主家权威 +10`);
  } else if (choiceId === 'equal') {
    sons.forEach((son) => {
      const share = shareOf(0.25)(son);
      state.silver -= share;
      moveOut(son, `${son.name}得 ${share} 银各立门户`);
      branchFamilies.push(buildBranch(son, 1, 45));
    });
    Object.values(state.industries).forEach((item) => {
      if (item.level >= 1) item.level = Math.max(1, item.level - 1);
    });
    influenceCost = Math.floor(state.influence * 0.15);
    pressureCost = 40;
  } else {
    const target = sons.find((son) => son.id === branchChildId) ?? richestKeptSon(state, elder)!;
    const share = shareOf(0.2)(target);
    state.silver -= share;
    const mother = state.members.find((m) => target.parentsIds?.includes(m.id) && m.id !== currentHead.id && m.gender === '女');
    const taken = Object.values(state.industries).filter((item) => item.level >= 1).sort((a, b) => (a.annualIncome * a.level) - (b.annualIncome * b.level))[0];
    if (taken) taken.level = 0;
    moveOut(target, `${target.name}携 ${share} 银与「${taken?.name ?? '一项产业'}」另起炉灶${mother ? `，其母${mother.name}随行` : ''}`);
    branchFamilies.push(buildBranch(target, 3, 55, taken?.key, mother?.id));
    influenceCost = Math.floor(state.influence * 0.05);
    pressureCost = 15;
  }

  // 主家留底已在函数开头预检（plannedPayout），走到这里必然 ≥100 银，不再二次判定。
  state.influence = Math.max(0, state.influence - influenceCost);
  household.householdPressure = clamp(household.householdPressure - pressureCost);
  household.branchFamilies = [...household.branchFamilies, ...branchFamilies];
  household.splitStage = 'settled';
  // 族老主持是一次性人情：结算成功即消费掉。
  if (elder) household.splitElderReady = false;

  const summary = `分家已定（${choiceId === 'eldest' ? '长房承宗' : choiceId === 'equal' ? '诸子均分' : '别立旁支'}）：势力 −${influenceCost}、压力 −${pressureCost}，${branchFamilies.length} 门旁支另立${elder ? '（族老主持，各房少带 5%）' : ''}`;
  const msg = [summary, ...messages].join('；');
  household.lastReport = msg;
  state.eventHistory.unshift(`第${state.year}年，后宅：${msg}`);
  return { ok: true, message: msg };
}

/** 旁支年度行为（§5.4）：供奉 / 断供 / 关系走动，供奉计入 lastAnnualIncome。 */
function settleBranchFamilies(state: FamilyState): string[] {
  const household = state.household!;
  if (!household.branchFamilies.length) return [];
  const lines: string[] = [];
  const income = state.lastAnnualIncome ?? 0;
  household.branchFamilies.forEach((branch) => {
    if (branch.relation < 30) {
      branch.relation = clamp(branch.relation - 5);
      lines.push(`旁支「${branch.name}」与主家断供，关系 −5`);
      return;
    }
    const tribute = Math.floor(income * branch.tributeRate / 100);
    if (tribute > 0) {
      state.silver += tribute;
      state.lastAnnualIncome = (state.lastAnnualIncome ?? 0) + tribute;
      lines.push(`旁支「${branch.name}」供奉 ${tribute} 银`);
    }
    if (household.householdPressure < 40 && state.silver > 300) {
      branch.relation = clamp(branch.relation + 2);
      lines.push(`主家宽裕，旁支「${branch.name}」关系 +2`);
    } else if (household.unpaidAllowanceYears >= 2) {
      branch.relation = clamp(branch.relation - 6);
      lines.push(`主家连续欠发月例，旁支「${branch.name}」关系 −6`);
    }
  });
  return lines;
}

/** 召回流（§5.4）：relation ≥70 且距上次 ≥10 年，可召回 1 名 16-24 岁旁支子弟（track 属性 +8，身份「旁支」不继承家主位）。 */
export function resolveBranchRecall(state: FamilyState, branchId: number): HouseholdResult {
  const access = canAccessHousehold(state);
  if (!access.ok) return access;
  prepareHouseholdYear(state);
  const household = state.household!;
  const branch = household.branchFamilies.find((item) => item.id === branchId);
  if (!branch) return { ok: false, message: '旁支不存在。' };
  if (branch.relation < 70) return { ok: false, message: `旁支「${branch.name}」关系不足 70（现 ${branch.relation}），尚不愿归附。` };
  if (branch.lastRecallYear != null && state.year - branch.lastRecallYear < 10) {
    return { ok: false, message: `距上次召回流不足十年（第 ${branch.lastRecallYear} 年），旁支需要时间休养。` };
  }
  // 名册里存的是分家当年的年龄快照，若不加上「建支后经过的年数」，年龄会永久冻结，
  // 出现「已经 32 岁的人还被当作 22 岁召回」。
  const recalled = new Set(branch.recalledMemberIds ?? []);
  const yearsSinceFounded = Math.max(0, state.year - branch.foundedYear);
  const youths = branch.members
    .filter((m) => !recalled.has(m.memberId))
    .map((m) => ({ ...m, currentAge: m.age + yearsSinceFounded }))
    .filter((m) => m.currentAge >= 16 && m.currentAge <= 24)
    .filter((m) => {
      const living = state.members.find((item) => item.id === m.memberId);
      return Boolean(living && living.alive);
    });
  if (!youths.length) {
    return { ok: false, message: `旁支「${branch.name}」暂无 16-24 岁、且尚未召回过的适龄子弟。` };
  }
  const picked = youths[youths.length - 1];
  const member = state.members.find((m) => m.id === picked.memberId);
  if (!member) return { ok: false, message: '该子弟已不在世，无从召回。' };
  member.departed = false;
  member.departReason = undefined;
  member.departYear = undefined;
  member.insight = Math.min(999, member.insight + 8);
  member.culture = Math.min(999, member.culture + 8);
  member.role = '旁支';
  branch.lastRecallYear = state.year;
  // 记录已召回：同一人不再重复领取 +8，只能换人。
  branch.recalledMemberIds = [...recalled, member.id];
  const msg = `旁支「${branch.name}」的${member.name}回主家效力，见闻与文才各 +8（旁支身份，不承家主位）`;
  household.lastReport = msg;
  state.eventHistory.unshift(`第${state.year}年，后宅：${msg}`);
  return { ok: true, message: msg };
}

// ===== P3-人物支线 A-D（连续剧，一年一幕，议程动作推进） =====

export type StoryLine = 'A' | 'B' | 'C' | 'D';
const STORY_TITLES: Record<StoryLine, string> = { A: '正室掌家', B: '宠妾夺权', C: '长子承宗', D: '庶女联姻' };
const STORY_STEPS: Record<StoryLine, string[]> = {
  A: ['掌家', '查账', '娘家求助', '病中托付', '交印或共治'],
  B: ['争院', '结盟', '私房', '产子', '安分或夺权'],
  C: ['开蒙', '科考', '议亲', '立嗣', '承宗或外放'],
  D: ['学艺', '说亲', '嫁妆', '归宁', '联姻或自立'],
};

function storyStepOf(state: FamilyState, memberId: number): number {
  return state.household?.storyStep[String(memberId)] ?? 0;
}

function setStoryStep(state: FamilyState, memberId: number, step: number): void {
  state.household!.storyStep[String(memberId)] = step;
  state.household!.storyAdvanceYear[String(memberId)] = state.year;
}

function yearsSinceStep(state: FamilyState, memberId: number): number {
  const last = state.household?.storyAdvanceYear[String(memberId)] ?? 0;
  return last > 0 ? state.year - last : 999;
}

/** 各支线主角（未开线时按触发条件找；已开线按档案定位）。 */
function storyTarget(state: FamilyState, line: StoryLine): FamilyMember | undefined {
  if (line === 'A') {
    const w = wife(state);
    if (!w) return undefined;
    const p = memberProfile(state, w.id);
    return p && p.trust >= 55 && state.year >= 3 ? w : undefined;
  }
  if (line === 'B') {
    const candidates = concubineProfiles(state);
    if (candidates.length === 0 || state.year < 2) return undefined;
    const best = candidates.reduce((acc, item) => (item.profile.affection > acc.profile.affection ? item : acc));
    return best.profile.affection >= 65 ? best.member : undefined;
  }
  if (line === 'C') {
    const currentHead = head(state);
    if (!currentHead) return undefined;
    const candidates = livingMembers(state).filter((m) => m.gender === '男' && m.age >= state.adultAge
      && !m.inPalace && !m.departed && m.parentsIds?.includes(currentHead.id) && (m.upbringing ?? 0) >= 50);
    if (!candidates.length) return undefined;
    return candidates.sort((a, b) => (b.upbringing ?? 0) - (a.upbringing ?? 0))[0];
  }
  const currentHead = head(state);
  if (!currentHead) return undefined;
  const candidates = livingMembers(state).filter((m) => m.gender === '女' && m.age >= state.adultAge
    && !m.spouseId && !m.inPalace && !m.departed && m.parentsIds?.includes(currentHead.id)
    && (profile(state, m).prestige ?? 40) >= 40);
  if (!candidates.length) return undefined;
  return candidates.sort((a, b) => (profile(state, b).prestige ?? 0) - (profile(state, a).prestige ?? 0))[0];
}

function lineOfMember(state: FamilyState, member: FamilyMember): StoryLine | null {
  if (member.householdRole === '正室' || member.role === '正室') return 'A';
  if (member.householdRole === '妾室') return 'B';
  const headId = state.currentHeadId;
  if (headId != null && member.gender === '男' && member.parentsIds?.includes(headId)) return 'C';
  if (headId != null && member.gender === '女' && member.parentsIds?.includes(headId)) return 'D';
  return null;
}

/** 下一幕所需条件（§6.1-6.4 幕表）：年份间隔防速通 + 属性门槛。step 为已完幕数，按 step+1（下一幕）匹配。 */
function storyNeed(state: FamilyState, member: FamilyMember, line: StoryLine, step: number): { can: boolean; need: string } {
  const p = memberProfile(state, member.id);
  const yrs = yearsSinceStep(state, member.id);
  const next = step + 1;
  const need = (condition: boolean, text: string) => (condition ? { can: true, need: '' } : { can: false, need: text });
  switch (line) {
    case 'A':
      if (next === 2) return need(yrs >= 1, `${member.name}还需时日整理账册（至少一年后再查）。`);
      if (next === 3) return need((p?.trust ?? 0) >= 60, `${member.name}信任不足 60（现 ${Math.round(p?.trust ?? 0)}），还压不住娘家的事。`);
      if (next === 4) return need(yrs >= 3, `${member.name}尚在操持，病中托付还要等一等（至少三年）。`);
      return need(yrs >= 4, `${member.name}掌家日久，交印或共治还需至少四年。`);
    case 'B':
      if (next === 2) return need((p?.affection ?? 0) >= 70, `${member.name}宠爱不足 70（现 ${Math.round(p?.affection ?? 0)}），还结不了新盟。`);
      if (next === 3) return need(yrs >= 1, `${member.name}攒私房还需时日（至少一年）。`);
      if (next === 4) return need(yrs >= 2 && member.childrenIds.length > 0, member.childrenIds.length ? `${member.name}的子女还年幼，产子之事需再等两年。` : `${member.name}还没有子女，产子一幕无从谈起。`);
      return need(yrs >= 4, `${member.name}的势力还需沉淀（至少四年）。`);
    case 'C':
      if (next === 2) return need((member.upbringing ?? 0) >= 60, `${member.name}教养不足 60（现 ${member.upbringing ?? 0}），还不到科考火候。`);
      if (next === 3) return need(yrs >= 1, `${member.name}议亲还需时日（至少一年）。`);
      if (next === 4) return need((p?.prestige ?? 40) >= 60, `${member.name}名分不足 60（现 ${Math.round(p?.prestige ?? 40)}），立嗣尚早。`);
      return need(yrs >= 3, `${member.name}承宗或外放还需至少三年。`);
    case 'D':
      if (next === 2) return need(yrs >= 1, `${member.name}说亲还需时日（至少一年）。`);
      if (next === 3) return need((p?.prestige ?? 40) >= 50, `${member.name}名分不足 50（现 ${Math.round(p?.prestige ?? 40)}），嫁妆单薄。`);
      if (next === 4) return need(yrs >= 2, `${member.name}归宁还需两年。`);
      return need(yrs >= 3, `${member.name}联姻或自立还需至少三年。`);
  }
}

/** 支线候选视图（合家议事面板用）。 */
export interface StorylineView {
  line: StoryLine;
  memberId: number;
  name: string;
  title: string;
  step: number;
  started: boolean;
  ended: boolean;
  ending?: string;
  canAdvance: boolean;
  need: string;
  nextLabel: string;
}

export function storylineCandidates(state: FamilyState): StorylineView[] {
  const household = state.household!;
  const views: StorylineView[] = [];
  const seen = new Set<number>();
  (Object.keys(household.storyStep) as string[]).forEach((key) => {
    const member = getMember(state, Number(key));
    if (!member) return;
    const line = lineOfMember(state, member);
    if (!line) return;
    seen.add(member.id);
    const step = storyStepOf(state, member.id);
    const ended = step >= 5;
    const needView = ended || step === 0 ? { can: false, need: '' } : storyNeed(state, member, line, step);
    views.push({
      line,
      memberId: member.id,
      name: member.name,
      title: STORY_TITLES[line],
      step,
      started: true,
      ended,
      ending: household.storyEnding[String(member.id)],
      canAdvance: !ended && step > 0 && needView.can,
      need: needView.need,
      nextLabel: ended ? '已终局' : STORY_STEPS[line][Math.min(step, 4)],
    });
  });
  (['A', 'B', 'C', 'D'] as StoryLine[]).forEach((line) => {
    const target = storyTarget(state, line);
    if (!target || seen.has(target.id)) return;
    const step = storyStepOf(state, target.id);
    views.push({
      line,
      memberId: target.id,
      name: target.name,
      title: STORY_TITLES[line],
      step,
      started: step > 0,
      ended: false,
      canAdvance: false,
      need: step === 0 ? `${STORY_TITLES[line]}：${target.name}的故事尚未开篇。` : '',
      nextLabel: STORY_STEPS[line][Math.min(step, 4)],
    });
  });
  return views;
}

/** 幕1 自动开线（§6.1-6.4 触发条件），年度结算时串入。 */
function settleStorylines(state: FamilyState): string[] {
  const household = state.household!;
  const lines: string[] = [];
  (['A', 'B', 'C', 'D'] as StoryLine[]).forEach((line) => {
    const target = storyTarget(state, line);
    if (!target) return;
    if (storyStepOf(state, target.id) > 0) return;
    const p = profile(state, target);
    if (line === 'A') {
      p.trust = clamp(p.trust + 4);
      household.managementAuthority = clamp(household.managementAuthority + 3);
      lines.push(`${target.name}正式掌家，信任 +4、权威 +3`);
    } else if (line === 'B') {
      p.affection = clamp(p.affection + 10);
      lines.push(`${target.name}争得正院偏席，宠爱 +10`);
    } else if (line === 'C') {
      target.upbringing = clamp((target.upbringing ?? 0) + 6, 0, 100);
      lines.push(`${target.name}开蒙立学，教养 +6`);
    } else {
      target.culture = Math.min(999, target.culture + 5);
      lines.push(`${target.name}学艺傍身，才艺见长（文才 +5）`);
    }
    setStoryStep(state, target.id, 1);
    state.eventHistory.unshift(`第${state.year}年，后宅：${STORY_TITLES[line]}「${STORY_STEPS[line][0]}」开启——${lines[lines.length - 1]}`);
  });
  // 常驻被动：A 幕5「共治」终局 → 每年家宅压力 −10。
  Object.values(household.storyEnding).forEach((ending) => {
    if (ending === '共治') household.householdPressure = clamp(household.householdPressure - 10);
  });
  return lines;
}

/** 支线推进（§6.1-6.4 幕结算）：幕 2-4 直接结算，幕 5 需玩家选终局分支。占 1 点大宅行动。 */
export function resolveStorylineAdvance(state: FamilyState, memberId: number, finalChoice?: string): HouseholdResult {
  const access = canAccessHousehold(state);
  if (!access.ok) return access;
  prepareHouseholdYear(state);
  const household = state.household!;
  const member = getMember(state, memberId);
  if (!member) return { ok: false, message: '族人不存在。' };
  const line = lineOfMember(state, member);
  if (!line) return { ok: false, message: `${member.name}没有可推进的支线。` };
  const step = storyStepOf(state, member.id);
  if (step <= 0) return { ok: false, message: `${member.name}的支线尚未开篇，时机到了会自己开启。` };
  if (step >= 5) return { ok: false, message: `${member.name}的支线已到终局。` };
  const needView = storyNeed(state, member, line, step);
  if (!needView.can) return { ok: false, message: needView.need };
  if (household.annualActions <= 0 && globalActionPowerOf(state) <= 0) {
    return { ok: false, message: '本年大宅行动已经用尽；可下一年再议，或使用已有的全局行动力。' };
  }
  if (step === 4 && !finalChoice) return { ok: false, message: `${member.name}的支线到了终局，需要家主选定走向。` };
  const p = profile(state, member);
  let msg = '';
  if (line === 'A') {
    if (step === 1) {
      const roll = stableRoll(state.year, member.id, 81);
      const gain = Math.floor(roll * 10) + 10;
      state.silver += gain;
      if (roll < 0.3) {
        household.pendingConsequences = [...household.pendingConsequences, {
          id: `audit-clue-${state.year}`, dueYear: state.year + 1,
          text: `${member.name}查账发现账房有亏空线索，待家主追查。`,
        }].slice(-24);
        msg = `${member.name}查账，得 ${gain} 银周转，另发现一条亏空线索`;
      } else {
        household.householdPressure = clamp(household.householdPressure + 4);
        msg = `${member.name}查账，得 ${gain} 银周转，账面小有出入（压力 +4）`;
      }
    } else if (step === 2) {
      const roll = stableRoll(state.year, member.id, 82);
      if (roll < 0.5) {
        state.silver -= 30;
        msg = `${member.name}娘家急难，支应 30 银`;
      } else {
        state.influence += 4;
        msg = `${member.name}娘家相助，家族势力 +4`;
      }
    } else if (step === 3) {
      p.trust = clamp(p.trust + 6);
      household.householdPressure = clamp(household.householdPressure - 4);
      msg = `${member.name}病中托付，信任 +6、压力 −4`;
    } else {
      if (finalChoice === '交印') {
        household.managementAuthority = clamp(household.managementAuthority + 15);
        msg = `${member.name}交印归权，主家治理权威 +15`;
      } else {
        household.storyEnding[String(member.id)] = '共治';
        msg = `${member.name}与家主共治后宅，此后每年家宅压力 −10`;
      }
    }
  } else if (line === 'B') {
    if (step === 1) {
      const existing = p.allianceIds.map((id) => getMember(state, id)).filter((m): m is FamilyMember => m != null && m.alive && !m.departed);
      const allies = concubineProfiles(state).filter((item) => item.member.id !== member.id && item.profile.trust >= 45 && !item.profile.allianceIds.includes(member.id));
      if (allies.length) {
        const ally = allies.sort((a, b) => b.profile.trust - a.profile.trust)[0];
        p.allianceIds = [...new Set([...p.allianceIds, ally.member.id])];
        ally.profile.allianceIds = [...new Set([...ally.profile.allianceIds, member.id])];
        msg = `${member.name}与${ally.member.name}结成同盟`;
      } else if (existing.length) {
        msg = `${member.name}与${existing.map((m) => m.name).join('、')}的盟约稳固，争宠底气更足`;
      } else {
        return { ok: false, message: `${member.name}还找不到可结盟的妾室（需信任 ≥45 且未结盟）。` };
      }
    } else if (step === 2) {
      const roll = stableRoll(state.year, member.id, 83);
      const gain = Math.floor(roll * 15) + 15;
      state.silver += gain;
      p.grievance = clamp(p.grievance + 5);
      msg = `${member.name}攒下私房 ${gain} 银，怨气 +5`;
    } else if (step === 3) {
      const son = member.childrenIds.map((id) => getMember(state, id)).filter((c): c is FamilyMember => c != null && c.alive)
        .sort((a, b) => b.age - a.age)[0];
      if (!son) return { ok: false, message: `${member.name}的子女已不在世，产子一幕无从谈起。` };
      const sonProfile = profile(state, son);
      sonProfile.prestige = clamp((sonProfile.prestige ?? 40) + 5);
      const mainWife = wife(state);
      if (mainWife) profile(state, mainWife).grievance = clamp(profile(state, mainWife).grievance + 8);
      msg = `${son.name}随母得宠，名分 +5；正室怨气 +8`;
    } else {
      if (finalChoice === '安分') {
        p.grievance = clamp(p.grievance - 20);
        msg = `${member.name}收敛锋芒，怨气 −20`;
      } else {
        household.storyEnding[String(member.id)] = '夺权';
        const son = member.childrenIds.map((id) => getMember(state, id)).filter((c): c is FamilyMember => c != null && c.alive)
          .sort((a, b) => b.age - a.age)[0];
        if (son) {
          household.splitBonusMemberId = son.id;
          msg = `${member.name}夺权终局：其子${son.name}日后分家多分一成`;
        } else {
          msg = `${member.name}夺权终局：宠冠后宅，日后分家多分一成（待其有子）`;
        }
      }
    }
  } else if (line === 'C') {
    if (step === 1) {
      member.culture = Math.min(999, member.culture + 6);
      addStylePoints(state, '诗礼', 4);
      msg = `${member.name}科考进益，文才 +6、诗礼家学 +4`;
    } else if (step === 2) {
      state.influence += 5;
      msg = `${member.name}议亲结好，家族势力 +5`;
    } else if (step === 3) {
      p.prestige = clamp((p.prestige ?? 40) + 8);
      concubineProfiles(state).forEach(({ profile: other }) => { if (other.memberId !== member.id) other.grievance = clamp(other.grievance + 6); });
      msg = `${member.name}立为承嗣，名分 +8；庶支怨气 +6`;
    } else {
      if (finalChoice === '承宗') {
        // 这里曾经无条件把 splitStage 推到 ready，绕过了 splitTriggered() 的三项条件，
        // 结果面板三个方案都可点，点下去却被 resolveSplitChoice() 以「成年子嗣不足」拒绝。
        // 现在只记录「承宗意向」，真正能否开立分家仍由统一判定决定。
        if (household.splitStage === 'none') {
          const canSplit = splitTriggered(state);
          if (canSplit) {
            household.splitStage = 'ready';
            msg = `${member.name}承宗继业，分家立约就此开启`;
          } else {
            // 意向先记账，等条件满足时由 prepareHouseholdYear 的统一起点开立。
            household.pendingSplitIntentMemberId = member.id;
            msg = `${member.name}承宗继业，家中已记下这份意向；待成年子嗣齐备、家业压力到时，再正式立契`;
          }
        } else {
          household.managementAuthority = clamp(household.managementAuthority + 10);
          msg = `${member.name}承宗继业${household.splitStage === 'settled' ? '（家业已分，改记权威 +10）' : '，主家权威 +10'}`;
        }
      } else {
        household.storyEnding[String(member.id)] = '外放';
        if (state.court?.unlocked) {
          const node = state.court.factionNodes?.['门生'];
          if (node) {
            node.strength = Math.min(100, (node.strength ?? 0) + 6);
            msg = `${member.name}外放任官，朝局门生势长 +6`;
          } else {
            state.influence += 4;
            msg = `${member.name}外放历练，家族势力 +4`;
          }
        } else {
          state.influence += 4;
          msg = `${member.name}外放历练，家族势力 +4（皇城线开启后可承门生之泽）`;
        }
      }
    }
  } else {
    if (step === 1) {
      state.influence += 4;
      msg = `${member.name}说亲有意，家族势力 +4`;
    } else if (step === 2) {
      state.influence += 3;
      state.silver += 20;
      msg = `${member.name}备好嫁妆出门，势力 +3、随礼 20 银`;
    } else if (step === 3) {
      state.influence += 2;
      msg = `${member.name}归宁省亲，亲家往来更密（势力 +2）`;
    } else {
      if (finalChoice === '联姻') {
        household.storyEnding[String(member.id)] = '联姻';
        state.influence += 6;
        msg = `${member.name}联姻结亲，家族势力 +6`;
      } else {
        household.storyEnding[String(member.id)] = '自立';
        addStylePoints(state, '商贾', 20);
        msg = `${member.name}自立门户经营，商贾家学 +20`;
      }
    }
  }
  if (household.annualActions > 0) household.annualActions -= 1;
  else spendGlobalActionPower(state);
  setStoryStep(state, member.id, step + 1);
  const done = step + 1 >= 5 ? `（${STORY_TITLES[line]}终局）` : '';
  const full = `${STORY_TITLES[line]}「${STORY_STEPS[line][step]}」：${msg}${done}`;
  household.lastReport = full;
  state.eventHistory.unshift(`第${state.year}年，后宅：${full}`);
  return { ok: true, message: full };
}

// ===== P1-家学四道：年末年点 =====

/**
 * 年末家学四道年点（15 号 v4 §4.1，点数来源映射到现有游戏动作）：
 * 诗礼 = 族学等级 ×4（抄书）+ 本年科举中榜 +10（runExam 内已加）；
 * 商贾 = 铺面等级 ×4（核账）+ 集市买卖（当前无独立动作，按等级折算）；
 * 武勋 = 武馆等级 ×4（演武场）+ 本年比武 +4（runSwordTrial 内已加）；
 * 医道 = 药坊等级 ×4 + 学医在册族人 ×2（药园）。
 */
export function settleHouseholdStyle(state: FamilyState): string[] {
  if (!state.household) return [];
  const lines: string[] = [];
  const school = state.industries.school?.level ?? 0;
  const shop = state.industries.shop?.level ?? 0;
  const martialHall = state.industries.martialHall?.level ?? 0;
  const clinic = state.industries.clinic?.level ?? 0;
  const doctors = livingMembers(state).filter((member) => member.division === '学医').length;
  const adds: Array<[StyleKey, number]> = [
    ['诗礼', school * 4],
    ['商贾', shop * 4],
    ['武勋', martialHall * 4],
    ['医道', clinic * 4 + doctors * 2],
  ];
  adds.forEach(([key, amount]) => {
    if (amount <= 0) return;
    const got = addStylePoints(state, key, amount);
    if (got > 0) lines.push(`${key}家学 +${got}`);
  });
  // 满级里程碑（P1-家学：五级专属被动全部就位）。
  STYLE_KEYS.forEach((key) => {
    if (styleLevelOf(state, key) >= 5) lines.push(`${key}家学已至五级，门风大成`);
  });
  return lines;
}

/** 议程动作「调月例」：给指定族人设档（俭/中/丰），走年度行动点，不占事件池。 */
export function resolveAllowanceChoice(state: FamilyState, memberId: number, level: '俭' | '中' | '丰'): HouseholdResult {
  const access = canAccessHousehold(state);
  if (!access.ok) return access;
  prepareHouseholdYear(state);
  const household = state.household!;
  if (household.annualActions <= 0 && globalActionPowerOf(state) <= 0) {
    return { ok: false, message: '本年大宅行动已经用尽；可下一年再调整月例，或使用已有的全局行动力。' };
  }
  const member = getMember(state, memberId);
  if (!member) return { ok: false, message: '族人不存在。' };
  const target = profile(state, member);
  const prev = allowanceOf(target);
  target.allowance = level;
  if (household.annualActions > 0) household.annualActions -= 1;
  else spendGlobalActionPower(state);
  // 钩子1：调档 3 年后揭晓，进待兑现账本。
  household.pendingPromises.push({
    year: state.year,
    kind: '月例',
    targetId: memberId,
    payload: `第${state.year}年，家主把${member.name}的月例从「${prev}」调成了「${level}」。`,
    revealYear: state.year + 3,
    settled: false,
  });
  const msg = `已将${member.name}的月例调为「${level}」（年 ${allowanceCost(level)} 银），记入家族史，三年后回望。`;
  household.lastReport = msg;
  state.eventHistory.unshift(`第${state.year}年，后宅：${msg}`);
  return { ok: true, message: msg };
}

/**
 * 补发月例（IAA）：给一房补上欠下的月例，怨气 −8、家宅压力 −6；每年 1 次。
 * 不耗大宅行动力，也不写进「三年后回望」的账本——这是救急，不是改章程。
 */
export function claimAllowanceRelief(state: FamilyState, memberId: number): HouseholdResult {
  const access = canAccessHousehold(state);
  if (!access.ok) return access;
  prepareHouseholdYear(state);
  const household = state.household!;
  if ((household.allowanceReliefYear ?? 0) === state.year) {
    return { ok: false, message: '本年已经补发过一房月例，明年再说。' };
  }
  const member = getMember(state, memberId);
  if (!member) return { ok: false, message: '族人不存在。' };
  const target = profile(state, member);
  const before = Math.round(target.grievance);
  target.grievance = clamp(target.grievance - 8);
  target.affection = clamp(target.affection + 2);
  household.householdPressure = clamp(household.householdPressure - 6);
  household.allowanceReliefYear = state.year;
  const msg = `补发${member.name}一房月例：怨气 ${before}→${Math.round(target.grievance)}，家宅压力 −6。`;
  household.lastReport = msg;
  state.eventHistory.unshift(`第${state.year}年，后宅：${msg}`);
  return { ok: true, message: msg };
}

function targetChild(state: FamilyState): FamilyMember | undefined {
  return eligibleHeirs(state)
    .filter((member) => member.age >= state.adultAge)
    .sort((a, b) => b.talent + b.culture + b.morality - (a.talent + a.culture + a.morality))[0]
    ?? eligibleHeirs(state)[0];
}

/** 正在教养窗口（6-14 岁，8 年）的子女；异相=天赋融合的成长与 H18 都只作用在这批孩子上。 */
export function upbringingChildren(state: FamilyState): FamilyMember[] {
  return livingMembers(state)
    .filter((member) => roleOf(member, state) === '子女' && member.age >= 6 && member.age < 14)
    .sort((a, b) => a.id - b.id);
}

/** 无副作用地计算某孩子本年教养成长（界面预览与结算共用同一公式）。 */
export function upbringingYearGain(state: FamilyState, member: FamilyMember): number {
  if (!state.household) return 0;
  const tutorActive = state.household.tutorUntilYear >= state.year;
  // 家训「砺学」每年额外 +1 教养，与西席、月例同一公式，界面预览与结算保持一致。
  const raw = 2 + ALLOWANCE_LEVELS[allowanceOf(profile(state, member))].growth
    + (tutorActive ? 4 : 0) + houseUpbringingBonus(state);
  return Math.max(0, Math.round(raw * upbringingFitMult(state, member)));
}

/**
 * 教养年度成长：基础开蒙 +2（6-14 岁窗口自动发生）＋ 月例档 +2/+4/+6（§1 联动）
 * ＋ 西席在聘 +4 ＋ 亲自考课 +4（考课即时结算，不在此处），整体 × 异相契合修正。
 * 全俭·无西席 8 年 = 32；全中·有西席 = 80；全丰·西席·考课封顶 100。
 */
export function settleUpbringing(state: FamilyState): string[] {
  const household = state.household;
  if (!household) return [];
  const lines: string[] = [];
  upbringingChildren(state).forEach((member) => {
    const grown = upbringingYearGain(state, member);
    const before = member.upbringing ?? 0;
    member.upbringing = clamp(before + grown, 0, 100);
    lines.push(`${member.name}承教，教养 ${before} → ${member.upbringing}`);
  });
  if (lines.length) {
    state.eventHistory.unshift(`第${state.year}年，后宅：${lines.join('；')}`);
  }
  return lines;
}

/** 议程动作「延请西席」：25 银请先生进府教读，聘期 3 年，期间 6-14 岁孩子教养每年 +4。 */
export function resolveTutorChoice(state: FamilyState): HouseholdResult {
  const access = canAccessHousehold(state);
  if (!access.ok) return access;
  prepareHouseholdYear(state);
  const household = state.household!;
  if (household.tutorUntilYear >= state.year) {
    return { ok: false, message: `西席已在聘（教读到第 ${household.tutorUntilYear} 年），无需再请。` };
  }
  if (household.annualActions <= 0 && globalActionPowerOf(state) <= 0) {
    return { ok: false, message: '本年大宅行动已经用尽；可下一年再延请西席，或使用已有的全局行动力。' };
  }
  if (state.silver < 25) return { ok: false, message: '延请西席需 25 银，当前内库不足。' };
  state.silver -= 25;
  household.tutorUntilYear = state.year + 3;
  if (household.annualActions > 0) household.annualActions -= 1;
  else spendGlobalActionPower(state);
  const msg = `延请西席进府，教读到第 ${household.tutorUntilYear} 年；族中 6-14 岁孩子每年教养 +4。`;
  household.lastReport = msg;
  state.eventHistory.unshift(`第${state.year}年，后宅：${msg}`);
  return { ok: true, message: msg };
}

/** 议程动作「亲自考课」：花 1 点大宅行动，给指定孩子当年教养 +4；孩子文才低于 40 时会因考砸多记一笔怨气。 */
export function resolveExamTutorChoice(state: FamilyState, memberId: number): HouseholdResult {
  const access = canAccessHousehold(state);
  if (!access.ok) return access;
  prepareHouseholdYear(state);
  const household = state.household!;
  if (household.annualActions <= 0 && globalActionPowerOf(state) <= 0) {
    return { ok: false, message: '本年大宅行动已经用尽；可下一年再考课，或使用已有的全局行动力。' };
  }
  const member = getMember(state, memberId);
  if (!member) return { ok: false, message: '族人不存在。' };
  if (!upbringingChildren(state).some((child) => child.id === memberId)) {
    return { ok: false, message: `${member.name}不在 6-14 岁的承教窗口内，考课无从谈起。` };
  }
  if (household.annualActions > 0) household.annualActions -= 1;
  else spendGlobalActionPower(state);
  const before = member.upbringing ?? 0;
  member.upbringing = clamp(before + 4, 0, 100);
  const failed = member.culture < 40;
  let msg = `你亲自考课，${member.name}教养 ${before} → ${member.upbringing}`;
  if (failed) {
    const target = profile(state, member);
    target.grievance = clamp(target.grievance + 4);
    msg += '；文才不足，孩子考砸了，多记一笔怨气。';
  } else {
    msg += '，答得不错，孩子记住了这次亲近。';
  }
  // P1-家学：考课 → 诗礼家学 +2。
  if (addStylePoints(state, '诗礼', 2) > 0) msg += '（诗礼家学 +2）';
  household.lastReport = msg;
  state.eventHistory.unshift(`第${state.year}年，后宅：${msg}`);
  return { ok: true, message: msg };
}

export function resolveHouseholdChoice(state: FamilyState, choiceId: string): HouseholdResult {
  const access = canAccessHousehold(state);
  if (!access.ok) return access;
  prepareHouseholdYear(state);
  const household = state.household!;
  const event = householdEvent(state);
  const currentHead = head(state);
  if (!event) return { ok: false, message: '当前没有需要家主裁量的后宅事件。' };
  if (!currentHead) return { ok: false, message: '家主不在世或不在府中，不能替全宅作出裁断。' };
  const choice = event.choices.find((item) => item.id === choiceId);
  if (!choice) return { ok: false, message: '这件家事已经变化，请重新打开大宅。' };
  // 「暂缓」是内库见底时的保底出口：不花银钱、也不占行动力，只承担家宅代价。
  const isDefer = choice.id === 'defer';
  if (!isDefer && household.annualActions <= 0 && globalActionPowerOf(state) <= 0) {
    return { ok: false, message: '本年大宅行动已经用尽；可下一年再处理，或使用已有的全局行动力。' };
  }
  const silverCost = choice.silverCost ?? 0;
  if (state.silver < silverCost) {
    return { ok: false, message: `${choice.label}需要 ${silverCost} 银，当前内库不足，不能先动用行动力。` };
  }
  const currentWife = wife(state);
  let message = '';
  switch (`${event.id}:${choiceId}`) {
    case 'household-expense:pay':
      household.householdPressure = clamp(household.householdPressure - 12);
      household.harmony = clamp(household.harmony + 7);
      livingMembers(state).forEach((member) => adjustProfile(state, member.id, { trust: member.householdRole === '妾室' ? 2 : 1, grievance: -2 }));
      addConsequence(state, 'expense-rebound', state.year + 1, '本季家用按时发放，家中少了一层互相猜疑。', { harmony: 3, householdPressure: -3 });
      message = '你先把家用补齐，内库变薄了一点，但家中的人知道承诺不是空话。';
      break;
    case 'household-expense:cut':
      household.householdPressure = clamp(household.householdPressure + 6);
      household.harmony = clamp(household.harmony - (state.houseRule ? 3 : 8));
      livingMembers(state).filter((member) => member.householdRole === '妾室').forEach((member) => adjustProfile(state, member.id, { trust: -4, grievance: 6 }));
      message = '你按账面削减了开支，数字暂时好看了，几间房却开始重新计算自己在家中的分量。';
      break;
    case 'household-expense:wife':
      if (!currentWife) return { ok: false, message: '没有在世正室可以承接内库核定。' };
      household.managementAuthority = clamp(household.managementAuthority + 8);
      household.householdPressure = clamp(household.householdPressure - (currentWife.insight >= 55 ? 10 : 4));
      household.harmony = clamp(household.harmony + (profile(state, currentWife).trust >= 50 ? 5 : 1));
      adjustProfile(state, currentWife.id, { trust: 6, affection: 2, grievance: -3 });
      addConsequence(state, 'wife-led-budget', state.year + 1, `${currentWife.name}整理完一季账目，发现了两处可以不伤体面的节省。`, { householdPressure: -4, harmony: 4 });
      message = `${currentWife.name}接过内库账册，家主保留最终责任，她也获得了可以真正做事的权限。`;
      break;
    case 'child-favoritism:equal': {
      household.harmony = clamp(household.harmony + 6); household.householdPressure = clamp(household.householdPressure - 4);
      livingMembers(state).filter((member) => roleOf(member, state) === '子女').forEach((member) => {
        member.culture = Math.min(999, member.culture + 2);
        adjustProfile(state, member.id, { trust: 3, grievance: -3 });
      });
      message = '你补齐了每个孩子的基本教养，没人因此立刻胜出，但也没人被迫把失落记成仇。';
      break;
    }
    case 'child-favoritism:heir': {
      const child = targetChild(state);
      if (!child) return { ok: false, message: '当前没有明确的成年继承候选。' };
      child.culture = Math.min(999, child.culture + 8); child.insight = Math.min(999, child.insight + 4);
      adjustProfile(state, child.id, { trust: 5, affection: 3 });
      livingMembers(state).filter((member) => member.id !== child.id && roleOf(member, state) === '子女').forEach((member) => adjustProfile(state, member.id, { grievance: 7, trust: -3 }));
      household.householdPressure = clamp(household.householdPressure + 5);
      addConsequence(state, 'favored-child-memory', state.year + 2, `${child.name}的学业见长，但其他孩子开始询问家主真正看重的是什么。`, { householdPressure: 4, memberId: child.id, memberMorality: 1 });
      message = `你把先生与时间集中给了${child.name}，成才机会增加，兄弟姐妹之间的距离也被写得更清楚。`;
      break;
    }
    case 'child-favoritism:wife':
      if (!currentWife) return { ok: false, message: '没有在世正室可以安排家塾。' };
      household.managementAuthority = clamp(household.managementAuthority + 5);
      household.harmony = clamp(household.harmony + 4);
      adjustProfile(state, currentWife.id, { trust: 4, affection: 1 });
      message = `${currentWife.name}重新排了家塾次序，家主没有指定谁更重要，孩子们至少知道规则从何而来。`;
      break;
    case 'status-dispute:rules':
      household.householdPressure = clamp(household.householdPressure - (state.houseRule ? 10 : 3));
      household.harmony = clamp(household.harmony + (state.houseRule ? 3 : -2));
      livingMembers(state).filter((member) => member.householdRole === '妾室').forEach((member) => adjustProfile(state, member.id, { grievance: state.houseRule ? -3 : 2 }));
      message = state.houseRule ? '你按既有家规处理，争执没有变成临时的看人下菜。' : '你临时定下了名分顺序，事情停了，但有人已经开始要求把这条写成家规。';
      break;
    case 'status-dispute:mediate':
      household.householdPressure = clamp(household.householdPressure - 5);
      household.harmony = clamp(household.harmony + 3);
      message = '分别问过之后，争执从名分落回到月例、照料与外家往来，终于有了可以修补的地方。';
      break;
    case 'status-dispute:public': {
      household.householdPressure = clamp(household.householdPressure - 12);
      household.harmony = clamp(household.harmony - 5);
      const target = livingMembers(state).filter((member) => member.householdRole === '妾室').sort((a, b) => profile(state, b).grievance - profile(state, a).grievance)[0];
      if (target) adjustProfile(state, target.id, { grievance: 15, trust: -10 });
      message = '你当众给了一方明确说法，表面立刻安静，受裁的一方也把这次羞辱记进了往后每次分配。';
      break;
    }
    case 'wife-management:delegate':
      if (!currentWife) return { ok: false, message: '没有正室可以授权。' };
      household.managementAuthority = clamp(household.managementAuthority + 14);
      household.harmony = clamp(household.harmony + (currentWife.morality >= 60 ? 8 : 2));
      adjustProfile(state, currentWife.id, { trust: 8, affection: 2, grievance: -5 });
      addConsequence(state, 'wife-autonomy', state.year + 1, `${currentWife.name}主动替家主挡下了一桩家事，后宅治理不再全靠家主亲自出面。`, { householdPressure: -6, harmony: 5 });
      message = `${currentWife.name}正式接过管家权，若她的判断被长期尊重，家宅会获得真正的治理能力。`;
      break;
    case 'wife-management:review': {
      household.managementAuthority = clamp(household.managementAuthority - 2);
      adjustProfile(state, currentWife?.id, { trust: -3, grievance: 3 });
      message = '你保留了最后复核权，也让正室知道她的权限随时可能被收回。';
      break;
    }
    case 'wife-management:steward':
      household.managementAuthority = clamp(household.managementAuthority + 4);
      household.householdPressure = clamp(household.householdPressure - 3);
      addConsequence(state, 'steward-audit', state.year + 1, '管事的账册送来复核，里面有一笔含糊的临时支出。', { householdPressure: 5 });
      message = '管事分担了日常冲突，家主暂时轻松，却必须记得以后查他的账。';
      break;
    case 'concubine-alliance:separate':
      household.householdPressure = clamp(household.householdPressure - 9);
      household.harmony = clamp(household.harmony - 2);
      livingMembers(state).filter((member) => member.householdRole === '妾室').forEach((member) => adjustProfile(state, member.id, { affection: -2, grievance: 2 }));
      message = '你把两房的居所与差事分开，减少了摩擦，也让她们失去了原本能互相照应的空间。';
      break;
    case 'concubine-alliance:allow':
      if (livingMembers(state).filter((member) => member.householdRole === '妾室').every((member) => profile(state, member).trust >= 45)) {
        household.harmony = clamp(household.harmony + 8); household.householdPressure = clamp(household.householdPressure - 4);
        message = '你允许她们共同照料孩子，互相帮手变成了家宅里少数稳定的关系。';
      } else {
        household.householdPressure = clamp(household.householdPressure + 7);
        message = '你允许她们往来，却低估了彼此的不安全感，互助很快混进了新的流言。';
      }
      break;
    case 'concubine-alliance:ask':
      household.householdPressure = clamp(household.householdPressure - 5);
      message = '分别问话后，你确认她们结盟主要是为了孩子与月例安全，暂时没有越过家规的证据。';
      break;
    case 'child-favoritism:defer':
      household.householdPressure = clamp(household.householdPressure + 5);
      livingMembers(state).filter((member) => roleOf(member, state) === '子女')
        .forEach((member) => adjustProfile(state, member.id, { trust: -2, grievance: 3 }));
      message = '你把偏爱的事压了下去，一文钱也没花，孩子们却在心里各自记下了这笔沉默。';
      break;
    case 'wife-management:defer':
      household.managementAuthority = clamp(household.managementAuthority - 3);
      household.householdPressure = clamp(household.householdPressure + 4);
      adjustProfile(state, currentWife?.id, { trust: -3, grievance: 4 });
      message = '你没有给正室明确授权，内库省下一笔开销，她也开始把该管的事推回给你。';
      break;
    case 'concubine-alliance:defer':
      household.householdPressure = clamp(household.householdPressure + 6);
      livingMembers(state).filter((member) => member.householdRole === '妾室')
        .forEach((member) => adjustProfile(state, member.id, { grievance: 4, trust: -1 }));
      message = '你暂不干预，两房的往来越过越自然，家中的资源与心思也更难拆开。';
      break;
    case 'rumor:verify':
      household.householdPressure = clamp(household.householdPressure - 7); household.harmony = clamp(household.harmony + 2);
      addConsequence(state, 'rumor-proof', state.year + 1, '查证结果送回，流言中的一半只是下人把两笔账混在了一起。', { harmony: 4, householdPressure: -4 });
      message = '你先查证再裁断，家中的人未必都满意，却知道下一次说话要拿证据。';
      break;
    case 'rumor:scold':
      household.householdPressure = clamp(household.householdPressure - 4); household.harmony = clamp(household.harmony - 9);
      livingMembers(state).forEach((member) => adjustProfile(state, member.id, { trust: -3, grievance: 4 }));
      message = '你先用训斥压住了偏厅的声音，事实尚未查清，所有人却都开始小心收起自己的话。';
      break;
    case 'rumor:wait':
      household.householdPressure = clamp(household.householdPressure + 4);
      message = '你暂缓裁断，避免了误伤，但流言会在没有结论的日子里自己长出形状。';
      break;
    case 'illness-care:medicine': {
      const patient = livingMembers(state).find((member) => member.sickUntilYear === state.year);
      if (!patient) return { ok: false, message: '当前没有需要动用家宅照料的病人。' };
      if (state.medicine < 1) return { ok: false, message: '药材不足，先在药园、医馆或市集补足。' };
      state.medicine -= 1; patient.vitality = Math.min(999, patient.vitality + 3);
      adjustProfile(state, patient.id, { trust: 8, grievance: -5 });
      household.harmony = clamp(household.harmony + 4);
      message = `${patient.name}用上了药材，病中不只身体记住了这份照料。`;
      break;
    }
    case 'illness-care:wife': {
      if (!currentWife) return { ok: false, message: '没有正室可以统筹照料。' };
      const patient = livingMembers(state).find((member) => member.sickUntilYear === state.year);
      if (patient) adjustProfile(state, patient.id, { trust: currentWife.insight >= 50 ? 7 : 3, grievance: -3 });
      household.managementAuthority = clamp(household.managementAuthority + 5);
      household.harmony = clamp(household.harmony + 5);
      message = `${currentWife.name}安排了探病、煎药与轮值，病人少了一层被家族遗忘的恐惧。`;
      break;
    }
    case 'illness-care:separate': {
      const patient2 = livingMembers(state).find((member) => member.sickUntilYear === state.year);
      if (patient2) adjustProfile(state, patient2.id, { trust: -4, grievance: 5 });
      household.harmony = clamp(household.harmony - 3);
      message = '各房自行照料，家主没有增加额外开支，却让病人感觉自己被分在了家族边缘。';
      break;
    }
    case 'inheritance-prep:appoint': {
      const candidate = targetChild(state);
      if (!candidate) return { ok: false, message: '当前没有可以公布的继承候选。' };
      state.designatedHeirId = candidate.id;
      household.householdPressure = clamp(household.householdPressure - 14);
      household.harmony = clamp(household.harmony - 4);
      livingMembers(state).filter((member) => member.id !== candidate.id && roleOf(member, state) === '子女').forEach((member) => adjustProfile(state, member.id, { grievance: 9, trust: -4 }));
      addConsequence(state, 'inheritance-memory', state.year + 2, `${candidate.name}被公开列为继承候选，其他孩子开始重新安排自己的出路。`, { householdPressure: 5, memberId: candidate.id, memberMorality: 1 });
      message = `你把继承原则讲清楚，家宅少了猜测，却让${candidate.name}之外的孩子更早面对现实。`;
      break;
    }
    case 'inheritance-prep:observe':
      household.householdPressure = clamp(household.householdPressure + 5);
      message = '你继续观察，保留了选择空间，也把竞争留在了每一日的相处里。';
      break;
    case 'inheritance-prep:teach':
      livingMembers(state).filter((member) => roleOf(member, state) === '子女' && member.age >= state.adultAge).forEach((member) => {
        member.insight = Math.min(999, member.insight + 3);
        adjustProfile(state, member.id, { trust: 2, grievance: -2 });
      });
      household.householdPressure = clamp(household.householdPressure - 6);
      message = '你让成年子女都参与家业，继承人不再是唯一能决定全家生计的人。';
      break;
    case 'allowance-disparity:level-up': {
      const profsAll = Object.values(household.profiles)
        .filter((p) => state.members.some((m) => m.id === p.memberId && m.alive && !m.departed));
      profsAll.forEach((p) => { p.allowance = '丰'; adjustProfile(state, p.memberId, { grievance: -4, trust: 2 }); });
      household.harmony = clamp(household.harmony + 8);
      household.householdPressure = clamp(household.householdPressure - 6);
      message = '你把各房月例都补到了「丰」，账上多花一笔，几房的人不再为待遇差别争来争去。';
      break;
    }
    case 'allowance-disparity:keep': {
      const lowest = Object.values(household.profiles)
        .filter((p) => state.members.some((m) => m.id === p.memberId && m.alive && !m.departed))
        .sort((a, b) => allowanceCost(allowanceOf(a)) - allowanceCost(allowanceOf(b)))[0];
      if (lowest) {
        adjustProfile(state, lowest.memberId, { grievance: 8, trust: -3 });
        // P1-宅斗：维持现状 → 最低档妾室的盟友怨气连带 +4。
        lowest.allianceIds.forEach((allyId) => adjustProfile(state, allyId, { grievance: 4 }));
      }
      household.householdPressure = clamp(household.householdPressure + 4);
      message = '你维持了现状，账目没有变化，拿少一份的人把这差别记成了自己的位置，结盟的人也跟着不痛快。';
      break;
    }
    case 'allowance-disparity:ledger':
      household.managementAuthority = clamp(household.managementAuthority + 4);
      household.harmony = clamp(household.harmony + 3);
      message = '账房公开了月例条目与来由，差别还在，但至少写在明处，不再靠猜。';
      break;
    case 'treasury-shortfall:pawn':
      household.harmony = clamp(household.harmony + 6);
      household.unpaidAllowanceYears = 0;
      addConsequence(state, 'shortfall-recover', state.year + 1, '亏空的窟窿暂时填上，家底薄了一层，下人的议论慢慢平息。', { householdPressure: -8, harmony: 3 });
      message = '你动用了私房补上亏空，家宅先稳住，往后的用度却要重新掂量。';
      break;
    case 'treasury-shortfall:trim': {
      const profsTrim = Object.values(household.profiles)
        .filter((p) => state.members.some((m) => m.id === p.memberId && m.alive && !m.departed));
      profsTrim.forEach((p) => {
        const cur = allowanceOf(p);
        p.allowance = cur === '丰' ? '中' : cur === '中' ? '俭' : '俭';
        adjustProfile(state, p.memberId, { grievance: 4, trust: -2 });
      });
      household.unpaidAllowanceYears = 0;
      household.householdPressure = clamp(household.householdPressure - 10);
      message = '你把月例标准整体降了一档，账面立刻平衡，各房却记下了这次削减。';
      break;
    }
    case 'treasury-shortfall:sell': {
      const sellable = Object.values(state.industries)
        .filter((ind) => ind.level > 0 && ind.annualIncome > 0)
        .sort((a, b) => a.level - b.level || a.annualIncome - b.annualIncome);
      if (!sellable.length) return { ok: false, message: '没有可变卖的产银产业。' };
      const sold = sellable[0];
      sold.level -= 1;
      applyResourceDelta(state, { silver: 60 });
      household.unpaidAllowanceYears = 0;
      household.householdPressure = clamp(household.householdPressure - 8);
      message = `你变卖了${sold.name}的一级产业，换回 60 银应急，内库亏空暂且填平。`;
      break;
    }
    case 'child-rebellion:strict': {
      const rebel = upbringingChildren(state)[0];
      if (rebel) {
        rebel.upbringing = clamp((rebel.upbringing ?? 0) + 8, 0, 100);
        adjustProfile(state, rebel.id, { grievance: 8, trust: -2 });
      }
      household.householdPressure = clamp(household.householdPressure + 2);
      message = '你严加管教，课业压得更紧；孩子记住了这份严苛，家里的气氛也绷了一分。';
      break;
    }
    case 'child-rebellion:switch': {
      const rebel = upbringingChildren(state)[0];
      if (rebel) {
        rebel.division = '闲置';
        rebel.upbringing = clamp((rebel.upbringing ?? 0) + 4, 0, 100);
        adjustProfile(state, rebel.id, { trust: 3, grievance: -3 });
      }
      message = '你让孩子换一条路重新开蒙，旧课业作废，他反而愿意学了，怨气也散了不少。';
      break;
    }
    case 'child-rebellion:letgo': {
      household.householdPressure = clamp(household.householdPressure + 3);
      message = '你暂且放养，孩子自在了，管教缺位的那份压力记在了家宅账上。';
      break;
    }
    case 'concubine-rivalry:gift-both': {
      const rivalry = concubineProfiles(state);
      if (rivalry.length >= 2) {
        const sorted = [...rivalry].sort((a, b) => a.profile.affection - b.profile.affection);
        adjustProfile(state, sorted[0].member.id, { affection: 4 });
        adjustProfile(state, sorted[sorted.length - 1].member.id, { affection: 4 });
        household.harmony = clamp(household.harmony + 3);
        message = `你给${sorted[0].member.name}与${sorted[sorted.length - 1].member.name}各添了一份体面，宠爱各涨 4，风浪暂时压下去。`;
      } else {
        message = '你给两房各添了一份体面，宠爱各涨 4。';
      }
      break;
    }
    case 'concubine-rivalry:favor-one': {
      const rivalry = concubineProfiles(state);
      if (rivalry.length >= 2) {
        const sorted = [...rivalry].sort((a, b) => b.profile.affection - a.profile.affection);
        const favored = sorted[0];
        const shunned = sorted[sorted.length - 1];
        adjustProfile(state, favored.member.id, { affection: 10 });
        adjustProfile(state, shunned.member.id, { grievance: 12 });
        // 独宠时盟友怨气再 +6。
        shunned.profile.allianceIds.forEach((allyId) => adjustProfile(state, allyId, { grievance: 6 }));
        message = `你独宠了${favored.member.name}；${shunned.member.name}怨气 +12${shunned.profile.allianceIds.length ? '，结盟的人怨气再 +6' : ''}。`;
      } else {
        message = '你独宠了受偏爱的那一位，另一位怨气 +12。';
      }
      break;
    }
    case 'concubine-rivalry:rotate': {
      household.householdPressure = clamp(household.householdPressure - 5);
      message = '你定下轮值规矩，谁也不能独占恩宠，宅里的压力回落了 5。';
      break;
    }
    case 'private-hoard:seize': {
      const hoarders = concubineProfiles(state);
      if (hoarders.length) {
        // 查抄对象：结盟最多（最有私房本钱）或首位在册妾室；银钱 20~50 确定性 roll。
        const target = hoarders.sort((a, b) => b.profile.allianceIds.length - a.profile.allianceIds.length)[0];
        const silver = 20 + Math.floor(stableRoll(state.year, target.member.id, 89) * 31);
        applyResourceDelta(state, { silver });
        adjustProfile(state, target.member.id, { grievance: 15 });
        // 盟友怨气连带 +8。
        target.profile.allianceIds.forEach((allyId) => adjustProfile(state, allyId, { grievance: 8 }));
        message = `你查抄了${target.member.name}的私房，得银 ${silver}；她怨气 +15${target.profile.allianceIds.length ? '，盟友怨气连带 +8' : ''}。`;
      } else {
        message = '你查抄了私房，得银 20~50，该妾怨气 +15。';
      }
      break;
    }
    case 'private-hoard:tolerate': {
      household.householdPressure = clamp(household.householdPressure + 4);
      message = '你默许了账外的私房，表面风平浪静，压力却记在了家宅账上 +4。';
      break;
    }
    case 'private-hoard:quota': {
      household.householdPressure = clamp(household.householdPressure - 3);
      concubineProfiles(state).forEach(({ member }) => adjustProfile(state, member.id, { grievance: -5 }));
      message = '你立下定额私房的规矩，账外之财上了明面，怨气各降 5、压力 −3。';
      break;
    }
    // ===== H9-H23 新增家事结算（2026-10-30）=====
    case 'tutor-conflict:raise': {
      household.tutorUntilYear = Math.max(household.tutorUntilYear, state.year) + 2;
      addStylePoints(state, '诗礼', 4);
      upbringingChildren(state).forEach((child) => adjustProfile(state, child.id, { trust: 2 }));
      message = `你添了束脩，先生留了下来，聘期延到第 ${household.tutorUntilYear} 年，诗礼家学 +4。`;
      break;
    }
    case 'tutor-conflict:replace': {
      household.tutorUntilYear = state.year + 3;
      addStylePoints(state, '诗礼', 2);
      const weakest = [...upbringingChildren(state)]
        .sort((a, b) => (a.upbringing ?? 0) - (b.upbringing ?? 0))[0];
      if (weakest) {
        weakest.upbringing = clamp((weakest.upbringing ?? 0) + 3, 0, 100);
        adjustProfile(state, weakest.id, { trust: 3, grievance: -2 });
      }
      message = `你另请了一位更有名的先生，聘期重算到第 ${household.tutorUntilYear} 年${weakest ? `，${weakest.name}的课业终于跟上` : ''}。`;
      break;
    }
    case 'tutor-conflict:release': {
      household.tutorUntilYear = 0;
      household.householdPressure = clamp(household.householdPressure + 5);
      upbringingChildren(state).forEach((child) => adjustProfile(state, child.id, { grievance: 3, trust: -2 }));
      message = '西席收拾书箱走了，府里省下一笔束脩，孩子们的课业从此只剩开蒙与月例。';
      break;
    }
    case 'tutor-conflict:defer': {
      household.householdPressure = clamp(household.householdPressure + 3);
      upbringingChildren(state).forEach((child) => adjustProfile(state, child.id, { grievance: 2 }));
      message = '你把信压在案上没回，先生每天照旧来，只是讲义念得越来越快。';
      break;
    }
    case 'dowry-dispute:return': {
      const lady = livingMembers(state).find((member) => member.gender === '女'
        && member.age >= state.adultAge
        && !member.inPalace
        && !member.departed);
      if (lady) adjustProfile(state, lady.id, { trust: 8, grievance: -6 });
      household.householdPressure = clamp(household.householdPressure - 4);
      addStylePoints(state, '诗礼', 3);
      message = `你把妆奁照单归了${lady ? lady.name : '本人'}自持，账上少一笔周转，府里人却知道这家不吞私产。`;
      break;
    }
    case 'dowry-dispute:merge': {
      const lady = livingMembers(state).find((member) => member.gender === '女'
        && member.age >= state.adultAge
        && !member.inPalace
        && !member.departed);
      const gain = 25 + Math.floor(stableRoll(state.year, lady?.id ?? 1, 61) * 16);
      applyResourceDelta(state, { silver: gain });
      if (lady) adjustProfile(state, lady.id, { grievance: 12, trust: -6 });
      household.householdPressure = clamp(household.householdPressure + 5);
      message = `妆奁并进了公账，内库多出 ${gain} 银，${lady ? lady.name : '本人'}从此每笔用度都要先问一句。`;
      break;
    }
    case 'dowry-dispute:ledger': {
      household.managementAuthority = clamp(household.managementAuthority + 5);
      household.householdPressure = clamp(household.householdPressure - 4);
      message = '账房单独立了一册嫁妆清册，公私两清，几房人不再为谁动了谁的箱子猜来猜去。';
      break;
    }
    case 'dowry-dispute:defer': {
      household.householdPressure = clamp(household.householdPressure + 4);
      const lady = livingMembers(state).find((member) => member.gender === '女'
        && member.age >= state.adultAge
        && !member.inPalace
        && !member.departed);
      if (lady) adjustProfile(state, lady.id, { grievance: 5, trust: -2 });
      message = '妆奁仍押在账房，你没给说法；她会自己记住这份含糊。';
      break;
    }
    case 'kitchen-corruption:audit': {
      const recovered = 12 + Math.floor(stableRoll(state.year, 71, 73) * 17);
      applyResourceDelta(state, { silver: recovered });
      household.managementAuthority = clamp(household.managementAuthority + 5);
      household.householdPressure = clamp(household.householdPressure - 5);
      message = `你逐笔对了市价，追回 ${recovered} 银，灶上从此不敢把两成差价说得太理直气壮。`;
      break;
    }
    case 'kitchen-corruption:replace': {
      household.householdPressure = clamp(household.householdPressure - 6);
      household.managementAuthority = clamp(household.managementAuthority + 4);
      addStylePoints(state, '商贾', 3);
      message = '你换掉了采买管事，另立一日一报的规矩，商贾家学 +3。';
      break;
    }
    case 'kitchen-corruption:ignore': {
      household.householdPressure = clamp(household.householdPressure + 3);
      addConsequence(state, 'kitchen-leak', state.year + 1, '厨下照旧在采买上抽两成，内库悄悄漏了一笔。', { silver: -8, householdPressure: 2 });
      message = '你睁一只眼闭一只眼，灶上的差价照旧，明年内库会少一笔银。';
      break;
    }
    case 'kitchen-corruption:defer': {
      household.householdPressure = clamp(household.householdPressure + 4);
      message = '你把采买账推回账房，灶上照旧，家中下人开始掂量家主到底知不知道。';
      break;
    }
    case 'servant-flight:raise-wage': {
      household.householdPressure = clamp(household.householdPressure - 8);
      household.harmony = clamp(household.harmony + 4);
      livingMembers(state).forEach((member) => adjustProfile(state, member.id, { trust: 2 }));
      message = '你给下人涨了一档月钱，逃籍的事没人再提，府里的差事重新有人抢着做。';
      break;
    }
    case 'servant-flight:hunt': {
      household.householdPressure = clamp(household.householdPressure - 4);
      livingMembers(state).forEach((member) => adjustProfile(state, member.id, { trust: -3 }));
      message = '你托人把逃籍者寻了回来，府里规矩立住了，其余下人也记住了这家不讲情面。';
      break;
    }
    case 'servant-flight:let-go': {
      household.householdPressure = clamp(household.householdPressure + 6);
      household.managementAuthority = clamp(household.managementAuthority - 3);
      message = '你任他们自去，府里少了几双手，往后差事更没人愿意接。';
      break;
    }
    case 'servant-flight:defer': {
      household.householdPressure = clamp(household.householdPressure + 5);
      message = '你没有处置逃籍的事，剩下的下人私下议论府里还能撑多久。';
      break;
    }
    case 'clan-visit:feast': {
      applyResourceDelta(state, { influence: 4 });
      household.managementAuthority = clamp(household.managementAuthority + 7);
      household.householdPressure = clamp(household.householdPressure - 4);
      addConsequence(state, 'clan-backing', state.year + 2, '族老在族议上替这家说了话，分族田时少了一层刁难。', { influence: 3 });
      message = '你设宴留饭，把族田与祠堂的事摊开说了，族老走时脸色松了下来，势力 +4、权威 +7。';
      break;
    }
    case 'clan-visit:gift': {
      applyResourceDelta(state, { influence: 2 });
      household.managementAuthority = clamp(household.managementAuthority + 2);
      message = '你各送一份程仪送客，礼数不缺，话没往深处谈，族老也就不便多问。';
      break;
    }
    case 'clan-visit:cold': {
      applyResourceDelta(state, { influence: -3 });
      household.managementAuthority = clamp(household.managementAuthority - 4);
      household.householdPressure = clamp(household.householdPressure + 4);
      message = '你只按辈分叙了礼，族老在门房等了半晌，族中从此会说这家眼睛长在头顶。';
      break;
    }
    case 'clan-visit:defer': {
      household.managementAuthority = clamp(household.managementAuthority - 3);
      household.householdPressure = clamp(household.householdPressure + 3);
      message = '你称病没有露面，族老坐了半个时辰才走，这件事会被记到下一年。';
      break;
    }
    case 'ancestral-rite:grand': {
      addStylePoints(state, '诗礼', 8);
      household.harmony = clamp(household.harmony + 6);
      household.managementAuthority = clamp(household.managementAuthority + 6);
      message = '你备了三牲、请了乐、开了三日祠门，族中老小都看见这家还认规矩，诗礼家学 +8。';
      break;
    }
    case 'ancestral-rite:simple': {
      addStylePoints(state, '诗礼', 3);
      household.harmony = clamp(household.harmony + 2);
      message = '你按旧例供了一桌，礼数到了，祠堂里没人多话。';
      break;
    }
    case 'ancestral-rite:skip': {
      addStylePoints(state, '诗礼', 1);
      household.harmony = clamp(household.harmony - 4);
      livingMembers(state).filter((member) => member.age >= 55).forEach((member) => adjustProfile(state, member.id, { grievance: 5 }));
      message = '你只在牌位前上了一炷香，省下二十余银，长辈的脸色却沉了一整年。';
      break;
    }
    case 'ancestral-rite:defer': {
      household.householdPressure = clamp(household.householdPressure + 3);
      livingMembers(state).filter((member) => member.age >= 55).forEach((member) => adjustProfile(state, member.id, { grievance: 4 }));
      message = '你把开祠改到下一年，祠门未开，族中老人把这笔记得很清楚。';
      break;
    }
    case 'wet-nurse:hire': {
      const infant = livingMembers(state).find((member) => roleOf(member, state) === '子女' && member.age < 6);
      if (infant) {
        infant.vitality = Math.min(999, infant.vitality + 2);
        const mother = infant.parentsIds?.length
          ? livingMembers(state).find((member) => member.gender === '女' && infant.parentsIds!.includes(member.id))
          : undefined;
        if (mother) adjustProfile(state, mother.id, { trust: 5, grievance: -3 });
      }
      household.harmony = clamp(household.harmony + 4);
      message = '你另聘了一位老成乳母，孩子有人正经带着，生母的眉头也松了。';
      break;
    }
    case 'wet-nurse:keep': {
      household.householdPressure = clamp(household.householdPressure + 3);
      message = '你维持原样，两位乳母继续明争暗斗，孩子的作息跟着乱。';
      break;
    }
    case 'wet-nurse:wife-assign': {
      household.managementAuthority = clamp(household.managementAuthority + 4);
      household.householdPressure = clamp(household.householdPressure - 4);
      if (currentWife) adjustProfile(state, currentWife.id, { trust: 4 });
      message = `${currentWife ? currentWife.name : '正室'}重排了乳母班次，谁抱孩子、谁守夜都写在了纸上。`;
      break;
    }
    case 'wet-nurse:defer': {
      household.householdPressure = clamp(household.householdPressure + 4);
      message = '你没有定夺，孩子两头抱，两位乳母各自说对方偷懒。';
      break;
    }
    case 'school-fee:pay': {
      upbringingChildren(state).forEach((child) => {
        child.upbringing = clamp((child.upbringing ?? 0) + 4, 0, 100);
      });
      addStylePoints(state, '诗礼', 3);
      message = '你足额纳了束脩，先生添了讲席，承教的孩子教养各 +4，诗礼家学 +3。';
      break;
    }
    case 'school-fee:bargain': {
      upbringingChildren(state).forEach((child) => {
        child.upbringing = clamp((child.upbringing ?? 0) + 2, 0, 100);
      });
      addStylePoints(state, '诗礼', 1);
      household.householdPressure = clamp(household.householdPressure + 2);
      message = '你把束脩压到半席，孩子教养各 +2，先生讲得少了半堂，脸色也不大好看。';
      break;
    }
    case 'school-fee:self': {
      addStylePoints(state, '诗礼', 2);
      household.householdPressure = clamp(household.householdPressure + 3);
      upbringingChildren(state).forEach((child) => adjustProfile(state, child.id, { grievance: 3 }));
      message = '你亲自坐进书房授课，一文钱没花，孩子却觉得父亲比先生更严。';
      break;
    }
    case 'school-fee:defer': {
      household.householdPressure = clamp(household.householdPressure + 5);
      message = '你押后再议，今年照旧一席，两个孩子的课业只能挤在一张桌上。';
      break;
    }
    case 'drunken-son:compensate': {
      const son = adultChildren(state).find((member) => member.gender === '男');
      if (son) {
        son.morality = clamp(son.morality + 2, 0, 999);
        adjustProfile(state, son.id, { trust: 4, grievance: -4 });
      }
      household.householdPressure = clamp(household.householdPressure - 6);
      household.managementAuthority = clamp(household.managementAuthority + 3);
      message = `你带着${son ? son.name : '儿子'}登门赔礼，事情压在了酒桌上一句话里，权威 +3、压力 −6。`;
      break;
    }
    case 'drunken-son:punish': {
      const son = adultChildren(state).find((member) => member.gender === '男');
      if (son) {
        son.morality = clamp(son.morality + 4, 0, 999);
        adjustProfile(state, son.id, { grievance: 10, trust: -4 });
      }
      household.householdPressure = clamp(household.householdPressure - 3);
      message = '你在堂前动了家法，府里从此没人敢醉着回来，儿子的怨恨也记下了。';
      break;
    }
    case 'drunken-son:cover': {
      household.householdPressure = clamp(household.householdPressure + 6);
      addConsequence(state, 'drunken-son-exposed', state.year + 2, '当年偏厅那桩醉事被人翻了出来，街面上开始有人拿它说这家的家教。', { influence: -6, householdPressure: 4 });
      message = '你用十两银子封住了消息，眼前安静了，两年后这笔账会自己找上门。';
      break;
    }
    case 'drunken-son:defer': {
      household.householdPressure = clamp(household.householdPressure + 6);
      message = '你暂且不问，儿子觉得父亲不会真管他，府里人也看出这家法度是软的。';
      break;
    }
    case 'gambling-debt:repay': {
      const son = adultChildren(state).find((member) => member.gender === '男');
      if (son) adjustProfile(state, son.id, { trust: 5, grievance: -5 });
      household.householdPressure = clamp(household.householdPressure - 8);
      addConsequence(state, 'gambling-lesson', state.year + 1, '那笔赌债还清后，儿子被罚在铺面站了一年柜台，人才算收住。', { memberId: son?.id, memberMorality: 2 });
      message = '你如数还了赌债，内库明显见薄，街面上的话头也就断了。';
      break;
    }
    case 'gambling-debt:negotiate': {
      household.householdPressure = clamp(household.householdPressure - 3);
      addConsequence(state, 'gambling-return', state.year + 2, '当年分期的那笔赌债又被翻出来，债主拿着字据再登门。', { silver: -20, householdPressure: 5 });
      message = '你先付一半并立了字据，债主暂时走了，两年内还会再来一次。';
      break;
    }
    case 'gambling-debt:refuse': {
      household.householdPressure = clamp(household.householdPressure + 8);
      applyResourceDelta(state, { influence: -3 });
      message = '你把讨债的人赶了出去，一文未付，街上却开始传这家赖账。';
      break;
    }
    case 'gambling-debt:defer': {
      household.householdPressure = clamp(household.householdPressure + 6);
      message = '你避而不见，侧门一直关着，债主改去茶馆讲这件事。';
      break;
    }
    case 'marriage-pressure:arrange': {
      const candidate = unmarriedAdults(state)[0];
      if (candidate) adjustProfile(state, candidate.id, { affection: 6, trust: 2 });
      household.householdPressure = clamp(household.householdPressure - 3);
      message = `你托了正经媒人上门议亲，${candidate ? candidate.name : '孩子'}的婚事总算摆上了明面。`;
      break;
    }
    case 'marriage-pressure:postpone': {
      const candidate = unmarriedAdults(state)[0];
      if (candidate) adjustProfile(state, candidate.id, { grievance: -4, trust: 4 });
      livingMembers(state).filter((member) => member.age >= 55).forEach((member) => adjustProfile(state, member.id, { grievance: 5 }));
      household.householdPressure = clamp(household.householdPressure + 3);
      message = `你回绝了媒人，${candidate ? candidate.name : '孩子'}松了一口气，长辈那边却记了一笔。`;
      break;
    }
    case 'marriage-pressure:force': {
      const candidate = unmarriedAdults(state)[0];
      if (candidate) adjustProfile(state, candidate.id, { grievance: 12, trust: -8 });
      household.householdPressure = clamp(household.householdPressure - 6);
      household.managementAuthority = clamp(household.managementAuthority + 3);
      addConsequence(state, 'forced-match', state.year + 2, '当年强行定下的那门亲事成了，两口子却始终没把话说到一处。', { harmony: -5 });
      message = `你下了聘，把亲事定死，${candidate ? candidate.name : '孩子'}从此不再和父亲多说一句话。`;
      break;
    }
    case 'marriage-pressure:defer': {
      household.householdPressure = clamp(household.householdPressure + 4);
      message = '你既没答应也没回绝，媒人坐了半晌，开始犹豫要不要再来。';
      break;
    }
    case 'dowager-intervention:respect': {
      household.managementAuthority = clamp(household.managementAuthority + 7);
      household.householdPressure = clamp(household.householdPressure - 7);
      if (currentWife) adjustProfile(state, currentWife.id, { trust: -6, grievance: 6 });
      message = '你把中馈的钥匙交给了老夫人，府里立刻有人管了，正室的手却从此插不进去。';
      break;
    }
    case 'dowager-intervention:consult': {
      household.managementAuthority = clamp(household.managementAuthority + 3);
      if (currentWife) adjustProfile(state, currentWife.id, { trust: 3 });
      const elder = eldestElder(state);
      if (elder) adjustProfile(state, elder.id, { trust: 4, grievance: -4 });
      message = '你送了补品、凡事先问一句，老夫人得了体面，正室也不觉得被越过。';
      break;
    }
    case 'dowager-intervention:decline': {
      household.managementAuthority = clamp(household.managementAuthority - 4);
      household.householdPressure = clamp(household.householdPressure + 5);
      const elder = eldestElder(state);
      if (elder) adjustProfile(state, elder.id, { grievance: 8 });
      if (currentWife) adjustProfile(state, currentWife.id, { trust: 5, affection: 3 });
      message = '你婉言谢绝了老夫人的意思，长辈憋了一口气，正室却记住了家主替她挡的这一次。';
      break;
    }
    case 'dowager-intervention:defer': {
      household.householdPressure = clamp(household.householdPressure + 4);
      message = '你把话头岔开，两边都没得到一个准话，谁也没真正服气。';
      break;
    }
    case 'illness-epidemic:quarantine': {
      if (state.medicine < 2) return { ok: false, message: '药材不足 2 份，先在药园、医馆或市集补足。' };
      applyResourceDelta(state, { medicine: -2 });
      sickMembers(state).forEach((member) => {
        member.vitality = Math.min(999, member.vitality + 2);
        adjustProfile(state, member.id, { trust: 3 });
      });
      household.householdPressure = clamp(household.householdPressure - 5);
      addStylePoints(state, '医道', 2);
      message = '你把病人分了房、熬了药，时疫没有蔓延开，医道家学 +2。';
      break;
    }
    case 'illness-epidemic:doctor': {
      sickMembers(state).forEach((member) => {
        member.vitality = Math.min(999, member.vitality + 4);
        adjustProfile(state, member.id, { trust: 5, grievance: -3 });
      });
      household.harmony = clamp(household.harmony + 3);
      addStylePoints(state, '医道', 4);
      message = '你重金请了城里的名医逐人诊视，病人的脉息稳了，医道家学 +4。';
      break;
    }
    case 'illness-epidemic:pray': {
      household.householdPressure = clamp(household.householdPressure - 2);
      addStylePoints(state, '医道', 2);
      message = '你斋戒三日，府里人心略定，病还是要靠药。';
      break;
    }
    case 'illness-epidemic:defer': {
      household.householdPressure = clamp(household.householdPressure + 8);
      sickMembers(state).forEach((member) => { member.vitality = Math.max(1, member.vitality - 3); });
      message = '你让各房自己熬，病人身子更虚，府里的咳嗽声一夜比一夜密。';
      break;
    }
    case 'sibling-feud:separate-duties': {
      const sons = adultChildren(state).filter((member) => member.gender === '男');
      sons.slice(0, 2).forEach((son) => adjustProfile(state, son.id, { trust: 3, grievance: -3 }));
      household.householdPressure = clamp(household.householdPressure - 5);
      message = `你把两处差事分给了${sons.slice(0, 2).map((son) => son.name).join('与') || '两个儿子'}，兄弟各有事做，桌上的砚台不会再被砸。`;
      break;
    }
    case 'sibling-feud:head-decide': {
      const sons = adultChildren(state).filter((member) => member.gender === '男');
      const loser = sons[1] ?? sons[0];
      if (loser) adjustProfile(state, loser.id, { grievance: 10, trust: -4 });
      household.householdPressure = clamp(household.householdPressure - 4);
      message = `你按长幼当场裁断，事情停住了，${loser ? loser.name : '落败一方'}把这句判决记了十年。`;
      break;
    }
    case 'sibling-feud:elder': {
      household.managementAuthority = clamp(household.managementAuthority + 3);
      household.householdPressure = clamp(household.householdPressure - 7);
      message = '你请族中长辈出面调停，兄弟各自低了头，权威 +3、压力 −7。';
      break;
    }
    case 'sibling-feud:defer': {
      household.householdPressure = clamp(household.householdPressure + 6);
      adultChildren(state).filter((member) => member.gender === '男').slice(0, 2)
        .forEach((son) => adjustProfile(state, son.id, { grievance: 3 }));
      message = '你让兄弟自己了断，两人各自回房，谁也不肯先开口。';
      break;
    }
    case 'secret-letter:read': {
      const target = concubineProfiles(state)[0];
      if (target) adjustProfile(state, target.member.id, { trust: -4, grievance: 5 });
      applyResourceDelta(state, { influence: 2 });
      addConsequence(state, 'inlaw-move', state.year + 1, '拆开的那封密信牵出外家正在议的一桩买卖，这家因此提前避开了亏空。', { influence: 2 });
      message = '你拆了信，知道了外家正在盘算什么，那位妾室却从此把箱子上了锁。';
      break;
    }
    case 'secret-letter:burn': {
      household.householdPressure = clamp(household.householdPressure - 2);
      const target = concubineProfiles(state)[0];
      if (target) adjustProfile(state, target.member.id, { trust: 6, affection: 2 });
      message = '你把信原样烧了，一句话没问，那位妾室从此知道这家给她留了体面。';
      break;
    }
    case 'secret-letter:reply': {
      addStylePoints(state, '商贾', 3);
      applyResourceDelta(state, { influence: 3 });
      addConsequence(state, 'inlaw-favor', state.year + 2, '当年替外家回的那封信换来一个人情，对方在生意上让了一手。', { silver: 30 });
      message = '你顺势代写了回信，商贾家学 +3、势力 +3，外家从此欠这家一个人情。';
      break;
    }
    case 'secret-letter:defer': {
      household.householdPressure = clamp(household.householdPressure + 4);
      message = '你假装没看见那封信，它还压在花盆底下，谁也不知道外家下一次会写什么。';
      break;
    }
    default:
      return { ok: false, message: '家事选择无法结算。' };
  }

  if (silverCost > 0) applyResourceDelta(state, { silver: -silverCost });
  if (!isDefer) {
    if (household.annualActions > 0) household.annualActions -= 1;
    else spendGlobalActionPower(state);
  }
  household.resolvedEventIds = [...household.resolvedEventIds, `${event.id}:${state.year}`].slice(-120);
  household.activeEventIds = [];
  household.harmony = clamp(household.harmony);
  household.lastReport = message;
  state.eventHistory.unshift(`第${state.year}年，家事「${event.title}」已处理：${message}`);
  return { ok: true, message };
}

export function householdNodeStatus(state: FamilyState, node: HouseholdNodeId): string {
  const household = state.household!;
  const event = householdEvent(state);
  if (event?.node === node) return `待处置 · ${event.title} · 可暂缓`;
  if (node === '正院') return `和气 ${household.harmony}/100`;
  if (node === '东西厢') return `压力 ${household.householdPressure}/100`;
  if (node === '书房') return `继承候选 ${eligibleHeirs(state).length} 人`;
  // 内库与花园/偏厅原先共用一条笼统的「本年行动 2/3 · 全局 11」，
  // 同一张地图上会重复出现两次，而且没有告诉玩家这间屋到底有什么事可办。
  // 改成各自的实际事务：内库看月例/补发，花园看合家议事。
  if (node === '内库') {
    const reliefPending = (household.allowanceReliefYear ?? 0) !== state.year
      && livingMembers(state).some((member) => {
        const profile = household.profiles[String(member.id)];
        return profile != null && (profile.grievance ?? 0) > 0;
      });
    return reliefPending ? '月例可补发 · 有人在等' : `月例已定 · 行动 ${household.annualActions}/${household.maxAnnualActions}`;
  }
  if (node === '花园/偏厅') {
    const started = storylineCandidates(state).filter((view) => view.started && !view.ended);
    if (!started.length) return '尚无支线 · 可来年再看';
    const canAdvance = started.filter((view) => view.canAdvance).length;
    return canAdvance
      ? `合家议事 · ${canAdvance} 幕可推进`
      : `合家议事 · 本年行动已尽`;
  }
  return `本年行动 ${household.annualActions}/${household.maxAnnualActions} · 全局 ${globalActionPowerOf(state)}`;
}

export function householdSummary(state: FamilyState): string {
  const household = state.household!;
  // 这行同时是大宅弹窗与后宅报告的副标题，宽度只有 372。原先串成一条长句时，
  // 自动折行正好断在分隔符前面，第二行以孤零零的「·」开头，像排版错误。
  // 这里显式拆成两行：第一行说家宅状态，第二行说本年可用的行动与家口。
  const pressure = householdPressureLabel(household.householdPressure);
  return `家宅${pressure} · 和气 ${household.harmony} · 压力 ${household.householdPressure}`
    + `\n本年行动 ${household.annualActions}/${household.maxAnnualActions} · 全局储备 ${globalActionPowerOf(state)} · 妾室 ${concubineCount(state)} 人`;
}
