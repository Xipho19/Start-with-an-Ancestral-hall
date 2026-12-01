import {
  applyResourceDelta,
  canAddConcubine,
  createExternalSuitor,
  getMember,
  isRedRomancePortraitSlot,
  livingMembers,
  spendGlobalActionPower,
  type FamilyMember,
  type FamilyState,
  type MapEncounterMarker,
  type MapEncounterTone,
  type MapRegionId,
  type RedRomancePortraitSlot,
} from './data';

type MapStatKey = 'talent' | 'vitality' | 'culture' | 'martial' | 'insight' | 'morality';

export interface MapStoryChoice {
  label: string;
  detail: string;
  silver?: number;
  jade?: number;
  influence?: number;
  medicine?: number;
  stats?: Partial<Record<MapStatKey, number>>;
  kind?: 'standard' | 'risk' | 'treasure' | 'concubine';
  requires?: (state: FamilyState) => string | null;
}

export interface MapStoryCandidate {
  displayName: string;
  origin: string;
  verdict: string;
  portraitSlot: RedRomancePortraitSlot;
  stats: Pick<FamilyMember, 'talent' | 'vitality' | 'culture' | 'martial' | 'insight' | 'morality'>;
}

export interface MapDispatchOutcome {
  text: string;
  silver?: number;
  jade?: number;
  influence?: number;
  medicine?: number;
  treasure?: string;
  memberStat?: { key: MapStatKey; amount: number };
}

export interface MapStoryEvent {
  id: string;
  title: string;
  body: string;
  region: MapRegionId;
  tone: MapEncounterTone;
  origin: string;
  portraitSlot?: RedRomancePortraitSlot;
  candidate?: MapStoryCandidate;
  /** false 表示处理过一次后不再重新抽取；其余事件可在后续年份重现。 */
  repeatable?: boolean;
  /** 抽取权重；红颜候选默认低权重，避免每年都挤占普通遭遇。 */
  weight?: number;
  when?: (state: FamilyState) => boolean;
  choices: MapStoryChoice[];
  dispatch?: {
    stat: Extract<MapStatKey, 'talent' | 'vitality' | 'culture' | 'martial' | 'insight'>;
    threshold: number;
    good: MapDispatchOutcome;
    fallback: MapDispatchOutcome;
  };
}

export interface MapActionResult {
  ok: boolean;
  message: string;
  rare?: boolean;
  concubineId?: number;
}

const REGION_COORDS: Record<MapRegionId, { nx: number; ny: number }> = {
  wilderness: { nx: 0.50, ny: 0.91 },
  market: { nx: 0.80, ny: 0.76 },
  ferry: { nx: 0.70, ny: 0.48 },
  academy: { nx: 0.21, ny: 0.45 },
  martial: { nx: 0.87, ny: 0.64 },
  palace: { nx: 0.67, ny: 0.20 },
  residence: { nx: 0.17, ny: 0.67 },
  garden: { nx: 0.19, ny: 0.80 },
};

export const MAP_REGION_LABELS: Record<MapRegionId, string> = {
  wilderness: '山野',
  market: '集市',
  ferry: '渡口',
  academy: '书院',
  martial: '武馆',
  palace: '皇城',
  residence: '宅门',
  garden: '药园',
};

/**
 * 红颜剧情 ID 与专属立绘资源键的一对一绑定。
 *
 * 地图卡片、纳妾入府和族谱显示都必须沿用同一条绑定链，
 * 不允许把这些资源回退到普通随机立绘系统。
 */
export const RED_ROMANCE_EVENT_PORTRAITS: Record<string, RedRomancePortraitSlot> = {
  'market-merchant-daughter': 'portrait-concubine-merchant',
  'wilderness-tea-girl': 'portrait-concubine-tea',
  'wilderness-washer-girl': 'portrait-concubine-washer',
  'wilderness-herb-girl': 'portrait-concubine-herb',
  'wilderness-mourning-orphan': 'portrait-concubine-mourning',
  'market-tavern-woman': 'portrait-concubine-tavern',
  'market-ransom-girl': 'portrait-concubine-ransom',
  'market-opera-performer': 'portrait-concubine-opera',
  'ferry-boatman-daughter': 'portrait-concubine-boatman',
  'ferry-lotus-girl': 'portrait-concubine-lotus',
  'ferry-flood-orphan': 'portrait-concubine-flood',
  'martial-swordswoman': 'portrait-concubine-swordswoman',
  'martial-escort-daughter': 'portrait-concubine-escort',
  'garden-healer': 'portrait-concubine-healer',
  'garden-young-daoist': 'portrait-concubine-daoist',
  'residence-matchmaker-lady': 'portrait-concubine-noble-lady',
};

const candidateRequires = (state: FamilyState): string | null => {
  const result = canAddConcubine(state);
  return result.ok ? null : result.message;
};

const romanceAvailable = (state: FamilyState, condition = true): boolean =>
  condition && canAddConcubine(state).ok;

const marketOpen = (state: FamilyState): boolean => (state.industries.shop?.level ?? 0) >= 1;
const martialHallOpen = (state: FamilyState): boolean => (state.industries.martialHall?.level ?? 0) >= 1;
const gardenOpen = (state: FamilyState): boolean => state.members.some((member) =>
  member.alive
  && !member.departed
  && member.anomaly === '妙手回春'
  && (member.origin === '本族' || member.origin === '收养'));

const MAP_STORY_EVENTS: MapStoryEvent[] = [
  {
    id: 'wilderness-herb',
    title: '雾岭采药',
    body: '山雾压着药香，老猎户指着一簇贴石而生的青金草：「采对了，是救命的药；采错了，连脚都要麻半天。」',
    region: 'wilderness',
    tone: 'opportunity',
    origin: '山野 · 药材',
    choices: [
      { label: '按图采下', detail: '药材 +2，家主体魄 +2。', medicine: 2, stats: { vitality: 2 } },
      { label: '分一半给猎户', detail: '药材 +1，势力 +5，山民记住了沈家的名字。', medicine: 1, influence: 5 },
    ],
    dispatch: {
      stat: 'vitality',
      threshold: 65,
      good: { text: '带回两份完整药材。', medicine: 2, memberStat: { key: 'vitality', amount: 2 } },
      fallback: { text: '只辨出一份可用药材。', medicine: 1 },
    },
  },
  {
    id: 'wilderness-hermit',
    title: '石室遗卷',
    body: '雨后山壁裂开一道缝，里面没有金银，只有一盏没熄的灯和一卷写满水利图的旧册。灯下留着一句话：「能让田地活下去，比把玉搬回家更难。」',
    region: 'wilderness',
    tone: 'rare',
    origin: '山野 · 遗卷',
    repeatable: false,
    choices: [
      { label: '收下水利图', detail: '获得「石室水利图」，势力 +10。', influence: 10, kind: 'treasure' },
      { label: '留下香火钱', detail: '花 12 银，势力 +18，今后山路更愿为沈家引路。', silver: -12, influence: 18 },
    ],
    dispatch: {
      stat: 'insight',
      threshold: 70,
      good: { text: '族人读懂了水利图，获得「石室水利图」，势力 +12。', influence: 12, treasure: '石室水利图', memberStat: { key: 'insight', amount: 3 } },
      fallback: { text: '只认出几处可用的引水记号。', influence: 5 },
    },
  },
  {
    id: 'wilderness-bandit',
    title: '夜路拦刀',
    body: '回程天色骤沉，三名山匪横在窄桥上。他们要的不是全部货物，只盯着族中那块刚买来的通行牌。',
    region: 'wilderness',
    tone: 'risk',
    origin: '山野 · 风险',
    choices: [
      { label: '拿银钱买路', detail: '花 18 银，保住人手与货物。', silver: -18, kind: 'risk' },
      { label: '拔刀硬闯', detail: '家主武力 +4、势力 +6，但本年会抱恙。', stats: { martial: 4 }, influence: 6, kind: 'risk' },
      { label: '退回旧道', detail: '不损银钱，但势力 -2，回程多耽搁一日。', influence: -2, kind: 'risk' },
    ],
    dispatch: {
      stat: 'martial',
      threshold: 72,
      good: { text: '派去的族人压住了场面，势力 +8。', influence: 8, memberStat: { key: 'martial', amount: 3 } },
      fallback: { text: '族人带伤退回，势力 -3。', influence: -3 },
    },
  },
  {
    id: 'market-convoy',
    title: '商队缺一盏灯',
    body: '南来的商队在集市外歇脚，掌柜缺人照看一批怕潮的香料。若能替他守过一夜，便能用家族的名字换一份长期路引。',
    region: 'market',
    tone: 'opportunity',
    origin: '集市 · 商路',
    when: (state) => state.year >= 2 || (state.industries.shop?.level ?? 0) >= 1,
    choices: [
      { label: '替商队守夜', detail: '获得 26 银，家主谋略 +2。', silver: 26, stats: { insight: 2 } },
      { label: '买下香料转卖', detail: '花 16 银，势力 +9，商路留下沈家名帖。', silver: -16, influence: 9 },
    ],
    dispatch: {
      stat: 'insight',
      threshold: 62,
      good: { text: '族人守住了货，带回 34 银。', silver: 34, memberStat: { key: 'insight', amount: 3 } },
      fallback: { text: '只保住一半货物，带回 12 银。', silver: 12 },
    },
  },
  {
    id: 'market-fake-silver',
    title: '假银入市',
    body: '一锭新银看着亮堂，落在柜台上却没有回声。摊主说是家传旧银，旁边的人却已经围了上来。',
    region: 'market',
    tone: 'risk',
    origin: '集市 · 纠纷',
    choices: [
      { label: '请牙行验银', detail: '花 6 银验明真伪，势力 +4。', silver: -6, influence: 4 },
      { label: '当场揭穿', detail: '家主谋略 +3，若处理得当势力 +7。', stats: { insight: 3 }, influence: 7 },
      { label: '不惹这趟麻烦', detail: '平安离开，但错过一笔生意，势力 -1。', influence: -1, kind: 'risk' },
    ],
    dispatch: {
      stat: 'insight',
      threshold: 58,
      good: { text: '族人当场验出假银，势力 +10。', influence: 10, memberStat: { key: 'insight', amount: 2 } },
      fallback: { text: '族人被卷进争执，花了 10 银才脱身。', silver: -10 },
    },
  },
  {
    id: 'market-merchant-daughter',
    title: '商队女儿',
    body: '商队掌柜的女儿替父亲算账，手指拨过算盘时一点不乱。她不求一场热闹婚事，只问沈家能不能给她一处安稳的院门。',
    region: 'market',
    tone: 'rare',
    origin: '集市 · 结缘',
    portraitSlot: 'portrait-concubine-merchant',
    repeatable: false,
    weight: 1,
    when: (state) => romanceAvailable(state, marketOpen(state)),
    candidate: {
      displayName: '商队之女',
      origin: '南城商队',
      verdict: '识账、识路，也懂得先问家中正室的态度。',
      portraitSlot: 'portrait-concubine-merchant',
      stats: { talent: 78, vitality: 72, culture: 66, martial: 38, insight: 84, morality: 76 },
    },
    choices: [
      {
        label: '纳入府中',
        detail: '花 30 银安置一位妾室，势力 +8；需要家主、正室与名额都满足条件。',
        influence: 8,
        kind: 'concubine',
        requires: candidateRequires,
      },
      { label: '替她赎下商路', detail: '花 20 银，势力 +12，她仍替沈家经营南路。', silver: -20, influence: 12 },
      { label: '婉拒此缘', detail: '不增家中人口，势力 +2，商队记沈家一份体面。', influence: 2 },
    ],
    dispatch: {
      stat: 'insight',
      threshold: 78,
      good: { text: '族人替她理清账目，带回 28 银，势力 +5。', silver: 28, influence: 5, memberStat: { key: 'insight', amount: 2 } },
      fallback: { text: '只带回一封南路商信，势力 +2。', influence: 2 },
    },
  },
  {
    id: 'wilderness-tea-girl',
    title: '山坡新茶',
    body: '晨雾还没有散尽，山坡上的茶垄已经有人在忙。采茶姑娘阿棠不肯把茶园丢给催租的豪强，她先请沈家评一评茶契，再问：「若进你们家门，我还能不能守住这片茶坡？」',
    region: 'wilderness',
    tone: 'rare',
    origin: '山野 · 采茶',
    repeatable: false,
    weight: 1,
    when: (state) => romanceAvailable(state),
    candidate: {
      displayName: '采茶女',
      origin: '雾岭茶坡',
      verdict: '勤谨明快，守着自己的茶园，也把入府后的去留问得清楚。',
      portraitSlot: 'portrait-concubine-tea',
      stats: { talent: 71, vitality: 78, culture: 58, martial: 42, insight: 68, morality: 82 },
    },
    choices: [
      {
        label: '纳入府中',
        detail: '花 30 银安置一位妾室，势力 +8；她愿意把茶园经营带进家门。',
        influence: 8,
        kind: 'concubine',
        requires: candidateRequires,
      },
      { label: '替她保住茶园', detail: '花 18 银买下茶契，势力 +12，她继续自营茶路。', silver: -18, influence: 12 },
      { label: '留她自营茶路', detail: '花 8 银结一份商约，势力 +7；不改她的生活，只往来买茶。', silver: -8, influence: 7 },
    ],
    dispatch: {
      stat: 'insight',
      threshold: 70,
      good: { text: '族人看懂茶契，替她压下了催租价，势力 +6。', influence: 6, memberStat: { key: 'insight', amount: 2 } },
      fallback: { text: '只谈成一批平价新茶，带回 10 银。', silver: 10 },
    },
  },
  {
    id: 'wilderness-washer-girl',
    title: '溪边浣纱',
    body: '溪水边的浣纱女收起白绢，拦住了准备过河的族人。她的弟弟被一纸「河滩旧税」逼得不敢下水，她想要的不是施舍，而是一份能让家人继续靠手艺吃饭的清白契约。',
    region: 'wilderness',
    tone: 'rare',
    origin: '山野 · 溪畔',
    repeatable: false,
    weight: 1,
    when: (state) => romanceAvailable(state),
    candidate: {
      displayName: '浣纱女',
      origin: '青溪渡村',
      verdict: '心细手稳，先替家人争一口公道，再考虑自己要走哪条路。',
      portraitSlot: 'portrait-concubine-washer',
      stats: { talent: 74, vitality: 72, culture: 70, martial: 36, insight: 76, morality: 78 },
    },
    choices: [
      {
        label: '纳入府中',
        detail: '花 30 银安置一位妾室，势力 +8；她的手艺与账目也能在府中立足。',
        influence: 8,
        kind: 'concubine',
        requires: candidateRequires,
      },
      { label: '替她买下河契', detail: '花 22 银厘清河滩契约，势力 +10，她与弟弟留在溪畔谋生。', silver: -22, influence: 10 },
      { label: '请她入府理纺', detail: '花 8 银置办织机，势力 +8；她以一门手艺换自己的安稳位置。', silver: -8, influence: 8 },
    ],
    dispatch: {
      stat: 'insight',
      threshold: 72,
      good: { text: '族人查清旧税来路，浣纱村愿与沈家通商，势力 +7。', influence: 7, memberStat: { key: 'insight', amount: 2 } },
      fallback: { text: '只带回一匹清溪白绢，折价 12 银。', silver: 12 },
    },
  },
  {
    id: 'wilderness-herb-girl',
    title: '药篓姑娘',
    body: '背着药篓的姑娘在石缝间认草，见族人靠近便把有毒的一株先挑出来。她说自己想开的不是后宅偏房，而是一间让穷人也敢来抓药的小药棚。',
    region: 'wilderness',
    tone: 'rare',
    origin: '山野 · 采药',
    repeatable: false,
    weight: 1,
    when: (state) => romanceAvailable(state),
    candidate: {
      displayName: '采药女',
      origin: '雾岭药户',
      verdict: '识药稳、胆气足，把救人和谋生都当作自己的本事。',
      portraitSlot: 'portrait-concubine-herb',
      stats: { talent: 68, vitality: 84, culture: 62, martial: 45, insight: 88, morality: 86 },
    },
    choices: [
      {
        label: '纳入府中',
        detail: '花 30 银安置一位妾室，势力 +8；她可在府中设药案救人。',
        influence: 8,
        kind: 'concubine',
        requires: candidateRequires,
      },
      { label: '给她一间药棚', detail: '花 18 银置办药柜，药材 +2、势力 +9，她独立开棚行医。', silver: -18, medicine: 2, influence: 9 },
      { label: '请她带路采药', detail: '不改她的居处，药材 +3；沈家与她约定按价结算。', medicine: 3, influence: 5 },
    ],
    dispatch: {
      stat: 'vitality',
      threshold: 78,
      good: { text: '族人采回一篓完整药材，药材 +3，势力 +4。', medicine: 3, influence: 4, memberStat: { key: 'vitality', amount: 2 } },
      fallback: { text: '只认出两味常用药材，药材 +1。', medicine: 1 },
    },
  },
  {
    id: 'wilderness-mourning-orphan',
    title: '孝衣孤灯',
    body: '荒坡小屋前，一盏白纸灯守着新坟。守孝的姑娘不肯卖掉父母留下的药田，只求有人替她把祖屋债契看明白，等孝期之后，她仍想凭自己的手艺过日子。',
    region: 'wilderness',
    tone: 'rare',
    origin: '山野 · 守孝',
    repeatable: false,
    weight: 1,
    when: (state) => romanceAvailable(state),
    candidate: {
      displayName: '守孝孤女',
      origin: '北坡旧药田',
      verdict: '守礼而不软弱，愿意谈自己的将来，也不拿亡亲的名义求人。',
      portraitSlot: 'portrait-concubine-mourning',
      stats: { talent: 80, vitality: 66, culture: 76, martial: 30, insight: 72, morality: 90 },
    },
    choices: [
      {
        label: '纳入府中',
        detail: '花 30 银安置一位妾室；她会先守完孝期，再按府中礼制入门，势力 +8。',
        influence: 8,
        kind: 'concubine',
        requires: candidateRequires,
      },
      { label: '替她清偿祖屋债', detail: '花 25 银解开债契，势力 +12；她留在旧屋守住药田。', silver: -25, influence: 12 },
      { label: '为她续立守孝契', detail: '花 10 银请族老作保，势力 +6、家主品行 +1，不强改她的归宿。', silver: -10, influence: 6, stats: { morality: 1 } },
    ],
    dispatch: {
      stat: 'insight',
      threshold: 74,
      good: { text: '族人查出债契漏洞，替她保住药田，势力 +8。', influence: 8, memberStat: { key: 'insight', amount: 2 } },
      fallback: { text: '只追回一笔旧账，带回 9 银。', silver: 9 },
    },
  },
  {
    id: 'market-tavern-woman',
    title: '当垆问账',
    body: '东市酒肆的掌柜娘子一手温酒，一手记账，几个地痞却想把她的酒旗换成自己的。她把算盘推到沈家面前：「若要帮忙，先说清楚这间酒肆以后算谁的。」',
    region: 'market',
    tone: 'rare',
    origin: '集市 · 酒肆',
    repeatable: false,
    weight: 1,
    when: (state) => romanceAvailable(state, marketOpen(state)),
    candidate: {
      displayName: '当垆女子',
      origin: '东市酒肆',
      verdict: '能经营也敢谈条件，不把入府当成放弃自己生意的交换。',
      portraitSlot: 'portrait-concubine-tavern',
      stats: { talent: 76, vitality: 70, culture: 74, martial: 38, insight: 86, morality: 78 },
    },
    choices: [
      {
        label: '纳入府中',
        detail: '花 30 银安置一位妾室，势力 +8；酒肆账房仍由她掌管。',
        influence: 8,
        kind: 'concubine',
        requires: candidateRequires,
      },
      { label: '入股酒肆', detail: '花 24 银入股，势力 +14；她留在东市做自己的掌柜。', silver: -24, influence: 14 },
      { label: '替她挡下恶客', detail: '家主武艺 +3、势力 +6，酒肆不改东家，沈家得一份长期酒券。', influence: 6, stats: { martial: 3 } },
    ],
    dispatch: {
      stat: 'insight',
      threshold: 78,
      good: { text: '族人理清酒肆账目，商铺分到 22 银，势力 +5。', silver: 22, influence: 5, memberStat: { key: 'insight', amount: 2 } },
      fallback: { text: '只谈下几桌长客，带回 8 银。', silver: 8 },
    },
  },
  {
    id: 'market-ransom-girl',
    title: '牙行旧契',
    body: '西市牙行里，一名女子把旧契摊在桌上。她不愿被谁以「赎身」的名义重新买走，只想先把契纸改成自己的名字，再决定要不要进入哪一座门。',
    region: 'market',
    tone: 'rare',
    origin: '集市 · 赎契',
    repeatable: false,
    weight: 1,
    when: (state) => romanceAvailable(state, marketOpen(state)),
    candidate: {
      displayName: '落难女子',
      origin: '西市牙行',
      verdict: '处境坎坷却不失主意，先争自由文书，再谈婚姻与家门。',
      portraitSlot: 'portrait-concubine-ransom',
      stats: { talent: 72, vitality: 68, culture: 64, martial: 34, insight: 70, morality: 82 },
    },
    choices: [
      {
        label: '纳入府中',
        detail: '花 30 银替她处理契纸并安置入府，势力 +8；她可先立独立身契。',
        influence: 8,
        kind: 'concubine',
        requires: candidateRequires,
      },
      { label: '替她赎身立契', detail: '花 30 银改立自由身契，势力 +15；她自行谋生，沈家只留一份善名。', silver: -30, influence: 15 },
      { label: '送她学一门手艺', detail: '花 12 银请师傅，势力 +8；她凭手艺离开牙行，不欠谁的人情。', silver: -12, influence: 8 },
    ],
    dispatch: {
      stat: 'culture',
      threshold: 70,
      good: { text: '族人找到旧契漏洞，牙行退回 20 银，势力 +6。', silver: 20, influence: 6, memberStat: { key: 'culture', amount: 2 } },
      fallback: { text: '只换回一份临时路引，势力 +2。', influence: 2 },
    },
  },
  {
    id: 'market-opera-performer',
    title: '戏台未落幕',
    body: '南市戏班的台柱子卸下珠钗，先把欠下的班资账本递给沈家。她说得直白：「我可以入一座安稳的门，也可以继续唱戏，但不能两头都只把我当一件摆设。」',
    region: 'market',
    tone: 'rare',
    origin: '集市 · 戏班',
    repeatable: false,
    weight: 1,
    when: (state) => romanceAvailable(state, marketOpen(state)),
    candidate: {
      displayName: '戏班伶人',
      origin: '南市梨园',
      verdict: '识曲也识账，愿意为自己的舞台负责，不把才艺藏进后院。',
      portraitSlot: 'portrait-concubine-opera',
      stats: { talent: 84, vitality: 64, culture: 88, martial: 46, insight: 80, morality: 70 },
    },
    choices: [
      {
        label: '纳入府中',
        detail: '花 30 银安置一位妾室，势力 +8；府中宴席仍给她一方戏台。',
        influence: 8,
        kind: 'concubine',
        requires: candidateRequires,
      },
      { label: '替戏班还债', detail: '花 26 银清掉班资，势力 +14；她继续登台，沈家得梨园人脉。', silver: -26, influence: 14 },
      { label: '请她领班入府', detail: '花 10 银置办戏台，玉简 +1、势力 +9；她以班主身份往来府上。', silver: -10, jade: 1, influence: 9 },
    ],
    dispatch: {
      stat: 'culture',
      threshold: 76,
      good: { text: '族人替戏班谈下新台契，势力 +9，玉简 +1。', influence: 9, jade: 1, memberStat: { key: 'culture', amount: 2 } },
      fallback: { text: '只保住一场演出，带回 7 银。', silver: 7 },
    },
  },
  {
    id: 'ferry-boatman-daughter',
    title: '船灯识路',
    body: '渡口的船家女在风里修补篷布，父亲的旧船已经漏了三处。她熟知每一段暗流，却不愿用嫁进谁家换一条新船，只想把船修好，让一家人继续靠水吃饭。',
    region: 'ferry',
    tone: 'rare',
    origin: '渡口 · 船家',
    repeatable: false,
    weight: 1,
    when: (state) => romanceAvailable(state),
    candidate: {
      displayName: '船家女',
      origin: '临江渡口',
      verdict: '识水性、肯吃苦，先把家人的生计摆上桌再谈自己的婚事。',
      portraitSlot: 'portrait-concubine-boatman',
      stats: { talent: 70, vitality: 86, culture: 56, martial: 62, insight: 74, morality: 80 },
    },
    choices: [
      {
        label: '纳入府中',
        detail: '花 30 银安置一位妾室，势力 +8；她可为沈家经营水路。',
        influence: 8,
        kind: 'concubine',
        requires: candidateRequires,
      },
      { label: '替她修船', detail: '花 24 银修好渡船，势力 +13；船家继续独立营生。', silver: -24, influence: 13 },
      { label: '签长期渡契', detail: '花 12 银定下水路契约，势力 +9；她往来掌舵，不改家门。', silver: -12, influence: 9 },
    ],
    dispatch: {
      stat: 'vitality',
      threshold: 76,
      good: { text: '族人护住渡船，沈家拿到一份水路通行契，势力 +7。', influence: 7, memberStat: { key: 'vitality', amount: 2 } },
      fallback: { text: '只护回一批湿货，折价 10 银。', silver: 10 },
    },
  },
  {
    id: 'ferry-lotus-girl',
    title: '莲塘争契',
    body: '水面上的莲叶被人划开一道长痕，采莲姑娘抱着刚摘的莲蓬上岸。有人要把整片水田改作货场，她想保住莲塘，也想让这门手艺能由自己说了算。',
    region: 'ferry',
    tone: 'rare',
    origin: '渡口 · 采莲',
    repeatable: false,
    weight: 1,
    when: (state) => romanceAvailable(state),
    candidate: {
      displayName: '采莲女',
      origin: '荷湾水田',
      verdict: '温柔却有主见，知道一片水面既是生计，也是她要守住的家。',
      portraitSlot: 'portrait-concubine-lotus',
      stats: { talent: 73, vitality: 76, culture: 60, martial: 40, insight: 78, morality: 84 },
    },
    choices: [
      {
        label: '纳入府中',
        detail: '花 30 银安置一位妾室，势力 +8；荷湾采莲仍由她打理。',
        influence: 8,
        kind: 'concubine',
        requires: candidateRequires,
      },
      { label: '替她买回水契', detail: '花 20 银买回莲塘水契，势力 +12；她继续独立经营荷湾。', silver: -20, influence: 12 },
      { label: '请她主持莲塘', detail: '花 8 银修整堤岸，药材 +1、势力 +8；沈家只做合作者。', silver: -8, medicine: 1, influence: 8 },
    ],
    dispatch: {
      stat: 'insight',
      threshold: 72,
      good: { text: '族人谈下荷湾水契，莲子换回 16 银，势力 +5。', silver: 16, influence: 5, memberStat: { key: 'insight', amount: 2 } },
      fallback: { text: '只采回一批莲子，带回 8 银。', silver: 8 },
    },
  },
  {
    id: 'ferry-flood-orphan',
    title: '洪水后的户簿',
    body: '洪水退去，渡口临时棚里住着一名失散女子。她抱着被水泡皱的户簿，想先找到逃散的亲族，再决定自己要不要进哪一户人家。',
    region: 'ferry',
    tone: 'rare',
    origin: '渡口 · 灾后',
    repeatable: false,
    weight: 1,
    when: (state) => romanceAvailable(state),
    candidate: {
      displayName: '避水难孤女',
      origin: '下游灾户',
      verdict: '经历灾年仍把亲族和自己的选择分得清楚，不以苦难换取怜悯。',
      portraitSlot: 'portrait-concubine-flood',
      stats: { talent: 78, vitality: 70, culture: 68, martial: 34, insight: 74, morality: 88 },
    },
    choices: [
      {
        label: '纳入府中',
        detail: '花 30 银安置一位妾室，势力 +8；先替她查清亲族去向，再按她的意愿入门。',
        influence: 8,
        kind: 'concubine',
        requires: candidateRequires,
      },
      { label: '替她查找族亲', detail: '花 18 银请船户寻人，势力 +14；她与亲族团聚后自立门户。', silver: -18, influence: 14 },
      { label: '为她立一处居所', detail: '花 10 银修缮渡口小屋，势力 +8；她留下照看灾民，不欠沈家婚约。', silver: -10, influence: 8 },
    ],
    dispatch: {
      stat: 'insight',
      threshold: 75,
      good: { text: '族人沿户簿找到她的亲族，势力 +9。', influence: 9, memberStat: { key: 'insight', amount: 2 } },
      fallback: { text: '只找到一封远亲回信，势力 +3。', influence: 3 },
    },
  },
  {
    id: 'martial-swordswoman',
    title: '演武台上',
    body: '演武场外，一名女弟子连胜三场，却把喝彩声挡在剑鞘外。她说自己来找的是能让她继续习武的地方，不是把她当作一件战利品带回府中。',
    region: 'martial',
    tone: 'rare',
    origin: '演武场 · 游学',
    repeatable: false,
    weight: 1,
    when: (state) => romanceAvailable(state, martialHallOpen(state)),
    candidate: {
      displayName: '武馆女弟子',
      origin: '北城武馆',
      verdict: '好胜而守分寸，愿意并肩护家，也坚持自己的师承与刀路。',
      portraitSlot: 'portrait-concubine-swordswoman',
      stats: { talent: 76, vitality: 82, culture: 54, martial: 92, insight: 66, morality: 72 },
    },
    choices: [
      {
        label: '纳入府中',
        detail: '花 30 银安置一位妾室，势力 +8；她仍可在演武场授艺。',
        influence: 8,
        kind: 'concubine',
        requires: candidateRequires,
      },
      { label: '替她请名师', detail: '花 18 银请名师指点，势力 +12；她留在武馆继续修习。', silver: -18, influence: 12, stats: { martial: 2 } },
      { label: '结为护院盟', detail: '花 12 银置办兵械，势力 +10；她以盟友身份护持沈家，不入后宅。', silver: -12, influence: 10 },
    ],
    dispatch: {
      stat: 'martial',
      threshold: 82,
      good: { text: '族人赢下友谊比试，沈家武馆得一份名帖，势力 +9。', influence: 9, memberStat: { key: 'martial', amount: 3 } },
      fallback: { text: '族人平安收场，带回 6 银。', silver: 6 },
    },
  },
  {
    id: 'martial-escort-daughter',
    title: '镖旗不倒',
    body: '北门镖局的镖旗被风扯裂，镖头之女正和伙计清点兵械。她不想让父亲的镖局靠一门婚事续命，只问沈家愿不愿意以一份公平的契约入股。',
    region: 'martial',
    tone: 'rare',
    origin: '演武场 · 镖局',
    repeatable: false,
    weight: 1,
    when: (state) => romanceAvailable(state, martialHallOpen(state)),
    candidate: {
      displayName: '镖头之女',
      origin: '北门镖局',
      verdict: '敢担责任，懂兵械和路数，愿意把婚姻与家业分开谈。',
      portraitSlot: 'portrait-concubine-escort',
      stats: { talent: 74, vitality: 88, culture: 58, martial: 86, insight: 78, morality: 80 },
    },
    choices: [
      {
        label: '纳入府中',
        detail: '花 30 银安置一位妾室，势力 +8；镖局仍由她与父亲共同掌舵。',
        influence: 8,
        kind: 'concubine',
        requires: candidateRequires,
      },
      { label: '替镖局补军械', detail: '花 25 银补齐兵械，势力 +15；她留在镖局守住镖旗。', silver: -25, influence: 15 },
      { label: '请她立护院契', detail: '花 16 银签护院长约，势力 +11；她是沈家的合作者，不是附属人口。', silver: -16, influence: 11 },
    ],
    dispatch: {
      stat: 'martial',
      threshold: 80,
      good: { text: '族人护住一趟要镖，镖局回赠 20 银，势力 +6。', silver: 20, influence: 6, memberStat: { key: 'martial', amount: 2 } },
      fallback: { text: '只带回一封平安镖信，势力 +3。', influence: 3 },
    },
  },
  {
    id: 'garden-healer',
    title: '药园义诊',
    body: '药园边支着一张旧诊桌，医女正在给村民分药。她不缺人来提亲，缺的是一间能让贫病者放心进门的诊房，以及一个不把她医术收进后院的安排。',
    region: 'garden',
    tone: 'rare',
    origin: '药园 · 义诊',
    repeatable: false,
    weight: 1,
    when: (state) => romanceAvailable(state, gardenOpen(state)),
    candidate: {
      displayName: '医女',
      origin: '药园义诊棚',
      verdict: '温和而有原则，把救人当作自己的立身本事，不以婚事换医名。',
      portraitSlot: 'portrait-concubine-healer',
      stats: { talent: 82, vitality: 74, culture: 86, martial: 35, insight: 92, morality: 90 },
    },
    choices: [
      {
        label: '纳入府中',
        detail: '花 30 银安置一位妾室，药材 +1、势力 +8；她在府中继续义诊。',
        influence: 8,
        medicine: 1,
        kind: 'concubine',
        requires: candidateRequires,
      },
      { label: '替她开义诊房', detail: '花 22 银修诊房，药材 +3、势力 +15；她独立坐堂救人。', silver: -22, medicine: 3, influence: 15 },
      { label: '请她与族医合诊', detail: '花 10 银置办药具，药材 +2、势力 +10；她以医者身份往来药园。', silver: -10, medicine: 2, influence: 10 },
    ],
    dispatch: {
      stat: 'insight',
      threshold: 80,
      good: { text: '族人学会分拣药材，药材 +3，势力 +8。', medicine: 3, influence: 8, memberStat: { key: 'insight', amount: 2 } },
      fallback: { text: '只带回一份常用药方，药材 +1。', medicine: 1 },
    },
  },
  {
    id: 'garden-young-daoist',
    title: '药庵晨钟',
    body: '药园深处的药庵传来晨钟，年轻道姑正在给病童煎药。她愿意谈婚事，却先说清楚：无论进不进府，她都要保留行医与守庵的时间。',
    region: 'garden',
    tone: 'rare',
    origin: '药园 · 药庵',
    repeatable: false,
    weight: 1,
    when: (state) => romanceAvailable(state, gardenOpen(state)),
    candidate: {
      displayName: '小道姑',
      origin: '青灯药庵',
      verdict: '清醒自持，懂药理也懂边界，愿意为家族尽力但不放弃自己的誓愿。',
      portraitSlot: 'portrait-concubine-daoist',
      stats: { talent: 80, vitality: 72, culture: 82, martial: 52, insight: 88, morality: 86 },
    },
    choices: [
      {
        label: '纳入府中',
        detail: '花 30 银安置一位妾室，药材 +1、势力 +8；她仍按约回药庵行医。',
        influence: 8,
        medicine: 1,
        kind: 'concubine',
        requires: candidateRequires,
      },
      { label: '替她修葺药庵', detail: '花 20 银修缮药庵，药材 +2、势力 +12；她留在庵中照看病人。', silver: -20, medicine: 2, influence: 12 },
      { label: '请她传下药方', detail: '花 8 银抄录药方，药材 +2、势力 +8；她不改清修与行医的日子。', silver: -8, medicine: 2, influence: 8 },
    ],
    dispatch: {
      stat: 'insight',
      threshold: 78,
      good: { text: '族人带回一套药庵方，药材 +2、势力 +6。', medicine: 2, influence: 6, memberStat: { key: 'insight', amount: 2 } },
      fallback: { text: '只换回几味清热草药，药材 +1。', medicine: 1 },
    },
  },
  {
    id: 'residence-matchmaker-lady',
    title: '媒人递帖',
    body: '大宅里来了位熟门熟路的媒人，递上的不是一纸空泛的门第，而是姑娘自己列好的条件：嫁妆田如何管、书房能否保留、入门后谁来决定她的去留。',
    region: 'residence',
    tone: 'rare',
    origin: '宅门 · 媒人',
    repeatable: false,
    weight: 1,
    when: (state) => romanceAvailable(state, state.influence >= 300),
    candidate: {
      displayName: '名门闺秀',
      origin: '东巷名门',
      verdict: '端庄而不盲从，愿意共担家业，也把自己的嫁妆与读书权写在明处。',
      portraitSlot: 'portrait-concubine-noble-lady',
      stats: { talent: 86, vitality: 70, culture: 92, martial: 28, insight: 90, morality: 84 },
    },
    choices: [
      {
        label: '纳入府中',
        detail: '花 30 银安置一位妾室，势力 +8；入门条件按她的书面约定执行。',
        influence: 8,
        kind: 'concubine',
        requires: candidateRequires,
      },
      { label: '替她保住嫁妆田', detail: '花 28 银买回田契，势力 +18；她留在娘家经营自己的产业。', silver: -28, influence: 18 },
      { label: '请媒人回绝', detail: '不改府中人口，势力 +3；沈家以体面退帖，留下往来余地。', influence: 3 },
    ],
    dispatch: {
      stat: 'culture',
      threshold: 84,
      good: { text: '族人谈妥一份平等的庚帖，势力 +10。', influence: 10, memberStat: { key: 'culture', amount: 2 } },
      fallback: { text: '只送回一封婉拒信，势力 +2。', influence: 2 },
    },
  },
  {
    id: 'ferry-sunken-jade',
    title: '沉舟有光',
    body: '渡口的老船夫说，昨夜风浪掀开了河底一角。水下没有尸骨，只有一道被泥封住的青光。',
    region: 'ferry',
    tone: 'rare',
    origin: '渡口 · 沉舟',
    choices: [
      { label: '下水寻光', detail: '玉简 +3，体魄较弱者可能受寒。', jade: 3, stats: { vitality: 1 }, kind: 'treasure' },
      { label: '请船夫打捞', detail: '花 10 银，获得「沉水青玉」，势力 +6。', silver: -10, influence: 6, kind: 'treasure' },
    ],
    dispatch: {
      stat: 'vitality',
      threshold: 68,
      good: { text: '族人从沉舟中捞出一块青玉，玉简 +2。', jade: 2, treasure: '沉水青玉', memberStat: { key: 'vitality', amount: 2 } },
      fallback: { text: '只捞回一串旧铜钱，带回 6 银。', silver: 6 },
    },
  },
  {
    id: 'ferry-storm',
    title: '渡口急雨',
    body: '乌云压河，渡船上的孩子和行李都来不及搬。船家认出沈家的灯号，向岸上喊：「先救人，货可以再挣。」',
    region: 'ferry',
    tone: 'risk',
    origin: '渡口 · 急雨',
    choices: [
      { label: '先救船上人', detail: '势力 +12，家主体魄 +2。', influence: 12, stats: { vitality: 2 } },
      { label: '先护住货箱', detail: '保住 18 银货物，但势力 -4。', silver: 18, influence: -4, kind: 'risk' },
    ],
    dispatch: {
      stat: 'vitality',
      threshold: 60,
      good: { text: '族人救下了船上众人，势力 +10。', influence: 10, memberStat: { key: 'vitality', amount: 2 } },
      fallback: { text: '族人带回两箱湿货，换得 8 银。', silver: 8 },
    },
  },
];

export function mapStoryEvents(): MapStoryEvent[] {
  return MAP_STORY_EVENTS;
}

export function mapStoryEventForMarker(marker: MapEncounterMarker): MapStoryEvent | undefined {
  return MAP_STORY_EVENTS.find((event) => event.id === marker.eventId);
}

/** 旧存档可能保留已被删除的事件 id：这类标记既打不开也无法结算，必须提前剔除。 */
export function pruneInvalidMapEncounters(state: FamilyState): boolean {
  const previous = state.mapEncounters ?? [];
  const current = previous.filter((marker) =>
    marker.expiresYear >= state.year && Boolean(mapStoryEventForMarker(marker)));
  let changed = current.length !== previous.length;
  if (changed) state.mapEncounters = current;
  if (state.pendingMapEncounterId && !current.some((marker) => marker.id === state.pendingMapEncounterId)) {
    // 指向已消失事件的待处理标记会同时锁住远行与推进年份，这里一并解除。
    state.pendingMapEncounterId = null;
    changed = true;
  }
  return changed;
}

function availableEvents(state: FamilyState): MapStoryEvent[] {
  const history = state.mapEncounterHistory ?? [];
  const recent = new Set(history.slice(0, 3));
  const eligible = MAP_STORY_EVENTS.filter((event) => {
    if (event.when && !event.when(state)) return false;
    if (!event.repeatable && history.includes(event.id)) return false;
    return true;
  });
  const fresh = eligible.filter((event) => !recent.has(event.id));
  return fresh.length ? fresh : eligible;
}

function eventWeight(event: MapStoryEvent): number {
  if (event.weight !== undefined) return Math.max(1, Math.floor(event.weight));
  if (event.candidate) return 1;
  return event.tone === 'rare' ? 2 : 4;
}

/** 当前年份没有标记时，按年份与历史长度生成稳定的 1–2 个剧情点。 */
export function ensureMapEncounters(state: FamilyState): boolean {
  const changedByPrune = pruneInvalidMapEncounters(state);
  const current = state.mapEncounters ?? [];
  let changed = changedByPrune;
  if (current.length) {
    if (changed) {
      state.mapEncounters = current;
      return true;
    }
    return false;
  }
  const events = availableEvents(state);
  if (!events.length) return changed;
  const weightedEvents = events.flatMap((event) => Array.from({ length: eventWeight(event) }, () => event));
  const count = Math.min(2, events.length, 1 + ((state.year + (state.mapEncounterHistory?.length ?? 0)) % 2));
  const start = (state.year * 7 + (state.mapEncounterHistory?.length ?? 0) * 3) % weightedEvents.length;
  const chosen: MapStoryEvent[] = [];
  for (let offset = 0; chosen.length < count && offset < weightedEvents.length * 2; offset += 1) {
    const event = weightedEvents[(start + offset) % weightedEvents.length];
    if (!chosen.some((item) => item.region === event.region || item.id === event.id)) chosen.push(event);
  }
  state.mapEncounters = chosen.map((event, index) => {
    const base = REGION_COORDS[event.region];
    const jitter = (((state.year + index * 5 + event.id.length) % 5) - 2) / 100;
    return {
      id: `${event.id}-${state.year}-${index}`,
      eventId: event.id,
      region: event.region,
      nx: Math.max(0.06, Math.min(0.94, base.nx + jitter)),
      ny: Math.max(0.06, Math.min(0.96, base.ny + jitter / 2)),
      tone: event.tone,
      expiresYear: state.year,
    };
  });
  return state.mapEncounters.length > 0;
}

function markerFor(state: FamilyState, markerId: string): MapEncounterMarker | undefined {
  return (state.mapEncounters ?? []).find((marker) => marker.id === markerId && marker.expiresYear >= state.year);
}

function headFor(state: FamilyState): FamilyMember | undefined {
  return getMember(state, state.currentHeadId);
}

export function mapChoiceRequirement(state: FamilyState, choice: MapStoryChoice): string | null {
  if (choice.requires) {
    const required = choice.requires(state);
    if (required) return required;
  }
  // 纳妾选项的实际开销（30 银）写在 addConcubine 里，这里补一道资格校验，
  // 避免以后新增红颜事件漏写 requires 时出现「按钮可点、点了才失败」。
  if (choice.kind === 'concubine') {
    const eligibility = canAddConcubine(state);
    if (!eligibility.ok) return eligibility.message;
  }
  if ((choice.silver ?? 0) < 0 && state.silver < Math.abs(choice.silver as number)) {
    return `还差 ${Math.abs(choice.silver as number) - state.silver} 银。`;
  }
  if ((choice.jade ?? 0) < 0 && state.jade < Math.abs(choice.jade as number)) {
    return `还差 ${Math.abs(choice.jade as number) - state.jade} 枚玉简。`;
  }
  return null;
}

export function startMapJourney(state: FamilyState, markerId: string): MapActionResult {
  const marker = markerFor(state, markerId);
  if (!marker) return { ok: false, message: '这处遭遇已经随年份散去了。' };
  const event = mapStoryEventForMarker(marker);
  if (state.pendingMapEncounterId && state.pendingMapEncounterId !== markerId) {
    return { ok: false, message: '还有一桩地图遭遇未收尾，先把眼前的事办完。' };
  }
  if (state.pendingMapEncounterId === markerId) return { ok: true, message: '这桩遭遇还在等你的决定。' };
  if (state.silver < 8) return { ok: false, message: '远行至少要留 8 银作车马与盘缠。' };
  // 付完车马费后至少要有一个能选的处置；否则家主会被困在遭遇里进退不得。
  if (event) {
    const afterTravel = { ...state, silver: state.silver - 8 } as FamilyState;
    const hasAffordableChoice = event.choices.some(
      (choice) => mapChoiceRequirement(afterTravel, choice) === null,
    );
    if (!hasAffordableChoice) {
      return {
        ok: false,
        message: '身上盘缠不足以应付这桩遭遇的任一处置，先攒些银钱，或改派族人前往。',
      };
    }
  }
  const usingTravelAction = (state.travelActions ?? 0) > 0;
  if (!usingTravelAction && !spendGlobalActionPower(state)) {
    return { ok: false, message: '本年亲自远行动力已用尽；可下一年免费恢复，或改为派遣族人。' };
  }
  if (usingTravelAction) state.travelActions -= 1;
  state.silver -= 8;
  state.pendingMapEncounterId = markerId;
  state.eventHistory.unshift(`第${state.year}年，家主亲自前往${MAP_REGION_LABELS[marker.region]}，途中遇到「${mapStoryEventForMarker(marker)?.title ?? '一桩新事'}」。`);
  return { ok: true, message: '已踏上远行，处理完遭遇后才能推进年份。' };
}

function applyStats(member: FamilyMember | undefined, stats?: Partial<Record<MapStatKey, number>>): void {
  if (!member || !stats) return;
  (Object.keys(stats) as MapStatKey[]).forEach((key) => {
    member[key] = Math.max(1, Math.min(999, member[key] + (stats[key] ?? 0)));
  });
}

function addTreasure(state: FamilyState, name: string | undefined): void {
  if (name && state.treasures.length < 12 && !state.treasures.includes(name)) state.treasures.unshift(name);
}

function addConcubine(state: FamilyState, event: MapStoryEvent): FamilyMember | null {
  const eligibility = canAddConcubine(state);
  if (!eligibility.ok) return null;
  const head = headFor(state);
  if (!head) return null;
  const portraitSlot = event.candidate?.portraitSlot;
  const expectedPortraitSlot = RED_ROMANCE_EVENT_PORTRAITS[event.id];
  if (!portraitSlot
    || !isRedRomancePortraitSlot(portraitSlot)
    || !expectedPortraitSlot
    || portraitSlot !== expectedPortraitSlot) {
    return null;
  }
  const candidate = createExternalSuitor(state, '女', state.year, head.generation);
  const preview = event.candidate?.stats;
  candidate.householdRole = '妾室';
  candidate.spouseId = head.id;
  candidate.origin = '外姓';
  candidate.role = '旁支';
  candidate.division = '闲置';
  candidate.portraitVariant = undefined;
  candidate.exclusivePortraitSlot = portraitSlot;
  candidate.romanceEventId = event.id;
  if (preview) {
    candidate.talent = preview.talent;
    candidate.vitality = preview.vitality;
    candidate.culture = preview.culture;
    candidate.martial = preview.martial;
    candidate.insight = preview.insight;
    candidate.morality = preview.morality;
  }
  state.members.push(candidate);
  applyResourceDelta(state, { silver: -30, influence: 8 });
  state.eventHistory.unshift(`第${state.year}年，${candidate.name}入府为妾室，来自${event.candidate?.origin ?? '外姓人家'}。`);
  return candidate;
}

export function resolveMapEncounterChoice(
  state: FamilyState,
  markerId: string,
  choiceIndex: number,
): MapActionResult {
  const marker = markerFor(state, markerId);
  const event = marker ? mapStoryEventForMarker(marker) : undefined;
  if (!marker || !event) return { ok: false, message: '这处遭遇已经不在地图上。' };
  if (state.pendingMapEncounterId !== markerId) return { ok: false, message: '要先亲自踏上这条路，才能作出选择。' };
  const choice = event.choices[choiceIndex];
  if (!choice) return { ok: false, message: '这个选择已经失效。' };
  const requirement = mapChoiceRequirement(state, choice);
  if (requirement) return { ok: false, message: requirement };
  const head = headFor(state);
  if (!head) return { ok: false, message: '当前没有在世家主，无法处理远行遭遇。' };
  const candidate = choice.kind === 'concubine' ? addConcubine(state, event) : null;
  if (choice.kind === 'concubine' && !candidate) {
    return { ok: false, message: canAddConcubine(state).message };
  }
  if (choice.kind !== 'concubine') {
    applyResourceDelta(state, {
      silver: choice.silver,
      jade: choice.jade,
      influence: choice.influence,
    });
    state.medicine = Math.max(0, state.medicine + (choice.medicine ?? 0));
    applyStats(head, choice.stats);
    if (choice.kind === 'risk' && event.id === 'wilderness-bandit' && choice.label === '拔刀硬闯') {
      head.sickUntilYear = state.year + 1;
      head.sickSeverity = 1;
    }
    if (choice.kind === 'treasure') {
      if (event.id === 'wilderness-hermit') addTreasure(state, '石室水利图');
      if (event.id === 'ferry-sunken-jade' && choice.label === '请船夫打捞') addTreasure(state, '沉水青玉');
    }
  }
  state.mapEncounters = state.mapEncounters.filter((item) => item.id !== markerId);
  state.mapEncounterHistory = [event.id, ...(state.mapEncounterHistory ?? [])].slice(0, 48);
  state.pendingMapEncounterId = null;
  state.eventHistory.unshift(`第${state.year}年，家主处理了地图遭遇「${event.title}」：${choice.label}。`);
  const suffix = candidate ? ` ${candidate.name}已入府，今后可在族谱中查看。` : ` ${choice.detail}`;
  return {
    ok: true,
    message: `${choice.label}：${suffix}`,
    rare: event.tone === 'rare',
    concubineId: candidate?.id,
  };
}

/**
 * 家主在遭遇前折返：只解除「正在途中」的锁定，不消耗额外的银钱与行动力。
 *
 * 遭遇标记保留在地图上，玩家可以改派族人，或直接推进年份让它随年景散去。
 * 这条出口是必须存在的兜底：一旦所有处置选项都付不起，
 * 没有折返就会让整局永久卡在「遭遇未处理 → 不能推进年份」的死循环里。
 */
export function abandonMapEncounter(state: FamilyState, markerId: string): MapActionResult {
  const marker = markerFor(state, markerId);
  if (!marker) {
    // 遭遇已被年份清掉，但待处理标记仍指向它：折返必须能解开这道锁，
    // 否则玩家既看不到遭遇，也无法推进年份。
    if (state.pendingMapEncounterId === markerId) {
      state.pendingMapEncounterId = null;
      state.eventHistory.unshift(`第${state.year}年，一桩已随年景散去的遭遇被解除，家主得以继续安排家事。`);
      return { ok: true, message: '这桩遭遇已随年份散去，行程已解除。' };
    }
    return { ok: false, message: '这处遭遇已经随年份散去了。' };
  }
  if (state.pendingMapEncounterId && state.pendingMapEncounterId !== markerId) {
    return { ok: false, message: '还有一桩地图遭遇未收尾，先回到那一桩。' };
  }
  if (state.pendingMapEncounterId !== markerId) {
    return { ok: false, message: '家主尚未踏上这条路，无需折返。' };
  }
  const event = mapStoryEventForMarker(marker);
  state.pendingMapEncounterId = null;
  state.eventHistory.unshift(`第${state.year}年，家主在「${event?.title ?? '一桩遭遇'}」前折返，未作处置。`);
  return { ok: true, message: '已折返，遭遇仍留在地图上；可改派族人，或直接推进年份。' };
}

function outcomeText(outcome: MapDispatchOutcome, member: FamilyMember): string {
  return `${member.name}${outcome.text}`;
}

export function dispatchMapEncounter(state: FamilyState, markerId: string, memberId: number): MapActionResult {
  const marker = markerFor(state, markerId);
  const event = marker ? mapStoryEventForMarker(marker) : undefined;
  const member = getMember(state, memberId);
  if (!marker || !event) return { ok: false, message: '这处遭遇已经不在地图上。' };
  // 与 adultDispatchCandidates() 共用同一套判定，避免「界面不给选、底层却能派」。
  if (!member) return { ok: false, message: '找不到这位族人。' };
  const ineligible = dispatchIneligibleReason(state, member);
  if (ineligible) return { ok: false, message: ineligible };
  if (state.pendingMapEncounterId) return { ok: false, message: '家主已经亲自踏上另一条路，先处理那桩遭遇。' };
  if (state.mapDispatchYear === state.year) return { ok: false, message: '本年已有族人奉命外出办事。' };
  const dispatch = event.dispatch;
  const score = dispatch ? member[dispatch.stat] : member.insight;
  const outcome = dispatch && score >= dispatch.threshold
    ? dispatch.good
    : dispatch?.fallback ?? { text: '族人平安回来，带回 8 银。', silver: 8 };
  applyResourceDelta(state, {
    silver: outcome.silver,
    jade: outcome.jade,
    influence: outcome.influence,
  });
  state.medicine = Math.max(0, state.medicine + (outcome.medicine ?? 0));
  addTreasure(state, outcome.treasure);
  if (outcome.memberStat) applyStats(member, { [outcome.memberStat.key]: outcome.memberStat.amount });
  state.mapDispatchMemberId = member.id;
  state.mapDispatchYear = state.year;
  state.mapEncounters = state.mapEncounters.filter((item) => item.id !== markerId);
  state.mapEncounterHistory = [event.id, ...(state.mapEncounterHistory ?? [])].slice(0, 48);
  state.eventHistory.unshift(`第${state.year}年，${member.name}奉命前往${MAP_REGION_LABELS[marker.region]}，处理「${event.title}」。`);
  return { ok: true, message: outcomeText(outcome, member), rare: event.tone === 'rare' };
}

/** 年度推进成功后调用：清除旧标记，并把行动力结转到下一年，至少免费恢复两次，最多三次。 */
export function prepareNextMapYear(state: FamilyState): void {
  const carried = state.travelActionYear === state.year - 1 ? state.travelActions : 0;
  state.travelActions = Math.min(3, Math.max(0, carried) + 2);
  state.travelActionYear = state.year;
  state.mapEncounters = [];
  state.pendingMapEncounterId = null;
  state.mapDispatchMemberId = null;
  state.mapDispatchYear = null;
}

export function adultDispatchCandidates(state: FamilyState): FamilyMember[] {
  return livingMembers(state)
    .filter((member) => !dispatchIneligibleReason(state, member))
    .sort((a, b) => (b.insight + b.vitality + b.martial) - (a.insight + a.vitality + a.martial));
}

/**
 * 派遣资格的唯一判定入口。
 * 返回 null 表示可以派遣，否则返回给玩家看的原因。
 * 家主必须留在家里主持局面，因此单独给一条更明确的提示。
 */
export function dispatchIneligibleReason(state: FamilyState, member: FamilyMember): string | null {
  if (!member.alive) return '这位族人已经过世。';
  if (member.departed) return '这位族人已经分家出去，不在本家名册。';
  if (member.inPalace) return '入宫的族人不能外出办事。';
  if (member.id === state.currentHeadId) return '家主须留在家中主持局面，不能亲自外派。';
  if (member.age < state.adultAge) return `须年满 ${state.adultAge} 岁才能外派。`;
  return null;
}
