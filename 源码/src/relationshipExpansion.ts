import {
  applyResourceDelta,
  annualExpense,
  type DedicatedSceneId,
  getMember,
  type CharacterMemory,
  type FamilyState,
  type PlayerPromise,
  type RelationshipState,
  type ReturnHook,
  type ReturnHookKind,
  type StoryArcState,
} from './data';

const DAY_MS = 24 * 60 * 60 * 1000;
const RETURN_GRACE_DAYS = 7;

export type FirstVowId = 'shelter' | 'name' | 'together';
export type FirstGenealogyChoiceId = 'repair' | 'farm' | 'split';
/**
 * 次日回响的可选操作。
 * 旧族谱线沿用 `investigate / elder / seal`；新增三类回响各有自己的 3 个固定选项，
 * 全部是预设文案，不含任何用户自由输入。
 */
export type ReturnHookChoiceId =
  | 'investigate'
  | 'elder'
  | 'seal'
  | 'revisit'
  | 'send-word'
  | 'keep-note'
  | 'listen'
  | 'give-post'
  | 'defer-talk'
  | 'buy-medicine'
  | 'borrow'
  | 'tighten';

export interface SceneNpcProfile {
  id: string;
  sceneId: DedicatedSceneId;
  name: string;
  role: string;
  portrait: string;
  currentGoal: string;
  currentFear: string;
  introduction: string;
}

export const SCENE_NPC_PROFILES: Record<DedicatedSceneId, SceneNpcProfile> = {
  mansion: {
    id: 'npc:mansion-manager',
    sceneId: 'mansion',
    name: '周管事',
    role: '内宅总管',
    portrait: 'npc-mansion-manager',
    currentGoal: '让各房有人照应，家事不再靠临时救火',
    currentFear: '家人把沉默当成无事，把积怨留到无法收拾',
    introduction: '周管事替各房收好钥匙，也替家主记着那些没有写进账本的心事。',
  },
  court: {
    id: 'npc:court-secretary',
    sceneId: 'court',
    name: '顾行简',
    role: '司务郎',
    portrait: 'npc-court-secretary',
    currentGoal: '在朝局变动前替家族留一条可走的路',
    currentFear: '家族只看见眼前的圣眷，忘了谁会在风向变时先转身',
    introduction: '顾行简熟悉皇城每一道门，却不急着替家族选择要站在哪一边。',
  },
  'ancestral-hall': {
    id: 'npc:shen-shouli',
    sceneId: 'ancestral-hall',
    name: '沈守礼',
    role: '守祠族老',
    portrait: 'npc-shen-shouli',
    currentGoal: '把残缺的族谱和仍在世的家人重新连起来',
    currentFear: '孩子们只记住家产，却再也不知道自己从哪里来',
    introduction: '沈守礼守着祖祠的灯，知道每一页旧谱背后都有人没有被好好告别。',
  },
  academy: {
    id: 'npc:ji-heng',
    sceneId: 'academy',
    name: '季衡',
    role: '族学先生',
    portrait: 'npc-ji-heng',
    currentGoal: '让孩子们学会自己判断，而不是只会背出答案',
    currentFear: '家族只把族学当成换取功名的工具',
    introduction: '季衡不急着问孩子能考第几名，他先想知道孩子愿意为谁把书读完。',
  },
  'estate-hub': {
    id: 'npc:zhou-xin',
    sceneId: 'estate-hub',
    name: '周辛',
    role: '账房掌柜',
    portrait: 'npc-zhou-xin',
    currentGoal: '把每一笔家用都变成族人看得见的安稳',
    currentFear: '账面繁荣只是借来的体面，真正的亏空却没人愿意承认',
    introduction: '周辛的账本记的不只是银钱，还有哪一家在悄悄缩减自己的饭量。',
  },
  martial: {
    id: 'npc:xie-heng',
    sceneId: 'martial',
    name: '谢衡',
    role: '武馆教头',
    portrait: 'npc-xie-heng',
    currentGoal: '让族中年轻人知道，护住家人不只靠一场胜负',
    currentFear: '孩子们把逞强当成勇气，把受伤藏成体面',
    introduction: '谢衡把木刀交到孩子手里前，总会先问一句：你想护住谁？',
  },
  garden: {
    id: 'npc:bai-zhi',
    sceneId: 'garden',
    name: '白芷',
    role: '医舍女医',
    portrait: 'npc-bai-zhi',
    currentGoal: '让家族把照料病弱当成日常，而不是临终前的补救',
    currentFear: '药材越来越多，愿意坐下来听病人说话的人却越来越少',
    introduction: '白芷认得每一种药草，也认得一个人强撑着说“没事”时的声音。',
  },
  market: {
    id: 'npc:su-wen',
    sceneId: 'market',
    name: '苏闻',
    role: '市舶行商',
    portrait: 'npc-su-wen',
    currentGoal: '让家族用公平的交换换来能持续的商路',
    currentFear: '家族只看见快钱，最后连自己的名声也一起卖掉',
    introduction: '苏闻带来的不只是货物，还有每个交易对象愿意把什么托付给家族。',
  },
  wilderness: {
    id: 'npc:lu-jiu',
    sceneId: 'wilderness',
    name: '路九',
    role: '远行向导',
    portrait: 'npc-lu-jiu',
    currentGoal: '让每个出门的人都有路可回，也有人在家里等',
    currentFear: '族人把远方当成逃离家门的借口，却忘了给留下的人消息',
    introduction: '路九走过很多山口，最清楚一条远路真正难的地方是回头。',
  },
  ferry: {
    id: 'npc:zhou-adu',
    sceneId: 'ferry',
    name: '周阿渡',
    role: '渡口船娘',
    portrait: 'npc-zhou-adu',
    currentGoal: '把该到岸的消息和该回家的人都稳稳送到',
    currentFear: '一封信在水上多漂一天，就有人把等待当成了不值得',
    introduction: '周阿渡记得每一艘船从哪来，也记得谁曾站在岸边等到天黑。',
  },
};

export const PLAYER_VOW_OPTIONS: Array<{
  id: FirstVowId;
  label: string;
  detail: string;
}> = [
  {
    id: 'shelter',
    label: '先让家有一盏灯',
    detail: '不求一开始就富贵，但每个人回来时，都知道门还在。',
  },
  {
    id: 'name',
    label: '先把家族的名字立住',
    detail: '把旧族谱、家风和孩子们的称谓，一笔一笔写清楚。',
  },
  {
    id: 'together',
    label: '先答应无论如何一起走',
    detail: '日子会有亏空和离散，但重要的人不被轻易丢下。',
  },
];

export const FIRST_GENEALOGY_OPTIONS: Array<{
  id: FirstGenealogyChoiceId;
  label: string;
  detail: string;
}> = [
  {
    id: 'repair',
    label: '修补族谱',
    detail: '拿出银钱请老先生重抄残页，换回一条关于旧债的线索。',
  },
  {
    id: 'farm',
    label: '把钱投进田庄',
    detail: '先让家里有稳定的粮，再慢慢查清那一页是谁撕走的。',
  },
  {
    id: 'split',
    label: '分头打听',
    detail: '少量花费，派人去问旧邻与渡口，把线索分散到各处。',
  },
];

export const RETURN_HOOK_OPTIONS: Array<{
  id: ReturnHookChoiceId;
  label: string;
  detail: string;
}> = [
  {
    id: 'investigate',
    label: '顺着线索查下去',
    detail: '花银钱追回被撕走的那一页，直面旧族与旧债。',
  },
  {
    id: 'elder',
    label: '请长辈出面',
    detail: '把难题交给能说上话的人，稳妥但会留下人情。',
  },
  {
    id: 'seal',
    label: '先把秘密封存',
    detail: '暂不惊动旁支，保护眼前的家人与尚未长成的孩子。',
  },
];

export interface ReturnHookOption {
  id: ReturnHookChoiceId;
  label: string;
  detail: string;
}

/**
 * 次日回响的四个模板。
 *
 * 设计约束：
 * - 每类只给 3 个固定选项，全部是预设文案（禁止自由输入）；
 * - 效果只动既有 `silver / medicine / influence` 与关系四项，不新增货币与行动力；
 * - `old-genealogy` 沿用原来那封信的文案与效果，旧存档体验完全不变。
 */
export const SCENE_ECHO_OPTIONS: ReturnHookOption[] = [
  {
    id: 'revisit',
    label: '再走一趟',
    detail: '今日就回那处看看，把没问清的话问清。',
  },
  {
    id: 'send-word',
    label: '先递一句话',
    detail: '不亲自去，先让家里的人带个口信过去。',
  },
  {
    id: 'keep-note',
    label: '记进记忆簿',
    detail: '把这件事写下来，等更合适的时候再动。',
  },
];

export const NPC_ECHO_OPTIONS: ReturnHookOption[] = [
  {
    id: 'listen',
    label: '听他把话说完',
    detail: '不急着表态，先把对方真正担心的事听完。',
  },
  {
    id: 'give-post',
    label: '交一件事给他',
    detail: '把一件能办成的事托付出去，比空口安慰更实在。',
  },
  {
    id: 'defer-talk',
    label: '改日再谈',
    detail: '家里还有更要紧的账要先算，这份心意先收着。',
  },
];

/**
 * 危机回响「向银号周转」的实际周转额。
 * 文案与结算共用这一个常量，避免出现「写 30 银、只到 24 银」的漂移。
 */
export const CRISIS_BORROW_SILVER = 24;
/** 周转要记下的人情（势力）代价。 */
export const CRISIS_BORROW_INFLUENCE_COST = 6;

export const CRISIS_ECHO_OPTIONS: ReturnHookOption[] = [
  {
    id: 'buy-medicine',
    label: '先备下药材',
    detail: '花 16 银补一批常用药，家里有人咳嗽就不必干等。',
  },
  {
    id: 'borrow',
    label: '向银号周转',
    detail: `周转 ${CRISIS_BORROW_SILVER} 银应急，但要在族中记下这份人情。`,
  },
  {
    id: 'tighten',
    label: '全家收紧用度',
    detail: '这个月少添几样东西，把缺口从日常里省出来。',
  },
];

/** 按回响类型取选项；未知或缺失一律回落到旧族谱来信。 */
export function returnHookOptions(kind?: ReturnHookKind | null): ReturnHookOption[] {
  if (kind === 'scene-echo') return SCENE_ECHO_OPTIONS;
  if (kind === 'npc-echo') return NPC_ECHO_OPTIONS;
  if (kind === 'crisis-echo') return CRISIS_ECHO_OPTIONS;
  return RETURN_HOOK_OPTIONS;
}

/**
 * 选项的前置银钱成本，界面用来标「（不足）」。
 * 数据层仍会在 `resolveReturnHookChoice` 里再挡一次，不靠界面兜底。
 */
export function returnHookChoiceCost(choiceId: ReturnHookChoiceId): number {
  if (choiceId === 'investigate') return 24;
  if (choiceId === 'send-word') return 4;
  if (choiceId === 'buy-medicine') return 16;
  return 0;
}

/**
 * 每个场景的「明日回响」正文模板。
 * 句子里只出现场景与常驻人物的人话，不写内部 id。
 */
const SCENE_ECHO_TEMPLATES: Record<DedicatedSceneId, { title: string; body: string }> = {
  mansion: {
    title: '后院灯还亮着',
    body: '昨夜大宅的账房灯亮到很晚。周管事说，有一房的月例已经拖了两旬，家里人没吵，只是把碗换小了一号。',
  },
  court: {
    title: '衙门里的风声',
    body: '顾行简托人带话：皇城这几日的风向不对，有份本该压下的折子被人提前递了上去。他问家里要不要提前知道是谁递的。',
  },
  'ancestral-hall': {
    title: '祠堂的旧账',
    body: '沈守礼把祠堂的灯添了新油。他说，供桌上有一块牌位的名字对不上族谱，想请你去看一眼。',
  },
  academy: {
    title: '书院的一封信',
    body: '季衡写来一张短笺：有个孩子这几天总在书架前站到闭门，问他要读什么，他又说不上来。',
  },
  'estate-hub': {
    title: '账房的算盘',
    body: '周辛把算盘拨到一半停下了。他说今年秋后的收成看着够，但若再来一次水，仓里的底子撑不住。',
  },
  martial: {
    title: '演武场的伤',
    body: '谢衡提了一句：族里有孩子练武时把伤藏了起来，怕被说成不够争气。他想知道家里打算怎么管这件事。',
  },
  garden: {
    title: '药园少了一味药',
    body: '白芷把药柜最上一格打开又合上：常用的那味药只剩一小把了。她说这不算急，但再拖就要断。',
  },
  market: {
    title: '集市上的旧交',
    body: '苏闻在集市上碰到一个旧相识，对方问起家族今年还做不做远路的买卖。这话听着客气，其实是在探底。',
  },
  wilderness: {
    title: '山口带回来的话',
    body: '路九从山道上回来，鞋上全是泥。他说有个出去的人托他带了句话，只说了半句就急着走。',
  },
  ferry: {
    title: '渡口多了一艘船',
    body: '周阿渡说，昨夜有艘不常来的船靠了岸，船家问了家族的名字，又什么都没说就走了。',
  },
};

/** 危机回响：只做「家里撑不住」的温和提醒，不制造不可逆惩罚。 */
const CRISIS_ECHO_TEMPLATES = {
  medicine: {
    title: '药柜空了',
    body: '药园的药柜见底了。白芷没有催，只把空出来的那一格擦干净，说下回有人发热，家里可能连一副药都拿不出来。',
  },
  silver: {
    title: '米缸见了底',
    body: '账房把今年的用度算到最后一页，笔停在缺口上。周辛说还能撑，但撑得不太体面。',
  },
} as const;

/**
 * 第二条故事线《一盏渡口灯》。
 *
 * 与旧族谱线（`family-origin` + 单槽 `state.returnHook`）刻意分开：
 * `returnHook` 只够放一封信，渡口灯走 `storyArcs` 的三幕推进，
 * 既不会冲掉旧族谱的回信，也不需要新增货币或行动力。
 */
export const FERRY_LANTERN_ARC_ID = 'ferry-lantern';

export type FerryLanternAct = 1 | 2 | 3;

export interface FerryLanternOption {
  id: string;
  label: string;
  detail: string;
  /** 需要花掉的银钱；家底不足时界面禁用按钮，数据层也会再挡一次。 */
  silverCost?: number;
}

export const FERRY_LANTERN_ACTS: Record<FerryLanternAct, {
  title: string;
  body: string;
  options: FerryLanternOption[];
}> = {
  1: {
    title: '传信亭的灯',
    body: '传信亭的檐下多了一盏没人认领的渡口灯。灯芯是新换的，灯罩上刻着一个已经磨淡的「柳」字。夜里涨潮，它还亮着。',
    options: [
      {
        id: 'light-it',
        label: '点灯等人',
        detail: '先把灯点着，等一个可能不会来的人。今夜不算白等。',
      },
      {
        id: 'ask-around',
        label: '先问周阿渡',
        detail: '花几文茶钱，问问今年有没有柳姓人家过江。',
        silverCost: 4,
      },
      {
        id: 'leave-it',
        label: '把灯留在原处',
        detail: '不惊动它，只在记忆簿上记下这一晚。',
      },
    ],
  },
  2: {
    title: '灯下的旧信',
    body: '灯下压着一封没有封口的信，收信人写着「柳家三郎」，落款是三十年前的秋天。信里只有一句话：船到了，人没到。',
    options: [
      {
        id: 'deliver-letter',
        label: '替人送信',
        detail: '按信上的地址走一趟，把迟到三十年的话送到。',
        silverCost: 8,
      },
      {
        id: 'report-office',
        label: '报官备案',
        detail: '交给县衙存档，换一份官面上的凭据，渡口会记下这份插手。',
      },
      {
        id: 'keep-memory',
        label: '收进记忆簿',
        detail: '不惊动旁人，只把他写进家族的记忆里。',
      },
    ],
  },
  3: {
    title: '灯该归位了',
    body: '周阿渡说，渡口的灯从来不是给活人看的，是给还没回来的人留个方向。灯在她手里转了一圈，又回到你面前。',
    options: [
      {
        id: 'hang-ferry',
        label: '挂回渡口',
        detail: '让灯继续照着水面，等下一个还没回来的人。',
      },
      {
        id: 'shrine',
        label: '供进祠堂',
        detail: '把无名者的名字，也算进自家这一脉的香火里。',
      },
      {
        id: 'give-adu',
        label: '送给周阿渡',
        detail: '这盏灯本就该跟着摆渡的人走。',
      },
    ],
  },
};

export interface FerryLanternView {
  actId: string;
  title: string;
  body: string;
  /** 当前可选的幕次（1–3）；已了结时停在 3。 */
  act: FerryLanternAct;
  resolved: boolean;
  options: FerryLanternOption[];
  /** 已做过的选择文案，按幕顺序；用于回看与防重复。 */
  chosenLabels: string[];
  /** 场景舆图节点上的一行状态。 */
  nodeStatus: string;
}

/** 从 flags 里读已完成幕数：必须 1→2→3 连续，脏档里的跳级记录一律不算。 */
function completedLanternActs(arc: StoryArcState | undefined): number {
  const flags = arc?.flags ?? [];
  let done = 0;
  while (done < 3 && flags.some((flag) => flag.startsWith(`act${done + 1}:`))) done += 1;
  return done;
}

/** 只取连续有效的幕次 flag：跳级、乱序的脏记录一律丢弃。 */
function lanternChosenFlags(arc: StoryArcState | undefined): string[] {
  const flags = arc?.flags ?? [];
  const picked: string[] = [];
  for (let act = 1; act <= 3; act += 1) {
    const flag = flags.find((item) => item.startsWith(`act${act}:`));
    if (!flag) break;
    picked.push(flag);
  }
  return picked;
}

function ferryLanternChoiceLabel(flag: string): string | null {
  const matched = /^act([123]):(.+)$/.exec(flag);
  if (!matched) return null;
  const act = Number(matched[1]) as FerryLanternAct;
  const option = FERRY_LANTERN_ACTS[act]?.options.find((item) => item.id === matched[2]);
  return option ? option.label : null;
}

export function ferryLanternView(state: FamilyState): FerryLanternView {
  const arc = state.storyArcs?.find((item) => item.arcId === FERRY_LANTERN_ARC_ID);
  const done = completedLanternActs(arc);
  // 只认「三幕真的走完」：脏档里 status 写着 resolved、却没有连续幕次记录时，
  // 仍要让玩家能接着把灯安置好，而不是停在一页没有按钮的死界面上。
  const resolved = done >= 3;
  const act = (Math.min(3, done + 1) as FerryLanternAct);
  const definition = FERRY_LANTERN_ACTS[act];
  const chosenLabels = lanternChosenFlags(arc)
    .map((flag) => ferryLanternChoiceLabel(flag))
    .filter((label): label is string => Boolean(label));
  return {
    actId: FERRY_LANTERN_ARC_ID,
    title: resolved ? '灯已归位' : definition.title,
    body: resolved
      ? `这盏灯已经有了去处：${chosenLabels.join('，')}。传信亭的檐下空了出来，但那一晚的光留在了族人的记忆里。`
      : definition.body,
    act,
    resolved,
    options: resolved ? [] : definition.options,
    chosenLabels,
    nodeStatus: resolved ? '灯已归位' : '檐下有一盏无人认领的灯',
  };
}

/** 每一幕每个选项的数值后果：只动既有银钱 / 势力 / 周阿渡关系与记忆簿。 */
const FERRY_LANTERN_EFFECTS: Record<string, (state: FamilyState) => string> = {
  'act1:light-it': (state) => {
    adjustRelationship(state, SCENE_NPC_PROFILES.ferry.id, { affinity: 6, trust: 6 });
    applyResourceDelta(state, { influence: 1 });
    return '周阿渡看见灯亮了一夜，信任 +6，势力 +1';
  },
  'act1:ask-around': (state) => {
    adjustRelationship(state, SCENE_NPC_PROFILES.ferry.id, { affinity: 3, trust: 9, respect: 2 });
    return '从周阿渡口中问出柳家旧事，信任 +9';
  },
  'act1:leave-it': (state) => {
    adjustRelationship(state, SCENE_NPC_PROFILES.ferry.id, { affinity: 2 });
    return '你没有惊动那盏灯，周阿渡记下了这份分寸，亲近 +2';
  },
  'act2:deliver-letter': (state) => {
    adjustRelationship(state, SCENE_NPC_PROFILES.ferry.id, { affinity: 4, trust: 8 });
    applyResourceDelta(state, { influence: 6 });
    return '走完这一趟，势力 +6，周阿渡信任 +8';
  },
  'act2:report-office': (state) => {
    adjustRelationship(state, SCENE_NPC_PROFILES.ferry.id, { trust: -2, grievance: 4 });
    applyResourceDelta(state, { silver: 6, influence: 2 });
    return '县衙留档，银钱 +6、势力 +2，周阿渡怨气 +4';
  },
  'act2:keep-memory': (state) => {
    adjustRelationship(state, SCENE_NPC_PROFILES.ferry.id, { affinity: 4, trust: 3 });
    applyResourceDelta(state, { influence: 1 });
    return '只写进记忆簿，周阿渡亲近 +4、势力 +1';
  },
  'act3:hang-ferry': (state) => {
    adjustRelationship(state, SCENE_NPC_PROFILES.ferry.id, { trust: 10, respect: 4 });
    applyResourceDelta(state, { influence: 4 });
    return '灯挂回渡口，周阿渡信任 +10、势力 +4';
  },
  'act3:shrine': (state) => {
    adjustRelationship(state, SCENE_NPC_PROFILES.ferry.id, { affinity: 4 });
    applyResourceDelta(state, { influence: 6 });
    return '灯供进祠堂，势力 +6';
  },
  'act3:give-adu': (state) => {
    adjustRelationship(state, SCENE_NPC_PROFILES.ferry.id, { affinity: 12, trust: 6 });
    applyResourceDelta(state, { influence: 2 });
    return '灯送给周阿渡，亲近 +12、信任 +6、势力 +2';
  },
};

/**
 * 推进《一盏渡口灯》一幕。
 * 只允许按 1→2→3 顺序推进；重复提交同一幕的选择不会重复发奖。
 */
export function resolveFerryLanternChoice(
  state: FamilyState,
  choiceId: string,
): { ok: boolean; message: string; act?: FerryLanternAct; resolved?: boolean } {
  ensureSceneNpcRelationship(state, 'ferry');
  const arc = state.storyArcs?.find((item) => item.arcId === FERRY_LANTERN_ARC_ID);
  const done = completedLanternActs(arc);
  if (done >= 3) {
    return { ok: false, message: '这盏灯已经安置妥当，不必再动它。' };
  }
  const act = (done + 1) as FerryLanternAct;
  const definition = FERRY_LANTERN_ACTS[act];
  // 已经做过的选项再点一次：给出准确提示，而不是含糊的「还没轮到」。
  if ((arc?.flags ?? []).some((flag) => flag.endsWith(`:${choiceId}`))) {
    return { ok: false, message: '这一步已经走过了，选过的路不再重走。' };
  }
  const option = definition.options.find((item) => item.id === choiceId);
  if (!option) {
    return { ok: false, message: '这一步还没轮到，先把眼前的事做完。' };
  }
  const flag = `act${act}:${option.id}`;
  if (arc?.flags.includes(flag)) return { ok: false, message: '这一步已经走过了，选过的路不再重走。' };
  const cost = option.silverCost ?? 0;
  if (cost > 0 && state.silver < cost) {
    return { ok: false, message: `这一步需要 ${cost} 银，先让家底缓过来。` };
  }
  if (cost > 0) applyResourceDelta(state, { silver: -cost });
  const effectText = FERRY_LANTERN_EFFECTS[flag]?.(state) ?? '';
  const nextDone = act;
  const resolved = nextDone >= 3;
  const npcId = SCENE_NPC_PROFILES.ferry.id;
  ensureStoryArc(state, FERRY_LANTERN_ARC_ID, {
    stage: `act-${nextDone}`,
    status: resolved ? 'resolved' : 'active',
    involvedActorIds: [npcId],
    flags: [...(arc?.flags ?? []), flag].slice(-20),
  });
  addMemory(state, {
    sceneId: 'ferry',
    eventId: `ferry-lantern-act${act}-${option.id}`,
    text: `传信亭的灯：你选择${option.label}。${resolved ? '这盏灯终于有了去处。' : '灯还亮着，事情还没有完。'}`,
    tone: act === 2 && option.id === 'report-office' ? 'tense' : act === 1 ? 'quiet' : 'warm',
    tags: ['渡口灯', `第${act}幕`, option.label],
    actorId: npcId,
  });
  appendEvent(state, `传信亭的灯（第${act}幕）：${option.label}。${effectText ? `${effectText}。` : ''}`);
  return {
    ok: true,
    message: resolved
      ? `${option.label}已记入家族纪事，这盏灯有了去处。`
      : `${option.label}已记入家族纪事。${effectText ? `${effectText}。` : ''}`,
    act,
    resolved,
  };
}

/**
 * 家族脉络的玩家可见文案。
 * arcId / stage 是内部枚举（如 `family-first-bond · vow-selected`），任何界面都不得直接展示，
 * 否则玩家会看到一串英文键（实测截图）。未知 id 也要回落到人话，避免以后新增脉络时漏文案。
 */
export interface StoryArcView {
  title: string;
  detail: string;
  resolved: boolean;
}

export function storyArcView(arc: StoryArcState, vowId?: string | null): StoryArcView {
  const resolved = arc.status === 'resolved';
  if (arc.arcId === 'family-first-bond') {
    const vow = PLAYER_VOW_OPTIONS.find((item) => item.id === (vowId ?? arc.flags[0]));
    return {
      title: '家门第一句誓言',
      detail: vow
        ? `已在新家门前许下「${vow.label}」，家里人开始照这句话过日子。`
        : '第一句家门话已经写下，接下来要靠日子把它守住。',
      resolved,
    };
  }
  if (arc.arcId === 'family-origin') {
    const origin = FIRST_GENEALOGY_OPTIONS.find((item) => item.id === arc.flags[0]);
    const returnChoice = RETURN_HOOK_OPTIONS.find((item) => `return-${item.id}` === arc.stage);
    if (returnChoice) {
      return {
        title: '旧族谱的残页',
        detail: `渡口来信已经拆开，你决定${returnChoice.label}；这一页从此算家族的旧事。`,
        resolved: true,
      };
    }
    if (arc.stage === 'quiet-after-missed-return') {
      return {
        title: '旧族谱的残页',
        detail: '渡口那封信没来得及拆开，被家人收进旧箱；这次错过不折损家底，线索先安静下来。',
        resolved,
      };
    }
    return {
      title: '旧族谱的残页',
      detail: `${origin ? `你当时选择${origin.label}。` : ''}眼下只能等渡口把被撕走的那一页送回来。`,
      resolved,
    };
  }
  if (arc.arcId === FERRY_LANTERN_ARC_ID) {
    const done = completedLanternActs(arc);
    const chosenLabels = lanternChosenFlags(arc)
      .map((flag) => ferryLanternChoiceLabel(flag))
      .filter((label): label is string => Boolean(label));
    if (done >= 3) {
      return {
        title: '一盏渡口灯',
        detail: chosenLabels.length
          ? `传信亭那盏没人认领的灯已经安置妥当：${chosenLabels.join('，')}。`
          : '传信亭那盏没人认领的灯已经安置妥当。',
        resolved: true,
      };
    }
    const nextAct = FERRY_LANTERN_ACTS[(Math.min(3, done + 1) as FerryLanternAct)];
    return {
      title: '一盏渡口灯',
      detail: chosenLabels.length
        ? `你已经${chosenLabels.join('，')}。灯还亮在传信亭，下一回要面对的是「${nextAct.title}」。`
        : '传信亭的檐下亮着一盏没人认领的灯，灯罩上刻着一个磨淡的「柳」字。',
      resolved: false,
    };
  }
  return {
    title: '家族的旧事',
    detail: resolved ? '这条脉络已经有结论。' : '这条脉络还在往前走，等它落定再记进族谱。',
    resolved,
  };
}

function relationIdForMember(memberId: number): string {
  return `member:${memberId}`;
}

function clamp(value: number, min = -100, max = 100): number {
  return Math.max(min, Math.min(max, Math.round(value)));
}

function createRelationship(
  state: FamilyState,
  memberId: number,
  fallbackRole: string,
): RelationshipState | null {
  const member = getMember(state, memberId);
  if (!member) return null;
  return {
    id: relationIdForMember(member.id),
    actorType: 'member',
    memberId: member.id,
    name: member.name,
    role: member.householdRole ?? member.role ?? fallbackRole,
    portraitKey: member.exclusivePortraitSlot ? `portrait-${member.exclusivePortraitSlot}` : undefined,
    affinity: member.id === state.currentHeadId ? 72 : 58,
    trust: member.id === state.currentHeadId ? 66 : 52,
    grievance: 0,
    respect: member.id === state.currentHeadId ? 74 : 48,
    currentGoal: member.id === state.currentHeadId ? '把家立稳' : '在家中找到自己的位置',
    currentFear: member.id === state.currentHeadId ? '家族在第一年就失去方向' : '自己的心意没有被听见',
    status: member.alive ? 'present' : 'dead',
    lastInteractionYear: state.year,
    memories: [],
    milestoneIds: [],
  };
}

export function getSceneNpcProfile(sceneId: DedicatedSceneId): SceneNpcProfile {
  return SCENE_NPC_PROFILES[sceneId];
}

export function ensureSceneNpcRelationship(
  state: FamilyState,
  sceneId: DedicatedSceneId,
): RelationshipState {
  ensureRelationshipBootstrap(state);
  const profile = getSceneNpcProfile(sceneId);
  const existing = state.relationships?.[profile.id];
  if (existing) {
    existing.name = profile.name;
    existing.role = profile.role;
    existing.currentGoal = profile.currentGoal;
    existing.currentFear = profile.currentFear;
    existing.status = existing.status === 'dead' ? 'present' : existing.status;
    return existing;
  }
  const relation: RelationshipState = {
    id: profile.id,
    actorType: 'npc',
    name: profile.name,
    role: profile.role,
    affinity: 48,
    trust: 42,
    grievance: 0,
    respect: 50,
    currentGoal: profile.currentGoal,
    currentFear: profile.currentFear,
    status: 'present',
    lastInteractionYear: state.year,
    memories: [],
    milestoneIds: [],
  };
  state.relationships![profile.id] = relation;
  addMemory(state, {
    sceneId,
    eventId: `${profile.id}-introduced`,
    text: profile.introduction,
    tone: 'warm',
    tags: ['场景人物', '初见', profile.role],
    actorId: profile.id,
  });
  return relation;
}

export function ensureRelationshipBootstrap(state: FamilyState): void {
  state.relationships ??= {};
  state.memoryLog ??= [];
  state.activePromises ??= [];
  state.storyArcs ??= [];
  if (state.playerVow === undefined) state.playerVow = null;
  if (state.returnHook === undefined) state.returnHook = null;

  const head = state.currentHeadId === null ? null : getMember(state, state.currentHeadId);
  const spouse = head?.spouseId === null || head?.spouseId === undefined
    ? null
    : getMember(state, head.spouseId);
  [head, spouse].forEach((member, index) => {
    if (!member) return;
    const id = relationIdForMember(member.id);
    const relation = state.relationships?.[id] ?? createRelationship(state, member.id, index === 0 ? '家主' : '正室');
    if (!relation) return;
    relation.name = member.name;
    relation.memberId = member.id;
    relation.role = member.householdRole ?? member.role ?? relation.role;
    relation.status = member.alive ? 'present' : 'dead';
    state.relationships![id] = relation;
  });
}

function relationForActor(state: FamilyState, actorId: string | undefined): RelationshipState | null {
  if (!actorId) return null;
  ensureRelationshipBootstrap(state);
  return state.relationships?.[actorId] ?? null;
}

export function addMemory(
  state: FamilyState,
  input: Omit<CharacterMemory, 'id' | 'year'> & { year?: number },
): CharacterMemory {
  ensureRelationshipBootstrap(state);
  const memory: CharacterMemory = {
    id: `memory-${Date.now()}-${state.memoryLog?.length ?? 0}`,
    year: input.year ?? state.year,
    sceneId: input.sceneId,
    eventId: input.eventId,
    text: input.text,
    tone: input.tone,
    tags: [...input.tags],
    actorId: input.actorId,
  };
  state.memoryLog = [...(state.memoryLog ?? []), memory].slice(-96);
  if (memory.actorId) {
    const relation = relationForActor(state, memory.actorId);
    if (relation) relation.memories = [...relation.memories, memory.id].slice(-24);
  }
  return memory;
}

export function adjustRelationship(
  state: FamilyState,
  actorId: string,
  delta: Partial<Pick<RelationshipState, 'affinity' | 'trust' | 'grievance' | 'respect'>>,
  year = state.year,
): RelationshipState | null {
  const relation = relationForActor(state, actorId);
  if (!relation) return null;
  if (delta.affinity !== undefined) relation.affinity = clamp(relation.affinity + delta.affinity);
  if (delta.trust !== undefined) relation.trust = clamp(relation.trust + delta.trust);
  if (delta.grievance !== undefined) relation.grievance = clamp(relation.grievance + delta.grievance, 0, 100);
  if (delta.respect !== undefined) relation.respect = clamp(relation.respect + delta.respect);
  relation.lastInteractionYear = year;
  return relation;
}

function ensureStoryArc(
  state: FamilyState,
  arcId: string,
  patch: Partial<StoryArcState> = {},
): StoryArcState {
  state.storyArcs ??= [];
  const existing = state.storyArcs.find((arc) => arc.arcId === arcId);
  if (existing) {
    Object.assign(existing, patch, { lastUpdatedYear: state.year });
    return existing;
  }
  const created: StoryArcState = {
    arcId,
    stage: patch.stage ?? 'started',
    status: patch.status ?? 'active',
    startedYear: patch.startedYear ?? state.year,
    lastUpdatedYear: state.year,
    involvedActorIds: patch.involvedActorIds ?? [],
    flags: patch.flags ?? [],
  };
  state.storyArcs.push(created);
  return created;
}

function appendEvent(state: FamilyState, text: string): void {
  state.eventHistory = [...(state.eventHistory ?? []), `第${state.year}年 · ${text}`].slice(-96);
}

export function choosePlayerVow(state: FamilyState, vowId: FirstVowId): { ok: boolean; message: string } {
  ensureRelationshipBootstrap(state);
  if (state.playerVow) return { ok: false, message: '你已经许下过第一句家门誓言。' };
  const option = PLAYER_VOW_OPTIONS.find((item) => item.id === vowId);
  if (!option) return { ok: false, message: '这句誓言已经散在旧档里，无法落笔。' };
  state.playerVow = vowId;
  const headId = state.currentHeadId === null ? undefined : relationIdForMember(state.currentHeadId);
  const spouseId = (() => {
    const head = state.currentHeadId === null ? null : getMember(state, state.currentHeadId);
    return head?.spouseId === null || head?.spouseId === undefined ? undefined : relationIdForMember(head.spouseId);
  })();
  const actorId = spouseId ?? headId;
  if (actorId) {
    adjustRelationship(state, actorId, { affinity: 8, trust: 10, respect: 4 });
    addMemory(state, {
      sceneId: 'ancestral-hall',
      eventId: 'first-vow',
      text: `你在新家门前许下「${option.label}」。这句话先被身边的人听见，后来才会被族谱记住。`,
      tone: 'warm',
      tags: ['第一年', '家门', '誓言'],
      actorId,
    });
  }
  ensureStoryArc(state, 'family-first-bond', {
    stage: 'vow-selected',
    involvedActorIds: actorId ? [actorId] : [],
    flags: [vowId],
  });
  appendEvent(state, `你为家族写下第一句誓言：${option.label}`);
  return { ok: true, message: `这句誓言已记入家族记忆：${option.label}` };
}

function createReturnHook(state: FamilyState, actorId?: string): void {
  state.returnHook = {
    id: `return-old-genealogy-${state.year}`,
    createdAt: Date.now(),
    availableAt: Date.now() + DAY_MS,
    title: '渡口来信',
    body: '修补族谱后的第二天，渡口送来一封没有署名的信。信里只写着：被撕走的那一页，没有烧掉。',
    hookKind: 'old-genealogy',
    echoKey: 'genealogy',
    actorId,
    sceneId: 'ferry',
    eventId: 'old-genealogy-return',
    status: 'pending',
    safeMissed: false,
    missedDays: 0,
  };
}

/** 旧存档的 returnHook 没有 hookKind，一律按旧族谱来信处理。 */
export function returnHookKindOf(hook: ReturnHook | null | undefined): ReturnHookKind {
  const kind = hook?.hookKind;
  return kind === 'scene-echo' || kind === 'npc-echo' || kind === 'crisis-echo' ? kind : 'old-genealogy';
}

/**
 * 生成「次日回响」。
 *
 * 单槽位约束：`state.returnHook` 只放一封待拆的回响。
 * - 已有 `pending` 回响时直接返回 null（绝不覆盖，玩家不会丢掉手上的事）；
 * - 旧族谱来信走自己那条线，`settleRelationshipYear` 只在它已处理完时才调用本函数；
 * - 优先级：真正的家计危机 > 最近走过的场景 > 关系最深的人；
 * - 与 `state.lastEchoKey` 相同则换下一条候选，避免连着几天都是同一句话；
 * - 只读既有字段，不产生随机数。
 */
export function refreshEchoReturnHook(
  state: FamilyState,
  now = Date.now(),
): ReturnHook | null {
  ensureRelationshipBootstrap(state);
  const existing = state.returnHook;
  if (existing && existing.status === 'pending') return null;

  interface Candidate {
    key: string;
    kind: ReturnHookKind;
    title: string;
    body: string;
    sceneId: DedicatedSceneId;
    actorId?: string;
    eventId: string;
  }

  const candidates: Candidate[] = [];

  // 1) 家计危机：药材见底，或存银撑不到全年用度。
  const medicineLow = state.medicine <= 0;
  const expenseTotal = annualExpense(state).total;
  const silverLow = expenseTotal > 0 && state.silver < Math.round(expenseTotal * 0.6);
  if (medicineLow) {
    candidates.push({
      key: 'crisis:medicine',
      kind: 'crisis-echo',
      title: CRISIS_ECHO_TEMPLATES.medicine.title,
      body: CRISIS_ECHO_TEMPLATES.medicine.body,
      sceneId: 'garden',
      actorId: SCENE_NPC_PROFILES.garden.id,
      eventId: 'crisis-medicine',
    });
  }
  if (silverLow) {
    candidates.push({
      key: 'crisis:silver',
      kind: 'crisis-echo',
      title: CRISIS_ECHO_TEMPLATES.silver.title,
      body: CRISIS_ECHO_TEMPLATES.silver.body,
      sceneId: 'estate-hub',
      actorId: SCENE_NPC_PROFILES['estate-hub'].id,
      eventId: 'crisis-silver',
    });
  }

  // 2) 最近走过的场景：按 lastVisitedAt 倒序，平局按场景定义顺序（对象键序稳定）。
  const sceneEntries: Array<{ sceneId: DedicatedSceneId; lastVisitedAt: number }> = [];
  Object.entries(state.sceneStates ?? {}).forEach(([rawSceneId, scene]) => {
    const sceneId = rawSceneId as DedicatedSceneId;
    if (!scene || !SCENE_ECHO_TEMPLATES[sceneId] || (scene.visitCount ?? 0) <= 0) return;
    sceneEntries.push({ sceneId, lastVisitedAt: scene.lastVisitedAt ?? 0 });
  });
  sceneEntries.sort((a, b) => b.lastVisitedAt - a.lastVisitedAt);
  sceneEntries.slice(0, 2).forEach(({ sceneId }) => {
    const template = SCENE_ECHO_TEMPLATES[sceneId];
    // 到过这个场景，就等于见过这里的常驻人物。旧存档可能存在「场景有到访记录、
    // 关系表却没有这个人」的情况，这里补建一次，避免选项里的关系变化被静默丢弃。
    ensureSceneNpcRelationship(state, sceneId);
    candidates.push({
      key: `scene:${sceneId}`,
      kind: 'scene-echo',
      title: template.title,
      body: template.body,
      sceneId,
      actorId: SCENE_NPC_PROFILES[sceneId]?.id,
      eventId: `scene-echo-${sceneId}`,
    });
  });

  // 3) 关系最深的人：只取场景常驻人物，按（信任 + 亲近）倒序。
  const npcCandidates = Object.values(SCENE_NPC_PROFILES)
    .map((profile) => ({ profile, relation: state.relationships?.[profile.id] }))
    .filter((item) => item.relation && item.relation.status === 'present')
    .sort((a, b) => {
      const scoreA = (a.relation?.trust ?? 0) + (a.relation?.affinity ?? 0);
      const scoreB = (b.relation?.trust ?? 0) + (b.relation?.affinity ?? 0);
      if (scoreA !== scoreB) return scoreB - scoreA;
      return a.profile.id < b.profile.id ? -1 : 1;
    });
  npcCandidates.slice(0, 2).forEach(({ profile, relation }) => {
    if (!relation) return;
    candidates.push({
      // profile.id 本身已带 `npc:` 前缀，这里只补一次，避免出现 `npc:npc:xxx` 这种双前缀键。
      key: `npc:${profile.id.replace(/^npc:/, '')}`,
      kind: 'npc-echo',
      title: `${profile.name}想和你说句话`,
      body: `${profile.name}在${sceneTitleOf(profile.sceneId)}等了一会儿，没等到你。他留下话：${profile.currentFear}，这件事再拖下去，他怕自己先撑不住。`,
      sceneId: profile.sceneId,
      actorId: profile.id,
      eventId: `npc-echo-${profile.id.replace(/^npc:/, '')}`,
    });
  });

  if (!candidates.length) return null;
  const picked = candidates.find((item) => item.key !== state.lastEchoKey) ?? candidates[0];
  const hook: ReturnHook = {
    id: `return-${picked.kind}-${state.year}-${picked.key.replace(/[^a-z0-9-]/gi, '')}`,
    createdAt: now,
    availableAt: now + DAY_MS,
    title: picked.title,
    body: picked.body,
    hookKind: picked.kind,
    echoKey: picked.key,
    actorId: picked.actorId,
    sceneId: picked.sceneId,
    eventId: picked.eventId,
    status: 'pending',
    safeMissed: false,
    missedDays: 0,
  };
  state.returnHook = hook;
  state.lastEchoKey = picked.key;
  return hook;
}

/** 场景的人话标题；未知 id 回落「家中」。 */
function sceneTitleOf(sceneId: DedicatedSceneId): string {
  const titles: Partial<Record<DedicatedSceneId, string>> = {
    mansion: '大宅',
    court: '皇城',
    'ancestral-hall': '祖祠',
    academy: '书院',
    'estate-hub': '仓库',
    martial: '演武场',
    garden: '药园',
    market: '集市',
    wilderness: '山野',
    ferry: '渡口',
  };
  return titles[sceneId] ?? '家中';
}

export function resolveFirstGenealogyChoice(
  state: FamilyState,
  choiceId: FirstGenealogyChoiceId,
): { ok: boolean; message: string } {
  ensureRelationshipBootstrap(state);
  const arc = state.storyArcs?.find((item) => item.arcId === 'family-origin');
  if (arc && arc.status === 'resolved') return { ok: false, message: '这桩旧事已经有了结论。' };
  const option = FIRST_GENEALOGY_OPTIONS.find((item) => item.id === choiceId);
  if (!option) return { ok: false, message: '族谱上的这一页暂时无法落笔。' };

  const costs: Record<FirstGenealogyChoiceId, number> = {
    repair: 18,
    farm: 12,
    split: 8,
  };
  const cost = costs[choiceId];
  if (state.silver < cost) return { ok: false, message: `还差 ${cost - state.silver} 银，暂时无法做出这个决定。` };
  applyResourceDelta(state, { silver: -cost });

  const actorId = (() => {
    const head = state.currentHeadId === null ? null : getMember(state, state.currentHeadId);
    return head?.spouseId === null || head?.spouseId === undefined ? undefined : relationIdForMember(head.spouseId);
  })();
  if (choiceId === 'repair') {
    adjustRelationship(state, actorId ?? '', { affinity: 8, trust: 12, respect: 3 });
  } else if (choiceId === 'farm') {
    const farm = state.industries.farm;
    farm.level = Math.min(farm.maxLevel, farm.level + 1);
    farm.annualIncome = Math.max(farm.annualIncome + 5, Math.round(farm.annualIncome * 1.15));
    adjustRelationship(state, actorId ?? '', { affinity: 3, trust: 2, respect: 4 });
  } else {
    applyResourceDelta(state, { influence: 4 });
    adjustRelationship(state, actorId ?? '', { affinity: 2, trust: 4, grievance: 2 });
  }

  addMemory(state, {
    sceneId: 'ancestral-hall',
    eventId: `first-genealogy-${choiceId}`,
    text: `旧族谱的残页前，你选择${option.label}。花出去的不只是银钱，也是一种对家族来路的态度。`,
    tone: choiceId === 'split' ? 'turning' : 'warm',
    tags: ['旧族谱', '家族来路', choiceId],
    actorId,
  });
  const arcState = ensureStoryArc(state, 'family-origin', {
    stage: 'waiting-return',
    involvedActorIds: actorId ? [actorId] : [],
    flags: [choiceId],
  });
  arcState.status = 'active';
  createReturnHook(state, actorId);
  const promise: PlayerPromise = {
    id: `promise-family-origin-${state.year}`,
    actorId: actorId ?? 'institution:family',
    sceneId: 'ancestral-hall',
    text: choiceId === 'repair' ? '把被撕走的族谱页找回来' : '让家族先站稳，再查清旧族谱',
    createdAt: Date.now(),
    dueAt: Date.now() + DAY_MS,
    status: 'active',
    consequenceKey: `family-origin:${choiceId}`,
  };
  state.activePromises = [...(state.activePromises ?? []).filter((item) => item.id !== promise.id), promise].slice(-24);
  appendEvent(state, `你在旧族谱前选择${option.label}，渡口的回信将在日后抵达。`);
  return { ok: true, message: `${option.label}已落定。等一等，渡口会把下一页送回来。` };
}

export function returnHookReady(state: FamilyState, now = Date.now()): boolean {
  const hook = state.returnHook;
  return Boolean(hook && hook.status === 'pending' && now >= hook.availableAt);
}

export function expireStaleReturnHook(state: FamilyState, now = Date.now()): boolean {
  const hook = state.returnHook;
  if (!hook || hook.status !== 'pending') return false;
  const safeUntil = hook.availableAt + RETURN_GRACE_DAYS * DAY_MS;
  if (now <= safeUntil) return false;
  const kind = returnHookKindOf(hook);
  hook.status = 'expired-safe';
  hook.safeMissed = true;
  hook.missedDays = Math.max(1, Math.floor((now - safeUntil) / DAY_MS));
  if (kind === 'old-genealogy') {
    addMemory(state, {
      sceneId: hook.sceneId,
      eventId: `${hook.eventId}-expired`,
      text: `渡口的信没有被及时拆开，信纸被家人收进旧箱。它没有消失，但这次机会先安静了下来。`,
      tone: 'quiet',
      tags: ['错过', '渡口', '旧族谱'],
      actorId: hook.actorId,
    });
    const arc = state.storyArcs?.find((item) => item.arcId === 'family-origin');
    if (arc) {
      arc.stage = 'quiet-after-missed-return';
      arc.status = 'paused';
      arc.flags = [...new Set([...arc.flags, 'missed-return'])];
      arc.lastUpdatedYear = state.year;
    }
    (state.activePromises ?? []).forEach((promise) => {
      if (promise.status === 'active' && promise.consequenceKey.startsWith('family-origin:')) {
        promise.status = 'reframed';
      }
    });
    appendEvent(state, '渡口来信暂未拆阅，旧族谱的线索被安全地收起。');
    return true;
  }
  // 三类「明日回响」错过不扣任何资源，只留一条安静的记忆，避免缺席惩罚。
  addMemory(state, {
    sceneId: hook.sceneId,
    eventId: `${hook.eventId}-expired`,
    text: `${hook.title}这件事没有等到回应，家里按原样过了下去。它不欠家族什么，只是先放下了。`,
    tone: 'quiet',
    tags: ['错过', '回响'],
    actorId: hook.actorId,
  });
  appendEvent(state, `${hook.title}暂未回应，这件事先安静下来。`);
  return true;
}

export function resolveReturnHookChoice(
  state: FamilyState,
  choiceId: ReturnHookChoiceId,
  now = Date.now(),
): { ok: boolean; message: string } {
  const hook = state.returnHook;
  if (!hook || hook.status !== 'pending') return { ok: false, message: '这封信已经不在待处理状态。' };
  const kind = returnHookKindOf(hook);
  if (now < hook.availableAt) {
    return {
      ok: false,
      message: kind === 'old-genealogy' ? '渡船还没有靠岸，再等一等。' : '这件事还没有到眼前，再等一等。',
    };
  }
  if (now > hook.availableAt + RETURN_GRACE_DAYS * DAY_MS) {
    expireStaleReturnHook(state, now);
    return {
      ok: false,
      message: kind === 'old-genealogy'
        ? '信件已被妥善收起，这次没有造成家族损失。'
        : '这件事已经自己过去了，家里没有因此受损。',
    };
  }
  const option = returnHookOptions(kind).find((item) => item.id === choiceId);
  if (!option) return { ok: false, message: '这封信暂时没有可用的处理方式。' };
  if (kind === 'scene-echo') return resolveSceneEchoChoice(state, hook, choiceId, option);
  if (kind === 'npc-echo') return resolveNpcEchoChoice(state, hook, choiceId, option);
  if (kind === 'crisis-echo') return resolveCrisisEchoChoice(state, hook, choiceId, option);
  if (choiceId === 'investigate') {
    if (state.silver < 24) return { ok: false, message: '查下去需要 24 银，先让家底缓过来。' };
    applyResourceDelta(state, { silver: -24, influence: 6 });
    adjustRelationship(state, hook.actorId ?? '', { affinity: 8, trust: 10, respect: 3 });
  } else if (choiceId === 'elder') {
    applyResourceDelta(state, { influence: -2, silver: 8 });
    adjustRelationship(state, hook.actorId ?? '', { affinity: 4, trust: 5, grievance: 1 });
  } else {
    adjustRelationship(state, hook.actorId ?? '', { affinity: 6, trust: 3, grievance: -2 });
  }
  hook.status = 'claimed';
  hook.missedDays = 0;
  addMemory(state, {
    sceneId: hook.sceneId,
    eventId: `${hook.eventId}-${choiceId}`,
    text: `你拆开渡口来信，选择${option.label}。旧族谱的缺页终于从一桩传闻，变成家族共同承担的往事。`,
    tone: choiceId === 'seal' ? 'quiet' : 'turning',
    tags: ['渡口', '回信', '旧族谱', choiceId],
    actorId: hook.actorId,
  });
  const arc = state.storyArcs?.find((item) => item.arcId === 'family-origin');
  if (arc) {
    arc.stage = `return-${choiceId}`;
    arc.status = 'resolved';
    arc.flags = [...new Set([...arc.flags, `return-${choiceId}`])];
    arc.lastUpdatedYear = state.year;
  }
  (state.activePromises ?? []).forEach((promise) => {
    if (promise.consequenceKey.startsWith('family-origin:')) promise.status = choiceId === 'seal' ? 'reframed' : 'kept';
  });
  appendEvent(state, `你处理了渡口来信：${option.label}。`);
  return { ok: true, message: `${option.label}已记入家族纪事。` };
}

/**
 * 三类「明日回响」共同的收尾：写成已处理 + 记忆簿 + 事件史。
 * 只有真正生效的分支才会调用，保证「拒绝」路径零副作用。
 */
function completeEchoHook(
  state: FamilyState,
  hook: ReturnHook,
  choiceId: ReturnHookChoiceId,
  option: ReturnHookOption,
  detail: string,
  tone: 'warm' | 'turning' | 'tense' | 'quiet',
  tags: string[],
): { ok: boolean; message: string } {
  hook.status = 'claimed';
  hook.missedDays = 0;
  addMemory(state, {
    sceneId: hook.sceneId,
    eventId: `${hook.eventId}-${choiceId}`,
    text: `${hook.title}：你选择${option.label}。${detail}`,
    tone,
    tags: ['回响', ...tags],
    actorId: hook.actorId,
  });
  appendEvent(state, `${hook.title}：${option.label}。${detail}`);
  return { ok: true, message: `${option.label}已记入家族纪事。` };
}

function resolveSceneEchoChoice(
  state: FamilyState,
  hook: ReturnHook,
  choiceId: ReturnHookChoiceId,
  option: ReturnHookOption,
): { ok: boolean; message: string } {
  if (choiceId === 'revisit') {
    applyResourceDelta(state, { influence: 2 });
    adjustRelationship(state, hook.actorId ?? '', { affinity: 5, trust: 4 });
    return completeEchoHook(
      state,
      hook,
      choiceId,
      option,
      '你亲自回到那处，把没问清的话问清了，对方也愿意再多说一句。',
      'warm',
      ['亲自回访'],
    );
  }
  if (choiceId === 'send-word') {
    if (state.silver < 4) return { ok: false, message: '递一句话要 4 银的脚钱，先让家底缓过来。' };
    applyResourceDelta(state, { silver: -4, influence: 1 });
    adjustRelationship(state, hook.actorId ?? '', { affinity: 2, trust: 2 });
    return completeEchoHook(
      state,
      hook,
      choiceId,
      option,
      '话带到了，人没到，但对方知道你记着这件事。',
      'warm',
      ['托人带话'],
    );
  }
  applyResourceDelta(state, { influence: 1 });
  adjustRelationship(state, hook.actorId ?? '', { affinity: 1 });
  return completeEchoHook(
    state,
    hook,
    choiceId,
    option,
    '这件事被写进了记忆簿，等家里腾出手再动。',
    'quiet',
    ['记入记忆簿'],
  );
}

function resolveNpcEchoChoice(
  state: FamilyState,
  hook: ReturnHook,
  choiceId: ReturnHookChoiceId,
  option: ReturnHookOption,
): { ok: boolean; message: string } {
  if (choiceId === 'listen') {
    adjustRelationship(state, hook.actorId ?? '', { affinity: 8, trust: 6, grievance: -3 });
    return completeEchoHook(
      state,
      hook,
      choiceId,
      option,
      '你把话听完了，没有急着替他做决定，他反而松了一口气。',
      'warm',
      ['听人把话说完'],
    );
  }
  if (choiceId === 'give-post') {
    applyResourceDelta(state, { influence: 3 });
    adjustRelationship(state, hook.actorId ?? '', { trust: 5, respect: 3, grievance: -1 });
    return completeEchoHook(
      state,
      hook,
      choiceId,
      option,
      '事情交出去了，也办成了；这比一句空口的安慰更让人安心。',
      'warm',
      ['托付差事'],
    );
  }
  adjustRelationship(state, hook.actorId ?? '', { affinity: -1, grievance: 2 });
  return completeEchoHook(
    state,
    hook,
    choiceId,
    option,
    '对方点头说好，把话收了回去；家里少了一桩争吵，也少了一次把话说开的机会。',
    'quiet',
    ['改日再谈'],
  );
}

function resolveCrisisEchoChoice(
  state: FamilyState,
  hook: ReturnHook,
  choiceId: ReturnHookChoiceId,
  option: ReturnHookOption,
): { ok: boolean; message: string } {
  if (choiceId === 'buy-medicine') {
    if (state.silver < 16) return { ok: false, message: '备药要 16 银，眼下还拿不出来。' };
    applyResourceDelta(state, { silver: -16, medicine: 2, influence: 2 });
    return completeEchoHook(
      state,
      hook,
      choiceId,
      option,
      '药柜重新装满，白芷把缺的那一格补上，顺手写清了用法。',
      'warm',
      ['备药'],
    );
  }
  if (choiceId === 'borrow') {
    applyResourceDelta(state, {
      silver: CRISIS_BORROW_SILVER,
      influence: -CRISIS_BORROW_INFLUENCE_COST,
    });
    return completeEchoHook(
      state,
      hook,
      choiceId,
      option,
      '银号把钱送来了，账房在族中记下这份人情；眼下的缺口补上了，往后要还。',
      'turning',
      ['周转', '欠人情'],
    );
  }
  applyResourceDelta(state, { influence: 1 });
  const head = state.currentHeadId === null ? null : getMember(state, state.currentHeadId);
  if (head?.spouseId !== null && head?.spouseId !== undefined) {
    adjustRelationship(state, relationIdForMember(head.spouseId), { trust: 2, grievance: 1 });
  }
  return completeEchoHook(
    state,
    hook,
    choiceId,
    option,
    '全家把用度收紧了一档，饭桌安静了些，但没人挨饿。',
    'quiet',
    ['收紧用度'],
  );
}

export function settleRelationshipYear(state: FamilyState): string[] {
  ensureRelationshipBootstrap(state);
  const messages: string[] = [];
  const head = state.currentHeadId === null ? null : getMember(state, state.currentHeadId);
  const spouse = head?.spouseId === null || head?.spouseId === undefined ? null : getMember(state, head.spouseId);
  if (spouse && spouse.alive) {
    const actorId = relationIdForMember(spouse.id);
    const stable = state.silver >= 60;
    adjustRelationship(state, actorId, stable
      ? { affinity: 2, trust: 2, grievance: -1 }
      : { affinity: -2, trust: -3, grievance: 2 });
    if (state.year <= 3 || !stable) {
      const text = stable
        ? `${spouse.name}替你收好这一年的账本，家门虽然不宽裕，彼此仍知道在往同一个方向走。`
        : `${spouse.name}开始担心家里的银钱与明天，晚饭后仍把账本摊在灯下等你回来。`;
      addMemory(state, {
        sceneId: 'mansion',
        eventId: `annual-spouse-${state.year}`,
        text,
        tone: stable ? 'warm' : 'tense',
        tags: ['年度回响', stable ? '安稳' : '家计'],
        actorId,
      });
      messages.push(text);
    }
  }

  (state.activePromises ?? []).forEach((promise) => {
    if (promise.status !== 'active') return;
    if (promise.dueYear !== undefined && promise.dueYear <= state.year) {
      promise.status = state.silver >= 30 ? 'kept' : 'reframed';
      const relation = relationForActor(state, promise.actorId);
      if (relation) {
        adjustRelationship(state, promise.actorId, promise.status === 'kept'
          ? { trust: 4, affinity: 2 }
          : { trust: -2, grievance: 3 });
      }
      const text = promise.status === 'kept'
        ? `你兑现了「${promise.text}」，这件小事让家人更愿意把下一件事交给你。`
        : `你没有按原样兑现「${promise.text}」，家人接受了新的安排，但记住了这次改口。`;
      addMemory(state, {
        sceneId: promise.sceneId,
        eventId: `promise-${promise.id}`,
        text,
        tone: promise.status === 'kept' ? 'warm' : 'turning',
        tags: ['承诺', promise.status],
        actorId: relation ? promise.actorId : undefined,
      });
      messages.push(text);
    }
  });
  expireStaleReturnHook(state);
  // 岁末留一封「明日回响」：老族谱来信还在待拆时 refresh 会直接跳过，
  // 保证单槽位不互相覆盖；已经封档的结局不再生成新的牵挂。
  if (!state.ending) refreshEchoReturnHook(state);
  return messages;
}

export function relationshipDisplayName(state: FamilyState, actorId: string): string {
  const relation = relationForActor(state, actorId);
  return relation?.name ?? '家人';
}

/**
 * 场景常驻 NPC 的关系阈值事件。
 *
 * 每个场景两条：信任 ≥ 60 时给一次「交心」正向回响；怨气 ≥ 55 时给一次「离心」警示。
 * 设计约束：
 * - 全局每年最多触发 1 条，避免岁末一次性刷屏，也不给玩家「一键刷好感」的口子；
 * - 每条事件只触发一次，用关系上的 milestoneIds 记账（`threshold:trust` / `threshold:grievance`）；
 * - 效果只动已有的势力与关系数值，不新增货币、不新增行动力；
 * - 触发顺序按「先救火、后领赏」：怨气最高的先提醒，其次信任最高的。
 */
interface NpcThresholdEvent {
  key: 'trust' | 'grievance';
  text: (name: string) => string;
  tone: 'warm' | 'tense';
}

const NPC_THRESHOLD_EVENTS: Record<DedicatedSceneId, Record<'trust' | 'grievance', NpcThresholdEvent>> = {
  mansion: {
    trust: {
      key: 'trust',
      tone: 'warm',
      text: (name) => `${name}把各房的钥匙串放在你案上，说往后哪一房缺人照应，先从他这里过一道手。内宅第一次不用等到出事才有人说话。`,
    },
    grievance: {
      key: 'grievance',
      tone: 'tense',
      text: (name) => `${name}这年回话越来越短，请安也只到门口。他没说什么，但各房递上来的琐事开始积在他手里不动。`,
    },
  },
  court: {
    trust: {
      key: 'trust',
      tone: 'warm',
      text: (name) => `${name}在散朝后多留了一步，把一个还没写进奏疏的名字悄悄告诉了你。皇城里的路，从这一句起不再全靠猜。`,
    },
    grievance: {
      key: 'grievance',
      tone: 'tense',
      text: (name) => `${name}交来的消息开始晚半日，也不再附上自己的判断。他仍替你办事，只是不再替你担风险。`,
    },
  },
  'ancestral-hall': {
    trust: {
      key: 'trust',
      tone: 'warm',
      text: (name) => `${name}把祖祠的备用灯油交到你手上，说这盏灯往后你也可以点。守祠的人愿意让出一半钥匙，是把家族真正托付了出去。`,
    },
    grievance: {
      key: 'grievance',
      tone: 'tense',
      text: (name) => `${name}在族谱前坐得越来越久，却不再主动与你说话。祠里的香照旧点着，只是那份守着家门的力气正在往回缩。`,
    },
  },
  academy: {
    trust: {
      key: 'trust',
      tone: 'warm',
      text: (name) => `${name}把一本写满批注的旧书借给你，说孩子读到这里就该有人陪他想一想。族学从此不只是背书的地方。`,
    },
    grievance: {
      key: 'grievance',
      tone: 'tense',
      text: (name) => `${name}交上来的课业单越来越薄，问起只说是孩子们近来心浮。先生没有明说，但族学已经被当成只换功名的门槛。`,
    },
  },
  'estate-hub': {
    trust: {
      key: 'trust',
      tone: 'warm',
      text: (name) => `${name}把一本没有对外的手抄账推到你面前，哪一房在省口粮都标了出来。愿意让你看见亏空，是账房能给的最高信任。`,
    },
    grievance: {
      key: 'grievance',
      tone: 'tense',
      text: (name) => `${name}只报总账，不再拆细目。你问起某笔支出，他答得又快又干净，像是早准备好了这一句。`,
    },
  },
  martial: {
    trust: {
      key: 'trust',
      tone: 'warm',
      text: (name) => `${name}收了两个族中孩子的木刀，说往后练到什么时候该停，由他判断。武馆第一次有了「不逞强」的规矩。`,
    },
    grievance: {
      key: 'grievance',
      tone: 'tense',
      text: (name) => `${name}照常开馆，却不再点评谁的招式。年轻人只学会赢，没人再教他们什么时候该收手。`,
    },
  },
  garden: {
    trust: {
      key: 'trust',
      tone: 'warm',
      text: (name) => `${name}把煎药的时辰写给你，说家里谁夜里咳，她都知道。医舍开始被当成日常，而不是临终前的补救。`,
    },
    grievance: {
      key: 'grievance',
      tone: 'tense',
      text: (name) => `${name}的药方越开越短，也不再问病人睡得如何。药材堆得比从前多，愿意坐下来听人说话的时间却少了。`,
    },
  },
  market: {
    trust: {
      key: 'trust',
      tone: 'warm',
      text: (name) => `${name}把常年往来的老主顾名单给了你一份，说这些人认的是脸面，不是价。市面上的门，从此有一半是替你留的。`,
    },
    grievance: {
      key: 'grievance',
      tone: 'tense',
      text: (name) => `${name}这次只带来最紧俏的货，价钱一分不让。往日那点交情，被压在了算盘下面。`,
    },
  },
  wilderness: {
    trust: {
      key: 'trust',
      tone: 'warm',
      text: (name) => `${name}把一条不写在地图上的近路指给你，说这条路只带家里人走。远行的人开始知道，回头也有人接。`,
    },
    grievance: {
      key: 'grievance',
      tone: 'tense',
      text: (name) => `${name}仍肯带路，却只走最稳的那条。他把难走的路自己留着，也不再多问一句家里的事。`,
    },
  },
  ferry: {
    trust: {
      key: 'trust',
      tone: 'warm',
      text: (name) => `${name}答应替你留意水上来的每一封信，说该到岸的消息不该在岸边多等一天。渡口从此成了家门的一处延伸。`,
    },
    grievance: {
      key: 'grievance',
      tone: 'tense',
      text: (name) => `${name}照常摆渡，却不再替你多问一句船上的人。信到了岸也只是信，没人再替它说明来处。`,
    },
  },
};

export interface NpcThresholdResult {
  /** 本次触发了哪条事件，未触发时为 null。 */
  event: 'trust' | 'grievance' | null;
  actorId?: string;
  message?: string;
}

/**
 * NPC id → 档案的反查表。
 * 不能用 `npc:` 后面的片段拼 sceneId：像 `npc:shen-shouli` 属于 ancestral-hall，
 * 名字里根本没有场景信息。
 */
const NPC_PROFILE_BY_ID: Record<string, SceneNpcProfile> = Object.fromEntries(
  Object.values(SCENE_NPC_PROFILES).map((profile) => [profile.id, profile]),
);

/**
 * 结算场景 NPC 的关系阈值事件，每年最多 1 条。
 * 返回结构给界面用；消息同时写进 memoryLog 与 eventHistory，岁末报告即可看到。
 */
export function settleNpcThresholds(state: FamilyState): NpcThresholdResult {
  ensureRelationshipBootstrap(state);
  const relations = Object.values(state.relationships ?? {})
    .filter((relation) => relation.actorType === 'npc' && relation.status === 'present');
  if (!relations.length) return { event: null };
  // 一年只放一条：同一存档年内重复调用（读档、重绘）不会二次触发。
  if (relations.some((relation) => relation.lastThresholdYear === state.year)) return { event: null };

  const candidates: Array<{ relation: RelationshipState; event: NpcThresholdEvent; weight: number }> = [];
  relations.forEach((relation) => {
    const profile = NPC_PROFILE_BY_ID[relation.id];
    if (!profile) return;
    const events = NPC_THRESHOLD_EVENTS[profile.sceneId];
    if (!events) return;
    if (relation.grievance >= 55 && !relation.milestoneIds.includes('threshold:grievance')) {
      candidates.push({ relation, event: events.grievance, weight: 200 + relation.grievance });
    }
    if (relation.trust >= 60 && !relation.milestoneIds.includes('threshold:trust')) {
      candidates.push({ relation, event: events.trust, weight: relation.trust });
    }
  });
  if (!candidates.length) return { event: null };
  // 权重相同时按 id 排序，保证同一存档每次结算结果一致（不依赖对象键顺序）。
  candidates.sort((a, b) => b.weight - a.weight || a.relation.id.localeCompare(b.relation.id));
  const picked = candidates[0];
  const { relation, event } = picked;
  const profile = NPC_PROFILE_BY_ID[relation.id];
  relation.milestoneIds = [...relation.milestoneIds, `threshold:${event.key}`].slice(-20);
  relation.lastThresholdYear = state.year;

  const text = event.text(relation.name);
  if (event.key === 'trust') {
    adjustRelationship(state, relation.id, { affinity: 3, trust: 2, respect: 2 });
    applyResourceDelta(state, { influence: 5 });
    addMemory(state, {
      sceneId: profile.sceneId,
      eventId: `${relation.id}-trust-threshold`,
      text,
      tone: 'warm',
      tags: ['关系回响', '交心', relation.role],
      actorId: relation.id,
    });
    appendEvent(state, `${text}（势力 +5）`);
    return { event: 'trust', actorId: relation.id, message: text };
  }
  adjustRelationship(state, relation.id, { affinity: -3, trust: -5, grievance: 4 });
  applyResourceDelta(state, { influence: -3 });
  addMemory(state, {
    sceneId: profile.sceneId,
    eventId: `${relation.id}-grievance-threshold`,
    text,
    tone: 'tense',
    tags: ['关系回响', '离心', relation.role],
    actorId: relation.id,
  });
  appendEvent(state, `${text}（势力 -3）`);
  return { event: 'grievance', actorId: relation.id, message: text };
}
