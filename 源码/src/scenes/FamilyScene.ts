import Phaser from 'phaser';
import { assetUrl, cloneValue } from '../compat';
import { showNativeRewardAd } from '../services/rewardAd';
import type { RewardPlacement } from '../services/rewardAd';
import type { DevMockAdHost } from '../services/devMockRewardAd';
import {
  DECORATIVE_ANIMATION_ENABLED,
  DESIGN_WIDTH,
  DEVICE_DPR,
  LAYOUT_SCALE,
  resolveDesignHeight,
  TEXT_RESOLUTION,
} from '../device';
import {
  FAMILY_EVENTS,
  INDUSTRY_DEFS,
  INVESTMENT_OPTIONS,
  investmentQuote,
  createExternalSuitor,
  abdicateHead,
  advanceYear,
  applyEventChoice,
  eventChoiceResourceGain,
  applyOfflineIncome,
  assignDivision,
  applyDivisionPlan,
  availableMarriageMembers,

  currentHead,
  designateHeir,
  divisionAnnualGain,
  divisionSlotLimit,
  planDivisionAssignments,

  formatDivisionGain,
  getMember,
  initialState,
  investIndustry,
  buyInvestment,
  investmentOptionById,
  livingMembers,
  STYLE_KEYS,
  STYLE_LEVEL_STEP,
  STYLE_POINT_CAP,
  stylePointsOf,
  styleLevelOf,
  styleEffectSummary,
  marryMembers,
  marriageEligibility,
  normalizeLoadedState,
  prepareForExam,
  performFestival,
  randomGivenName,
  SURNAME_POOL,
  uniqueFamilyName,
  runExam,
  examPressureOf,
  examEvaluationOf,

  runExpedition,
  runPalaceSelection,
  runSwordTrial,
  selectHeir,
  successionCandidates,
  useTreasure,
  canAffordChoice,
  FAMILY_GOALS,
  blessReadyCandidates,
  rerollAnomaly,
  createGoldenSuitor,
  qualityColor,

  anomalyBadgeIndex,
  ANOMALY_DEFS,
  SYSTEM_UNLOCK_DEFS,
  isSystemUnlocked,
  checkSystemUnlocks,
  MAX_EVENT_HISTORY,
  pendingEventList,
  resolveEventTargetId,
  selectEventForProcessing,
  annualExpense,
  houseRuleInfo,
  houseOriginInfo,
  courtIndustryIncomeMultiplier,
  courtFactionAttitudeOf,
  financeSummary,
  sellIndustry,
  sellRefund,
  recoverIndustry,
  industryRecoveryCost,
  trimEventHistory,
  applyRelief,
  reliefAvailable,
  dailySubsidyAmount,
  dailySubsidyRemaining,
  claimDailySubsidy,
  DAILY_SUBSIDY_LIMIT,
  EVENT_AD_RELIEF_SILVER,
  INVESTMENT_AD_CREDIT,
  investmentAdCreditAvailable,
  claimInvestmentAdCredit,
  eventAdReliefFor,
  eventAdReliefAvailable,
  claimEventAdRelief,
  globalActionPowerOf,
  claimGlobalActionByAd,
  claimTravelActionByAd,
  travelActionAdRemaining,
  GLOBAL_ACTION_REWARD,
  GLOBAL_ACTION_CAP,
  UPDATE_GIFT_ACTION_POWER,
  grantUpdateGiftActionPower,
  giveName,
  abandonChild,
  gloryMembers,
  gloryTagsOf,
  ABANDON_MAX_AGE,
  RED_ROMANCE_PORTRAIT_SLOTS,
  isRedRomancePortraitSlot,
  FAMILY_POLICIES,
  declineStageOf,
  ENDING_DEFS,

  DECLINE_STAGE_HINT,

  type EndingId,
  type SystemId,
  type Ceremony,
  type Division,
  type DivisionPlan,
  type DedicatedSceneId,
  type ExamType,

  type EventChoice,
  type FamilyEvent,
  type FamilyMember,
  type FamilyState,
  type MemberGender,
  type FestivalKey,
  type IndustryKey,
  type InvestmentHolding,
  type MapEncounterMarker,
  COURT_DEPARTMENT_IDS,
  COURT_FACTION_IDS,
  ACHIEVEMENT_IDS,
  CAREER_STAGE_ORDER,
  type AchievementId,
  type CourtFactionId,
  type CourtDepartmentId,
  type CourtEdict,
  type CourtPostId,
} from '../data';
import {
  MAP_REGION_LABELS,
  abandonMapEncounter,
  adultDispatchCandidates,
  dispatchMapEncounter,
  ensureMapEncounters,
  mapChoiceRequirement,
  mapStoryEventForMarker,
  prepareNextMapYear,
  pruneInvalidMapEncounters,
  resolveMapEncounterChoice,
  startMapJourney,
  type MapActionResult,
  type MapStoryEvent,
} from '../mapExpansion';
import { layoutMapChoices } from '../mapChoiceLayout';
import {
  assignCourtDepartment,
  assignCourtPost,
  activeCourtOfficials,
  canAccessCourt,
  courtCrisisSummary,
  courtEvent,
  courtForceMap,
  courtOfficeOptions,
  courtNodeStatus,
  courtOfficial,
  courtPlotSummary,
  courtPromotionStatus,
  courtSummary,
  prepareCourtYear,
  promoteCourtOfficial,
  resolveCourtPlotAction,
  resolveHighOfficeAction,
  resolveCourtAction,
  resolveCourtChoice,
  courtActionCost,
  verifyCourtClue,
  type CourtActionId,
  type CourtPlotActionId,
  type HighOfficeActionId,
  type CourtNodeId,
} from '../courtExpansionV2';
import {
  COURT_ENDING_NAMES,
  STORYLINES,
  achievementPassiveSummary,
  achievementTotal,
  agendaById,
  agendaScore,
  assemblyAgendas,
  assemblyResultLines,
  changeStoryline,
  checkDailyReportItem,
  collectProtege,
  courtEndingLines,
  courtLead,
  dutyBranchById,
  dutyById,
  dutiesForNode,
  dutyCountThisYear,
  dutyStatus,
  edictForDuty,
  edictChoices,
  ensureAssembly,
  evidenceCandidates,
  impeachmentScore,
  jingchaScore,
  lobbyAssembly,
  markEdictPrompted,
  memorialCooldown,
  meritCount,
  optionAvailable,
  pendingEdict,
  protegeAction,
  resolveAssembly,
  resolveCoup,
  resolveDuty,
  resolveDutyBranch,
  resolveEdict,
  resolveFactionAction,
  resolveGift,
  resolveImpeachment,
  resolveJingcha,
  resolveMemorial,
  resolveUsurp,
  rollDutyBranch,
  referenceDaily,
  stageIndex,
  startStoryline,
  storylineInfo,
  synthesizeEvidence,
  unpromptedEdict,
  usurpStatus,
  type CourtDutyBranch,

} from '../courtSystems';
import {
  FACTION_LEADERS,
  allyPromotionBonus,
  coupPlanBonus,
  debateState,
  holdSecretMeeting,
  iaaStatus,
  outpostProtege,
  planEvents,
  planPendingCount,
  planSummary,
  resolvePlanEvent,
  reverseDailySource,
  secretMeetingState,
  startDebate,
  usurpStageLabel,
  type DailyReverseMode,
  type DebateSide,
  type SecretMeetingMode,
} from '../courtPlanV2';
import {
  buyCricket,
  canAccessCricket,
  cricketMarket,
  cricketSellValue,
  cricketSummary,
  prepareCricketYear,
  runCricketMatch,
  sellCricket,
  CRICKET_MATCH_ENTRY,
} from '../entertainmentExpansion';
import {
  canAccessHousehold,
  claimAllowanceRelief,
  householdEvent,
  householdNodeStatus,
  householdPressureLabel,
  householdSummary,
  prepareHouseholdYear,
  resolveAllowanceChoice,
  resolveBranchRecall,
  resolveExamTutorChoice,
  resolveHouseholdChoice,
  resolveSplitChoice,
  resolveStorylineAdvance,
  resolveTutorChoice,
  branchKeptSilver,
  splitPlans,
  splitTriggered,
  storylineCandidates,
  syncHouseholdProfiles,
  upbringingChildren,
  upbringingYearGain,
  type HouseholdNodeId,
} from '../householdExpansion';
import {
  ECONOMY_STYLES,
  ECONOMY_STYLE_UNLOCK_YEAR,
  POLICY_OPTIONS,
  branchCapOf,
  branchCountOf,
  currentBuildOf,

  economyStyleOf,
  extraOf,
  industryIncomeBreakdown,
  industryUpkeepOf,
  horseValue,
  HORSE_PRICE,
  investmentHoldingCap,
  investmentTransferValue,
  marketFactor,
  marketHooksOf,
  MARKET_LABEL,
  marketLine,
  marketPrices,
  policyOf,
  reliefCap,
  tourIncomeOf,
} from '../industrySpecial';
import {
  buildOptionsOf,
  buyHorse,
  claimPendingPayout,
  claimTeaCask,
  convertPendingToAnnuity,

  hirePawnManager,
  loanOffers,
  openIndustryBranch,
  PAWN_MANAGER_COST,
  repayLoan,
  sellHorseAt,
  setEconomyStyle,
  setIndustryBuild,
  setIndustryPolicy,
  signTroupeActor,
  startTroupeTour,
  takeLoan,
  toggleHorseDispose,
  troupeTourAvailability,
  transferInvestment,
  type IndustryActionResult,
  type TroupeTourOption,
} from '../industryExpansion';
import {
  INDUSTRY_AD_LABEL,
  claimIndustryAd,
  consumeReviveVoucher,
  industryAdAvailable,
  marketInsightActive,
  reviveVoucherReady,
  type IndustryAdId,
} from '../industryAd';
import {
  ensureSceneState,
  getSceneMapDefinition,
  sceneMapAccess,
  sceneMapState,
  sceneMapSummary,
  visitScene,
  type SceneMapActionId,
} from '../sceneMapExpansion';
import {
  FERRY_LANTERN_ACTS,
  FIRST_GENEALOGY_OPTIONS,
  PLAYER_VOW_OPTIONS,
  RETURN_HOOK_OPTIONS,
  choosePlayerVow,
  ensureRelationshipBootstrap,
  expireStaleReturnHook,
  ferryLanternView,
  getSceneNpcProfile,
  resolveFerryLanternChoice,
  resolveFirstGenealogyChoice,
  resolveReturnHookChoice,
  returnHookKindOf,
  returnHookOptions,
  returnHookChoiceCost,
  returnHookReady,
  settleRelationshipYear,
  settleNpcThresholds,
  storyArcView,
  type FirstGenealogyChoiceId,
  type FirstVowId,
  type FerryLanternOption,
  type ReturnHookChoiceId,
  type ReturnHookOption,
} from '../relationshipExpansion';
import {
  CURRENT_SAVE_FORMAT_VERSION,
  decodeFamilyState,
  encodeFamilyState,
  type DecodedFamilySave,
} from '../saveFormat';
import { readDurableSave, writeDurableSave } from '../saveStore';

const C = {
  ink: 0xfff8e7,
  muted: 0xd2ddd4,
  jade: 0xb9d5a8,
  clay: 0xc97b5a,
  amber: 0xe1b86f,
  violet: 0xc8a8e8,
  highlight: 0xf5e6a0,
  panel: 0x1a2e26,
  panelRaised: 0x243a32,
  line: 0x3a5a4c,
  bg: 0x0d1a16,
};

type CourtIconGroup = 'faction' | 'office' | 'status' | 'achievement' | 'document';

/** 报告页内的徽章引用：group 决定目录，index 从 0 开始。 */
interface CourtIconSpec {
  group: CourtIconGroup;
  index: number;
}

const COURT_ICON_COUNTS: Record<CourtIconGroup, number> = {
  faction: 6,
  office: 10,
  status: 8,
  achievement: 4,
  document: 3,
};

const courtIconKey = (group: CourtIconGroup, index: number): string => (
  `court-${group}-${String(index + 1).padStart(2, '0')}`
);

const courtIconKeys = (group: CourtIconGroup): string[] => (
  Array.from({ length: COURT_ICON_COUNTS[group] }, (_, index) => courtIconKey(group, index))
);

/** 仕途主线可选分支，与 courtSystems 的 StorylineInfo.id 一一对应。 */
type CourtStorylineChoice = '新政' | '边患' | '储位';

const SAVE_KEY = 'zu-zong-family-state-v2';
const SAVE_BACKUP_KEY = `${SAVE_KEY}-backup`;
const SAVE_RECOVERY_KEY = `${SAVE_KEY}-unreadable`;
const UPDATE_NOTICE_ID = '2026-10-30-industry-household-court-update';
const UPDATE_GIFT_ID = '2026-10-30-update-gift-8-action-power';
const UPDATE_NOTICE_SEEN_KEY = `zu-zong-update-notice-seen-${UPDATE_NOTICE_ID}`;
const UPDATE_GIFT_CLAIM_KEY = `zu-zong-update-gift-claimed-${UPDATE_GIFT_ID}`;
const FIRST_YEAR_TUTORIAL_EVENT_ID = 'tutorial-first-year';
/**
 * 正式存档模式：本机主存档、IndexedDB 备用镜像与 Lamps 云端进度同时保存。
 * 云端不可用时仍保留本机进度；进入 Lamps 平台后会继续同步云端。
 */
const CLOUD_ONLY_PROGRESS = false;

function newestMemories(
  memories: NonNullable<FamilyState['memoryLog']>,
  limit: number,
): NonNullable<FamilyState['memoryLog']> {
  return memories
    .map((memory, index) => ({ memory, index }))
    .sort((a, b) => (
      b.memory.year - a.memory.year
      || b.index - a.index
    ))
    .slice(0, limit)
    .map((item) => item.memory);
}

type LampsProgressResponse = {
  ok?: boolean;
  message?: string;
  data?: {
    record?: {
      gamePayload?: unknown;
      updatedAt?: string;
    };
  } | null;
};

type LampsProgressApi = {
  saveGameProgress?: (progress: Record<string, unknown>) => Promise<LampsProgressResponse>;
  getGameProgress?: () => Promise<LampsProgressResponse>;
  bridge?: () => {
    callHost?: (...args: unknown[]) => Promise<unknown>;
    isAvailable?: () => boolean;
  } | undefined;
};

type LampsLeaderboardEntry = {
  rank?: number;
  nickname?: string;
  score?: number;
  isCurrentUser?: boolean;
};

type LampsLeaderboardResponse = {
  ok?: boolean;
  message?: string;
  data?: {
    score?: number;
    action?: string;
    list?: LampsLeaderboardEntry[];
    record?: LampsLeaderboardEntry | null;
  } | null;
};

type LampsLeaderboardApi = {
  submitLeaderboardScore?: (score: number) => Promise<LampsLeaderboardResponse>;
  getLeaderboard?: () => Promise<LampsLeaderboardResponse>;
  getMyLeaderboardRecord?: () => Promise<LampsLeaderboardResponse>;
};

const CLOUD_SAVE_BUNDLE_VERSION = 1;

type CloudSaveSlot = {
  slot: number;
  raw: string;
  savedAt: number;
  year: number;
  headName: string;
};

type CloudSaveBundle = {
  version: number;
  activeRaw: string;
  activeSavedAt: number;
  slots: CloudSaveSlot[];
};

type SaveSnapshot = {
  raw: string;
  savedAt: number;
  cloudBundle?: CloudSaveBundle;
};

export class FamilyScene extends Phaser.Scene {
  /**
   * 设计画布：宽度固定 430（所有界面坐标都按这个宽度写），高度按上架平台容器的
   * 真实比例自动算（见 device.ts）。画布与容器同比例时 FIT 缩放正好铺满，不会再
   * 出现两侧或上下留黑；平台画布偏窄时高度自动收一点。
   */
  static readonly DESIGN_W = DESIGN_WIDTH;
  static readonly DESIGN_H = resolveDesignHeight(DESIGN_WIDTH);
  /** 底部操作条与状态行贴着画布底边排版：画布变矮时整块跟着上移，不会被裁掉。 */
  static readonly ACTION_BAR_Y = FamilyScene.DESIGN_H - 115;
  static readonly ACTION_STATUS_Y = FamilyScene.DESIGN_H - 170;
  /** 广告 loading 至少亮 1 秒，期间忽略重复点击；只有原生彻底不回包才判超时。 */
  static readonly AD_LOADING_MS = 1000;
  /**
   * 兜底超时。平台返回的 promise 要等整段激励视频播完才 resolve，
   * 所以阈值必须包住「加载 + 完整观看」（常见 15~30 秒），不能按加载时间估，
   * 否则玩家看完广告也会被判定失败、奖励发不出去。
   * 平台侧的激励流程本身给到 180 秒；这里也放到 180 秒，
   * 否则长广告 / 弱网加载会在播放中途被游戏层判超时，玩家看完却拿不到奖励。
   */
  static readonly AD_TIMEOUT_MS = 180000;

  /** 主界面底图略微放大，优先裁掉素材底部多余的台阶区域。 */
  static readonly MENU_ART_ZOOM = 1.08;
  /** 教学蒙层容器的 name，销毁时按它扫描根容器，避免旧蒙层残留。 */
  static readonly TUTORIAL_OVERLAY_NAME = 'family-tutorial-overlay';
  /** 溢出高度的顶部保留比例，较少裁掉标题，更多裁掉底部空景。 */
  static readonly MENU_ART_TOP_CROP = 0.12;
  /** 素材里「继续家业 / 家族谱」这一排按钮的纵向中心（原图归一化坐标）。 */
  static readonly MENU_HOTSPOT_ROW_Y = 0.841;
  /** 该排按钮的下边缘（0.841 + 高 0.065 的一半），用于反推底图最大高度。 */
  static readonly MENU_HOTSPOT_BOTTOM_RATIO = 0.8735;
  /** 压缩后的主界面素材尺寸，保持与原图相同的宽高比。 */
  static readonly MENU_ART_SOURCE_WIDTH = 768;
  static readonly MENU_ART_SOURCE_HEIGHT = 1662;
  /**
   * 画面水平对焦点（底图归一化坐标）。新构图的标题、香炉、按钮都水平居中，
   * 对准 0.5 缩放，左右留白对称。
   */
  static readonly MENU_ART_FOCUS_X = 0.5;
  /** 大地图素材的真实像素尺寸，坐标、缩放和裁切都以此为基准。 */
  private static readonly MAP_SOURCE_WIDTH = 768;
  private static readonly MAP_SOURCE_HEIGHT = 1366;
  /** 只保留最近几张独立地图底图，避免长时间游玩后解码纹理无限增长。 */
  private static readonly DEDICATED_MAP_CACHE_LIMIT = 3;
  /** 与正室候选人物卡片一致的立绘框尺寸。 */
  private static readonly PORTRAIT_FRAME_WIDTH = 98;
  private static readonly PORTRAIT_FRAME_HEIGHT = 143;
  /** 已挂载的地图剧情立绘：只允许红颜/妾室候选剧情按需加载。 */
  private static readonly MOUNTED_MAP_PORTRAITS = new Set<string>(RED_ROMANCE_PORTRAIT_SLOTS);
  private static readonly INDUSTRY_ASSETS = [
    'bg-industry',
    'industry-farm',
    'industry-shop',
    'industry-granary',
    'industry-school',
    'industry-martial',
    'industry-clinic',
    'industry-tavern',
    'industry-teahill',
    'industry-kiln',
    'industry-quarry',
    'industry-bookshop',
    'industry-ferry',
    'industry-pawnshop',
    'industry-troupe',
    'industry-stable',
  ];
  private static readonly CORE_ASSET_KEYS = new Set([
    'resource-coin',
    'resource-jade',
    'resource-seal',
    'main-menu',
    'ui-modal-title',
  ]);
  // 最近纪事每行都要走一次 CJK 折行测量，80 行render一次要 100ms+（手机上接近 1s）。
  // 这里只铺满一屏多一点；完整史册走「记忆簿」弹窗，不再把长列表塞进每次切页。
  private static readonly MAX_VISIBLE_HISTORY = 16;

  private state!: FamilyState;
  private content!: Phaser.GameObjects.Container;
  private storageFailed = false;
  private storageWarningShown = false;
  private storageWarningScheduled = false;
  private pendingSaveNotice?: string;
  private progressStarted = false;
  private memorySaveRaw?: string;
  private memoryBackupRaw?: string;
  private durableRecoveryPromise?: Promise<void>;
  private durableRecoveryReady = true;
  private durableStorageAvailable = false;
  private rootContainer!: Phaser.GameObjects.Container;
  private dpr = 1;
  private suspendedInputObjects: any[] = [];
  private frameContainer?: Phaser.GameObjects.Container;
  private tabHighlight?: Phaser.GameObjects.Graphics;
  private activeTabLine?: Phaser.GameObjects.Rectangle;
  private backgroundImage?: Phaser.GameObjects.Image;
  private resourceValues: Phaser.GameObjects.Text[] = [];
  private tabButtons: Phaser.GameObjects.Text[] = [];
  private toast?: Phaser.GameObjects.Text;
  private surnameInput?: Phaser.GameObjects.DOMElement;
  private genealogyGraph?: Phaser.GameObjects.Container;
  private genealogyMaskShape?: Phaser.GameObjects.Graphics;
  private genealogyHitArea?: Phaser.GameObjects.Rectangle;
  private genealogyScale = 1;
  private genealogyFitScale = 1;
  private genealogyGraphTop = 190;
  private genealogyScaleText?: Phaser.GameObjects.Text;
  private genealogyScaleSummary = '';
  private genealogyDragging = false;
  private genealogyDragStartX = 0;
  private genealogyDragStartY = 0;
  private genealogyGraphStartX = 0;
  private genealogyGraphStartY = 0;
  /** 族谱节点层按视野重建（虚拟化）；缩放/拖动结束后由防抖定时器触发 */
  private rebuildGenealogyNodes?: () => void;
  private genealogyRebuildTimer?: Phaser.Time.TimerEvent;
  /** 族谱双指缩放：同时按下的指针与起始距离 / 缩放 / 中点 */
  private genealogyPointers = new Map<number, { x: number; y: number }>();
  private genealogyPinchDist = 0;
  private genealogyPinchScale = 1;
  private genealogyPinchMid = { x: 0, y: 0 };
  private genealogyWheelHandler?: (
    pointer: Phaser.Input.Pointer,
    currentlyOver: Phaser.GameObjects.GameObject[],
    deltaX: number,
    deltaY: number,
    deltaZ: number,
  ) => void;
  private historyContent?: Phaser.GameObjects.Container;
  private historyHitArea?: Phaser.GameObjects.Rectangle;
  private historyMaskShape?: Phaser.GameObjects.Graphics;
  private historyScrollThumb?: Phaser.GameObjects.Rectangle;
  private historyScroll = 0;
  private historyMaxScroll = 0;
  private historyViewportTop = 568;
  private historyViewportHeight = 168;
  // 家族领地大地图
  private mapContainer?: Phaser.GameObjects.Container;
  private mapWorld?: Phaser.GameObjects.Container;
  private mapHotspotLayer?: Phaser.GameObjects.Container;
  private mapEncounterLayer?: Phaser.GameObjects.Container;
  private mapMaskShape?: Phaser.GameObjects.Graphics;
  private mapScale = 0.5;
  private mapMinScale = Math.max(
    FamilyScene.DESIGN_W / FamilyScene.MAP_SOURCE_WIDTH,
    FamilyScene.DESIGN_H / FamilyScene.MAP_SOURCE_HEIGHT,
  );
  private readonly mapMaxScale = 0.72;
  /** 大地图按弹层头部与行动力栏动态留出安全区，避免地点热区被控件盖住。 */
  private mapView = { top: 0, height: FamilyScene.DESIGN_H };
  private mapPointers = new Map<number, { x: number; y: number }>();
  private mapPinchStartDist = 0;
  private mapPinchStartScale = this.mapMinScale;
  private mapDownPos = { x: 0, y: 0 };
  /** 本次按下后是否已拖开地图；用于区分「拖动地图」与「点击地点」。 */
  private mapDragging = false;
  /** 按下地点后暂存的动作：抬手时若没拖动才真正进入，避免拖地图误触地点。 */
  private pendingMapClick?: () => void;
  private pendingUnlockStories: SystemId[] = [];
  /** 年终报告关闭后要展示的失败结局。 */
  private pendingEndingId?: EndingId;
  private historyDragStartY = 0;
  private historyDragStartScroll = 0;
  private historyDragging = false;
  private industryContent?: Phaser.GameObjects.Container;
  private industryHitArea?: Phaser.GameObjects.Rectangle;
  private industryMaskShape?: Phaser.GameObjects.Graphics;
  private industryScrollThumb?: Phaser.GameObjects.Rectangle;
  private industryScroll = 0;
  private industryMaxScroll = 0;
  /** 产业册滚轮：桌面/调试环境用滚轮，触摸端仍靠拖拽。 */
  private industryWheelHandler?: (pointer: Phaser.Input.Pointer, over: unknown, deltaX: number, deltaY: number) => void;
  /** 产业册列表视口高度：随设计高度与条目数变化，滚动条要用同一个值。 */
  private industryViewportHeight = 398;
  /** 产业册分页：祖产 7 项 / 杂业 8 项，各自一屏，避免 15 项长列表反复拖。 */
  private industryPage: 'legacy' | 'misc' = 'legacy';
  private industryDragStartY = 0;
  private industryDragStartScroll = 0;
  private industryDragging = false;
  private familyContent?: Phaser.GameObjects.Container;
  private familyHitArea?: Phaser.GameObjects.Rectangle;
  private familyMaskShape?: Phaser.GameObjects.Graphics;
  private familyScrollThumb?: Phaser.GameObjects.Rectangle;
  private familyScroll = 0;
  private familyMaxScroll = 0;
  private familyPointerId: number | null = null;
  private familyPointerStartX = 0;
  private familyPointerStartY = 0;
  private familyPointerStartScroll = 0;
  private familyPointerMoved = false;
  private familyPointerDownHandler?: (pointer: Phaser.Input.Pointer) => void;
  private familyPointerMoveHandler?: (pointer: Phaser.Input.Pointer) => void;
  private familyPointerUpHandler?: (pointer: Phaser.Input.Pointer) => void;
  private familyViewportTop = 0;
  private familyViewportHeight = 0;
  private familyWheelHandler?: (
    pointer: Phaser.Input.Pointer,
    currentlyOver: Phaser.GameObjects.GameObject[],
    deltaX: number,
    deltaY: number,
    deltaZ: number,
  ) => void;
  /**
   * 族谱列表虚拟化：只保留视口附近的行。
   * 后期大家族动辄几十上百人，每人一行 12 个对象（其中 8 个是 Text，
   * 每个 Text 都是一张独立的画布纹理），全量渲染会让手机进「族人」页时
   * 一次性申请上千张纹理，表现就是越玩越卡。
   */
  private familyRows = new Map<number, Phaser.GameObjects.Container>();
  private familyMembers: FamilyMember[] = [];
  /** 行高与上下缓冲行数，配合视口算出需要常驻的行区间。 */
  private static readonly FAMILY_ROW_HEIGHT = 94;
  private static readonly FAMILY_ROW_BUFFER = 2;
  private introOverlay?: Phaser.GameObjects.Container;
  /** 开场面板的内容层：跟着画布高度居中，返回/设置按钮留在 overlay 上不跟着动。 */
  private introPanelLayer?: Phaser.GameObjects.Container;
  /** 正室确认后的经营引导：只覆盖提示面板与高亮框，不锁住底层经营界面。 */
  private tutorialOverlay?: Phaser.GameObjects.Container;
  private mainMenuOverlay?: Phaser.GameObjects.Container;
  /** 主菜单之上弹窗时先把菜单藏起来，避免深层透出菜单文字。 */
  private menuHiddenForModal = false;
  /** 本次启动周期内的公告展示与更新礼物兜底标记。 */
  private updateNoticeShownThisSession = false;
  private updateGiftClaimedThisSession = false;
  /** 广告 loading 覆盖层与转圈对象：所有激励视频入口共用。 */
  private adLoadingOverlay?: Phaser.GameObjects.Container;
  private adSpinner?: Phaser.GameObjects.Text;
  private adPending = false;
  private modal?: Phaser.GameObjects.Container;
  /** 当前弹窗副标题之后的首个安全内容坐标，避免副标题换行压住正文。 */
  private modalContentTop = 132;
  /** 家族目标面板当前页（目标已超 18 条，一页放不下）。 */
  private goalsPage = 0;
  /** 按功能请求资源；首屏只加载主菜单，不提前下载整套游戏素材。 */
  private assetLoadPromise?: Promise<void>;
  /** 资源请求跨页面时递增；旧页面的异步回调不得重建已离开的页面。 */
  private assetRequestGeneration = 0;
  /**
   * 主界面内容重绘代号。资源回调需要两种失效域：
   * - 页面域（assetRequestGeneration）：切页/开关弹层时递增，丢掉「已经离开的页面」的回调；
   * - 内容域（本字段）：只有主界面重绘时递增。
   * 两者混用会导致「点大地图 → 后台一次 renderContent → 素材回来时回调被判定过期而静默丢弃」，
   * 玩家必须点第二下才有反应。实机巡检（BUG-ASSET-01）复现过这一类首次点击失效。
   */
  private contentRenderGeneration = 0;
  /** 只有等待超过短暂阈值才显示资源提示，避免快速切页闪烁。 */
  private assetLoadToastTimer?: number;
  private assetLoadToast?: Phaser.GameObjects.Text;
  private assetLoadNoticePromise?: Promise<void>;
  private pendingAssetKeys = new Set<string>();
  private managedAssetKeys = new Set<string>();
  private activeBackgroundKey?: string;
  private persistTimer?: number;
  private lastPersistedRaw?: string;
  private cloudSaveTimer?: number;
  private pendingCloudSaveRaw?: string;
  private cloudSaveChain: Promise<void> = Promise.resolve();
  private cloudReadPromise?: Promise<SaveSnapshot | null>;
  private cloudReadError?: string;
  private cloudSaveBundle?: CloudSaveBundle;
  private cloudLoadPending = false;
  /**
   * 页面栈：栈里存的是「上一页本身」的重建入口，不是上一页的父级。
   *
   * 老实现压的是上一页的 modalBackAction（也就是上一页的父级），
   * 于是「大地图 → 皇城 → 案卷 → ‹」会从栈里取出 openRealmMap 直接跳两级。
   * 现在每页在构建时用 notePage() 登记自己的重建函数，返回时先走页面栈，
   * 一级一级退；页面自己声明的父级只作为兜底。
   */
  private modalBackStack: Array<() => void> = [];
  /** 当前页的自述标识，用于抑制「原地刷新」被当成新页面压栈。 */
  private currentPageKey = '';
  /** 页面标识 → 该页重建入口。openModal 用一个、notePage 登记一个，成对消费。 */
  private pageRebuilds = new Map<string, () => void>();
  /** notePage 登记后、openModal 消费之前暂存的页面标识。 */
  private pendingPageKey = '';
  /** openModal 内部正在同步构建页面：此期间不把「上一页」压栈（避免同页刷新重复压栈）。 */
  private pageStackArmed = true;
  private backActionInternal?: () => void;
  /** 标题栏「‹ 返回」的两个显示对象：显隐由 syncBackButton 统一控制。 */
  private modalBackHit?: Phaser.GameObjects.Rectangle;
  private modalBackLabel?: Phaser.GameObjects.Text;
  /**
   * 当前页的「上一层」入口。
   *
   * 这里刻意做成访问器：全场景有 70 多处 `this.modalBackAction = ...`，
   * 且很多页面是在 openModal() 之后才赋值。若只靠 openModal 渲染时判断，
   * 后赋值的页面就永远没有返回键（实测书院/皇城/大宅等二级页会丢）。
   * 走 setter 后任何一次赋值都会立刻同步按钮显隐。
   */
  private get modalBackAction(): (() => void) | undefined {
    return this.backActionInternal;
  }
  private set modalBackAction(action: (() => void) | undefined) {
    this.backActionInternal = action;
    this.syncBackButton();
  }
  /** 家事页签红点：buildFrame 只画一次，需要能随后宅待办变化刷新显隐。 */
  private eventTabDot?: Phaser.GameObjects.Container;
  /** 主界面数据改过、但还没重绘：关闭弹窗时补一次 renderContent，避免红点/待办卡不刷新。 */
  private mainContentDirty = false;
  private marriageTargetId: number | null = null;
  private marriageCandidates: FamilyMember[] = [];
  private reportContent?: Phaser.GameObjects.Container;
  private reportMaskShape?: Phaser.GameObjects.Graphics;
  private reportHitArea?: Phaser.GameObjects.Rectangle;
  private reportScrollThumb?: Phaser.GameObjects.Rectangle;
  /** 「推进一年」正在结算：岁末报告未关闭前，重复点击一律丢弃。 */
  private advancingYear = false;
  private reportScroll = 0;
  private reportMaxScroll = 0;
  private reportDragging = false;
  private reportDragStartY = 0;
  private reportDragStartScroll = 0;
  private leaderboardRequestId = 0;
  private cgGalleryOverlay?: Phaser.GameObjects.Container;
  private cgViewerOverlay?: Phaser.GameObjects.Container;
  private cgTab: 'court' | 'household' = 'court';
  private cgHouseholdPage = 0;
  private cgCourtPage = 0;
  private dedicatedMapLoadToken = 0;
  /** 独立地图的首进装订流程只展示一次；底图缓存另有上限，控制 WebView 内存。 */
  private loadedDedicatedMaps = new Set<DedicatedSceneId>();
  private dedicatedMapCacheOrder: DedicatedSceneId[] = [];
  private lastPromptedReturnHookId?: string;

  private spouseCandidates: FamilyMember[] = [];
  private spouseRerolled = false;
  // 激励广告承诺的「全属性金色」候选：换批时落在第一位，并在卡面标出「金相」
  private goldenCandidateId: number | null = null;

  constructor() { super('family'); }

  preload(): void {
    this.load.maxParallelDownloads = 4;
    // 单文件失败不拖死整体：记录后由 Phaser 继续，缺失资源在使用处走兜底
    this.load.on('loaderror', (file: unknown) => {
      const key = (file as { key?: string })?.key;
      console.warn('[loader] asset failed:', key);
    });
    // 首屏只保留主菜单、资源栏图标和设置弹窗标题。背景、头像、地图、
    // 音效等全部在进入对应功能后再请求，避免 WebView 首次打开就下载整包。
    this.load.image('resource-coin', assetUrl('assets/icons/resource-coin.webp'));
    this.load.image('resource-jade', assetUrl('assets/icons/resource-jade.webp'));
    this.load.image('resource-seal', assetUrl('assets/icons/resource-seal.webp'));
    this.load.image('main-menu', assetUrl('assets/backgrounds/main-menu.webp'));
    this.load.image('ui-modal-title', assetUrl('assets/ui/bottom-panel.webp'));
  }

  private portraitKey(member: FamilyMember): string {
    // 红颜入府后只认自己的专属资源键，永远早于年龄和随机 portraitVariant 判断。
    // 这条分支不会把专属立绘写回任何普通随机头像池。
    if (member.exclusivePortraitSlot && isRedRomancePortraitSlot(member.exclusivePortraitSlot)) {
      return member.exclusivePortraitSlot;
    }
    // 未成年一律用孩童立绘；portraitVariant（成年外貌多样性）仅对成年人生效，
    // 避免收养 / 新生孩童被赋 variant 后显示成年外表。
    const isChild = member.age < this.state.adultAge;
    if (member.gender === '男') {
      if (isChild) return 'avatar-boy';
      if (member.portraitVariant !== undefined && member.portraitVariant !== null) {
        const v = (member.portraitVariant % 4) + 1;
        return `avatar-spouse-male-${v}`;
      }
      if (member.age >= 50) return 'avatar-elder-male';
      return member.culture >= member.martial ? 'avatar-scholar' : 'avatar-warrior';
    }
    if (isChild) return 'avatar-girl';
    if (member.portraitVariant !== undefined && member.portraitVariant !== null) {
      const v = (member.portraitVariant % 8) + 1;
      return `avatar-spouse-female-${v}`;
    }
    if (member.age >= 50) return 'avatar-elder-female';
    return member.inPalace ? 'avatar-palace' : 'avatar-lady';
  }

  private portraitAssetKey(pKey: string): string {
    if (pKey.startsWith('portrait-')) return pKey;
    if (pKey.startsWith('avatar-spouse-')) return pKey.slice(7);
    // avatar-* 是列表里用的 180×180 小头像；族人详情 / 荣光卡那个 200×290 的框要的是
    // 大立绘（assets/portraits/cutout/portrait-*.webp，415×720）。
    // 6ee9feb 把立绘压成小头像之后，详情页就把一张小脸糊进大框里（实测截图：
    // 「沈砚川」的框里只有一颗头，下半截全空）。这里统一映射到同名立绘；
    // cutout 目录与 8 个基础头像一一对应，缺图时渲染层仍会回落。
    if (pKey.startsWith('avatar-')) return `portrait-${pKey.slice('avatar-'.length)}`;
    return pKey;
  }

  create(): void {
    this.state = this.readSavedState();
    this.cameras.main.setBackgroundColor(C.bg);
    this.setupHiDpiRoot();
    this.buildFrame();
    // 给主菜单保留一个空内容层。这样首屏不创建族人列表、滚动区域和
    // 交互对象，离开主菜单后 renderContent() 再按当前页加载并构建。
    this.content = this.add.container(0, 62);
    this.mountRoot(this.content);
    this.content.setVisible(false);
    this.mountRoot(this.frameContainer!);
    this.renderMainMenu();
    window.dispatchEvent(new Event('family-game-ready'));
    // 仅开发环境暴露场景句柄，供本地自动化验收脚本调用各面板；生产构建时整段被裁掉。
    if (import.meta.env.DEV) {
      (window as unknown as { __familyScene?: FamilyScene }).__familyScene = this;
    }
    this.beginDurableSaveRecovery();
    if (this.storageFailed) this.warnStorageUnavailable();
    if (this.pendingSaveNotice) {
      const notice = this.pendingSaveNotice;
      this.pendingSaveNotice = undefined;
      this.time.delayedCall(250, () => this.showToast(notice));
    }
    // 平台切后台或直接销毁 WebView 时兜底落盘
    window.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') this.flushPersistedState();
    });
    window.addEventListener('pagehide', () => this.flushPersistedState());
    window.addEventListener('beforeunload', () => this.flushPersistedState());
    window.addEventListener('freeze', () => this.flushPersistedState());
  }

  /** Resolve a Phaser cache key to the corresponding relative asset path. */
  private assetPath(key: string): string | undefined {
    const fixed: Record<string, string> = {
      'bg-family': 'assets/backgrounds/family.webp',
      'bg-industry': 'assets/backgrounds/industry.webp',
      'bg-events': 'assets/backgrounds/events.webp',
      'bg-genealogy': 'assets/backgrounds/genealogy.webp',
      'bg-opening': 'assets/backgrounds/opening-story.webp',
      'map-realm': 'assets/backgrounds/map-realm.webp',
      'bg-imperial-city': 'assets/backgrounds/imperial-city.webp',
      'bg-mansion': 'assets/backgrounds/mansion.webp',
      'court-dossier': 'assets/backgrounds/court-dossier.webp',
      'bg-ancestral-hall': 'assets/backgrounds/maps/ancestral-hall.webp',
      'bg-academy': 'assets/backgrounds/maps/academy.webp',
      'bg-estate-hub': 'assets/backgrounds/maps/estate-hub.webp',
      'bg-martial': 'assets/backgrounds/maps/martial.webp',
      'bg-garden-map': 'assets/backgrounds/maps/garden-map.webp',
      'bg-market': 'assets/backgrounds/maps/market.webp',
      'bg-wilderness': 'assets/backgrounds/maps/wilderness.webp',
      'bg-ferry': 'assets/backgrounds/maps/ferry.webp',
      'resource-coin': 'assets/icons/resource-coin.webp',
      'resource-jade': 'assets/icons/resource-jade.webp',
      'resource-seal': 'assets/icons/resource-seal.webp',
      'main-menu': 'assets/backgrounds/main-menu.webp',
      'ui-modal-title': 'assets/ui/bottom-panel.webp',
      'industry-farm': 'assets/icons/industry-farm.webp',
      'industry-shop': 'assets/icons/industry-shop.webp',
      'industry-granary': 'assets/icons/industry-granary.webp',
      'industry-school': 'assets/icons/industry-school.webp',
      'industry-martial': 'assets/icons/industry-martial.webp',
      'industry-clinic': 'assets/icons/industry-clinic.webp',
      'industry-tavern': 'assets/icons/industry-tavern.webp',
      'industry-teahill': 'assets/icons/industry-teahill.webp',
      'industry-kiln': 'assets/icons/industry-kiln.webp',
      'industry-quarry': 'assets/icons/industry-quarry.webp',
      'industry-bookshop': 'assets/icons/industry-bookshop.webp',
      'industry-ferry': 'assets/icons/industry-ferry.webp',
      'industry-pawnshop': 'assets/icons/industry-pawnshop.webp',
      'industry-troupe': 'assets/icons/industry-troupe.webp',
      'industry-stable': 'assets/icons/industry-stable.webp',
      'icon-medicine': 'assets/icons/icon-medicine.webp',
      'icon-treasure': 'assets/icons/icon-treasure.webp',
      'avatar-scholar': 'assets/portraits/avatar-scholar.webp',
      'avatar-warrior': 'assets/portraits/avatar-warrior.webp',
      'avatar-elder-male': 'assets/portraits/avatar-elder-male.webp',
      'avatar-boy': 'assets/portraits/avatar-boy.webp',
      'avatar-lady': 'assets/portraits/avatar-lady.webp',
      'avatar-palace': 'assets/portraits/avatar-palace.webp',
      'avatar-elder-female': 'assets/portraits/avatar-elder-female.webp',
      'avatar-girl': 'assets/portraits/avatar-girl.webp',
    };
    if (fixed[key]) return assetUrl(fixed[key]);
    const courtIcon = key.match(/^court-(faction|office|status|achievement|document)-(\d{2})$/);
    if (courtIcon) {
      const [, group, index] = courtIcon;
      return assetUrl(`assets/icons/court/${group}-${index}.webp`);
    }
    if (/^anomaly-badge-[1-6]$/.test(key)) return assetUrl(`assets/ui/${key}.webp`);
    if (key.startsWith('cg-')) return assetUrl(`assets/cg/${key}.webp`);
    if (/^(?:avatar-)?spouse-(?:male|female)-\d+$/.test(key)) {
      return assetUrl(`assets/portraits/${key}.webp`);
    }
    if (key.startsWith('portrait-')) return assetUrl(`assets/portraits/cutout/${key}.webp`);
    if (key.startsWith('npc-')) return assetUrl(`assets/portraits/npc/${key.slice(4)}.webp`);
    if (key.startsWith('scene-map-')) return assetUrl(`assets/scenes/${key}.webp`);
    if (key.startsWith('sfx-')) {
      // 历史页面曾使用 button 音效键，但素材目录统一只有 click.m4a。
      // 直接复用现有文件，避免把不存在的路径交给 Vite fallback 后再触发解码错误。
      const soundName = key === 'sfx-button' ? 'click' : key.slice(4);
      return `assets/sounds/${soundName}.m4a`;
    }
    if (key === 'bgm') return 'assets/sounds/bgm.m4a';
    return undefined;
  }

  private isAudioAsset(key: string): boolean {
    return key === 'bgm' || key.startsWith('sfx-');
  }

  private hasAsset(key: string): boolean {
    return this.isAudioAsset(key) ? this.cache.audio.exists(key) : this.textures.exists(key);
  }

  private queueAsset(key: string): void {
    if (this.hasAsset(key) || this.pendingAssetKeys.has(key)) return;
    const path = this.assetPath(key);
    if (!path) return;
    if (this.isAudioAsset(key)) this.load.audio(key, path);
    else this.load.image(key, path);
    this.pendingAssetKeys.add(key);
    this.managedAssetKeys.add(key);
  }

  private clearAssetLoadNotice(): void {
    if (this.assetLoadToastTimer !== undefined) {
      window.clearTimeout(this.assetLoadToastTimer);
      this.assetLoadToastTimer = undefined;
    }
    const loadingToast = this.assetLoadToast;
    this.assetLoadToast = undefined;
    this.assetLoadNoticePromise = undefined;
    if (loadingToast && this.toast === loadingToast) {
      this.killTweensInTree(loadingToast);
      loadingToast.destroy();
      this.toast = undefined;
    }
  }

  private scheduleAssetLoadNotice(message: string, loadPromise: Promise<void>): void {
    if (!message || this.assetLoadToastTimer !== undefined || this.assetLoadToast) return;
    const requestGeneration = this.assetRequestGeneration;
    this.assetLoadToastTimer = window.setTimeout(() => {
      this.assetLoadToastTimer = undefined;
      // A page transition may have invalidated this request while the network
      // was still busy. Do not let its notice paint over the new page.
      if (
        this.assetLoadPromise !== loadPromise
        || this.assetRequestGeneration !== requestGeneration
        || this.toast
      ) return;
      this.assetLoadToast = this.showToast(message, true);
    }, 450);
  }

  /**
   * Queue only the requested feature bundle. A single Phaser loader run is
   * shared by concurrent callers so tapping twice cannot create duplicate
   * downloads or competing loader sessions.
   */
  private ensureAssets(
    keys: string[],
    action: () => void,
    message = '正在准备本页资源，请稍候。',
    optional = false,
    deliverIfStale = false,
    scope: 'page' | 'content' = 'page',
  ): void {
    const uniqueKeys = [...new Set(keys)];
    const missingKeys = uniqueKeys.filter((key) => !this.hasAsset(key));
    if (!missingKeys.length) {
      action();
      return;
    }
    const requestGeneration = this.assetRequestGeneration;
    const requestContentGeneration = this.contentRenderGeneration;

    /**
     * 分轮加载：Phaser 的 Loader 在一轮进行中再 add 的文件不会进入本轮，
     * 于是「上一批图标还在下载时点开地图」会拿到一个已经完成的 promise，
     * 回调里发现图仍缺失 → 提示加载失败 → 玩家必须点第二下（BUG-ASSET-02）。
     * 这里改成：每轮只认「真的从盘里读到了图」，缺就再排一轮，最多 4 轮。
     */
    const attemptLoad = (attempt: number): void => {
      if (!deliverIfStale) {
        if (requestGeneration !== this.assetRequestGeneration) return;
        if (scope === 'content' && requestContentGeneration !== this.contentRenderGeneration) return;
      }
      const stillMissing = uniqueKeys.filter((key) => !this.hasAsset(key));
      if (!stillMissing.length) {
        action();
        return;
      }
      if (attempt >= 4) {
        if (optional) action();
        else this.showToast('部分资源加载失败，请稍后重试。');
        return;
      }
      stillMissing.forEach((key) => this.queueAsset(key));
      if (!this.assetLoadPromise) {
        this.assetLoadPromise = new Promise<void>((resolve) => {
          this.load.once('complete', () => {
            this.pendingAssetKeys.clear();
            this.assetLoadPromise = undefined;
            this.clearAssetLoadNotice();
            resolve();
          });
        });
      }
      const loadPromise = this.assetLoadPromise;
      // 正在跑的那一轮结束后必须重新 start：本轮新增的文件还排在队列里。
      if (!this.load.isLoading()) this.load.start();
      if (message && this.assetLoadNoticePromise !== loadPromise) {
        this.assetLoadNoticePromise = loadPromise;
        this.scheduleAssetLoadNotice(message, loadPromise);
      }
      loadPromise.then(() => attemptLoad(attempt + 1));
    };
    attemptLoad(0);
  }

  /**
   * 「资源齐了再办事」的稳健版，专供主菜单入口（继续游戏 / 打开族谱）使用。
   *
   * 直接用 ensureAssets 有一个致命盲点：这批资源加载期间页面自己会重绘一次
   * （早期 renderContent 会递增 assetRequestGeneration），于是 ensureAssets 里那条
   * 「代已过期就别动页面」的守卫会把回调整个丢掉 —— 玩家看到的就是点了没反应，
   * 族谱/存档永远打不开。这里改成「最多重试 3 轮、每轮重新确认真实缺图」，
   * 只有真的齐了才回调；三轮还缺就明确提示，不再静默吞掉。
   *
   * 注：现在内容重绘改用独立的 contentRenderGeneration，不再让页面域代号失效；
   * 这层重试仍然保留，用来扛住真正的网络失败。
   */
  private ensureAssetsThen(
    keys: string[],
    action: () => void,
    attempt = 0,
    message = '正在准备本页资源，请稍候。',
  ): void {
    const uniqueKeys = [...new Set(keys)];
    if (uniqueKeys.every((key) => this.hasAsset(key))) {
      action();
      return;
    }
    if (attempt >= 3) {
      this.showToast('部分资源加载失败，请检查网络后重试。');
      return;
    }
    this.ensureAssets(
      uniqueKeys,
      () => this.ensureAssetsThen(uniqueKeys, action, attempt + 1, message),
      message,
      true,
      true,
    );
  }

  /**
   * 皇城徽章只是页面的装饰层：进入对应页面时预载一次，失败就退回单字占位。
   * 已经尝试过且仍缺图的键不再重复排队，避免「加载失败 → 重绘 → 再加载」的循环。
   */
  private primeCourtIconGroup(group: CourtIconGroup, redraw: () => void): boolean {
    const missing = courtIconKeys(group).filter(
      (key) => !this.hasAsset(key) && !this.managedAssetKeys.has(key),
    );
    if (!missing.length) return false;
    this.ensureAssets(missing, redraw, '', true);
    return true;
  }

  private contentAssetKeys(): string[] {
    const tab = this.state.selectedTab;
    if (tab === 'industry') return [...FamilyScene.INDUSTRY_ASSETS];
    if (tab === 'events') return ['bg-events'];
    // 族人头像不再作为「进页面必须先齐」的阻塞资源：几十号人几十张小图，
    // 慢网下一张卡住整页就打不开。头像改成按可见行懒加载，缺图先画姓名色块占位。
    return ['bg-family'];
  }

  /** 懒加载族人头像时暂存的待取键，由 syncFamilyRows 统一发起一次请求。 */
  private pendingPortraitKeys = new Set<string>();

  /**
   * 把当前可见行缺失的头像一次性排队。用 optional 模式：失败不弹错、不阻塞页面，
   * 且 managedAssetKeys 会记住已尝试过的键，避免「缺图→重绘→再加载」的死循环。
   */
  private requestFamilyPortraits(): void {
    if (!this.pendingPortraitKeys.size) return;
    const missing = [...this.pendingPortraitKeys].filter(
      (key) => !this.hasAsset(key) && !this.managedAssetKeys.has(key),
    );
    this.pendingPortraitKeys.clear();
    if (!missing.length) return;
    this.ensureAssets(missing, () => this.renderContent(), '', true, false, 'content');
  }

  private dedicatedMapAssetKey(sceneId: DedicatedSceneId): string | undefined {
    if (sceneId === 'court') return 'bg-imperial-city';
    if (sceneId === 'mansion') return 'bg-mansion';
    return getSceneMapDefinition(sceneId).assetKey;
  }

  /**
   * 记录地图已经完成过首进流程，并用小型 LRU 保留最近底图。
   * 被淘汰的底图仍保留“已首进”状态，返回时只做静默资源恢复，不再重复装订流程。
   */
  private markDedicatedMapLoaded(sceneId: DedicatedSceneId): void {
    this.loadedDedicatedMaps.add(sceneId);
    this.dedicatedMapCacheOrder = [
      sceneId,
      ...this.dedicatedMapCacheOrder.filter((item) => item !== sceneId),
    ];
    while (this.dedicatedMapCacheOrder.length > FamilyScene.DEDICATED_MAP_CACHE_LIMIT) {
      const evicted = this.dedicatedMapCacheOrder.pop();
      if (!evicted) break;
      const assetKey = this.dedicatedMapAssetKey(evicted);
      if (!assetKey || assetKey === this.activeBackgroundKey || this.pendingAssetKeys.has(assetKey)) continue;
      // 底图若仍挂在当前界面上（例如弹窗背后那张），删纹理会导致下一帧 drawImage 空源。
      if (this.liveTextureKeys().has(assetKey)) continue;
      try {
        if (this.textures.exists(assetKey)) this.textures.remove(assetKey);
      } catch {
        // A partially decoded texture can be retried on the next visit.
      }
      this.managedAssetKeys.delete(assetKey);
    }
  }

  /**
   * 收集当前场景里仍挂着的图片纹理键（含容器内嵌套对象）。
   * 回收纹理时必须跳过这些键：TextureManager 删掉源图后，Phaser 渲染到
   * 该对象时仍会执行 ctx.drawImage(null, ...)，表现为「drawImage of null」崩溃。
   * 快速连开两个面板时，前一个面板的图还在同一帧里等待渲染，就是这种情况。
   */
  private liveTextureKeys(): Set<string> {
    const keys = new Set<string>();
    const walk = (obj: Phaser.GameObjects.GameObject): void => {
      const container = obj as Phaser.GameObjects.Container;
      if (Array.isArray(container.list)) {
        container.list.forEach(walk);
        return;
      }
      const texture = (obj as Phaser.GameObjects.Image).texture;
      if (texture && typeof texture.key === 'string' && texture.key) keys.add(texture.key);
    };
    this.children.list.forEach(walk);
    return keys;
  }

  /**
   * 释放离开页面后不再使用的图片纹理。Phaser 的 display object destroy
   * 不会自动从 TextureManager 删除纹理，长期切换页面会让 WebView 内存只增不减。
   */
  private reclaimUnusedAssets(keepCurrentContent = true): void {
    const keep = new Set<string>(FamilyScene.CORE_ASSET_KEYS);
    if (this.activeBackgroundKey) keep.add(this.activeBackgroundKey);
    if (keepCurrentContent && this.state) {
      this.contentAssetKeys().forEach((key) => keep.add(key));
    }
    this.dedicatedMapCacheOrder.forEach((sceneId) => {
      const assetKey = this.dedicatedMapAssetKey(sceneId);
      if (assetKey) keep.add(assetKey);
    });
    if (this.bgmSound || this.bgmLoadRequested) keep.add('bgm');
    // 屏幕上还挂着的图一律不回收，避免渲染到已删除的纹理源。
    this.liveTextureKeys().forEach((key) => keep.add(key));

    for (const key of [...this.managedAssetKeys]) {
      if (keep.has(key) || this.pendingAssetKeys.has(key)) continue;
      // 音效文件体积很小且重复点击会马上复用；背景音乐在关闭/离开时才回收。
      if (this.isAudioAsset(key)) {
        if (key !== 'bgm') continue;
        try { this.cache.audio.remove(key); } catch { /* cache may already be gone */ }
      } else {
        try {
          if (this.textures.exists(key)) this.textures.remove(key);
        } catch { /* a partially decoded texture is safe to retry later */ }
      }
      this.managedAssetKeys.delete(key);
    }
  }

  /**
   * Build a root container scaling the logical 430x955 content up to the
   * device-resolution game size, and auto-adopt every top-level object so no
   * modal/overlay is missed. All game code keeps using design coordinates.
   */
  private setupHiDpiRoot(): void {
    // 画布是 390 宽、作者坐标是 430 宽，两者差一个统一缩放：
    // 这样界面代码不用改坐标，命中检测与遮罩也能共用同一个换算系数。
    const scale = DEVICE_DPR * LAYOUT_SCALE;
    this.dpr = scale;
    this.rootContainer = this.add.container(0, 0);
    this.rootContainer.setScale(scale);
  }
  /** Mount an object into the hi-dpi root and re-sort by depth so that the
   * background (low depth) never paints over panels/overlays (high depth). */
  private mountRoot(obj: Phaser.GameObjects.GameObject): void {
    this.rootContainer.add(obj);
    this.rootContainer.sort('depth');
  }

  /** 销毁容器前递归杀掉所有 tween，避免旧页面的无限动画继续占用帧循环。 */
  private killTweensInTree(obj?: Phaser.GameObjects.GameObject): void {
    if (!obj) return;
    this.tweens.killTweensOf(obj);
    const children = (obj as unknown as { list?: Phaser.GameObjects.GameObject[] }).list;
    if (Array.isArray(children)) children.forEach((child) => this.killTweensInTree(child));
  }

  /** 铺满整张设计画布的一层底色 / 薄纱。 */
  private fullScreenFill(color: number, alpha = 1): Phaser.GameObjects.Rectangle {
    return this.add.rectangle(FamilyScene.DESIGN_W / 2, FamilyScene.DESIGN_H / 2, FamilyScene.DESIGN_W, FamilyScene.DESIGN_H, color, alpha);
  }

  /** 场景背景：原画比画布更宽，按「铺满」缩放，多出的两侧自然裁掉。 */
  private addCoverBackground(key: string): Phaser.GameObjects.Image {
    const image = this.add.image(FamilyScene.DESIGN_W / 2, FamilyScene.DESIGN_H / 2, key).setOrigin(0.5);
    const scale = Math.max(FamilyScene.DESIGN_W / 1536, FamilyScene.DESIGN_H / 2730);
    image.setDisplaySize(1536 * scale, 2730 * scale);
    return image;
  }

  /** 左上角圆形入口（设置等）。返回可直接塞进任意容器的对象数组。 */
  private cornerIconButton(x: number, y: number, glyph: string, onClick: () => void): Phaser.GameObjects.GameObject[] {
    // 平台容器顶部有自己的关闭按钮，入口要压在它下面而且更醒目
    const plate = this.add.circle(x, y, 21, C.panelRaised, 0.95).setStrokeStyle(1.8, C.amber, 1);
    const icon = this.add.text(x, y, glyph, {
      fontFamily: 'sans-serif',
      fontSize: '30px',
      color: this.color(C.amber),
      fontStyle: 'bold',
    }).setOrigin(0.5);
    const hitArea = this.add.circle(x, y, 31, 0x000000, 0.001).setInteractive({ useHandCursor: true });
    hitArea.on('pointerdown', () => { this.sfx('tab', 0.4); onClick(); });
    return [plate, icon, hitArea];
  }

  /** Phaser 的 pointer 坐标是设备像素（rootContainer 按 dpr 放大），统一换算回界面坐标。 */
  private uiX(pointer: Phaser.Input.Pointer): number {
    return pointer.x / this.dpr;
  }

  private uiY(pointer: Phaser.Input.Pointer): number {
    return pointer.y / this.dpr;
  }

  private color(value: number): string {
    return `#${value.toString(16).padStart(6, '0')}`;
  }

  private get textResolution(): number {
    return TEXT_RESOLUTION;
  }

  // ===== Sound effect manager =====
  private lastSfxTime: Record<string, number> = {};
  private sfxEnabled(): boolean {
    try { return localStorage.getItem('sfx-enabled') !== '0'; } catch { return true; }
  }
  /** Play a one-shot sound effect. key = sound name, volume 0-1, cooldown ms prevents double-play. */
  private sfx(key: string, volume = 0.5, cooldown = 60): void {
    if (!this.sfxEnabled()) return;
    const audioKey = `sfx-${key}`;
    if (!this.cache.audio.exists(audioKey)) {
      // 音效不参与首屏加载；第一次触发时在后台取单个文件，成功后重放这次操作。
      this.ensureAssets([audioKey], () => this.sfx(key, volume, cooldown), '');
      return;
    }
    const now = this.time.now;
    const last = this.lastSfxTime[key] ?? -9999;
    if (now - last < cooldown) return; // debounce rapid taps
    this.lastSfxTime[key] = now;
    try {
      this.sound.play(audioKey, { volume: Phaser.Math.Clamp(volume, 0, 1) });
    } catch { /* ignore audio playback errors */ }
  }

  // ===== Background music manager =====
  private bgmSound: Phaser.Sound.BaseSound | null = null;
  private bgmLoadRequested = false;
  private bgmEnabled(): boolean {
    try { return localStorage.getItem('bgm-enabled') !== '0'; } catch { return true; }
  }
  /** Start the looping BGM. If WebAudio is still locked, Phaser resumes it after the first tap. */
  private startBgm(): void {
    if (!this.bgmEnabled() || this.bgmSound) return;
    if (!this.cache.audio.exists('bgm')) return;
    try {
      const bgm = this.sound.add('bgm', { loop: true, volume: 0.32 });
      bgm.play();
      this.bgmSound = bgm;
    } catch { /* ignore audio playback errors */ }
  }
  /** 在离开主菜单后延迟取背景音乐，避免首屏与主菜单图片争抢带宽。 */
  private requestBgm(): void {
    if (!this.bgmEnabled() || this.bgmSound || this.cache.audio.exists('bgm') || this.bgmLoadRequested) return;
    this.bgmLoadRequested = true;
    this.time.delayedCall(4000, () => {
      this.bgmLoadRequested = false;
      // 用户在引导中途返回主菜单时，不继续下载这 1.4 MB 文件。
      if (this.mainMenuOverlay || !this.bgmEnabled() || this.bgmSound) return;
      this.ensureAssets(['bgm'], () => this.startBgm(), '');
    });
  }
  private stopBgm(): void {
    try { this.bgmSound?.stop(); } catch { /* ignore */ }
    this.bgmSound = null;
  }

  private text(x: number, y: number, content: string, size: number, color: number = C.ink, weight = '400'): Phaser.GameObjects.Text {
    return this.add.text(x, y, content, {
      fontFamily: 'STKaiti, KaiTi, FZKai-Z03, SimSun, serif',
      fontSize: String(Math.max(13, size)) + 'px',
      color: this.color(color),
      fontStyle: weight === '700' ? 'bold' : 'normal',
      stroke: this.color(C.bg),
      strokeThickness: size >= 14 ? 3 : 2,
      shadow: { offsetX: 0, offsetY: 2, color: this.color(C.bg), blur: 3, fill: true },
      resolution: this.textResolution,
      wordWrap: { width: 350, useAdvancedWrap: true },
    });
  }

  private button(x: number, y: number, label: string, onClick: () => void, color: number = C.jade, width = 150, height = 42, sfxKey: string | null = 'click'): Phaser.GameObjects.Container {
    const btn = this.add.container(x, y).setSize(width, height).setInteractive({ useHandCursor: true });
    const primary = width >= 260 && height >= 48;
    const idleAlpha = color === C.panelRaised ? 0.72 : 1;
    const borderColor = color === C.panelRaised ? 0x708078 : color;
    const bgColor = color === C.clay ? 0x3d4a3a : color === C.amber ? 0x3d3a28 : 0x2a4538;
    const bg = this.add.graphics();
    const draw = (pressed = false, hovered = false): void => {
      bg.clear();
      const oy = pressed ? 2 : 0;
      const r = primary ? 11 : 7;
      bg.fillStyle(0x000000, 0.4);
      bg.fillRoundedRect(-width / 2, -height / 2 + oy + 3, width, height, r);
      bg.fillStyle(hovered ? 0x3a5f4e : bgColor, idleAlpha);
      bg.fillRoundedRect(-width / 2, -height / 2 + oy, width, height, r);
      bg.fillStyle(0x000000, 0.18);
      bg.fillRoundedRect(-width / 2, oy, width, height / 2, r);
      bg.lineStyle(1, 0xffffff, 0.15);
      bg.lineBetween(-width / 2 + 8, -height / 2 + oy + 3, width / 2 - 8, -height / 2 + oy + 3);
      bg.lineStyle(primary ? 2 : 1.5, borderColor, idleAlpha);
      bg.strokeRoundedRect(-width / 2, -height / 2 + oy, width, height, r);
      bg.lineStyle(1, C.amber, 0.35 * idleAlpha);
      bg.strokeRoundedRect(-width / 2 + 4, -height / 2 + oy + 4, width - 8, height - 8, Math.max(3, r - 3));
    };
    draw();
    const txt = this.add.text(0, 0, label, {
      fontFamily: 'STKaiti, KaiTi, FZKai-Z03, SimSun, serif',
      // 窄按钮原先 12px，手机上实际不足 12，统一抬到 13 的可读下限。
      fontSize: String(primary ? 16 : width <= 80 ? 13 : 14) + 'px',
      color: '#fff5d6',
      fontStyle: 'bold',
      align: 'center',
      wordWrap: { width: Math.max(40, width - 24) },
      lineSpacing: 2,
      stroke: this.color(C.bg),
      strokeThickness: 2,
      shadow: { offsetX: 0, offsetY: 2, color: this.color(C.bg), blur: 2, fill: true },
      resolution: this.textResolution,
    }).setOrigin(0.5);
    btn.add([bg, txt]);
    // 中文标签里没有空格，Phaser 的 basic wordWrap 根本不会断行，长标签会直接顶出按钮边框。
    // 这里按可用宽度整体缩一下字号（最低 0.72 倍，低于这个就不该放这么长的字了）。
    const labelAvail = width - 14;
    if (txt.width > labelAvail) txt.setScale(Math.max(0.72, labelAvail / txt.width));
    btn.on('pointerover', () => draw(false, true));
    btn.on('pointerout', () => { draw(); btn.y = y; });
    btn.on('pointerdown', () => { btn.y = y + 2; draw(true, true); if (sfxKey) this.sfx(sfxKey, 0.26); onClick(); });
    btn.on('pointerup', () => { btn.y = y; draw(false, true); });
    return btn;
  }

  private ensureRedDotTexture(): void {
    const key = 'ui-red-dot';
    if (this.textures.exists(key)) return;
    const size = 48;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const cx = size / 2;
    const cy = size / 2;
    const r = size / 2 - 5;
    // 外层柔光：只做一圈很淡的暖红晕，让点在深色底上「浮」起来
    const halo = ctx.createRadialGradient(cx, cy, r * 0.5, cx, cy, r + 4);
    halo.addColorStop(0, 'rgba(206,96,70,0.34)');
    halo.addColorStop(0.55, 'rgba(206,96,70,0.12)');
    halo.addColorStop(1, 'rgba(206,96,70,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
    ctx.fill();
    // 主体：朱漆色，上下压暗，不用高光球，避免「糖果珠」观感
    const body = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
    body.addColorStop(0, '#d2654a');
    body.addColorStop(0.52, '#b8452f');
    body.addColorStop(1, '#8b2a1c');
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    // 内圈暖金细线：和整体的金线描边语言一致
    ctx.strokeStyle = 'rgba(240,206,140,0.52)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, r - 0.5, 0, Math.PI * 2);
    ctx.stroke();
    // 极淡的左上柔和过渡（不是高光点，只是一点点体积）
    const sheen = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.34, 0, cx - r * 0.3, cy - r * 0.34, r * 0.95);
    sheen.addColorStop(0, 'rgba(255,226,200,0.22)');
    sheen.addColorStop(1, 'rgba(255,226,200,0)');
    ctx.fillStyle = sheen;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    this.textures.addCanvas(key, canvas);
  }

  /**
   * 待办小红点。count > 1 时画成带数字的胶囊，让玩家一眼知道「有几件事」，
   * 而不是只有一个不明所以的红球。
   */
  private redDot(x: number, y: number, r = 7, count = 0): Phaser.GameObjects.Container {
    this.ensureRedDotTexture();
    const dot = this.add.container(x, y);
    if (count > 1) {
      const label = count > 9 ? '9+' : String(count);
      const h = r * 2.3;
      const w = Math.max(h, 11 + label.length * 6.6);
      const badge = this.add.graphics();
      badge.fillStyle(0xb8452f, 1);
      badge.fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
      badge.lineStyle(1, 0xf0ce8c, 0.5);
      badge.strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);
      dot.add(badge);
      dot.add(this.add.text(0, 0, label, {
        fontFamily: 'sans-serif',
        fontSize: '11px',
        color: '#fff4e4',
        fontStyle: 'bold',
      }).setOrigin(0.5));
    } else {
      dot.add(this.add.image(0, 0, 'ui-red-dot').setDisplaySize(r * 2.4, r * 2.4));
    }
    return dot;
  }

  private hasPendingFamilyEvent(): boolean {
    return pendingEventList(this.state).length > 0;
  }
  private hasPendingEdictDot(): boolean {
    return !!pendingEdict(this.state);
  }

  /**
   * 只统计「玩家现在动手就能推进」的后宅待办。
   * pendingConsequences / pendingPromises 是会自动结算的后续，玩家做不了任何事，
   * 以前把它们也算进来，导致家事处理完之后红点还赖在按钮上不下来。
   */
  private hasAllowanceReliefTodo(): boolean {
    const h = this.state.household;
    if (!h) return false;
    if ((h.allowanceReliefYear ?? 0) === this.state.year) return false;
    return livingMembers(this.state).some((member) => (h.profiles[String(member.id)]?.grievance ?? 0) > 0);
  }

  /**
   * 大宅行动力是否真的用尽。支线推进的口径是「大宅年度行动 or 全局行动力」，
   * 两者都为 0 时面板里按不动任何一幕 —— 红点必须跟着灭，否则玩家点进去只看到灰按钮。
   */
  private householdActionsExhausted(): boolean {
    const h = this.state.household;
    if (!h) return true;
    return (h.annualActions ?? 0) <= 0 && globalActionPowerOf(this.state) <= 0;
  }

  private hasStorylineAdvance(): boolean {
    if (!this.state.household) return false;
    if (this.householdActionsExhausted()) return false;
    return storylineCandidates(this.state).some((view) => view.canAdvance);
  }

  /** 后宅可动手事项数：家事悬案 / 分家立约 / 补发月例 / 合家议事。 */
  private householdTodoCount(): number {
    const h = this.state.household;
    if (!h) return 0;
    let count = 0;
    if (h.activeEventIds.length > 0) count += 1;
    if (h.splitStage === 'ready') count += 1;
    if (this.hasAllowanceReliefTodo()) count += 1;
    if (this.hasStorylineAdvance()) count += 1;
    return count;
  }
  /** 大地图入口的待办总数：遭遇 / 待批旨意 / 后宅待办。 */
  private mapBusinessCount(): number {
    let count = 0;
    count += (this.state.mapEncounters ?? []).filter((m) => m.expiresYear >= this.state.year).length;
    if (this.hasPendingEdictDot()) count += 1;
    count += this.householdTodoCount();
    return count;
  }
  private buildFrame(): void {
    this.fullScreenFill(C.bg).setDepth(-20);
    this.frameContainer = this.add.container(0, 0).setDepth(10);
    this.frameContainer.add(this.add.rectangle(215, 91, 430, 182, C.bg, 0.82));
    this.frameContainer.add(this.add.rectangle(215, 180, 430, 1, C.amber, 0.28));
    this.frameContainer.add(this.add.rectangle(215, 52, 430, 1, C.line, 0.7));
    this.frameContainer.add(this.text(72, 15, '祖脉', 27, C.jade, '700'));
    this.frameContainer.add(this.text(72, 48, '家族经营志 · 第一卷', 12, C.muted));
    this.frameContainer.add(this.text(372, 18, '壹', 22, C.clay, '700').setOrigin(1, 0));
// 主游戏界面的设置入口上移，避开顶部文字；其他页面入口保持不变
this.frameContainer.add(this.cornerIconButton(28, 24, '⚙', () => this.openMenuSettings()));
    const resourcePanel = this.add.graphics();
    resourcePanel.fillStyle(0x10221f, 0.96);
    resourcePanel.fillRoundedRect(24, 67, 382, 93, 12);
    resourcePanel.lineStyle(2, C.amber, 0.95);
    resourcePanel.strokeRoundedRect(24, 67, 382, 93, 12);
    resourcePanel.lineStyle(1, 0x87aa8f, 0.65);
    resourcePanel.strokeRoundedRect(29, 72, 372, 83, 9);
    resourcePanel.lineStyle(1, C.line, 0.8);
    resourcePanel.lineBetween(151, 80, 151, 147);
    resourcePanel.lineBetween(278, 80, 278, 147);
    this.frameContainer.add(resourcePanel);

    const resources = [
      { label: '银钱', texture: 'resource-coin', color: C.amber, width: 34, height: 35 },
      { label: '玉简', texture: 'resource-jade', color: C.clay, width: 38, height: 32 },
      { label: '势力', texture: 'resource-seal', color: C.jade, width: 34, height: 34 },
    ];
    this.resourceValues = [];
    resources.forEach((item, index) => {
      // Start each resource group close to the left edge of its own column.
      const x = 63 + index * 127;
      const icon = this.add.image(x, 113, item.texture)
        .setDisplaySize(item.width, item.height);
      this.frameContainer?.add(icon);
      this.frameContainer?.add(this.text(x + 28, 87, item.label, 12, item.color, '700'));
      this.resourceValues.push(this.text(x + 28, 112, '0', 18, C.ink, '700'));
      this.frameContainer?.add(this.resourceValues[index]);
    });

    this.frameContainer.add(this.add.rectangle(24, 167, 382, 1, C.line, 0.7));
    this.tabHighlight = this.add.graphics();
    this.frameContainer.add(this.tabHighlight);
    this.tabButtons = ['家族', '产业', '家事'].map((label, index) => {
      const tabX = 88 + index * 127;
      // Label text is non-interactive; a transparent hit area covers the whole
      // visual tab plate (100x36) so taps near the text still register.
      const button = this.text(tabX, 196, label, 18, C.muted, '700').setOrigin(0.5, 0);
      const tabHit = this.add.rectangle(tabX, 205, 100, 36, 0xffffff, 0)
        .setInteractive({ useHandCursor: true });
      tabHit.on('pointerdown', () => {
        this.state.selectedTab = index === 0 ? 'family' : index === 1 ? 'industry' : 'events';
        this.sfx('tab', 0.45);
        this.renderContent();
      });
      this.frameContainer?.add([button, tabHit]);
      if (index === 2) {
        // 红点常驻创建、按需显隐：buildFrame 只跑一次，靠 setVisible 刷新才不会「赖着不消失」。
        this.eventTabDot = this.redDot(tabX + 24, 194);
        this.eventTabDot.setVisible(this.hasPendingFamilyEvent());
        this.frameContainer?.add(this.eventTabDot);
      }
      return button;
    });
  }

  /** 家事页签红点跟随待办刷新（後宅/家事状态变化后调用，成本只有一次 setVisible）。 */
  private refreshEventTabDot(): void {
    this.eventTabDot?.setVisible(this.hasPendingFamilyEvent());
  }

  private renderContent(): void {
    // 主界面重绘只推进内容域代号：弹层页面的素材回调不应因为「后台重绘了一次列表」而被丢弃。
    this.contentRenderGeneration += 1;
    const familyScrollToRestore = this.state.selectedTab === 'family' ? this.familyScroll : 0;
    this.destroyTutorialOverlay();
    trimEventHistory(this.state);
    if (this.state.introComplete) ensureRelationshipBootstrap(this.state);
    const tutorialNeedsEvent = this.shouldShowTutorial() && this.state.tutorialStep === 5;
    if (tutorialNeedsEvent && this.ensureTutorialEvent()) this.persistState();
    // 产业图标是装饰层：缺图时只降级成汉字色块，绝不因为图标 404 卡住整页（策划案 §17）。
    // managedAssetKeys 记录「已经尝试过」的键，避免加载失败后每次重绘都重新排队形成死循环。
    const optionalIcons = FamilyScene.INDUSTRY_ASSETS.filter(
      (key) => key.startsWith('industry-') && !this.hasAsset(key) && !this.managedAssetKeys.has(key),
    );
    if (optionalIcons.length) {
      this.ensureAssets(optionalIcons, () => this.renderContent(), '', true, false, 'content');
    }
    const requiredAssets = this.contentAssetKeys().filter((key) => !key.startsWith('industry-'));
    if (requiredAssets.some((key) => !this.hasAsset(key))) {
      this.ensureAssets(requiredAssets, () => this.renderContent(), '正在准备本页资源，请稍候。', false, false, 'content');
      return;
    }
    // Defensive: never leave the main-menu overlay painted over the live game.
    if (this.mainMenuOverlay) {
      this.killTweensInTree(this.mainMenuOverlay);
      this.mainMenuOverlay.destroy(true);
      this.mainMenuOverlay = undefined;
    }
    this.clearFamilyScroller();
    this.clearHistoryScroller();
    this.clearIndustryScroller();
    this.killTweensInTree(this.content);
    this.content?.destroy(true);
    this.activeTabLine?.destroy();
    // Keep the content below the fixed header and tab strip.
    this.content = this.add.container(0, 62);
    this.mountRoot(this.content);
    if (DECORATIVE_ANIMATION_ENABLED) {
      this.content.setAlpha(0);
      this.tweens.add({
        targets: this.content,
        alpha: 1,
        duration: 280,
        ease: 'Cubic.easeOut',
      });
    }
    this.syncHeader();
    this.setSceneBackground(this.state.selectedTab === 'industry' ? 'bg-industry' : this.state.selectedTab === 'events' ? 'bg-events' : 'bg-family');

    const activeIndex = this.state.selectedTab === 'family' ? 0 : this.state.selectedTab === 'industry' ? 1 : 2;
    this.tabButtons.forEach((button, index) => {
      button.setColor(index === activeIndex ? this.color(C.jade) : this.color(C.muted));
    });
    this.tabHighlight?.clear();
    this.tabHighlight?.fillStyle(0x1e3a32, 0.88);
    this.tabHighlight?.fillRoundedRect(38 + activeIndex * 127, 187, 100, 36, 9);
    this.tabHighlight?.lineStyle(1, C.amber, 0.7);
    this.tabHighlight?.strokeRoundedRect(38 + activeIndex * 127, 187, 100, 36, 9);
    this.activeTabLine = this.add.rectangle(88 + activeIndex * 127, 229, 76, 2, C.clay);
    this.frameContainer?.add(this.activeTabLine);

    if (this.state.selectedTab === 'family') this.renderFamily(familyScrollToRestore);
    if (this.state.selectedTab === 'industry') this.renderIndustry();
    if (this.state.selectedTab === 'events') this.renderEvents();
    if (!this.modal) this.reclaimUnusedAssets();
    if (!this.modal && this.shouldShowTutorial()) {
      this.showOpeningTutorial(this.state.tutorialStep ?? 0);
    } else if (!this.modal && this.state.introComplete) {
      this.scheduleStoryPrompt();
    }
  }

  private shouldShowTutorial(): boolean {
    const step = this.state.tutorialStep ?? 0;
    return Boolean(
      this.state.introComplete
        && !this.state.tutorialSkipped
        && !this.state.tutorialCompleted
        && step < 7,
    );
  }

  private destroyTutorialOverlay(): void {
    this.killTweensInTree(this.tutorialOverlay);
    this.tutorialOverlay?.destroy(true);
    this.tutorialOverlay = undefined;
    // 兜底：容器指针可能因为中途重建而漏掉旧节点，按 name 再扫一遍根容器，
    // 避免「请看这里」高亮残留在新页面上。
    const stale = (this.rootContainer?.list ?? [])
      .filter((child) => (child as Phaser.GameObjects.Container).name === FamilyScene.TUTORIAL_OVERLAY_NAME);
    stale.forEach((child) => {
      this.killTweensInTree(child);
      child.destroy(true);
    });
  }

  /** 将只出现一次的教学家事放到待办首位，不混入随机事件池。 */
  private ensureTutorialEvent(): boolean {
    if (this.state.tutorialStep !== 5) return false;
    const ids = pendingEventList(this.state).filter((id) => id !== FIRST_YEAR_TUTORIAL_EVENT_ID);
    const alreadyFirst = this.state.pendingEvent === FIRST_YEAR_TUTORIAL_EVENT_ID
      && (this.state.pendingEvents ?? []).every((id) => id !== FIRST_YEAR_TUTORIAL_EVENT_ID)
      && pendingEventList(this.state).length === ids.length + 1;
    if (alreadyFirst) return false;
    this.state.pendingEvent = FIRST_YEAR_TUTORIAL_EVENT_ID;
    this.state.pendingEvents = ids;
    this.state.pendingEventTargetId = null;
    return true;
  }

  private removeTutorialEvent(): void {
    const ids = pendingEventList(this.state).filter((id) => id !== FIRST_YEAR_TUTORIAL_EVENT_ID);
    this.state.pendingEvent = ids[0] ?? null;
    this.state.pendingEvents = ids.slice(1);
    this.state.pendingEventTargetId = this.state.pendingEvent
      ? resolveEventTargetId(this.state, this.state.pendingEvent)
      : null;
  }

  private moveTutorialStep(step: number, selectedTab?: FamilyState['selectedTab']): void {
    if (!this.state.introComplete) return;
    this.state.tutorialStep = Phaser.Math.Clamp(Math.floor(step), 0, 7);
    if (selectedTab) this.state.selectedTab = selectedTab;
    if (this.state.tutorialStep === 5) this.ensureTutorialEvent();
    this.persistState();
    this.renderContent();
  }

  private skipTutorial(): void {
    if (!this.state.introComplete) return;
    this.state.tutorialSkipped = true;
    this.state.tutorialCompleted = false;
    this.state.tutorialStep = 7;
    this.removeTutorialEvent();
    this.destroyTutorialOverlay();
    this.closeModal();
    this.persistState();
    this.renderContent();
    this.showToast('已跳过经营引导，可在设置中重新学习。');
  }

  private replayTutorial(): void {
    if (!this.state.introComplete) {
      this.showToast('迎娶正室后，才能开始经营引导。');
      return;
    }
    this.state.tutorialStep = 0;
    this.state.tutorialSkipped = false;
    this.state.tutorialCompleted = false;
    this.state.selectedTab = 'family';
    this.removeTutorialEvent();
    this.closeModal();
    this.destroyTutorialOverlay();
    this.persistState();
    this.renderContent();
    this.showToast('已重新开始经营引导。');
  }

  private tutorialTarget(step: number): { x: number; y: number; width: number; height: number } | null {
    switch (step) {
      case 0:
        return { x: 215, y: 113, width: 382, height: 93 };
      case 1:
        return {
          x: 215,
          y: this.content.y + this.familyViewportTop + 24,
          width: 382,
          height: 62,
        };
      case 2:
        return { x: 125, y: 540, width: 150, height: 44 };
      case 3:
        return { x: 215, y: 202, width: 384, height: 76 };
      case 4:
        return { x: 215, y: this.content.y + 252 + 28, width: 382, height: 54 };
      case 5:
        return { x: 215, y: this.content.y + 274 + 26, width: 358, height: 52 };
      case 6:
        // 底部动作条挂在 content（y=62）里，高亮坐标要跟着偏移，否则会浮在按钮上方 62px。
        return {
          x: 116,
          y: this.content.y + FamilyScene.ACTION_BAR_Y,
          width: 180,
          height: 44,
        };
      default:
        return null;
    }
  }

  private openTutorialMember(): void {
    const head = currentHead(this.state);
    if (!head) {
      this.showToast('族谱尚未准备好，请稍候再试。');
      return;
    }
    this.state.tutorialStep = 2;
    this.destroyTutorialOverlay();
    this.persistState();
    this.openMemberModal(head.id);
  }

  private openTutorialDivision(): void {
    const head = currentHead(this.state);
    if (!head) {
      this.showToast('还没有可安排的家主。');
      return;
    }
    this.state.tutorialStep = 3;
    this.destroyTutorialOverlay();
    this.persistState();
    this.openDivisionChoice(head.id);
  }

  private openTutorialEvent(): void {
    if (!this.ensureTutorialEvent()) this.persistState();
    if (this.state.pendingEvent !== FIRST_YEAR_TUTORIAL_EVENT_ID) {
      this.showToast('教学家事已经处理过了，请继续推进这一年。');
      return;
    }
    this.destroyTutorialOverlay();
    this.openEventProcessing(FIRST_YEAR_TUTORIAL_EVENT_ID);
  }

  private showOpeningTutorial(step: number): void {
    if (!this.shouldShowTutorial() || !this.content?.visible) return;
    const currentStep = Phaser.Math.Clamp(Math.floor(step), 0, 6);
    const steps = [
      {
        progress: '1 / 6',
        title: '先认资源，才知手里有多少',
        body: '银钱、玉简和势力，决定家族今年能做什么。先看懂顶部三项资源，再开始安排族人。',
        action: '知道了',
      },
      {
        progress: '2 / 6',
        title: '先点开一位族人',
        body: '族谱第一行是现任家主。点开他的详情，可以看到禀赋、状态和可执行的家族安排。',
        action: '打开家主详情',
      },
      {
        progress: '3 / 6',
        title: '从详情里安排分工',
        body: '分工决定每年结算能带回什么。先进入“安排分工”，看一眼每项分工的收益和要求。',
        action: '安排分工',
      },
      {
        progress: '3 / 6',
        title: '给族人一项分工',
        body: '选择一张可用的分工卡即可完成教学。暂时不必追求最优，先让家主承担一项职责。',
        action: '选择一项分工',
      },
      {
        progress: '4 / 6',
        title: '看一眼产业册',
        body: '产业会在岁末带来固定收入。先看懂农田即可，不用急着升级或把银钱花光。',
        action: '看懂了',
      },
      {
        progress: '5 / 6',
        title: '处理第一件家事',
        body: '家事是每年最重要的取舍。先处理这件教学家事，熟悉选择、消耗和结果记录。',
        action: '打开教学家事',
      },
      {
        progress: '6 / 6',
        title: '推进一年，看结算',
        body: '岁末报告会告诉你收入、用度与结余。看完第一份报告，这轮经营引导就完成了。',
        action: '推进一年',
      },
    ][currentStep];
    this.destroyTutorialOverlay();
    const overlay = this.add.container(0, 0).setDepth(65).setAlpha(0);
    overlay.setName(FamilyScene.TUTORIAL_OVERLAY_NAME);
    this.tutorialOverlay = overlay;

    // 第 2/3/5 步的落点在弹窗内部。玩家中途把弹窗关掉后，closeModal 会重新画一次
    // 教学层；此时如果照原坐标画高亮，就会指向家族页上一个毫不相干的元素。
    // 这里改成「先打开对应弹窗」的提示面板，既不留错位高亮，也不会卡住引导。
    const missingModal = !this.modal
      && (currentStep === 2 || currentStep === 3 || currentStep === 5);
    if (missingModal) {
      steps.title = currentStep === 5
        ? '先把这件家事打开'
        : currentStep === 3 ? '回到分工界面' : '先打开家主详情';
      steps.body = currentStep === 5
        ? '这件教学家事还没处理。点下面的按钮打开它，再选择一项应对。'
        : currentStep === 3
          ? '分工界面被关掉了。点下面的按钮重新打开，再选一张可用的分工卡。'
          : '家主详情被关掉了。点下面的按钮重新打开，再继续安排分工。';
      steps.action = currentStep === 5
        ? '打开教学家事'
        : currentStep === 3 ? '重新安排分工' : '打开家主详情';
    }
    const target = missingModal ? null : this.tutorialTarget(currentStep);
    if (target) {
      const highlight = this.add.rectangle(target.x, target.y, target.width, target.height, C.amber, 0.08)
        .setStrokeStyle(2, C.amber, 0.95);
      overlay.add(highlight);
      if (DECORATIVE_ANIMATION_ENABLED) {
        this.tweens.add({
          targets: highlight,
          alpha: { from: 0.62, to: 1 },
          duration: 800,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        });
      }
      // 旧版把「请看这里」固定画在高亮框正上方，结果第 1 步压副标题、第 2 步压
      // 「族谱」和右上时代信息、第 6 步压底部家用行——所有教学步骤都至少压住
      // 一处正文。这里不再浮动贴字，改为在底部教学面板的进度行右侧提示
      // 「请看高亮处」：位置固定、永不遮挡，高亮框本身的脉冲描边负责指向。
    }

    const panelHeight = 154;
    const isBottomSheet = currentStep !== 6;
    const panelTop = isBottomSheet
      ? FamilyScene.DESIGN_H - 198
      : Math.max(300, FamilyScene.ACTION_STATUS_Y - 188);
    if (isBottomSheet) {
      // 非收尾步骤是「底部抽屉」：面板下面还压着动作条的圆角外壳（420×107），
      // 只画 394×154 的卡片会让动作条左右两角和下沿从面板缝隙里露出来，
      // 看着像界面叠了两层。这里改为铺满画布宽、一直贴到画布底边的底板。
      overlay.add(this.add.rectangle(
        215,
        (panelTop + FamilyScene.DESIGN_H) / 2,
        FamilyScene.DESIGN_W,
        FamilyScene.DESIGN_H - panelTop,
        C.panel,
        0.985,
      ));
      overlay.add(this.add.rectangle(215, panelTop + 0.8, FamilyScene.DESIGN_W, 1.6, C.amber, 0.82));
    } else {
      overlay.add(this.add.rectangle(215, panelTop + panelHeight / 2, 394, panelHeight, C.panel, 0.97)
        .setStrokeStyle(1.6, C.amber, 0.82));
    }
    overlay.add(this.add.rectangle(40, panelTop + 3, 126, 2, C.clay, 0.95).setOrigin(0, 0.5));
    overlay.add(this.text(40, panelTop + 15, `经营引导  ·  ${steps.progress}`, 12, C.amber, '700'));
    // 高亮指代放在面板里，替代原先浮在高亮框上方的「请看这里」。
    if (target) {
      overlay.add(this.text(166, panelTop + 15, '⟡ 请看高亮处', 12, C.highlight, '700').setOrigin(0, 0));
    }
    const title = this.text(40, panelTop + 39, steps.title, 18, C.ink, '700');
    title.setWordWrapWidth(310, true);
    title.setLineSpacing(2);
    overlay.add(title);
    const body = this.text(40, panelTop + 72, steps.body, 13, C.muted);
    body.setWordWrapWidth(342, true);
    body.setLineSpacing(3);
    overlay.add(body);

    const onPrimary = (): void => {
      if (missingModal) {
        if (currentStep === 5) this.openTutorialEvent();
        else if (currentStep === 3) this.openTutorialDivision();
        else this.openTutorialMember();
        return;
      }
      if (currentStep === 0) this.moveTutorialStep(1, 'family');
      else if (currentStep === 1) this.openTutorialMember();
      else if (currentStep === 2) this.openTutorialDivision();
      else if (currentStep === 3) this.showToast('请点击上方任意一张可用的分工卡。');
      else if (currentStep === 4) this.moveTutorialStep(5, 'events');
      else if (currentStep === 5) this.openTutorialEvent();
      else this.advanceYear();
    };
    overlay.add(this.button(215, panelTop + 126, steps.action, onPrimary, C.jade, 226, 40));
    overlay.add(this.button(365, panelTop + 20, '跳过', () => this.skipTutorial(), C.panelRaised, 72, 30, null));

    this.tweens.add({
      targets: overlay,
      alpha: 1,
      duration: DECORATIVE_ANIMATION_ENABLED ? 220 : 0,
      ease: 'Cubic.easeOut',
    });
    this.mountRoot(overlay);
  }

  /**
   * 将首日情感节点与次日回响放在玩家真正回到主界面时触发。
   * 这样不会把剧情弹窗塞进首屏加载链路，也不会在地图子页里打断操作。
   */
  private scheduleStoryPrompt(): void {
    this.time.delayedCall(180, () => {
      if (this.modal || !this.state.introComplete || this.shouldShowTutorial()) return;
      ensureRelationshipBootstrap(this.state);
      if (!this.state.playerVow && this.state.year <= 1) {
        this.openFirstVowModal();
        return;
      }
      if (expireStaleReturnHook(this.state)) {
        this.persistState();
        return;
      }
      const hook = this.state.returnHook;
      if (hook && returnHookReady(this.state) && this.lastPromptedReturnHookId !== hook.id) {
        this.lastPromptedReturnHookId = hook.id;
        // 主界面弹出的回响：旧族谱仍回渡口，其余回响直接回主界面，
        // 不要把玩家从主界面强行丢进某个场景舆图。
        this.openReturnHookModal(
          returnHookKindOf(hook) === 'old-genealogy'
            ? () => this.openSceneMap('ferry')
            : () => this.renderContent(),
        );
      }
    });
  }

  private syncHeader(): void {
    const values = [`${this.state.silver}`, `${this.state.jade}`, `${this.state.influence}`];
    this.resourceValues.forEach((value, index) => value.setText(values[index]));
  }

  /** Fill the letterbox area outside the fitted canvas with the same backdrop. */
  private setDomBackground(_key: string): void {
    const el = document.getElementById('game');
    if (!el) return;
    // The Phaser texture already paints the scene. Keeping the same large
    // image as a CSS backdrop makes the browser decode/composite it a second
    // time, which is especially expensive in mobile WebViews.
    el.style.backgroundImage = '';
  }

  private setSceneBackground(key: string): void {
    // Keep the current background alive until the replacement has been
    // mounted. Destroying the old image first exposes the scene fill for one
    // frame on mobile WebViews, which looks like a missing/green placeholder.
    if (
      this.activeBackgroundKey === key
      && this.backgroundImage?.active
      && this.textures.exists(key)
    ) {
      this.setDomBackground(key);
      return;
    }
    const previousBackground = this.backgroundImage;
    const nextBackground = this.addCoverBackground(key).setDepth(-10);
    this.mountRoot(nextBackground);
    this.backgroundImage = nextBackground;
    this.activeBackgroundKey = key;
    this.setDomBackground(key);
    previousBackground?.destroy();
  }

  private setFrameVisible(visible: boolean): void {
    this.frameContainer?.setVisible(visible);
  }

  private renderMainMenu(): void {
    this.assetRequestGeneration += 1;
    this.clearAssetLoadNotice();
    this.closeModal();
    this.killTweensInTree(this.introOverlay);
    this.introOverlay?.destroy(true);
    this.introOverlay = undefined;
    this.clearFamilyScroller();
    this.clearHistoryScroller();
    this.clearIndustryScroller();
    this.killTweensInTree(this.content);
    this.content?.destroy(true);
    this.content = this.add.container(0, 62);
    this.mountRoot(this.content);
    this.content.setVisible(false);
    this.setFrameVisible(false);
    // The old background is a live display object. It must be destroyed before
    // reclaimUnusedAssets removes the texture it references.
    this.backgroundImage?.destroy();
    this.backgroundImage = undefined;
    this.tabButtons.forEach((button) => button.disableInteractive());
    this.killTweensInTree(this.mainMenuOverlay);
    this.mainMenuOverlay?.destroy(true);
    this.mainMenuOverlay = this.add.container(0, 0).setDepth(40);

    // 主界面素材自带标题和按钮，只叠加透明热区，避免文字和底图发生二次错位。
    const H = FamilyScene.DESIGN_H;
    const sourceWidth = FamilyScene.MENU_ART_SOURCE_WIDTH;
    const sourceHeight = FamilyScene.MENU_ART_SOURCE_HEIGHT;
    let coverScale = Math.max(FamilyScene.DESIGN_W / sourceWidth, H / sourceHeight) * FamilyScene.MENU_ART_ZOOM;
    // 素材底部的「继续家业 / 家族谱」是画在图里的，画布被夹到最矮 840 时
    // 1.08 倍放大会把这两颗按钮切到画布外。这里按最靠下的热区反推允许的最大
    // 显示高度：保证 0.8735 处仍留在画布内，短屏自动收一点，长屏不受影响。
    const hotspotBottomRatio = FamilyScene.MENU_HOTSPOT_BOTTOM_RATIO;
    const crop = FamilyScene.MENU_ART_TOP_CROP;
    const maxArtHeight = (H * (1 - crop) - 4) / Math.max(0.01, hotspotBottomRatio - crop);
    if (sourceHeight * coverScale > maxArtHeight) {
      coverScale = maxArtHeight / sourceHeight;
    }
    const artWidth = sourceWidth * coverScale;
    const artHeight = sourceHeight * coverScale;
    const artLeft = FamilyScene.DESIGN_W / 2 - FamilyScene.MENU_ART_FOCUS_X * artWidth;
    const overflowY = Math.max(0, artHeight - H);
    const artTop = overflowY > 0
      ? -overflowY * FamilyScene.MENU_ART_TOP_CROP
      : (H - artHeight) / 2;
    const art = this.add.image(artLeft + artWidth / 2, artTop + artHeight / 2, 'main-menu')
      .setOrigin(0.5)
      .setDisplaySize(artWidth, artHeight);
    this.mainMenuOverlay.add(art);
    this.activeBackgroundKey = 'main-menu';
    this.setDomBackground('main-menu');

    const sourceHotspot = (
      x: number,
      y: number,
      width: number,
      height: number,
      onClick: () => void,
    ): void => {
      this.addMenuHotspot(
        artLeft + x * coverScale,
        artTop + y * coverScale,
        width * coverScale,
        height * coverScale,
        onClick,
      );
    };
    // 坐标来自主界面素材原图，压缩只改变像素尺寸，不改变这些归一化位置。
    sourceHotspot(sourceWidth * 0.50, sourceHeight * 0.754, sourceWidth * 0.47, sourceHeight * 0.078, () => this.startNewGame());
    sourceHotspot(sourceWidth * 0.30, sourceHeight * FamilyScene.MENU_HOTSPOT_ROW_Y, sourceWidth * 0.36, sourceHeight * 0.065, () => this.continueGame());
    sourceHotspot(sourceWidth * 0.71, sourceHeight * FamilyScene.MENU_HOTSPOT_ROW_Y, sourceWidth * 0.36, sourceHeight * 0.065, () => this.openSavedGenealogy());
    this.mainMenuOverlay.add(this.cornerIconButton(40, 44, '⚙', () => this.openMenuSettings()));
    // 设置下方保留一个小型公告入口，不占用主按钮区域，也不依赖额外图片资源。
    const noticeButton = this.button(
      48,
      102,
      '公告',
      () => this.openUpdateAnnouncement(),
      C.panelRaised,
      84,
      34,
      'tab',
    );
    this.mainMenuOverlay.add(noticeButton);
    this.mainMenuOverlay.add(this.button(
      140,
      102,
      '势力榜',
      () => this.openInfluenceLeaderboard(),
      C.jade,
      84,
      34,
      'tab',
    ));
    // 图鉴入口放在公告按钮正下方，避免与势力榜挤在顶部同一行。
    this.mainMenuOverlay.add(this.button(
      48,
      148,
      '图鉴',
      () => this.openCgGallery(),
      C.panelRaised,
      84,
      34,
      'tab',
    ));
    // 「升官路径」只保留在家族领地大地图里（左下角），主菜单不再重复放一个入口。
    if (!this.hasSeenUpdateNotice()) {
      this.mainMenuOverlay.add(this.add.text(88, 84, '新', {
        fontFamily: 'sans-serif',
        fontSize: '12px',
        color: this.color(C.highlight),
        fontStyle: 'bold',
        stroke: this.color(C.bg),
        strokeThickness: 2,
      }).setOrigin(0.5));
    }
    this.mountRoot(this.mainMenuOverlay!);
    this.reclaimUnusedAssets(false);
    if (!this.updateNoticeShownThisSession && !this.hasSeenUpdateNotice()) {
      this.updateNoticeShownThisSession = true;
      this.openUpdateAnnouncement();
    }
  }

  private addMenuHotspot(x: number, y: number, width: number, height: number, onClick: () => void): void {
    const hotspot = this.add.rectangle(x, y, width, height, 0x000000, 0.001)
      .setInteractive({ useHandCursor: true });
    hotspot.on('pointerdown', onClick);
    this.mainMenuOverlay?.add(hotspot);
  }

  private readLocalFlag(key: string): boolean {
    try { return localStorage.getItem(key) === '1'; } catch { return false; }
  }

  private writeLocalFlag(key: string): void {
    try { localStorage.setItem(key, '1'); } catch { /* 由存档字段提供同一设备内的兜底 */ }
  }

  private hasSeenUpdateNotice(): boolean {
    return this.readLocalFlag(UPDATE_NOTICE_SEEN_KEY);
  }

  private hasUpdateGiftClaimed(): boolean {
    return this.updateGiftClaimedThisSession
      || this.state.updateGiftClaimedFor === UPDATE_GIFT_ID
      || this.readLocalFlag(UPDATE_GIFT_CLAIM_KEY);
  }

  /**
   * 更新礼物只在玩家真正进入某个家族档案时结算。
   * 存档里的 `updateGiftClaimedFor` 负责跨设备幂等，本机标记负责防止切换存档时重复领取；
   * 两者都没有记录过本次礼物 ID 才会真正发放。
   */
  private claimUpdateGift(): { granted: boolean; changed: boolean; amount: number; capped: boolean } {
    if (this.state.updateGiftClaimedFor === UPDATE_GIFT_ID) {
      this.writeLocalFlag(UPDATE_GIFT_CLAIM_KEY);
      return { granted: false, changed: false, amount: 0, capped: false };
    }
    // 本机已经领过（换了另一份存档）：只把标记补写到这份存档，不再发奖。
    if (this.updateGiftClaimedThisSession || this.readLocalFlag(UPDATE_GIFT_CLAIM_KEY)) {
      this.markUpdateGiftClaimed();
      return { granted: false, changed: true, amount: 0, capped: false };
    }
    const amount = grantUpdateGiftActionPower(this.state);
    // 行动力储备已满时不扣标记，玩家花掉一些后仍可在下次进入时补领。
    if (amount <= 0) {
      return { granted: false, changed: false, amount: 0, capped: true };
    }
    this.markUpdateGiftClaimed();
    this.state.eventHistory.unshift(`第${this.state.year}年，领取版本更新奖励：全局行动力 +${amount} 点。`);
    return { granted: true, changed: true, amount, capped: false };
  }

  private markUpdateGiftClaimed(): void {
    this.state.updateGiftClaimedFor = UPDATE_GIFT_ID;
    this.state.updateGiftClaimed = true;
    this.updateGiftClaimedThisSession = true;
    this.writeLocalFlag(UPDATE_GIFT_CLAIM_KEY);
  }

  /** 领取结果播报：到账必须报实际点数；储备满了就说清「稍后可补领」，不要装作没这回事。 */
  private updateGiftToast(gift: { granted: boolean; amount: number; capped: boolean }): string {
    if (gift.granted) return `更新礼物已到账：全局行动力 +${gift.amount} 点。`;
    if (gift.capped) return '更新奖励暂存：全局行动力已满，花掉一些后再次进入即可补领。';
    return '';
  }

  private openUpdateAnnouncement(): void {
    this.notePage(`openUpdateAnnouncement()`, () => this.openUpdateAnnouncement());
    this.writeLocalFlag(UPDATE_NOTICE_SEEN_KEY);
    this.openModal('版本公告', '本次更新：产业投资 / 家宅 / 皇城 / 图鉴。正文可上下拖动。');

    const H = FamilyScene.DESIGN_H;
    // 版式自下而上定位：按钮 → 奖励条 → 正文视口。三段固定间距，
    // 正文只在自己的视口里滚动，任何屏高都不会压到奖励条（旧版写死 165–570 会把两者叠在一起）。
    const buttonY = H - 58;
    const giftHeight = 82;
    const giftY = buttonY - 34 - giftHeight / 2 - 10;
    const giftTop = giftY - giftHeight / 2;
    const viewportTop = this.modalContentTop + 4;
    const viewportHeight = Math.max(150, giftTop - 12 - viewportTop);

    this.modal?.add(
      this.add.rectangle(215, viewportTop + viewportHeight / 2, 378, viewportHeight + 8, C.panel, 0.9)
        .setStrokeStyle(1.5, C.amber, 0.55),
    );
    this.renderAnnouncementBody(viewportTop, viewportHeight);

    this.modal?.add(
      this.add.rectangle(215, giftY, 342, giftHeight, C.panelRaised, 0.92)
        .setStrokeStyle(1, C.jade, 0.7),
    );
    this.modal?.add(this.text(48, giftY - 30, `更新奖励：+${UPDATE_GIFT_ACTION_POWER} 行动点`, 16, C.amber, '700'));
    const giftStatus = this.text(48, giftY - 6, this.updateGiftStatusText(), 12, C.muted);
    giftStatus.setLineSpacing(4);
    this.modal?.add(giftStatus);
    // 领取按钮：有存档当场到账，主菜单还没开局则提示进家族后发放。
    const claimed = this.hasUpdateGiftClaimed();
    let claimButton: Phaser.GameObjects.Container | undefined;
    claimButton = this.button(
      328,
      giftY + 2,
      claimed ? '已领取' : '领取',
      () => this.claimUpdateGiftFromNotice(giftStatus, claimButton!),
      claimed ? C.panelRaised : C.jade,
      92,
      42,
    );
    this.modal?.add(claimButton);
    this.modal?.add(this.button(215, buttonY, '知道了', () => this.closeModal(), C.jade, 220, 48));
  }

  /**
   * 更新奖励的领取状态：固定两行短句（不依赖自动换行，窄屏也不会顶出奖励条）。
   * 第一行说规则，第二行说现状。
   */
  private updateGiftStatusText(): string {
    const current = `当前行动力 ${globalActionPowerOf(this.state)}/${GLOBAL_ACTION_CAP}`;
    if (this.hasUpdateGiftClaimed()) return `已领取 · 全局只发一次\n${current}`;
    return `全局只发一次，可跨年保留\n${current}`;
  }

  /** 公告里的「领取」按钮：有存档当场到账，主菜单未开局则提示进家族后发放。 */
  private claimUpdateGiftFromNotice(
    statusText: Phaser.GameObjects.Text,
    claimButton: Phaser.GameObjects.Container,
  ): void {
    if (this.hasUpdateGiftClaimed()) {
      this.showToast('更新奖励已领取，全局只发一次。');
      return;
    }
    // 主菜单还没进任何家族档案：这一步不能写档，交给进入家族时的自动发放。
    if (!this.progressStarted && !this.state.introComplete) {
      this.showToast('进入家族档案时自动发放，全局只发一次。');
      return;
    }
    const gift = this.claimUpdateGift();
    if (gift.changed) this.persistState(true);
    const toast = this.updateGiftToast(gift);
    if (toast) this.showToast(toast);
    statusText.setText(this.updateGiftStatusText());
    const label = claimButton.getAt(1) as Phaser.GameObjects.Text | undefined;
    label?.setText(this.hasUpdateGiftClaimed() ? '已领取' : '领取');
  }

  /**
   * 公告正文：逐条列出本次更新的四块内容 + 体验修复。
   * 用与排行榜相同的遮罩滚动，矮屏（840）也能完整读完。
   */
  private renderAnnouncementBody(viewportTop: number, viewportHeight: number): void {
    if (!this.modal) return;
    this.reportContent = this.add.container(40, viewportTop);
    this.modal.add(this.reportContent);
    this.reportMaskShape = this.add.graphics().setVisible(false);
    this.reportMaskShape.fillStyle(0xffffff, 1);
    this.reportMaskShape.fillRect(30 * this.dpr, viewportTop * this.dpr, 370 * this.dpr, viewportHeight * this.dpr);
    this.reportContent.setMask(this.reportMaskShape.createGeometryMask());
    this.reportContent.setDepth(5);

    const sections: Array<[string, string[]]> = [
      ['产业 · 投资', [
        '产业新增八处：茶山、瓷窑、石矿、书坊、当铺、戏班、渡口、马场。',
        '不再只靠升级：可「改造」选方向，同一条线还能接连开下一家。',
        '每年有粮、茶、石、戏四条行情，涨跌影响收入，条尾「研判」可看走势。',
        '投资扩到九个项目：可提前转让、到期转年金、抵押借款，失败还有后续。',
        '大户会来摊派，后期银子也有去处。',
      ]],
      ['家宅 · 后宅', [
        '宅斗暗涌：房头能结盟，宠爱、信任、怨气互相牵动，翻车会连锁出事。',
        '家学分诗礼、商贾、武勋、医道四道，满级解锁家族目标。',
        '月例可偏袒一方，子女另有养成线。',
        '分家三选一：长房承宗、诸子均分、别立旁支；旁支会缴供奉，也可能断供。',
        '五幕人物支线：正室交印或共治、宠妾安分或夺权、长子承宗或外放、庶女联姻或自立。',
      ]],
      ['皇城 · 朝局', [
        '新政、边患、储位三条五幕主线，同时只能推一条，中途要硬推或让步、主战或主和、中立或押宝。',
        '称帝分蓄势、布局、发难三步，成功后大赦、改元、封赏三选一。',
        '结局共七种：致仕荣归、权倾朝野、清流领袖、贬谪、身败名裂、九五之尊、满门抄斩。',
      ]],
      ['图鉴 · CG', [
        '后宅十五张、皇城七张，共二十二格，达成即解锁，主菜单「图鉴」翻看。',
      ]],
      ['体验修复', [
        '产业册重排，转让二次确认，投资后就地看收益。',
        '修复族谱卡死、连点推进一年卡死、家事页闪两次。',
        '广告入口统一写明「看广告」，不再误点。',
        '花园、偏厅、内库、正院红点会给明确待办。',
      ]],
    ];

    let y = 4;
    sections.forEach(([title, lines]) => {
      this.reportContent?.add(this.text(6, y, title, 15, C.highlight, '700'));
      y += 22;
      lines.forEach((line) => {
        // 项目符号单独画，不写进正文：Phaser 的 wordWrap 会把「· 」当成独立单词挤到单独一行。
        this.reportContent?.add(this.add.rectangle(9, y + 8, 3, 3, C.amber, 0.9));
        const paragraph = this.text(18, y, line, 12, C.ink);
        // 左边界 40+18、右边界 40+18+318=376，落在正文框 26–404 与遮罩 30–400 之内。
        paragraph.setWordWrapWidth(318, true);
        paragraph.setLineSpacing(4);
        this.reportContent?.add(paragraph);
        y += paragraph.height + 6;
      });
      y += 10;
    });

    const contentHeight = Math.max(viewportHeight, y + 6);
    this.reportMaxScroll = Math.max(0, contentHeight - viewportHeight);
    this.reportScroll = 0;
    this.reportHitArea = this.add.rectangle(
      215,
      viewportTop + viewportHeight / 2,
      370,
      viewportHeight,
      0x000000,
      0.001,
    ).setInteractive({ useHandCursor: false });
    this.reportHitArea.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.reportDragging = true;
      this.reportDragStartY = this.uiY(pointer);
      this.reportDragStartScroll = this.reportScroll;
    });
    this.reportHitArea.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.reportDragging) return;
      this.reportScroll = Phaser.Math.Clamp(
        this.reportDragStartScroll + this.reportDragStartY - this.uiY(pointer),
        0,
        this.reportMaxScroll,
      );
      if (this.reportContent) this.reportContent.y = viewportTop - this.reportScroll;
      if (this.reportScrollThumb) {
        this.reportScrollThumb.y = viewportTop
          + this.reportScroll / Math.max(1, this.reportMaxScroll) * (viewportHeight - 34)
          + 17;
      }
    });
    this.reportHitArea.on('pointerup', () => { this.reportDragging = false; });
    this.reportHitArea.on('pointerout', () => { this.reportDragging = false; });
    this.modal.add(this.reportHitArea);
    this.reportScrollThumb = this.add.rectangle(397, viewportTop + 17, 3, 34, C.amber, 0.75);
    this.reportScrollThumb.setAlpha(this.reportMaxScroll ? 0.8 : 0);
    this.modal.add(this.reportScrollThumb);
    this.modal.add(this.add.rectangle(215, viewportTop - 6, 370, 1, C.line, 0.8));
    this.modal.add(this.add.rectangle(215, viewportTop + viewportHeight + 6, 370, 1, C.line, 0.8));
  }

  private closeMainMenu(): void {
    this.killTweensInTree(this.mainMenuOverlay);
    this.mainMenuOverlay?.destroy(true);
    this.mainMenuOverlay = undefined;
    this.menuHiddenForModal = false;
    this.content.setVisible(true);
    this.setFrameVisible(true);
    this.tabButtons.forEach((button) => button.setInteractive({ useHandCursor: true }));
    this.requestBgm();
  }

  /**
   * 开局流程（五问引导 / 迎娶正室）中途退出：此时还没有正式家族，不落盘，
   * 状态清回初始后回主界面，旧存档原样保留。
   */
  private abortToMainMenu(): void {
    this.killTweensInTree(this.introOverlay);
    this.introOverlay?.destroy(true);
    this.introOverlay = undefined;
    this.introPanelLayer = undefined;
    this.destroyTutorialOverlay();
    this.closeModal();
    const adultAge = this.state.adultAge;
    this.state = cloneValue(initialState);
    this.state.adultAge = adultAge;
    this.progressStarted = false;
    this.renderMainMenu();
  }

  private async startNewGame(): Promise<void> {
    if (!this.durableRecoveryReady) {
      this.showToast('正在检查设备备份，请稍候。');
      void this.durableRecoveryPromise?.then(() => this.startNewGame());
      return;
    }
    if (this.cloudLoadPending) return;
    this.cloudLoadPending = true;
    try {
      if (this.readSave()) {
        this.openNewGameConfirm();
        return;
      }
      const cloud = await this.readCloudSave();
      if (cloud) {
        this.restorePrimarySave(cloud.raw);
        this.openNewGameConfirm();
        return;
      }
      if (this.cloudReadError) {
        this.showToast('云端存档读取失败，请稍后重试。');
        return;
      }
      this.ensureAssetsThen(['bg-opening'], () => this.beginNewGame());
    } finally {
      this.cloudLoadPending = false;
    }
  }

  private openNewGameConfirm(): void {
    this.notePage(`openNewGameConfirm()`, () => this.openNewGameConfirm());
    const slotsFull = [1, 2, 3].every((n) => this.readSlot(n) !== null);
    const extra = CLOUD_ONLY_PROGRESS
      ? '\n\n当前为云端测试模式，本机存档槽已禁用，进度只保存到云端。'
      : slotsFull
        ? '\n\n三个存档位皆满，新家族日后存谱，将覆盖保存最久的那一档。'
        : '';
    this.openModal('开始新游戏', '检测到已有家族存档，开始新游戏会另立门户。');
    const slotHint = CLOUD_ONLY_PROGRESS
      ? '当前云端存档会保留，重新开局后请使用云端保存。'
      : '旧家族也可在「设置 · 存档挡位」中留存或读回。';
    this.modal?.add(this.text(40, 150, `确定另开新家族吗？\n新家族迎娶正室后才会覆盖旧档，中途退出旧家族仍在。\n${slotHint}${extra}`, 15, C.ink));
    const btnY = slotsFull ? 470 : 360;
    this.modal?.add(this.button(125, btnY, '取消', () => {
      this.closeModal();
      this.renderMainMenu();
    }, C.panelRaised, 150, 50));
    this.modal?.add(this.button(305, btnY, '确定另开', () => {
      this.ensureAssets(['bg-opening'], () => this.beginNewGame());
    }, C.clay, 150, 50));
  }

  private beginNewGame(): void {
    if (!this.hasAsset('bg-opening')) {
      this.ensureAssets(['bg-opening'], () => this.beginNewGame());
      return;
    }
    // 旧档先留着：五问与迎娶正室都还没落盘，玩家若在引导中途退出，
    // 立刻删档会让旧家族凭空消失。新家族迎娶正室时的 persistState() 会覆盖旧档。
    this.progressStarted = false;
    // 主菜单里改过的成年年龄属于开局设置，要跟着新家族走
    const adultAge = this.state.adultAge;
    this.state = cloneValue(initialState);
    this.state.adultAge = adultAge;
    this.state.fateSalt = Math.floor(Math.random() * 100000);
    this.closeModal();
    // Mount the opening image while the main-menu art is still alive. The
    // following synchronous removal of the menu then has no blank frame.
    this.setSceneBackground('bg-opening');
    this.closeMainMenu();
    // 开局资源已就绪，避免上一步的加载提示盖住第一步引导按钮。
    this.killTweensInTree(this.toast);
    this.toast?.destroy();
    this.toast = undefined;
    this.renderIntroOverlay(0);
  }

  private async continueGame(): Promise<void> {
    if (!this.durableRecoveryReady) {
      this.showToast('正在检查设备备份，请稍候。');
      void this.durableRecoveryPromise?.then(() => this.continueGame());
      return;
    }
    if (this.cloudLoadPending) return;
    this.cloudLoadPending = true;
    try {
      if (this.canUseCloudProgress()) this.showToast('正在读取最新家族进度...');
      const snapshot = await this.resolveLatestSave();
      const raw = snapshot?.raw;
      if (!raw) {
        this.showToast(this.cloudReadError ?? '还没有家族存档，请先点击开始传承。');
        return;
      }
      this.state = decodeFamilyState(raw).state;
      const updateGift = this.claimUpdateGift();
      this.lastPromptedReturnHookId = undefined;
      const offlineIncome = applyOfflineIncome(this.state, Date.now() - (this.state.lastSavedAt ?? Date.now()));
      if (updateGift.changed) this.persistState(true);
      // 已有结局待展示时不需要先加载经营页资源，直接进结局页。
      const requiredAssets = this.state.ending || this.state.successEnding
        ? []
        : this.state.introComplete
          ? this.contentAssetKeys()
          : ['bg-opening'];
      // 用 ensureAssetsThen：这一批资源加载期间 renderContent 会刷新资源代，
      // 旧写法会把「进入游戏」的回调当成过期请求丢掉，玩家点了继续却停在主菜单。
      this.ensureAssetsThen(requiredAssets, () => {
        if (!this.state.ending && !this.state.successEnding) {
          const nextBackground = !this.state.introComplete
            ? 'bg-opening'
            : this.state.selectedTab === 'industry'
              ? 'bg-industry'
              : this.state.selectedTab === 'events'
                ? 'bg-events'
                : 'bg-family';
          // Prepare the next background before removing the main-menu art so
          // returning players do not see the scene fill during the swap.
          this.setSceneBackground(nextBackground);
        }
        this.closeMainMenu();
        if (this.state.ending) {
          this.showEnding(this.state.ending);
          this.persistState();
          return;
        }
        // 上次挂着未确认的成功结局：先补展示，避免读档直接进经营页后再也看不到。
        if (this.state.successEnding) {
          this.showEnding(this.state.successEnding);
          this.persistState();
          return;
        }
        if (!this.state.introComplete) {
          this.renderIntroOverlay(0);
          this.showToast('存档尚未完成开局引导，将从引导开始继续。');
        } else {
          this.renderContent();
          const giftToast = this.updateGiftToast(updateGift);
          const messages = [
            offlineIncome ? `已继续第${this.state.year}年的家族经营，离线净得 ${offlineIncome} 银钱。` : `已继续第${this.state.year}年的家族经营。`,
            ...(giftToast ? [giftToast] : []),
          ];
          this.showToast(messages.join(' '));
        }
        this.persistState();
      });
    } catch {
      this.showToast('家族存档格式损坏，无法继续。');
    } finally {
      this.cloudLoadPending = false;
    }
  }

  private async openSavedGenealogy(): Promise<void> {
    if (!this.durableRecoveryReady) {
      this.showToast('正在检查设备备份，请稍候。');
      void this.durableRecoveryPromise?.then(() => this.openSavedGenealogy());
      return;
    }
    if (this.cloudLoadPending) return;
    this.cloudLoadPending = true;
    try {
      if (this.canUseCloudProgress()) this.showToast('正在读取最新家族族谱...');
      const snapshot = await this.resolveLatestSave();
      const raw = snapshot?.raw;
      if (!raw) {
        this.showToast(this.cloudReadError ?? '还没有家族族谱，请先点击开始传承。');
        return;
      }
      const decoded = decodeFamilyState(raw);
      this.state = decoded.state;
      this.upgradeSaveIfNeeded(raw, decoded);
      const updateGift = this.claimUpdateGift();
      const offlineIncome = applyOfflineIncome(this.state, Date.now() - (this.state.lastSavedAt ?? Date.now()));
      if (updateGift.changed) this.persistState(true);
      /**
       * 顺序至关重要：先把游戏页画出来，再加载族谱底图，最后立刻挂弹窗。
       * 旧版把 bg-genealogy 和页面资源塞在同一批里预载，回调里 renderContent() 会按页签
       * 重设背景并回收「当前页面用不到的纹理」，刚下好的族谱底图会被当场删掉，
       * openGenealogyModal 于是又去加载一轮，配合过期的资源代直接变成「点了没反应」。
       */
      const enterGenealogy = (): void => {
        // 玩家在这几百毫秒里已经离开主菜单就不该再抢界面。
        if (!this.mainMenuOverlay) return;
        this.closeMainMenu();
        this.renderContent();
        this.setSceneBackground('bg-genealogy');
        const openModalNow = (): void => {
          // 主菜单点开的族谱，关闭后应回到主菜单，而不是留在游戏主界面。
          this.openGenealogyModal(0, () => this.renderMainMenu());
          const giftToast = this.updateGiftToast(updateGift);
          const messages = [
            ...(offlineIncome ? [`已打开第${this.state.year}年的族谱，离线净得 ${offlineIncome} 银钱。`] : []),
            ...(giftToast ? [giftToast] : []),
          ];
          if (messages.length) this.showToast(messages.join(' '));
        };
        if (this.hasAsset('bg-genealogy')) openModalNow();
        else this.ensureAssetsThen(['bg-genealogy'], openModalNow, 0, '正在加载族谱底图，请稍候。');
      };
      this.ensureAssetsThen(this.contentAssetKeys(), enterGenealogy, 0, '正在准备族谱资源，请稍候。');
    } catch {
      this.showToast('家族存档格式损坏，无法打开族谱。');
    } finally {
      this.cloudLoadPending = false;
    }
  }

  private openMenuSettings(): void {
    this.notePage(`openMenuSettings()`, () => this.openMenuSettings());
    this.openModal('设置', '成年之礼、存档挡位与声韵，皆在此处。');
    // 分区面板：半透明深青底 + 细边框 + 顶部暖金细线
    const sectionPanel = (centerY: number, h: number, border: number, borderAlpha: number): void => {
      this.modal?.add(this.add.rectangle(215, centerY, 382, h, C.panel, 0.66)
        .setStrokeStyle(1, border, borderAlpha));
      this.modal?.add(this.add.rectangle(215, centerY - h / 2 + 3, 300, 1.5, C.amber, 0.4));
    };
    const sectionTitle = (titleY: number, label: string, hint: string, accent: number): void => {
      this.modal?.add(this.add.rectangle(34, titleY + 8, 3, 16, accent).setOrigin(0.5));
      this.modal?.add(this.text(44, titleY, label, 15, C.ink, '700'));
      if (hint) this.modal?.add(this.text(390, titleY + 3, hint, 11, C.muted).setOrigin(1, 0));
    };

    // ===== 分区一：成年年龄 =====
    // 分区标题排在面板上方的留白里，否则会压在面板边框与顶部金线上
    sectionTitle(134, '成年年龄', '影响婚配·科举·分工·继承', C.clay);
    sectionPanel(190, 74, C.clay, 0.6);
    const ages: Array<16 | 18 | 20> = [16, 18, 20];
    ages.forEach((age, i) => {
      const selected = this.state.adultAge === age;
      this.modal?.add(this.button(85 + i * 130, 190, `${age} 岁`,
        () => this.setAdultAge(age), selected ? C.jade : C.panelRaised, 110, 42));
    });

    // ===== 分区二：族谱存档 =====
    sectionTitle(260, '族谱存档', CLOUD_ONLY_PROGRESS ? '云端测试模式' : '前两档免费 · 第三档看广告解锁', C.jade);
    sectionPanel(396, 228, C.jade, 0.5);
    if (CLOUD_ONLY_PROGRESS) {
      this.modal?.add(this.text(42, 350, '本机存档槽已禁用', 16, C.ink, '700'));
      this.modal?.add(this.text(42, 390, '保存与读取统一使用当前 Lamps 云端进度。', 14, C.muted));
      this.modal?.add(this.text(42, 430, '请在平台容器内测试刷新、退出后重新进入。', 14, C.muted));
    } else {
      for (let n = 1; n <= 3; n += 1) {
        const rowY = 324 + (n - 1) * 72;
        if (!this.slotUnlocked(n)) {
          this.modal?.add(this.add.rectangle(215, rowY, 366, 60, C.panelRaised, 0.4)
            .setStrokeStyle(1, C.line, 0.3));
          this.modal?.add(this.text(42, rowY - 22, `第 ${n} 档`, 14, C.muted, '700'));
          this.modal?.add(this.text(42, rowY + 4, '未解锁 · 看广告开启此档', 13, C.muted));
          this.modal?.add(this.button(318, rowY, '看广告解锁', () => this.unlockSlot(n), C.amber, 120, 42));
          continue;
        }
        const slot = this.readSlot(n);
        this.modal?.add(this.add.rectangle(215, rowY, 366, 60, C.panelRaised, slot ? 0.72 : 0.4)
          .setStrokeStyle(1, C.line, slot ? 0.55 : 0.3));
        this.modal?.add(this.text(42, rowY - 22, `第 ${n} 档`, 14, C.amber, '700'));
        this.modal?.add(this.text(42, rowY + 4, slot ? `第${slot.year}年 · 家主${slot.headName || '—'}` : '空槽 · 尚未存谱',
          13, slot ? C.ink : C.muted));
        this.modal?.add(this.button(296, rowY, '存', () => this.confirmSlotSave(n), C.jade, 52, 42));
        this.modal?.add(this.button(356, rowY, '取', () => this.confirmSlotLoad(n), C.amber, 52, 42));
      }
      // 这句说明压在存档面板底边上：改成单行短句并下移到面板外，避免和下一节标题挤在一起。
      const slotNote = this.text(42, 514, '云端只合并本机存档档位，不会把不同家族资源相加。', 11, C.muted);
      slotNote.setWordWrapWidth(350, true);
      this.modal?.add(slotNote);
    }

    // ===== 分区三：声韵开关 =====
    sectionTitle(542, '声韵开关', '', C.amber);
    sectionPanel(605, 74, C.amber, 0.5);
    this.modal?.add(this.button(130, 605, this.sfxEnabled() ? '音效：开' : '音效：关',
      () => this.toggleSfx(), this.sfxEnabled() ? C.amber : C.panelRaised, 150, 44));
    this.modal?.add(this.button(300, 605, this.bgmEnabled() ? '乐曲：开' : '乐曲：关',
      () => this.toggleBgm(), this.bgmEnabled() ? C.jade : C.panelRaised, 150, 44));

    if (this.state.introComplete) {
      this.modal?.add(this.button(75, 684, '重学引导', () => this.replayTutorial(), C.panelRaised, 112, 40));
      this.modal?.add(this.button(215, 684, '势力榜', () => this.openInfluenceLeaderboard(), C.jade, 112, 40));
      this.modal?.add(this.button(355, 684, '返回主界面', () => {
        this.closeModal();
        this.renderMainMenu();
      }, C.jade, 112, 40));
    } else {
      // 开局五问尚未完成时不显示经营引导入口。
      this.modal?.add(this.button(215, 684, '返回主界面', () => {
        this.closeModal();
        this.renderMainMenu();
      }, C.jade, 240, 48));
    }
  }

  private lampsLeaderboardApi(): LampsLeaderboardApi | undefined {
    if (typeof window === 'undefined') return undefined;
    return (window as unknown as { LampsPlatform?: LampsLeaderboardApi }).LampsPlatform;
  }

  private async submitInfluenceScore(): Promise<LampsLeaderboardResponse | null> {
    const api = this.lampsLeaderboardApi();
    if (!api?.submitLeaderboardScore) return null;
    const score = Math.max(0, Math.trunc(Number(this.state.influence) || 0));
    try {
      return await api.submitLeaderboardScore(score);
    } catch (error) {
      console.warn('[leaderboard] submit influence failed:', error);
      return { ok: false, message: '排行榜暂不可用', data: null };
    }
  }

  private static readonly CG_UNLOCK_KEY = 'zu-zong-cg-unlocked';

  /**
   * 图鉴解锁以存档为准（随云存档同步，换设备不清零）。
   * 旧版本单独写在 localStorage 里的记录只作为本地兜底：读的时候取并集，
   * 下次 unlockCg / 落盘时自动并入 state.cgUnlocked。
   */
  private cgUnlockedKeys(): string[] {
    const keys = new Set<string>(
      Array.isArray(this.state.cgUnlocked) ? this.state.cgUnlocked.filter((key) => /^CE([1-9]|1[0-2])$/.test(key)) : [],
    );
    try {
      const raw = localStorage.getItem(FamilyScene.CG_UNLOCK_KEY);
      if (!raw) return [...keys];
      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) {
        arr.forEach((k: unknown) => {
          if (typeof k === 'string' && /^CE([1-9]|1[0-2])$/.test(k)) keys.add(k);
        });
      }
    } catch {
      // 本地兜底读不到就算了，存档里的解锁记录仍然有效。
    }
    return [...keys];
  }

  private unlockCg(ending: string): void {
    if (!/^CE([1-9]|1[0-2])$/.test(ending)) return;
    const keys = new Set(this.cgUnlockedKeys());
    if (!keys.has(ending)) {
      keys.add(ending);
      // 主记录进存档（本地 + 云）；localStorage 仅作离线兜底镜像。
      this.state.cgUnlocked = [...keys];
      this.state.cgYears = { ...(this.state.cgYears ?? {}), [ending]: this.state.year };
      this.persistState();
    }
    try {
      localStorage.setItem(FamilyScene.CG_UNLOCK_KEY, JSON.stringify([...keys]));
    } catch {
      // 存储不可用时仅本次会话内画廊照常展示，不阻断结局流程。
    }
  }

  /** 后宅 CG 声明式解锁：直接从当前游戏状态推导，达成即解锁（家学满级 / 分家方案 / 支线终局）。 */
  private hhUnlockedKeys(): string[] {
    const h = this.state.household;
    if (!h) return [];
    const keys: string[] = [];
    const sp = h.stylePoints ?? {};
    if ((sp['诗礼'] ?? 0) >= 300) keys.push('HH1');
    if ((sp['商贾'] ?? 0) >= 300) keys.push('HH2');
    if ((sp['武勋'] ?? 0) >= 300) keys.push('HH3');
    if ((sp['医道'] ?? 0) >= 300) keys.push('HH4');
    for (const b of h.branchFamilies ?? []) {
      if (b.splitType === 'eldest') keys.push('HH5');
      else if (b.splitType === 'equal') keys.push('HH6');
      else if (b.splitType === 'branch') keys.push('HH7');
    }
    const endings = h.storyEnding ?? {};
    const steps = h.storyStep ?? {};
    for (const m of this.state.members) {
      const idStr = String(m.id);
      if ((steps[idStr] ?? 0) < 5) continue;
      if (m.householdRole === '正室') keys.push(endings[idStr] === '共治' ? 'HH9' : 'HH8');
      else if (m.householdRole === '妾室') keys.push(endings[idStr] === '夺权' ? 'HH11' : 'HH10');
      else if (m.gender === '男') keys.push(endings[idStr] === '外放' ? 'HH13' : 'HH12');
      else keys.push(endings[idStr] === '自立' ? 'HH15' : 'HH14');
    }
    return [...new Set(keys)];
  }

  private openCgGallery(): void {
    const unlocked = [...this.cgUnlockedKeys(), ...this.hhUnlockedKeys()];
    // 只加载已解锁的 CG，未解锁的不下载，首屏也不加载。
    this.ensureAssets(
      unlocked.map((id) => `cg-${id}`),
      () => this.renderCgGallery(unlocked),
      '正在打开图鉴…',
      true,
    );
  }

  private switchCgTab(tab: 'court' | 'household', unlocked: string[]): void {
    this.cgTab = tab;
    if (tab === 'court') this.cgHouseholdPage = 0;
    this.renderCgGallery(unlocked);
  }

  private renderCgGallery(unlocked: string[]): void {
    this.closeModal();
    this.cgGalleryOverlay?.destroy(true);
    this.cgGalleryOverlay = this.add.container(0, 0).setDepth(60);
    // 所有界面必须挂进 HiDPI 根容器，否则 390 坐标会落在物理像素坐标系里、缩在左上角。
    this.mountRoot(this.cgGalleryOverlay);
    const overlay = this.cgGalleryOverlay;
    // 遮罩必须按「设计画布」铺满，不能写 390×844：
    // 设计坐标是 430 宽、高度随宿主比例在 840–1040 之间浮动，写死小一圈会
    // 让底部主菜单的「继续家业 / 家族谱」从面板下方透出来，看起来像两个界面叠在一起。
    // 这里改成满屏半透明压暗 + 可点击拦截，图鉴是独立全屏页，不再让背景抢视线。
    const galleryBlocker = this.add.rectangle(
      FamilyScene.DESIGN_W / 2,
      FamilyScene.DESIGN_H / 2,
      FamilyScene.DESIGN_W,
      FamilyScene.DESIGN_H,
      0x000000,
      0.62,
    )
      .setInteractive({ useHandCursor: false });
    overlay.add(galleryBlocker);
    // 面板按内容实际范围 22–812 排版：标题 58、页签 122、网格到 704、翻页 740、关闭 780。
    // 面板底边留到 812，避免最后一行标题被面板边缘切掉。
    overlay.add(this.add.rectangle(215, 417, 384, 790, C.panel, 0.97).setStrokeStyle(2, C.amber, 0.8));
    overlay.add(this.add.rectangle(215, 22, 344, 1.5, C.amber, 0.4));
    overlay.add(this.text(215, 58, 'CG 图鉴', 20, C.amber, '700').setOrigin(0.5));
    overlay.add(this.text(215, 90, '达成皇城结局与后宅大事后解锁画卷', 11, C.muted).setOrigin(0.5));
    const tabCourt = this.button(140, 122, '皇城结局', () => this.switchCgTab('court', unlocked), this.cgTab === 'court' ? C.amber : C.panelRaised, 118, 30);
    const tabHH = this.button(290, 122, '后宅画卷', () => this.switchCgTab('household', unlocked), this.cgTab === 'household' ? C.amber : C.panelRaised, 118, 30);
    overlay.add(tabCourt);
    overlay.add(tabHH);
    // 皇城结局 + 里程碑共 12 张、后宅 15 张，都超过一屏 9 格，统一走 3 列分页网格。
    const courtItems: Array<[string, string]> = [
      ['CE1', '致仕荣归'], ['CE2', '权倾朝野'], ['CE3', '清流领袖'],
      ['CE4', '贬谪'], ['CE5', '身败名裂'], ['CE6', '九五之尊'], ['CE7', '满门抄斩'],
      ['CE8', '新政里程碑'], ['CE9', '边患里程碑'], ['CE10', '储位里程碑'],
      ['CE11', '登基大典'], ['CE12', '京营夜巡'],
    ];
    const householdItems: Array<[string, string]> = [
      ['HH1', '诗礼传家'], ['HH2', '陶朱之风'], ['HH3', '将门虎子'], ['HH4', '杏林春暖'], ['HH5', '长房承宗'],
      ['HH6', '诸子均分'], ['HH7', '别立旁支'], ['HH8', '交印归权'], ['HH9', '共治后宅'], ['HH10', '收敛锋芒'],
      ['HH11', '宠妾夺权'], ['HH12', '长子承宗'], ['HH13', '长子外放'], ['HH14', '庶女联姻'], ['HH15', '庶女自立'],
    ];
    const items = this.cgTab === 'court' ? courtItems : householdItems;
    const page = this.cgTab === 'court' ? this.cgCourtPage : this.cgHouseholdPage;
    const setPage = (next: number) => {
      if (this.cgTab === 'court') this.cgCourtPage = next;
      else this.cgHouseholdPage = next;
    };
    const pageSize = 9;
    const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
    const safePage = page >= pageCount ? 0 : page;
    if (safePage !== page) setPage(0);
    const pageItems = items.slice(safePage * pageSize, (safePage + 1) * pageSize);
    // 缩略图 90×160（保持 780:1386 原图比例），行距 188：
    // 行距必须 ≥ 缩略图高 + 标题高度 + 上下留白，否则标题会被下一行图片压住。
    // 标题与解锁年份合成一行（原先分两行时，年份会被下一行缩略图覆盖）。
    const colX = [95, 215, 335];
    const thumbW = 90;
    const thumbH = 160;
    const rowGap = 188;
    pageItems.forEach(([id, name], index) => {
      const col = index % 3;
      const row = Math.floor(index / 3);
      const x = colX[col];
      const y = 232 + row * rowGap;
      const isUnlocked = unlocked.includes(id);
      const hasTexture = isUnlocked && this.hasAsset(`cg-${id}`);
      overlay.add(this.add.rectangle(x, y, thumbW, thumbH, C.panel, 0.96).setStrokeStyle(1.5, C.amber, 0.55));
      if (hasTexture) {
        const img = this.add.image(x, y, `cg-${id}`).setOrigin(0.5);
        img.setCrop(0, 0, 780, 1386);
        img.setDisplaySize(thumbW, thumbH);
        img.setInteractive({ useHandCursor: true });
        img.on('pointerdown', () => this.openCgViewer(id, name));
        overlay.add(img);
      } else {
        // 未解锁只画一行「未解锁」，名字统一放在缩略图下方的标题位（显示？？？），
        // 否则一张空卡上会叠出三条占位文案。
        overlay.add(this.text(x, y, isUnlocked ? '加载失败' : '未解锁', 13, C.muted, '700').setOrigin(0.5));
        if (isUnlocked) overlay.add(this.text(x, y + 20, '请稍后重试', 12, C.muted).setOrigin(0.5));
      }
      // 画廊增强：标题后缀标注解锁年份（老档没有记录就只显示名字），帮助玩家回看家族代际。
      const unlockYear = this.state.cgYears?.[id];
      const yearSuffix = isUnlocked && Number.isFinite(unlockYear) ? ` · ${unlockYear}年` : '';
      // 未解锁的画卷不能剧透名字（「九五之尊」「满门抄斩」这类本身就是结局提示）。
      const cardTitle = isUnlocked ? `${name}${yearSuffix}` : '？？？';
      overlay.add(this.text(x, y + thumbH / 2 + 16, cardTitle, 12, isUnlocked ? C.ink : C.muted, '600').setOrigin(0.5));
    });
    // 翻页控件：上一页 / 页码 / 下一页，边界页按钮置灰且不响应。
    if (pageCount > 1) {
      const canPrev = safePage > 0;
      const canNext = safePage < pageCount - 1;
      overlay.add(this.button(
        105, 740, '上一页',
        canPrev ? () => { setPage(safePage - 1); this.renderCgGallery(unlocked); } : (() => {}),
        canPrev ? C.panelRaised : C.panel, 84, 28,
      ));
      overlay.add(this.text(215, 740, `第 ${safePage + 1}/${pageCount} 页`, 12, C.amber, '700').setOrigin(0.5));
      overlay.add(this.button(
        325, 740, '下一页',
        canNext ? () => { setPage(safePage + 1); this.renderCgGallery(unlocked); } : (() => {}),
        canNext ? C.panelRaised : C.panel, 84, 28,
      ));
    }
    overlay.add(this.button(215, 780, '关闭', () => this.closeCgGallery(), C.panelRaised, 140, 38));
  }

  private openCgViewer(id: string, name: string): void {
    // 查看器浮在画廊之上：不销毁画廊容器，关闭后直接回到图鉴网格。
    this.cgViewerOverlay?.destroy(true);
    this.cgViewerOverlay = this.add.container(0, 0).setDepth(61);
    this.mountRoot(this.cgViewerOverlay);
    const overlay = this.cgViewerOverlay;
    // 设计画布宽度是 DESIGN_W（430），按 390 排版会让遮罩与图片整体左移、右侧露出主界面。
    const W = FamilyScene.DESIGN_W;
    const H = FamilyScene.DESIGN_H;
    const dim = this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.9)
      .setInteractive({ useHandCursor: false });
    dim.on('pointerdown', () => this.closeCgViewer());
    overlay.add(dim);
    overlay.add(this.text(W / 2, 22, name, 18, C.amber, '700').setOrigin(0.5));
    if (this.hasAsset(`cg-${id}`)) {
      // 9:16 竖图按画布整宽铺满，上下居中展示，完整可见不变形。
      const img = this.add.image(W / 2, H / 2, `cg-${id}`).setOrigin(0.5);
      img.setCrop(0, 0, 780, 1386);
      img.setDisplaySize(W, (W * 16) / 9);
      overlay.add(img);
    } else {
      overlay.add(this.text(W / 2, H / 2, '画卷加载失败，请稍后重试。', 13, C.muted).setOrigin(0.5));
    }
    overlay.add(this.button(W - 40, 44, '✕', () => this.closeCgViewer(), C.panelRaised, 40, 34));
  }

  private closeCgGallery(): void {
    this.cgGalleryOverlay?.destroy(true);
    this.cgGalleryOverlay = undefined;
    // 离开图鉴后回收本轮下载的 CG 纹理，主菜单首屏不再占用内存。
    this.reclaimUnusedAssets(false);
  }

  private closeCgViewer(): void {
    this.cgViewerOverlay?.destroy(true);
    this.cgViewerOverlay = undefined;
  }

  private openInfluenceLeaderboard(): void {
    this.notePage(`openInfluenceLeaderboard()`, () => this.openInfluenceLeaderboard());
    this.openModal('势力榜', '家族势力越高，排名越靠前。');
    this.modalBackAction = () => this.openMenuSettings();
    const requestId = ++this.leaderboardRequestId;
    const panelTop = this.modalContentTop + 8;
    const panelH = Math.max(420, Math.min(620, FamilyScene.DESIGN_H - panelTop - 28));
    const viewportTop = panelTop + 76;
    const viewportHeight = panelH - 96;
    const currentScore = Math.max(0, Math.trunc(Number(this.state.influence) || 0));

    this.modal?.add(this.add.rectangle(215, panelTop + panelH / 2, 380, panelH, C.panel, 0.97)
      .setStrokeStyle(2, C.amber, 0.68));
    this.modal?.add(this.text(42, panelTop + 18, `当前势力 ${currentScore}`, 16, C.jade, '700'));
    const myRankText = this.text(388, panelTop + 18, '正在读取...', 12, C.muted, '700').setOrigin(1, 0);
    this.modal?.add(myRankText);
    const statusText = this.text(42, panelTop + 47, '正在读取榜单...', 12, C.muted);
    this.modal?.add(statusText);

    const loadLeaderboard = async (): Promise<void> => {
      const submitted = await this.submitInfluenceScore();
      if (requestId !== this.leaderboardRequestId || !this.modal) return;
      const api = this.lampsLeaderboardApi();
      if (!api?.getLeaderboard) {
        statusText.setText('排行榜暂不可用');
        myRankText.setText('暂未上榜');
        this.renderInfluenceLeaderboardRows(viewportTop, viewportHeight, []);
        return;
      }

      const minePromise = api.getMyLeaderboardRecord
        ? api.getMyLeaderboardRecord()
        : Promise.resolve<LampsLeaderboardResponse>({ ok: false, message: '暂无排名', data: null });
      const [board, mine] = await Promise.all([api.getLeaderboard(), minePromise]);
      if (requestId !== this.leaderboardRequestId || !this.modal) return;

      const list = board.ok === true && Array.isArray(board.data?.list)
        ? board.data.list
        : [];
      const record = mine.ok === true ? mine.data?.record ?? null : null;
      if (record && Number.isFinite(Number(record.rank))) {
        myRankText.setText(`我的排名 第 ${Math.trunc(Number(record.rank))} 名`);
      } else {
        myRankText.setText('暂未上榜');
      }
      if (submitted?.ok === false) {
        statusText.setText(submitted.message || '排行榜暂不可用');
      } else if (board.ok !== true) {
        statusText.setText(board.message || '排行榜暂时无法读取');
      } else {
        statusText.destroy();
      }
      this.renderInfluenceLeaderboardRows(viewportTop, viewportHeight, list);
    };

    void loadLeaderboard().catch((error) => {
      if (requestId !== this.leaderboardRequestId || !this.modal) return;
      console.warn('[leaderboard] load influence leaderboard failed:', error);
      statusText.setText('排行榜暂时无法读取');
      myRankText.setText('暂未上榜');
      this.renderInfluenceLeaderboardRows(viewportTop, viewportHeight, []);
    });
  }

  private renderInfluenceLeaderboardRows(
    viewportTop: number,
    viewportHeight: number,
    entries: LampsLeaderboardEntry[],
  ): void {
    if (!this.modal) return;
    this.reportContent = this.add.container(40, viewportTop);
    this.modal.add(this.reportContent);
    this.reportMaskShape = this.add.graphics().setVisible(false);
    this.reportMaskShape.fillStyle(0xffffff, 1);
    this.reportMaskShape.fillRect(30 * this.dpr, viewportTop * this.dpr, 370 * this.dpr, viewportHeight * this.dpr);
    this.reportContent.setMask(this.reportMaskShape.createGeometryMask());
    this.reportContent.setDepth(5);
    this.reportContent.add(this.text(8, 0, '排名', 12, C.muted, '700'));
    this.reportContent.add(this.text(65, 0, '玩家', 12, C.muted, '700'));
    this.reportContent.add(this.text(340, 0, '势力', 12, C.muted, '700').setOrigin(1, 0));

    let y = 25;
    const rows = entries.slice(0, 50);
    if (!rows.length) {
      this.reportContent.add(this.text(8, y + 12, '暂无上榜记录。', 15, C.muted));
      y += 48;
    } else {
      rows.forEach((entry, index) => {
        const rankValue = Number(entry.rank);
        const scoreValue = Number(entry.score);
        const rank = Number.isFinite(rankValue) ? Math.trunc(rankValue) : index + 1;
        const score = Number.isFinite(scoreValue) ? Math.trunc(scoreValue) : 0;
        const rawName = typeof entry.nickname === 'string' ? entry.nickname.trim() : '';
        const name = rawName
          ? (rawName.length > 10 ? `${rawName.slice(0, 9)}...` : rawName)
          : '匿名玩家';
        const isCurrentUser = entry.isCurrentUser === true;
        const row = this.add.rectangle(
          175,
          y + 19,
          350,
          38,
          isCurrentUser ? C.jade : C.panelRaised,
          isCurrentUser ? 0.28 : 0.42,
        ).setStrokeStyle(1, isCurrentUser ? C.jade : C.line, isCurrentUser ? 0.7 : 0.28);
        this.reportContent?.add(row);
        this.reportContent?.add(this.text(8, y + 9, `${rank}`, 14, isCurrentUser ? C.highlight : C.ink, '700'));
        this.reportContent?.add(this.text(65, y + 9, name, 14, isCurrentUser ? C.highlight : C.ink, '700'));
        this.reportContent?.add(this.text(340, y + 9, `${score}`, 14, isCurrentUser ? C.highlight : C.jade, '700').setOrigin(1, 0));
        y += 44;
      });
    }

    const contentHeight = Math.max(viewportHeight, y + 12);
    this.reportMaxScroll = Math.max(0, contentHeight - viewportHeight);
    this.reportScroll = 0;
    this.reportHitArea = this.add.rectangle(
      215,
      viewportTop + viewportHeight / 2,
      370,
      viewportHeight,
      0x000000,
      0.001,
    ).setInteractive({ useHandCursor: false });
    this.reportHitArea.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.reportDragging = true;
      this.reportDragStartY = this.uiY(pointer);
      this.reportDragStartScroll = this.reportScroll;
    });
    this.reportHitArea.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.reportDragging) return;
      this.reportScroll = Phaser.Math.Clamp(
        this.reportDragStartScroll + this.reportDragStartY - this.uiY(pointer),
        0,
        this.reportMaxScroll,
      );
      if (this.reportContent) this.reportContent.y = viewportTop - this.reportScroll;
      if (this.reportScrollThumb) {
        this.reportScrollThumb.y = viewportTop
          + this.reportScroll / Math.max(1, this.reportMaxScroll) * (viewportHeight - 34)
          + 17;
      }
    });
    this.reportHitArea.on('pointerup', () => { this.reportDragging = false; });
    this.reportHitArea.on('pointerout', () => { this.reportDragging = false; });
    this.modal.add(this.reportHitArea);
    this.reportScrollThumb = this.add.rectangle(397, viewportTop + 17, 3, 34, C.amber, 0.75);
    this.reportScrollThumb.setAlpha(this.reportMaxScroll ? 0.8 : 0);
    this.modal.add(this.reportScrollThumb);
    this.modal.add(this.add.rectangle(215, viewportTop - 4, 370, 1, C.line, 0.8));
    this.modal.add(this.add.rectangle(215, viewportTop + viewportHeight + 4, 370, 1, C.line, 0.8));
  }

  private setAdultAge(age: 16 | 18 | 20): void {
    // 主菜单里改的只是开局设置：此时既不能凭空写出一份存档，也不能把玩家直接拽进游戏画面
    if (this.mainMenuOverlay) {
      const hasFamily = Boolean(this.readSave());
      this.state.adultAge = age;
      if (hasFamily) this.persistState();
      this.closeModal();
      this.openMenuSettings();
      // 提示要等设置面板重开后再弹，否则会被 openModal 的清理吞掉
      this.showToast(hasFamily ? `已设置为 ${age} 岁成年。` : `已设置为 ${age} 岁成年，开局后生效。`);
      return;
    }
    this.state.adultAge = age;
    this.state.eventHistory.unshift(`第${this.state.year}年，家族将成年礼年龄定为 ${age} 岁。`);
    this.persistState();
    this.showToast(`已设置为 ${age} 岁成年。`);
    this.closeModal();
    this.renderContent();
  }

  private toggleSfx(): void {
    const next = !this.sfxEnabled();
    try { localStorage.setItem('sfx-enabled', next ? '1' : '0'); } catch { /* storage unavailable */ }
    if (next) this.sfx('confirm', 0.45);
    this.closeModal();
    this.openMenuSettings();
    this.showToast(next ? '音效已开启。' : '音效已关闭。');
  }

  private toggleBgm(): void {
    const next = !this.bgmEnabled();
    try { localStorage.setItem('bgm-enabled', next ? '1' : '0'); } catch { /* storage unavailable */ }
    if (next) {
      this.startBgm();
      this.requestBgm();
    } else {
      this.stopBgm();
    }
    this.closeModal();
    this.openMenuSettings();
    this.showToast(next ? '乐曲已开启。' : '乐曲已关闭。');
  }

  private renderFamily(initialScroll = 0): void {
    const head = currentHead(this.state);
    // Keep the summary card below the fixed tab strip. The content container
    // starts at y=62, so this leaves a deliberate visual gap after the tabs.
    const cardHeight = 118;
    const cardCenterY = 260;
    const cardTop = cardCenterY - cardHeight / 2;
    const cardBottom = cardTop + cardHeight;
    const cardShadow = this.add.rectangle(215, cardCenterY + 5, 382, cardHeight, 0x08110f, 0.72);
    const card = this.add.rectangle(215, cardCenterY, 382, cardHeight, C.panelRaised, 0.96)
      .setStrokeStyle(1.5, C.amber, 0.72);
    const cardInner = this.add.rectangle(215, cardCenterY, 372, cardHeight - 10, C.panel, 0.54)
      .setStrokeStyle(1, C.jade, 0.26);
    const cardGlow = this.add.rectangle(40, cardTop + 2, 92, 2, C.clay, 0.9).setOrigin(0, 0.5);
    const cardDivider = this.add.rectangle(40, cardTop + 76, 350, 1, C.line, 0.75).setOrigin(0, 0.5);
    this.content.add([cardShadow, card, cardInner, cardGlow, cardDivider]);
    if (DECORATIVE_ANIMATION_ENABLED) {
      this.tweens.add({
        targets: cardGlow,
        alpha: { from: 0.35, to: 0.95 },
        duration: 1500,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }
    this.content.add(this.text(40, cardTop + 7, '族脉摘要', 11, C.muted, '700'));
    this.content.add(this.text(40, cardTop + 26, `${this.state.surname}氏一脉`, 24, C.ink, '700'));
    this.content.add(this.text(40, cardTop + 53, `第${this.state.year}年 · ${this.state.tier}`, 13, C.jade, '700'));
    this.content.add(this.text(40, cardTop + 77, `${livingMembers(this.state).length} 位在世族人 · 可安排 ${divisionSlotLimit(this.state.influence)} 人分工`, 13, C.muted));
    this.content.add(this.text(390, cardTop + 14, '现任家主', 12, C.muted).setOrigin(1, 0));
    this.content.add(this.text(390, cardTop + 35, head?.name ?? '待定', 15, C.amber, '700').setOrigin(1, 0));
    // 家训右侧直接写明实际结算效果，避免玩家只看到名字、不知道加了什么
    const ruleInfo = houseRuleInfo(this.state.houseRule);
    const houseRuleText = this.text(
      390,
      cardTop + 58,
      ruleInfo ? `${ruleInfo.name}｜${ruleInfo.short}` : (this.state.houseRule ?? '待立家训'),
      11,
      C.muted,
    ).setOrigin(1, 0);
    houseRuleText.setWordWrapWidth(210, true);
    this.content.add(houseRuleText);

    // Start the genealogy section after the card's full bottom edge. Nothing
    // in this section is allowed to use the summary card's vertical band.
    const genealogyTitleTop = cardBottom + 27;
    this.content.add(this.text(40, genealogyTitleTop, '族谱', 16, C.ink, '700'));
    // 出身同样带效果说明，落脚地不是纯装饰选项
    const originInfo = houseOriginInfo(this.state.houseOrigin);
    const originText = this.text(
      390,
      genealogyTitleTop + 2,
      `${this.state.dynasty ?? '尚未定朝'} · ${originInfo ? `${originInfo.name}｜${originInfo.short}` : (this.state.houseOrigin ?? '尚未择定落脚地')}`,
      11,
      C.muted,
    ).setOrigin(1, 0);
    originText.setWordWrapWidth(250, true);
    this.content.add(originText);
    this.content.add(this.add.rectangle(40, genealogyTitleTop + 24, 350, 1, C.line, 0.75).setOrigin(0, 0.5));
    // 离族外出者仍留在族谱上，但不再列在"在世族人"里
    const allMembers = this.state.members.filter((m) => m.alive && !m.departed);
    const memberTop = genealogyTitleTop + 38;
    const viewportTop = memberTop - 8;
    const viewportBottom = FamilyScene.ACTION_STATUS_Y - 42;
    const viewportHeight = Math.max(120, viewportBottom - viewportTop);
    const viewportWidth = 382;
    this.familyViewportTop = viewportTop;
    this.familyViewportHeight = viewportHeight;

    this.content.add(this.add.rectangle(215, viewportTop + viewportHeight / 2, viewportWidth, viewportHeight, C.bg, 0.08)
      .setStrokeStyle(1, C.jade, 0.18));
    this.familyHitArea = this.add.rectangle(215, viewportTop + viewportHeight / 2, viewportWidth, viewportHeight, 0xffffff, 0.001)
      .setInteractive({ useHandCursor: false });
    this.content.add(this.familyHitArea);
    this.familyContent = this.add.container(0, viewportTop);
    this.content.add(this.familyContent);

    // 先清空上一轮的行引用（旧容器已随 content 一起销毁），再按视口建行。
    this.familyRows.clear();
    this.familyMembers = allMembers;
    const rowHeight = FamilyScene.FAMILY_ROW_HEIGHT;
    const contentHeight = Math.max(viewportHeight, allMembers.length * rowHeight + 8);
    this.familyMaxScroll = Math.max(0, contentHeight - viewportHeight);
    this.familyScroll = Phaser.Math.Clamp(initialScroll, 0, this.familyMaxScroll);
    this.syncFamilyRows();
    this.familyMaskShape = this.add.graphics().setVisible(false);
    this.familyMaskShape.fillStyle(0xffffff, 1);
    this.familyMaskShape.fillRect(24 * this.dpr, (this.content.y + viewportTop) * this.dpr, viewportWidth * this.dpr, viewportHeight * this.dpr);
    this.familyContent.setMask(this.familyMaskShape.createGeometryMask());
    this.updateFamilyScrollPosition(viewportTop, viewportHeight, contentHeight);

    if (this.familyMaxScroll > 0) {
      const thumbHeight = Math.max(22, Math.round((viewportHeight / contentHeight) * viewportHeight));
      this.familyScrollThumb = this.add.rectangle(401, viewportTop + thumbHeight / 2, 3, thumbHeight, C.jade, 0.78);
      this.content.add(this.familyScrollThumb);
    }

    // Capture the gesture at the scene level. While the content moves beneath a
    // finger, the hit object can change from one member row to another; row-level
    // drag handlers would then reset the starting scroll position and cause a jump.
    this.familyPointerDownHandler = (pointer: Phaser.Input.Pointer) => {
      if (
        this.modal
        || !this.familyMaxScroll
        || this.familyPointerId !== null
        || !this.isFamilyViewportPointer(pointer)
      ) return;
      this.familyPointerId = pointer.id;
      this.familyPointerStartX = this.uiX(pointer);
      this.familyPointerStartY = this.uiY(pointer);
      this.familyPointerStartScroll = this.familyScroll;
      this.familyPointerMoved = false;
    };
    this.familyPointerMoveHandler = (pointer: Phaser.Input.Pointer) => {
      if (this.modal) {
        this.familyPointerId = null;
        return;
      }
      if (this.familyPointerId !== pointer.id || !pointer.isDown) return;
      const deltaX = this.uiX(pointer) - this.familyPointerStartX;
      const deltaY = this.uiY(pointer) - this.familyPointerStartY;
      if (!this.familyPointerMoved) {
        if (Phaser.Math.Distance.Between(0, 0, deltaX, deltaY) <= 8) return;
        // Leave predominantly horizontal gestures to the surrounding UI.
        if (Math.abs(deltaY) < Math.abs(deltaX)) return;
        this.familyPointerMoved = true;
      }
      this.familyScroll = Phaser.Math.Clamp(
        this.familyPointerStartScroll - deltaY,
        0,
        this.familyMaxScroll,
      );
      this.updateFamilyScrollPosition(viewportTop, viewportHeight, contentHeight);
    };
    this.familyPointerUpHandler = (pointer: Phaser.Input.Pointer) => {
      if (this.familyPointerId !== pointer.id) return;
      this.familyPointerId = null;
      // Keep this true until the next pointerdown so a row cannot interpret the
      // pointerup at the end of a drag as a member click.
    };
    this.input.on('pointerdown', this.familyPointerDownHandler);
    this.input.on('pointermove', this.familyPointerMoveHandler);
    this.input.on('pointerup', this.familyPointerUpHandler);
    this.familyWheelHandler = (pointer, _currentlyOver, _deltaX, deltaY) => {
      const globalTop = this.content.y + viewportTop;
      const globalBottom = globalTop + viewportHeight;
      const wheelY = this.uiY(pointer);
      if (!this.familyMaxScroll || wheelY < globalTop || wheelY > globalBottom) return;
      this.familyScroll = Phaser.Math.Clamp(this.familyScroll + deltaY * 0.45, 0, this.familyMaxScroll);
      this.updateFamilyScrollPosition(viewportTop, viewportHeight, contentHeight);
    };
    this.input.on('wheel', this.familyWheelHandler);

    if (allMembers.length > 4) {
      this.content.add(this.button(215, viewportBottom + 20, `查看完整族谱 · ${allMembers.length} 位`, () => this.openGenealogyModal(0), C.panelRaised, 300, 34));
    }
    this.renderActionBar();
  }

  private renderMember(member: FamilyMember, x: number, y: number, index: number): void {
    // 每行独立成一个容器，方便滚出视口时整行销毁（虚拟化）。
    const rowContainer = this.add.container(0, 0);
    this.familyRows.set(index, rowContainer);
    const rowShadow = this.add.rectangle(215, y + 48, 382, 88, 0x07100e, 0.54);
    const row = this.add.rectangle(215, y + 44, 382, 88, index === 0 ? 0x294038 : C.panel)
      .setStrokeStyle(1.2, index === 0 ? C.amber : C.line, 0.75)
      .setInteractive({ useHandCursor: true });
    let pressX = 0;
    let pressY = 0;
    let rowMoved = false;
    row.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.familyPointerId === null) this.familyPointerMoved = false;
      pressX = this.uiX(pointer);
      pressY = this.uiY(pointer);
      rowMoved = false;
    });
    row.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!pointer.isDown) return;
      if (Phaser.Math.Distance.Between(pressX, pressY, this.uiX(pointer), this.uiY(pointer)) > 8) rowMoved = true;
    });
    row.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      const moved = rowMoved || this.familyPointerMoved;
      if (!moved && Phaser.Math.Distance.Between(pressX, pressY, this.uiX(pointer), this.uiY(pointer)) <= 8) {
        this.openMemberModal(member.id);
      }
    });
    const accent = this.add.rectangle(33, y + 44, 4, 64, index === 0 ? C.clay : index % 2 === 0 ? C.jade : C.amber).setOrigin(0.5);
    const avatarKey = this.portraitKey(member);
    let avatar: Phaser.GameObjects.GameObject;
    if (this.hasAsset(avatarKey)) {
      avatar = this.add.image(x + 22, y + 43, avatarKey).setOrigin(0.5).setDisplaySize(42, 42);
    } else {
      // 头像按可见行懒加载：先给一个姓氏色块，图到了再重绘，页面不等图。
      this.pendingPortraitKeys.add(avatarKey);
      const placeholder = this.add.rectangle(x + 22, y + 43, 42, 42, C.panelRaised, 0.95)
        .setStrokeStyle(1, C.line, 0.8);
      const initial = this.add.text(x + 22, y + 43, member.name.slice(0, 1) || '族', {
        fontFamily: 'STKaiti, KaiTi, FZKai-Z03, SimSun, serif',
        fontSize: '17px',
        color: this.color(index === 0 ? C.amber : C.muted),
        resolution: this.textResolution,
      }).setOrigin(0.5);
      avatar = this.add.container(0, 0, [placeholder, initial]);
    }
    this.familyContent?.add(rowContainer);
    const target = rowContainer;
    target.add([rowShadow, row, accent, avatar]);
    target.add(this.text(x + 53, y + 6, member.unnamed ? `${member.name} · 待赐名` : member.name, 15, member.unnamed ? C.amber : C.ink, '700'));
    const health = member.sickUntilYear ? ' · 抱恙' : '';
    const familyRole = member.householdRole ?? member.role;
    const status = member.inPalace ? `${member.palaceRank} · 入宫` : member.officialRank ? `${member.officialRank} · ${member.division}` : `${familyRole} · ${member.division}`;
    target.add(this.text(x + 53, y + 29, `${status} · ${member.age}岁${health}`, 12, member.sickUntilYear ? C.clay : C.muted));
    const spouse = member.spouseId ? getMember(this.state, member.spouseId) : undefined;
    const marriage = spouse && spouse.alive && !spouse.departed
      ? `婚配：${spouse.name}`
      : member.age >= this.state.adultAge ? '婚配：未定' : '婚配：未到婚龄';
    const exam = member.inPalace
      ? '科举：已入宫'
      : member.officialRank
        ? `科举：${member.examType ?? '入仕'} · ${member.officialRank}`
        : member.examPreparationType
          ? `备考：${member.examPreparationType} ${Math.min(3, member.examPreparation ?? 0)}/3`
          : member.gender === '男' && member.age >= this.state.adultAge
            ? '科举：未备考'
            : '科举：不适用';
    const marriageText = this.text(x + 53, y + 49, marriage, 11, C.muted);
    marriageText.setWordWrapWidth(185, true);
    const examText = this.text(x + 53, y + 66, exam, 11, member.officialRank ? C.jade : C.muted);
    examText.setWordWrapWidth(185, true);
    target.add([marriageText, examText]);
    target.add(this.text(378, y + 12, `天资 ${member.talent}`, 13, C.highlight, '700').setOrigin(1, 0));
    target.add(this.text(378, y + 34, `体魄 ${member.vitality}`, 13, C.violet, '700').setOrigin(1, 0));
    target.add(this.text(378, y + 58, member.gender === '男' ? '男 · 可承家业' : '女 · 内宅/宫廷', 10, member.gender === '男' ? C.jade : C.amber, '700').setOrigin(1, 0));
    target.add(this.add.rectangle(292, y + 78, 68, 2, C.line, 0.72).setOrigin(0, 0.5));
  }

  private renderIndustry(): void {
    // 旧版把「标题 / 资产概览 / 行情条 / tab」四行压进 180–255 这 75px：行情条贴着 tab，
    // 4 个 tab 按钮摊在 34–396 中间不留缝，430 宽真机截图里就是一层糊在一起的色块。
    // 新版分三层排：标题行 → 行情条 → 页面内 tab，层间留 8–12px；资产概览下沉到底部状态条，
    // 不再和标题抢同一行。所有 y 都按 DESIGN_H 相对量算，840 / 955 / 1040 三档都不会压到底栏。
    const TITLE_Y = 170;
    const BAR_Y = 217; // 行情条本体 204–230
    const TAB_Y = 253; // tab 本体 238–268
    const LIST_TOP = 281;
    this.content.add(this.text(40, TITLE_Y, '产业册', 21, C.ink, '700'));
    const style = economyStyleOf(this.state);
    const styleReady = this.state.year >= ECONOMY_STYLE_UNLOCK_YEAR;
    // 家风是一年点一次的设置项，占一个和「祖产」等宽的大 tab 会把页面切换挤扁；
    // 改成标题右侧的小胶囊，形状和 tab 明显不同，玩家不会误认成第四个页面。
    this.content.add(this.button(346, TITLE_Y + 10, styleReady ? `家风 ${style}` : '家风 未定', () => {
      if (!styleReady) {
        this.showToast(`第 ${ECONOMY_STYLE_UNLOCK_YEAR} 年起才能定家风格（俭省 / 常例 / 体面）。`);
        return;
      }
      const next = ECONOMY_STYLES[(ECONOMY_STYLES.indexOf(style) + 1) % ECONOMY_STYLES.length];
      const result = setEconomyStyle(this.state, next);
      this.sfx(result.ok ? 'build' : 'denied', 0.4);
      this.showToast(result.message);
      if (result.ok) this.persistState();
      this.renderContent();
    }, styleReady ? C.clay : C.panelRaised, 104, 24));
    // 岁末结算是「先把年份 +1、再用新年号算收入」，所以即将到手的那一年是 year + 1。
    // 行情条与下面的收入拆解必须用同一个年号，否则卡片上的数会和岁末实收差一成。
    const settleYear = this.state.year + 1;
    const prices = marketPrices(settleYear);
    // 行情条直接压在山水背景上会淡到看不清，先垫一块深色底板；并且强制单行
    // （字数长了就整体缩一点），否则换行后的第二行会压到下面的 tab。
    this.content.add(this.add.rectangle(215, BAR_Y, 382, 26, C.bg, 0.66).setStrokeStyle(1, C.jade, 0.26));
    const marketText = this.text(40, BAR_Y - 8, `来年行情 ${marketLine(prices, undefined, true)}`, 11, C.highlight);
    const marketAvail = 286;
    if (marketText.width > marketAvail) marketText.setScale(marketAvail / marketText.width);
    this.content.add(marketText);
    this.content.add(this.text(392, BAR_Y - 7, '研判▸', 10, C.amber).setOrigin(1, 0));
    // 整条行情都可点：点开是「行情研判」小卡（含广告点位 market-insight）。
    const marketHit = this.add.rectangle(215, BAR_Y, 382, 26, 0xffffff, 0.001)
      .setInteractive({ useHandCursor: true });
    marketHit.on('pointerdown', () => this.openMarketCard());
    this.content.add(marketHit);
    const pages: Array<{ id: 'legacy' | 'misc'; label: string }> = [
      { id: 'legacy', label: '祖产' },
      { id: 'misc', label: '杂业' },
    ];
    pages.forEach((page, index) => {
      const active = this.industryPage === page.id;
      const btn = this.button(88 + index * 127, TAB_Y, page.label, () => {
        if (this.industryPage === page.id) return;
        this.industryPage = page.id;
        this.industryScroll = 0;
        this.sfx('tab', 0.4);
        this.renderContent();
      }, active ? C.jade : C.panelRaised, 112, 30);
      if (!active) btn.setAlpha(0.72);
      this.content.add(btn);
    });
    this.content.add(this.button(342, TAB_Y, '投资台', () => this.openInvestmentModal(), C.amber, 112, 30));
    const keys: IndustryKey[] = this.industryPage === 'legacy'
      ? ['farm', 'shop', 'granary', 'school', 'martialHall', 'clinic', 'tavern']
      : ['teahill', 'kiln', 'quarry', 'bookshop', 'ferry', 'pawnshop', 'troupe', 'stable'];
    const iconColors: Record<IndustryKey, number> = {
      farm: C.jade, shop: C.amber, granary: C.clay, school: C.clay, martialHall: C.amber, clinic: C.jade, tavern: C.amber,
      teahill: C.jade, kiln: C.clay, quarry: C.clay, bookshop: C.jade, ferry: C.amber, pawnshop: C.amber, troupe: C.violet, stable: C.violet,
    };
    // 8 项杂业已有专属图标（§17）；缺图时 ensureAssets 走 optional 分支，仍会回落汉字色块。
    const iconKeys: Record<IndustryKey, string> = {
      farm: 'industry-farm', shop: 'industry-shop', granary: 'industry-granary', school: 'industry-school',
      martialHall: 'industry-martial', clinic: 'industry-clinic', tavern: 'industry-tavern',
      teahill: 'industry-teahill', kiln: 'industry-kiln', quarry: 'industry-quarry',
      bookshop: 'industry-bookshop', ferry: 'industry-ferry', pawnshop: 'industry-pawnshop',
      troupe: 'industry-troupe', stable: 'industry-stable',
    };
    const breakdown = industryIncomeBreakdown(this.state, INDUSTRY_DEFS, settleYear, courtIndustryIncomeMultiplier(this.state));
    // 学堂 / 演武 / 药棚本来就不产银，其余产业某年为 0 都是「当年才定」（矿脉、查封、翻船、票房），
    // 不能一律写成「不直接产银」，否则满级石矿会显示成不生钱的买卖。
    const zeroIncomeKeys: IndustryKey[] = ['school', 'martialHall', 'clinic'];
    // 书院 / 武馆 / 药棚的 detail 尾巴本身就写着「不直接产银」，右侧再写一遍会叠成一排重复字；
    // 这里改成「无进项」，同一句话只说一次。
    const zeroIncomeLabel = (key: IndustryKey): string => (zeroIncomeKeys.includes(key) ? '无进项' : '进项待定');
    // 列表吃满「tab 下沿 → 底栏上沿」的剩余高度：840 矮屏 373、955 常规 488、1040 长屏 573。
    // 旧版写死 398，长屏下半屏空着一大片，矮屏又卡到离底栏只剩 20px。
    // 条目不多（祖产 7 条）时外框收紧到实际内容高度，长屏不会拖出一个空荡荡的大方框。
    const viewportTop = LIST_TOP;
    const viewportAvail = Math.max(300, FamilyScene.DESIGN_H - 186 - LIST_TOP);
    const viewportHeight = Math.min(viewportAvail, keys.length * 74 + 20);
    this.industryViewportHeight = viewportHeight;
    const viewportWidth = 382;
    this.content.add(this.add.rectangle(215, viewportTop + viewportHeight / 2, viewportWidth, viewportHeight, C.bg, 0.08)
      .setStrokeStyle(1, C.jade, 0.24));
    this.industryContent = this.add.container(0, viewportTop);
    this.content.add(this.industryContent);

    keys.forEach((key, index) => {
      const item = this.state.industries[key];
      // 卡高 54 → 62、间距 66 → 74：一行里要放「图标 / 名称 / 说明 / 预计收入 / 等级条 / 升级键」，
      // 54px 时等级条会从说明文字底部穿过去（真机截图上像给说明加了条下划线）。
      const y = 36 + index * 74;
      const unlocked = this.state.influence >= item.unlockInfluence;
      const shadow = this.add.rectangle(215, y + 3, 382, 62, 0x07100e, 0.3);
      const card = this.add.rectangle(215, y, 382, 62, unlocked ? C.panel : C.panelRaised, unlocked ? 0.72 : 0.5).setStrokeStyle(1.2, C.line, 0.58);
      const inner = this.add.rectangle(215, y, 374, 54, 0x20342e, unlocked ? 0.34 : 0.18).setStrokeStyle(1, iconColors[key], unlocked ? 0.18 : 0.08);
      // 缺图降级（策划案 §17）：纹理缺失时画汉字色块，界面不留空洞，也不阻塞整页渲染。
      const iconKey = iconKeys[key];
      const iconNode: Phaser.GameObjects.GameObject = this.textures.exists(iconKey)
        ? this.add.image(56, y, iconKey).setDisplaySize(36, 36).setAlpha(unlocked ? 1 : 0.3)
        : this.add.container(56, y, [
          this.add.rectangle(0, 0, 34, 34, iconColors[key], unlocked ? 0.3 : 0.16).setStrokeStyle(1, iconColors[key], 0.6),
          this.text(0, 0, item.name.slice(0, 1), 16, unlocked ? C.ink : C.muted, '700').setOrigin(0.5, 0.5),
        ]);
      this.industryContent?.add([shadow, card, inner, iconNode]);
      // icon replaced by image
      this.industryContent?.add(this.text(82, y - 25, item.name, 14, unlocked ? C.ink : C.muted, '700'));
      // 右侧已经写着「无进项」，说明里再说一遍「不直接产银」就是拿重复内容占宽度；
      // 去掉尾巴后「培养文才 · 解锁科举」一行放得下，不会再顶到升级键左边。
      const detailLabel = unlocked ? item.detail.replace(/\s*·\s*不直接产银$/, '') : `需势力 ${item.unlockInfluence}`;
      this.industryContent?.add(this.text(82, y - 4, detailLabel, 12, unlocked ? C.muted : C.amber, '700'));
      const perIndustry = breakdown.perIndustry[key] ?? 0;
      const incomeLabel = !unlocked ? '尚未开放' : item.level === 0 ? '未置办' : perIndustry <= 0 ? zeroIncomeLabel(key) : `预计 +${perIndustry}`;
      this.industryContent?.add(this.text(285, y - 25, incomeLabel, 13, perIndustry > 0 && item.level > 0 ? C.highlight : C.muted, perIndustry > 0 ? '700' : '400').setOrigin(1, 0));
      if (unlocked) {
        // 等级统一用进度条展示：空槽 + 已置办填充；不再写 x/5 数字，也不重复"尚未置办"
        this.industryContent?.add(this.add.rectangle(82, y + 20, 150, 3, C.line, 0.72).setOrigin(0, 0.5));
        if (item.level > 0) {
          this.industryContent?.add(this.add.rectangle(82, y + 20, 150 * (item.level / item.maxLevel), 3, iconColors[key], 0.85).setOrigin(0, 0.5));
        }
      }
      // 右侧收入区点开详情（改造 / 分号 / 方针 / 本轮结果），与左侧升级键互不遮挡。
      const detailHit = this.add.rectangle(247, y - 8, 88, 40, 0xffffff, 0.001)
        .setInteractive({ useHandCursor: true });
      detailHit.on('pointerdown', () => this.openIndustryDetail(key));
      this.industryContent?.add(detailHit);
      const action = this.button(353, y + 11, !unlocked ? '未解锁' : item.level >= item.maxLevel ? '已满级' : item.level === 0 ? `置办 ${item.upgradeCost}银` : `升级 ${item.upgradeCost + item.level * 40}银`, () => {
        if (!unlocked) {
          this.showToast(`${item.name}需要势力 ${item.unlockInfluence} 才能解锁。`);
          return;
        }
        const result = investIndustry(this.state, key);
        this.sfx(result.ok ? 'build' : 'denied', result.ok ? 0.5 : 0.4);
        this.showToast(result.message);
        if (result.ok) this.persistState();
        this.renderContent();
      }, !unlocked || item.level >= item.maxLevel ? C.panelRaised : C.jade, 94, 32);
      this.industryContent?.add(action);
    });
    const contentHeight = Math.max(viewportHeight, keys.length * 74 + 20);
    this.industryMaxScroll = Math.max(0, contentHeight - viewportHeight);
    this.industryScroll = Math.min(this.industryScroll, this.industryMaxScroll);
    this.industryMaskShape = this.add.graphics().setVisible(false);
    this.industryMaskShape.fillStyle(0xffffff, 1);
    this.industryMaskShape.fillRect(24 * this.dpr, (this.content.y + viewportTop) * this.dpr, viewportWidth * this.dpr, viewportHeight * this.dpr);
    this.industryContent.setMask(this.industryMaskShape.createGeometryMask());
    this.updateIndustryScrollPosition(viewportTop);
    if (this.industryMaxScroll > 0) {
      const thumbHeight = Math.max(22, Math.round((viewportHeight / contentHeight) * viewportHeight));
      this.industryScrollThumb = this.add.rectangle(401, viewportTop + thumbHeight / 2, 3, thumbHeight, C.jade, 0.72);
      this.content.add(this.industryScrollThumb);
    }
    this.industryHitArea = this.add.rectangle(215, viewportTop + viewportHeight / 2, viewportWidth, viewportHeight, 0xffffff, 0.001)
      .setInteractive({ useHandCursor: false });
    // Keep the drag surface behind the cards so upgrade buttons remain clickable.
    this.content.addAt(this.industryHitArea, 1);
    this.industryHitArea.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (!this.industryMaxScroll) return;
      this.industryDragging = true;
      this.industryDragStartY = this.uiY(pointer);
      this.industryDragStartScroll = this.industryScroll;
    });
    this.industryHitArea.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.industryDragging || !pointer.isDown) return;
      this.industryScroll = Phaser.Math.Clamp(
        this.industryDragStartScroll - (this.uiY(pointer) - this.industryDragStartY),
        0,
        this.industryMaxScroll,
      );
      this.updateIndustryScrollPosition(viewportTop);
    });
    this.industryHitArea.on('pointerup', () => { this.industryDragging = false; });
    this.industryHitArea.on('pointerout', () => { this.industryDragging = false; });
    // 卡片盖在拖拽层上，手指落在卡片里拖不动列表；补一个滚轮通道，
    // 桌面端和开发者预览可以直接滚到底（马场、同庆班都在杂业列表最后两项）。
    this.industryWheelHandler = (pointer, _over, _deltaX, deltaY) => {
      const globalTop = this.content.y + viewportTop;
      const globalBottom = globalTop + viewportHeight;
      if (!this.industryMaxScroll) return;
      const wheelY = this.uiY(pointer);
      if (wheelY < globalTop || wheelY > globalBottom) return;
      this.industryScroll = Phaser.Math.Clamp(
        this.industryScroll + deltaY * 0.45,
        0,
        this.industryMaxScroll,
      );
      this.updateIndustryScrollPosition(viewportTop);
    };
    this.input.on('wheel', this.industryWheelHandler);
    // 药材 / 宝物 / 成就 是「资产概览」，塞进标题行右侧会和行情条叠成三层；沉到底栏状态行，
    // 和「家用 · 年支」同一视觉层级，标题行只留标题和家风胶囊。
    // 底栏左半是「家用 · 年支」，右半只剩 200 宽，所以这里用最紧凑的写法（去掉「件」与多余空格），
    // 保证两段文字之间始终留出 60px 以上的空隙，不会读成「年支 380 银药材 27」。
    this.renderActionBar(`药材 ${this.state.medicine} · 宝物 ${this.state.treasures.length} · 成就 ${this.state.achievements.length}`);
  }

  /**
   * 产业详情：一屏讲清「这门生意今年为什么赚这么多」以及「还能怎么投」。
   * 改造 / 分号 / 方针 / 本轮结果都从这里进，避免产业册列表被塞成表单。
   */
  /** 杂业求助位统一入口：先看完广告，再落到纯逻辑发奖，最后刷新当前面板。 */
  private async requestIndustryAd(id: IndustryAdId, refresh: () => void): Promise<void> {
    const result = await this.playRewardAd(id, '这回没能求成，未发放。');
    if (!result.ok) {
      this.showToast(result.message || '这回没能求成，稍后再试。');
      return;
    }
    const claim = claimIndustryAd(this.state, id);
    this.sfx(claim.ok ? 'gain' : 'denied', 0.45);
    if (claim.ok) this.persistState();
    this.showToast(claim.message);
    if (claim.ok) refresh();
  }

  /**
   * 行情研判：产业页行情条点开的小卡。
   * 默认只给「即将结算的这一年 + 再下一年」；广告点位 `market-insight` 再多看两年。
   */
  private openMarketCard(): void {
    this.notePage(`openMarketCard()`, () => this.openMarketCard());
    const settleYear = this.state.year + 1;
    const insight = marketInsightActive(this.state);
    const span = insight ? 4 : 2;
    // 副标题原带句号会折行成一个孤零零的「。」吊在下一行，去掉句号。
    this.openModal('行情研判', '牙行递来的价目：越往后越说不准，先看眼前这几年');
    this.modalBackAction = () => this.renderContent();
    for (let index = 0; index < span; index += 1) {
      const y = settleYear + index;
      const rowY = this.modalContentTop + 8 + index * 40;
      const isNext = index === 0;
      this.modal?.add(this.add.rectangle(215, rowY + 16, 356, 34, C.panelRaised, isNext ? 0.92 : 0.62)
        .setStrokeStyle(1, isNext ? C.jade : C.line, isNext ? 0.7 : 0.45));
      this.modal?.add(this.text(44, rowY + 3, `第 ${y} 年${isNext ? ' · 这年岁末结算' : ''}`, 12, isNext ? C.jade : C.amber, '700'));
      this.modal?.add(this.text(44, rowY + 20, marketLine(marketPrices(y)), 11, C.ink));
    }
    const noteY = this.modalContentTop + 8 + span * 40 + 2;
    const note = this.text(40, noteY, '行情只作用在良田 / 义仓 / 铺面 / 茶山 / 石矿 / 戏班；押品、族藏、存茶、外演、投资都不看行情。箭头是与「1.00 平常年」比较。', 10, C.muted);
    note.setWordWrapWidth(340, true);
    note.setLineSpacing(3);
    this.modal?.add(note);
    if (industryAdAvailable(this.state, 'market-insight')) {
      this.modal?.add(this.button(215, noteY + 66, `${INDUSTRY_AD_LABEL['market-insight']}（再多看两年）`, () => {
        void this.requestIndustryAd('market-insight', () => {
          this.closeModal();
          this.openMarketCard();
        });
      }, C.amber, 220, 30));
    } else if (insight) {
      this.modal?.add(this.text(215, noteY + 56, '今年已打听过行情，故可多看两年。', 10, C.jade).setOrigin(0.5, 0));
    }
    this.modal?.add(this.button(215, FamilyScene.DESIGN_H - 58, '返回产业册', () => {
      this.closeModal();
      this.renderContent();
    }, C.panelRaised, 150, 40));
  }

  private openIndustryDetail(key: IndustryKey): void {
    this.notePage(`openIndustryDetail(${String(key)})`, () => this.openIndustryDetail(key));
    const item = this.state.industries[key];
    const settleYear = this.state.year + 1;
    const breakdown = industryIncomeBreakdown(this.state, INDUSTRY_DEFS, settleYear, courtIndustryIncomeMultiplier(this.state));
    const perIndustry = breakdown.perIndustry[key] ?? 0;
    // 这一项必须是「改造 × 特殊经营」，不能是 perIndustryMultiplier（那已经把行情乘进去了）：
    // 茶山这类既吃行情又有方针的产业，若两行都写 0.90，玩家一乘就发现 33×0.9×0.9 对不上 +36（实测第 21 年）。
    const operation = breakdown.perIndustryOperation[key] ?? 1;
    const preChain = breakdown.perIndustryPreChain[key] ?? 0;
    const build = currentBuildOf(this.state, key);
    const extra = extraOf(this.state, key);
    const signed = (value: number): string => `${value >= 0 ? '+' : ''}${value}`;
    this.sfx('tab', 0.4);
    // 产业详情是产业册的子页：返回只回产业册，不关到主界面之上。
    // 与产业册同口径：学堂/演武/药棚不生银，其余为 0 只是「当年才定」。
    const zeroKeys: IndustryKey[] = ['school', 'martialHall', 'clinic'];
    const profitText = item.level > 0 && perIndustry <= 0
      ? `来年${zeroKeys.includes(key) ? '不直接产银' : '进项待定'}`
      : `来年约 ${signed(perIndustry)} 银`;
    this.openModal(
      `${item.name} · ${item.level}/${item.maxLevel} 级`,
      `${profitText} · ${build ? `改造「${build.name}」` : '未改造'}`,
    );
    this.modalBackAction = () => this.renderContent();
    const act = (result: IndustryActionResult): void => {
      this.sfx(result.ok ? 'build' : 'denied', result.ok ? 0.45 : 0.4);
      if (result.ok) this.persistState();
      this.closeModal();
      this.openIndustryDetail(key);
      this.showToast(result.message);
    };
    let y = this.modalContentTop + 4;
    const line = (value: string, size = 11, color = C.muted, weight = '400'): void => {
      const t = this.text(40, y, value, size, color, weight);
      t.setWordWrapWidth(340, true);
      t.setLineSpacing(3);
      this.modal?.add(t);
      y += Math.max(17, t.height) + 5;
    };
    const row = (value: string, action?: { label: string; run: () => void; color?: number }): void => {
      const t = this.text(40, y, value, 11, C.ink);
      t.setWordWrapWidth(action ? 258 : 340, true);
      this.modal?.add(t);
      const height = Math.max(18, t.height);
      if (action) {
        this.modal?.add(this.button(342, y + 9, action.label, action.run, action.color ?? C.jade, 84, 22));
      }
      y += height + 5;
    };
    const section = (label: string): void => {
      this.modal?.add(this.text(40, y, label, 13, C.amber, '700'));
      y += 22;
    };
    // 求助位：一屏最多出现一个，且只在事件成立（广告护栏未生效）时才渲染。
    const adSlot = (id: IndustryAdId): void => {
      if (!industryAdAvailable(this.state, id)) return;
      if (y > FamilyScene.DESIGN_H - 130) return;
      this.modal?.add(this.button(215, y + 14, INDUSTRY_AD_LABEL[id], () => {
        void this.requestIndustryAd(id, () => {
          this.closeModal();
          this.openIndustryDetail(key);
        });
      }, C.amber, 170, 30));
      y += 46;
    };

    // 拆成「本店」和「全族」两段：早期只有全族合计数，一个三级茶山页上写着「基础 931」
    // 会让玩家以为这门生意凭空赚 931（实测截图）。所有人看得懂的前提是本店那一行能对上标题里的「来年约 N 银」。
    const marketFactorOfKey = marketFactor(key, breakdown.prices);
    const hooks = marketHooksOf(key);
    const annualIncome = INDUSTRY_DEFS[key]?.annualIncome ?? 0;
    const rawBase = item.level * annualIncome;
    const chain = breakdown.granaryMultiplier * breakdown.courtMultiplier * breakdown.commerceMultiplier;
    if (annualIncome > 0) {
      section('本店来年收入（估算）');
      // 拆成三行写「基础 / 经营 × 行情 ＝ N / × 全族加成 ＝ 来年约」。挤成一行时「＝ 33」会被折到下一行，
      // 变成一个孤零零的数字（实测茶山页 340px 行宽），拆开后每一步都能自己乘一遍。
      line(`基础 ${rawBase}（${item.level}级×${annualIncome}）`, 10);
      line(`经营 ×${operation.toFixed(2)} · 行情 ×${(Math.round(marketFactorOfKey * 100) / 100).toFixed(2)} ＝ ${preChain} 银`, 10);
      line(`× 全族加成 ${chain.toFixed(2)} ＝ 来年约 ${signed(perIndustry)} 银`, 11, C.ink, '700');
      line(`全族加成 = 常平仓 ${breakdown.granaryMultiplier.toFixed(2)} × 朝廷 ${breakdown.courtMultiplier.toFixed(2)} × 商贾 ${breakdown.commerceMultiplier.toFixed(2)}`, 10);
      // 行情单独一段讲清「这门生意受哪条价目影响多少」：策划案 §5 要求产业页能自己解释涨跌。
      // 四档行情必须排进一行：早期写成「第X年行情 粮 0.95↓ · 茶 1.00— · … · 本品不看行情」，
      // 在 340px 行宽下会折成两行、断在游离的分隔点上（实测第 69 年石矿页），故改四栏固定坐标。
      line(`来年（第${settleYear}年）行情　↑↓ 对照常价 1.00`, 10, C.muted);
      // 四档行情用四栏固定坐标排，避免长短不一的中文折行（340px 行宽下「戏 1.00—」会被挤到下一行）。
      (Object.keys(MARKET_LABEL) as Array<keyof typeof MARKET_LABEL>).forEach((kind, index) => {
        const value = breakdown.prices[kind];
        const arrow = value > 1.001 ? '↑' : value < 0.999 ? '↓' : '—';
        const tone = value > 1.001 ? C.jade : value < 0.999 ? C.amber : C.muted;
        this.modal?.add(this.text(48 + index * 88, y, `${MARKET_LABEL[kind]} ${value.toFixed(2)}${arrow}`, 11, tone));
      });
      y += 20;
      // 挂钩说明与「全族合计」各占一行：详情页要多留高度给下面的外演 / 角儿 / 求助位，
      // 之前把全族合计拆成三行，会把戏班页的「请名角助演」挤出屏幕（实测 y 超阈值后直接不渲染）。
      line(
        hooks.length === 0
          ? '本品不受行情影响（另有自家随机）'
          : `本品挂钩「${hooks.map((kind) => MARKET_LABEL[kind]).join('、')}」价，随行情涨落。`,
        10,
        C.muted,
      );
    } else {
      // 学堂 / 演武场 / 药坊不生银。以前也套「基础 0 × 经营 × 全族加成 ＝ 来年约 +0 银」，
      // 玩家会以为这几门生意坏了（实测截图），且四档行情对它们毫无用处。改成讲「产出什么、花多少维护」。
      section('本店产出');
      line('只养人不生银：本事涨在族人身上，收益体现在科举、比武、看病这些地方。', 10);
      line(`本店年维护 ${industryUpkeepOf(this.state, key)} 银 · 已算进下方全族合计`, 10);
    }
    line(`全族产业 ${signed(breakdown.industryIncome)} · 分号 ${signed(breakdown.branchIncome)} · 年维护 ${breakdown.maintenance}`, 10, C.muted);

    const buildOptions = buildOptionsOf(key);
    if (buildOptions.length) {
      section(build ? `改造 · 现任「${build.name}」` : '改造 · 二选一，选定后不可改');
      // 卡片高度按描述实测行数自适应：原固定 70px，长描述（如放贷仓）会溢出压到下面「分号」。
      // 注意按钮圆心在 y+cardH-21、高 22，也就是按钮顶边 = y+cardH-32；这里必须比「名字 26 + 描述高」
      // 再多留 10px。原先用 +32，按钮顶边正好贴住描述最后一行，描边和阴影压字（演武场「镖局」实测）。
      const cards = buildOptions.map((option, index) => {
        const nameText = this.text(48 + index * 172, y + 6, `${option.name} · ${option.cost}银`, 12, build?.id === option.id ? C.jade : C.ink, '700');
        nameText.setWordWrapWidth(140, true);
        const descText = this.text(48 + index * 172, y + 26, option.desc, 10, C.muted);
        descText.setWordWrapWidth(140, true);
        descText.setLineSpacing(2);
        return { option, index, nameText, descText, height: 26 + descText.height + 42 };
      });
      const cardH = Math.max(74, ...cards.map((card) => card.height));
      cards.forEach((card) => {
        const adopted = build?.id === card.option.id;
        const bx = 40 + card.index * 172;
        this.modal?.add(this.add.rectangle(bx + 80, y + cardH / 2, 164, cardH, C.panel, 0.82)
          .setStrokeStyle(1, adopted ? C.jade : C.line, 0.5));
        this.modal?.add(card.nameText);
        this.modal?.add(card.descText);
        this.modal?.add(this.button(bx + 80, y + cardH - 21, adopted ? '已采用' : item.level > 0 ? '采用' : '需先置办', () => {
          if (adopted) return;
          act(setIndustryBuild(this.state, key, card.option.id));
        }, adopted ? C.panelRaised : C.jade, 100, 22));
      });
      y += cardH + 8;
    }

    if (item.level > 0) {
      const cap = branchCapOf(this.state, key);
      const count = branchCountOf(this.state, key);
      section('分号 · 只吃母店当前等级年入');
      if (cap <= 0) {
        line('未解锁：商贾家学满 60 点、产业 1 级起，才能在外埠开分号。');
      } else {
        line(`已开 ${count}/${cap} 家 · 每增一家年维护 +3 银`);
        this.modal?.add(this.button(120, y + 9, count >= cap ? '分号已满' : '开分号', () => {
          if (count >= cap) return;
          act(openIndustryBranch(this.state, key));
        }, count >= cap ? C.panelRaised : C.jade, 110, 26));
        y += 34;
      }
    }

    const policies = POLICY_OPTIONS[key] ?? [];
    if (policies.length && item.level > 0) {
      const current = policyOf(this.state, key);
      section(`方针 · 现「${current}」`);
      policies.forEach((option, index) => {
        const bx = 44 + index * 112;
        this.modal?.add(this.button(bx + 52, y + 9, option, () => {
          if (option === current) return;
          act(setIndustryPolicy(this.state, key, option));
        }, option === current ? C.jade : C.panelRaised, 104, 24));
      });
      y += 32;
    }

    if (y < FamilyScene.DESIGN_H - 170) {
      section('本轮结果');
      if (key === 'teahill') {
        const casks = extra.teaCasks ?? [];
        line(item.level === 0 ? '未置办茶山。' : `茶窖 ${casks.length}/${item.level} 坛 · 明前茶当年入窖，次年可卖`);
        casks.slice(0, 3).forEach((cask, index) => {
          row(`第${cask.year}年藏 · 估值 ${cask.value} 银`, {
            label: '取出',
            run: () => act(claimTeaCask(this.state, index)),
          });
        });
        adSlot('teahill-cask-guard');
      } else if (key === 'kiln') {
        line(`本年出窑 ${extra.kilnTier ?? '未开窑'} · 售价 ×${(extra.kilnMultiplier ?? 1).toFixed(2)}${extra.kilnTreasure ? ' · 出过一件珍品' : ''}`);
        const stored = extra.kilnStore ?? [];
        if (stored.length) line(`族藏 ${stored.length} 件，最早第 ${Math.min(...stored.map((record) => record.dueYear))} 年到期兑现。`);
      } else if (key === 'quarry') {
        line(`矿脉 ×${(extra.veinMultiplier ?? 1).toFixed(2)} · 有效至第 ${extra.veinUntilYear ?? '—'} 年 · 保底计数 ${extra.veinPity ?? 0}`);
      } else if (key === 'troupe') {
        const roster = extra.troupe ?? [];
        line(item.level === 0 ? '未置办同庆班。' : `班中 ${roster.length}/3 位角儿 · 上次外演 第 ${extra.lastTourYear ?? '—'} 年`);
        roster.forEach((actor) => line(`· ${actor.name}（${actor.grade}）第${actor.hiredYear}年入班`, 10, C.muted));
        if (item.level > 0) {
          // 外演四选一（策划案 §4.5.6）：选完即定，今年不能再改；缺模块只灰显，不卡流程。
          const availability = troupeTourAvailability(this.state);
          const decided = (extra.lastTourYear ?? 0) === this.state.year;
          const tours: Array<{ label: string; option: TroupeTourOption; gate: IndustryActionResult }> = [
            { label: '献艺京城', option: 'court', gate: availability.court },
            { label: '入府唱堂会', option: 'hall', gate: availability.hall },
            { label: '随商队远行', option: 'caravan', gate: availability.caravan },
          ];
          tours.forEach((entry, index) => {
            const enabled = entry.gate.ok && !decided && !availability.resting && !availability.away;
            const bx = 44 + (index % 2) * 176;
            const by = y + 9 + Math.floor(index / 2) * 30;
            this.modal?.add(this.button(bx + 82, by, entry.label, () => {
              if (!enabled) {
                this.showToast(decided ? '今年已经定过外演的安排了。' : entry.gate.message);
                return;
              }
              act(startTroupeTour(this.state, entry.option));
            }, enabled ? C.amber : C.panelRaised, 160, 26));
          });
          y += 64;
          const gateReasons = decided || availability.resting || availability.away
            ? []
            : tours.filter((entry) => !entry.gate.ok).map((entry) => `${entry.label}：${entry.gate.message}`);
          if (availability.resting) line('连演两年，班子要歇一年：今年只剩「今年不外演」。', 10, C.amber);
          else if (availability.away) line('班底随商队在外，两年才回得来。', 10, C.amber);
          gateReasons.forEach((text) => line(text, 10, C.muted));
          this.modal?.add(this.button(215, y + 9, decided ? '今年不外演（已定）' : '今年不外演', () => {
            if (decided) {
              this.showToast('今年已经定过外演的安排了。');
              return;
            }
            act(startTroupeTour(this.state, 'none'));
          }, C.panelRaised, 200, 26));
          y += 36;
          const tourIncome = tourIncomeOf(this.state);
          line(`外演所得 ${tourIncome > 0 ? `+${tourIncome} 银` : '—'}（单列，不计入产业年入）`, 10, tourIncome > 0 ? C.jade : C.muted);
        }
        (extra.castCandidates ?? []).slice(0, 3).forEach((entry) => {
          const [indexText, name, grade] = entry.split('|');
          const candidateIndex = Number(indexText);
          row(`可签 · ${name}（${grade}）`, {
            label: '签下',
            run: () => act(signTroupeActor(this.state, candidateIndex)),
          });
        });
        adSlot('troupe-tour-bonus');
      } else if (key === 'stable') {
        const horses = extra.horses ?? [];
        line(item.level === 0 ? '未置办马场。' : `马厩 ${horses.length}/3 匹 · 留用良驹每年加势力，出售到期变现`);
        horses.forEach((horse, index) => {
          const dispose = horse.dispose ?? '出售';
          // 卖价直接写进按钮：玩家点之前就知道这匹马现在值多少（12 岁以上按 0 银老马显示）。
          const age = this.state.year - horse.boughtYear;
          const saleValue = horseValue(horse.grade, age);
          // 一匹马一行两按钮：文本宽度收窄到 170，避免压到 254 起的「卖 N银」按钮。
          // 写清马龄：马价 4 年后见顶、9 岁起贬值、12 岁老死归 0，玩家要能自己算何时出手。
          // 显式分两行：170px 行宽下自动折行会断在「· 龄」中间（实测截图），手动断行更好读。
          const info = this.text(40, y, `${horse.name}（${horse.grade}）· ${dispose}\n龄${age}年 · 第${horse.boughtYear}年入厩`, 11, C.ink);
          info.setWordWrapWidth(170, true);
          this.modal?.add(info);
          const infoHeight = Math.max(18, info.height);
          this.modal?.add(this.button(
            256,
            y + 9,
            saleValue > 0 ? `卖 ${saleValue}银` : '卖 0银',
            () => act(sellHorseAt(this.state, index)),
            saleValue > 0 ? C.jade : C.line,
            82,
            22,
          ));
          this.modal?.add(this.button(
            352,
            y + 9,
            dispose === '留用' ? '改出售' : '改留用',
            () => act(toggleHorseDispose(this.state, index)),
            C.clay,
            82,
            22,
          ));
          y += infoHeight + 5;
        });
        (extra.castCandidates ?? []).slice(0, 2).forEach((entry) => {
          const [indexText, name] = entry.split('|');
          // 相马一律盲价：按钮上先写清要花多少银，买不买得起用颜色区分。
          row(`相马 · ${name}（未见其形）`, {
            label: `买 ${HORSE_PRICE}银`,
            run: () => act(buyHorse(this.state, Number(indexText))),
            color: this.state.silver >= HORSE_PRICE ? C.jade : C.line,
          });
        });
        adSlot('stable-vet');
      } else if (key === 'ferry') {
        line(extra.ferryWreck ? '本年汛期翻船，货折了一部分。' : '渡运平安，客货两便。');
        adSlot('ferry-rescue');
      } else if (key === 'bookshop') {
        const closed = extra.closedUntilYear ?? 0;
        line(closed > this.state.year ? `因书案查封，停业至第 ${closed} 年。` : '本年书坊无事，经史与话本都好卖。');
        adSlot('shufang-appeal');
      } else if (key === 'pawnshop') {
        line(`上次收当：第 ${extra.lastPawnYear ?? '—'} 年 · 本年方针「${policyOf(this.state, key)}」`);
        if (extra.managerHired) {
          line('老朝奉坐柜：赝品率再降 6 个点，每年替柜上挣 2 分人望。', 10, C.jade);
        } else if (item.level >= 3) {
          line(`柜上还缺个眼力老到的掌事：请老朝奉 ${PAWN_MANAGER_COST} 银，赝品率 −6%、每年 +2 势力。`, 10, C.amber);
          this.modal?.add(this.button(215, y + 9, `请老朝奉（${PAWN_MANAGER_COST} 银）`, () => {
            act(hirePawnManager(this.state));
          }, C.amber, 200, 26));
          y += 36;
        }
      } else {
        line(`本年方针「${policyOf(this.state, key) || '—'}」`);
      }
      if (extra.silverGain || extra.silverCost) {
        line(`杂项：${signed(extra.silverGain ?? 0)} / ${signed(-(extra.silverCost ?? 0))} 银`, 10, C.muted);
      }
    }

    this.modal?.add(this.button(215, FamilyScene.DESIGN_H - 58, '返回产业册', () => {
      this.closeModal();
      this.renderContent();
    }, C.panelRaised, 150, 40));
  }

  /**
   * 转让确认单。提前转让按持有年数折本（持有不满一年一分拿不回），
   * 这一步是不可撤销的，所以在真正扣掉持仓之前必须把「能拿回多少 / 亏多少」写清楚。
   */
  private openTransferConfirm(holding: InvestmentHolding): void {
    this.notePage(`openTransferConfirm(${String(holding)})`, () => this.openTransferConfirm(holding));
    const option = investmentOptionById(holding.optionId);
    // 和 transferInvestment 用同一套口径：持有年数 = 当前年 - 购入年，不足一年按 0 计。
    const termYears = Math.max(1, holding.dueYear - holding.purchasedYear);
    const heldYears = Math.max(0, this.state.year - holding.purchasedYear);
    const recover = investmentTransferValue(holding.principal, heldYears, termYears);
    const loss = Math.max(0, holding.principal - recover);
    this.openModal('转让确认', '提前转让按持有年数折本，确认后无法撤回。');
    if (this.modal) this.modalBackAction = undefined; // 返回交给历史栈：上一页或主界面
    const top = this.modalContentTop + 4;
    this.modal?.add(this.add.rectangle(215, top + 66, 372, 132, C.panel, 0.82)
      .setStrokeStyle(1, recover > 0 ? C.amber : C.clay, 0.54));
    this.modal?.add(this.text(40, top + 10, `${holding.name} · ${option?.style ?? holding.style}`, 14, C.ink, '700'));
    this.modal?.add(this.text(40, top + 34, `本金 ${holding.principal} 银 · 已持 ${heldYears} 年 · 第${holding.dueYear}年到期`, 11, C.muted));
    this.modal?.add(this.text(40, top + 60, recover > 0 ? `这次可拿回 ${recover} 银` : '这次拿不回银钱', 15, recover > 0 ? C.highlight : C.clay, '700'));
    this.modal?.add(this.text(40, top + 84, recover > 0 ? `要让出 ${loss} 银（${holding.principal} → ${recover}）` : `等于白折本金 ${holding.principal} 银，建议等到期`, 11, C.muted));
    this.modal?.add(this.text(40, top + 106, '到期成功可拿回全额本息；转让只为腾出持仓名额或应急兑银。', 10, C.muted));
    this.modal?.add(this.button(215, top + 170, '确认转让', () => {
      const result = transferInvestment(this.state, holding.id);
      this.sfx(result.ok ? 'gain' : 'denied', result.ok ? 0.45 : 0.4);
      if (!result.ok) {
        this.showToast(result.message);
        return;
      }
      this.persistState();
      this.mainContentDirty = true;
      this.refreshInvestmentModal();
      this.showToast(result.message);
    }, recover > 0 ? C.amber : C.panelRaised, 150, 40));
    this.modal?.add(this.button(215, top + 218, '再想想', () => {
      this.sfx('close', 0.4);
      this.goBackModal();
    }, C.panelRaised, 150, 36));
  }

  /** 投资台原地刷新：只重建本页，不动返回栈（否则上一层会被一起清掉）。 */
  private refreshInvestmentModal(): void {
    this.reopenInPlace(() => this.openInvestmentModal());
  }

  private openInvestmentModal(): void {
    this.notePage(`openInvestmentModal()`, () => this.openInvestmentModal());
    this.openModal(
      '产业投资',
      `银钱 ${this.state.silver} · 到期结算 · 稳健或梭哈`,
    );
    this.modalBackAction = undefined; // 返回交给历史栈：上一页或主界面
    const top = this.modalContentTop + 8;
    const holdings = (this.state.investments ?? []).filter((holding) => holding.dueYear > this.state.year);
    const purchaseUsed = this.state.investmentPurchaseYear === this.state.year;
    const credit = Math.max(0, Math.floor(this.state.investmentAdCredit ?? 0));
    const creditReady = investmentAdCreditAvailable(this.state);
    const holdingCap = investmentHoldingCap(this.state);
    const pendingPayouts = this.state.pendingInvestmentPayouts ?? [];
    this.modal?.add(this.text(
      40,
      top,
      `持仓 ${holdings.length}/${holdingCap} · 本年${purchaseUsed ? '已投 1 笔' : '可投 1 笔'}`,
      13,
      C.amber,
      '700',
    ));
    this.modal?.add(this.text(
      40,
      top + 23,
      credit > 0 ? `投资券 ${credit} 银 · 抵下笔本金` : '投资券：每年一张，可抵下笔本金',
      11,
      credit > 0 ? C.jade : C.muted,
    ));
    this.modal?.add(this.button(
      342,
      top + 22,
      credit > 0 ? '已领券' : creditReady ? `看广告领券 +${INVESTMENT_AD_CREDIT}` : '本年已领',
      () => this.claimInvestmentCreditWithAd(),
      credit > 0 || !creditReady ? C.panelRaised : C.amber,
      142,
      30,
    ));
    if (holdings.length) {
      holdings.forEach((holding, index) => {
        const option = investmentOptionById(holding.optionId);
        const y = top + 52 + index * 22;
        this.modal?.add(this.text(
          40,
          y,
          `${holding.name} · 第${holding.dueYear}年`,
          11,
          option?.style === '风投' ? C.clay : C.jade,
          '700',
        ));
        // 转让会当场折本且不可撤回，必须先给一张「这次能拿回多少」的确认单。
        this.modal?.add(this.button(342, y + 9, '转让', () => {
          this.sfx('tab', 0.4);
          this.openTransferConfirm(holding);
        }, C.panelRaised, 76, 20));
      });
    } else {
      // 空仓提示占一行；下面「待领」与投资卡都要顺延，否则会和卡片标题叠字。
      this.modal?.add(this.text(40, top + 52, '暂无持仓，先留足家用再下注。', 11, C.muted));
    }
    // 纵向游标：持仓行 / 空仓提示各占实际高度，后面的待领行、投资卡顺着往下排。
    const rowsHeight = holdings.length ? holdings.length * 22 : 20;
    const pendingTop = top + 52 + rowsHeight + 8;
    pendingPayouts.slice(0, 2).forEach((payout, index) => {
      const y = pendingTop + index * 30;
      this.modal?.add(this.text(40, y, `待领 · ${payout.optionName} ${payout.amount} 银`, 11, C.amber, '700'));
      this.modal?.add(this.button(258, y + 10, '取回', () => {
        const result = claimPendingPayout(this.state, payout.id);
        this.sfx(result.ok ? 'gain' : 'denied', 0.45);
        if (result.ok) this.persistState();
        this.refreshInvestmentModal();
        this.showToast(result.message);
      }, C.jade, 66, 22));
      this.modal?.add(this.button(336, y + 10, '转年金', () => {
        const result = convertPendingToAnnuity(this.state, payout.id);
        this.sfx(result.ok ? 'gain' : 'denied', 0.45);
        if (result.ok) this.persistState();
        this.refreshInvestmentModal();
        this.showToast(result.message);
      }, C.clay, 76, 22));
    });

    // 投资卡是 70 高、以 y 为中心画的，所以起排要再多留半张卡（35）+ 间隙。
    const optionTop = pendingTop + pendingPayouts.slice(0, 2).length * 30 + 36;
    // 卡片压到 60 高、步长 64：满配（3 持仓 + 2 待领 + 借款）时底部仍在「返回」按钮之上。
    const INVEST_CARD_H = 60;
    const INVEST_CARD_STEP = 64;
    INVESTMENT_OPTIONS.forEach((option, index) => {
      const y = optionTop + index * INVEST_CARD_STEP;
      const accent = option.style === '风投' ? C.clay : C.jade;
      const quote = investmentQuote(this.state, option);
      const failureText = quote.failurePayout > 0 ? `败 ${quote.failurePayout}` : '败归零';
      const principalText = option.allIn ? `全押 ${quote.principal}` : `本金 ${quote.principal}`;
      const titleText = option.allIn ? `${option.name} · 梭哈` : `${option.name} · ${option.style}`;
      this.modal?.add(this.add.rectangle(215, y, 372, INVEST_CARD_H, C.panel, 0.82)
        .setStrokeStyle(1, accent, 0.54));
      this.modal?.add(this.text(40, y - 25, titleText, 13, accent, '700'));
      this.modal?.add(this.text(
        40,
        y - 6,
        `${principalText} · ${option.termYears}年 · 中 ${Math.round(option.successRate * 100)}%`,
        10,
        C.ink,
        '600',
      ));
      this.modal?.add(this.text(40, y + 11, `成 ${quote.successPayout} · ${failureText}`, 10, C.muted));
      const disabled = holdings.length >= holdingCap
        || purchaseUsed
        || this.state.silver < quote.payable
        || Boolean(option.allIn && quote.cashAvailable <= 0);
      const buttonLabel = purchaseUsed
        ? '本年已投'
        : holdings.length >= holdingCap
          ? '持仓已满'
          : option.allIn && quote.cashAvailable <= 0
            ? `留 ${quote.reserve}`
            : this.state.silver < quote.payable
              ? '银钱不足'
              : option.allIn
                ? `押 ${quote.principal}`
                : `投 ${quote.principal}`;
      const action = this.button(344, y + 2, buttonLabel, () => {
        const result = buyInvestment(this.state, option.id);
        this.sfx(result.ok ? 'gain' : 'denied', result.ok ? 0.45 : 0.4);
        if (!result.ok) {
          this.showToast(result.message);
          return;
        }
        this.persistState();
        // 投完不要把人踹出投资台：面板原地刷新成「本年已投 + 新持仓」，
        // 玩家能立刻看到刚买的这笔。底层页面等真正关面板时再统一重绘（mainContentDirty）。
        this.mainContentDirty = true;
        this.openInvestmentModal();
        this.showToast(result.message);
      }, disabled ? C.panelRaised : option.style === '风投' ? C.clay : C.jade, 92, 34);
      if (disabled) action.setAlpha(0.62);
      this.modal?.add(action);
    });
    // 银号借款：只做「专项抵押」，借钱当场换成某项产业的一级，不进自由银库（§6.6）。
    const footerY = optionTop + INVESTMENT_OPTIONS.length * INVEST_CARD_STEP + 8;
    const loan = this.state.loan;
    if (loan) {
      const due = Math.floor(loan.principal * (1 + loan.rate));
      this.modal?.add(this.text(40, footerY, `欠银号 ${loan.principal} 银 · 第 ${loan.dueYear} 年到期 · 本息 ${due}`, 11, C.clay, '700'));
      // 还款键挪到下一行：欠条文字占满整行，右侧按钮会压住「本息 …」。
      this.modal?.add(this.button(342, footerY + 30, this.state.silver >= due ? `还 ${due}` : '银钱不足', () => {
        const result = repayLoan(this.state);
        this.sfx(result.ok ? 'gain' : 'denied', 0.45);
        if (result.ok) this.persistState();
        this.refreshInvestmentModal();
        this.showToast(result.message);
      }, this.state.silver >= due ? C.jade : C.panelRaised, 96, 24));
      if (industryAdAvailable(this.state, 'industry-emergency-loan')) {
        this.modal?.add(this.button(240, footerY + 30, INDUSTRY_AD_LABEL['industry-emergency-loan'], () => {
          void this.requestIndustryAd('industry-emergency-loan', () => {
            this.refreshInvestmentModal();
          });
        }, C.amber, 96, 24));
      }
    } else {
      // 重整排在升级前面：家里揭不开锅时，先救被打回 1 级的产业更要紧。
      const offers = loanOffers(this.state)
        .sort((a, b) => (a.mode === b.mode ? b.cost - a.cost : a.mode === 'recover' ? -1 : 1))
        .slice(0, 3);
      if (!offers.length) {
        this.modal?.add(this.text(40, footerY, '银号不放账：家境尚未拮据，或没有可作抵的产业。', 11, C.muted));
      } else {
        this.modal?.add(this.text(40, footerY, '拿产业作抵（两年后还本息 ×1.3，银钱不进口袋）', 11, C.muted));
        offers.forEach((offer, index) => {
          const name = INDUSTRY_DEFS[offer.key].name;
          const label = `${name}${offer.mode === 'recover' ? '重整' : '升一级'}·押${offer.credit}`;
          this.modal?.add(this.button(80 + index * 118, footerY + 20, label, () => {
            const result = takeLoan(this.state, offer.key, offer.mode);
            this.sfx(result.ok ? 'gain' : 'denied', result.ok ? 0.45 : 0.4);
            if (result.ok) this.persistState();
            this.refreshInvestmentModal();
            this.showToast(result.message);
          }, C.amber, 112, 24));
        });
      }
    }
    // 原先这句「孤狼风投留两年家用后全押」是策划案口径，玩家读不懂；改成一句操作说明。
    // 注意必须一行放得下：340 宽下超过 26 字会折行，余下的「）。」会孤零零落在「返回产业册」旁边（实测满配页）。
    this.modal?.add(this.text(40, footerY + (loan ? 52 : 40), '每年只可新投一笔；提前转让会折本。', 10, C.muted));
    this.modal?.add(this.button(
      215,
      FamilyScene.DESIGN_H - 58,
      '返回产业册',
      () => { this.closeModal(); this.renderContent(); },
      C.panelRaised,
      150,
      40,
    ));
  }

  private renderEvents(): void {
    this.content.add(this.text(40, 191, '家事簿', 22, C.ink, '700'));
    const pendingIds = pendingEventList(this.state);

    // 标题行与三枚入口按钮原先共用 y≈191–222 这一段：24px 的「家事簿」正好压在
    // 「快捷处理」按钮上，真机截图里是标题被按钮切成两半。改成上下两行——
    // 标题 191 起，入口按钮 221 起，列表从 262 起，三条互不侵占。
    const colTop = 262;
    const leftX = 24;
    const leftW = 382;

    // 家族目标收成一枚入口，点击后弹窗展开，不再常驻半屏
    const doneCount = FAMILY_GOALS.filter((goal) => goal.progress(this.state) >= goal.target).length;
    this.content.add(this.button(78, 238, '快捷处理', () => this.openActionMenu(), C.amber, 100, 34));
    this.content.add(this.button(220, 238, `家族目标 ${doneCount}/${FAMILY_GOALS.length}`, () => this.openGoalsModal(), C.jade, 148, 34));
    this.content.add(this.button(355, 238, '记忆簿', () => this.openMemoryBook(), C.violet, 100, 34));
    // 记忆簿里可能压着一封没拆的「明日回响」，用红点提示，避免玩家以为错过了就没了。
    if (this.state.returnHook && returnHookReady(this.state)) {
      this.content.add(this.redDot(398, 224, 6));
    }

    // ===== 待办家事：整栏铺满，有待办时才撑开高度 =====
    const listTop = colTop + 42;
    const gap = 6;
    const itemH = 52;
    const listHeight = pendingIds.length === 0 ? 0 : pendingIds.length * itemH + (pendingIds.length - 1) * gap;
    const panelBottom = pendingIds.length === 0 ? colTop + 78 : listTop + listHeight + 14;
    this.content.add(this.add.rectangle(leftX + leftW / 2, (colTop + panelBottom) / 2, leftW, panelBottom - colTop, C.panel, 0.55)
      .setStrokeStyle(1, C.line, 0.5));
    this.content.add(this.text(leftX + 16, colTop + 10, '待办家事 · 可暂缓', 15, C.amber, '700'));

    if (pendingIds.length === 0) {
      this.content.add(this.text(leftX + leftW - 16, colTop + 13, '本年已了结', 12, C.muted).setOrigin(1, 0));
      const tip = this.text(leftX + 16, colTop + 42, '待办可留到下一年，推进不会被阻止。', 13, C.jade);
      tip.setWordWrapWidth(leftW - 32, true);
      tip.setLineSpacing(4);
      this.content.add(tip);
    } else {
      pendingIds.forEach((eventId, i) => {
        const event = FAMILY_EVENTS.find((item) => item.id === eventId);
        if (!event) return;
        const cy = listTop + i * (itemH + gap) + itemH / 2;
        const urgent = event.urgency === 'urgent';
        const accent = urgent ? C.clay : C.amber;
        const card = this.add.rectangle(leftX + leftW / 2, cy, leftW - 24, itemH, C.panelRaised, 0.92)
          .setStrokeStyle(1, accent, urgent ? 0.82 : 0.55);
        card.setInteractive({ useHandCursor: true });
        this.content.add(card);
        this.content.add(this.add.circle(leftX + 28, cy, 11, accent, urgent ? 0.22 : 0.16)
          .setStrokeStyle(1, accent, urgent ? 0.95 : 0.7));
        this.content.add(this.text(leftX + 28, cy, urgent ? '急' : String(i + 1), 12, accent, '700').setOrigin(0.5));
        this.content.add(this.text(leftX + 50, cy, event.title, 15, C.ink, '700').setOrigin(0, 0.5));
        this.content.add(this.text(leftX + leftW - 26, cy, '现在处理 ▸', 12, urgent ? C.clay : C.muted).setOrigin(1, 0.5));
        card.on('pointerdown', () => this.openEventProcessing(eventId));
      });
    }

    // ===== 日用补贴：固定栏位，看激励广告每年可领一次 =====
    const subsidyTop = panelBottom + 22;
    const subsidyH = 48;
    const subsidyCenter = subsidyTop + subsidyH / 2;
    const subsidyLeft = dailySubsidyRemaining(this.state);
    const subsidyAmount = dailySubsidyAmount(this.state);
    const subsidyAlive = subsidyLeft > 0;
    this.content.add(this.add.rectangle(leftX + leftW / 2, subsidyCenter, leftW, subsidyH, C.panelRaised, subsidyAlive ? 0.9 : 0.5)
      .setStrokeStyle(1.1, subsidyAlive ? C.amber : C.line, subsidyAlive ? 0.66 : 0.36));
    this.content.add(this.add.circle(leftX + 27, subsidyCenter, 12, C.amber, subsidyAlive ? 0.18 : 0.07)
      .setStrokeStyle(1, C.amber, subsidyAlive ? 0.75 : 0.3));
    this.content.add(this.text(leftX + 27, subsidyCenter, '赏', 13, subsidyAlive ? C.amber : C.muted, '700').setOrigin(0.5));
    this.content.add(this.text(leftX + 50, subsidyCenter - 11, '日用补贴 · 随家业增长', 15, subsidyAlive ? C.ink : C.muted, '700'));
    this.content.add(this.text(leftX + 50, subsidyCenter + 6, subsidyAlive
      ? `看广告领 ${subsidyAmount} 银 · 每年 ${DAILY_SUBSIDY_LIMIT} 次`
      : '本年已领取 · 明年再来', 12, C.muted));
    this.content.add(this.button(leftX + leftW - 62, subsidyCenter, subsidyAlive ? '看广告领' : '已领取', () => this.claimDailySubsidyByAd(), subsidyAlive ? C.jade : C.panelRaised, 92, 32));

    // ===== 最近纪事：常驻在待办与补贴之下，占满剩余空间 =====
    // 「最近纪事」标题画在 viewportTop - 30，所以这里要额外留出标题的高度与间距，
    // 否则标题会正好压在日用补贴栏的下底边上。
    this.renderHistoryLog(subsidyTop + subsidyH + 58, FamilyScene.ACTION_STATUS_Y - 14);
    this.renderActionBar();
  }

  /** 家事条目点击：提为当前事件，弹出处理界面。 */
  private openEventProcessing(eventId: string): void {
    this.notePage(`openEventProcessing(${String(eventId)})`, () => this.openEventProcessing(eventId));
    const selected = selectEventForProcessing(this.state, eventId);
    if (!selected.ok) { this.showToast(selected.message); return; }
    const event = FAMILY_EVENTS.find((item) => item.id === this.state.pendingEvent);
    if (!event) return;
    if (this.shouldShowTutorial() && this.state.tutorialStep === 5 && eventId === FIRST_YEAR_TUTORIAL_EVENT_ID) {
      this.destroyTutorialOverlay();
    }
    this.sfx('event', 0.45);
    this.openModal(event.urgency === 'urgent' ? `紧急家事 · ${event.title}` : event.title, event.body);
    this.modalBackAction = () => this.renderContent();
    // 测量正文高度，选项整块在剩余空间里垂直居中，避免全挤在顶部
    const measure = this.text(0, -3000, event.body, 16);
    measure.setWordWrapWidth(372, true);
    const bodyH = measure.height;
    measure.destroy();

    const choiceH = 46;
    const gapUnderButton = 6;
    const gapUnderDetail = 16;
    // 福星高照会放大正向收益，选项说明直接写出加成后的实际到手数字。
    const detailTextOf = (choice: (typeof event.choices)[number]): string => {
      const preview = eventChoiceResourceGain(this.state, choice);
      if (!preview.luckyBonus) return choice.detail ?? '';
      const parts: string[] = [];
      if (preview.silver > 0) parts.push(`银钱 ${preview.silver}`);
      if (preview.influence > 0) parts.push(`势力 ${preview.influence}`);
      const note = parts.length ? ` · 福星高照加成后：${parts.join('、')}` : ' · 福星高照：本次收益已加成';
      return (choice.detail ?? '') + note;
    };
    // 先量出每项说明文字的高度，才能算出整块选项的总高并居中
    const detailHeights = event.choices.map((choice) => {
      const detailText = detailTextOf(choice);
      if (!detailText) return 0;
      const probe = this.text(0, -3000, detailText, 12);
      probe.setWordWrapWidth(300, true);
      probe.setLineSpacing(3);
      const height = probe.height;
      probe.destroy();
      return height;
    });
    const blockHeight = event.choices.reduce((sum, choice, i) => sum + (detailHeights[i]
      ? choiceH + gapUnderButton + detailHeights[i] + gapUnderDetail
      : choiceH + 18), 0);

    const listTop = 92 + bodyH + 26;
    const listBottom = FamilyScene.DESIGN_H - 127;
    let y = listTop + Math.max(0, (listBottom - listTop - blockHeight) / 2) + choiceH / 2;
    event.choices.forEach((choice, i) => {
      const affordable = canAffordChoice(this.state, choice, event.id);
      const btn = this.button(215, y, choice.label, () => {
        if (!affordable) { this.handleUnaffordableChoice(choice); return; }
        this.resolveEventFromModal(i);
      }, !affordable ? C.panelRaised : i === 0 ? C.jade : C.amber, 320, choiceH);
      if (!affordable) {
        btn.setAlpha(0.58);
        btn.list.forEach((ch) => {
          const asText = ch as Phaser.GameObjects.Text;
          if (asText && typeof asText.setColor === 'function') asText.setColor('#9fb0a4');
        });
      }
      this.modal?.add(btn);
      // 按钮以中心为锚点，向下排版时需让出半个按钮高度，否则说明文字会被下一项按钮压住
      const detailText = detailTextOf(choice);
      if (detailText) {
        const detailTop = y + choiceH / 2 + gapUnderButton;
        const detailObj = this.text(215, detailTop, detailText, 12, C.muted).setOrigin(0.5, 0);
        detailObj.setWordWrapWidth(300, true);
        detailObj.setLineSpacing(3);
        this.modal?.add(detailObj);
        y = detailTop + detailObj.height + gapUnderDetail + choiceH / 2;
      } else {
        y += choiceH + 18;
      }
    });
    this.renderEventAdActions(event);
  }

  /** 负面家事的可选广告援手：只挂在当前事件上，不直接改变全局资源。 */
  private renderEventAdActions(event: FamilyEvent): void {
    const canClaimRelief = eventAdReliefAvailable(this.state, event.id);
    const hasIndustryDamage = event.choices.some((choice) => Boolean(choice.industryDamage));
    const hasMarriageDelay = event.choices.some((choice) => (choice.marriageBlockYears ?? 0) > 0);
    const reliefLabel = hasIndustryDamage ? '看广告请援手' : hasMarriageDelay ? '看广告请中人' : `看广告筹银 +${EVENT_AD_RELIEF_SILVER}`;
    const needsMedicine = (event.id === 'illness' || event.id === 'accident')
      && this.state.medicine < 1
      && event.choices.some((choice) => Number(choice.medicine ?? 0) < 0);
    const centerY = FamilyScene.DESIGN_H - 84;
    const renderReliefStatus = (): void => {
      this.modal?.add(this.text(40, centerY - 9, '广告援手已备妥 · 可抵银或减轻本件损失', 12, C.jade, '700'));
    };
    const renderReliefButton = (x: number, width: number): void => {
      this.modal?.add(this.button(x, centerY, reliefLabel, () => {
        this.claimEventReliefFromAd(event.id);
      }, C.amber, width, 36));
    };
    const renderMedicineButton = (x: number, width: number): void => {
      this.modal?.add(this.button(x, centerY, '看广告求药 +1', () => {
        this.claimEmergencyMedicineForEvent(event.id);
      }, C.jade, width, 36));
    };

    if (eventAdReliefFor(this.state, event.id) > 0 && needsMedicine) {
      renderReliefStatus();
      renderMedicineButton(308, 148);
      return;
    }
    if (canClaimRelief && needsMedicine) {
      renderReliefButton(122, 148);
      renderMedicineButton(308, 148);
      return;
    }
    if (canClaimRelief) {
      renderReliefButton(215, 320);
      return;
    }
    if (needsMedicine) renderMedicineButton(215, 320);
  }

  private claimEventReliefFromAd(eventId: string): void {
    if (!eventAdReliefAvailable(this.state, eventId)) {
      this.showToast('这件家事暂时没有可领取的援手，或本件已经领取过。');
      return;
    }
    this.playRewardAd('event-relief', '广告未看完，家事援手未到账。').then((ad) => {
      if (!ad.ok) { this.showToast(ad.message); return; }
      const result = claimEventAdRelief(this.state, eventId);
      if (!result.ok) { this.showToast(result.message); return; }
      this.sfx('gain', 0.5);
      this.persistState();
      this.closeModal();
      this.openEventProcessing(eventId);
      this.showToast(result.message);
    });
  }

  private claimEmergencyMedicineForEvent(eventId: string): void {
    if (this.state.pendingEvent !== eventId || this.state.medicine >= 1) {
      this.showToast('当前家事不再需要应急药材。');
      return;
    }
    this.playRewardAd('emergency-medicine', '广告未看完，未获得药材。').then((ad) => {
      if (!ad.ok) { this.showToast(ad.message); return; }
      if (this.state.pendingEvent !== eventId) {
        this.showToast('家事状态已变化，药材未发放。');
        return;
      }
      this.state.medicine += 1;
      this.sfx('gain', 0.5);
      this.persistState();
      this.closeModal();
      this.openEventProcessing(eventId);
      this.showToast('获得一份应急药材，可继续处理这件家事。');
    });
  }

  /** 从家事处理弹窗确认选择：处理后回家事簿列表。 */
  private resolveEventFromModal(choiceIndex: number): void {
    if (!this.state.pendingEvent) return;
    const completingTutorialEvent = this.shouldShowTutorial()
      && this.state.tutorialStep === 5
      && this.state.pendingEvent === FIRST_YEAR_TUTORIAL_EVENT_ID;
    const result = applyEventChoice(this.state, this.state.pendingEvent, choiceIndex);
    this.sfx(result.ok ? 'confirm' : 'denied', 0.45);
    if (!result.ok) { this.showToast(result.message); return; }
    if (completingTutorialEvent) {
      this.state.tutorialStep = 6;
      this.state.selectedTab = 'family';
    }
    this.persistState();
    this.closeModal();
    this.renderContent();
    this.showToast(result.message);
  }

  private clearHistoryScroller(): void {
    this.historyHitArea?.destroy();
    this.historyHitArea = undefined;
    this.historyScrollThumb?.destroy();
    this.historyScrollThumb = undefined;
    this.historyMaskShape?.destroy();
    this.historyMaskShape = undefined;
    this.historyContent = undefined;
    this.historyScroll = 0;
    this.historyMaxScroll = 0;
    this.historyDragging = false;
  }

  private clearIndustryScroller(): void {
    if (this.industryWheelHandler) {
      this.input.off('wheel', this.industryWheelHandler);
      this.industryWheelHandler = undefined;
    }
    this.industryHitArea?.destroy();
    this.industryHitArea = undefined;
    this.industryScrollThumb?.destroy();
    this.industryScrollThumb = undefined;
    this.industryMaskShape?.destroy();
    this.industryMaskShape = undefined;
    this.industryContent = undefined;
    this.industryScroll = 0;
    this.industryMaxScroll = 0;
    this.industryDragging = false;
  }

  private clearFamilyScroller(): void {
    if (this.familyWheelHandler) {
      this.input.off('wheel', this.familyWheelHandler);
      this.familyWheelHandler = undefined;
    }
    if (this.familyPointerDownHandler) {
      this.input.off('pointerdown', this.familyPointerDownHandler);
      this.familyPointerDownHandler = undefined;
    }
    if (this.familyPointerMoveHandler) {
      this.input.off('pointermove', this.familyPointerMoveHandler);
      this.familyPointerMoveHandler = undefined;
    }
    if (this.familyPointerUpHandler) {
      this.input.off('pointerup', this.familyPointerUpHandler);
      this.familyPointerUpHandler = undefined;
    }
    this.familyHitArea?.destroy();
    this.familyHitArea = undefined;
    this.familyScrollThumb?.destroy();
    this.familyScrollThumb = undefined;
    // 行容器会随 content 一起销毁，这里只丢掉引用，避免留下已销毁的对象。
    this.familyRows.clear();
    this.familyMembers = [];
    this.pendingPortraitKeys.clear();
    this.familyMaskShape?.destroy();
    this.familyMaskShape = undefined;
    this.familyContent = undefined;
    this.familyScroll = 0;
    this.familyMaxScroll = 0;
    this.familyPointerId = null;
    this.familyPointerMoved = false;
  }

  private renderHistoryLog(viewportTop: number, viewportBottom: number): void {
    const viewportHeight = Math.max(120, viewportBottom - viewportTop);
    const viewportWidth = 382;
    this.historyViewportTop = viewportTop;
    this.historyViewportHeight = viewportHeight;
    const history = this.state.eventHistory.length
      ? this.state.eventHistory
      : [this.state.lastYearSummary, '族谱等待下一件大事。'];
    const visibleHistory = history.slice(0, Math.min(FamilyScene.MAX_VISIBLE_HISTORY, MAX_EVENT_HISTORY));

    const titleY = viewportTop - 30;
    this.content.add(this.text(40, titleY, '最近纪事', 16, C.ink, '700'));
    const scrollHint = this.text(390, titleY + 2, '上下滑动查看', 12, C.muted).setOrigin(1, 0);
    scrollHint.setVisible(false);
    this.content.add(scrollHint);
    this.content.add(this.add.rectangle(215, viewportTop + viewportHeight / 2, viewportWidth, viewportHeight, C.panel, 0.76)
      .setStrokeStyle(1, C.line, 0.75));

    this.historyContent = this.add.container(40, viewportTop);
    this.content.add(this.historyContent);
    let offsetY = 0;
    visibleHistory.forEach((entry, index) => {
      const line = this.text(0, offsetY, entry, 14, index === 0 ? C.ink : C.muted);
      line.setWordWrapWidth(354, true);
      line.setLineSpacing(3);
      this.historyContent?.add(line);
      offsetY += Math.max(24, line.height + 8);
    });

    const contentHeight = Math.max(viewportHeight, offsetY);
    this.historyMaxScroll = Math.max(0, contentHeight - viewportHeight);
    this.historyScroll = Math.min(this.historyScroll, this.historyMaxScroll);
    scrollHint.setVisible(this.historyMaxScroll > 0);
    this.historyMaskShape = this.add.graphics();
    this.historyMaskShape.setVisible(false);
    this.historyMaskShape.fillStyle(0xffffff, 1);
    this.historyMaskShape.fillRect(24 * this.dpr, (this.content.y + viewportTop) * this.dpr, viewportWidth * this.dpr, viewportHeight * this.dpr);
    this.historyContent.setMask(this.historyMaskShape.createGeometryMask());
    this.updateHistoryScrollPosition();

    if (this.historyMaxScroll > 0) {
      const thumbHeight = Math.max(18, Math.round((viewportHeight / contentHeight) * viewportHeight));
      this.content.add(this.add.rectangle(401, viewportTop + thumbHeight / 2 + 3, 3, thumbHeight, C.jade, 0.85));
      this.historyScrollThumb = this.content.list[this.content.list.length - 1] as Phaser.GameObjects.Rectangle;
    }

    this.historyHitArea = this.add.rectangle(215, viewportTop + viewportHeight / 2, viewportWidth, viewportHeight, 0xffffff, 0.001)
      .setInteractive({ useHandCursor: false });
    this.content.add(this.historyHitArea);
    this.historyHitArea.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (!this.historyMaxScroll) return;
      this.historyDragging = true;
      this.historyDragStartY = this.uiY(pointer);
      this.historyDragStartScroll = this.historyScroll;
    });
    this.historyHitArea.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.historyDragging || !pointer.isDown) return;
      this.historyScroll = Phaser.Math.Clamp(
        this.historyDragStartScroll - (this.uiY(pointer) - this.historyDragStartY),
        0,
        this.historyMaxScroll,
      );
      this.updateHistoryScrollPosition();
    });
    this.historyHitArea.on('pointerup', () => { this.historyDragging = false; });
    this.historyHitArea.on('pointerout', () => { this.historyDragging = false; });
  }

  private updateHistoryScrollPosition(): void {
    if (!this.historyContent) return;
    this.historyContent.y = this.historyViewportTop - this.historyScroll;
    if (this.historyScrollThumb && this.historyMaxScroll > 0) {
      const trackHeight = this.historyViewportHeight - this.historyScrollThumb.height;
      this.historyScrollThumb.y = this.historyViewportTop + this.historyScroll / this.historyMaxScroll * trackHeight + this.historyScrollThumb.height / 2;
    }
  }

  private updateIndustryScrollPosition(viewportTop: number): void {
    if (!this.industryContent) return;
    this.industryContent.y = viewportTop - this.industryScroll;
    if (this.industryScrollThumb && this.industryMaxScroll > 0) {
      // 视口高度是动态的（随设计高度与条目数收紧），写死 398 会让滚动条比例对不上。
      const viewportHeight = this.industryViewportHeight;
      const contentHeight = viewportHeight + this.industryMaxScroll;
      const trackHeight = viewportHeight - this.industryScrollThumb.height;
      this.industryScrollThumb.y = viewportTop + this.industryScroll / this.industryMaxScroll * trackHeight + this.industryScrollThumb.height / 2;
      this.industryScrollThumb.setAlpha(contentHeight > viewportHeight ? 0.72 : 0);
    }
  }

  private updateFamilyScrollPosition(viewportTop: number, viewportHeight: number, contentHeight: number): void {
    if (!this.familyContent) return;
    this.familyContent.y = viewportTop - this.familyScroll;
    // 滚动后按新的可视区间补齐/回收行，保证任意时刻只常驻视口附近的行。
    this.syncFamilyRows();
    if (this.familyScrollThumb && this.familyMaxScroll > 0) {
      const trackHeight = viewportHeight - this.familyScrollThumb.height;
      this.familyScrollThumb.y = viewportTop
        + this.familyScroll / this.familyMaxScroll * trackHeight
        + this.familyScrollThumb.height / 2;
      this.familyScrollThumb.setAlpha(contentHeight > viewportHeight ? 0.78 : 0);
    }
  }

  /**
   * 家族列表按可视区间建行：只保留 [首个可见行 - 2, 末个可见行 + 2]，
   * 其余整行销毁。族人数再多，界面上的对象数也只跟屏幕高度有关。
   */
  private syncFamilyRows(): void {
    if (!this.familyContent) return;
    const rowHeight = FamilyScene.FAMILY_ROW_HEIGHT;
    const total = this.familyMembers.length;
    if (!total) {
      this.familyRows.forEach((node) => node.destroy(true));
      this.familyRows.clear();
      return;
    }
    const rowsInView = Math.ceil(this.familyViewportHeight / rowHeight) + 1;
    const first = Math.max(0, Math.floor(this.familyScroll / rowHeight) - FamilyScene.FAMILY_ROW_BUFFER);
    const last = Math.min(total - 1, first + rowsInView + FamilyScene.FAMILY_ROW_BUFFER * 2);
    for (const [index, node] of [...this.familyRows]) {
      if (index < first || index > last) {
        node.destroy(true);
        this.familyRows.delete(index);
      }
    }
    for (let index = first; index <= last; index++) {
      if (this.familyRows.has(index)) continue;
      const member = this.familyMembers[index];
      if (!member) continue;
      this.renderMember(member, 40, index * rowHeight, index);
    }
    this.requestFamilyPortraits();
  }

  private isFamilyViewportPointer(pointer: Phaser.Input.Pointer): boolean {
    const x = this.uiX(pointer);
    const y = this.uiY(pointer);
    const viewportLeft = 215 - 382 / 2;
    const viewportRight = viewportLeft + 382;
    const viewportTop = this.content.y + this.familyViewportTop;
    const viewportBottom = viewportTop + this.familyViewportHeight;
    return x >= viewportLeft && x <= viewportRight && y >= viewportTop && y <= viewportBottom;
  }

  /**
   * 底部动作栏。statusRight 用于把「离线收益已结算」这类装饰提示替换成页面自己的资产概览
   * （产业册用来放药材 / 宝物 / 成就），宽度放不下时自动缩小，绝不挤到「家用 · 年支」那一行。
   */
  private renderActionBar(statusRight = '离线收益已结算'): void {
    // Keep the action bar inside a mobile-safe bottom gutter instead of sitting on the canvas edge.
    const actionBarY = FamilyScene.ACTION_BAR_Y;
    const actionStatusY = FamilyScene.ACTION_STATUS_Y;
    // 背板向上加高到「家用 · 年支」那一行：浅色小字不再直接压在背景插画上
    const backingTop = actionStatusY - 8;
    const backingBottom = actionBarY + 44;
    const actionBacking = this.add.rectangle(215, (backingTop + backingBottom) / 2, 420, backingBottom - backingTop, C.bg, 0.82);
    actionBacking.setStrokeStyle(1, C.line, 0.34);
    this.content.add(actionBacking);
    const statusText = this.text(390, actionStatusY, statusRight, 10, C.muted).setOrigin(1, 0);
    const statusAvail = 210;
    if (statusText.width > statusAvail) statusText.setScale(statusAvail / statusText.width);
    this.content.add(statusText);
    // 家用状态常驻：殷实 / 拮据 / 危急 / 亏空，一眼看得见家道兴衰
    const finance = financeSummary(this.state);
    const financeColor = finance.stage >= 2 ? C.clay : finance.stage === 1 ? C.amber : C.jade;
    this.content.add(this.text(40, actionStatusY - 1,
      `家用 ${finance.stageLabel} · 年支 ${finance.expense.total} 银`,
      11, financeColor, '700'));
    // 设置钮已移到右上角（见 buildFrame）；右侧保留大地图直达入口，
    // 家事快捷处理改放到「家事簿」标题行，不再占用地图入口。
    this.content.add(this.button(116, actionBarY, '推进一年', () => this.advanceYear(), C.clay, 180, 44));
    this.content.add(this.button(306, actionBarY, '大地图', () => this.openRealmMap(), C.jade, 180, 44));
    const mapBusiness = this.mapBusinessCount();
    if (mapBusiness > 0) {
      // 贴住按钮右上角内缘，半颗压在边框上会显得脏
      this.content.add(this.redDot(386, actionBarY - 13, 7, mapBusiness));
    }
  }

  private advanceYear(): void {
    // 真机上快速连点「推进一年」时，岁末报告是个静态弹层，底下的按钮仍然可点，
    // 第二下会把年份再推一年、再叠一层报告，最后表现成整局卡死。这里双重防守：
    // 结算期间置位丢弃重复调用 + 报告自身挂起底层输入。
    if (this.advancingYear) return;
    this.advancingYear = true;
    // 普通家事、皇城与大宅待办均可暂缓；只有已经踏上的地图遭遇仍需收尾。
    // 先剔除旧存档里指向已删除事件的遭遇，避免「看不到也点不开」的标记挡住整年。
    if (pruneInvalidMapEncounters(this.state)) this.persistState();
    const completingTutorial = this.shouldShowTutorial() && this.state.tutorialStep === 6;
    const result = advanceYear(this.state);
    if (!result.ok) {
      this.advancingYear = false;
      this.sfx('denied', 0.4);
      this.showToast(result.message);
      this.state.selectedTab = 'events';
      this.renderContent();
      return;
    }
    this.sfx('advance', 0.5);
    this.time.delayedCall(950, () => this.sfx('report', 0.5));
    if (result.child) this.time.delayedCall(1750, () => this.sfx('birth', 0.5));
    if (result.deaths?.length) this.time.delayedCall(2500, () => this.sfx('death', 0.5));
    prepareNextMapYear(this.state);
    ensureMapEncounters(this.state);
    prepareCourtYear(this.state);
    prepareHouseholdYear(this.state);
    settleRelationshipYear(this.state);
    // 场景 NPC 关系阈值：一年最多一条，必须排在 settleRelationshipYear 之后，
    // 让本年的关系变化先落定，再判断是否跨过信任/怨气门槛。
    settleNpcThresholds(this.state);
    this.pendingUnlockStories = checkSystemUnlocks(this.state);
    if (completingTutorial) {
      this.state.tutorialStep = 7;
      this.state.tutorialSkipped = false;
      this.state.tutorialCompleted = true;
    }
    this.persistState();
    void this.submitInfluenceScore();
    // 家族已走到尽头（失败封档）或刚达成一条成功线：年终报告之后弹出结局页。
    // 失败优先：两者理论上不会同时存在，这里仍按失败优先取，避免报喜盖过报丧。
    const terminalEnding = this.state.ending ?? this.state.successEnding ?? undefined;
    if (terminalEnding) {
      this.pendingEndingId = terminalEnding;
      this.pendingUnlockStories = [];
    }
    // 先重绘主界面、再弹岁末报告：反过来的话报告先挂起输入，紧接着 renderContent
    // 又会造出一套全新的可点按钮躺在报告底下，连点就会重复结算（卡死的根源）。
    this.renderContent();
    // 这一版界面就是结算后的最新状态，没必要等报告关闭时再重绘一次：
    // 否则玩家点「确定」会看到同一页淡入两次（闪两下）。
    this.mainContentDirty = false;
    this.showYearlyReport(result.child?.id ?? null);
    if (completingTutorial) this.showToast('经营引导完成，之后可以自由安排每一年的取舍。');
  }

  private showYearlyReport(newbornId: number | null = null): void {
    const events = this.state.eventHistory.slice(0, 18);
    this.modal = this.add.container(0, 0).setDepth(50);
    this.modal.add(this.fullScreenFill(0x050d0a, 0.95));
    // 面板高度不再写死 600：早期年份只有三四行收支时，固定高度的面板会在
    // 内容下方留出大半屏空白，像界面没渲染完。这里先把正文排进一个临时容器，
    // 量出真实内容高度后再决定面板多高，最后统一摆放背景、标题与滚动条。
    const maxPanelH = Math.min(600, FamilyScene.DESIGN_H - 36);
    this.reportContent = this.add.container(40, 0);
    // advanceYear 先把年份 +1 再结算，事件与「族中纪事」都按新年号记录，报告需用同一年号才能对上
    const reportYear = this.state.year;
    // Filter only events from the reporting year, strip year prefix
    const yearEvents = events
      .filter((ev) => ev.includes(`第${reportYear}年`) || ev.includes(`第${reportYear}年`))
      .map((ev) => ev.replace(`第${reportYear}年，`, '').replace(`第${reportYear}年，`, ''));
    let y = 0;
    const income = this.state.lastAnnualIncome ?? 0;
    // 统一按实际换行高度排版，杜绝长句重叠
    const addReportLine = (lineText: string, size: number, color: number, indent = 16, weight = '700'): void => {
      const t = this.text(indent, y, lineText, size, color, weight);
      t.setWordWrapWidth(340 - indent, true);
      t.setLineSpacing(3);
      this.reportContent!.add(t);
      y += t.height + 7;
    };
    const addReportSection = (title: string): void => {
      this.reportContent!.add(this.text(0, y, title, 15, C.amber, '700'));
      y += 27;
    };

    // ◆ 家业收支
    addReportSection('◆ 家业收支');
    const finance = financeSummary(this.state);
    // 优先用"定格明细"：结算时的人口与产业口径，保证各行加起来正好等于本年结余
    const settled = this.state.lastSettlement;
    const settledIncome = settled ? settled.income : income;
    const settledOther = settled?.otherIncome ?? 0;
    const settledUpkeep = settled ? settled.upkeep : finance.expense.upkeep;
    const settledMaintenance = settled ? settled.maintenance : finance.expense.maintenance;
    const settledHeads = settled ? settled.heads : finance.expense.heads;
    const settledLifestyle = settled ? settled.lifestyle : finance.expense.lifestyle;
    // 括号里写明年号与「实收」：产业册卡片上写的是「来年预计 +N」，两处数字天然差一年，
    // 不标注的话玩家会以为账目对不上（实测截图里产业册 +1198 与报告 +844 并存）。
    addReportLine(`产业收入  +${settledIncome} 银（第${reportYear}年实收）`, 14, C.highlight);
    if (settledOther !== 0) {
      addReportLine(`其他进项  ${settledOther > 0 ? '+' : ''}${settledOther} 银`, 13, settledOther > 0 ? C.highlight : C.clay, 16, '400');
    }
    // 外演单独一行（Q10）：银钱已在「其他进项」里，这里只是让玩家看清这一笔从哪来，
    // 不计入「产业收入」，也不进「产业年入」目标与分家供奉基数。
    const tourIncome = tourIncomeOf(this.state);
    if (tourIncome > 0) {
      // 献艺京城 / 堂会是当年直接入银库、随商队远行则走岁末现金流，
      // 两种口径都不在「产业收入」里，所以只写「已入银库」，不写「已含在其他进项」以免误导。
      addReportLine(`外演另得  +${tourIncome} 银（已入银库，不计产业年入）`, 13, C.highlight, 16, '400');
    }
    addReportLine(`族人用度  -${settledUpkeep} 银（${settledHeads} 口${settledLifestyle > 1 ? ` · 体面 ×${settledLifestyle}` : ''}）`, 13, C.muted, 16, '400');
    if (settledMaintenance > 0) {
      addReportLine(`产业维护  -${settledMaintenance} 银`, 13, C.muted, 16, '400');
    }
    const netColor = finance.net >= 0 ? C.highlight : C.clay;
    addReportLine(`本年结余  ${finance.net >= 0 ? '+' : ''}${finance.net} 银`, 15, netColor);
    const financeColor = finance.stage >= 2 ? C.clay : finance.stage === 1 ? C.amber : C.jade;
    const runway = finance.yearsLeft >= 99 ? '充裕' : `${finance.yearsLeft.toFixed(1)} 年`;
    addReportLine(`家用${finance.stageLabel} · 积蓄可撑 ${runway}`, 14, financeColor);
    addReportLine(DECLINE_STAGE_HINT[finance.stage], 12, financeColor, 16, '400');
    y += 4;

    // ◆ 族人添减（出生 / 离世）
    // 年度总述里也含「出生 / 离世」字样，别把它当成人丁事件重复列一遍
    const isSettlementLine = (ev: string): boolean => ev.includes('年结算：');
    const birthEvents = yearEvents.filter((ev) => !isSettlementLine(ev) && (ev.includes('出生') || ev.includes('新生儿') || ev.includes('添丁')));
    const deathEvents = yearEvents.filter((ev) => !isSettlementLine(ev) && (ev.includes('离世') || ev.includes('亡故')));
    if (birthEvents.length || deathEvents.length) {
      addReportSection('◆ 族人添减');
      birthEvents.forEach((ev) => addReportLine(ev, 14, C.jade));
      deathEvents.forEach((ev) => addReportLine(ev, 14, C.clay));
      y += 4;
    }

    // ◆ 成长节点（抓周 / 成人礼）
    const growthEvents = yearEvents.filter((ev) => ev.includes('抓周') || ev.includes('成人礼'));
    if (growthEvents.length) {
      addReportSection('◆ 成长节点');
      // 「满一岁自动抓周」与「完成抓周」是同一件事的两条记录，按人名合并，保留带抓周结果的详细那条
      const grabWeekChildName = (ev: string): string | null => {
        if (!ev.includes('抓周')) return null;
        const match = ev.replace(/^第\d+年，/, '').match(/^(.+?)(?:满一岁自动抓周|完成抓周|重新抓周)/);
        return match ? match[1].trim() : null;
      };
      const growthLines: string[] = [];
      const grabLineIndex = new Map<string, number>();
      growthEvents.forEach((ev) => {
        const name = grabWeekChildName(ev);
        if (!name) { growthLines.push(ev); return; }
        const index = grabLineIndex.get(name);
        if (index === undefined) { grabLineIndex.set(name, growthLines.length); growthLines.push(ev); return; }
        if (!growthLines[index].includes('抓到') && ev.includes('抓到')) growthLines[index] = ev;
      });
      growthLines.forEach((ev) => {
        addReportLine(ev, 14, C.violet);
        const childName = grabWeekChildName(ev);
        const child = childName ? this.state.members.find((m) => m.name === childName) : undefined;
        if (!child) return;
        const anomalyLabel = this.text(252, y + 9, child.anomaly ? `现：${child.anomaly}` : '现：凡骨无表', 11, C.muted);
        this.reportContent!.add(anomalyLabel);
        const rerollBtn = this.button(150, y + 17, '看广告换异相', () => {
          this.playRewardAd('reroll-anomaly', '广告未看完，未换异相。').then((ad) => {
            if (!ad.ok) { this.showToast(ad.message); return; }
            const r = rerollAnomaly(this.state, child.id);
            if (!r.ok) { this.showToast(r.message); return; }
            this.sfx('genealogy', 0.5);
            this.persistState();
            anomalyLabel.setText(child.anomaly ? `现：${child.anomaly}` : '现：凡骨无表');
            this.showToast(r.message);
          });
        }, C.amber, 180, 34);
        this.reportContent!.add(rerollBtn);
        y += 44;
      });
      y += 4;
    }

    // ◆ 杂业流水：茶山采茶、渡口调度、戏班外演这些不影响主账、但玩家会惦记的结果。
    const craftEvents = yearEvents
      // 节令提示不算杂业流水，否则会与「族中纪事」重复出现。
      .filter((ev) => !isSettlementLine(ev) && !ev.includes('节令') && /茶|渡口|外演|书坊|瓷窑|矿脉|当铺|马场|分号|窑|赎|赝|碎石/.test(ev))
      .slice(0, 4);
    if (craftEvents.length) {
      addReportSection('◆ 杂业流水');
      craftEvents.forEach((ev) => addReportLine(ev, 12, C.muted, 16, '400'));
      y += 4;
    }

    // ◆ 家事吉凶
    const familyEvents = yearEvents.filter((ev) => ev.includes('家事') || ev.includes('已处理'));
    if (familyEvents.length) {
      addReportSection('◆ 家事吉凶');
      familyEvents.forEach((ev) => addReportLine(ev, 13, C.ink, 16, '400'));
      y += 4;
    }

    // ◆ 族中纪事（其余）
    const shown = new Set([...birthEvents, ...deathEvents, ...growthEvents, ...familyEvents, ...craftEvents]);
    const otherEvents = yearEvents.filter((ev) => !shown.has(ev) && !ev.includes('结算：') && !ev.includes('时节将至，可在'));
    if (otherEvents.length) {
      addReportSection('◆ 族中纪事');
      otherEvents.forEach((ev) => addReportLine(ev, 13, C.muted, 16, '400'));
      y += 4;
    }

    // ◆ 危机应对：只在用度吃紧时出现，给玩家明确的翻盘抓手
    if (finance.stage >= 1) {
      addReportSection('◆ 危机应对');
      const sellable = (Object.keys(INDUSTRY_DEFS) as IndustryKey[])
        .filter((key) => (this.state.industries[key]?.level ?? 0) > 0);
      if (sellable.length) {
        this.reportContent!.add(this.button(150, y + 17, `变卖家产（${sellable.length} 项可卖）`, () => {
          this.openSellAssets();
        }, C.amber, 250, 34));
        y += 44;
      }
      // 重整家业：只有被打到 1 级的产业才需要，花小钱买回一级元气。
      const recoverable = (Object.keys(INDUSTRY_DEFS) as IndustryKey[])
        .filter((key) => (this.state.industries[key]?.level ?? 0) === 1);
      if (recoverable.length) {
        this.reportContent!.add(this.button(150, y + 17, `重整家业（${recoverable.length} 项可重整）`, () => {
          this.openRecoverAssets();
        }, C.jade, 250, 34));
        y += 44;
      }
      // 今年没亏空就不显示「求赈济」：按钮要么真的能救急，要么干脆不出现。
      if (finance.stage >= 2 && reliefAvailable(this.state) && this.reliefAmount() > 0) {
        const amount = this.reliefAmount();
        this.reportContent!.add(this.button(150, y + 17, `求赈济 · 看广告得 ${amount} 银`, () => {
          this.playRewardAd('debt-relief', '广告未看完，未发赈济。').then((ad) => {
            if (!ad.ok) { this.showToast(ad.message); return; }
            applyRelief(this.state, this.reliefAmount());
            this.persistState();
            this.sfx('gain', 0.5);
            this.killTweensInTree(this.modal);
            this.modal?.destroy(true);
            this.modal = undefined;
            this.showYearlyReport(newbornId);
          });
        }, C.jade, 250, 34));
        y += 44;
      }
      y += 4;
    }

    // 到这里正文高度已知（y 逐行累加）。按「标题区 58 + 正文 + 上下留白 30 + 页脚 62」
    // 反推面板高度，并夹在 [320, maxPanelH] 之间：
    //   · 内容少的早年 => 面板收紧，不留半屏空白；
    //   · 内容多的乱世 => 面板顶到 600，正文区可滚动。
    const desiredPanelH = Phaser.Math.Clamp(y + 58 + 30 + 62, 320, maxPanelH);
    const panelH = desiredPanelH;
    const panelTop = Math.max(48, Math.round((FamilyScene.DESIGN_H - panelH) / 2));
    const viewportTop = panelTop + 58;
    const viewportHeight = panelH - 145;
    // 面板背景与标题必须在正文之下：正文容器是后建对象，先插底板再插正文即可。
    const panelBg = this.add.rectangle(215, panelTop + panelH / 2, 380, panelH, C.panel, 0.96)
      .setStrokeStyle(2, C.amber, 0.7);
    const panelTitle = this.text(215, panelTop + 20, `第${this.state.year}年·岁末结算`, 20, C.amber, '700')
      .setOrigin(0.5, 0);
    this.modal.add(panelBg);
    this.modal.add(this.add.rectangle(215, panelTop + 0.6, FamilyScene.DESIGN_W, 1.4, C.line, 0.5));
    this.modal.add(panelTitle);
    this.modal.add(this.reportContent);
    this.reportContent.y = viewportTop;
    this.reportMaskShape = this.add.graphics().setVisible(false);
    this.reportMaskShape.fillStyle(0xffffff, 1);
    this.reportMaskShape.fillRect(30 * this.dpr, viewportTop * this.dpr, 370 * this.dpr, viewportHeight * this.dpr);
    this.reportContent.setMask(this.reportMaskShape.createGeometryMask());
    this.reportContent.setDepth(5);

    const contentHeight = Math.max(viewportHeight, y + 8);
    this.reportMaxScroll = Math.max(0, contentHeight - viewportHeight);
    this.reportScroll = 0;
    this.reportHitArea = this.add.rectangle(215, viewportTop + viewportHeight / 2, 370, viewportHeight, 0x000000, 0.001)
      .setInteractive({ useHandCursor: false });
    this.reportHitArea.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.reportDragging = true;
      this.reportDragStartY = this.uiY(pointer);
      this.reportDragStartScroll = this.reportScroll;
    });
    this.reportHitArea.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.reportDragging) return;
      this.reportScroll = Phaser.Math.Clamp(this.reportDragStartScroll + this.reportDragStartY - this.uiY(pointer), 0, this.reportMaxScroll);
      if (this.reportContent) this.reportContent.y = viewportTop - this.reportScroll;
      if (this.reportScrollThumb) this.reportScrollThumb.y = viewportTop + this.reportScroll / Math.max(1, this.reportMaxScroll) * (viewportHeight - 34) + 17;
    });
    this.reportHitArea.on('pointerup', () => { this.reportDragging = false; });
    this.reportHitArea.on('pointerout', () => { this.reportDragging = false; });
    this.modal.add(this.reportHitArea);
    // 拖拽热区必须压到最底层：Phaser 用渲染顺序判定命中优先级，若它盖在内容之上，
    // 「变卖家产 / 求赈济」这类落在滚动区内的按钮就永远点不到。
    this.modal.sendToBack(this.reportHitArea);
    this.reportScrollThumb = this.add.rectangle(397, viewportTop + 17, 3, 34, C.amber, 0.75);
    this.reportScrollThumb.setAlpha(this.reportMaxScroll ? 0.8 : 0);
    this.modal.add(this.reportScrollThumb);
    this.modal.add(this.add.rectangle(215, viewportTop - 4, 370, 1, C.line, 0.8));
    this.modal.add(this.add.rectangle(215, viewportTop + viewportHeight + 4, 370, 1, C.line, 0.8));
    if (newbornId !== null) {
      this.modal?.add(this.button(125, panelTop + panelH - 30, '给新生儿赐名', () => {
        this.openNewbornRename(newbornId, () => this.showYearlyReport(null));
      }, C.jade, 150, 40));
    }
    const closeBtn = this.button(newbornId !== null ? 305 : 215, panelTop + panelH - 30, '确定', () => {
      this.advancingYear = false;
      this.closeModal();
      if (this.pendingEndingId) {
        const ending = this.pendingEndingId;
        this.pendingEndingId = undefined;
        this.showEnding(ending);
        return;
      }
      if (this.state.pendingEvent) {
        this.state.selectedTab = 'events';
        if (this.state.pendingEvent === 'illness') this.sfx('sick', 0.5);
        else if (this.state.pendingEvent === 'accident') this.sfx('accident', 0.5);
        else this.sfx('event', 0.5);
      }
      // 报告里改过家业（变卖家产 / 求赈济）时才需要补一次重绘，正常看完直接关。
      // 本年有待办家事时必须切到「家事」页，那条分支同样绕不开一次重绘。
      if (this.mainContentDirty || this.state.pendingEvent) {
        this.mainContentDirty = false;
        this.renderContent();
      }
      this.showNextUnlockStory();
    }, C.amber, 160, 40);
    this.modal?.add(closeBtn);
    if (yearEvents.some((ev) => ev.includes('抓周'))) this.time.delayedCall(3200, () => this.sfx('grabweek', 0.45));
    // 岁末报告是手搓弹层（没走 openModal），必须自己挂起底层按钮的输入。
    this.suspendGameInput();
    this.mountRoot(this.modal!);
  }

  /** 赈济数额：只够救急，撑不过一年家用。 */
  private reliefAmount(): number {
    // 救济只补「本年收支缺口」，封顶 400：没有亏空就一分领不到，
    // 免得正常年份也能靠广告白拿十几两，把经济压力彻底抹平。
    const expense = annualExpense(this.state).total;
    return reliefCap(this.state.lastAnnualIncome ?? 0, expense);
  }

  /** 变卖家产：家道艰难时降级 / 关停产业换现钱。 */
  private openSellAssets(): void {
    this.notePage(`openSellAssets()`, () => this.openSellAssets());
    this.sfx('tab', 0.4);
    this.openModal('变卖家产', '卖产业换现钱，等级 -1；关停族学、武馆会让对应系统重新变暗，需重新满足条件再开。');
    this.modalBackAction = () => this.showYearlyReport();
    const keys = (Object.keys(INDUSTRY_DEFS) as IndustryKey[])
      .filter((key) => (this.state.industries[key]?.level ?? 0) > 0);
    if (!keys.length) {
      const tip = this.text(48, 260, '家中已无产业可卖。剩下的路只有向姻亲开口、求一笔赈济，或是撑到族中有人出头。', 14, C.muted);
      tip.setWordWrapWidth(330, true);
      tip.setLineSpacing(6);
      this.modal?.add(tip);
    }
    keys.forEach((key, index) => {
      const item = this.state.industries[key];
      const rowY = 250 + index * 62;
      const refund = sellRefund(this.state, key);
      this.modal?.add(this.add.rectangle(215, rowY, 366, 52, C.panelRaised, 0.72).setStrokeStyle(1, C.line, 0.5));
      this.modal?.add(this.text(42, rowY - 18, `${item.name}　${item.level} → ${item.level - 1} 级`, 14, C.ink, '700'));
      this.modal?.add(this.text(42, rowY + 5, `卖后年收入 ${(item.level - 1) * item.annualIncome} 银（现 ${item.level * item.annualIncome} 银）`, 12, C.muted));
      this.modal?.add(this.button(340, rowY, `卖 +${refund}`, () => {
        const result = sellIndustry(this.state, key);
        this.sfx(result.ok ? 'gain' : 'denied', 0.45);
        this.showToast(result.message);
        if (!result.ok) return;
        this.state.declineStage = declineStageOf(this.state);
        this.persistState();
        this.closeModal();
        this.renderContent();
        this.openSellAssets();
      }, C.amber, 104, 40));
    });
    this.modal?.add(this.button(215, FamilyScene.DESIGN_H - 116, '收手', () => {
      this.closeModal();
      this.renderContent();
      if (this.state.pendingEvent) this.state.selectedTab = 'events';
    }, C.jade, 180, 44));
  }

  /** 重整家业：被事故打到 1 级的产业，可用远低于正常升级的价钱买回 1 级。 */
  private openRecoverAssets(): void {
    this.notePage(`openRecoverAssets()`, () => this.openRecoverAssets());
    this.sfx('tab', 0.4);
    this.openModal('重整家业', '只对停在 1 级的产业开放，按各产业底价花银恢复 1 级，比正常升级便宜。');
    this.modalBackAction = () => this.showYearlyReport();
    const keys = (Object.keys(INDUSTRY_DEFS) as IndustryKey[])
      .filter((key) => (this.state.industries[key]?.level ?? 0) === 1);
    // 求助位 industry-revive：本年第一次重整免银。券在领的那一刻记年，用完即作废。
    const reviveFree = reviveVoucherReady(this.state);
    // 没有停在 1 级的产业时不渲染求助位：否则玩家看完广告领到的免单券当场无处可用。
    if (keys.length && industryAdAvailable(this.state, 'industry-revive')) {
      this.modal?.add(this.button(215, 212, `${INDUSTRY_AD_LABEL['industry-revive']}（首项免银）`, () => {
        void this.requestIndustryAd('industry-revive', () => {
          this.closeModal();
          this.openRecoverAssets();
        });
      }, C.amber, 240, 28));
    } else if (keys.length && reviveFree) {
      this.modal?.add(this.text(42, 205, '匠人已应下：本年第一项重整不花银。', 12, C.jade).setWordWrapWidth(330, true));
    }
    if (!keys.length) {
      const tip = this.text(48, 260, '眼下没有停在 1 级的产业。', 14, C.muted);
      tip.setWordWrapWidth(330, true);
      this.modal?.add(tip);
    }
    keys.forEach((key, index) => {
      const item = this.state.industries[key];
      const cost = industryRecoveryCost(key);
      // 从 256 起排：上面多了一条求助位/免单提示，避免压住第一行。
      const rowY = 256 + index * 62;
      this.modal?.add(this.add.rectangle(215, rowY, 366, 52, C.panelRaised, 0.72).setStrokeStyle(1, C.line, 0.5));
      this.modal?.add(this.text(42, rowY - 18, `${item.name}　${item.level} → ${item.level + 1} 级`, 14, C.ink, '700'));
      this.modal?.add(this.text(42, rowY + 5, `重整后年收入 ${(item.level + 1) * item.annualIncome} 银（现 ${item.level * item.annualIncome} 银）`, 12, C.muted));
      this.modal?.add(this.button(340, rowY, reviveFree ? '重整 免银' : `重整 -${cost}`, () => {
        const free = reviveVoucherReady(this.state);
        const result = recoverIndustry(this.state, key, { free });
        this.sfx(result.ok ? 'gain' : 'denied', 0.45);
        this.showToast(result.message);
        if (!result.ok) return;
        if (free) consumeReviveVoucher(this.state);
        this.state.declineStage = declineStageOf(this.state);
        this.persistState();
        this.closeModal();
        this.renderContent();
        this.openRecoverAssets();
      }, C.jade, 104, 40));
    });
    this.modal?.add(this.button(215, FamilyScene.DESIGN_H - 116, '收手', () => {
      this.closeModal();
      this.renderContent();
      if (this.state.pendingEvent) this.state.selectedTab = 'events';
    }, C.jade, 180, 44));
  }

  /**
   * 结局页：失败线（族灭/破产/失继）与成功线（书香/门楣/庙堂）共用一套版式。
   *
   * 两者的差别只在底部按钮：失败线只能重开或回主菜单；成功线多一个「继续经营」，
   * 点下去清空 `state.successEnding` 后直接回到原来的界面继续玩，存档不封。
   */
  private showEnding(ending: EndingId): void {
    const def = ENDING_DEFS[ending];
    const state = this.state;
    const success = def.kind === 'success';
    const accent = success ? C.amber : C.clay;
    this.closeModal();
    this.killTweensInTree(this.toast);
    this.toast?.destroy();
    this.toast = undefined;
    this.setFrameVisible(false);
    this.content.setVisible(false);
    this.sfx(success ? 'gain' : 'death', 0.5);
    this.modal = this.add.container(0, 0).setDepth(60);
    this.modal.add(this.fullScreenFill(0x050d0a, 0.97));
    this.modal.add(this.add.rectangle(215, 386, 384, 500, C.panel, 0.94).setStrokeStyle(2, accent, 0.8));
    this.modal.add(this.text(215, 150, success ? '家族功业' : '家族终局', 12, C.muted).setOrigin(0.5, 0));
    this.modal.add(this.text(215, 168, def.title, 34, accent, '700').setOrigin(0.5, 0));
    this.modal.add(this.text(215, 212, def.subtitle, 15, C.muted).setOrigin(0.5, 0));
    const body = this.text(48, 248, def.body, 14, C.ink);
    body.setWordWrapWidth(320, true);
    body.setLineSpacing(7);
    this.modal.add(body);
    this.modal.add(this.text(44, 366, success ? '功业回顾' : '一生回顾', 15, C.amber, '700'));
    const generations = state.members.reduce((max, member) => Math.max(max, member.generation), 1);
    const houseRule = state.houseRule ?? '未曾立训';
    const rows: Array<[string, string]> = [
      ['存续年数', `${Math.max(0, success ? state.year : state.year - 1)} 年`],
      ['历几代家主', `${generations} 代`],
      ['入谱人数', `${state.members.length} 人`],
      ['在世族人', `${livingMembers(state).length} 人`],
      ['最高势力', `${state.peakInfluence ?? state.influence}`],
      ['家训', houseRule.length > 7 ? `${houseRule.slice(0, 7)}…` : houseRule],
    ];
    rows.forEach(([label, value], index) => {
      const x = index % 2 === 0 ? 44 : 226;
      const rowY = 396 + Math.floor(index / 2) * 30;
      this.modal?.add(this.text(x, rowY, label, 13, C.muted));
      this.modal?.add(this.text(x + 156, rowY, value, 13, C.ink, '700').setOrigin(1, 0));
    });
    if (success) {
      // 成功线不封档：只给一个人情化的出口，不让玩家误以为整局结束。
      this.modal.add(this.button(120, 560, '继续经营', () => this.continueAfterSuccessEnding(), C.amber, 150, 46));
      this.modal.add(this.button(310, 560, '返回主菜单', () => this.leaveSuccessEndingToMenu(), C.panelRaised, 150, 46));
      this.modal.add(this.text(215, 600, '此页只记功业，家族仍可继续传承下去。', 12, C.muted).setOrigin(0.5, 0));
    } else {
      this.modal.add(this.button(125, 560, '重整家风', () => this.beginNewGame(), C.clay, 150, 46));
      this.modal.add(this.button(305, 560, '返回主菜单', () => this.renderMainMenu(), C.panelRaised, 150, 46));
      this.modal.add(this.text(215, 600, '旧档仍留在族谱存档里，可随时取回查看。', 12, C.muted).setOrigin(0.5, 0));
    }
    this.mountRoot(this.modal);
  }

  /** 成功结局「继续经营」：清掉待确认标记、恢复界面，存档原样往下走。 */
  private continueAfterSuccessEnding(): void {
    this.pendingEndingId = undefined;
    this.advancingYear = false;
    this.state.successEnding = null;
    this.state.successEndingYear = null;
    this.closeModal();
    this.setFrameVisible(true);
    this.content.setVisible(true);
    this.persistState();
    this.renderContent();
    this.showToast('家族功业已记入族谱，可以继续经营下去。');
  }

  /**
   * 成功结局页「返回主菜单」：同样算一次确认。
   *
   * 否则回菜单后再点「继续游戏」又会重弹同一页，玩家会以为按钮没生效；失败线保持
   * 原有行为（结局属于封档状态，不需要清空）。
   */
  private leaveSuccessEndingToMenu(): void {
    this.pendingEndingId = undefined;
    this.advancingYear = false;
    this.state.successEnding = null;
    this.state.successEndingYear = null;
    this.persistState();
    this.renderMainMenu();
  }

  private openNewbornRename(memberId: number, back: (() => void) | null = null): void {
    this.notePage(`openNewbornRename(${String(memberId)},${String(back)})`, () => this.openNewbornRename(memberId, back));
    const member = getMember(this.state, memberId);
    if (!member || !member.unnamed) return;
    this.openModal('为新生儿赐名', `${member.name}刚入族谱，尚未正式取名：择一个名字，写入族谱，传之后世。`);
    this.modalBackAction = back ?? (() => this.openMemberModal(memberId));
    // 排除已存在的全名，以及族人/配偶已用过的“名”，避免重名与撞名感
    const existingFull = new Set(this.state.members.map((m) => m.name));
    const existingGiven = new Set(this.state.members.map((m) =>
      (m.name.startsWith(this.state.surname) ? m.name.slice(this.state.surname.length) : m.name)));
    const candidates = new Set<string>();
    let attempts = 0;
    while (candidates.size < 6 && attempts < 80) {
      const given = randomGivenName(member.gender);
      const full = `${this.state.surname}${given}`;
      if (!existingFull.has(full) && !existingGiven.has(given)) candidates.add(full);
      attempts += 1;
    }
    [...candidates].forEach((name, index) => {
      const x = index % 2 === 0 ? 125 : 305;
      const y = 180 + Math.floor(index / 2) * 68;
      this.modal?.add(this.button(x, y, name, () => {
        const result = giveName(this.state, memberId, name);
        this.sfx(result.ok ? 'name' : 'denied', result.ok ? 0.5 : 0.4);
        if (!result.ok) {
          this.showToast(result.message);
          return;
        }
        this.persistState();
        this.closeModal();
        // 先重建族谱列表，再打开返回页面，确保卡片立刻读取到新名字。
        this.renderContent();
        if (back) back();
        this.showToast(result.message);
      }, index % 2 ? C.jade : C.amber, 150, 48));
    });
    // 不想挑名字：交给族中长辈按排行取名，孩子照样入谱
    this.modal?.add(this.button(215, 620, '请族中长辈取名', () => {
      const result = giveName(this.state, memberId, uniqueFamilyName(this.state, member.gender));
      this.sfx(result.ok ? 'name' : 'denied', result.ok ? 0.5 : 0.4);
      if (!result.ok) {
        this.showToast(result.message);
        return;
      }
      this.persistState();
      this.closeModal();
      this.renderContent();
      if (back) back();
      this.showToast(result.message);
    }, C.panelRaised, 260, 44));
  }
  private openActionMenu(): void {
    this.notePage(`openActionMenu()`, () => this.openActionMenu());
    const festivalDone = this.state.activityCooldowns['祭祖'] === this.state.year;
    const festivalLabel = festivalDone
      ? '祭祖 · 本年已办'
      : this.state.jade < 3
        ? '祭祖 · 玉简不足'
        : '祭祖 · 3玉简';
    const plan = planDivisionAssignments(this.state);
    const smartDivisionLabel = plan.assignments.length
      ? `智能分工 · 补齐 ${plan.assignments.length} 人`
      : '智能分工 · 暂无空缺';

    this.openModal('快捷处理', '常用家事在此处理；大地图从底部进入。');
    this.modalBackAction = undefined; // 返回交给历史栈：上一页或主界面
    const items: Array<[string, () => void, number]> = [
      [festivalLabel, () => {
        if (festivalDone) {
          this.showToast('祭祖今年已经办过了。');
          return;
        }
        if (this.state.jade < 3) {
          this.showToast('祭祖需要 3 枚玉简。');
          return;
        }
        this.resolveFestival('祭祖');
      }, festivalDone || this.state.jade < 3 ? C.panelRaised : C.amber],
      ['民俗活动', () => this.openFestivalModal(), C.jade],
      [smartDivisionLabel, () => {
        const nextPlan = planDivisionAssignments(this.state);
        if (!nextPlan.assignments.length) {
          this.showToast(nextPlan.message);
          return;
        }
        this.openDivisionPlanPreview(nextPlan, 0);
      }, plan.assignments.length ? C.clay : C.panelRaised],
      ['族人分工', () => this.openDivisionModal(0), C.jade],
    ];
    items.forEach(([label, callback, color], index) => {
      this.modal?.add(this.button(215, 156 + index * 60, label, callback, color, 340, 48));
    });
  }

  private showNextUnlockStory(): void {
    this.notePage(`showNextUnlockStory()`, () => this.showNextUnlockStory());
    const id = this.pendingUnlockStories.shift();
    if (!id) return;
    const def = SYSTEM_UNLOCK_DEFS.find((item) => item.id === id);
    if (!def) {
      this.showNextUnlockStory();
      return;
    }
    this.state.seenUnlockTutorial = [...new Set([...(this.state.seenUnlockTutorial ?? []), id])];
    this.persistState();
    this.sfx('event', 0.5);
    this.openModal(def.storyTitle, '新事开启');
    this.modal?.add(this.add.rectangle(215, 404, 362, 318, C.panel, 0.92)
      .setStrokeStyle(1, C.amber, 0.6));
    const body = this.text(48, 272, def.storyBody, 15, C.ink);
    body.setWordWrapWidth(330, true);
    body.setLineSpacing(7);
    this.modal?.add(body);
    this.modal?.add(this.button(215, 566, '知道了', () => {
      this.sfx('button', 0.5);
      this.closeModal();
      this.renderContent();
      this.showNextUnlockStory();
    }, C.amber, 180, 44));
  }

  private openRealmMap(): void {
    this.notePage(`openRealmMap()`, () => this.openRealmMap());
    if (!this.hasAsset('map-realm')) {
      this.ensureAssets(['map-realm'], () => this.openRealmMap());
      return;
    }
    if (ensureMapEncounters(this.state)) this.persistState();
    this.sfx('tab', 0.4);
    this.openModal(
      '家族领地',
      `单指拖动 · 双指或按钮缩放 · 亲自远行 ${this.state.travelActions}/3 · 全局储备 ${globalActionPowerOf(this.state)}`,
      'map-realm',
    );
    this.modalBackAction = undefined; // 返回交给历史栈：上一页或主界面

    // 副标题可能在窄屏上换行。先为行动力栏预留一块固定高度的安全区，
    // 地图从安全区下方开始，皇城热区不会再被顶部按钮覆盖。
    const actionPanelTop = this.modalContentTop + 10;
    const actionPanelHeight = 58;
    const mapTop = Math.min(
      actionPanelTop + actionPanelHeight + 8,
      FamilyScene.DESIGN_H - 360,
    );
    this.mapView = {
      top: mapTop,
      height: Math.max(300, FamilyScene.DESIGN_H - mapTop),
    };
    this.mapMinScale = Math.max(
      FamilyScene.DESIGN_W / FamilyScene.MAP_SOURCE_WIDTH,
      this.mapView.height / FamilyScene.MAP_SOURCE_HEIGHT,
    );
    const view = this.mapView;
    const vcy = view.top + view.height / 2;
    const s0 = this.mapMinScale;
    this.mapScale = s0;

    this.mapMaskShape = this.add.graphics().setVisible(false);
    this.mapMaskShape.fillStyle(0xffffff, 1);
    this.mapMaskShape.fillRect(
      0,
      view.top * this.dpr,
      FamilyScene.DESIGN_W * this.dpr,
      view.height * this.dpr,
    );

    this.mapWorld = this.add.container(0, 0);
    this.mapWorld.setMask(this.mapMaskShape.createGeometryMask());
    // 铺满整屏后要压到标题栏之下，标题与关闭按钮仍然浮在地图上方
    this.modal?.addAt(this.mapWorld, 1);

    this.mapContainer = this.add.container(215, vcy).setScale(s0);
    this.mapContainer.add(
      this.add.image(0, 0, 'map-realm')
        .setOrigin(0.5)
        .setDisplaySize(FamilyScene.MAP_SOURCE_WIDTH, FamilyScene.MAP_SOURCE_HEIGHT),
    );
    this.mapWorld.add(this.mapContainer);

    this.mapHotspotLayer = this.add.container(0, 0);
    this.mapWorld.add(this.mapHotspotLayer);
    this.mapEncounterLayer = this.add.container(0, 0);
    this.mapWorld.add(this.mapEncounterLayer);

    this.buildHotspots();
    this.buildMapEncounterMarkers();
    this.clampMap();
    this.layoutHotspots();

    const actionPanel = this.add.rectangle(
      215,
      actionPanelTop + actionPanelHeight / 2,
      390,
      actionPanelHeight,
      C.panel,
      0.38,
    )
      .setStrokeStyle(1, C.line, 0.68);
    this.modal?.add(actionPanel);
    const actionText = this.text(
      38,
      actionPanelTop + 9,
      `全局行动力 ${globalActionPowerOf(this.state)}\n朝局 · 后宅 · 远行通用`,
      11,
      C.ink,
      '700',
    );
    actionText.setWordWrapWidth(222, true);
    actionText.setLineSpacing(2);
    actionText.setShadow(0, 1, this.color(C.bg), 2, true, true);
    this.modal?.add(actionText);
    const adReady = globalActionPowerOf(this.state) + GLOBAL_ACTION_REWARD <= GLOBAL_ACTION_CAP;
    this.modal?.add(this.button(
      330,
      actionPanelTop + actionPanelHeight / 2,
      adReady ? `看广告 +${GLOBAL_ACTION_REWARD}` : '先消耗行动力',
      () => this.claimGlobalActionWithAd(),
      adReady ? C.amber : C.line,
      108,
      38,
    ));

    const zoomX = 394;
    const zoomTop = mapTop + 22;
    this.modal?.add(this.button(zoomX, zoomTop, '+', () => this.zoomMapAt(215, vcy, this.mapScale + 0.12), C.panelRaised, 40, 40));
    this.modal?.add(this.button(zoomX, zoomTop + 52, '−', () => this.zoomMapAt(215, vcy, this.mapScale - 0.12), C.panelRaised, 40, 40));
    this.modal?.add(this.button(64, view.top + view.height - 34, '升官路径', () => this.openPromotionGuide(), C.amber, 108, 36));

    this.input.on('pointerdown', this.onMapPointerDown);
    this.input.on('pointermove', this.onMapPointerMove);
    this.input.on('pointerup', this.onMapPointerUp);
  }

  private mapHotspotDefs(): Array<{
    id: string;
    label: string;
    short: string;
    nx: number;
    ny: number;
    sys?: SystemId;
    locked?: () => boolean;
    lockHint?: string;
    action: () => void;
  }> {
    return [
      {
        id: 'palace',
        label: '皇城',
        short: '皇城',
        nx: 0.67,
        ny: 0.20,
        action: () => this.openImperialCityEntry(),
      },
      { id: 'exam', label: '书院', short: '书院', nx: 0.21, ny: 0.45, sys: 'exam', action: () => this.openSceneMap('academy') },
      { id: 'family', label: '祖祠', short: '祖祠', nx: 0.50, ny: 0.54, action: () => this.openSceneMap('ancestral-hall') },
      { id: 'industry', label: '仓库', short: '仓库', nx: 0.50, ny: 0.60, action: () => this.openSceneMap('estate-hub') },
      {
        id: 'marriage',
        label: '大宅',
        short: '大宅',
        nx: 0.17,
        ny: 0.67,
        locked: () => !isSystemUnlocked(this.state, 'marriage') && !canAccessHousehold(this.state).ok,
        lockHint: '先完成正式婚配，或让家族形成可治理的家产，大宅专属地图才会显现。',
        action: () => this.openHouseholdEntry(),
      },
      { id: 'sword', label: '演武场', short: '演武', nx: 0.87, ny: 0.64, sys: 'sword', action: () => this.openSceneMap('martial') },
      { id: 'garden', label: '药园', short: '药园', nx: 0.19, ny: 0.80, sys: 'garden', action: () => this.openSceneMap('garden') },
      { id: 'market', label: '集市', short: '集市', nx: 0.80, ny: 0.78, sys: 'market', action: () => this.openSceneMap('market') },
      { id: 'expedition', label: '山野河谷', short: '山野', nx: 0.50, ny: 0.93, action: () => this.openSceneMap('wilderness') },
      { id: 'ferry', label: '渡口', short: '渡口', nx: 0.71, ny: 0.47, action: () => this.openSceneMap('ferry') },
    ];
  }

  /** 程序化生成地图区域的两种柔边径向贴图：解锁暖金光晕 / 未解锁暗黑压区。 */
  private ensureMapZoneTextures(): void {
    const makeRadial = (key: string, stops: Array<[number, string]>): void => {
      if (this.textures.exists(key)) return;
      const size = 128;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const grad = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
      stops.forEach(([offset, color]) => grad.addColorStop(offset, color));
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
      this.textures.addCanvas(key, canvas);
    };
    makeRadial('map-glow-zone', [
      [0, 'rgba(225,184,111,0.55)'],
      [0.55, 'rgba(225,184,111,0.2)'],
      [1, 'rgba(225,184,111,0)'],
    ]);
    makeRadial('map-dark-zone', [
      [0, 'rgba(2,8,7,0.95)'],
      [0.55, 'rgba(2,8,7,0.68)'],
      [1, 'rgba(2,8,7,0)'],
    ]);
  }

  private buildHotspots(): void {
    this.ensureMapZoneTextures();
    this.killTweensInTree(this.mapHotspotLayer);
    this.mapHotspotLayer?.removeAll(true);
    this.mapHotspotDefs().forEach((d, idx) => {
      const locked = d.locked ? d.locked() : d.sys ? !isSystemUnlocked(this.state, d.sys) : false;
      const hs = this.add.container(0, 0);

      // 区域明暗直接落在地图上：解锁=暖金光晕，未解锁=柔边暗区
      const zone = this.add.image(0, 0, locked ? 'map-dark-zone' : 'map-glow-zone').setOrigin(0.5);
      hs.setData('zoneR', locked ? 140 : 152);
      hs.add(zone);

      // 地名（无圆圈）：书法体 + 描边，保证在山水上清晰可读
      const nameText = this.text(0, locked ? -8 : -2, d.short, 17, locked ? 0x8a968d : C.amber, '700').setOrigin(0.5);
      hs.add(nameText);

      if (locked) {
        nameText.setAlpha(0.78);
        const lock = this.add.graphics();
        lock.lineStyle(1.4, C.amber, 0.8);
        lock.strokeRoundedRect(-7.5, -32, 15, 11, 2);
        lock.beginPath();
        lock.arc(0, -32, 5, Math.PI, 0);
        lock.strokePath();
        hs.add(lock);
      } else {
        // 地名下方一枚小暖金菱形，作为可点的呼吸提示
        const mark = this.add.graphics();
        mark.fillStyle(C.amber, 0.92);
        mark.fillTriangle(0, 12, 5, 18, 0, 24);
        mark.fillTriangle(0, 12, -5, 18, 0, 24);
        hs.add(mark);
        if (DECORATIVE_ANIMATION_ENABLED) {
          const period = 1500 + (idx % 3) * 280;
          this.tweens.add({ targets: nameText, y: -6, duration: period, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: idx * 170 });
          this.tweens.add({ targets: mark, y: -4, duration: period, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: idx * 170 });
          this.tweens.add({ targets: zone, alpha: { from: 0.55, to: 0.95 }, duration: period, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: idx * 170 });
        }
      }

      // 透明热区负责点击（不可见，不遮挡观感）
      const hit = this.add.rectangle(0, -2, 84, 52, 0xffffff, 0.001).setInteractive({ useHandCursor: true });
      hit.on('pointerdown', () => {
        if (locked) {
          this.pendingMapClick = () => {
            this.sfx('denied', 0.4);
            this.openMapLockedHint(d.sys, d.label, d.lockHint);
          };
          return;
        }
        this.pendingMapClick = () => {
          this.sfx('button', 0.5);
          d.action();
        };
      });
      hs.add(hit);

      const locationAlert = d.id === 'palace' ? this.hasPendingEdictDot()
        : d.id === 'marriage' ? this.householdTodoCount() : 0;
      if (locationAlert) hs.add(this.redDot(20, -30, 7, typeof locationAlert === 'number' ? locationAlert : 0));

      hs.setData('nx', d.nx);
      hs.setData('ny', d.ny);
      this.mapHotspotLayer?.add(hs);
    });
  }

  private layoutHotspots(): void {
    if (!this.mapHotspotLayer || !this.mapContainer) return;
    const mc = this.mapContainer;
    this.mapHotspotLayer.list.forEach((go) => {
      const cont = go as Phaser.GameObjects.Container;
      const nx = cont.getData('nx') as number;
      const ny = cont.getData('ny') as number;
      const lx = nx * FamilyScene.MAP_SOURCE_WIDTH - FamilyScene.MAP_SOURCE_WIDTH / 2;
      const ly = ny * FamilyScene.MAP_SOURCE_HEIGHT - FamilyScene.MAP_SOURCE_HEIGHT / 2;
      cont.setPosition(mc.x + lx * this.mapScale, mc.y + ly * this.mapScale);
      // 区域明暗贴图随地图缩放，保持覆盖建筑
      const zoneR = (cont.getData('zoneR') as number) || 140;
      const z = 2 * zoneR * this.mapScale;
      cont.list.forEach((child) => {
        const img = child as Phaser.GameObjects.Image;
        if (img && img.type === 'Image' &&
          (img.texture.key === 'map-glow-zone' || img.texture.key === 'map-dark-zone')) {
          img.setDisplaySize(z, z);
        }
      });
    });
    this.layoutMapEncounterMarkers();
  }

  private mapEncounterColor(tone: 'opportunity' | 'risk' | 'rare'): number {
    return tone === 'rare' ? C.highlight : tone === 'risk' ? C.clay : C.amber;
  }

  private mapEncounterGlyph(tone: 'opportunity' | 'risk' | 'rare'): string {
    return tone === 'rare' ? '*' : tone === 'risk' ? '!' : '?';
  }

  /**
   * 事件标记不能覆盖固定地点的入口，尤其是山野热点。
   * 这里只调整本次绘制坐标，不改存档里的随机坐标，旧档也能立即生效。
   */
  private mapEncounterDisplayPosition(marker: MapEncounterMarker): { nx: number; ny: number } {
    const fixedHotspots: Record<string, { nx: number; ny: number }> = {
      wilderness: { nx: 0.50, ny: 0.93 },
      market: { nx: 0.80, ny: 0.78 },
      academy: { nx: 0.21, ny: 0.45 },
      martial: { nx: 0.87, ny: 0.64 },
      palace: { nx: 0.67, ny: 0.20 },
      residence: { nx: 0.17, ny: 0.67 },
      garden: { nx: 0.19, ny: 0.80 },
      ferry: { nx: 0.71, ny: 0.47 },
    };
    const hotspot = fixedHotspots[marker.region];
    const nearHotspot = hotspot
      && Math.abs(marker.nx - hotspot.nx) < 0.15
      && Math.abs(marker.ny - hotspot.ny) < 0.085;
    let nx = marker.nx;
    let ny = marker.ny;
    if (nearHotspot) {
      // 先朝远离热点的方向让开；如果让开后会贴到屏幕边缘（标签会被裁掉），
      // 就反向让到另一侧。乱序钳制会让「媒人递帖」「演武台上」这类长标签出屏。
      const away = marker.nx <= 0.5 ? -0.17 : 0.17;
      const preferred = marker.nx + away;
      nx = preferred < 0.15 || preferred > 0.85 ? marker.nx - away : preferred;
      ny = marker.ny - 0.1;
    }
    // 无论是否贴近固定地点，标记标题都要留在屏内：热区宽 112，设计宽 430。
    return {
      nx: Phaser.Math.Clamp(nx, 0.15, 0.85),
      ny: Phaser.Math.Clamp(ny, 0.08, 0.92),
    };
  }

  /** 动态剧情点先用程序化标记占位，后续可直接替换为美术图标。 */
  private buildMapEncounterMarkers(): void {
    this.killTweensInTree(this.mapEncounterLayer);
    this.mapEncounterLayer?.removeAll(true);
    this.state.mapEncounters
      .filter((marker) => marker.expiresYear >= this.state.year)
      .forEach((marker, index) => {
        const event = mapStoryEventForMarker(marker);
        if (!event) return;
        const toneColor = this.mapEncounterColor(marker.tone);
        const markerContainer = this.add.container(0, 0);
        const glow = this.add.circle(0, 0, 19, toneColor, 0.15);
        const diamond = this.add.graphics();
        diamond.fillStyle(toneColor, 0.95);
        diamond.fillTriangle(0, -11, 9, 0, 0, 11);
        diamond.fillTriangle(0, -11, -9, 0, 0, 11);
        diamond.lineStyle(1.5, C.ink, 0.86);
        diamond.strokeTriangle(0, -11, 9, 0, 0, 11);
        diamond.strokeTriangle(0, -11, -9, 0, 0, 11);
        const glyph = this.add.text(0, -1, this.mapEncounterGlyph(marker.tone), {
          fontFamily: 'sans-serif',
          fontSize: '14px',
          color: this.color(C.bg),
          fontStyle: 'bold',
        }).setOrigin(0.5);
        const title = this.text(0, 19, event.title, 12, toneColor, '700').setOrigin(0.5, 0);
        title.setWordWrapWidth(104, true);
        const hit = this.add.rectangle(0, 5, 112, 64, 0xffffff, 0.001)
          .setInteractive({ useHandCursor: true });
        hit.on('pointerdown', () => {
          this.pendingMapClick = () => {
            this.sfx('button', 0.45);
            this.openMapEncounter(marker.id, () => this.openRealmMap());
          };
        });
        const displayPosition = this.mapEncounterDisplayPosition(marker);
        markerContainer.add([glow, diamond, glyph, title, hit]);
        markerContainer.setData('nx', displayPosition.nx);
        markerContainer.setData('ny', displayPosition.ny);
        markerContainer.setData('markerId', marker.id);
        if (DECORATIVE_ANIMATION_ENABLED) {
          this.tweens.add({
            targets: [glow, diamond],
            alpha: { from: 0.68, to: 1 },
            duration: 900 + (index % 2) * 220,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
            delay: index * 180,
          });
        }
        this.mapEncounterLayer?.add(markerContainer);
      });
  }

  private layoutMapEncounterMarkers(): void {
    if (!this.mapEncounterLayer || !this.mapContainer) return;
    const mc = this.mapContainer;
    const markerScale = Phaser.Math.Clamp(this.mapScale / this.mapMinScale, 0.95, 1.35);
    this.mapEncounterLayer.list.forEach((go) => {
      const marker = go as Phaser.GameObjects.Container;
      const nx = marker.getData('nx') as number;
      const ny = marker.getData('ny') as number;
      const lx = nx * FamilyScene.MAP_SOURCE_WIDTH - FamilyScene.MAP_SOURCE_WIDTH / 2;
      const ly = ny * FamilyScene.MAP_SOURCE_HEIGHT - FamilyScene.MAP_SOURCE_HEIGHT / 2;
      marker.setPosition(mc.x + lx * this.mapScale, mc.y + ly * this.mapScale);
      marker.setScale(markerScale);
    });
  }

  private clampMap(): void {
    if (!this.mapContainer) return;
    const s = this.mapScale;
    const dw = FamilyScene.MAP_SOURCE_WIDTH * s;
    const dh = FamilyScene.MAP_SOURCE_HEIGHT * s;
    const vcy = this.mapView.top + this.mapView.height / 2;
    if (dw <= 430) this.mapContainer.x = 215;
    else this.mapContainer.x = Math.max(215 - (dw - 430) / 2, Math.min(215 + (dw - 430) / 2, this.mapContainer.x));
    if (dh <= this.mapView.height) this.mapContainer.y = vcy;
    else this.mapContainer.y = Math.max(vcy - (dh - this.mapView.height) / 2, Math.min(vcy + (dh - this.mapView.height) / 2, this.mapContainer.y));
  }

  private zoomMapAt(fx: number, fy: number, nextScale: number): void {
    if (!this.mapContainer) return;
    const s = Math.max(this.mapMinScale, Math.min(this.mapMaxScale, nextScale));
    if (Math.abs(s - this.mapScale) < 0.001) return;
    const lx = (fx - this.mapContainer.x) / this.mapScale;
    const ly = (fy - this.mapContainer.y) / this.mapScale;
    this.mapScale = s;
    this.mapContainer.setScale(s);
    this.mapContainer.x = fx - lx * s;
    this.mapContainer.y = fy - ly * s;
    this.clampMap();
    this.layoutHotspots();
  }

  private onMapPointerDown = (pointer: Phaser.Input.Pointer): void => {
    if (!this.mapWorld) return;
    const py = this.uiY(pointer);
    if (py < this.mapView.top || py > this.mapView.top + this.mapView.height) return;
    this.mapPointers.set(pointer.id, { x: this.uiX(pointer), y: py });
    if (this.mapPointers.size === 1) {
      this.mapDownPos = { x: this.uiX(pointer), y: py };
      this.mapDragging = false;
    } else if (this.mapPointers.size === 2) {
      const [a, b] = [...this.mapPointers.values()];
      this.mapPinchStartDist = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      this.mapPinchStartScale = this.mapScale;
    }
  };

  private onMapPointerMove = (pointer: Phaser.Input.Pointer): void => {
    if (!this.mapWorld || !this.mapPointers.has(pointer.id)) return;
    const prev = this.mapPointers.get(pointer.id)!;
    const now = { x: this.uiX(pointer), y: this.uiY(pointer) };
    this.mapPointers.set(pointer.id, now);
    if (this.mapPointers.size === 2) {
      const [a, b] = [...this.mapPointers.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      this.zoomMapAt(mid.x, mid.y, this.mapPinchStartScale * dist / this.mapPinchStartDist);
    } else if (this.mapPointers.size === 1) {
      if (Math.abs(now.x - this.mapDownPos.x) > 6 || Math.abs(now.y - this.mapDownPos.y) > 6) {
        this.mapDragging = true;
      }
      this.mapContainer!.x += now.x - prev.x;
      this.mapContainer!.y += now.y - prev.y;
      this.clampMap();
      this.layoutHotspots();
    }
  };

  private onMapPointerUp = (pointer: Phaser.Input.Pointer): void => {
    if (!this.mapWorld) return;
    this.mapPointers.delete(pointer.id);
    if (this.mapPointers.size === 1) {
      const [rest] = [...this.mapPointers.values()];
      this.mapDownPos = { x: rest.x, y: rest.y };
      this.mapDragging = false;
      return;
    }
    if (this.mapPointers.size === 0) {
      const action = this.pendingMapClick;
      this.pendingMapClick = undefined;
      if (!this.mapDragging && action) action();
      this.mapDragging = false;
    }
  };

  /** 点击未解锁热点：弹出该处的具体解锁条件。 */
  private openMapLockedHint(
    sys: SystemId | undefined,
    label: string,
    customHint?: string,
    parentAction: () => void = () => this.openRealmMap(),
  ): void {
    const def = SYSTEM_UNLOCK_DEFS.find((item) => item.id === sys);
    this.notePage('openMapLockedHint:' + label, () => this.openMapLockedHint(sys, label, customHint, parentAction));
    const hint = customHint ?? (def ? def.hint : '达成相应条件后，此处自会显现。');
    this.sfx('denied', 0.4);
    this.openModal(`「${label}」尚未开启`, hint);
    this.modalBackAction = parentAction;
    this.modal?.add(this.button(215, 300, '知道了', () => {
      this.sfx('button', 0.5);
      this.closeModal();
      parentAction();
    }, C.amber, 200, 46));
  }

  private openImperialCityEntry(): void {
    const access = canAccessCourt(this.state);
    // 皇城始终可进：无官时只剩选秀与虫市，六处衙门提示入品后开放。
    if (access.ok) {
      prepareCourtYear(this.state);
      this.persistState();
    }
    const loadingStages = access.ok
      ? ['核对官身与品级', '接通朝局案卷', '召集门生故吏']
      : ['核对宫门与诏期', '铺开皇城舆图', '整理选秀案卷'];
    this.openDedicatedMapLoading(
      '皇城',
      '正在入城 · 核对门籍、铺开朝堂舆图',
      loadingStages,
      () => this.openCourtMap(),
      'bg-imperial-city',
      'court',
    );
  }

  private openHouseholdEntry(): void {
    const access = canAccessHousehold(this.state);
    if (!access.ok) {
      if (isSystemUnlocked(this.state, 'marriage')) {
        this.openMapHub('marriage');
      } else {
        this.openMapLockedHint(undefined, '大宅', access.message);
      }
      return;
    }
    prepareHouseholdYear(this.state);
    this.persistState();
    this.openDedicatedMapLoading(
      '大宅',
      '正在入宅 · 清点内库、安排各房值事',
      ['打开家事簿', '核对妻妾子女名册', '整理本年待办'],
      () => this.openHouseholdMap(),
      'bg-mansion',
      'mansion',
    );
  }

  private openDedicatedMapLoading(
    title: string,
    subtitle: string,
    stages: string[],
    done: () => void,
    requiredAsset?: string,
    cacheKey?: DedicatedSceneId,
    parentAction: () => void = () => this.openRealmMap(),
  ): void {
    const token = ++this.dedicatedMapLoadToken;
    const alreadyLoaded = cacheKey ? this.loadedDedicatedMaps.has(cacheKey) : false;
    if (cacheKey && alreadyLoaded) {
      this.dedicatedMapCacheOrder = [
        cacheKey,
        ...this.dedicatedMapCacheOrder.filter((item) => item !== cacheKey),
      ];
      const resume = (): void => {
        if (token !== this.dedicatedMapLoadToken) return;
        done();
      };
      if (requiredAsset && !this.hasAsset(requiredAsset)) {
        this.ensureAssets([requiredAsset], resume, `正在恢复${title}地图，请稍候。`);
      } else {
        resume();
      }
      return;
    }
    let stagesComplete = false;
    let assetReady = !requiredAsset || this.hasAsset(requiredAsset);
    let modalRef: Phaser.GameObjects.Container | undefined;
    const finish = (): void => {
      if (!stagesComplete || !assetReady || token !== this.dedicatedMapLoadToken || !this.modal) return;
      if (modalRef && this.modal !== modalRef) return;
      if (cacheKey) this.markDedicatedMapLoaded(cacheKey);
      this.modalBackStack = [];
      this.destroyModalOnly();
      done();
    };
    const returnToParent = (): void => {
      this.closeModal();
      parentAction();
    };
    this.openModalWithBack(title, subtitle, returnToParent);
    // 记下本次加载弹窗的引用：分段计时器要确认弹窗没被换掉，否则旧文字已销毁还会被 setText。
    modalRef = this.modal;
    const panelTop = this.modalContentTop + 24;
    const panelHeight = 270;
    this.modal?.add(this.add.rectangle(215, panelTop + panelHeight / 2, 370, panelHeight, C.panel, 0.94)
      .setStrokeStyle(1, C.amber, 0.68));
    this.modal?.add(this.text(215, panelTop + 42, '舆图正在装订', 22, C.amber, '700').setOrigin(0.5));
    const stageText = this.text(215, panelTop + 92, stages[0] ?? '准备中', 15, C.ink).setOrigin(0.5);
    stageText.setWordWrapWidth(310, true);
    this.modal?.add(stageText);
    const track = this.add.rectangle(215, panelTop + 150, 292, 12, C.bg, 0.9)
      .setStrokeStyle(1, C.line, 0.8);
    const fill = this.add.rectangle(69, panelTop + 150, 0, 8, C.amber, 0.95).setOrigin(0, 0.5);
    this.modal?.add([track, fill]);
    const hint = this.text(215, panelTop + 190, '首次进入会整理专属地图与剧情案卷，请稍候。', 13, C.muted)
      .setOrigin(0.5);
    hint.setWordWrapWidth(310, true);
    this.modal?.add(hint);
    stages.forEach((stage, index) => {
      this.time.delayedCall(280 + index * 310, () => {
        if (token !== this.dedicatedMapLoadToken || !this.modal || this.modal !== modalRef) return;
        stageText.setText(stage);
        fill.width = Math.max(12, Math.round(292 * Math.min(1, (index + 1) / stages.length)));
      });
    });
    this.time.delayedCall(280 + stages.length * 310, () => {
      if (token !== this.dedicatedMapLoadToken || !this.modal || this.modal !== modalRef) return;
      stagesComplete = true;
      finish();
    });
    if (requiredAsset && !assetReady) {
      this.ensureAssets([requiredAsset], () => {
        if (token !== this.dedicatedMapLoadToken || !this.modal || this.modal !== modalRef) return;
        assetReady = true;
        finish();
      }, '');
    }
  }

  /**
   * 所有新增场景地图都走和大宅、皇城一致的独立分包流程：
   * 大地图只显示入口，真正进入时才请求对应地图资源。
   */
  private openSceneMap(
    sceneId: DedicatedSceneId,
    parentAction: () => void = () => this.openRealmMap(),
  ): void {
    const definition = getSceneMapDefinition(sceneId);
    const access = sceneMapAccess(this.state, sceneId);
    if (!access.ok) {
      this.openMapLockedHint(undefined, definition.title, access.message, parentAction);
      return;
    }
    this.openDedicatedMapLoading(
      definition.title,
      `正在打开 ${definition.title} · ${definition.subtitle}`,
      ['打开专属舆图分包', '核对场景关系', '整理可互动地点'],
      () => this.renderSceneMap(sceneId, parentAction),
      definition.assetKey,
      sceneId,
      parentAction,
    );
  }

  /**
   * 通用节点舆图。
   *
   * parentAction 是「这一页的上一层」。之前这里把 modalBackAction 置空、只依赖页面栈，
   * 但 openDedicatedMapLoading 的 finish() 会清空页面栈，结果从大宅/皇城/其他场景
   * 横跳进来后，返回键直接把人丢回主界面。现在显式登记自己，返回一定回到进来的那一页。
   */
  private renderSceneMap(
    sceneId: DedicatedSceneId,
    parentAction: () => void = () => this.openRealmMap(),
  ): void {
    const definition = getSceneMapDefinition(sceneId);
    const access = sceneMapAccess(this.state, sceneId);
    if (!access.ok) {
      this.openMapLockedHint(undefined, definition.title, access.message);
      return;
    }
    if (!this.hasAsset(definition.assetKey)) {
      this.ensureAssets(
        [definition.assetKey],
        () => this.renderSceneMap(sceneId, parentAction),
        `正在加载${definition.title}地图，请稍候。`,
      );
      return;
    }

    this.notePage(`renderSceneMap:${sceneId}`, () => this.renderSceneMap(sceneId, parentAction));
    this.markDedicatedMapLoaded(sceneId);
    ensureSceneState(this.state, sceneId);
    visitScene(this.state, sceneId);
    this.persistState();
    this.openModal(
      definition.title,
      `${definition.subtitle} · ${sceneMapSummary(this.state, sceneId)}`,
    );
    this.modalBackAction = parentAction;

    const mapTop = this.modalContentTop + 14;
    const mapBottom = FamilyScene.DESIGN_H - 132;
    this.modal?.add(this.add.rectangle(
      215,
      (mapTop + mapBottom) / 2,
      372,
      mapBottom - mapTop,
      0x10221c,
      0.98,
    ).setStrokeStyle(1, C.line, 0.9));
    this.addDedicatedMapArtwork(definition.assetKey, mapTop, mapBottom);
    const sceneNpc = getSceneNpcProfile(sceneId);
    if (!this.hasAsset(sceneNpc.portrait)) {
      this.ensureAssets([sceneNpc.portrait], () => undefined, '');
    }
    this.modal?.add(this.text(
      215,
      mapTop + 14,
      `常驻人物 · ${sceneNpc.name} · ${sceneNpc.role}`,
      12,
      C.amber,
    ).setOrigin(0.5));

    const visibleNodes = definition.nodes.filter((node) => !node.visible || node.visible(this.state));
    visibleNodes.forEach((node, index) => {
      const x = 29 + 372 * node.nx;
      const y = mapTop + (mapBottom - mapTop) * node.ny;
      this.addDedicatedMapLocation(
        x,
        y,
        node.label,
        node.status(this.state),
        () => this.handleSceneMapAction(sceneId, node.action, node.id),
        index,
      );
    });

    this.modal?.add(this.button(
      72,
      FamilyScene.DESIGN_H - 82,
      '场景报告',
      () => {
        this.modalBackAction = () => this.openSceneMap(sceneId);
        this.openSceneMapReport(sceneId);
      },
      C.amber,
      106,
      42,
    ));
    this.modal?.add(this.button(
      215,
      FamilyScene.DESIGN_H - 82,
      '记忆簿',
      () => {
        this.openMemoryBook(() => this.openSceneMap(sceneId));
      },
      C.violet,
      106,
      42,
    ));
    this.modal?.add(this.button(
      358,
      FamilyScene.DESIGN_H - 82,
      '返回大地图',
      () => this.openRealmMap(),
      C.panelRaised,
      106,
      42,
    ));
  }

  private keepSceneMapAsParent(sceneId: DedicatedSceneId): void {
    if (this.modal) this.modalBackAction = () => this.openSceneMap(sceneId);
  }

  private openSceneMapNodeInfo(
    sceneId: DedicatedSceneId,
    title: string,
    body: string,
    actionLabel?: string,
    action?: () => void,
  ): void {
    this.keepSceneMapAsParent(sceneId);
    this.notePage('openSceneMapNodeInfo:' + sceneId + ':' + title, () => this.openSceneMapNodeInfo(sceneId, title, body, actionLabel, action));
    this.openModal(title, body);
    this.modalBackAction = () => this.openSceneMap(sceneId);
    const illustrationKey = `scene-map-${sceneId}`;
    const mountIllustration = (): void => {
      if (!this.modal || !this.hasAsset(illustrationKey)) return;
      const iw = 340, ih = 227;
      const cy = this.modalContentTop + 12 + ih / 2;
      const img = this.add.image(215, cy, illustrationKey).setDisplaySize(iw, ih);
      this.modal.add(img);
      this.modal.add(this.add.rectangle(215, cy, iw, ih, 0x000000, 0)
        .setStrokeStyle(1, C.line, 0.85));
    };
    if (this.hasAsset(illustrationKey)) {
      mountIllustration();
    } else {
      this.ensureAssets([illustrationKey], mountIllustration, '');
    }
    if (!actionLabel || !action) return;
    this.modal?.add(this.button(
      215,
      FamilyScene.DESIGN_H - 112,
      actionLabel,
      action,
      C.amber,
      280,
      48,
    ));
  }

  private handleSceneMapAction(
    sceneId: DedicatedSceneId,
    action: SceneMapActionId,
    _nodeId: string,
  ): void {
    switch (action) {
      // ===== 大宅 / 皇城：节点舆图只做入口，具体事务仍走各自的完整页面 =====
      // 返回栈由 openModal 统一压栈，这里只把「兜底返回」也指回节点舆图，
      // 避免玩家在栈被意外清空时被弹回旧地图、再找不到刚才那张舆图。
      case 'mansion-court':
      case 'mansion-treasury':
      case 'mansion-story':
      case 'mansion-overview': {
        const householdAccess = canAccessHousehold(this.state);
        if (!householdAccess.ok) {
          this.openSceneMapNodeInfo(sceneId, '大宅', householdAccess.message);
          return;
        }
        if (action === 'mansion-court') this.openHouseholdNode('正院');
        else if (action === 'mansion-treasury') this.openAllowancePanel();
        else if (action === 'mansion-story') this.openStoryPanel();
        else this.openHouseholdMap();
        return;
      }
      case 'court-audience':
      case 'court-censorate':
      case 'court-mansion':
      case 'court-overview': {
        const courtAccess = canAccessCourt(this.state);
        if (!courtAccess.ok) {
          this.openSceneMapNodeInfo(sceneId, '皇城', courtAccess.message);
          return;
        }
        if (action === 'court-audience') this.openCourtNode('朝堂');
        else if (action === 'court-censorate') this.openCourtNode('都察院');
        else if (action === 'court-mansion') this.openCourtNode('权贵府邸');
        else this.openCourtMap();
        return;
      }
      case 'ancestral-memory': {
        const arc = this.state.storyArcs?.find((item) => item.arcId === 'family-origin');
        // 旧族谱台的入口只负责旧族谱来信；「明日回响」属于别的场景，
        // 不要挤进这里，否则玩家会以为是祖祠又在催账。
        const hookKind = returnHookKindOf(this.state.returnHook);
        const genealogyHookReady = returnHookReady(this.state) && hookKind === 'old-genealogy';
        if (!this.state.playerVow) {
          this.openFirstVowModal(() => this.openSceneMap(sceneId));
        } else if (!arc) {
          this.openFirstGenealogyModal(() => this.openSceneMap(sceneId));
        } else if (arc.status === 'active' && genealogyHookReady) {
          this.openReturnHookModal(() => this.openSceneMap(sceneId));
        } else if (arc.status === 'active') {
          this.openSceneMapNodeInfo(
            sceneId,
            '旧族谱台',
            '残页已经被重新收好。渡口的回信还没有靠岸，家人决定先把这件事留在灯下，等一个合适的时机再继续。',
            '前往渡口等候',
            () => this.openSceneMap('ferry', () => this.openSceneMap(sceneId)),
          );
        } else {
          this.openMemoryBook(() => this.openSceneMap(sceneId));
        }
        return;
      }
      case 'ancestral-chronicle':
        this.keepSceneMapAsParent(sceneId);
        this.openHistoryModal();
        this.modalBackAction = () => this.openSceneMap(sceneId);
        return;
      case 'academy-exam':
        this.keepSceneMapAsParent(sceneId);
        this.openExamModal();
        if (this.modal) this.modalBackAction = () => this.openSceneMap(sceneId);
        return;
      case 'academy-family':
        this.openSceneMapNodeInfo(
          sceneId,
          '讲经堂',
          '族学的意义不只在于考试。这里记录谁在教孩子认字，谁在某一年放下自己的功课，先把弟妹送进学堂。',
          '打开家族页',
          () => {
            this.state.selectedTab = 'family';
            this.closeModal();
            this.renderContent();
          },
        );
        return;
      case 'estate-industry':
        this.openSceneMapNodeInfo(
          sceneId,
          '产业台',
          `家产总台记着每一项收入从哪里来：农田、商铺、粮仓与工坊共同托住家门。当前家底为 ${this.state.silver} 银、${this.state.influence} 势力。`,
          '打开产业册',
          () => {
            this.state.selectedTab = 'industry';
            this.closeModal();
            this.renderContent();
          },
        );
        return;
      case 'estate-treasure':
        this.keepSceneMapAsParent(sceneId);
        this.openTreasureArchive();
        if (this.modal) this.modalBackAction = () => this.openSceneMap(sceneId);
        return;
      case 'martial-trial':
        this.openSceneMapNodeInfo(
          sceneId,
          '演武台',
          '一年一次的族中比武，不只为了分出高下，也让年轻人知道有人愿意看见自己的坚持。胜负会留下资源与声望，落败也会留下经验。',
          '开始族中比武',
          () => this.resolveSwordTrial(),
        );
        return;
      case 'martial-training':
        this.openSceneMapNodeInfo(
          sceneId,
          '兵器架',
          '武馆与晨练场暂时由产业册管理。把人安排到习武，年度结算时就会把这份投入变成族人的体魄与家族的护持。',
          '打开产业册',
          () => {
            this.state.selectedTab = 'industry';
            this.closeModal();
            this.renderContent();
          },
        );
        return;
      case 'garden-care':
        this.keepSceneMapAsParent(sceneId);
        this.openGardenModal();
        if (this.modal) this.modalBackAction = () => this.openSceneMap(sceneId);
        return;
      case 'garden-medical':
        this.openSceneMapNodeInfo(
          sceneId,
          '医舍',
          `医舍与药园一起照看族人的日子。当前药材 ${this.state.medicine} 份，在世族人 ${livingMembers(this.state).length} 人。`,
          '打开产业册',
          () => {
            this.state.selectedTab = 'industry';
            this.closeModal();
            this.renderContent();
          },
        );
        return;
      case 'market-trade':
        this.keepSceneMapAsParent(sceneId);
        this.openMarketModal();
        if (this.modal) this.modalBackAction = () => this.openSceneMap(sceneId);
        return;
      case 'market-route':
        this.openSceneMapNodeInfo(
          sceneId,
          '行商路',
          '集市把陌生人带进家族的视野，也把家族的名声送到更远的地方。若要处理水路与远行回响，可以从这里前往渡口。',
          '前往渡口',
          () => this.openSceneMap('ferry', () => this.openSceneMap(sceneId)),
        );
        return;
      case 'wilderness-expedition':
        this.keepSceneMapAsParent(sceneId);
        this.openExpeditionModal();
        if (this.modal) this.modalBackAction = () => this.openSceneMap(sceneId);
        return;
      case 'wilderness-encounter': {
        const pending = this.state.pendingMapEncounterId
          ? this.state.mapEncounters.find((marker) => marker.id === this.state.pendingMapEncounterId)
          : undefined;
        const marker = pending
          ?? this.state.mapEncounters.find((item) => item.expiresYear >= this.state.year);
        if (marker) {
          this.keepSceneMapAsParent(sceneId);
          this.openMapEncounter(marker.id, () => this.openSceneMap(sceneId));
          if (this.modal) this.modalBackAction = () => this.openSceneMap(sceneId);
        } else {
          this.openSceneMapNodeInfo(
            sceneId,
            '山口驿亭',
            '今年的山口没有新的遭遇。先把族人安排妥当，下一次远行时，新的消息也许会沿着河谷回来。',
          );
        }
        return;
      }
      case 'ferry-route':
        this.openFerryNode(sceneId);
        return;
      case 'ferry-letters':
        this.openFerryLettersModal(sceneId);
        return;
      case 'ferry-memory':
        this.openMemoryBook(() => this.openSceneMap(sceneId));
        return;
      case 'memory-book':
        this.openMemoryBook(() => this.openSceneMap(sceneId));
        return;
      default:
        return;
    }
  }

  private openFerryNode(sceneId: DedicatedSceneId): void {
    this.notePage(`openFerryNode(${String(sceneId)})`, () => this.openFerryNode(sceneId));
    const hook = this.state.returnHook;
    // 渡口入口只负责「旧族谱来信」；别处的明日回响会由各场景自己的入口展示。
    const hookReady = returnHookReady(this.state) && returnHookKindOf(hook) === 'old-genealogy';
    this.keepSceneMapAsParent(sceneId);
    this.openModal(
      '渡口',
      hookReady
        ? '潮水已经把一封没有署名的信送到岸边。'
        : '出发、等待与归来都要经过这里。渡口不会催促家族，但会替你保留一些回声。',
    );
    this.modalBackAction = () => this.openSceneMap(sceneId);
    if (hookReady) {
      this.modal?.add(this.button(
        215,
        this.modalContentTop + 118,
        '拆开渡口来信',
        () => this.openReturnHookModal(),
        C.amber,
        260,
        48,
      ));
      this.modal?.add(this.text(
        40,
        this.modalContentTop + 182,
        '这封信只在一段时间内等待。错过不会损失家族资源，但会让这条线索先安静下来。',
        13,
        C.muted,
      ));
      // 旧族谱线的来信与传信亭的灯是两条独立脉络，入口同时保留，互不覆盖。
      const lanternWhileHooked = ferryLanternView(this.state);
      this.modal?.add(this.button(
        215,
        this.modalContentTop + 244,
        lanternWhileHooked.resolved ? '去传信亭看看' : '去传信亭（檐下有一盏灯）',
        () => this.openFerryLettersModal(sceneId),
        C.jade,
        260,
        46,
      ));
      return;
    }
    this.modal?.add(this.text(
      40,
      this.modalContentTop + 58,
      `本年远行动力 ${this.state.travelActions}/3 · ${this.state.pendingMapEncounterId ? '有一桩遭遇待处理' : '暂时没有待拆的来信'}`,
      14,
      C.muted,
    ));
    this.modal?.add(this.button(
      215,
      this.modalContentTop + 142,
      '打开记忆簿',
      () => this.openMemoryBook(() => this.openSceneMap(sceneId)),
      C.violet,
      220,
      46,
    ));
    const lantern = ferryLanternView(this.state);
    this.modal?.add(this.button(
      215,
      this.modalContentTop + 200,
      lantern.resolved ? '去传信亭看看' : '去传信亭（檐下有一盏灯）',
      () => this.openFerryLettersModal(sceneId),
      C.amber,
      260,
      46,
    ));
  }

  /**
   * 传信亭：第二条故事线《一盏渡口灯》的三幕推进页。
   *
   * 与旧族谱线分开：不写 `state.returnHook`（那是单槽位的渡口来信），
   * 只读写 `storyArcs` 里固定的 `ferry-lantern` 条目，避免两条线互相覆盖。
   */
  private openFerryLettersModal(sceneId: DedicatedSceneId): void {
    this.notePage(`openFerryLettersModal(${String(sceneId)})`, () => this.openFerryLettersModal(sceneId));
    const view = ferryLanternView(this.state);
    this.keepSceneMapAsParent(sceneId);
    this.openModal('传信亭', view.body);
    this.modalBackAction = () => this.openSceneMap(sceneId);

    // 这一页文字较长（三幕正文 + 三个选项），不铺插图，保证在 840 高的最扁屏幕上也不越界。
    let y = this.modalContentTop + 10;
    if (view.resolved) {
      this.modal?.add(this.text(40, y, `灯已归位 · ${view.chosenLabels.join('，')}`, 14, C.amber, '700')
        .setWordWrapWidth(350, true));
      y += 34;
      this.modal?.add(this.button(
        215,
        Math.min(y + 20, FamilyScene.DESIGN_H - 66),
        '回渡口看看',
        () => this.openSceneMap(sceneId),
        C.jade,
        240,
        46,
      ));
      this.modal?.add(this.button(
        215,
        Math.min(y + 78, FamilyScene.DESIGN_H - 18),
        '打开记忆簿',
        () => this.openMemoryBook(() => this.openSceneMap(sceneId)),
        C.violet,
        240,
        40,
      ));
      return;
    }

    const definition = FERRY_LANTERN_ACTS[view.act];
    this.modal?.add(this.text(40, y, `第${view.act}幕 · ${definition.title}`, 14, C.amber, '700'));
    y += 30;
    if (view.chosenLabels.length) {
      const done = this.text(40, y, `已经做过：${view.chosenLabels.join('，')}`, 12, C.muted);
      done.setWordWrapWidth(350, true);
      done.setLineSpacing(3);
      this.modal?.add(done);
      y += Math.max(20, done.height) + 8;
    }
    const budget = this.state.silver;
    view.options.forEach((option: FerryLanternOption) => {
      const cost = option.silverCost ?? 0;
      const affordable = cost <= budget;
      const label = cost > 0 ? `${option.label} · ${cost} 银${affordable ? '' : '（不足）'}` : option.label;
      const detail = this.text(40, y, option.detail, 12, affordable ? C.muted : C.clay);
      detail.setWordWrapWidth(350, true);
      detail.setLineSpacing(3);
      this.modal?.add(detail);
      y += Math.max(24, detail.height) + 6;
      this.modal?.add(this.button(
        215,
        y + 21,
        label,
        () => this.resolveFerryLanternFromUi(sceneId, option.id),
        affordable ? C.amber : C.line,
        350,
        42,
      ));
      y += 64;
    });
    this.modal?.add(this.text(
      40,
      Math.min(y + 4, FamilyScene.DESIGN_H - 56),
      `当前家底 ${budget} 银。三幕按顺序推进，选定后不可回退，也不会重复发奖。`,
      12,
      C.muted,
    ).setWordWrapWidth(350, true));
  }

  private resolveFerryLanternFromUi(sceneId: DedicatedSceneId, choiceId: string): void {
    const result = resolveFerryLanternChoice(this.state, choiceId);
    if (!result.ok) {
      this.sfx('denied', 0.4);
      this.showToast(result.message);
      return;
    }
    this.sfx('confirm', 0.45);
    this.persistState();
    this.showToast(result.message);
    this.renderContent();
    this.reopenInPlace(() => {
      this.openFerryLettersModal(sceneId);
    });
  }

  private openSceneMapReport(sceneId: DedicatedSceneId): void {
    const definition = getSceneMapDefinition(sceneId);
    const sceneNpc = getSceneNpcProfile(sceneId);
    const buildReport = (): void => {
    const scene = sceneMapState(this.state, sceneId);
    const npcRelation = this.state.relationships?.[sceneNpc.id];
    const report = this.beginStyledReport(
      definition.reportTitle,
      `第${this.state.year}年 · ${definition.reportSubtitle}`,
      () => this.openSceneMap(sceneId),
    );
    report.addSection('◆ 场景进度');
    report.addLine(sceneMapSummary(this.state, sceneId), 14, C.ink, 16, '700');
    report.addLine(`本场景已登记 ${scene.resolvedEventIds.length} 条已处理事件 · ${scene.relationshipNpcIds.length} 位关系对象`, 13, C.muted);
    report.addSection('◆ 常驻人物');
    report.addPortrait(sceneNpc.portrait);
    report.addLine(`${sceneNpc.name} · ${sceneNpc.role}`, 14, C.amber, 16, '700');
    report.addLine(
      `亲近 ${npcRelation?.affinity ?? 0} · 信任 ${npcRelation?.trust ?? 0} · 怨气 ${npcRelation?.grievance ?? 0}`,
      13,
      C.muted,
    );
    report.addLine(`想要：${sceneNpc.currentGoal} · 担心：${sceneNpc.currentFear}`, 12, C.muted, 28);
    report.addSection('◆ 当前可见地点');
    definition.nodes
      .filter((node) => !node.visible || node.visible(this.state))
      .forEach((node) => report.addLine(`${node.label} · ${node.status(this.state)}`, 13, C.ink));
    report.addSection('◆ 关联记忆');
    const memories = newestMemories(
      (this.state.memoryLog ?? []).filter((memory) => memory.sceneId === sceneId),
      8,
    );
    if (memories.length) {
      memories.forEach((memory) => report.addLine(`第${memory.year}年 · ${memory.text}`, 13, C.muted));
    } else {
      report.addLine('这里还没有留下可回看的记忆。', 13, C.muted);
    }
    report.addSection('◆ 家族后续');
    const arcs = (this.state.storyArcs ?? []).filter((arc) => arc.status === 'active');
    if (arcs.length) {
      // 只给玩家看人话：arcId/stage 是内部键（实测会把 family-first-bond · vow-selected 直接露出来）。
      arcs.forEach((arc) => {
        const arcText = storyArcView(arc, this.state.playerVow);
        report.addLine(arcText.title, 14, C.amber, 8, '700');
        report.addLine(arcText.detail, 13, C.muted);
      });
    } else {
      report.addLine('当前没有悬而未决的家族脉络。', 13, C.muted);
    }
    report.finish();
    };
    if (this.hasAsset(sceneNpc.portrait)) buildReport();
    else this.ensureAssets([sceneNpc.portrait], buildReport, '正在加载人物，请稍候。');
  }

  private openMemoryBook(backAction: () => void = () => this.closeModal()): void {
    ensureRelationshipBootstrap(this.state);
    // 回响只在主界面自动弹一次，玩家若当时关掉了弹窗就很容易再也找不到。
    // 记忆簿是所有页面都能打开的常驻入口，这里把它收成第一个区块，并提供拆信按钮。
    const hook = this.state.returnHook;
    const hookKind = returnHookKindOf(hook);
    const hookReady = Boolean(hook) && returnHookReady(this.state);
    const report = this.beginStyledReport(
      '家族记忆簿',
      `第${this.state.year}年 · 把重要的人和被兑现的承诺留下来`,
      backAction,
    );
    report.addSection('◆ 待拆的回响');
    if (hook && hookReady) {
      const badge = hookKind === 'old-genealogy' ? '渡口来信' : '明日回响';
      report.addLine(`待拆 · ${badge} · ${hook.title}`, 14, C.amber, 16, '700');
      report.addLine(hook.body, 12, C.muted);
    } else if (hook) {
      report.addLine(`已回应 · ${hook.title}`, 13, C.muted);
    } else {
      report.addLine('眼下没有等着被拆开的回响。', 13, C.muted);
    }
    report.addSection('◆ 最近记忆 · 最新在前');
    const memories = newestMemories(this.state.memoryLog ?? [], 14);
    if (memories.length) {
      memories.forEach((memory) => report.addLine(`第${memory.year}年 · ${memory.text}`, 13, C.muted));
    } else {
      report.addLine('族谱尚未收录新的家庭记忆。', 13, C.muted);
    }
    report.addSection('◆ 第一句家门话');
    const vow = PLAYER_VOW_OPTIONS.find((item) => item.id === this.state.playerVow);
    report.addLine(vow ? `${vow.label} · ${vow.detail}` : '尚未写下第一句家门话。', 14, vow ? C.amber : C.muted, 16, vow ? '700' : '400');
    report.addSection('◆ 家人关系');
    const relations = Object.values(this.state.relationships ?? {}).slice(0, 12);
    if (relations.length) {
      relations.forEach((relation) => {
        report.addLine(
          `${relation.name} · ${relation.role} · 亲近 ${relation.affinity} · 信任 ${relation.trust} · 怨气 ${relation.grievance}`,
          13,
          relation.grievance >= 50 ? C.clay : C.ink,
        );
        report.addLine(`如今最在意：${relation.currentGoal} · 最担心：${relation.currentFear}`, 12, C.muted, 28);
      });
    } else {
      report.addLine('家族关系还没有形成可追踪的记录。', 13, C.muted);
    }
    report.addSection('◆ 尚未完成的承诺');
    const promises = (this.state.activePromises ?? []).filter((promise) => promise.status === 'active');
    if (promises.length) {
      promises.forEach((promise) => report.addLine(`待办 · ${promise.text}`, 13, C.amber, 16, '700'));
    } else {
      report.addLine('当前没有等待兑现的承诺。', 13, C.muted);
    }
    report.addSection('◆ 未完的故事');
    const arcs = this.state.storyArcs ?? [];
    if (arcs.length) {
      // 同上：只写人话，内部 arcId/stage 一律不外露。
      arcs.forEach((arc) => {
        const arcText = storyArcView(arc, this.state.playerVow);
        report.addLine(`${arcText.resolved ? '已收束' : '进行中'} · ${arcText.title}`, 13, arcText.resolved ? C.muted : C.amber, 8, '700');
        report.addLine(arcText.detail, 13, C.muted);
      });
    } else {
      report.addLine('还没有开启需要长期追踪的故事。', 13, C.muted);
    }
    report.finish();
    // 按钮必须挂在 finish() 之后、且落在可滚动视口之外：
    // 报告正文外面压着一整块拖拽热区，放进去的按钮会被热区吃掉点击。
    if (hook && hookReady) {
      this.modal?.add(this.button(
        352,
        FamilyScene.DESIGN_H - 44,
        '拆回响',
        () => this.openReturnHookModal(() => this.openMemoryBook(backAction)),
        C.amber,
        116,
        40,
      ));
    }
  }

  private openFirstVowModal(returnAction?: () => void): void {
    ensureRelationshipBootstrap(this.state);
    this.openModalWithBack(
      '第一句家门话',
      '家主还没有真正决定，要用什么方式把陌生的几个人变成一家人。',
      returnAction,
    );
    let y = this.modalContentTop + 12;
    PLAYER_VOW_OPTIONS.forEach((option) => {
      const detail = this.text(40, y, option.detail, 13, C.muted);
      detail.setWordWrapWidth(350, true);
      detail.setLineSpacing(4);
      this.modal?.add(detail);
      y += Math.max(28, detail.height) + 8;
      this.modal?.add(this.button(
        215,
        y + 23,
        option.label,
        () => this.resolveFirstVowFromUi(option.id),
        C.amber,
        350,
        46,
      ));
      y += 70;
    });
  }

  private resolveFirstVowFromUi(vowId: FirstVowId): void {
    const result = choosePlayerVow(this.state, vowId);
    if (!result.ok) {
      this.sfx('denied', 0.4);
      this.showToast(result.message);
      return;
    }
    this.sfx('confirm', 0.45);
    this.persistState();
    this.closeModal();
    this.showToast(result.message);
    this.renderContent();
    this.time.delayedCall(260, () => this.openFirstGenealogyModal());
  }

  private openFirstGenealogyModal(returnAction?: () => void): void {
    ensureRelationshipBootstrap(this.state);
    if (!this.state.playerVow) {
      this.openFirstVowModal(returnAction);
      return;
    }
    this.openModalWithBack(
      '旧族谱的残页',
      '第一句家门话落下后，家人把一页残缺族谱摊在灯下。你要决定，先用什么方式面对这段来路不明的旧事。',
      returnAction,
    );
    let y = this.modalContentTop + 12;
    FIRST_GENEALOGY_OPTIONS.forEach((option) => {
      const detail = this.text(40, y, option.detail, 13, C.muted);
      detail.setWordWrapWidth(350, true);
      detail.setLineSpacing(4);
      this.modal?.add(detail);
      y += Math.max(28, detail.height) + 8;
      this.modal?.add(this.button(
        215,
        y + 23,
        `${option.label} · 需要银钱`,
        () => this.resolveFirstGenealogyFromUi(option.id),
        option.id === 'repair' ? C.amber : C.jade,
        350,
        46,
      ));
      y += 70;
    });
    this.modal?.add(this.text(
      40,
      FamilyScene.DESIGN_H - 78,
      '不同的处理方式不会阻断家族，只会让后来的人记住不同的来路。',
      12,
      C.muted,
    ));
  }

  private resolveFirstGenealogyFromUi(choiceId: FirstGenealogyChoiceId): void {
    const result = resolveFirstGenealogyChoice(this.state, choiceId);
    if (!result.ok) {
      this.sfx('denied', 0.4);
      this.showToast(result.message);
      return;
    }
    this.sfx('confirm', 0.45);
    this.persistState();
    this.closeModal();
    this.showToast(result.message);
    this.renderContent();
    this.time.delayedCall(300, () => this.openSceneMap('ancestral-hall'));
  }

  private openReturnHookModal(backAction?: () => void): void {
    const hook = this.state.returnHook;
    if (!hook || !returnHookReady(this.state)) {
      this.showToast('渡船还没有靠岸，再等一等。');
      return;
    }
    // 回响可能来自任意一处场景，返回时回到它自己的舆图，而不是一律跳回渡口。
    const back = backAction ?? (() => this.openSceneMap(hook.sceneId as DedicatedSceneId));
    const kind = returnHookKindOf(hook);
    const options = returnHookOptions(kind);
    if (kind !== 'old-genealogy') {
      // 新三类回响统一标「明日回响」，玩家一眼能分清这不是旧族谱那条线。
      this.openModalWithBack(`${hook.title} · 明日回响`, hook.body, back);
    } else {
      this.openModalWithBack(hook.title, hook.body, back);
    }
    let y = this.modalContentTop + 20;
    options.forEach((option) => {
      const cost = returnHookChoiceCost(option.id);
      const affordable = cost <= this.state.silver;
      const suffixed = cost > 0 && !affordable ? `${option.detail}（不足 ${cost - this.state.silver} 银）` : option.detail;
      const detail = this.text(40, y, suffixed, 13, affordable ? C.muted : C.clay);
      detail.setWordWrapWidth(350, true);
      detail.setLineSpacing(4);
      this.modal?.add(detail);
      y += Math.max(28, detail.height) + 8;
      this.modal?.add(this.button(
        215,
        y + 23,
        affordable ? option.label : `${option.label} · 银钱不足`,
        () => this.resolveReturnHookFromUi(option.id),
        affordable ? (kind === 'old-genealogy' && option.id === 'investigate' ? C.clay : C.amber) : C.line,
        350,
        46,
      ));
      y += 70;
    });
  }

  private resolveReturnHookFromUi(choiceId: ReturnHookChoiceId): void {
    const sceneId = (this.state.returnHook?.sceneId ?? 'ferry') as DedicatedSceneId;
    const result = resolveReturnHookChoice(this.state, choiceId);
    if (!result.ok) {
      this.sfx('denied', 0.4);
      this.showToast(result.message);
      return;
    }
    this.sfx('confirm', 0.45);
    this.persistState();
    this.closeModal();
    this.showToast(result.message);
    this.renderContent();
    this.time.delayedCall(300, () => this.openSceneMap(sceneId));
  }

  /** 专属地图沿用大地图的地点语言：柔边光晕、地名浮动、金色菱标和透明热区。 */
  private addDedicatedMapLocation(
    x: number,
    y: number,
    label: string,
    status: string,
    onClick: () => void,
    index: number,
    alert = false,
  ): void {
    this.ensureMapZoneTextures();
    const hs = this.add.container(x, y);
    const zone = this.add.image(0, 0, 'map-glow-zone')
      .setOrigin(0.5)
      .setDisplaySize(144, 144)
      .setAlpha(0.72);
    const nameText = this.text(0, -4, label, 18, C.amber, '700').setOrigin(0.5);
    const mark = this.add.graphics();
    mark.fillStyle(C.amber, 0.94);
    mark.fillTriangle(0, 12, 5, 18, 0, 24);
    mark.fillTriangle(0, 12, -5, 18, 0, 24);
    const statusText = this.text(0, 33, status, 12, C.ink).setOrigin(0.5, 0);
    statusText.setWordWrapWidth(124, true);
    statusText.setAlign('center');
    const statusH = statusText.height;
    const statusBg = this.add.graphics();
    statusBg.fillStyle(0x0d1a16, 0.66);
    statusBg.fillRoundedRect(-68, 30, 136, statusH + 8, 6);
    statusBg.lineStyle(1, C.line, 0.7);
    statusBg.strokeRoundedRect(-68, 30, 136, statusH + 8, 6);
    const hit = this.add.rectangle(0, 8, 120, 84, 0xffffff, 0.001)
      .setInteractive({ useHandCursor: true });
    hit.on('pointerdown', () => {
      this.sfx('button', 0.5);
      onClick();
    });
    hs.add([zone, statusBg, nameText, mark, statusText, hit]);
    // 红点贴在状态卡的右上角：不管地名多长，位置都稳定，一眼能对上「这间有事」
    if (alert) hs.add(this.redDot(58, 26, 6));
    this.modal?.add(hs);
    if (DECORATIVE_ANIMATION_ENABLED) {
      const period = 1500 + (index % 3) * 280;
      const delay = index * 170;
      this.tweens.add({ targets: nameText, y: -8, duration: period, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay });
      this.tweens.add({ targets: mark, y: -4, duration: period, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay });
      this.tweens.add({ targets: zone, alpha: { from: 0.52, to: 0.92 }, duration: period, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay });
    }
  }

  /** 将豆包生成的竖幅舆图裁切到专属地图窗口，保留原图比例并压暗文字底。 */
  private addDedicatedMapArtwork(key: string, mapTop: number, mapBottom: number): void {
    const width = 372;
    const height = mapBottom - mapTop;
    const image = this.add.image(215, (mapTop + mapBottom) / 2, key).setOrigin(0.5);
    const frameWidth = image.frame.width;
    const frameHeight = image.frame.height;
    const targetRatio = width / height;
    const sourceRatio = frameWidth / frameHeight;
    if (sourceRatio > targetRatio) {
      const cropWidth = frameHeight * targetRatio;
      image.setCrop((frameWidth - cropWidth) / 2, 0, cropWidth, frameHeight);
    } else {
      const cropHeight = frameWidth / targetRatio;
      image.setCrop(0, (frameHeight - cropHeight) / 2, frameWidth, cropHeight);
    }
    image.setDisplaySize(width, height);
    image.setAlpha(0.94);
    this.modal?.add(image);
    this.modal?.add(this.add.rectangle(215, (mapTop + mapBottom) / 2, width, height, C.bg, 0.24));
    this.modal?.add(this.add.rectangle(215, (mapTop + mapBottom) / 2, width, height, 0x000000, 0)
      .setStrokeStyle(1, C.line, 0.9));
  }

  private addCourtIcon(
    group: CourtIconGroup,
    index: number,
    x: number,
    y: number,
    size = 34,
    parent?: Phaser.GameObjects.Container,
  ): Phaser.GameObjects.Image | undefined {
    const key = courtIconKey(group, index);
    const container = parent ?? this.modal;
    if (!this.hasAsset(key)) {
      // 美术未就绪时退化为「方框 + 单字」占位，功能与排版都不等图。
      const glyphs: Record<CourtIconGroup, string> = {
        faction: '派',
        office: '衙',
        status: '状',
        achievement: '绩',
        document: '卷',
      };
      container?.add(this.add.rectangle(x, y, size, size, C.panelRaised, 0.92)
        .setStrokeStyle(1, C.line, 0.8));
      container?.add(this.text(x, y, glyphs[group], 13, C.muted, '700').setOrigin(0.5));
      return undefined;
    }
    const icon = this.add.image(x, y, key).setOrigin(0.5);
    icon.setDisplaySize(group === 'office' ? size * 1.3 : size, size);
    container?.add(icon);
    return icon;
  }

  private openCourtMap(): void {
    this.notePage(`openCourtMap()`, () => this.openCourtMap());
    const access = canAccessCourt(this.state);
    const cricketAccess = canAccessCricket(this.state);
    const palaceUnlocked = isSystemUnlocked(this.state, 'palace');
    // 选秀的真实门槛（见 data.ts 的 palace 系统需求）：势力 ≥ 100，且有适龄未婚女眷。
    // 文案必须和按钮同源，否则会出现「上面说已开放、下面按钮写着未开」的自相矛盾。
    const palaceHint = palaceUnlocked ? ''
      : this.state.influence < 100
        ? `势力 ${Math.floor(this.state.influence)}/100`
        : '需有成年未嫁女眷';
    const palaceLine = palaceUnlocked ? '选秀已开放' : `选秀未开（${palaceHint}）`;
    // 无官也允许入城：地图与选秀/虫市保留，六处衙门统一给出“入品后开放”原因。
    if (!this.hasAsset('bg-imperial-city')) {
      this.ensureAssets(['bg-imperial-city'], () => this.openCourtMap(), '正在加载皇城地图，请稍候。');
      return;
    }
    this.markDedicatedMapLoaded('court');
    visitScene(this.state, 'court');
    this.persistState();
    if (access.ok) {
      prepareCourtYear(this.state);
    }
    this.openModal(
      '皇城',
      access.ok
        ? `${courtSummary(this.state)}${pendingEdict(this.state) ? ' · 有旨意待复' : ''}`
        : `皇城已入视野 · ${palaceLine} · 朝局待族中子弟入品后开启`,
    );
    this.modalBackAction = undefined; // 返回交给页面栈：上一页或主界面
    const mapTop = this.modalContentTop + 14;
    // 底部三排入口共占约 180px，地图边框必须让到 214 以上，避免压住「选秀/虫市」那排。
    const mapBottom = FamilyScene.DESIGN_H - 214;
    this.modal?.add(this.add.rectangle(215, (mapTop + mapBottom) / 2, 372, mapBottom - mapTop, 0x10221c, 0.98)
      .setStrokeStyle(1, C.line, 0.9));
    this.addDedicatedMapArtwork('bg-imperial-city', mapTop, mapBottom);
    const courtEndingId = this.state.court?.ending ?? null;
    this.modal?.add(this.text(
      215,
      mapTop + 20,
      courtEndingId
        ? `仕途已落幕 · ${COURT_ENDING_NAMES[courtEndingId]} · 皇城只可查阅，待下一代入品后自动重开`
        : access.ok
          ? `朝局舆图 · 六处衙门 · ${palaceLine}`
          : `皇城内苑 · ${palaceLine} · 朝局待入品后开启`,
      13,
      courtEndingId ? C.clay : C.muted,
    ).setOrigin(0.5));
    // 六处衙门按 2×3 网格排布：两列留出 120px 以上间距，避免光晕与状态条互相压住。
    const mapHeight = mapBottom - mapTop;
    const nodes: Array<[CourtNodeId, number, number]> = [
      ['朝堂', 112, mapTop + mapHeight * 0.16],
      ['权贵府邸', 318, mapTop + mapHeight * 0.16],
      ['吏部值房', 112, mapTop + mapHeight * 0.47],
      ['户部银库', 318, mapTop + mapHeight * 0.47],
      ['都察院', 112, mapTop + mapHeight * 0.78],
      ['文渊阁', 318, mapTop + mapHeight * 0.78],
    ];
    nodes.forEach(([node, x, y], index) => this.addDedicatedMapLocation(
      x,
      y,
      node,
      access.ok ? courtNodeStatus(this.state, node) : '入品官员后开放',
      access.ok ? () => this.openCourtNode(node) : () => this.openCourtAccessHint(),
      index,
    ));
    // 选秀 / 虫市 / 旨意收进地图下方的一条独立入口，避免与六处衙门争抢地图空间。
    this.modal?.add(this.button(
      78,
      FamilyScene.DESIGN_H - 186,
      palaceUnlocked ? '选秀' : '选秀未开',
      palaceUnlocked
        ? () => this.openPalaceModal(() => this.openCourtMap(), true)
        : () => this.showToast(`选秀尚未开放：需势力 100（当前 ${Math.floor(this.state.influence)}），`
          + '且有成年至三十岁、尚未出嫁的女眷。'),
      palaceUnlocked ? C.jade : C.line,
      126,
      36,
    ));
    this.modal?.add(this.button(
      215,
      FamilyScene.DESIGN_H - 186,
      cricketAccess.ok ? '京城虫市' : '虫市未开',
      cricketAccess.ok ? () => this.openCricketMarket() : () => this.showToast(cricketAccess.message),
      cricketAccess.ok ? C.jade : C.line,
      126,
      36,
    ));
    const edict = access.ok ? pendingEdict(this.state) : undefined;
    this.modal?.add(this.button(
      352,
      FamilyScene.DESIGN_H - 186,
      edict ? `${edict.kind}待复` : '旨意存档',
      access.ok ? () => this.openCourtEdict() : () => this.openCourtAccessHint(),
      edict ? C.clay : access.ok ? C.panelRaised : C.line,
      126,
      36,
    ));
    const reportAction = access.ok ? () => this.openCourtReport() : () => this.openCourtAccessHint();
    const courtAction = (fn: () => void): (() => void) => (
      access.ok ? fn : () => this.openCourtAccessHint()
    );
    this.modal?.add(this.button(59, FamilyScene.DESIGN_H - 132, access.ok ? '朝局报告' : '朝局未开', reportAction, access.ok ? C.amber : C.line, 86, 40));
    this.modal?.add(this.button(157, FamilyScene.DESIGN_H - 132, access.ok ? '势力图' : '势力未开', courtAction(() => this.openCourtForceMap()), access.ok ? C.jade : C.line, 86, 40));
    this.modal?.add(this.button(255, FamilyScene.DESIGN_H - 132, access.ok ? '任职布局' : '任职未开', courtAction(() => this.openCourtOffices()), access.ok ? C.jade : C.line, 86, 40));
    this.modal?.add(this.button(353, FamilyScene.DESIGN_H - 132, access.ok ? '案卷暗局' : '案卷未开', courtAction(() => this.openCourtDossier()), access.ok ? C.amber : C.line, 86, 40));
    this.modal?.add(this.button(59, FamilyScene.DESIGN_H - 76, access.ok ? '邸报风闻' : '邸报未开', courtAction(() => this.openCourtDaily()), access.ok ? C.jade : C.line, 86, 40));
    this.modal?.add(this.button(157, FamilyScene.DESIGN_H - 76, access.ok ? '仕途志' : '仕途未开', courtAction(() => this.openCourtCareer()), access.ok ? C.jade : C.line, 86, 40));
    const ending = this.state.court?.ending ?? null;
    this.modal?.add(this.button(255, FamilyScene.DESIGN_H - 76, ending ? COURT_ENDING_NAMES[ending] : '未至结局', courtAction(() => this.openCourtEnding()), ending ? C.clay : C.panelRaised, 86, 40));
    this.modal?.add(this.button(353, FamilyScene.DESIGN_H - 76, '返回大地图', () => this.openRealmMap(), C.panelRaised, 86, 40));

    // 中旨廷寄到府：进入皇城时自动弹一次。仅在首次看到该旨意时打断，
    // 关闭后重进不再重复提示，仍可在「旨意存档」里补看。
    const promptEdict = access.ok ? unpromptedEdict(this.state) : undefined;
    if (promptEdict) {
      this.modalBackStack = [];
      this.modalBackAction = undefined;
      this.openCourtEdict(promptEdict.id, true);
    }
  }

  private openCricketMarket(): void {
    this.notePage(`openCricketMarket()`, () => this.openCricketMarket());
    const access = canAccessCricket(this.state);
    if (!access.ok) {
      this.showToast(access.message);
      return;
    }
    prepareCricketYear(this.state);
    this.persistState();
    // 京城虫市是皇城地图的直接子页，返回只回皇城地图。
    this.openModal('京城虫市', cricketSummary(this.state));
    this.modalBackAction = () => this.openCourtMap();
    this.modalBackAction = () => this.openCourtMap();

    const cricket = this.state.cricket;
    if (!cricket) return;
    const top = this.modalContentTop + 8;
    const ownedHeaderY = top;
    const ownedStartY = top + 38;
    this.modal?.add(this.text(
      40,
      ownedHeaderY,
      `自有虫笼 ${cricket.owned.length}/4 · 买卖、参赛均即时结算银钱`,
      14,
      C.amber,
      '700',
    ));
    if (!cricket.owned.length) {
      this.modal?.add(this.text(40, ownedStartY + 2, '虫笼尚空，可从下方虫贩处买入蛐蛐。', 13, C.muted));
    }
    cricket.owned.forEach((record, index) => {
      const y = ownedStartY + index * 56;
      this.modal?.add(this.add.rectangle(215, y, 370, 48, C.panelRaised, 0.86)
        .setStrokeStyle(1, index % 2 ? C.amber : C.jade, 0.46));
      this.modal?.add(this.text(40, y - 18, `${record.name} · 品相 ${record.quality} · ${record.wins}胜${record.losses}负`, 13, C.ink, '700'));
      const ownedDetail = this.text(40, y + 3, `${record.origin} · 出售可得 ${cricketSellValue(record)} 银`, 11, C.muted);
      ownedDetail.setWordWrapWidth(238, true);
      this.modal?.add(ownedDetail);
      this.modal?.add(this.button(299, y, '参赛', () => this.resolveCricketMatch(record.id), C.amber, 70, 32));
      this.modal?.add(this.button(370, y, '卖出', () => this.resolveCricketSale(record.id), C.panelRaised, 60, 32));
    });

    const market = cricketMarket(this.state);
    const marketHeaderY = ownedStartY + Math.max(1, cricket.owned.length) * 56 + 18;
    this.modal?.add(this.text(
      40,
      marketHeaderY,
      '今日虫贩 · 每年虫市刷新一次',
      14,
      C.amber,
      '700',
    ));
    market.forEach((offer, index) => {
      const y = marketHeaderY + 38 + index * 56;
      this.modal?.add(this.add.rectangle(215, y, 370, 48, C.panel, 0.9)
        .setStrokeStyle(1, C.line, 0.58));
      this.modal?.add(this.text(40, y - 18, `${offer.name} · ${offer.price} 银 · 品相 ${offer.quality}`, 13, C.ink, '700'));
      const offerDetail = this.text(40, y + 3, `${offer.origin} · ${offer.detail}`, 11, C.muted);
      offerDetail.setWordWrapWidth(238, true);
      this.modal?.add(offerDetail);
      this.modal?.add(this.button(356, y, `买入`, () => this.resolveCricketBuy(offer.id), C.jade, 76, 32));
    });
    this.modal?.add(this.text(
      40,
      marketHeaderY + 38 + market.length * 56 + 8,
      `每年最多参赛 2 场，单场入场费 ${CRICKET_MATCH_ENTRY} 银；胜者可赢回奖金并增加少量家族势力。`,
      11,
      C.muted,
    ).setWordWrapWidth(350, true));
    this.modal?.add(this.button(
      215,
      FamilyScene.DESIGN_H - 58,
      '返回皇城',
      () => this.openCourtMap(),
      C.panelRaised,
      150,
      40,
    ));
  }

  private resolveCricketBuy(offerId: string): void {
    const result = buyCricket(this.state, offerId);
    if (!result.ok) {
      this.sfx('denied', 0.4);
      this.showToast(result.message);
      return;
    }
    this.persistState();
    this.reopenInPlace(() => {
      this.openCricketMarket();
    });
    this.showToast(result.message);
  }

  private resolveCricketMatch(cricketId: string): void {
    const result = runCricketMatch(this.state, cricketId);
    if (!result.ok) {
      this.sfx('denied', 0.4);
      this.showToast(result.message);
      return;
    }
    this.persistState();
    this.reopenInPlace(() => {
      this.openCricketMarket();
    });
    this.showToast(result.message);
  }

  private resolveCricketSale(cricketId: string): void {
    const result = sellCricket(this.state, cricketId);
    if (!result.ok) {
      this.sfx('denied', 0.4);
      this.showToast(result.message);
      return;
    }
    this.persistState();
    this.reopenInPlace(() => {
      this.openCricketMarket();
    });
    this.showToast(result.message);
  }

  private openCourtForceMap(): void {
    this.notePage(`openCourtForceMap()`, () => this.openCourtForceMap());
    const required = [...courtIconKeys('faction'), ...courtIconKeys('status')];
    if (required.some((key) => !this.hasAsset(key))) {
      this.ensureAssets(required, () => this.openCourtForceMap(), '正在加载势力徽记与关系标记，请稍候。');
      return;
    }
    prepareCourtYear(this.state);
    const view = courtForceMap(this.state);
    this.persistState();
    this.openModal(
      '皇城势力图',
      `第${this.state.year}年 · 关系线会随任职、案卷与朝局选择改变`,
    );
    this.modalBackAction = () => this.openCourtMap();
    this.modalBackAction = () => this.openCourtMap();

    const panelTop = this.modalContentTop + 8;
    const panelBottom = FamilyScene.DESIGN_H - 178;
    this.modal?.add(this.add.rectangle(215, (panelTop + panelBottom) / 2, 372, panelBottom - panelTop, C.panel, 0.96)
      .setStrokeStyle(1, C.amber, 0.72));
    this.modal?.add(this.text(
      40,
      panelTop + 12,
      `家族影响 ${Math.round(view.familyInfluence)} · 支持覆盖 ${Math.round(view.supportCoverage)} · 孤立度 ${Math.round(view.isolationLevel)} · 可见度 ${Math.round(view.visibility)}`,
      13,
      C.ink,
      '700',
    ));
    this.modal?.add(this.text(40, panelTop + 38, '线条表示家族与六方势力的现实关系，亮色代表可兑现的支持。', 12, C.muted));

    const networkTop = panelTop + 72;
    const familyPosition = { x: 215, y: networkTop + 205 };
    const factionPositions: Record<string, { x: number; y: number }> = {
      宫廷: { x: 215, y: networkTop + 42 },
      // 节点宽 112，面板左右边界为 29/401；留 4px 内缩，避免节点压到金边框。
      清议: { x: 89, y: networkTop + 132 },
      勋贵: { x: 341, y: networkTop + 132 },
      财赋: { x: 89, y: networkTop + 286 },
      门生: { x: 341, y: networkTop + 286 },
      地方: { x: 215, y: networkTop + 402 },
    };
    const relationLabel: Record<string, string> = {
      support: '支持',
      neutral: '中立',
      hostile: '敌对',
      unknown: '未知',
    };
    const relationColor = (relation: string): number => (
      relation === 'support'
        ? C.jade
        : relation === 'hostile'
          ? C.clay
          : relation === 'unknown'
            ? C.muted
            : C.amber
    );
    const edgeLayer = this.add.graphics();
    view.edges.forEach((edge) => {
      if (edge.fromId !== 'family' || !edge.toId.startsWith('faction:')) return;
      const factionId = edge.toId.slice('faction:'.length);
      const target = factionPositions[factionId];
      if (!target) return;
      const color = relationColor(edge.relation);
      edgeLayer.lineStyle(edge.hidden ? 1 : 2, color, edge.hidden ? 0.34 : 0.82);
      edgeLayer.lineBetween(familyPosition.x, familyPosition.y, target.x, target.y);
      if (edge.relation === 'support') {
        edgeLayer.lineStyle(1, C.jade, 0.25);
        edgeLayer.lineBetween(familyPosition.x, familyPosition.y, target.x, target.y);
      }
    });
    this.modal?.add(edgeLayer);

    this.modal?.add(this.add.rectangle(familyPosition.x, familyPosition.y, 132, 76, 0x1e382e, 0.98)
      .setStrokeStyle(2, C.amber, 0.9));
    this.modal?.add(this.text(familyPosition.x, familyPosition.y - 22, '本家', 20, C.amber, '700').setOrigin(0.5));
    this.modal?.add(this.text(
      familyPosition.x,
      familyPosition.y + 10,
      // 节点只有 132 宽，长句会顶出左右边框，这里压成短标签。
      `朝望 ${this.state.court?.courtCapital ?? 0} · 行动 ${this.state.court?.courtActionPoints ?? 0}/${this.state.court?.courtActionCap ?? 1}`,
      11,
      C.ink,
    ).setOrigin(0.5));
    this.addCourtIcon('status', view.isolationLevel >= 65 ? 6 : 1, familyPosition.x + 48, familyPosition.y - 22, 24);

    view.factions.forEach((faction) => {
      const position = factionPositions[faction.id];
      if (!position) return;
      const color = relationColor(faction.relation);
      // 圆角节点留出下行空间：关系文字若贴边会被下边框穿过。
      this.modal?.add(this.add.rectangle(position.x, position.y, 112, 78, C.panelRaised, 0.96)
        .setStrokeStyle(1.5, color, 0.82));
      const iconIndex = Math.max(0, COURT_FACTION_IDS.indexOf(faction.id));
      this.addCourtIcon('faction', iconIndex, position.x - 31, position.y - 18, 28);
      const markerIndex = faction.relation === 'support'
        ? 0
        : faction.relation === 'hostile'
          ? 2
          : faction.relation === 'unknown'
            ? 3
            : 1;
      this.addCourtIcon('status', markerIndex, position.x + 37, position.y - 18, 20);
      this.modal?.add(this.text(position.x, position.y + 2, faction.label, 14, color, '700').setOrigin(0.5));
      this.modal?.add(this.text(
        position.x,
        position.y + 23,
        `${relationLabel[faction.relation]} · ${faction.standing >= 0 ? '+' : ''}${faction.standing}`,
        11,
        C.ink,
      ).setOrigin(0.5));
    });

    this.modal?.add(this.button(80, FamilyScene.DESIGN_H - 78, '朝局报告', () => this.openCourtReport(), C.amber, 112, 42));
    this.modal?.add(this.button(215, FamilyScene.DESIGN_H - 78, '案卷暗局', () => this.openCourtDossier(), C.jade, 112, 42));
    this.modal?.add(this.button(350, FamilyScene.DESIGN_H - 78, '返回皇城', () => this.openCourtMap(), C.panelRaised, 112, 42));
  }

  private openCourtOffices(): void {
    this.notePage(`openCourtOffices()`, () => this.openCourtOffices());
    const required = [...courtIconKeys('office'), ...courtIconKeys('status')];
    if (required.some((key) => !this.hasAsset(key))) {
      this.ensureAssets(required, () => this.openCourtOffices(), '正在加载官印与状态标记，请稍候。');
      return;
    }
    prepareCourtYear(this.state);
    const officials = activeCourtOfficials(this.state);
    const forceMap = courtForceMap(this.state);
    this.persistState();
    this.openModal(
      '任职布局',
      `在世入品官员 ${officials.length} 位 · 部门与官职会同时改变势力关系和皇城行动力`,
    );
    this.modalBackAction = () => this.openCourtMap();
    this.modalBackAction = () => this.openCourtMap();

    const panelTop = this.modalContentTop + 8;
    // 面板按官员数量收口，只有一两位官员时不再拉出一大块空面板。
    const maxPanelBottom = FamilyScene.DESIGN_H - 142;
    const panelBottom = Math.min(
      maxPanelBottom,
      panelTop + (officials.length ? 58 + Math.min(7, officials.length) * 67 + 24 : 130),
    );
    this.modal?.add(this.add.rectangle(215, (panelTop + panelBottom) / 2, 372, panelBottom - panelTop, C.panel, 0.95)
      .setStrokeStyle(1, C.amber, 0.72));
    if (!officials.length) {
      const empty = this.text(40, panelTop + 34, '暂无在世、未退仕且不在宫中的入品官员。', 15, C.ink);
      empty.setWordWrapWidth(350, true);
      this.modal?.add(empty);
    } else {
      officials.slice(0, 7).forEach((member, index) => {
        const y = panelTop + 58 + index * 67;
        const row = this.button(
          215,
          y,
          '',
          () => this.openCourtMemberOffice(member.id),
          index % 2 ? C.amber : C.jade,
          370,
          58,
        );
        const departmentIndex = member.courtDepartment
          ? COURT_DEPARTMENT_IDS.indexOf(member.courtDepartment)
          : -1;
        const officeIconIndex = member.courtDepartment === '翰林院'
          ? 2
          : member.courtDepartment === '地方督抚'
            ? 5
            : Math.max(0, Math.min(9, departmentIndex));
        if (departmentIndex >= 0) {
          const icon = this.addCourtIcon('office', officeIconIndex, 48, y, 29);
          if (icon) icon.setDepth(56);
        }
        const faction = member.courtFactionTie
          ? forceMap.factions.find((item) => item.id === member.courtFactionTie)
          : undefined;
        const markerIndex = faction?.relation === 'support'
          ? 0
          : faction?.relation === 'hostile'
            ? 2
            : faction?.relation === 'unknown'
              ? 3
              : 1;
        const marker = this.addCourtIcon('status', markerIndex, 380, y, 20);
        if (marker) marker.setDepth(56);
        row.add(this.text(-145, -19, `${member.name} · ${member.courtPost ?? member.officialRank ?? '无品'}`, 14, C.ink, '700'));
        row.add(this.text(
          -145,
          5,
          `${member.courtDepartment ?? '待定部门'} · ${member.courtCareer ?? '未定路数'} · 功绩 ${Math.round(member.courtMerit ?? 0)} · 忠诚 ${Math.round(member.courtLoyalty ?? 50)}`,
          11,
          C.muted,
        ));
        this.modal?.add(row);
      });
      if (officials.length > 7) {
        this.modal?.add(this.text(40, panelBottom - 22, `另有 ${officials.length - 7} 位官员，请先经营现有承接人。`, 11, C.muted));
      }
    }
    this.modal?.add(this.button(80, FamilyScene.DESIGN_H - 70, '势力图', () => this.openCourtForceMap(), C.jade, 112, 42));
    this.modal?.add(this.button(215, FamilyScene.DESIGN_H - 70, '案卷暗局', () => this.openCourtDossier(), C.amber, 112, 42));
    this.modal?.add(this.button(350, FamilyScene.DESIGN_H - 70, '返回皇城', () => this.openCourtMap(), C.panelRaised, 112, 42));
  }

  private openCourtMemberOffice(memberId: number): void {
    this.notePage(`openCourtMemberOffice(${String(memberId)})`, () => this.openCourtMemberOffice(memberId));
    const required = courtIconKeys('office');
    if (required.some((key) => !this.hasAsset(key))) {
      this.ensureAssets(required, () => this.openCourtMemberOffice(memberId), '正在加载官印图标，请稍候。');
      return;
    }
    prepareCourtYear(this.state);
    const member = getMember(this.state, memberId);
    if (!member) {
      this.openCourtOffices();
      return;
    }
    const options = new Map(courtOfficeOptions(this.state, memberId).map((option) => [option.department, option]));
    const promotion = courtPromotionStatus(this.state, memberId);
    // 仕途落幕后仍保留整页信息，只把写操作按钮灰化，点击给统一原因。
    const readOnly = this.courtReadOnly();
    this.openModal(
      `${member.name} · 任职布局`,
      `${member.officialRank ?? '无品'} · 当前${member.courtDepartment ?? '尚未入部'} · 每次调任或升迁消耗 1 点皇城行动力`,
    );
    this.modalBackAction = () => this.openCourtOffices();
    this.modalBackAction = () => this.openCourtOffices();

    const bodyTop = this.modalContentTop + 6;
    const currentDetail = this.text(
      40,
      bodyTop,
      `功绩 ${Math.round(member.courtMerit ?? 0)} · 任期 ${member.courtTenure ?? 0} 年 · 忠诚 ${Math.round(member.courtLoyalty ?? 50)} · 派系 ${member.courtFactionTie ?? '未结盟'}`,
      12,
      C.ink,
      '700',
    );
    currentDetail.setWordWrapWidth(350, true);
    this.modal?.add(currentDetail);
    this.modal?.add(this.text(40, bodyTop + 34, '选择部门：先确定家族站在哪条权力链上。', 13, C.amber, '700'));

    const departmentStartY = bodyTop + 68;
    COURT_DEPARTMENT_IDS.forEach((department, index) => {
      const col = index % 2;
      const row = Math.floor(index / 2);
      const x = col === 0 ? 118 : 312;
      const y = departmentStartY + row * 45;
      const option = options.get(department);
      const selected = member.courtDepartment === department;
      const label = `${department} · ${option?.post ?? '主事'}`;
      const button = this.button(
        x,
        y,
        label,
        () => (readOnly ? this.refuseCourtReadOnly() : this.resolveCourtDepartmentFromUi(memberId, department)),
        readOnly ? C.line : selected ? C.amber : option?.locked ? C.panelRaised : C.jade,
        166,
        38,
      );
      this.modal?.add(button);
      const departmentIndex = index >= 10
        ? department === '翰林院' ? 2 : 5
        : index;
      this.addCourtIcon('office', departmentIndex, col === 0 ? 34 : 228, y, 24);
    });

    const postsY = departmentStartY + 6 * 45 + 18;
    this.modal?.add(this.text(40, postsY, '选择官职：职位越高，行动力与可见度越高，孤立风险也越大。', 13, C.amber, '700'));
    const posts: CourtPostId[] = [
      '主事',
      '郎中',
      '侍郎',
      '尚书',
      '御史',
      '都御史',
      '中书',
      '枢密使',
      '内廷近侍',
      '丞相',
      '首辅',
    ];
    posts.forEach((post, index) => {
      const col = index % 3;
      const row = Math.floor(index / 3);
      const x = 78 + col * 137;
      const y = postsY + 32 + row * 45;
      this.modal?.add(this.button(
        x,
        y,
        post,
        () => (readOnly ? this.refuseCourtReadOnly() : this.resolveCourtPostFromUi(memberId, post)),
        readOnly ? C.line : member.courtPost === post ? C.amber : C.jade,
        116,
        37,
      ));
    });
    const promotionY = FamilyScene.DESIGN_H - 101;
    const promotionHint = this.text(
      40,
      promotionY - 34,
      promotion.nextRank
        ? `升品 ${member.officialRank} → ${promotion.nextRank} · 朝局评分 ${promotion.score}/${promotion.requiredScore} · 功绩 ${promotion.merit}/${promotion.requiredMerit}`
        : '升品 · 此人已至一品',
      11,
      promotion.ready ? C.jade : C.muted,
      promotion.ready ? '700' : '400',
    );
    promotionHint.setWordWrapWidth(350, true);
    this.modal?.add(promotionHint);
    this.modal?.add(this.button(
      215,
      promotionY,
      readOnly ? '只读' : promotion.nextRank ? `升任${promotion.nextRank}` : '一品已达',
      () => (readOnly ? this.refuseCourtReadOnly() : this.resolveCourtPromotionFromUi(memberId)),
      !readOnly && promotion.ready ? C.amber : C.panelRaised,
      220,
      38,
    ));
    this.modal?.add(this.button(215, FamilyScene.DESIGN_H - 50, '返回任职布局', () => this.openCourtOffices(), C.panelRaised, 220, 38));
  }

  private openCourtDossier(): void {
    this.notePage(`openCourtDossier()`, () => this.openCourtDossier());
    if (this.primeCourtIconGroup('achievement', () => this.openCourtDossier())) return;
    const required = ['court-dossier', ...courtIconKeys('status')];
    if (required.some((key) => !this.hasAsset(key))) {
      this.ensureAssets(required, () => this.openCourtDossier(), '正在加载案卷纹理与状态标记，请稍候。');
      return;
    }
    prepareCourtYear(this.state);
    const court = this.state.court!;
    this.persistState();
    this.openModal(
      '案卷与暗局',
      `已收录 ${court.clues.length} 份线索 · 查验会改变风险、势力关系与后续剧情`,
    );
    this.modalBackAction = () => this.openCourtMap();
    this.modalBackAction = () => this.openCourtMap();
    const panelTop = this.modalContentTop + 8;
    // 顶部摘要按正文实际高度撑开：危机说明与暗局说明都可能折行，
    // 固定高度会让文字压到面板下沿甚至第一条案卷卡上。
    const statusLine = `已核验 ${court.clues.filter((clue) => clue.verified).length}/${court.clues.length} · ${courtCrisisSummary(this.state)}`;
    const plotLine = courtPlotSummary(this.state);
    const statusProbe = this.text(0, 0, statusLine, 12, C.ink, '700');
    statusProbe.setWordWrapWidth(300, true);
    const statusH = Math.ceil(statusProbe.height);
    statusProbe.destroy();
    const plotProbe = this.text(0, 0, plotLine, 11, C.muted);
    plotProbe.setWordWrapWidth(300, true);
    const plotH = Math.ceil(plotProbe.height);
    plotProbe.destroy();
    const panelH = Math.max(100, 20 + statusH + 8 + plotH + 18);
    this.modal?.add(this.add.rectangle(215, panelTop + panelH / 2, 372, panelH, C.panel, 0.94)
      .setStrokeStyle(1, C.amber, 0.68));
    // 案卷纹理只做底纹，避免压住摘要文字的可读性。
    const dossier = this.add.image(215, panelTop + panelH / 2, 'court-dossier')
      .setDisplaySize(356, panelH - 16)
      .setAlpha(0.3);
    this.modal?.add(dossier);
    // 案卷页用「刑名」徽章做压角章，摘要文字已收窄到 300，不会与徽章相撞。
    this.addCourtIcon('achievement', 1, 372, panelTop + 26, 30);
    const statusText = this.text(40, panelTop + 16, statusLine, 12, C.ink, '700');
    statusText.setWordWrapWidth(300, true);
    this.modal?.add(statusText);
    const plotText = this.text(40, panelTop + 16 + statusH + 8, plotLine, 11, C.muted);
    plotText.setWordWrapWidth(300, true);
    this.modal?.add(plotText);

    // 每条案卷固定 76 高、间隔 6：标题 / 来源 / 操作提示三行都能落在卡内，
    // 不再出现“点按查验”压住卡片下边框的情况。
    const clueCardH = 76;
    const clueGap = 6;
    const clueStartY = panelTop + panelH + 14;
    const clueReadOnly = this.courtReadOnly();
    court.clues.slice(0, 4).forEach((clue, index) => {
      const y = clueStartY + index * (clueCardH + clueGap) + clueCardH / 2;
      const row = this.button(
        215,
        y,
        '',
        () => (clueReadOnly ? this.refuseCourtReadOnly() : this.resolveCourtClueFromUi(clue.id)),
        clueReadOnly ? C.line : clue.verified ? C.jade : C.amber,
        370,
        clueCardH,
      );
      const markerIndex = clue.verified ? 0 : clue.reliability >= 60 ? 5 : 3;
      const marker = this.addCourtIcon('status', markerIndex, 48, y, 26);
      if (marker) marker.setDepth(56);
      row.add(this.text(-145, -28, `${clue.title}${clue.verified ? ' · 已核验' : ' · 待查验'}`, 13, C.ink, '700'));
      row.add(this.text(-145, -6, `${clue.source} · 可靠度 ${clue.reliability} · 关联 ${clue.relatedFaction}`, 11, C.muted));
      // 已核验线索区分实据 / 半真 / 伪证；伪证入链会在弹劾时反噬。
      const usedInEvidence = court.evidence.some((item) => item.clueIds.includes(clue.id));
      const truthLabel = !clue.verified
        ? '待查验'
        : clue.truth === 'false'
          ? '伪证'
          : clue.truth === 'half'
            ? '半真'
            : clue.truth === 'true'
              ? '实据'
              : '已核验';
      const truthColor = !clue.verified ? C.amber : clue.truth === 'false' ? C.clay : C.jade;
      row.add(this.text(
        -145,
        14,
        clue.verified
          ? `${truthLabel}${usedInEvidence ? ' · 已入铁证' : ' · 未入链'} · 点按可再查`
          : '点按查验：消耗 1 点皇城行动力',
        10,
        truthColor,
      ));
      this.modal?.add(row);
    });

    // 证据链摘要：把「还有多少牌可打」直接摆在案卷首页。
    const unusedEvidence = court.evidence.filter((item) => !item.used).length;
    const impeach = impeachmentScore(this.state);
    const clueCount = Math.min(4, court.clues.length);
    const summaryY = clueStartY + clueCount * clueCardH + Math.max(0, clueCount - 1) * clueGap + 12;
    this.modal?.add(this.text(
      40,
      summaryY,
      `铁证 ${court.evidence.length}/3 · 未用 ${unusedEvidence} · 弹劾分 ${impeach}/70`,
      12,
      impeach >= 70 ? C.jade : C.muted,
      '700',
    ));
    this.modal?.add(this.button(116, FamilyScene.DESIGN_H - 132, '证据链', () => this.openCourtEvidence(), C.amber, 182, 40));
    this.modal?.add(this.button(314, FamilyScene.DESIGN_H - 132, '发起弹劾', () => this.openCourtImpeach(), impeach >= 70 ? C.clay : C.line, 182, 40));
    this.modal?.add(this.button(80, FamilyScene.DESIGN_H - 78, '高位危机', () => this.openCourtCrisisPanel(), C.clay, 112, 42));
    this.modal?.add(this.button(215, FamilyScene.DESIGN_H - 78, '暗局行动', () => this.openCourtPlotPanel(), C.amber, 112, 42));
    this.modal?.add(this.button(350, FamilyScene.DESIGN_H - 78, '返回皇城', () => this.openCourtMap(), C.panelRaised, 112, 42));
  }

  private openCourtCrisisPanel(): void {
    this.notePage(`openCourtCrisisPanel()`, () => this.openCourtCrisisPanel());
    const required = courtIconKeys('status');
    if (required.some((key) => !this.hasAsset(key))) {
      this.ensureAssets(required, () => this.openCourtCrisisPanel(), '正在加载危机状态标记，请稍候。');
      return;
    }
    prepareCourtYear(this.state);
    const court = this.state.court!;
    const high = activeCourtOfficials(this.state)
      .find((member) => member.courtPost === '丞相' || member.courtPost === '首辅');
    this.openModal('高位危机', courtCrisisSummary(this.state));
    this.modalBackAction = () => this.openCourtDossier();
    this.modalBackAction = () => this.openCourtDossier();
    const panelTop = this.modalContentTop + 10;
    this.modal?.add(this.add.rectangle(215, panelTop + 74, 372, 142, C.panel, 0.95)
      .setStrokeStyle(1, C.clay, 0.74));
    const markerIndex = court.highOfficeCrisis.stage === 'confiscation'
      ? 7
      : court.highOfficeCrisis.stage === 'isolated'
        ? 6
        : court.highOfficeCrisis.stage === 'none'
          ? 1
          : 5;
    this.addCourtIcon('status', markerIndex, 70, panelTop + 72, 34);
    this.modal?.add(this.text(104, panelTop + 48, high ? `${high.name} · ${high.courtPost}` : '尚未形成丞相级高位', 16, C.ink, '700'));
    const crisisReason = this.text(104, panelTop + 78, court.highOfficeCrisis.reason || '只要继续升高官位，支持覆盖、证据链与退路就会变得同样重要。', 12, C.muted);
    crisisReason.setWordWrapWidth(258, true);
    this.modal?.add(crisisReason);
    this.modal?.add(this.text(40, panelTop + 130, `风险 ${court.courtRisk}/100 · 孤立 ${court.isolationLevel}/100 · 支持覆盖 ${court.supportCoverage}/100`, 12, C.ink, '700'));

    const actions: Array<[HighOfficeActionId, string]> = [
      ['安抚盟友', '拉回可兑现的支持，降低孤立与风险。'],
      ['提交自证', '用已核验案卷抵挡奉诏查问。'],
      ['收束门生', '牺牲声势，暂时收紧门生网络。'],
      ['断尾保族', '舍弃显眼关系，换取家族根基。'],
      ['暗中布局', '将危机转化为一条可推进的暗局。'],
    ];
    const crisisReadOnly = this.courtReadOnly();
    // 结局后：与皇城节点页一致，先给一条只读提示，再把动作整体下移让位。
    const crisisOffset = crisisReadOnly ? 34 : 0;
    if (crisisReadOnly) {
      this.modal?.add(this.add.rectangle(215, panelTop + 167, 372, 32, C.panelRaised, 0.94)
        .setStrokeStyle(1, C.clay, 0.7));
      this.modal?.add(this.text(
        42,
        panelTop + 157,
        `仕途已落幕 · ${COURT_ENDING_NAMES[this.state.court!.ending!]} · 皇城只可查看`,
        13,
        C.clay,
        '700',
      ));
    }
    actions.forEach(([action, detail], index) => {
      const y = panelTop + 184 + crisisOffset + index * 70;
      const row = this.button(
        215,
        y,
        action,
        () => (crisisReadOnly ? this.refuseCourtReadOnly() : this.resolveHighOfficeActionFromUi(action)),
        crisisReadOnly ? C.line : high ? (action === '断尾保族' ? C.clay : C.jade) : C.panelRaised,
        250,
        43,
      );
      this.modal?.add(row);
      this.modal?.add(this.text(40, y + 25, detail, 13, C.muted).setWordWrapWidth(350, true));
    });
    // IAA：抄家前打点关系，把抄家损失压掉两成；全局一次，用后转灰。
    const crisisStage = court.highOfficeCrisis.stage;
    const bribeUsed = court.confiscationBribeUsed === true;
    const bribeReady = court.confiscationBribeReady === true;
    const showBribe = crisisStage === 'warning' || crisisStage === 'isolated'
      || crisisStage === 'investigation' || bribeReady;
    if (showBribe) {
      const cardY = panelTop + 512;
      const canBribe = !bribeUsed && !bribeReady && !crisisReadOnly;
      this.modal?.add(this.add.rectangle(215, cardY + 34, 372, 68, C.panel, 0.94)
        .setStrokeStyle(1, canBribe || bribeReady ? C.clay : C.line, 0.55));
      this.modal?.add(this.text(42, cardY + 7, '打点关系', 14, canBribe || bribeReady ? C.clay : C.muted, '700'));
      const bribeHint = this.text(
        42,
        cardY + 28,
        bribeReady
          ? '关系已经打点好，抄家损失 −20%'
          : bribeUsed
            ? '这条关系已经用过了'
            : '看广告 · 抄家时银钱与朝望各少损两成',
        12,
        canBribe || bribeReady ? C.muted : C.line,
      );
      bribeHint.setWordWrapWidth(250, true);
      this.modal?.add(bribeHint);
      this.modal?.add(this.button(
        336,
        cardY + 34,
        bribeReady ? '已备' : bribeUsed ? '已用' : '看广告打点',
        () => this.requestConfiscationBribe(),
        canBribe || bribeReady ? C.clay : C.line,
        80,
        32,
      ));
    }
    this.modal?.add(this.button(100, FamilyScene.DESIGN_H - 58, '返回案卷', () => this.openCourtDossier(), C.panelRaised, 130, 38));
    this.modal?.add(this.button(330, FamilyScene.DESIGN_H - 58, '返回皇城', () => this.openCourtMap(), C.amber, 130, 38));
  }

  /** 抄家 IAA：先打点关系，抄家结算时损失各减两成；全局只生效一次。 */
  private requestConfiscationBribe(): void {
    const court = this.state.court;
    if (!court) return;
    if (court.confiscationBribeUsed === true || court.confiscationBribeReady === true) {
      this.showToast('这条关系已经打点过了。');
      return;
    }
    this.playRewardAd('court-confiscation-bribe', '广告未看完，关系没有打点成。').then((ad) => {
      if (!ad.ok) return;
      court.confiscationBribeReady = true;
      court.confiscationBribeUsed = true;
      this.persistState();
      this.reopenInPlace(() => {
        this.openCourtCrisisPanel();
      });
      this.showToast('关系打点好了：抄家时银钱与朝望各少损两成。');
    });
  }

  private openCourtPlotPanel(): void {
    this.notePage(`openCourtPlotPanel()`, () => this.openCourtPlotPanel());
    const required = courtIconKeys('status');
    if (required.some((key) => !this.hasAsset(key))) {
      this.ensureAssets(required, () => this.openCourtPlotPanel(), '正在加载暗局状态标记，请稍候。');
      return;
    }
    prepareCourtYear(this.state);
    const court = this.state.court!;
    this.openModal('暗局布局', courtPlotSummary(this.state));
    this.modalBackAction = () => this.openCourtDossier();
    this.modalBackAction = () => this.openCourtDossier();
    const panelTop = this.modalContentTop + 10;
    this.modal?.add(this.add.rectangle(215, panelTop + 52, 372, 86, C.panel, 0.95)
      .setStrokeStyle(1, C.amber, 0.72));
    this.addCourtIcon('status', court.activePlots[0] ? 7 : 3, 68, panelTop + 48, 30);
    const plotHint = this.text(104, panelTop + 30, court.activePlots[0] ? '暗局已经留下现实支点。' : '尚未起局：先从高位危机或案卷进入一条可控的布局线。', 13, C.ink, '700');
    plotHint.setWordWrapWidth(270, true);
    this.modal?.add(plotHint);
    this.modal?.add(this.text(104, panelTop + 73, `全局储备 ${globalActionPowerOf(this.state)} · 每次行动消耗 1 点皇城行动力`, 11, C.muted));

    const actions: Array<[CourtPlotActionId, string]> = [
      ['筹集军需', '银钱换现实后勤'],
      ['联络勋贵', '增加军方支持'],
      ['收买清议', '补上名分外衣'],
      ['稳住地方', '守住粮道退路'],
      ['伪造名分', '提高合法性但留痕'],
      ['隐藏线索', '降低暴露并推进阶段'],
      ['择时起事', '满足条件后进入终局'],
      ['请罪退隐', '终止暗局保住根基'],
    ];
    const plotReadOnly = this.courtReadOnly();
    actions.forEach(([action, detail], index) => {
      const col = index % 2;
      const row = Math.floor(index / 2);
      const x = col === 0 ? 118 : 312;
      const y = panelTop + 155 + row * 74;
      const color = plotReadOnly
        ? C.line
        : action === '择时起事' ? C.clay : action === '请罪退隐' ? C.panelRaised : C.jade;
      const button = this.button(
        x,
        y,
        action,
        () => (plotReadOnly ? this.refuseCourtReadOnly() : this.resolveCourtPlotActionFromUi(action)),
        color,
        166,
        43,
      );
      this.modal?.add(button);
      this.modal?.add(this.text(x - 80, y + 25, detail, 10, C.muted).setWordWrapWidth(160, true));
    });
    this.modal?.add(this.button(80, FamilyScene.DESIGN_H - 58, '高位危机', () => this.openCourtCrisisPanel(), C.clay, 112, 38));
    this.modal?.add(this.button(215, FamilyScene.DESIGN_H - 58, '返回案卷', () => this.openCourtDossier(), C.panelRaised, 112, 38));
    this.modal?.add(this.button(350, FamilyScene.DESIGN_H - 58, '返回皇城', () => this.openCourtMap(), C.amber, 112, 38));
  }

  private resolveCourtDepartmentFromUi(memberId: number, department: CourtDepartmentId): void {
    const result = assignCourtDepartment(this.state, memberId, department);
    if (!result.ok) {
      this.sfx('denied', 0.4);
      this.showToast(result.message);
      return;
    }
    this.persistState();
    this.reopenInPlace(() => {
      this.openCourtMemberOffice(memberId);
    });
    this.showToast(result.message);
  }

  private resolveCourtPostFromUi(memberId: number, post: CourtPostId): void {
    const result = assignCourtPost(this.state, memberId, post);
    if (!result.ok) {
      this.sfx('denied', 0.4);
      this.showToast(result.message);
      return;
    }
    this.persistState();
    this.reopenInPlace(() => {
      this.openCourtMemberOffice(memberId);
    });
    this.showToast(result.message);
  }

  private resolveCourtPromotionFromUi(memberId: number): void {
    const result = promoteCourtOfficial(this.state, memberId);
    if (!result.ok) {
      this.sfx('denied', 0.4);
      this.showToast(result.message);
      return;
    }
    this.persistState();
    this.reopenInPlace(() => {
      this.openCourtMemberOffice(memberId);
    });
    this.showToast(result.message);
  }

  private resolveCourtClueFromUi(clueId: string): void {
    const result = verifyCourtClue(this.state, clueId);
    if (!result.ok) {
      this.sfx('denied', 0.4);
      this.showToast(result.message);
      return;
    }
    this.persistState();
    this.reopenInPlace(() => {
      this.openCourtDossier();
    });
    this.showToast(result.message);
  }

  private resolveHighOfficeActionFromUi(action: HighOfficeActionId): void {
    const result = resolveHighOfficeAction(this.state, action);
    if (!result.ok) {
      this.sfx('denied', 0.4);
      this.showToast(result.message);
      return;
    }
    this.persistState();
    this.reopenInPlace(() => {
      this.openCourtCrisisPanel();
    });
    this.showToast(result.message);
  }

  private resolveCourtPlotActionFromUi(action: CourtPlotActionId): void {
    const result = resolveCourtPlotAction(this.state, action);
    if (!result.ok) {
      this.sfx('denied', 0.4);
      this.showToast(result.message);
      return;
    }
    this.persistState();
    this.reopenInPlace(() => {
      this.openCourtPlotPanel();
    });
    this.showToast(result.message);
  }

  private openCourtAccessHint(): void {
    this.notePage(`openCourtAccessHint()`, () => this.openCourtAccessHint());
    this.modalBackStack = [];
    this.openModal(
      '朝局尚未开启',
      '皇城地图可以先行查看。待族中有在世入品官员后，朝堂、吏部值房与权贵府邸才会开放实际朝局操作。',
    );
    this.modalBackAction = () => this.openCourtMap();
    this.modalBackAction = () => this.openCourtMap();
    this.modal?.add(this.button(
      215,
      this.modalContentTop + 118,
      '返回皇城',
      () => this.openCourtMap(),
      C.amber,
      180,
      44,
    ));
  }

  private openCourtNode(node: CourtNodeId): void {
    this.notePage(`openCourtNode(${String(node)})`, () => this.openCourtNode(node));
    prepareCourtYear(this.state);
    const court = this.state.court;
    if (!court) {
      this.openCourtMap();
      return;
    }
    // 节点页的直接父级是皇城地图，不是皇城地图的父级大地图。
    this.openModalWithBack(node, courtNodeStatus(this.state, node), () => this.openCourtMap());
    const event = courtEvent(this.state);
    const official = courtOfficial(this.state);
    const head = official
      ? `${official.name} · ${official.courtPost ?? official.officialRank ?? '无品'}${official.retired ? ' · 已退仕' : ''}`
      : '暂无在世官员';
    const headLine = this.text(
      40,
      this.modalContentTop + 4,
      `${head} · ${court.careerStage} · 行动 ${court.courtActionPoints}/${court.courtActionCap} · 储备 ${globalActionPowerOf(this.state)}`,
      13,
      C.ink,
      '700',
    );
    headLine.setWordWrapWidth(350, true);
    this.modal?.add(headLine);
    let y = this.modalContentTop + 6 + Math.max(32, headLine.height) + 6;
    // 结局后整座皇城只读：所有写操作入口保留，但按钮统一灰化并给出原因。
    const readOnly = Boolean(court.ending);
    if (readOnly) {
      this.modal?.add(this.add.rectangle(215, y + 16, 372, 32, C.panelRaised, 0.94)
        .setStrokeStyle(1, C.clay, 0.7));
      this.modal?.add(this.text(
        42,
        y + 6,
        `仕途已落幕 · ${COURT_ENDING_NAMES[court.ending!]} · 皇城只可查看`,
        12,
        C.clay,
        '700',
      ));
      y += 40;
    }

    if (event?.node === node) {
      this.modal?.add(this.add.rectangle(215, y + 20, 372, 40, C.panelRaised, 0.94)
        .setStrokeStyle(1, C.amber, 0.72));
      const eventLabel = this.text(42, y + 12, `悬案待裁 · ${event.title}`, 13, C.amber, '700');
      eventLabel.setWordWrapWidth(250, true);
      this.modal?.add(eventLabel);
      this.modal?.add(this.button(334, y + 20, '查看', () => this.openCourtEvent(), C.amber, 74, 30));
      y += 50;
    } else if (event) {
      const notice = this.text(40, y, `当前悬案在「${event.node}」，本地差事仍可照办。`, 13, C.muted);
      notice.setWordWrapWidth(350, true);
      this.modal?.add(notice);
      y += Math.max(22, notice.height) + 6;
    }

    const duties = dutiesForNode(node);
    if (duties.length) {
      this.modal?.add(this.text(
        40,
        y,
        `本部差事 · 本年已办 ${dutyCountThisYear(this.state)}/2`,
        13,
        C.amber,
        '700',
      ));
      y += 24;
      duties.forEach((duty) => {
        const status = dutyStatus(this.state, duty);
        const actionable = status.ok && !readOnly;
        this.modal?.add(this.add.rectangle(215, y + 20, 372, 40, C.panel, 0.94)
          .setStrokeStyle(1, actionable ? C.jade : C.line, 0.5));
        this.modal?.add(this.text(42, y + 5, `${duty.name} · ${duty.track}`, 13, actionable ? C.ink : C.muted, '700'));
        const info = this.text(
          42,
          y + 23,
          `${edictForDuty(this.state, duty.id)
            ? '奉诏免银'
            : (duty.silverCost > 0 ? `${duty.silverCost}银` : '不耗银')} · ${status.reason}`,
          13,
          status.ok ? C.muted : C.clay,
        );
        info.setWordWrapWidth(250, true);
        this.modal?.add(info);
        this.modal?.add(this.button(
          338,
          y + 20,
          actionable ? '办差' : readOnly ? '只读' : '未可',
          () => {
            if (readOnly) {
              this.sfx('denied', 0.4);
              this.showToast('仕途已经落幕，皇城只可查看。');
              return;
            }
            // 本年还有加成次数时先问一句，玩家可以选择不浪费这次 ×1.5。
            if (iaaStatus(this.state).dutyLeft > 0) {
              this.openCourtDutyConfirm(duty.id);
              return;
            }
            this.resolveDutyFromUi(duty.id);
          },
          actionable ? C.jade : C.line,
          70,
          28,
        ));
        y += 46;
      });
    }

    const entries: Array<[string, () => void, number]> = [];
    if (node === '朝堂') {
      entries.push(['大朝会', () => this.openCourtAssembly(), C.amber]);
      entries.push(['密折房', () => this.openCourtMemorial(), C.jade]);
      entries.push(['旨意存档', () => this.openCourtEdict(), C.clay]);
      entries.push(['考成簿', () => this.openCourtMerit('朝堂'), C.jade]);
    } else if (node === '吏部值房') {
      entries.push(['考成簿', () => this.openCourtMerit('吏部值房'), C.amber]);
      entries.push(['升迁', () => this.openCourtPromotion(), C.jade]);
      entries.push(['任职布局', () => this.openCourtOffices(), C.jade]);
      entries.push(['仕途志', () => this.openCourtCareer(), C.panelRaised]);
    } else if (node === '户部银库') {
      entries.push(['钱粮考成', () => this.openCourtMerit('户部银库'), C.amber]);
      entries.push(['邸报风闻', () => this.openCourtDaily(), C.jade]);
      entries.push(['势力图', () => this.openCourtForceMap(), C.jade]);
    } else if (node === '都察院') {
      entries.push(['证据链', () => this.openCourtEvidence(), C.amber]);
      entries.push(['发起弹劾', () => this.openCourtImpeach(), C.clay]);
      entries.push(['邸报风闻', () => this.openCourtDaily(), C.jade]);
    } else if (node === '文渊阁') {
      entries.push(['门生录', () => this.openCourtProteges(), C.jade]);
      entries.push(['仕途志', () => this.openCourtCareer(), C.amber]);
      entries.push(['考成簿', () => this.openCourtMerit('文渊阁'), C.panelRaised]);
    } else {
      entries.push(['势力图', () => this.openCourtForceMap(), C.jade]);
      entries.push(['派系往来', () => this.openCourtFactionList(), C.amber]);
      entries.push(['宫宴节敬', () => this.openCourtGift(), C.clay]);
      entries.push(['拥兵自重', () => this.openCourtUsurp(), C.clay]);
    }
    // 时局要闻：礼仪 / 互揭 / 反噬 / 廷辩 / 秘会 / 背叛 / 称帝 / 主线 / 即位 的统一入口，
    // 有未处置要闻时永远排在第一位，避免玩家在一堆节点里漏掉主线推进。
    const newsCount = planPendingCount(this.state);
    if (newsCount > 0) {
      entries.unshift([`时局要闻（${newsCount}）`, () => this.openCourtPlanNews(), C.clay]);
    }
    entries.push(['常规朝局', () => this.openCourtRoutine(node), C.panelRaised]);
    if (node === '朝堂') {
      // 皇城的「节点舆图」只挂在朝堂：六处衙门的入口已经排满，再塞一枚会挤出面板。
      entries.push(['节点舆图', () => this.openSceneMap('court', () => this.openCourtNode('朝堂')), C.amber]);
    }
    entries.push(['返回皇城', () => this.openCourtMap(), C.panelRaised]);
    entries.forEach(([label, onClick, color], index) => {
      const col = index % 2;
      const row = Math.floor(index / 2);
      this.modal?.add(this.button(
        col === 0 ? 116 : 314,
        y + 24 + row * 50,
        label,
        onClick,
        color,
        182,
        40,
      ));
    });
  }

  /** 常规朝局仍保留旧版 12 条即时行动，作为差事之外的低门槛周转。 */
  private openCourtRoutine(node: CourtNodeId): void {
    this.openModalWithBack(
      `${node} · 常规朝局`,
      '交游、探听与退让会立刻结算，并占用 1 点皇城行动力。',
      () => this.openCourtNode(node),
    );
    const actions: CourtActionId[] = node === '朝堂'
      ? ['上疏', '办部务', '探听消息', '保举家族子弟', '退让']
      : node === '吏部值房'
        ? ['查账', '交换案卷', '保护证人', '举荐', '退让']
        : ['结交', '培养门生', '探听消息', '断尾保族', '退让'];
    const readOnly = this.courtReadOnly();
    actions.forEach((action, index) => {
      const cost = courtActionCost(action);
      const label = `${readOnly ? '只读 · ' : ''}${cost > 0 ? `${action} · ${cost}银` : action}`;
      this.modal?.add(this.button(
        215,
        this.modalContentTop + 24 + index * 58,
        label,
        () => this.resolveCourtActionFromUi(action, node),
        readOnly || action === '退让' ? C.line : C.jade,
        250,
        46,
      ));
    });
    this.modal?.add(this.button(
      215,
      Math.min(FamilyScene.DESIGN_H - 52, this.modalContentTop + 24 + actions.length * 58 + 18),
      '返回本处',
      () => this.openCourtNode(node),
      C.panelRaised,
      150,
      38,
    ));
  }

  /** 皇城写操作统一出口：失败只提示原因，成功后重开当前页并保留操作结果。 */
  private runCourtMutation(
    action: () => { ok: boolean; message: string },
    reopen: () => void,
    options: { toast?: boolean } = {},
  ): void {
    // 结局后整座皇城只读：按钮仍可点，但统一落到同一句原因上。
    if (this.courtReadOnly()) {
      this.refuseCourtReadOnly();
      return;
    }
    const result = action();
    if (!result.ok) {
      this.sfx('denied', 0.4);
      this.showToast(result.message);
      return;
    }
    this.persistState();
    this.modalBackStack = [];
    this.destroyModalOnly();
    reopen();
    // 结果页本身已经写清了结算内容，再压一条提示只会挡住正文。
    if (options.toast !== false) this.showToast(result.message);
  }

  /** 仕途落幕后皇城只读；返回 true 表示当前所有写操作都应被拦下。 */
  private courtReadOnly(): boolean {
    return Boolean(this.state.court?.ending);
  }

  /** 只读态下尝试写操作时的统一反馈，返回 true 表示已经拦下。 */
  private refuseCourtReadOnly(): boolean {
    if (!this.courtReadOnly()) return false;
    this.sfx('denied', 0.4);
    this.showToast('仕途已经落幕，皇城只可查看。');
    return true;
  }

  private resolveDutyFromUi(dutyId: string, boost = false): void {
    const node = dutyById(dutyId)?.node ?? '朝堂';
    this.runCourtMutation(
      () => resolveDuty(this.state, dutyId, boost),
      () => {
        // v2 规划 3.1：差事办结后 60% 概率触发一桩余波（分支事件），否则回节点。
        const branch = rollDutyBranch(dutyId);
        if (branch) this.openCourtDutyBranch(branch);
        else this.openCourtNode(node);
      },
    );
  }

  /** 差事 IAA 入口：本年还有加成次数时先问一句，避免玩家白扔一次 ×1.5。 */
  private openCourtDutyConfirm(dutyId: string): void {
    const duty = dutyById(dutyId);
    const node = duty?.node ?? '朝堂';
    const status = duty ? dutyStatus(this.state, duty) : null;
    const left = iaaStatus(this.state).dutyLeft;
    this.openModalWithBack(
      `办差 · ${duty?.name ?? ''}`,
      `本年还可加成 ${left} 次 · 加成后该科政绩 ×1.5`,
      () => this.openCourtNode(node),
    );
    const info = this.text(
      40,
      this.modalContentTop + 4,
      status?.ok
        ? `${duty?.track ?? ''}题材 · ${duty && duty.silverCost > 0 ? `${duty.silverCost} 银` : '不耗银'} · 正常办结按基础值结算`
        : status?.reason ?? '当前不可办理',
      13,
      status?.ok ? C.muted : C.clay,
    );
    info.setWordWrapWidth(350, true);
    this.modal?.add(info);
    const rows: Array<[string, string, number, () => void]> = [
      ['直接办差', '按基础政绩结算 · 不占加成次数', C.jade, () => this.resolveDutyFromUi(dutyId)],
      [
        '加成办差',
        left > 0 ? '看广告 · 本次政绩 ×1.5' : '本年加成次数已用完',
        left > 0 ? C.clay : C.line,
        () => {
          this.playRewardAd('court-duty-boost', '广告未看完，加成未生效。').then((ad) => {
            if (!ad.ok) return;
            this.resolveDutyFromUi(dutyId, true);
          });
        },
      ],
    ];
    rows.forEach(([label, detail, color, onClick], index) => {
      const y = this.modalContentTop + 60 + index * 78;
      const blocked = !status?.ok || (index === 1 && left <= 0);
      this.modal?.add(this.add.rectangle(215, y + 30, 372, 64, C.panel, 0.94)
        .setStrokeStyle(1, blocked ? C.line : color, 0.55));
      this.modal?.add(this.text(42, y + 8, label, 15, blocked ? C.muted : color, '700'));
      const hint = this.text(42, y + 30, detail, 12, C.muted);
      hint.setWordWrapWidth(240, true);
      this.modal?.add(hint);
      this.modal?.add(this.button(
        336,
        y + 30,
        blocked ? '未可' : '办结',
        () => {
          if (blocked) {
            this.showToast(status?.reason ?? '本年加成次数已用完。');
            return;
          }
          onClick();
        },
        blocked ? C.line : color,
        80,
        32,
      ));
    });
    this.modal?.add(this.button(215, FamilyScene.DESIGN_H - 58, '返回本处', () => this.openCourtNode(node), C.panelRaised, 160, 38));
  }

  /** 差事余波决策面板：两难选项，选完结算后回对应节点。 */
  private openCourtDutyBranch(branch: CourtDutyBranch): void {
    this.notePage(`openCourtDutyBranch(${String(branch)})`, () => this.openCourtDutyBranch(branch));
    this.openModal(branch.title, '差事办结后的一桩余波');
    this.modalBackAction = () => this.openCourtMap();
    let y = this.modalContentTop + 6;
    const desc = this.text(42, y, branch.desc, 13, C.ink);
    desc.setWordWrapWidth(330, true);
    this.modal?.add(desc);
    y += Math.max(24, desc.height) + 14;
    branch.options.forEach((opt) => {
      this.modal?.add(this.button(215, y + 18, opt.label, () => this.resolveDutyBranchFromUi(branch.id, opt.id), C.jade, 220, 38));
      const detail = this.text(42, y + 62, opt.detail, 12, C.muted);
      detail.setWordWrapWidth(320, true);
      this.modal?.add(detail);
      y += 62 + Math.max(20, detail.height) + 14;
    });
  }

  private resolveDutyBranchFromUi(branchId: string, optionId: string): void {
    const branch = dutyBranchById(branchId);
    this.runCourtMutation(
      () => resolveDutyBranch(this.state, branchId, optionId),
      () => this.openCourtNode(branch?.dutyId ? (dutyById(branch.dutyId)?.node ?? '朝堂') : '朝堂'),
    );
  }

  private resolveAssemblyFromUi(agendaId: string, optionId: string): void {
    this.runCourtMutation(
      () => resolveAssembly(this.state, agendaId, optionId),
      () => this.openCourtAssemblyResult(),
      { toast: false },
    );
  }

  private resolveLobbyFromUi(faction: CourtFactionId): void {
    this.runCourtMutation(
      () => lobbyAssembly(this.state, faction),
      () => this.openCourtAssembly(),
    );
  }

  private resolveJingchaFromUi(): void {
    this.runCourtMutation(
      () => resolveJingcha(this.state),
      () => this.openCourtAssemblyResult(),
      { toast: false },
    );
  }

  private resolveDailyFromUi(itemId: string): void {
    this.runCourtMutation(
      () => checkDailyReportItem(this.state, itemId),
      () => this.openCourtDaily(),
    );
  }

  private resolveEdictFromUi(edictId: string, choice: string, fromMap = false, boost = false): void {
    this.runCourtMutation(
      () => resolveEdict(this.state, edictId, choice, boost),
      () => (fromMap ? this.openCourtMap() : this.openCourtEdict()),
    );
  }

  /**
   * 会审钦案「从宽」的 IAA 分支：看视频领一封封口费（银 +80、疑心额外 −1），
   * 或者干净地按从宽处理。每年只有一次。
   */
  private openEdictSealOffer(edictId: string, fromMap: boolean): void {
    const left = iaaStatus(this.state).edictLeft;
    this.openModalWithBack(
      '会审钦案 · 封口费',
      left > 0 ? '本年还能收一次谢仪 · 看完广告再落笔' : '本年这份人情已经收过了',
      () => this.openCourtEdict(edictId, fromMap),
    );
    const intro = this.text(
      40,
      this.modalContentTop + 4,
      '从宽处置，对方递来一封银票。收了，账上就多一笔说不清的钱；不收，只当自己办事公道。',
      13,
      C.ink,
    );
    intro.setWordWrapWidth(350, true);
    this.modal?.add(intro);
    const rows: Array<[string, string, number, () => void]> = [
      ['干净从宽', '门生 +10 · 疑心 +4 · 不拿分文', C.jade, () => this.resolveEdictFromUi(edictId, 'lenient', fromMap)],
      [
        '收下谢仪',
        left > 0 ? '银 +80 · 疑心 +4 且额外 −1（看广告）' : '本年已用',
        left > 0 ? C.clay : C.line,
        () => {
          this.playRewardAd('court-edict-seal', '广告未看完，谢仪没有收下。').then((ad) => {
            if (!ad.ok) return;
            this.resolveEdictFromUi(edictId, 'lenient', fromMap, true);
          });
        },
      ],
    ];
    rows.forEach(([label, detail, color, onClick], index) => {
      const y = this.modalContentTop + 76 + index * 78;
      const blocked = index === 1 && left <= 0;
      this.modal?.add(this.add.rectangle(215, y + 30, 372, 64, C.panel, 0.94)
        .setStrokeStyle(1, blocked ? C.line : color, 0.55));
      this.modal?.add(this.text(42, y + 8, label, 15, blocked ? C.muted : color, '700'));
      const hint = this.text(42, y + 30, detail, 12, C.muted);
      hint.setWordWrapWidth(240, true);
      this.modal?.add(hint);
      this.modal?.add(this.button(
        336,
        y + 30,
        blocked ? '未可' : '落笔',
        () => {
          if (blocked) {
            this.showToast('本年这份人情已经收过了。');
            return;
          }
          onClick();
        },
        blocked ? C.line : color,
        80,
        32,
      ));
    });
    this.modal?.add(this.button(215, FamilyScene.DESIGN_H - 58, '返回旨意', () => this.openCourtEdict(edictId, fromMap), C.panelRaised, 160, 38));
  }

  private resolveMemorialFromUi(
    kind: '表忠' | '密参' | '自辩',
    target?: CourtFactionId,
  ): void {
    this.runCourtMutation(
      () => resolveMemorial(this.state, kind, target),
      () => this.openCourtMemorial(),
    );
  }

  private resolveProtegeFromUi(
    action: '派差' | '保全' | '切割',
    protegeId: string,
    track: AchievementId = '刑名',
  ): void {
    this.runCourtMutation(
      () => protegeAction(this.state, protegeId, action, track),
      () => this.openCourtProteges(),
    );
  }

  /** §3.7 门生外放：3 年后回京述职，期间政绩按年计（结算在 prepareCourtPlanYear）。 */
  private resolveOutpostFromUi(protegeId: string): void {
    this.runCourtMutation(
      () => outpostProtege(this.state, protegeId),
      () => this.openCourtProteges(),
    );
  }

  private resolveEvidenceFromUi(tag: string): void {
    this.runCourtMutation(
      () => synthesizeEvidence(this.state, tag),
      () => this.openCourtEvidence(),
    );
  }

  private resolveImpeachFromUi(faction: CourtFactionId): void {
    this.runCourtMutation(
      () => resolveImpeachment(this.state, faction),
      () => this.openCourtEvidence(),
    );
  }

  private resolveFactionFromUi(
    action: '站队' | '交易' | '结盟' | '背刺',
    faction: CourtFactionId,
  ): void {
    this.runCourtMutation(
      () => resolveFactionAction(this.state, faction, action),
      () => this.openCourtFactionDetail(faction),
    );
  }

  private resolveGiftFromUi(
    tier: '薄礼' | '常礼' | '厚礼',
    factions: CourtFactionId[],
  ): void {
    this.runCourtMutation(
      () => resolveGift(this.state, factions, tier),
      () => this.openCourtGift(),
    );
  }

  private resolveStorylineFromUi(id: CourtStorylineChoice): void {
    this.runCourtMutation(
      () => (this.state.court?.storyline === 'none'
        ? startStoryline(this.state, id)
        : changeStoryline(this.state, id)),
      () => this.openCourtCareer(),
    );
  }

  private resolvePromotionFromUi(memberId: number): void {
    this.runCourtMutation(
      () => {
        const result = promoteCourtOfficial(this.state, memberId);
        return { ok: result.ok, message: result.message };
      },
      () => this.openCourtPromotion(),
    );
  }

  /** 大朝会：京察年只结算六年一次考功，常朝年三选一后不可反悔。 */
  private openCourtAssembly(): void {
    prepareCourtYear(this.state);
    const court = this.state.court;
    if (!court) {
      this.openCourtMap();
      return;
    }
    const assembly = ensureAssembly(this.state);
    this.persistState();
    if (!assembly) {
      this.openModalWithBack('大朝会', '尚未入仕，朝会不开。', () => this.openCourtNode('朝堂'));
      this.modal?.add(this.button(215, FamilyScene.DESIGN_H - 58, '返回朝堂', () => this.openCourtNode('朝堂'), C.panelRaised, 150, 38));
      return;
    }
    if (assembly.resolved) {
      this.openCourtAssemblyResult();
      return;
    }

    if (assembly.kind === '京察') {
      const score = jingchaScore(this.state);
      this.openModalWithBack(
        '大朝会 · 京察',
        `第${this.state.year}年 · 每六年一次 · 京察分 ${score}/100 · 占 1 点行动`,
        () => this.openCourtNode('朝堂'),
      );
      this.modal?.add(this.add.rectangle(215, this.modalContentTop + 54, 372, 96, C.panelRaised, 0.96)
        .setStrokeStyle(1, score >= 55 ? C.jade : score >= 40 ? C.amber : C.clay, 0.72));
      this.modal?.add(this.text(42, this.modalContentTop + 14, `京察评分 ${score}`, 20, score >= 55 ? C.jade : score >= 40 ? C.amber : C.clay, '700'));
      this.modal?.add(this.text(
        42,
        this.modalContentTop + 44,
        '75 一等 · 55 二等 · 40 三等 · 40 以下四等降阶',
        13,
        C.muted,
      ));
      const lines = [
        '京察看四项：四轨政绩总和、疑心、朝望与支持覆盖。',
        '一等来年升迁可省一笔；四等直接降一阶，本年不得升迁。',
        '京察与常朝议题同年不并行，本年只此一次表态。',
      ];
      let y = this.modalContentTop + 112;
      lines.forEach((line) => {
        const item = this.text(40, y, line, 13, C.muted);
        item.setWordWrapWidth(350, true);
        this.modal?.add(item);
        y += 24;
      });
      this.modal?.add(this.text(
        40,
        y + 2,
        `当前 四轨 ${achievementTotal(this.state)} · 疑心 ${court.imperialSuspicion} · 朝望 ${court.courtCapital} · 支持覆盖 ${Math.round(court.supportCoverage)}`,
        13,
        C.ink,
      ).setWordWrapWidth(350, true));
      const readOnly = this.courtReadOnly();
      const canRun = !readOnly && (court.courtActionPoints > 0 || globalActionPowerOf(this.state) > 0);
      this.modal?.add(this.button(
        215,
        FamilyScene.DESIGN_H - 128,
        readOnly ? '只读' : canRun ? '应京察' : '行动已尽',
        () => this.resolveJingchaFromUi(),
        canRun ? C.clay : C.line,
        220,
        44,
      ));
      if (!canRun) {
        // 提示行夹在主按钮与返回键之间，三者各留 12px，不能互相压边。
        this.modal?.add(this.text(
          215,
          FamilyScene.DESIGN_H - 104,
          readOnly
            ? '仕途已经落幕，皇城只可查看。'
            : '本年皇城行动与全局储备都已用尽，推进一年再来。',
          11,
          C.muted,
        )
          .setOrigin(0.5, 0));
      }
      this.modal?.add(this.button(215, FamilyScene.DESIGN_H - 58, '返回朝堂', () => this.openCourtNode('朝堂'), C.panelRaised, 150, 36));
      return;
    }

    const agendas = assemblyAgendas(this.state);
    this.openModalWithBack(
      '大朝会',
      `第${this.state.year}年 · 常朝三议 · 行动 ${court.courtActionPoints}/${court.courtActionCap} · 本年选一议表态`,
      () => this.openCourtNode('朝堂'),
    );
    // 卡片高度跟随正文行数计算，正文宽度让开右侧「议」按钮，避免文字压到按钮与支持/反对行。
    let cardTop = this.modalContentTop + 6;
    agendas.forEach((def) => {
      const probe = this.text(42, 0, def.body, 12, C.muted);
      probe.setWordWrapWidth(276, true);
      const bodyH = Math.ceil(probe.height);
      probe.destroy();
      const chosen = assembly.chosenId === def.id;
      const cardH = Math.max(96, 30 + bodyH + 40);
      const markRowY = cardTop + 34 + bodyH;
      this.modal?.add(this.add.rectangle(215, cardTop + cardH / 2, 372, cardH, C.panel, 0.95)
        .setStrokeStyle(
          chosen ? 2 : 1,
          chosen ? C.amber : def.storyline && def.storyline === court.storyline ? C.amber : C.line,
          chosen ? 1 : 0.6,
        ));
      // 政绩徽章 20px + 轨名；标题行与徽记行都让出徽章位，避免图标压字。
      this.addCourtIcon('achievement', ACHIEVEMENT_IDS.indexOf(def.track), 46, cardTop + 12, 20);
      this.modal?.add(this.text(66, cardTop + 6, `${def.title} · ${def.track}`, 14, C.ink, '700'));
      // 选中议题右上角打勾（琥珀），与描边同一语义。
      if (chosen) this.modal?.add(this.text(372, cardTop + 5, '✓', 18, C.amber, '700').setOrigin(0.5, 0));
      const body = this.text(66, cardTop + 30, def.body, 12, C.muted);
      body.setWordWrapWidth(252, true);
      this.modal?.add(body);
      // 支持 / 反对各 2 枚 22px 派系徽记，徽记带派名，替代纯文字行。
      const supportMarks = (def.support ?? []).slice(0, 2);
      const opposeMarks = (def.oppose ?? []).slice(0, 2);
      let mx = 42;
      supportMarks.forEach((faction) => {
        this.addCourtIcon('faction', COURT_FACTION_IDS.indexOf(faction), mx + 11, markRowY + 11, 22);
        this.modal?.add(this.text(mx + 24, markRowY + 4, faction, 11, C.jade));
        mx += 64;
      });
      if (!supportMarks.length) this.modal?.add(this.text(42, markRowY + 4, '支持 无', 11, C.muted));
      let ox = 268;
      opposeMarks.forEach((faction) => {
        this.addCourtIcon('faction', COURT_FACTION_IDS.indexOf(faction), ox + 11, markRowY + 11, 22);
        this.modal?.add(this.text(ox + 24, markRowY + 4, faction, 11, C.clay));
        ox += 64;
      });
      if (!opposeMarks.length) this.modal?.add(this.text(268, markRowY + 4, '反对 无', 11, C.muted));
      this.modal?.add(this.button(352, cardTop + cardH / 2, '议', () => this.openCourtAgenda(def.id), C.jade, 56, 34));
      cardTop += cardH + 8;
    });
    if (!agendas.length) {
      this.modal?.add(this.text(40, this.modalContentTop + 10, '本年朝会无题可议，先升一阶再看。', 13, C.muted));
    }
    const lobbyY = cardTop + 2;
    this.modal?.add(this.text(40, lobbyY, `本年疏通：${assembly.lobbiedFaction ? `已递话给${assembly.lobbiedFaction}` : '尚未递话（60 银 · 不占行动 · 疑心 +1）'}`, 12, assembly.lobbiedFaction ? C.jade : C.amber, '700'));
    const lobbyReadOnly = this.courtReadOnly();
    this.modal?.add(this.button(
      150,
      FamilyScene.DESIGN_H - 52,
      lobbyReadOnly ? '只读' : '疏通朝会',
      () => (lobbyReadOnly ? this.refuseCourtReadOnly() : this.openCourtLobby()),
      lobbyReadOnly || assembly.lobbiedFaction ? C.line : C.jade,
      130,
      38,
    ));
    this.modal?.add(this.button(296, FamilyScene.DESIGN_H - 52, '返回朝堂', () => this.openCourtNode('朝堂'), C.panelRaised, 130, 38));
  }

  /** 单条议题：三条表态各自标价与预估分，不可用时灰化但仍可点出原因。 */
  private openCourtAgenda(agendaId: string): void {
    const court = this.state.court;
    const assembly = ensureAssembly(this.state);
    const def = agendaById(agendaId);
    if (!court || !assembly || !def) {
      this.openCourtAssembly();
      return;
    }
    const scoreBase = assembly.lobbiedFaction ? ' · 本年已疏通' : '';
    this.openModalWithBack(
      def.title,
      `${def.track}题材 · 支持 ${def.support.join('、') || '无'} · 反对 ${def.oppose.join('、') || '无'}${scoreBase}`,
      () => this.openCourtAssembly(),
    );
    const body = this.text(40, this.modalContentTop + 4, def.body, 13, C.muted);
    body.setWordWrapWidth(350, true);
    this.modal?.add(body);
    let y = this.modalContentTop + 8 + Math.max(24, body.height) + 8;
    const readOnly = this.courtReadOnly();

    // 引用邸报区：本年已查证、与本题材同轨的条目，点选切换（真报 +4 / 伪证 −12 / 半真 ±0）。
    const report = court.dailyReport;
    const dailyCandidates = report?.items.filter((item) => item.checked && item.tag === def.track) ?? [];
    if (readOnly) {
      // 只读态：照常展示已引用来源，不提供操作。
    } else if (dailyCandidates.length) {
      const refItem = assembly.referencedDailyId
        ? report!.items.find((item) => item.id === assembly.referencedDailyId)
        : undefined;
      const refLabel = refItem
        ? `已引用：${refItem.text.length > 12 ? `${refItem.text.slice(0, 12)}…` : refItem.text}（${refItem.truth === 'true' ? '真报 +4' : refItem.truth === 'false' ? '伪证 −12' : '半真 ±0'}）`
        : '引用邸报（本年已查证）：';
      this.modal?.add(this.text(42, y, refLabel, 11, refItem ? C.amber : C.muted));
      y += 20;
      dailyCandidates.forEach((item, index) => {
        const isRef = assembly.referencedDailyId === item.id;
        const short = item.text.length > 14 ? `${item.text.slice(0, 14)}…` : item.text;
        this.modal?.add(this.text(42, y + 1, `${index + 1}. ${short}`, 11, C.muted));
        this.modal?.add(this.button(
          352,
          y - 3,
          isRef ? '已引用' : '引用',
          () => {
            this.runCourtMutation(
              () => referenceDaily(this.state, item.id),
              () => this.openCourtAgenda(def.id),
            );
          },
          isRef ? C.panelRaised : C.jade,
          58,
          24,
        ));
        y += 28;
      });
      y += 4;
    } else {
      this.modal?.add(this.text(42, y, '本年邸报无此题材的实据，无法引用。', 11, C.muted));
      y += 20;
    }
    def.options.forEach((option) => {
      const available = readOnly
        ? { ok: false, reason: '仕途已经落幕，皇城只可查看。' }
        : optionAvailable(this.state, def, option);
      const view = agendaScore(this.state, def, option, assembly);
      this.modal?.add(this.add.rectangle(215, y + 50, 372, 96, C.panel, 0.95)
        .setStrokeStyle(1, available.ok ? C.jade : C.line, 0.55));
      this.modal?.add(this.text(42, y + 8, option.label, 14, available.ok ? C.ink : C.muted, '700'));
      const detail = this.text(42, y + 30, option.detail, 12, C.muted);
      detail.setWordWrapWidth(250, true);
      this.modal?.add(detail);
      const cost = [
        option.silverCost > 0 ? `${option.silverCost}银` : '不耗银',
        option.actionCost > 0 ? `${option.actionCost}行动` : '不占行动',
        option.suspicion ? `疑心+${option.suspicion}` : '',
      ].filter(Boolean).join(' · ');
      this.modal?.add(this.text(42, y + 74, `${cost} · 预估 ${view.score} 分（${view.score >= 75 ? '大胜' : view.score >= 55 ? '通过' : view.score >= 45 ? '搁置' : '驳回'}）`, 11, available.ok ? C.jade : C.muted));
      this.modal?.add(this.button(
        352,
        y + 50,
        available.ok ? '表态' : readOnly ? '只读' : '未可',
        () => {
          if (!available.ok) {
            this.sfx('denied', 0.4);
            this.showToast(available.reason);
            return;
          }
          this.resolveAssemblyFromUi(def.id, option.id);
        },
        available.ok ? C.jade : C.line,
        58,
        34,
      ));
      y += 104;
    });
    if (y > FamilyScene.DESIGN_H - 100) {
      // 三条表态在小屏上会挤压页脚，统一把返回按钮贴到底部安全线。
      y = FamilyScene.DESIGN_H - 100;
    }
    // 廷辩入口：两派分歧 ≥40 才能开，按钮常驻，未达标时点一下给原因。
    const debate = debateState(this.state, {
      id: def.id,
      label: def.title,
      support: def.support,
      oppose: def.oppose,
    });
    this.modal?.add(this.button(
      116,
      FamilyScene.DESIGN_H - 52,
      debate.ok ? '廷辩' : '廷辩·未可',
      () => this.openCourtDebate(def.id),
      debate.ok && !readOnly ? C.clay : C.line,
      150,
      38,
    ));
    this.modal?.add(this.button(314, FamilyScene.DESIGN_H - 52, '返回朝会', () => this.openCourtAssembly(), C.panelRaised, 150, 38));
  }

  /**
   * 廷辩：同一议题每年一次，1 行动。选边即给该边 +5（有御前凭证 ×1.5 记 8），
   * 另一边 −3，清议恒 +3。分歧不足 40 时只提示原因。
   */
  private openCourtDebate(agendaId: string): void {
    const def = agendaById(agendaId);
    if (!def) {
      this.openCourtAssembly();
      return;
    }
    const agenda = { id: def.id, label: def.title, support: def.support, oppose: def.oppose };
    const view = debateState(this.state, agenda);
    const readOnly = this.courtReadOnly();
    this.openModalWithBack(
      '廷辩',
      `${def.title} · 两派分歧 ${view.divergence}/40 · 1 行动 · 同一议题每年一次`,
      () => this.openCourtAgenda(agendaId),
    );
    const intro = this.text(
      40,
      this.modalContentTop + 2,
      view.ok
        ? '御前各执一词，你站哪边，哪边就多一分气势。清议只认你敢不敢当廷开口。'
        : `眼下还开不了廷辩：${view.reason}。先让两派关系拉开距离，或换个年份再来。`,
      12,
      view.ok ? C.muted : C.clay,
    );
    intro.setWordWrapWidth(350, true);
    this.modal?.add(intro);
    let y = this.modalContentTop + 6 + Math.max(24, intro.height) + 8;
    const sides: Array<[DebateSide, string, string, number]> = [
      ['support', '为支持方张目', '支持派 +5 · 反对派 −3 · 清议 +3', C.jade],
      ['oppose', '为反对方张目', '反对派 +5 · 支持派 −3 · 清议 +3', C.clay],
    ];
    sides.forEach(([side, label, detail, color]) => {
      const names = side === 'support' ? def.support.join('、') || '无' : def.oppose.join('、') || '无';
      const blocked = !view.ok || readOnly;
      this.modal?.add(this.add.rectangle(215, y + 34, 372, 70, C.panel, 0.94)
        .setStrokeStyle(1, blocked ? C.line : color, 0.55));
      this.modal?.add(this.text(42, y + 8, label, 15, blocked ? C.muted : color, '700'));
      const sub = this.text(42, y + 28, `${names} · ${detail}`, 12, C.muted);
      sub.setWordWrapWidth(250, true);
      this.modal?.add(sub);
      this.modal?.add(this.button(
        340,
        y + 34,
        blocked ? '未可' : '开辩',
        () => {
          if (blocked) {
            this.showToast(view.reason);
            return;
          }
          this.resolveDebateFromUi(agendaId, side);
        },
        blocked ? C.line : color,
        108,
        32,
      ));
      y += 80;
    });
    this.modal?.add(this.button(215, FamilyScene.DESIGN_H - 58, '返回朝会', () => this.openCourtAgenda(agendaId), C.panelRaised, 160, 38));
  }

  private resolveDebateFromUi(agendaId: string, side: DebateSide): void {
    const def = agendaById(agendaId);
    if (!def) {
      this.openCourtAssembly();
      return;
    }
    const agenda = { id: def.id, label: def.title, support: def.support, oppose: def.oppose };
    this.runCourtMutation(
      // 御前凭证（廷辩 ×1.5）已下线，固定按无加成结算。
      () => startDebate(this.state, agenda, side, false),
      () => this.openCourtAgenda(agendaId),
    );
  }

  private openCourtLobby(): void {
    const court = this.state.court;
    const assembly = ensureAssembly(this.state);
    if (!court || !assembly) {
      this.openCourtAssembly();
      return;
    }
    const done = court.lobbiedYear === this.state.year;
    this.openModalWithBack(
      '疏通朝会',
      done
        ? `本年已向${court.lobbiedFaction ?? '某派'}递话，不再重复收费`
        : '60 银 · 不占皇城行动力 · 疑心 +1 · 该派关系 +6 · 本年朝会 +6 分',
      () => this.openCourtAssembly(),
    );
    const readOnly = this.courtReadOnly();
    COURT_FACTION_IDS.forEach((faction, index) => {
      const node = court.factionNodes[faction];
      const col = index % 2;
      const row = Math.floor(index / 2);
      const picked = assembly.lobbiedFaction === faction;
      const enabled = !readOnly && !done && this.state.silver >= 60;
      this.modal?.add(this.button(
        col === 0 ? 116 : 314,
        this.modalContentTop + 20 + row * 62,
        `${faction} · 势${node?.strength ?? 0} 关${courtFactionAttitudeOf(this.state, faction)}${picked ? ' ✓' : ''}${readOnly ? ' · 只读' : ''}`,
        () => {
          if (this.refuseCourtReadOnly()) return;
          if (done) {
            this.showToast('本年已经疏通过一次。');
            return;
          }
          if (this.state.silver < 60) {
            this.showToast(`还差 ${60 - this.state.silver} 银。`);
            return;
          }
          this.resolveLobbyFromUi(faction);
        },
        enabled ? C.jade : C.line,
        182,
        46,
      ));
    });
    this.modal?.add(this.text(
      40,
      this.modalContentTop + 20 + 3 * 62 + 4,
      `当前银钱 ${this.state.silver} · 疏通只在本年朝会有效，跨年作废。`,
      12,
      C.muted,
    ).setWordWrapWidth(350, true));
    this.modal?.add(this.button(215, FamilyScene.DESIGN_H - 52, '返回朝会', () => this.openCourtAssembly(), C.panelRaised, 150, 38));
  }

  private openCourtAssemblyResult(): void {
    const court = this.state.court;
    const assembly = this.state.court?.assembly;
    if (!court || !assembly) {
      this.openCourtMap();
      return;
    }
    const report = this.beginStyledReport(
      assembly.kind === '京察' ? '京察结果' : '朝会结果',
      `第${assembly.year}年 · ${assembly.resolved ? `${assembly.result ?? '已结算'}（${assembly.score} 分）` : '尚未表态'}`,
      () => this.openCourtNode('朝堂'),
    );
    if (!assembly.resolved) {
      report.addSection('◆ 未结算');
      report.addLine('本年朝会尚未表态，先回到大朝会选一条议题，或应京察。', 13, C.amber);
      report.finish();
      return;
    }
    if (assembly.kind === '京察') {
      report.addSection('◆ 京察');
      report.addLine(court.lastReport, 14, C.ink, 16, '700');
      report.addLine('京察每六年一次，四等会降一阶并封锁本年升迁。', 13, C.muted);
    } else {
      const lines = assemblyResultLines(this.state);
      report.addSection('◆ 表态与结果');
      if (lines.length) {
        report.addLine(lines[0], 14, C.ink, 16, '700');
        lines.slice(1).forEach((line) => {
          const tone = line.startsWith('结果') ? (assembly.result === '通过' || assembly.result === '大胜' ? C.jade : C.clay) : C.ink;
          report.addLine(line, 13, tone);
        });
      } else {
        report.addLine(court.lastReport, 13, C.muted);
      }
    }
    report.addSection('◆ 四轨政绩');
    ACHIEVEMENT_IDS.forEach((id) => report.addMeter(id, court.achievements[id], 100, C.jade));
    report.addSection('◆ 朝局余波');
    report.addLine(`圣眷 ${court.imperialTrust} · 疑心 ${court.imperialSuspicion} · 朝望 ${court.courtCapital} · 风险 ${court.courtRisk}`, 13, C.ink);
    const pending = court.pendingConsequences.filter((item) => item.dueYear > this.state.year);
    if (pending.length) {
      pending.slice(0, 3).forEach((item) => report.addLine(`第${item.dueYear}年 · ${item.text}`, 13, C.muted));
    } else {
      report.addLine('暂无待到期后果。', 13, C.muted);
    }
    report.finish();
  }

  private openCourtMerit(from: CourtNodeId = '吏部值房'): void {
    const court = this.state.court;
    if (!court) {
      this.openCourtMap();
      return;
    }
    // 四轨徽章只在考成簿加载，首屏与皇城地图不背着这组图。
    if (this.primeCourtIconGroup('achievement', () => this.openCourtMerit(from))) return;
    const lead = courtLead(this.state);
    const status = lead ? courtPromotionStatus(this.state, lead.id) : null;
    const report = this.beginStyledReport(
      '考成簿',
      `第${this.state.year}年 · 四轨政绩每 20 点折 1 考成 · 只解锁功能，不额外发放行动力`,
      () => this.openCourtNode(from),
    );
    // §3.3 顶部：当前官职 · 下一阶。
    if (lead && status) {
      report.addSection('官职');
      report.addLine(
        `${lead.officialRank} · ${lead.courtPost ?? '未任实职'}${status.nextRank ? `  →  下一阶 ${status.nextRank}` : '（已至顶阶）'}`,
        15,
        C.ink,
        16,
        '700',
      );
    }
    // §3.3 升迁条件 3 条清单：逐条打勾，未满足标红。
    if (lead && status && status.nextRank) {
      report.addSection('升迁条件');
      const conds: Array<[string, boolean]> = [
        ['在世入仕且已任部门', Boolean(lead.alive && !lead.departed && !lead.retired && !lead.inPalace && lead.courtDepartment)],
        [`朝局评分 ${status.score}/${status.requiredScore}`, status.score >= status.requiredScore],
        [`功绩 ${status.merit}/${status.requiredMerit}`, status.merit >= status.requiredMerit],
      ];
      conds.forEach(([label, ok]) => report.addLine(`${ok ? '✓' : '✗'} ${label}`, 13, ok ? C.jade : C.clay));
      if (status.blockedByJingcha) {
        report.addLine('✗ 京察四等，本年不得升迁', 13, C.clay);
      }
      // §3.3 疑心 ≥ 70 红条：升迁前需 1 份铁证自证。
      const unusedEvidence = court.evidence.filter((item) => !item.used).length;
      if (court.imperialSuspicion >= 70) {
        report.addLine(
          `疑心 ${court.imperialSuspicion} ≥ 70：升迁前需 1 份铁证自证${unusedEvidence > 0 ? ` · 现有未用铁证 ${unusedEvidence} 份` : ' · 尚无未用铁证'}`,
          13,
          C.clay,
        );
      }
    }
    report.addSection('四轨政绩');
    ACHIEVEMENT_IDS.forEach((id, index) => report.addMeter(
      id,
      court.achievements[id],
      100,
      C.jade,
      { group: 'achievement', index },
    ));
    report.addLine(`考成 ${meritCount(this.state)} · 当前阶段 ${court.careerStage}`, 15, C.amber, 16, '700');
    report.addLine(`本年已办差事 ${dutyCountThisYear(this.state)}/2 · 行动 ${court.courtActionPoints}/${court.courtActionCap}`);
    report.addSection('阶段阶梯');
    const currentStage = stageIndex(court.careerStage);
    CAREER_STAGE_ORDER.forEach((stage, index) => {
      report.addLine(
        `${stage}${index <= currentStage ? ' · 已达' : ''}`,
        13,
        index <= currentStage ? C.jade : C.muted,
        20,
      );
    });
    report.addSection('满值被动');
    const passives = achievementPassiveSummary(this.state);
    if (passives.length) {
      passives.forEach((line) => report.addLine(line, 13, C.amber));
    } else {
      report.addLine('四轨尚无满值项。钱粮满 100 加产业年入，刑名满 100 降抄家风险，河工满 100 加地方派，教化满 100 加科举成功率。');
    }
    report.addLine(`政绩总和 ${achievementTotal(this.state)} · 每年自动折损 2 点，需要持续办差维持。`, 13, C.muted);
    report.finish();
    // §3.3 升迁在独立页：考成簿给出入口，带当前银钱与足否状态。
    if (lead && status) {
      const canPay = this.state.silver >= status.silverCost;
      this.modal?.add(this.button(
        342,
        FamilyScene.DESIGN_H - 44,
        `升迁${canPay ? ` ${status.silverCost}银` : ` 缺${status.silverCost - this.state.silver}银`}`,
        () => this.openCourtPromotion(),
        canPay ? C.jade : C.line,
        130,
        40,
      ));
    }
  }

  private openCourtDaily(): void {
    prepareCourtYear(this.state);
    const court = this.state.court;
    if (!court) {
      this.openCourtMap();
      return;
    }
    const report = court.dailyReport;
    this.persistState();
    this.openModalWithBack(
      '邸报风闻',
      `第${this.state.year}年 · 查证一条 20 银，每年最多 2 条 · 已查 ${report?.checkedCount ?? 0}/2`,
      () => this.openCourtMap(),
    );
    if (!report) {
      this.modal?.add(this.text(40, this.modalContentTop + 24, '本年邸报尚未送达，推进一年后再来。', 14, C.muted));
      this.modal?.add(this.button(215, FamilyScene.DESIGN_H - 58, '返回皇城', () => this.openCourtMap(), C.panelRaised, 150, 38));
      return;
    }
    const readOnly = this.courtReadOnly();
    let y = this.modalContentTop + 8;
    report.items.forEach((item) => {
      this.modal?.add(this.add.rectangle(215, y + 46, 372, 90, C.panel, 0.95)
        .setStrokeStyle(1, item.checked ? C.jade : C.line, 0.6));
      const title = this.text(42, y + 8, item.text, 13, C.ink, '700');
      title.setWordWrapWidth(330, true);
      this.modal?.add(title);
      const truthLabel = item.checked
        ? item.truth === 'true' ? '已查实' : item.truth === 'half' ? '只查得半截' : '查得像伪讯'
        : '未核风闻';
      this.modal?.add(this.text(
        42,
        y + 60,
        `${item.tag} · 牵扯${item.faction} · ${truthLabel}`,
        13,
        item.checked ? item.truth === 'false' ? C.clay : C.jade : C.muted,
      ));
      const canCheck = !readOnly && !item.checked && report.checkedCount < 2 && this.state.silver >= 20;
      // 查实为伪报后，把「已查」换成「反查」，给玩家一条追写报之人的出口。
      const canReverse = !readOnly && item.checked && item.truth === 'false';
      this.modal?.add(this.button(
        330,
        y + 46,
        canReverse ? '反查' : item.checked ? '已查' : readOnly ? '只读' : '查证',
        () => (canReverse ? this.openCourtDailyReverse(item.id) : this.resolveDailyFromUi(item.id)),
        canReverse ? C.clay : canCheck ? C.jade : C.line,
        84,
        32,
      ));
      y += 98;
    });
    this.modal?.add(this.text(
      40,
      y + 2,
      '查证结果会作为已核验线索录入案卷；伪讯同样会入卷，贸然拿去弹劾会反噬。',
      13,
      C.muted,
    ).setWordWrapWidth(350, true));
    this.modal?.add(this.button(150, FamilyScene.DESIGN_H - 58, '证据链', () => this.openCourtEvidence(), C.amber, 130, 38));
    this.modal?.add(this.button(296, FamilyScene.DESIGN_H - 58, '返回皇城', () => this.openCourtMap(), C.panelRaised, 130, 38));
  }

  /** 邸报反查：每年 1 次、耗 1 行动；归案得稳定线索，压消息换被写派的 −5。 */
  private openCourtDailyReverse(itemId: string): void {
    const report = this.state.court?.dailyReport;
    const item = report?.items.find((entry) => entry.id === itemId);
    if (!item) {
      this.openCourtDaily();
      return;
    }
    this.openModalWithBack(
      '反查写报之人',
      `牵扯${item.faction} · 每年只能反查一次 · 耗 1 点皇城行动`,
      () => this.openCourtDaily(),
    );
    this.modal?.add(this.add.rectangle(215, this.modalContentTop + 34, 372, 60, C.panel, 0.95)
      .setStrokeStyle(1, C.clay, 0.6));
    const text = this.text(42, this.modalContentTop + 12, item.text, 13, C.ink);
    text.setWordWrapWidth(340, true);
    this.modal?.add(text);
    const options: Array<[DailyReverseMode, string, string, number]> = [
      ['case', '顺藤归案', '线索 +1（可靠度 80，不随年月衰减）', C.jade],
      ['suppress', '按住风声', `${item.faction}关系 −5 · 不留线索`, C.amber],
    ];
    options.forEach(([mode, label, detail, color], index) => {
      const y = this.modalContentTop + 76 + index * 76;
      this.modal?.add(this.add.rectangle(215, y + 30, 372, 64, C.panel, 0.94)
        .setStrokeStyle(1, color, 0.55));
      this.modal?.add(this.text(42, y + 8, label, 14, color, '700'));
      const hint = this.text(42, y + 30, detail, 12, C.muted);
      hint.setWordWrapWidth(240, true);
      this.modal?.add(hint);
      this.modal?.add(this.button(336, y + 30, '行事', () => this.resolveDailyReverseFromUi(itemId, mode), color, 80, 32));
    });
    const readOnly = this.courtReadOnly();
    this.modal?.add(this.text(
      40,
      this.modalContentTop + 232,
      readOnly ? '仕途已经落幕，邸报只可查阅。' : '反查会把你也拖进这条线：走漏风声时，写报之人背后的派系会记恨。',
      12,
      C.muted,
    ).setWordWrapWidth(350, true));
    this.modal?.add(this.button(215, FamilyScene.DESIGN_H - 58, '返回邸报', () => this.openCourtDaily(), C.panelRaised, 160, 38));
  }

  private resolveDailyReverseFromUi(itemId: string, mode: DailyReverseMode): void {
    this.runCourtMutation(
      () => reverseDailySource(this.state, itemId, mode),
      () => this.openCourtDaily(),
    );
  }

  /**
   * 时局要闻：第 19 卷全部新增剧情点（礼仪 / 互揭 / 反噬 / 廷辩 / 秘会 / 背叛 /
   * 称帝 / 主线 / 即位）的统一处置面板，数据全部来自 court.plan.pending。
   */
  private openCourtPlanNews(page = 0): void {
    prepareCourtYear(this.state);
    const court = this.state.court;
    if (!court) {
      this.openCourtMap();
      return;
    }
    const events = planEvents(this.state);
    const summary = planSummary(this.state);
    const readOnly = this.courtReadOnly();
    this.persistState();
    const perPage = 2;
    const pageCount = Math.max(1, Math.ceil(events.length / perPage));
    const safePage = Math.min(Math.max(0, page), pageCount - 1);
    this.openModalWithBack(
      '时局要闻',
      events.length
        ? `待处置 ${events.length} 条 · 每年最多 3 条新要闻 · 行动 ${court.courtActionPoints}/${court.courtActionCap} + 储备 ${globalActionPowerOf(this.state)}`
        : '暂无待处置要闻 · 推进一年后再有动静',
      () => this.openCourtNode('朝堂'),
    );
    let y = this.modalContentTop + 2;
    // 摘要行只放两条，把版面留给事件卡；完整进度在皇城各面板里另有入口。
    summary.slice(0, 2).forEach((line) => {
      this.modal?.add(this.text(40, y, line, 11, C.muted).setWordWrapWidth(352, true));
      y += 16;
    });
    y += 6;
    if (!events.length) {
      const empty = this.text(
        40,
        y + 8,
        '朝局暂归平静：本年该发的要闻已经处置完，明年才会有新的动静。',
        13,
        C.muted,
      );
      empty.setWordWrapWidth(350, true);
      this.modal?.add(empty);
      this.modal?.add(this.button(215, FamilyScene.DESIGN_H - 58, '返回朝堂', () => this.openCourtNode('朝堂'), C.panelRaised, 160, 38));
      return;
    }
    events.slice(safePage * perPage, safePage * perPage + perPage).forEach((event) => {
      const cardTop = y;
      // 先量一次正文高度再画背景，卡片才能精确包住正文（字体有最小字号，不能按字数估）。
      const ruler = this.text(42, cardTop + 26, event.body, 12, C.ink);
      ruler.setWordWrapWidth(334, true);
      ruler.setLineSpacing(2);
      const bodyH = Math.ceil(ruler.height);
      ruler.destroy();
      const rowTop = cardTop + 26 + bodyH + 8;
      const cardH = rowTop - cardTop + event.choices.length * 58 + 6;
      this.modal?.add(this.add.rectangle(215, cardTop + cardH / 2, 372, cardH, C.panel, 0.95)
        .setStrokeStyle(1, C.amber, 0.55));
      this.modal?.add(this.text(42, cardTop + 6, `【${event.kind}】`, 12, C.amber, '700'));
      const title = this.text(112, cardTop + 4, event.title, 14, C.ink, '700');
      title.setWordWrapWidth(280, true);
      this.modal?.add(title);
      const body = this.text(42, cardTop + 26, event.body, 12, C.ink);
      body.setWordWrapWidth(334, true);
      body.setLineSpacing(2);
      this.modal?.add(body);
      event.choices.forEach((choice, index) => {
        const rowY = rowTop + index * 58;
        // 只读态仍展示选项与代价，按钮统一灰化，避免玩家以为面板坏了。
        this.modal?.add(this.button(
          116,
          rowY + 18,
          readOnly ? `${choice.label}·只读` : choice.label,
          () => {
            if (this.refuseCourtReadOnly()) return;
            this.resolvePlanEventFromUi(event.id, choice.id);
          },
          readOnly ? C.line : C.jade,
          136,
          32,
        ));
        const detail = this.text(196, rowY + 6, choice.detail, 12, C.muted);
        detail.setWordWrapWidth(200, true);
        detail.setLineSpacing(1);
        this.modal?.add(detail);
      });
      y = cardTop + cardH + 10;
    });
    if (pageCount > 1) {
      this.modal?.add(this.button(
        116,
        FamilyScene.DESIGN_H - 104,
        '上一页',
        () => this.openCourtPlanNews(safePage - 1),
        safePage > 0 ? C.panelRaised : C.line,
        130,
        32,
      ));
      this.modal?.add(this.text(215, FamilyScene.DESIGN_H - 112, `${safePage + 1}/${pageCount}`, 12, C.muted).setOrigin(0.5, 0));
      this.modal?.add(this.button(
        314,
        FamilyScene.DESIGN_H - 104,
        '下一页',
        () => this.openCourtPlanNews(safePage + 1),
        safePage < pageCount - 1 ? C.panelRaised : C.line,
        130,
        32,
      ));
    }
    this.modal?.add(this.button(215, FamilyScene.DESIGN_H - 58, '返回朝堂', () => this.openCourtNode('朝堂'), C.panelRaised, 160, 38));
  }

  /** 时局要闻选项结算：成功后重开面板，里程碑 CG 顺便解锁。 */
  private resolvePlanEventFromUi(eventId: string, choiceId: string, boost = false): void {
    this.runCourtMutation(
      () => {
        const result = resolvePlanEvent(this.state, eventId, choiceId, boost);
        if (result.ok && result.cg) this.unlockCg(result.cg);
        return result;
      },
      () => this.openCourtPlanNews(),
    );
  }

  private openCourtEdict(edictId?: string, autoPrompt = false): void {
    prepareCourtYear(this.state);
    const court = this.state.court;
    if (!court) {
      this.openCourtMap();
      return;
    }
    if (this.primeCourtIconGroup('document', () => this.openCourtEdict(edictId, autoPrompt))) return;
    const pending: CourtEdict | undefined = edictId
      ? court.edicts.find((item) => item.id === edictId && !item.resolved)
      : pendingEdict(this.state);
    // 只要玩家已经看到待复旨意，就记一次提示；期限与结算仍由旨意自身维护。
    if (pending) markEdictPrompted(this.state, pending.id);
    this.persistState();
    const back = autoPrompt ? () => this.openCourtMap() : () => this.openCourtNode('朝堂');
    this.openModalWithBack(
      autoPrompt && pending ? `${pending.kind}到府` : '旨意存档',
      pending
        ? `${pending.kind} · ${pending.title} · 期限第 ${pending.dueYear} 年`
        : '暂无可复旨意 · 圣眷或疑心升高后，宫里会递话到府门',
      back,
    );
    let y = this.modalContentTop + 8;
    if (autoPrompt && pending) {
      const hint = this.text(
        40,
        this.modalContentTop + 2,
        '旨意不可不接：拖延或封还都会记入圣眷与疑心；处置后可回皇城继续本年经营。',
        13,
        C.muted,
      );
      hint.setWordWrapWidth(350, true);
      this.modal?.add(hint);
      y += Math.max(22, hint.height) + 4;
    }
    if (pending) {
      this.modal?.add(this.add.rectangle(215, y + 42, 372, 84, C.panelRaised, 0.96)
        .setStrokeStyle(1, C.clay, 0.72));
      // 中旨用黄绫朱印、廷寄用驿筒封条、密诏沿用密折封套；徽章贴卡片右上角。
      const edictIconIndex = pending.kind === '中旨' ? 1 : pending.kind === '廷寄' ? 2 : 0;
      this.addCourtIcon('document', edictIconIndex, 376, y + 22, 26);
      const edictTitle = this.text(42, y + 8, `${pending.kind} · ${pending.title}`, 15, C.amber, '700');
      edictTitle.setWordWrapWidth(300, true);
      this.modal?.add(edictTitle);
      const body = this.text(42, y + 30, pending.body, 13, C.ink);
      body.setWordWrapWidth(310, true);
      this.modal?.add(body);
      y += 94;
      // §3.4 两难型旨意（督军粮草 / 主持秋祭 / 会审钦案 / 密诏留证）走各自专属选项，
      // 普通旨意仍是「奉诏 / 缓办 / 封还」三选，统一由 edictChoices 给出。
      const choices = edictChoices(pending);
      const readOnly = this.courtReadOnly();
      const sealLeft = iaaStatus(this.state).edictLeft;
      choices.forEach((choice, index) => {
        const rowY = y + index * 54;
        const sealOffer = !readOnly
          && pending.variant === 'qinshen'
          && choice.id === 'lenient'
          && sealLeft > 0;
        this.modal?.add(this.button(
          168,
          rowY + 20,
          readOnly ? `${choice.label}·只读` : sealOffer ? `${choice.label}＋` : choice.label,
          () => {
            if (sealOffer) {
              this.openEdictSealOffer(pending.id, autoPrompt);
              return;
            }
            this.resolveEdictFromUi(pending.id, choice.id, autoPrompt);
          },
          readOnly ? C.line : C.amber,
          108,
          36,
        ));
        this.modal?.add(this.text(232, rowY + 12, choice.detail, 13, C.muted).setWordWrapWidth(150, true));
      });
      y += choices.length * 54 + 8;
    }
    const history = court.edicts.filter((edict) => edict.resolved);
    this.modal?.add(this.text(40, y, `旧旨 ${history.length} 道`, 13, C.amber, '700'));
    y += 24;
    history.slice(-3).forEach((edict) => {
      const outcome = edict.outcome === 'done' ? '已奉行' : edict.outcome === 'overdue' ? '逾期' : '封还';
      this.modal?.add(this.text(42, y, `${edict.kind}「${edict.title}」· ${outcome}`, 13, C.ink));
      y += 22;
    });
    this.modal?.add(this.button(
      215,
      FamilyScene.DESIGN_H - 58,
      autoPrompt ? '稍后处置' : '返回朝堂',
      autoPrompt ? () => this.openCourtMap() : () => this.openCourtNode('朝堂'),
      C.panelRaised,
      150,
      38,
    ));
  }

  private openCourtMemorial(): void {
    prepareCourtYear(this.state);
    const court = this.state.court;
    if (!court) {
      this.openCourtMap();
      return;
    }
    if (this.primeCourtIconGroup('document', () => this.openCourtMemorial())) return;
    const cooldown = memorialCooldown(this.state);
    const readOnly = this.courtReadOnly();
    this.persistState();
    this.openModalWithBack(
      '密折房',
      readOnly
        ? '仕途已落幕 · 密折记录仅供查阅'
        : `郎中解锁 · 20 银 + 1 行动 · ${cooldown > 0 ? `${cooldown} 年后可再递` : '本年可递一次'}`,
      () => this.openCourtNode('朝堂'),
    );
    // 密折徽章放在概览行左侧，正文右移，避免压住「呈递」按钮所在的操作区。
    this.addCourtIcon('document', 0, 48, this.modalContentTop + 18, 26);
    const memorialSummary = this.text(
      68,
      this.modalContentTop + 6,
      `当前 ${court.careerStage} · 圣眷 ${court.imperialTrust}/100 · 疑心 ${court.imperialSuspicion}/100`,
      13,
      C.ink,
      '700',
    );
    memorialSummary.setWordWrapWidth(300, true);
    this.modal?.add(memorialSummary);
    const entries: Array<[string, string, () => void, number]> = [
      ['表忠', '圣眷 +6 · 疑心 -4', () => this.resolveMemorialFromUi('表忠'), C.jade],
      ['自辩', '风险 -10 · 圣眷 -3', () => this.resolveMemorialFromUi('自辩'), C.amber],
      ['密参', '势力 -8 · 失败疑心 +12', () => this.openCourtMemorialTarget(), C.clay],
    ];
    entries.forEach(([label, detail, onClick, color], index) => {
      const y = this.modalContentTop + 44 + index * 76;
      this.modal?.add(this.add.rectangle(215, y + 30, 372, 64, C.panel, 0.94)
        .setStrokeStyle(1, color, 0.55));
      this.modal?.add(this.text(42, y + 10, label, 15, color, '700'));
      this.modal?.add(this.text(130, y + 20, detail, 13, C.muted).setWordWrapWidth(150, true));
      this.modal?.add(this.button(336, y + 30, readOnly ? '只读' : '呈递', onClick, readOnly ? C.line : color, 80, 32));
    });
    // 三种折子的使用时机写清楚，否则玩家只会反复点「表忠」。
    const hintTop = this.modalContentTop + 44 + entries.length * 76 + 6;
    this.modal?.add(this.add.rectangle(215, hintTop + 66, 372, 132, C.panel, 0.72)
      .setStrokeStyle(1, C.line, 0.6));
    const hint = this.text(
      40,
      hintTop + 12,
      [
        '◆ 什么时候递哪种',
        '表忠：疑心低于 40、想稳圣眷时用，最稳但收益固定。',
        '自辩：朝局风险逼近 60 才值得，用圣眷换一次风险回落。',
        '密参：削具体派系势力，失手疑心 +12。',
        readOnly
          ? '仕途已经落幕：三种折子只能查阅，不能再呈递。'
          : `冷却：两次密折相隔两年；下次可递第 ${
            court.lastMemorialYear > 0 ? court.lastMemorialYear + 2 : this.state.year
          } 年。`,
      ].join('\n'),
      12,
      C.muted,
    );
    hint.setWordWrapWidth(340, true);
    hint.setLineSpacing(4);
    this.modal?.add(hint);
    this.modal?.add(this.button(215, FamilyScene.DESIGN_H - 58, '返回朝堂', () => this.openCourtNode('朝堂'), C.panelRaised, 150, 38));
  }

  private openCourtMemorialTarget(): void {
    this.openModalWithBack('密参对象', '密参失手会大幅增加疑心，建议先看清派系势力。', () => this.openCourtMemorial());
    const court = this.state.court;
    if (!court) return;
    const readOnly = this.courtReadOnly();
    COURT_FACTION_IDS.forEach((faction, index) => {
      const node = court.factionNodes[faction];
      const col = index % 2;
      const row = Math.floor(index / 2);
      this.modal?.add(this.button(
        col === 0 ? 116 : 314,
        this.modalContentTop + 20 + row * 56,
        `${faction} ${node ? `${node.strength}/关系${courtFactionAttitudeOf(this.state, faction)}` : ''}${readOnly ? ' · 只读' : ''}`,
        () => this.resolveMemorialFromUi('密参', faction),
        readOnly ? C.line : C.clay,
        182,
        42,
      ));
    });
    this.modal?.add(this.button(215, FamilyScene.DESIGN_H - 58, '返回密折房', () => this.openCourtMemorial(), C.panelRaised, 160, 38));
  }

  private openCourtProteges(): void {
    this.notePage('openCourtProteges()', () => this.openCourtProteges());
    prepareCourtYear(this.state);
    const court = this.state.court;
    if (!court) {
      this.openCourtMap();
      return;
    }
    if (this.primeCourtIconGroup('achievement', () => this.openCourtProteges())) return;
    this.persistState();
    this.openModalWithBack(
      '门生录',
      `门生 ${court.proteges.length}/5 · 每次收徒 40 银 + 1 行动 · 侍郎后开馆`,
      () => this.openCourtNode('文渊阁'),
    );
    let y = this.modalContentTop + 6;
    const readOnly = this.courtReadOnly();
    if (!court.proteges.length) {
      this.modal?.add(this.text(40, y, '尚未收门生。门生会在年末自行升转，也会卷入污点。', 13, C.muted).setWordWrapWidth(350, true));
      y += 40;
    }
    // 外放状态：plan.protegeOutpost[id] 记外放年份，满 3 年由年度结算召回述职。
    const outposts = court.plan?.protegeOutpost ?? {};
    court.proteges.forEach((protege) => {
      const outpostYear = outposts[protege.id] ?? 0;
      const onOutpost = outpostYear > 0 && this.state.year - outpostYear < 3;
      this.modal?.add(this.add.rectangle(215, y + 42, 372, 84, C.panel, 0.94)
        .setStrokeStyle(1, protege.scandal ? C.clay : C.jade, 0.55));
      // 状态标记放到姓名行，第二行只留数值，第三行才是四个按钮。
      this.modal?.add(this.text(
        42,
        y + 6,
        `${protege.name} · ${protege.rank}${protege.scandal ? ' · 有污点' : ''}${protege.dutyYear === this.state.year ? ' · 本年已派差' : ''}`,
        13,
        C.ink,
        '700',
      ).setWordWrapWidth(340, true));
      this.modal?.add(this.text(
        42,
        y + 26,
        `才具 ${protege.ability} · 忠诚 ${protege.loyalty}${onOutpost ? ` · 外任第 ${this.state.year - outpostYear} 年` : ''}`,
        13,
        C.muted,
      ));
      this.modal?.add(this.button(108, y + 64, '派差', () => this.openCourtProtegeDispatch(protege.id), readOnly ? C.line : C.jade, 74, 28));
      this.modal?.add(this.button(188, y + 64, '保全', () => this.resolveProtegeFromUi('保全', protege.id), readOnly ? C.line : C.amber, 74, 28));
      this.modal?.add(this.button(
        268,
        y + 64,
        onOutpost ? '外放中' : '外放',
        () => this.resolveOutpostFromUi(protege.id),
        readOnly || onOutpost ? C.line : C.clay,
        74,
        28,
      ));
      this.modal?.add(this.button(348, y + 64, '切割', () => this.resolveProtegeFromUi('切割', protege.id), C.line, 74, 28));
      y += 90;
    });
    // §3.6 固定渲染 5 个卡位：空位用灰卡占位，并说明为什么空。
    for (let i = court.proteges.length; i < 5; i += 1) {
      this.modal?.add(this.add.rectangle(215, y + 42, 372, 84, C.panel, 0.72)
        .setStrokeStyle(1, C.line, 0.5));
      this.modal?.add(this.text(42, y + 34, `空 · 待收门生（${i + 1}/5）`, 13, C.muted));
      y += 90;
    }
    // 教化徽章放在收徒说明左侧，说明文字右移，避免与底部「收门生」按钮抢位置。
    this.addCourtIcon('achievement', 3, 48, y + 14, 22);
    const protegeHint = this.text(
      68,
      y + 4,
      `收门生：${stageIndex(court.careerStage) >= stageIndex('侍郎') ? '条件已足' : '需升至侍郎'} · 银 ${this.state.silver}`,
      13,
      C.muted,
    );
    protegeHint.setWordWrapWidth(300, true);
    this.modal?.add(protegeHint);
    this.modal?.add(this.button(
      150,
      FamilyScene.DESIGN_H - 58,
      readOnly ? '只读' : '收门生',
      () => this.runCourtMutation(() => collectProtege(this.state), () => this.openCourtProteges()),
      readOnly ? C.line : C.jade,
      130,
      38,
    ));
    this.modal?.add(this.button(296, FamilyScene.DESIGN_H - 58, '返回文渊阁', () => this.openCourtNode('文渊阁'), C.panelRaised, 130, 38));
  }

  /** 门生派差三选：查案（刑名）/ 主考（教化）/ 督工（河工），对应政绩 +6。 */
  private openCourtProtegeDispatch(protegeId: string): void {
    const protege = this.state.court?.proteges.find((item) => item.id === protegeId);
    if (!protege) {
      this.openCourtProteges();
      return;
    }
    if (this.refuseCourtReadOnly()) return;
    this.openModalWithBack(
      '派差',
      `${protege.name} · 每人每年 1 次 · 政绩 +6 · 忠诚 -5`,
      () => this.openCourtProteges(),
    );
    const options: Array<[string, string, AchievementId]> = [
      ['查案', '刑名 +6', '刑名'],
      ['主考', '教化 +6', '教化'],
      ['督工', '河工 +6', '河工'],
    ];
    options.forEach(([label, detail, track], index) => {
      const y = this.modalContentTop + 24 + index * 72;
      this.modal?.add(this.add.rectangle(215, y + 26, 372, 58, C.panel, 0.94)
        .setStrokeStyle(1, C.jade, 0.55));
      this.modal?.add(this.text(42, y + 10, label, 14, C.jade, '700'));
      this.modal?.add(this.text(42, y + 32, detail, 13, C.muted));
      this.modal?.add(this.button(
        330,
        y + 26,
        '派遣',
        () => this.resolveProtegeFromUi('派差', protegeId, track),
        C.jade,
        78,
        32,
      ));
    });
    this.modal?.add(this.button(215, FamilyScene.DESIGN_H - 58, '返回门生录', () => this.openCourtProteges(), C.panelRaised, 150, 38));
  }

  private openCourtCareer(): void {
    prepareCourtYear(this.state);
    const court = this.state.court;
    if (!court) {
      this.openCourtMap();
      return;
    }
    const info = storylineInfo(this.state);
    this.persistState();
    this.openModalWithBack(
      '仕途志',
      info
        ? `${info.title} · 第 ${court.storylineStage}/5 幕 · 停滞 ${court.storylineStallYears} 年`
        : '未择主线 · 选定后朝会、旨意与结局都会围绕它推进',
      () => this.openCourtMap(),
    );
    if (info) {
      this.modal?.add(this.text(40, this.modalContentTop + 4, info.summary, 13, C.muted).setWordWrapWidth(350, true));
      let y = this.modalContentTop + 34;
      info.stages.forEach((stage, index) => {
        const reached = index < court.storylineStage;
        this.modal?.add(this.add.rectangle(215, y + 18, 372, 30, reached ? C.panelRaised : C.panel, 0.9)
          .setStrokeStyle(1, reached ? C.amber : C.line, 0.55));
        this.modal?.add(this.text(42, y + 6, `${index + 1} · ${stage}${reached ? ' · 已过' : index === court.storylineStage ? ' · 当前' : ''}`, 13, reached ? C.amber : C.muted));
        y += 34;
      });
      // §3.7 当前幕目标 2–3 行 + 进度条。
      const curIndex = Math.min(court.storylineStage, 4);
      this.modal?.add(this.text(40, y + 2, `当前幕目标 · 第 ${curIndex + 1} 幕「${info.stages[curIndex]}」`, 14, C.amber, '700'));
      y += 26;
      const goalLines = [
        `在朝会中结算「${info.title}」同轨议题并推进成功（大胜或通过）；`,
        '推进未成或失败只会停滞，不会倒退；',
        '停滞满三年可改走其他主线。',
      ];
      goalLines.forEach((line) => {
        const goal = this.text(42, y, `· ${line}`, 12, C.muted);
        goal.setWordWrapWidth(336, true);
        this.modal?.add(goal);
        y += Math.max(18, goal.height) + 3;
      });
      const barY = y + 4;
      this.modal?.add(this.text(40, barY + 12, `主线进度 ${court.storylineStage}/5`, 12, C.ink, '700'));
      this.modal?.add(this.add.rectangle(150, barY, 252, 8, C.line, 0.72).setOrigin(0, 0));
      this.modal?.add(this.add.rectangle(150, barY, 252 * (Math.min(court.storylineStage, 5) / 5), 8, C.amber, 0.95).setOrigin(0, 0));
      y += 26;
      this.modal?.add(this.text(
        40,
        y + 2,
        court.storylineStallYears >= 3
          ? '已连续停滞三年，可以改线。'
          : `再停滞 ${3 - court.storylineStallYears} 年可改线；主线靠朝会与旨意推进。`,
        13,
        C.muted,
      ));
      // 停滞三年才开放改线，改线同样消耗 1 点皇城行动力。
      if (court.storylineStallYears >= 3) {
        const others = STORYLINES.filter((line) => line.id !== court.storyline);
        const readOnly = this.courtReadOnly();
        others.forEach((line, index) => {
          this.modal?.add(this.button(
            others.length === 1 ? 215 : 116 + index * 198,
            FamilyScene.DESIGN_H - 118,
            readOnly ? '只读' : `改走${line.title}`,
            () => this.resolveStorylineFromUi(line.id as CourtStorylineChoice),
            readOnly ? C.line : C.amber,
            182,
            40,
          ));
        });
      }
      this.modal?.add(this.button(215, FamilyScene.DESIGN_H - 58, '返回皇城', () => this.openCourtMap(), C.panelRaised, 150, 38));
      return;
    }
    this.modal?.add(this.text(40, this.modalContentTop + 6, '选择一条主线，消耗 1 点皇城行动力：', 13, C.ink, '700'));
    const readOnly = this.courtReadOnly();
    // 主线名与五幕流程分两行：单行拼接会顶到右侧「选定」按钮下面。
    const cards = STORYLINES.map((line) => {
      const stageProbe = this.text(42, 0, line.stages.join(' → '), 12, C.muted);
      // 流程行单独占满整行，按钮回到标题行右侧，避免长流程被按钮压住。
      stageProbe.setWordWrapWidth(340, true);
      const stageH = Math.ceil(stageProbe.height);
      stageProbe.destroy();
      const sumProbe = this.text(42, 0, line.summary, 12, C.muted);
      sumProbe.setWordWrapWidth(340, true);
      const sumH = Math.ceil(sumProbe.height);
      sumProbe.destroy();
      return { line, stageH, sumH, cardH: 36 + stageH + 4 + sumH + 12 };
    });
    const cardGap = 10;
    const listTop = this.modalContentTop + 44;
    const listBottom = FamilyScene.DESIGN_H - 108;
    const totalH = cards.reduce((sum, card) => sum + card.cardH, 0) + cardGap * (cards.length - 1);
    // 三张卡紧跟说明行自上而下排：居中会把说明与卡片拉出一大段空白，读起来像断页。
    let cardTop = listTop + (totalH <= listBottom - listTop ? 4 : 0);
    cards.forEach(({ line, stageH, cardH }) => {
      this.modal?.add(this.add.rectangle(215, cardTop + cardH / 2, 372, cardH, C.panel, 0.94)
        .setStrokeStyle(1, C.amber, 0.5));
      this.modal?.add(this.text(42, cardTop + 6, line.title, 15, C.amber, '700'));
      const stages = this.text(42, cardTop + 38, line.stages.join(' → '), 12, C.muted);
      stages.setWordWrapWidth(340, true);
      this.modal?.add(stages);
      const summary = this.text(42, cardTop + 42 + stageH, line.summary, 12, C.muted);
      summary.setWordWrapWidth(340, true);
      this.modal?.add(summary);
      this.modal?.add(this.button(
        330,
        cardTop + 20,
        readOnly ? '只读' : '选定',
        () => this.resolveStorylineFromUi(line.id as CourtStorylineChoice),
        readOnly ? C.line : C.jade,
        88,
        28,
      ));
      cardTop += cardH + cardGap;
    });
    this.modal?.add(this.button(215, FamilyScene.DESIGN_H - 58, '返回皇城', () => this.openCourtMap(), C.panelRaised, 150, 38));
  }

  private openCourtEnding(): void {
    const court = this.state.court;
    if (!court) {
      this.openCourtMap();
      return;
    }
    if (!court.ending) {
      const lead = courtLead(this.state);
      const supportCount = COURT_FACTION_IDS.filter((id) => courtFactionAttitudeOf(this.state, id) >= 50).length;
      const impeachSuccess = this.state.eventHistory.filter(
        (line) => line.includes('弹劾') && line.includes('成功'),
      ).length;
      this.openModalWithBack('仕途结局', '尚未落幕 · 以下条件会决定最终史评', () => this.openCourtMap());
      const rows: Array<[string, string]> = [
        ['致仕荣归 CE1', `年满 65 · 圣眷≥55 · 疑心<45 · 风险<40（当前 ${lead?.age ?? '-'}岁 / ${court.imperialTrust} / ${court.imperialSuspicion} / ${court.courtRisk}）`],
        ['权倾朝野 CE2', `首辅 · 圣眷≥75 · 疑心<60 · 3 派关系≥50（当前 ${court.careerStage} / ${court.imperialTrust} / ${court.imperialSuspicion} / ${supportCount}）`],
        ['清流领袖 CE3', `清议≥70 · 成功弹劾≥3 · 盟约≤1（当前 ${courtFactionAttitudeOf(this.state, '清议')} / ${impeachSuccess} / ${Object.keys(court.alliances).length}）`],
        ['贬谪 CE4', '年满 65 或已退仕，但未满足荣归条件'],
        ['身败名裂 CE5', `抄家危机或疑心≥95（当前疑心 ${court.imperialSuspicion}）`],
      ];
      let y = this.modalContentTop + 6;
      rows.forEach(([title, detail]) => {
        this.modal?.add(this.text(42, y, title, 13, C.amber, '700'));
        const body = this.text(42, y + 20, detail, 13, C.muted);
        body.setWordWrapWidth(330, true);
        this.modal?.add(body);
        y += 20 + Math.max(22, body.height) + 10;
      });
      this.modal?.add(this.button(215, FamilyScene.DESIGN_H - 58, '返回皇城', () => this.openCourtMap(), C.panelRaised, 150, 38));
      return;
    }
    if (this.primeCourtIconGroup('document', () => this.openCourtEnding())) return;
    if (this.primeCourtIconGroup('achievement', () => this.openCourtEnding())) return;
    this.unlockCg(court.ending);
    const report = this.beginStyledReport(
      '仕途落幕',
      `第 ${court.endingYear ?? this.state.year} 年 · ${COURT_ENDING_NAMES[court.ending]}`,
      () => this.openCourtMap(),
    );
    // §3.8 顺序固定：结局 CG 顶图 → resource-seal 印章 96×96 → 结局名 24px → 履历 → 得失。
    report.addCg(`cg-${court.ending}`, 296, 400);
    report.addStamp('resource-seal', 96);
    report.addLine(COURT_ENDING_NAMES[court.ending], 24, C.amber, 16, '700');
    report.addSection('结局', { group: 'document', index: 1 });
    courtEndingLines(this.state).forEach((line) => report.addLine(line));
    report.addSection('家族得失');
    const jinshiCount = this.state.members.filter((m) => m.examUsed).length;
    report.addLine(
      `势力 ${this.state.influence} · 银钱 ${this.state.silver} · 科举中试 ${jinshiCount} 人 · 族学书院 ${this.state.industries.school?.level ?? 0} 级`,
      13,
      C.ink,
    );
    report.addSection('四轨');
    ACHIEVEMENT_IDS.forEach((id, index) => report.addMeter(
      id,
      court.achievements[id],
      100,
      C.jade,
      { group: 'achievement', index },
    ));
    report.addLine('仕途已落幕，皇城只可查看，不能再经营关系或办差。', 13, C.muted);
    report.finish();
  }

  private openCourtFactionList(): void {
    this.notePage('openCourtFactionList()', () => this.openCourtFactionList());
    prepareCourtYear(this.state);
    const court = this.state.court;
    if (!court) {
      this.openCourtMap();
      return;
    }
    this.openModalWithBack('派系往来', '站队、交易、结盟与背刺都会改变后续朝会与弹劾的底盘。', () => this.openCourtNode('权贵府邸'));
    COURT_FACTION_IDS.forEach((faction, index) => {
      const node = court.factionNodes[faction];
      const col = index % 2;
      const row = Math.floor(index / 2);
      const alliance = (court.alliances[faction] ?? 0) >= this.state.year;
      this.modal?.add(this.button(
        col === 0 ? 116 : 314,
        this.modalContentTop + 20 + row * 62,
        `${faction} · 势${node?.strength ?? 0}${alliance ? ' · 盟' : ''}`,
        () => this.openCourtFactionDetail(faction),
        alliance ? C.amber : node && courtFactionAttitudeOf(this.state, faction) >= 40 ? C.jade : C.panelRaised,
        182,
        46,
      ));
    });
    this.modal?.add(this.button(215, FamilyScene.DESIGN_H - 58, '返回权贵府邸', () => this.openCourtNode('权贵府邸'), C.panelRaised, 160, 38));
  }

  private openCourtFactionDetail(faction: CourtFactionId): void {
    prepareCourtYear(this.state);
    const court = this.state.court;
    const node = court?.factionNodes[faction];
    if (!court || !node) {
      this.openCourtFactionList();
      return;
    }
    this.persistState();
    const allianceUntil = court.alliances[faction] ?? 0;
    // 派系关系统一走有效态度（河工满值时地方派 +15，只在计算时附加）。
    const attitude = courtFactionAttitudeOf(this.state, faction);
    const attitudeBonus = attitude !== node.attitude ? `（含河工 +${attitude - node.attitude}）` : '';
    this.openModalWithBack(
      `${faction}`,
      `关系 ${attitude}/100${attitudeBonus} · 势力 ${Math.round(node.strength)}/100 · 立足 ${node.foothold}/100 · 人情债 ${node.debt}`,
      () => this.openCourtFactionList(),
    );
    this.modal?.add(this.text(
      40,
      this.modalContentTop + 4,
      `${allianceUntil >= this.state.year ? `盟约至第 ${allianceUntil} 年` : '尚无盟约'} · 本年交易额度 ${court.tradeYearGain[faction] ?? 0}/12 · 立足越高，势力年度回升越快`,
      13,
      allianceUntil >= this.state.year ? C.amber : C.muted,
    ));
    // 派系人物卡：把抽象势力落到具体的人身上，秘会与背叛才有对象感。
    const leader = FACTION_LEADERS[faction];
    const leaderTop = this.modalContentTop + 24;
    this.modal?.add(this.add.rectangle(215, leaderTop + 36, 372, 72, C.panelRaised, 0.94)
      .setStrokeStyle(1, C.amber, 0.6));
    this.modal?.add(this.text(42, leaderTop + 6, `${leader.name} · ${leader.title}`, 14, C.amber, '700'));
    const trait = this.text(42, leaderTop + 26, `${leader.trait} · 常在${leader.venue}见客`, 12, C.muted);
    trait.setWordWrapWidth(340, true);
    this.modal?.add(trait);
    const quote = this.text(42, leaderTop + 44, `「${leader.quote}」`, 12, C.ink);
    quote.setWordWrapWidth(340, true);
    this.modal?.add(quote);
    const actions: Array<['站队' | '交易' | '结盟' | '背刺', string, string, number]> = [
      ['站队', '1 行动 · 关系+15 · 敌对两派-10 · 疑心+3', '公开站在其一边', C.jade],
      ['交易', '50 银 · 关系+4（每年上限 12）', '银子换人情', C.jade],
      ['结盟', '100 银 + 1 行动 · 三年盟约', '需关系≥40、势力≥50', C.amber],
      ['背刺', '1 行动 · 关系-35 · 得一条暗账线索', '需盟约或人情债≥20', C.clay],
    ];
    const readOnly = this.courtReadOnly();
    const actionTop = leaderTop + 92;
    actions.forEach(([action, cost, detail, color], index) => {
      const y = actionTop + index * 82;
      this.modal?.add(this.add.rectangle(215, y + 34, 372, 70, C.panel, 0.94)
        .setStrokeStyle(1, color, 0.55));
      this.modal?.add(this.text(42, y + 8, action, 15, color, '700'));
      this.modal?.add(this.text(42, y + 30, detail, 13, C.muted));
      this.modal?.add(this.text(42, y + 48, cost, 13, C.ink));
      this.modal?.add(this.button(
        334,
        y + 34,
        readOnly ? '只读' : '行事',
        () => this.resolveFactionFromUi(action, faction),
        readOnly ? C.line : color,
        78,
        32,
      ));
    });
    // 秘会：每年每派一次，是人物卡真正落地的地方。
    const meeting = secretMeetingState(this.state, faction);
    const meetTop = actionTop + actions.length * 82 + 4;
    this.modal?.add(this.add.rectangle(215, meetTop + 34, 372, 70, C.panel, 0.94)
      .setStrokeStyle(1, meeting.ok && !readOnly ? C.clay : C.line, 0.55));
    this.modal?.add(this.text(42, meetTop + 8, '秘会（私下见面）', 15, meeting.ok ? C.clay : C.muted, '700'));
    const meetHint = this.text(
      42,
      meetTop + 30,
      meeting.ok
        ? '1 行动 · 叙旧关系+6，或换一条情报（线索+1，另一派−3）'
        : meeting.reason,
      12,
      meeting.ok ? C.muted : C.clay,
    );
    meetHint.setWordWrapWidth(240, true);
    this.modal?.add(meetHint);
    this.modal?.add(this.button(
      334,
      meetTop + 34,
      readOnly ? '只读' : meeting.ok ? '赴约' : '未可',
      () => this.openCourtSecretMeeting(faction),
      meeting.ok && !readOnly ? C.clay : C.line,
      78,
      32,
    ));
    this.modal?.add(this.button(215, FamilyScene.DESIGN_H - 58, '返回派系列表', () => this.openCourtFactionList(), C.panelRaised, 160, 38));
  }

  /** 秘会：叙旧换关系 / 换情报得线索；每年每派一次，换情报每年一次。 */
  private openCourtSecretMeeting(faction: CourtFactionId): void {
    prepareCourtYear(this.state);
    const leader = FACTION_LEADERS[faction];
    const view = secretMeetingState(this.state, faction);
    const readOnly = this.courtReadOnly();
    this.openModalWithBack(
      `秘会 · ${leader.name}`,
      view.ok ? `${leader.venue} · 1 行动 · 每年每派一次` : view.reason,
      () => this.openCourtFactionDetail(faction),
    );
    this.modal?.add(this.add.rectangle(215, this.modalContentTop + 30, 372, 52, C.panelRaised, 0.94)
      .setStrokeStyle(1, C.amber, 0.6));
    const quote = this.text(42, this.modalContentTop + 8, `「${leader.quote}」`, 13, C.ink);
    quote.setWordWrapWidth(340, true);
    this.modal?.add(quote);
    const options: Array<[SecretMeetingMode, string, string, number]> = [
      ['chat', '叙旧', `${faction}关系 +6 · 不惹疑心`, C.jade],
      ['intel', '换情报', `线索 +1 · 另一派关系 −3${view.intelUsed ? ' · 本年已换过' : ''}`, C.amber],
    ];
    options.forEach(([mode, label, detail, color], index) => {
      const y = this.modalContentTop + 76 + index * 78;
      const blocked = readOnly || !view.ok || (mode === 'intel' && view.intelUsed);
      this.modal?.add(this.add.rectangle(215, y + 32, 372, 66, C.panel, 0.94)
        .setStrokeStyle(1, blocked ? C.line : color, 0.55));
      this.modal?.add(this.text(42, y + 8, label, 15, blocked ? C.muted : color, '700'));
      const hint = this.text(42, y + 30, detail, 12, C.muted);
      hint.setWordWrapWidth(240, true);
      this.modal?.add(hint);
      this.modal?.add(this.button(
        336,
        y + 32,
        blocked ? '未可' : '入席',
        () => this.resolveSecretMeetingFromUi(faction, mode),
        blocked ? C.line : color,
        80,
        32,
      ));
    });
    this.modal?.add(this.button(215, FamilyScene.DESIGN_H - 58, '返回派系', () => this.openCourtFactionDetail(faction), C.panelRaised, 160, 38));
  }

  private resolveSecretMeetingFromUi(faction: CourtFactionId, mode: SecretMeetingMode): void {
    this.runCourtMutation(
      () => holdSecretMeeting(this.state, faction, mode),
      () => this.openCourtSecretMeeting(faction),
    );
  }

  private openCourtGift(
    tier?: '薄礼' | '常礼' | '厚礼',
    picked: CourtFactionId[] = [],
  ): void {
    prepareCourtYear(this.state);
    const court = this.state.court;
    if (!court) {
      this.openCourtMap();
      return;
    }
    const sent = court.giftYear === this.state.year;
    this.persistState();
    this.openModalWithBack(
      '宫宴节敬',
      sent
        ? '本年节敬已经送过 · 明年宫宴前可再走动'
        : `每年一次 · 占 1 点皇城行动力 · 六年一次宫宴收益 ×1.5`,
      () => this.openCourtNode('权贵府邸'),
    );
    if (sent || !tier) {
      const readOnly = this.courtReadOnly();
      const tiers: Array<['薄礼' | '常礼' | '厚礼', string, string, number]> = [
        ['薄礼', '30 银 · 1 家 · 关系+3', '不增疑心', C.jade],
        ['常礼', '80 银 · 2 家 · 各+4', '疑心+1', C.amber],
        ['厚礼', '200 银 · 1 家 · 关系+10', '疑心+3 · 清议-5 · 留人情债', C.clay],
      ];
      tiers.forEach(([label, cost, detail, color], index) => {
        const y = this.modalContentTop + 16 + index * 84;
        this.modal?.add(this.add.rectangle(215, y + 34, 372, 72, C.panel, 0.94)
          .setStrokeStyle(1, color, 0.55));
        this.modal?.add(this.text(42, y + 8, label, 15, color, '700'));
        this.modal?.add(this.text(42, y + 30, cost, 13, C.ink));
        this.modal?.add(this.text(42, y + 48, detail, 13, C.muted));
        this.modal?.add(this.button(
          334,
          y + 34,
          sent ? '已送' : readOnly ? '只读' : '备礼',
          () => (readOnly && !sent ? this.refuseCourtReadOnly() : this.openCourtGift(label)),
          sent || readOnly ? C.line : color,
          78,
          32,
        ));
      });
      this.modal?.add(this.button(215, FamilyScene.DESIGN_H - 58, '返回权贵府邸', () => this.openCourtNode('权贵府邸'), C.panelRaised, 160, 38));
      return;
    }
    const config = tier === '薄礼' ? { cost: 30, targets: 1 } : tier === '常礼' ? { cost: 80, targets: 2 } : { cost: 200, targets: 1 };
    this.modal?.add(this.text(
      40,
      this.modalContentTop + 4,
      `${tier} · ${config.cost} 银 · 需选 ${config.targets} 家 · 已选 ${picked.length}/${config.targets}`,
      13,
      C.ink,
      '700',
    ));
    COURT_FACTION_IDS.forEach((faction, index) => {
      const col = index % 3;
      const row = Math.floor(index / 3);
      const active = picked.includes(faction);
      this.modal?.add(this.button(
        84 + col * 130,
        this.modalContentTop + 42 + row * 46,
        `${faction}${active ? ' ✓' : ''}`,
        () => {
          const next = active ? picked.filter((id) => id !== faction) : [...picked, faction].slice(0, config.targets);
          this.reopenInPlace(() => {
            this.openCourtGift(tier, next);
          });
        },
        active ? C.amber : C.panelRaised,
        92,
        36,
      ));
    });
    const readOnly = this.courtReadOnly();
    const ready = !readOnly && picked.length === config.targets;
    this.modal?.add(this.button(
      150,
      FamilyScene.DESIGN_H - 58,
      readOnly ? '只读' : ready ? '送出节敬' : '选够再送',
      () => {
        if (this.refuseCourtReadOnly()) return;
        if (!ready) {
          this.showToast(`还需选择 ${config.targets - picked.length} 家。`);
          return;
        }
        this.resolveGiftFromUi(tier, picked);
      },
      ready ? C.jade : C.line,
      130,
      38,
    ));
    this.modal?.add(this.button(296, FamilyScene.DESIGN_H - 58, '换一档', () => this.openCourtGift(), C.panelRaised, 130, 38));
  }

  private openCourtPromotion(): void {
    prepareCourtYear(this.state);
    const officials = activeCourtOfficials(this.state);
    const allyBonus = allyPromotionBonus(this.state);
    this.openModalWithBack(
      '升迁考功',
      `升品需评分与功绩同时达标并耗银 80 两（京察一等次年八折）${allyBonus > 0 ? ` · 同盟同进评分 +${allyBonus}%` : ''}`,
      () => this.openCourtNode('吏部值房'),
    );
    if (!officials.length) {
      this.modal?.add(this.text(40, this.modalContentTop + 10, '暂无在世在任官员。', 14, C.muted));
    }
    const readOnly = this.courtReadOnly();
    officials.slice(0, 6).forEach((member, index) => {
      const status = courtPromotionStatus(this.state, member.id);
      const y = this.modalContentTop + 8 + index * 68;
      this.modal?.add(this.add.rectangle(215, y + 28, 372, 58, C.panel, 0.94)
        .setStrokeStyle(1, status.ready ? C.jade : C.line, 0.55));
      this.modal?.add(this.text(42, y + 6, `${member.name} · ${member.courtPost ?? member.officialRank ?? '无品'}`, 13, C.ink, '700'));
      const detail = this.text(42, y + 26, status.nextRank ? `→ ${status.nextRank}：${status.detail}` : status.detail, 13, status.ready ? C.jade : C.muted);
      detail.setWordWrapWidth(270, true);
      this.modal?.add(detail);
      this.modal?.add(this.button(
        352,
        y + 28,
        readOnly ? '只读' : status.ready ? (this.state.silver >= status.silverCost ? '升迁' : '缺银') : '未达',
        () => this.resolvePromotionFromUi(member.id),
        status.ready && !readOnly && this.state.silver >= status.silverCost ? C.jade : C.line,
        64,
        28,
      ));
    });
    this.modal?.add(this.button(215, FamilyScene.DESIGN_H - 58, '返回吏部', () => this.openCourtNode('吏部值房'), C.panelRaised, 160, 38));
  }

  private openPromotionGuide(): void {
    this.notePage(`openPromotionGuide()`, () => this.openPromotionGuide());
    const guideEnding = this.state.court?.ending ?? null;
    // 一代仕途落幕后皇城只读，但下一代有人入品会自动重开朝局（maybeReopenCareer）。
    // 这里把规则说清楚，避免玩家以为本档从此报废。
    this.openModal(
      '升官路径',
      guideEnding
        ? `仕途已落幕（${COURT_ENDING_NAMES[guideEnding]}）：皇城暂转只读。等这一代主官身故或退仕，下一辈族人再考中入品，朝局会自动重开，不必开新档。`
        : '从白身到一品共四步，当前要做的事已高亮，点「前往」可直接到达。',
    );
    this.modalBackAction = () => this.openRealmMap();
    const officials = activeCourtOfficials(this.state);
    const top = officials[0];
    const hasRank = this.state.members.some((m) => m.alive && Boolean(m.officialRank));
    const inDept = Boolean(top?.courtDepartment);
    const promo = top ? courtPromotionStatus(this.state, top.id) : null;
    const reachedTop = Boolean(promo && !promo.nextRank);
    const stage = !hasRank ? 0 : !inDept ? 1 : !promo?.ready ? 2 : 3;
    const steps = [
      {
        title: '一 · 科举入仕',
        desc: '在书院读书攒文才，成年后参加科举，中榜即授九品官、开启皇城。',
        progress: hasRank ? '已有族人入仕' : '尚无族人当官',
        go: () => this.openSceneMap('academy'),
      },
      {
        title: '二 · 入朝任职',
        desc: '进皇城，用「任职布局」让官员入任一个朝廷部门，才能开始办差。',
        progress: inDept ? `已入任${top?.courtDepartment ?? ''}` : '尚未入任部门',
        go: () => this.openCourtOffices(),
      },
      {
        title: '三 · 攒功绩与朝局评分',
        desc: '上朝议政、处理差事、复旨意，攒功绩和朝局评分，进度可在升迁考功查看。',
        progress: promo
          ? `评分 ${promo.score}/${promo.requiredScore} · 功绩 ${promo.merit}/${promo.requiredMerit}`
          : '入仕后可见',
        go: () => this.openCourtPromotion(),
      },
      {
        title: '四 · 升品',
        desc: `两项达标后，在吏部升迁考功花 ${promo?.silverCost ?? 80} 银升一品，从九品一路升到一品。`,
        progress: promo?.ready ? '条件已齐，可立即升迁' : '条件未齐',
        go: () => this.openCourtPromotion(),
      },
    ];
    const cardH = 112;
    const gap = 12;
    const startY = this.modalContentTop + 6;
    steps.forEach((s, index) => {
      const cy = startY + index * (cardH + gap) + cardH / 2;
      const done = reachedTop || index < stage;
      const current = !reachedTop && index === stage;
      const border = done ? C.jade : current ? C.amber : C.line;
      this.modal?.add(this.add.rectangle(215, cy, 372, cardH, C.panel, 0.95)
        .setStrokeStyle(current ? 2 : 1, border, current ? 1 : 0.6));
      const tag = done ? '已完成' : current ? '进行中' : '未到';
      this.modal?.add(this.text(40, cy - cardH / 2 + 12, s.title, 16, done ? C.jade : current ? C.amber : C.muted, '700'));
      this.modal?.add(this.text(390, cy - cardH / 2 + 13, tag, 13, border, '700').setOrigin(1, 0));
      const desc = this.text(40, cy - 18, s.desc, 13, C.ink);
      desc.setWordWrapWidth(246, true);
      this.modal?.add(desc);
      this.modal?.add(this.text(40, cy + cardH / 2 - 26, s.progress, 12, current ? C.amber : C.muted, '700'));
      this.modal?.add(this.button(348, cy + 18, '前往', s.go, current ? C.amber : C.panelRaised, 66, 32));
    });
  }

  private openCourtEvidence(): void {
    prepareCourtYear(this.state);
    const court = this.state.court;
    if (!court) {
      this.openCourtMap();
      return;
    }
    this.persistState();
    const candidates = evidenceCandidates(this.state);
    const unused = court.evidence.filter((item) => !item.used).length;
    this.openModalWithBack(
      '证据链',
      `铁证 ${court.evidence.length}/3 · 未用 ${unused} 份 · 三条同源已核验线索可合成一份`,
      () => this.openCourtDossier(),
    );
    let y = this.modalContentTop + 6;
    const readOnly = this.courtReadOnly();
    this.modal?.add(this.text(40, y, `可合成（${candidates.length}）`, 13, C.amber, '700'));
    y += 24;
    if (!candidates.length) {
      this.modal?.add(this.text(42, y, '同源已核验线索不足三条，先查案或查邸报。', 13, C.muted).setWordWrapWidth(340, true));
      y += 30;
    }
    candidates.slice(0, 3).forEach((candidate) => {
      this.modal?.add(this.add.rectangle(215, y + 20, 372, 38, C.panel, 0.94)
        .setStrokeStyle(1, C.jade, 0.5));
      this.modal?.add(this.text(42, y + 8, `${candidate.tag} · ${candidate.clueIds.length} 条线索`, 13, C.ink, '700'));
      this.modal?.add(this.button(
        336,
        y + 20,
        readOnly ? '只读' : '合成',
        () => this.resolveEvidenceFromUi(candidate.tag),
        readOnly ? C.line : C.jade,
        74,
        28,
      ));
      y += 44;
    });
    this.modal?.add(this.text(40, y + 2, `已成铁证（${court.evidence.length}/3）`, 13, C.amber, '700'));
    y += 26;
    if (!court.evidence.length) {
      this.modal?.add(this.text(42, y, '尚无铁证。', 13, C.muted));
      y += 26;
    }
    court.evidence.forEach((evidence) => {
      this.modal?.add(this.text(42, y, `${evidence.tag} · ${evidence.used ? '已用于弹劾' : '未使用'} · 第${evidence.year}年`, 13, evidence.used ? C.muted : C.ink));
      y += 24;
    });
    this.modal?.add(this.text(
      40,
      y + 4,
      `弹劾分 ${impeachmentScore(this.state)}/70 · 伪证会入链，弹劾时一旦引用即失败并加风险。`,
      13,
      impeachmentScore(this.state) >= 70 ? C.jade : C.clay,
    ).setWordWrapWidth(350, true));
    this.modal?.add(this.button(150, FamilyScene.DESIGN_H - 58, '发起弹劾', () => this.openCourtImpeach(), C.clay, 130, 38));
    this.modal?.add(this.button(296, FamilyScene.DESIGN_H - 58, '返回案卷', () => this.openCourtDossier(), C.panelRaised, 130, 38));
  }

  private openCourtImpeach(): void {
    const court = this.state.court;
    if (!court) {
      this.openCourtMap();
      return;
    }
    const score = impeachmentScore(this.state);
    this.openModalWithBack(
      '发起弹劾',
      `弹劾分 ${score}/70 · 未用铁证 ${court.evidence.filter((item) => !item.used).length} 份 · 占 1 行动`,
      () => this.openCourtEvidence(),
    );
    this.modal?.add(this.text(
      40,
      this.modalContentTop + 4,
      score < 70
        ? '分数不足，需要更多铁证、刑名政绩或清议支持。'
        : '分数已够。伪证一旦入链，弹劾会失败并加 12 点风险。',
      13,
      score < 70 ? C.clay : C.muted,
    ).setWordWrapWidth(350, true));
    const readOnly = this.courtReadOnly();
    COURT_FACTION_IDS.forEach((faction, index) => {
      const col = index % 2;
      const row = Math.floor(index / 2);
      const node = court.factionNodes[faction];
      this.modal?.add(this.button(
        col === 0 ? 116 : 314,
        this.modalContentTop + 48 + row * 58,
        `${faction} · 势${node?.strength ?? 0}${readOnly ? ' · 只读' : ''}`,
        () => this.resolveImpeachFromUi(faction),
        score >= 70 && !readOnly ? C.clay : C.line,
        182,
        42,
      ));
    });
    this.modal?.add(this.button(215, FamilyScene.DESIGN_H - 58, '返回证据链', () => this.openCourtEvidence(), C.panelRaised, 160, 38));
  }

  private openCourtUsurp(): void {
    prepareCourtYear(this.state);
    const court = this.state.court;
    if (!court) {
      this.openCourtMap();
      return;
    }
    this.persistState();
    const status = usurpStatus(this.state);
    const readOnly = this.courtReadOnly();
    this.openModalWithBack(
      '拥兵自重',
      status.unlocked
        ? `兵权 ${status.militaryPower}/100 · 宫变成功率预估 ${status.chance}% · 每年扩兵一次`
        : status.message,
      () => this.openCourtNode('权贵府邸'),
    );
    if (!status.unlocked) {
      this.modal?.add(this.text(
        42,
        this.modalContentTop + 4,
        `须位列首辅、且至少 3 派拥戴（关系≥50），才摸得到京营兵权。圣眷越低，越有反心。`,
        13,
        C.clay,
      ).setWordWrapWidth(340, true));
      this.modal?.add(this.button(215, FamilyScene.DESIGN_H - 58, '返回权贵府邸', () => this.openCourtNode('权贵府邸'), C.panelRaised, 160, 38));
      return;
    }
    // 拥兵自重
    const usurpReady = !readOnly && court.usurpYear !== this.state.year && status.militaryPower < 100 && this.state.silver >= 120;
    this.modal?.add(this.add.rectangle(215, this.modalContentTop + 26, 372, 82, C.panel, 0.94)
      .setStrokeStyle(1, usurpReady ? C.jade : C.line, 0.55));
    this.modal?.add(this.text(42, this.modalContentTop + 4, '拥兵自重', 15, C.jade, '700'));
    const usurpCost = this.text(
      42,
      this.modalContentTop + 28,
      court.usurpYear === this.state.year
        ? '本年已扩兵，须等来年。'
        : `1 行动 + 120 银 · 兵权+10 · 勋贵+5 · 疑心+6 · 宫廷-10 · 清议-4`,
      13,
      court.usurpYear === this.state.year ? C.muted : C.ink,
    );
    usurpCost.setWordWrapWidth(300, true);
    this.modal?.add(usurpCost);
    this.modal?.add(this.button(
      334,
      this.modalContentTop + 52,
      readOnly ? '只读' : '扩兵',
      () => this.resolveUsurpFromUi(),
      usurpReady ? C.jade : C.line,
      78,
      32,
    ));
    // 宫变（终局）
    this.modal?.add(this.add.rectangle(215, this.modalContentTop + 134, 372, 88, C.panel, 0.94)
      .setStrokeStyle(1, status.canCoup && !readOnly ? C.clay : C.line, 0.6));
    this.modal?.add(this.text(42, this.modalContentTop + 110, '宫变（终局）', 15, C.clay, '700'));
    const coupDetail = this.text(
      42,
      this.modalContentTop + 134,
      `成功率预估 ${status.chance}% · 成功黄袍加身（九五之尊），失败满门抄斩`,
      13,
      status.canCoup ? C.ink : C.muted,
    );
    coupDetail.setWordWrapWidth(300, true);
    this.modal?.add(coupDetail);
    this.modal?.add(this.button(
      334,
      this.modalContentTop + 162,
      readOnly ? '只读' : status.canCoup ? '起事' : '兵权不足',
      () => this.resolveCoupFromUi(),
      status.canCoup && !readOnly ? C.clay : C.line,
      78,
      32,
    ));
    // §3.9 称帝三幕：兵权 30/50/60 各触发一幕要闻，年资与师徒羁绊换成成功率。
    const stageText = this.text(
      40,
      this.modalContentTop + 188,
      [
        `称帝三幕：${usurpStageLabel(this.state)}`,
        `宫变额外加成 +${coupPlanBonus(this.state)}%（拥兵年资每年 +2，上限 +10；保全门生每次 +3）`,
        '三幕走完再发难，成功率才压得住禁军；中途走漏，满门抄斩。',
      ].join('\n'),
      12,
      C.muted,
    );
    stageText.setWordWrapWidth(350, true);
    stageText.setLineSpacing(4);
    this.modal?.add(stageText);
    this.modal?.add(this.button(215, FamilyScene.DESIGN_H - 58, '返回权贵府邸', () => this.openCourtNode('权贵府邸'), C.panelRaised, 160, 38));
  }

  private resolveUsurpFromUi(): void {
    if (this.refuseCourtReadOnly()) return;
    const result = resolveUsurp(this.state);
    if (!result.ok) {
      this.sfx('denied', 0.4);
      this.showToast(result.message);
      return;
    }
    this.persistState();
    this.openCourtUsurp();
    this.showToast(result.message);
  }

  private resolveCoupFromUi(): void {
    if (this.refuseCourtReadOnly()) return;
    const result = resolveCoup(this.state);
    this.persistState();
    this.reopenInPlace(() => {
      this.openCourtMap();
    });
    this.showToast(result.message);
  }

  private openCourtEvent(): void {
    prepareCourtYear(this.state);
    const event = courtEvent(this.state);
    if (!event) {
      this.openCourtMap();
      return;
    }
    this.openModalWithBack(
      event.title,
      event.body,
      () => this.openCourtNode(event.node),
    );
    const readOnly = this.courtReadOnly();
    let y = this.modalContentTop + 18;
    event.choices.forEach((choice) => {
      const detail = this.text(40, y, choice.detail, 13, C.muted);
      detail.setWordWrapWidth(350, true);
      this.modal?.add(detail);
      y += Math.max(30, detail.height) + 12;
      const label = `${readOnly ? '只读 · ' : ''}${choice.silverCost ? `${choice.label} · ${choice.silverCost}银` : choice.label}`;
      this.modal?.add(this.button(215, y + 22, label, () => {
        this.resolveCourtChoiceFromUi(choice.id);
      }, readOnly ? C.line : C.amber, 300, 44));
      y += 68;
    });
  }

  private resolveCourtChoiceFromUi(choiceId: string): void {
    if (this.refuseCourtReadOnly()) return;
    const result = resolveCourtChoice(this.state, choiceId);
    if (!result.ok) {
      this.sfx('denied', 0.4);
      this.showToast(result.message);
      return;
    }
    this.persistState();
    this.reopenInPlace(() => {
      this.openCourtMap();
    });
    this.showToast(result.message);
  }

  private resolveCourtActionFromUi(action: CourtActionId, node: CourtNodeId): void {
    if (this.refuseCourtReadOnly()) return;
    const result = resolveCourtAction(this.state, action);
    if (!result.ok) {
      this.sfx('denied', 0.4);
      this.showToast(result.message);
      return;
    }
    this.persistState();
    this.reopenInPlace(() => {
      this.openCourtNode(node);
    });
    this.showToast(result.message);
  }

  /**
   * 打开当前弹窗的直接子页，并把它的父页压入回退栈。
   *
   * openModal 会读取调用前的 modalBackAction；如果等打开后再赋值，
   * 栈里就会留下更上层页面，导致返回时越级。地图内的报告、事件和
   * 记忆簿统一走这里，保证每次只回到直接父级。
   */
  private openModalWithBack(
    title: string,
    subtitle: string,
    backAction: (() => void) | undefined,
    backgroundKey?: string,
  ): void {
    if (backAction) this.modalBackAction = backAction;
    this.openModal(title, subtitle, backgroundKey);
    if (backAction) this.modalBackAction = backAction;
  }

  private beginStyledReport(
    title: string,
    subtitle: string,
    backAction: () => void,
  ): {
    addSection: (label: string, icon?: CourtIconSpec) => void;
    addLine: (lineText: string, size?: number, color?: number, indent?: number, weight?: string) => void;
    addMeter: (label: string, value: number, max: number, color: number, icon?: CourtIconSpec) => void;
    addPortrait: (textureKey: string) => void;
    addStamp: (textureKey: string, size: number) => void;
    addCg: (textureKey: string, displayW: number, displayH: number) => void;
    finish: () => void;
  } {
    this.openModalWithBack(title, subtitle, backAction);
    const panelTop = this.modalContentTop + 8;
    // 底部固定留出返回键与滚动提示的位置，长报告也不会顶到屏幕边缘。
    const panelH = Math.max(400, Math.min(620, FamilyScene.DESIGN_H - panelTop - 96));
    const viewportTop = panelTop + 22;
    const viewportHeight = panelH - 44;
    this.modal?.add(this.add.rectangle(215, panelTop + panelH / 2, 380, panelH, C.panel, 0.97)
      .setStrokeStyle(2, C.amber, 0.68));
    this.reportContent = this.add.container(40, viewportTop);
    this.modal?.add(this.reportContent);
    this.reportMaskShape = this.add.graphics().setVisible(false);
    this.reportMaskShape.fillStyle(0xffffff, 1);
    this.reportMaskShape.fillRect(30 * this.dpr, viewportTop * this.dpr, 370 * this.dpr, viewportHeight * this.dpr);
    this.reportContent.setMask(this.reportMaskShape.createGeometryMask());
    this.reportContent.setDepth(5);
    let y = 0;
    const addLine = (
      lineText: string,
      size = 14,
      color = C.ink,
      indent = 16,
      weight = '400',
    ): void => {
      const item = this.text(indent, y, lineText, size, color, weight);
      item.setWordWrapWidth(340 - indent, true);
      item.setLineSpacing(4);
      this.reportContent?.add(item);
      y += Math.max(24, item.height) + 7;
    };
    const addSection = (label: string, icon?: CourtIconSpec): void => {
      // 章节徽章跟标题同排，标题右移 30px，避免图标压在文字上。
      if (icon) this.addCourtIcon(icon.group, icon.index, 10, y + 11, 20, this.reportContent);
      this.reportContent?.add(this.text(icon ? 30 : 0, y, label, 15, C.amber, '700'));
      y += 28;
    };
    const addMeter = (
      label: string,
      value: number,
      max: number,
      color: number,
      icon?: CourtIconSpec,
    ): void => {
      const safeMax = Math.max(1, max);
      const safeValue = Math.max(0, Math.min(safeMax, value));
      // 标签与进度条必须紧挨着：先量出标签高度，再在其下 6px 画条，避免出现整行空档。
      if (icon) this.addCourtIcon(icon.group, icon.index, 27, y + 10, 20, this.reportContent);
      const labelX = icon ? 46 : 16;
      const barWidth = icon ? 288 : 318;
      const item = this.text(labelX, y, `${label}  ${Math.round(value)}/${safeMax}`, 13, C.ink, '700');
      item.setWordWrapWidth(340 - labelX, true);
      this.reportContent?.add(item);
      y += Math.max(20, item.height) + 6;
      this.reportContent?.add(this.add.rectangle(labelX, y, barWidth, 8, C.line, 0.72).setOrigin(0, 0));
      this.reportContent?.add(
        this.add.rectangle(labelX, y, barWidth * (safeValue / safeMax), 8, color, 0.95).setOrigin(0, 0),
      );
      y += 18;
    };
    const addPortrait = (textureKey: string): void => {
      const pw = 118, ph = 162;
      if (this.hasAsset(textureKey)) {
        const img = this.add.image(175, y + ph / 2, textureKey);
        img.setDisplaySize(pw, ph);
        this.reportContent?.add(img);
      }
      y += ph + 6;
    };
    const addStamp = (textureKey: string, size: number): void => {
      // 印章居中，轻微旋转，跟真实钤印一致；无素材时留出同高空位，版式不乱。
      if (this.hasAsset(textureKey)) {
        const img = this.add.image(195, y + size / 2, textureKey).setOrigin(0.5);
        img.setDisplaySize(size, size);
        img.setAngle(-6);
        this.reportContent?.add(img);
      }
      y += size + 8;
    };
    const addCg = (textureKey: string, displayW: number, displayH: number): void => {
      // 结局 CG 竖图横幅：cover 裁切居中显示，保持 9:16 原图比例不变形；无素材时留出同高空位。
      if (this.hasAsset(textureKey)) {
        const source = this.textures.get(textureKey).getSourceImage();
        const tw = source?.width || 1;
        const th = source?.height || 1;
        const scale = Math.max(displayW / tw, displayH / th);
        const cropW = displayW / scale;
        const cropH = displayH / scale;
        const img = this.add.image(195, y + displayH / 2, textureKey).setOrigin(0.5);
        img.setCrop((tw - cropW) / 2, (th - cropH) / 2, cropW, cropH);
        img.setDisplaySize(displayW, displayH);
        this.reportContent?.add(img);
      }
      y += displayH + 10;
    };
    const finish = (): void => {
      const contentHeight = Math.max(viewportHeight, y + 12);
      this.reportMaxScroll = Math.max(0, contentHeight - viewportHeight);
      this.reportScroll = 0;
      this.reportHitArea = this.add.rectangle(
        215,
        viewportTop + viewportHeight / 2,
        370,
        viewportHeight,
        0x000000,
        0.001,
      ).setInteractive({ useHandCursor: false });
      this.reportHitArea.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        this.reportDragging = true;
        this.reportDragStartY = this.uiY(pointer);
        this.reportDragStartScroll = this.reportScroll;
      });
      this.reportHitArea.on('pointermove', (pointer: Phaser.Input.Pointer) => {
        if (!this.reportDragging) return;
        this.reportScroll = Phaser.Math.Clamp(
          this.reportDragStartScroll + this.reportDragStartY - this.uiY(pointer),
          0,
          this.reportMaxScroll,
        );
        if (this.reportContent) this.reportContent.y = viewportTop - this.reportScroll;
        if (this.reportScrollThumb) {
          this.reportScrollThumb.y = viewportTop
            + this.reportScroll / Math.max(1, this.reportMaxScroll) * (viewportHeight - 34)
            + 17;
        }
      });
      this.reportHitArea.on('pointerup', () => { this.reportDragging = false; });
      this.reportHitArea.on('pointerout', () => { this.reportDragging = false; });
      this.modal?.add(this.reportHitArea);
      this.reportScrollThumb = this.add.rectangle(397, viewportTop + 17, 3, 34, C.amber, 0.75);
      this.reportScrollThumb.setAlpha(this.reportMaxScroll ? 0.8 : 0);
      this.modal?.add(this.reportScrollThumb);
      this.modal?.add(this.add.rectangle(215, viewportTop - 4, 370, 1, C.line, 0.8));
      this.modal?.add(this.add.rectangle(215, viewportTop + viewportHeight + 4, 370, 1, C.line, 0.8));
      // 报告底部会被遮罩裁断，明确提示可拖动，避免玩家以为正文丢失。
      if (this.reportMaxScroll > 0) {
        this.modal?.add(this.text(
          215,
          panelTop + panelH + 7,
          '内容较长 · 上下拖动查看全文 · 点右上角 × 收起',
          12,
          C.muted,
        ).setOrigin(0.5, 0));
      }
      // 报告页统一给一个实体返回键：只靠右上角 × 玩家容易以为走进了死页。
      this.modal?.add(this.button(
        215,
        FamilyScene.DESIGN_H - 44,
        '返回',
        backAction,
        C.panelRaised,
        150,
        40,
      ));
    };
    return { addSection, addLine, addMeter, addPortrait, addStamp, addCg, finish };
  }

  private openCourtReport(): void {
    prepareCourtYear(this.state);
    const court = this.state.court!;
    const report = this.beginStyledReport(
      '朝局报告',
      `第${this.state.year}年 · ${courtSummary(this.state)}`,
      () => this.openCourtMap(),
    );
    report.addSection('◆ 朝局总览');
    report.addLine(`当前承接：${courtOfficial(this.state)?.name ?? '暂无在世官员'} · ${courtOfficial(this.state)?.officialRank ?? '无品'}`, 14, C.ink, 16, '700');
    report.addLine(`基础行动：${court.actionUsed ? '已用' : '未用'} · 全局可支配 ${globalActionPowerOf(this.state)} 点`, 14, C.jade, 16, '700');
    report.addLine(court.lastReport, 13, C.muted);
    report.addSection('◆ 施政指标');
    report.addMeter('朝望', court.courtCapital, 1000, C.highlight);
    report.addMeter('圣眷', court.imperialTrust, 100, C.jade);
    report.addMeter('政策推进', court.policyMomentum, 100, C.amber);
    report.addMeter('朝局风险', court.courtRisk, 100, C.clay);
    report.addSection('◆ 阵营关系');
    Object.entries(court.factionStanding).forEach(([name, value]) => {
      const tone = value >= 10 ? C.jade : value <= -10 ? C.clay : C.ink;
      report.addLine(`${name}　${value >= 0 ? '+' : ''}${value}`, 14, tone, 16, '700');
    });
    report.addSection('◆ 权力布局');
    report.addLine(
      `皇城行动 ${court.courtActionPoints}/${court.courtActionCap} · 家族影响 ${Math.round(court.familyCourtInfluence)} · 支持覆盖 ${Math.round(court.supportCoverage)}`,
      13,
      C.jade,
      16,
      '700',
    );
    report.addLine(`孤立度 ${Math.round(court.isolationLevel)} · 家族可见度 ${Math.round(court.familyVisibility)} · 全局储备 ${globalActionPowerOf(this.state)}`, 13, C.muted);
    const officials = activeCourtOfficials(this.state).slice(0, 6);
    if (officials.length) {
      officials.forEach((member) => report.addLine(
        `${member.name} · ${member.courtDepartment ?? '待定部门'} · ${member.courtPost ?? member.officialRank ?? '无品'} · 功绩 ${Math.round(member.courtMerit ?? 0)}`,
        13,
        C.ink,
      ));
    } else {
      report.addLine('暂无在世承接朝局的入品官员。', 13, C.muted);
    }
    report.addSection('◆ 四轨考成');
    ACHIEVEMENT_IDS.forEach((id) => report.addMeter(id, court.achievements[id], 100, C.jade));
    report.addLine(
      `考成 ${meritCount(this.state)} · 阶段 ${court.careerStage} · 本年差事 ${dutyCountThisYear(this.state)}/2`,
      13,
      C.amber,
      16,
      '700',
    );
    report.addSection('◆ 圣眷与疑心');
    report.addMeter('圣眷', court.imperialTrust, 100, C.jade);
    report.addMeter('疑心', court.imperialSuspicion, 100, C.clay);
    report.addLine(
      `密折：${memorialCooldown(this.state) > 0 ? `${memorialCooldown(this.state)} 年后可再递` : '本年可递'} · 门生 ${court.proteges.length}/5 · 铁证 ${court.evidence.length}/3`,
      13,
      C.muted,
    );
    report.addSection('◆ 朝会与旨意');
    const assembly = court.assembly;
    if (assembly?.year === this.state.year) {
      report.addLine(
        `${assembly.kind} · ${assembly.resolved ? `${assembly.result ?? '已结算'}（${assembly.score} 分）` : assembly.kind === '京察' ? '待应考' : '待表态'}`,
        13,
        assembly.resolved ? C.jade : C.amber,
        16,
        '700',
      );
    } else {
      report.addLine('本年朝会尚未开。', 13, C.muted);
    }
    const edict = pendingEdict(this.state);
    report.addLine(
      edict ? `待复旨意：${edict.kind}「${edict.title}」· 期限第 ${edict.dueYear} 年` : '暂无待复旨意。',
      13,
      edict ? C.clay : C.muted,
    );
    const pendingPurges = court.purges.filter((item) => !item.resolved);
    report.addLine(
      pendingPurges.length ? `朝中清算：${pendingPurges[0].text}` : '朝中暂无清算风声。',
      13,
      pendingPurges.length ? C.clay : C.muted,
    );
    report.addSection('◆ 邸报风闻');
    if (court.dailyReport?.year === this.state.year) {
      court.dailyReport.items.forEach((item) => {
        const truth = item.checked
          ? item.truth === 'true' ? '已查实' : item.truth === 'half' ? '半真' : '伪讯'
          : '未核';
        report.addLine(`${truth} · ${item.text}（${item.faction}）`, 12, item.checked ? (item.truth === 'false' ? C.clay : C.jade) : C.muted);
      });
    } else {
      report.addLine('本年邸报尚未送达。', 13, C.muted);
    }
    report.addSection('◆ 派系势力');
    COURT_FACTION_IDS.forEach((faction) => {
      const node = court.factionNodes[faction];
      const alliance = (court.alliances[faction] ?? 0) >= this.state.year;
      const attitude = courtFactionAttitudeOf(this.state, faction);
      report.addLine(
        `${faction} · 势 ${node?.strength ?? 0} · 关系 ${attitude} · 债 ${node?.debt ?? 0}${alliance ? ' · 盟约中' : ''}`,
        13,
        attitude >= 50 ? C.jade : attitude <= 20 ? C.clay : C.ink,
      );
    });
    report.addSection('◆ 仕途主线与结局');
    const storyline = storylineInfo(this.state);
    report.addLine(
      storyline
        ? `${storyline.title} · 第 ${court.storylineStage}/5 幕 · 停滞 ${court.storylineStallYears} 年`
        : '尚未选定仕途主线，可在「仕途志」择一。',
      13,
      storyline ? C.amber : C.muted,
      16,
      '700',
    );
    report.addLine(
      court.ending
        ? `已落幕：${COURT_ENDING_NAMES[court.ending]}（第 ${court.endingYear ?? this.state.year} 年）`
        : '尚未落幕：65 岁致仕、官至首辅、清议弹劾或抄家危机都会收束仕途。',
      13,
      court.ending ? C.clay : C.muted,
    );
    report.addSection('◆ 高位危机与暗局');
    report.addLine(courtCrisisSummary(this.state), 13, court.highOfficeCrisis.stage === 'none' ? C.jade : C.clay);
    report.addLine(courtPlotSummary(this.state), 13, C.muted);
    report.addSection('◆ 案卷状态');
    if (court.clues.length) {
      court.clues.forEach((clue) => report.addLine(
        `${clue.verified ? '已核验' : '待查验'} · ${clue.title} · 可靠度 ${clue.reliability}`,
        13,
        clue.verified ? C.jade : C.amber,
      ));
    } else {
      report.addLine('尚未收录案卷线索。', 13, C.muted);
    }
    report.addSection('◆ 延迟回响');
    if (court.pendingConsequences.length) {
      court.pendingConsequences.forEach((item) => report.addLine(`第${item.dueYear}年 · ${item.text}`, 13, C.muted));
    } else {
      report.addLine('暂无已登记的延迟朝局后果。', 13, C.muted);
    }
    report.addSection('◆ 本年纪事');
    const courtEvents = this.state.eventHistory
      .filter((entry) => entry.includes(`第${this.state.year}年`) && entry.includes('朝局'))
      .slice(0, 4);
    (courtEvents.length ? courtEvents : ['本年尚未留下新的朝局纪事。'])
      .forEach((entry) => report.addLine(entry.replace(`第${this.state.year}年，`, ''), 13, C.muted));
    report.finish();
  }

  private openHouseholdMap(): void {
    this.notePage(`openHouseholdMap()`, () => this.openHouseholdMap());
    const access = canAccessHousehold(this.state);
    if (!access.ok) {
      this.openMapLockedHint(undefined, '大宅', access.message);
      return;
    }
    if (!this.hasAsset('bg-mansion')) {
      this.ensureAssets(['bg-mansion'], () => this.openHouseholdMap(), '正在加载大宅地图，请稍候。');
      return;
    }
    this.markDedicatedMapLoaded('mansion');
    visitScene(this.state, 'mansion');
    this.persistState();
    prepareHouseholdYear(this.state);
    this.openModal('大宅', householdSummary(this.state));
    this.modalBackAction = undefined; // 返回交给页面栈：上一页或主界面
    const mapTop = this.modalContentTop + 14;
    // P2/P3：底部留第二行按钮（合家议事 / 分家立约 / 旁支往来），地图区域相应上移。
    const mapBottom = FamilyScene.DESIGN_H - 156;
    this.modal?.add(this.add.rectangle(215, (mapTop + mapBottom) / 2, 372, mapBottom - mapTop, 0x10221c, 0.98)
      .setStrokeStyle(1, C.line, 0.9));
    this.addDedicatedMapArtwork('bg-mansion', mapTop, mapBottom);
    this.modal?.add(this.text(215, mapTop + 20, '家宅格局 · 家事可暂缓 · 行动按年恢复', 13, C.muted).setOrigin(0.5));
    const nodes: Array<[HouseholdNodeId, number, number]> = [
      ['正院', 215, mapTop + (mapBottom - mapTop) * 0.37],
      ['东西厢', 110, mapTop + (mapBottom - mapTop) * 0.48],
      ['书房', 112, mapTop + (mapBottom - mapTop) * 0.22],
      ['内库', 320, mapTop + (mapBottom - mapTop) * 0.62],
      ['花园/偏厅', 215, mapTop + (mapBottom - mapTop) * 0.76],
    ];
    // 红点必须落在「具体哪一间」，否则玩家进大宅还得挨个点开找
    const pendingEvent = householdEvent(this.state);
    const splitReady = this.state.household?.splitStage === 'ready';
    const allowanceTodo = this.hasAllowanceReliefTodo();
    const storyTodo = this.hasStorylineAdvance();
    const nodeAlert = (node: HouseholdNodeId): boolean => {
      if (pendingEvent?.node === node) return true;
      if (node === '正院') return splitReady;
      if (node === '内库') return allowanceTodo;
      if (node === '花园/偏厅') return storyTodo;
      return false;
    };
    nodes.forEach(([node, x, y], index) => this.addDedicatedMapLocation(
      x,
      y,
      node,
      householdNodeStatus(this.state, node),
      () => this.openHouseholdNode(node),
      index,
      nodeAlert(node),
    ));
    const row1Y = FamilyScene.DESIGN_H - 130;
    const row2Y = FamilyScene.DESIGN_H - 82;
    const splitSettled = this.state.household?.splitStage === 'settled';
    if (splitReady || splitSettled) {
      this.modal?.add(this.button(82, row1Y, '合家议事', () => this.openStoryPanel(), C.jade, 116, 44));
      this.modal?.add(this.button(215, row1Y, splitReady ? '分家立约' : '旁支往来',
        () => { if (splitReady) this.openSplitPanel(); else this.openBranchPanel(); }, C.amber, 116, 44));
      this.modal?.add(this.button(348, row1Y, '调月例', () => this.openAllowancePanel(), C.jade, 116, 44));
    } else {
      this.modal?.add(this.button(110, row1Y, '合家议事', () => this.openStoryPanel(), C.jade, 168, 44));
      this.modal?.add(this.button(320, row1Y, '调月例', () => this.openAllowancePanel(), C.jade, 168, 44));
    }
    // 第二行固定三个等宽按钮：原先两枚 168 宽按钮分别放在 150/280，实际重叠了 38px，
    // 「后宅报告」的右半边被「返回大地图」压住。等宽三枚同时腾出「节点舆图」入口。
    this.modal?.add(this.button(72, row2Y, '后宅报告', () => this.openHouseholdReport(), C.amber, 106, 42));
    this.modal?.add(this.button(215, row2Y, '节点舆图',
      () => this.openSceneMap('mansion', () => this.openHouseholdMap()), C.jade, 106, 42));
    this.modal?.add(this.button(358, row2Y, '返回大地图', () => this.openRealmMap(), C.panelRaised, 106, 42));
  }

  /** 议程动作「调月例」：逐人设档（俭/中/丰），走年度行动点，不占事件池。 */
  private openAllowancePanel(): void {
    prepareHouseholdYear(this.state);
    const household = this.state.household;
    const profiled = livingMembers(this.state).filter((member) => household?.profiles[String(member.id)]);
    if (!profiled.length) {
      this.showToast('暂无可以按月例支度的人。');
      return;
    }
    const reliefUsed = (household?.allowanceReliefYear ?? 0) === this.state.year;
    const worst = profiled
      .map((member) => ({ member, grievance: household!.profiles[String(member.id)].grievance ?? 0 }))
      .sort((a, b) => b.grievance - a.grievance)[0];
    this.openModalWithBack('调月例', '为每位家人设定月例：俭 8 / 中 16 / 丰 32 银/年，当年按此发放。这个决定会写进家族史——三年后，账本会翻到今天，再看当初的选择。', () => this.openHouseholdMap());
    let y = this.modalContentTop + 14;
    profiled.forEach((member) => {
      const cur = this.state.household!.profiles[String(member.id)].allowance ?? '中';
      this.modal?.add(this.text(40, y, `${member.name}（${member.householdRole ?? '家人'}）· 当前「${cur}」`, 13, C.ink, '700'));
      // 名字单独占一行，档位按钮压到下一行，避免按钮顶边盖住姓名。
      y += 20;
      (['俭', '中', '丰'] as const).forEach((level, i) => {
        const x = 70 + i * 105;
        const active = cur === level;
        this.modal?.add(this.button(x, y + 19, level === '俭' ? '俭 · 8银' : level === '中' ? '中 · 16银' : '丰 · 32银', () => {
          this.resolveAllowanceFromUi(member.id, level);
        }, active ? C.jade : C.panelRaised, 96, 38));
      });
      y += 64;
    });
    // IAA：补发一房月例，怨气 −8、家宅压力 −6，每年一次；默认指向怨气最高的那房。
    const cardY = Math.min(y + 4, FamilyScene.DESIGN_H - 132);
    const canRelief = !reliefUsed && worst.grievance > 0;
    this.modal?.add(this.add.rectangle(215, cardY + 34, 372, 68, C.panel, 0.94)
      .setStrokeStyle(1, canRelief ? C.clay : C.line, 0.55));
    this.modal?.add(this.text(42, cardY + 7, '补发一房月例', 14, canRelief ? C.clay : C.muted, '700'));
    const reliefHint = this.text(
      42,
      cardY + 28,
      reliefUsed
        ? '本年已补发过一房，明年再说'
        : worst.grievance > 0
          ? `看广告 · 补${worst.member.name}：怨气 −8、压力 −6`
          : '各房暂无怨气，不必补发',
      12,
      // 说明文字以前在「不能补发」时取了分隔线色（0x3a5a4c），压在深绿卡面上几乎看不清。
      C.muted,
    );
    reliefHint.setWordWrapWidth(250, true);
    this.modal?.add(reliefHint);
    this.modal?.add(this.button(
      336,
      cardY + 34,
      reliefUsed ? '已补' : '补发',
      () => this.requestAllowanceRelief(worst.member.id),
      canRelief ? C.clay : C.line,
      80,
      32,
    ));
  }

  /** 月例 IAA：看完广告后给指定一房补发月例，每年一次。 */
  private requestAllowanceRelief(memberId: number): void {
    if ((this.state.household?.allowanceReliefYear ?? 0) === this.state.year) {
      this.showToast('本年已经补发过一房月例，明年再说。');
      return;
    }
    this.playRewardAd('allowance-relief', '广告未看完，月例没有补上。').then((ad) => {
      if (!ad.ok) return;
      const result = claimAllowanceRelief(this.state, memberId);
      if (!result.ok) {
        this.showToast(result.message);
        return;
      }
      this.persistState();
      this.reopenInPlace(() => {
        this.openAllowancePanel();
      });
      this.showToast(result.message);
    });
  }

  private resolveAllowanceFromUi(memberId: number, level: '俭' | '中' | '丰'): void {
    const result = resolveAllowanceChoice(this.state, memberId, level);
    if (!result.ok) {
      this.sfx('denied', 0.4);
      this.showToast(result.message);
      return;
    }
    this.persistState();
    // 调完一档不要把人踢回大宅地图：原地重开面板，剩下的家人可以接着调。
    this.reopenInPlace(() => {
      this.openAllowancePanel();
    });
    this.showToast(result.message);
  }

  /** P3-支线：合家议事面板（议程动作推进，一年一幕）。 */
  private openStoryPanel(): void {
    prepareHouseholdYear(this.state);
    const views = storylineCandidates(this.state);
    const active = views.filter((view) => view.started);
    if (!active.length) {
      this.showToast('还没有支线开篇；妻妾信任、子女教养与名分到了火候，故事会自己开启。');
      return;
    }
    this.openModalWithBack('合家议事', '家人们各自有心事。一人一年推进一幕，不占家事悬案。', () => this.openHouseholdMap());
    // 行动力用尽时要把「为什么按不动」写在最上面，否则玩家会在灰按钮上反复点。
    const exhausted = this.householdActionsExhausted();
    if (exhausted) {
      const h = this.state.household;
      this.modal?.add(this.text(
        40,
        this.modalContentTop + 6,
        `本年大宅行动已用尽（${h?.annualActions ?? 0}/${h?.maxAnnualActions ?? 0}），全局行动力 ${globalActionPowerOf(this.state)}；明年即可继续推进。`,
        11,
        C.amber,
      ).setWordWrapWidth(350, true));
    }
    let y = this.modalContentTop + 18;
    active.forEach((view) => {
      const status = view.ended
        ? `已终局（${view.ending ?? '结局已定'}）`
        : `第 ${view.step} 幕 · 下一幕：${view.nextLabel}`;
      // 姓名/身份/幕次一行放不下（实测「霍明曦 · 正室掌家｜第 2 幕 · 下一幕：共治」会直接压到
      // x=280 的「推进一幕」按钮上），这里收窄到 200 折行，按钮按标题实际高度居中。
      const head = this.text(40, y, `${view.name} · ${view.title}｜${status}`, 12, view.ended ? C.muted : C.ink, '700');
      head.setWordWrapWidth(200, true);
      head.setLineSpacing(2);
      this.modal?.add(head);
      const headHeight = Math.max(20, head.height);
      y += headHeight + 4;
      if (view.ended) {
        this.modal?.add(this.text(40, y, view.ending ? `终局「${view.ending}」已写入家族史。` : '支线故事已收束。', 12, C.muted));
        y += 26;
      } else if (!view.canAdvance) {
        this.modal?.add(this.text(40, y, view.need, 12, C.muted));
        y += 26;
      } else if (exhausted) {
        // 条件已满足、只是没行动力：换一句说明，不再画一个按不出结果的按钮。
        this.modal?.add(this.text(40, y, '条件已齐，只差行动力。', 12, C.muted));
        y += 26;
      } else if (view.step === 4) {
        const endings: Record<string, [string, string]> = {
          A: ['交印', '共治'], B: ['安分', '夺权'], C: ['承宗', '外放'], D: ['联姻', '自立'],
        };
        const pair = endings[view.line];
        this.modal?.add(this.button(120, y + 8, pair[0], () => this.resolveStoryFromUi(view.memberId, pair[0]), C.jade, 110, 40));
        this.modal?.add(this.button(250, y + 8, pair[1], () => this.resolveStoryFromUi(view.memberId, pair[1]), C.amber, 110, 40));
        // 说明文字原先写在 y+24，正好被按钮下沿压住；挪到按钮下方。
        this.modal?.add(this.text(40, y + 32, '终局抉择：选一条路，故事就此收束。', 11, C.amber));
        y += 58;
      } else {
        this.modal?.add(this.button(342, y - headHeight / 2 - 4, '推进一幕', () => this.resolveStoryFromUi(view.memberId), C.jade, 104, 34));
      }
    });
  }

  private resolveStoryFromUi(memberId: number, finalChoice?: string): void {
    const result = resolveStorylineAdvance(this.state, memberId, finalChoice);
    if (!result.ok) {
      this.sfx('denied', 0.4);
      this.showToast(result.message);
      return;
    }
    this.persistState();
    this.reopenInPlace(() => {
      this.openStoryPanel();
    });
    this.showToast(result.message);
  }

  /** P2-分家：分家立约面板（三方案，防软锁禁选）。 */
  private openSplitPanel(): void {
    prepareHouseholdYear(this.state);
    const household = this.state.household;
    const elderReady = household?.splitElderReady === true;
    const { stage, plans } = splitPlans(this.state, elderReady);
    if (stage !== 'ready') {
      this.showToast(stage === 'settled' ? '家业已分，这一代不再立约。' : '分家时机未到：需至少两位成年子嗣，且家宅压力积重或家主年过五旬。');
      return;
    }
    this.openModalWithBack('分家立约', '分家是一次性抉择：不是算账，是想清楚你要什么样的家族。', () => this.openHouseholdMap());
    let y = this.modalContentTop + 18;
    plans.forEach((plan) => {
      this.modal?.add(this.text(40, y, `${plan.label}`, 14, plan.disabled ? C.muted : C.amber, '700'));
      y += 22;
      const detail = this.text(40, y, plan.disabled ? plan.reason : plan.detail, 12, plan.disabled ? C.muted : C.ink);
      detail.setWordWrapWidth(330, true);
      this.modal?.add(detail);
      y += Math.max(30, detail.height);
      if (plan.disabled) {
        // 禁用方案没有按钮，不要留按钮位，否则下方留一大片空白。
        y += 14;
        return;
      }
      // 正文末行到按钮中心留 34px（按钮半高 21 + 13px 空隙），避免视觉上贴字。
      y += 34;
      this.modal?.add(this.button(300, y, plan.id === 'branch' ? '挑一子分出去' : '立此约', () => {
        if (plan.id === 'branch') this.openBranchChildPick();
        else this.resolveSplitFromUi(plan.id);
      }, C.amber, 150, 42));
      y += 21 + 20;
    });
    // IAA：请族老主持分家，各房带走比例统一 −5%，本代一次。
    const cardY = Math.min(y + 10, FamilyScene.DESIGN_H - 138);
    this.modal?.add(this.add.rectangle(215, cardY + 34, 372, 68, C.panel, 0.94)
      .setStrokeStyle(1, elderReady ? C.jade : C.clay, 0.55));
    this.modal?.add(this.text(42, cardY + 7, '请族老主持分家', 14, elderReady ? C.jade : C.clay, '700'));
    const elderHint = this.text(
      42,
      cardY + 28,
      elderReady ? '族老已请到 · 各房少带 5%' : '看广告 · 各房少带 5%（本代一次）',
      12,
      elderReady ? C.jade : C.muted,
    );
    elderHint.setWordWrapWidth(250, true);
    this.modal?.add(elderHint);
    this.modal?.add(this.button(
      336,
      cardY + 34,
      elderReady ? '已请' : '去请',
      () => this.requestSplitElder(),
      elderReady ? C.jade : C.clay,
      80,
      32,
    ));
  }

  /** 分家 IAA：看完广告后置「族老已请」，本代只生效一次。 */
  private requestSplitElder(): void {
    const household = this.state.household;
    if (!household) return;
    if (household.splitElderReady === true) {
      this.showToast('族老已经请到了。');
      return;
    }
    this.playRewardAd('split-elder-arbitrate', '广告未看完，族老没有应下。').then((ad) => {
      if (!ad.ok) return;
      household.splitElderReady = true;
      this.persistState();
      this.reopenInPlace(() => {
        this.openSplitPanel();
      });
      this.showToast('族老应下了：各房带走比例统一 −5%。');
    });
  }

  /** branch 方案：挑一名成年子分出去。 */
  private openBranchChildPick(): void {
    const currentHead = this.state.currentHeadId;
    const sons = this.state.members.filter((m) => m.gender === '男' && m.age >= this.state.adultAge
      && !m.departed && !m.inPalace && currentHead != null && m.parentsIds?.includes(currentHead));
    this.openModalWithBack('挑一子分出去', '选定一子携其生母另起炉灶。', () => this.openSplitPanel());
    let y = this.modalContentTop + 18;
    const elder = this.state.household?.splitElderReady === true;
    sons.forEach((son) => {
      // 独宠/夺权连锁之子要多带 10% 家财，逐个算余额，避免点下去才被拒。
      const kept = branchKeptSilver(this.state, son.id, elder);
      const blocked = kept < 100;
      this.modal?.add(this.text(40, y, `${son.name} · ${son.age}岁（${son.division === '闲置' ? '未任事' : son.division}）`, 13, blocked ? C.muted : C.ink, '700'));
      if (blocked) {
        this.modal?.add(this.text(40, y + 18, `分出后主家只剩 ${Math.max(0, kept)} 银，不足 100 银。`, 12, C.muted));
      } else {
        this.modal?.add(this.button(300, y - 4, '分出去', () => this.resolveSplitFromUi('branch', son.id), C.amber, 90, 36));
      }
      y += blocked ? 56 : 46;
    });
    if (!sons.length) this.modal?.add(this.text(40, y, '没有可在世的成年子嗣可分。', 13, C.muted));
  }

  private resolveSplitFromUi(choiceId: 'eldest' | 'equal' | 'branch', branchChildId?: number): void {
    const elder = this.state.household?.splitElderReady === true;
    const result = resolveSplitChoice(this.state, choiceId, branchChildId, elder);
    if (!result.ok) {
      this.sfx('denied', 0.4);
      this.showToast(result.message);
      return;
    }
    this.persistState();
    this.reopenInPlace(() => {
      this.openHouseholdMap();
    });
    this.showToast(result.message);
  }

  /** P2-分家：旁支往来面板（供奉/关系/召回流）。 */
  private openBranchPanel(): void {
    prepareHouseholdYear(this.state);
    const branches = this.state.household?.branchFamilies ?? [];
    if (!branches.length) {
      this.showToast('家族还没有分出去的旁支。');
      return;
    }
    this.openModalWithBack('旁支往来', '分出去的一脉仍是族人：供奉、走动、必要时召回流。', () => this.openHouseholdMap());
    let y = this.modalContentTop + 18;
    branches.forEach((branch) => {
      const canRecall = branch.relation >= 70 && (branch.lastRecallYear == null || this.state.year - branch.lastRecallYear >= 10);
      this.modal?.add(this.text(40, y, `「${branch.name}」 · 供奉 ${branch.tributeRate}% · 关系 ${branch.relation}`, 13, C.ink, '700'));
      y += 24;
      this.modal?.add(this.text(40, y, `第 ${branch.foundedYear} 年分出 · 在册 ${branch.members.length} 人${branch.lastRecallYear != null ? ` · 上次召回 ${branch.lastRecallYear}` : ''}`, 12, C.muted));
      y += 22;
      if (canRecall) {
        this.modal?.add(this.button(300, y, '召回流（每十年一次）', () => this.resolveRecallFromUi(branch.id), C.amber, 170, 40));
        y += 48;
      } else {
        this.modal?.add(this.text(40, y, branch.relation < 70 ? `关系不足 70，尚不愿归附（${branch.relation}）。` : '十年之期未到，尚不能召回流。', 12, C.muted));
        y += 26;
      }
    });
  }

  private resolveRecallFromUi(branchId: number): void {
    const result = resolveBranchRecall(this.state, branchId);
    if (!result.ok) {
      this.sfx('denied', 0.4);
      this.showToast(result.message);
      return;
    }
    this.persistState();
    this.reopenInPlace(() => {
      this.openBranchPanel();
    });
    this.showToast(result.message);
  }

  /** 议程动作「延请西席」：25 银请先生进府，聘期 3 年，期间 6-14 岁孩子教养每年 +4。 */
  private resolveTutorFromUi(): void {
    const result = resolveTutorChoice(this.state);
    if (!result.ok) {
      this.sfx('denied', 0.4);
      this.showToast(result.message);
      return;
    }
    this.persistState();
    this.reopenInPlace(() => {
      this.openHouseholdMap();
    });
    this.showToast(result.message);
  }

  /** 议程动作「亲自考课」：列出承教幼子，选一人 +4 教养，占 1 点大宅行动。 */
  private openExamTutorPanel(): void {
    prepareHouseholdYear(this.state);
    const pupils = upbringingChildren(this.state);
    if (!pupils.length) {
      this.showToast('现在没有 6-14 岁的承教幼子可以考课。');
      return;
    }
    this.openModalWithBack('亲自考课', '考课一次 +4 教养、占 1 点大宅行动；文才不足 40 的孩子考砸了会多记一笔怨气。', () => this.openHouseholdNode('书房'));
    let y = this.modalContentTop + 18;
    pupils.forEach((child) => {
      this.modal?.add(this.text(40, y, `${child.name} · 教养 ${child.upbringing ?? 0}/100`, 13, C.ink, '700'));
      this.modal?.add(this.button(280, y, '考课', () => this.resolveExamTutorFromUi(child.id), C.jade, 84, 36));
      y += 48;
    });
  }

  private resolveExamTutorFromUi(memberId: number): void {
    const result = resolveExamTutorChoice(this.state, memberId);
    if (!result.ok) {
      this.sfx('denied', 0.4);
      this.showToast(result.message);
      return;
    }
    this.persistState();
    this.reopenInPlace(() => {
      this.openHouseholdNode('书房');
    });
    this.showToast(result.message);
  }

  private openHouseholdNode(node: HouseholdNodeId): void {
    this.notePage(`openHouseholdNode(${String(node)})`, () => this.openHouseholdNode(node));
    prepareHouseholdYear(this.state);
    // 节点页的直接父级是大宅地图，不是大宅地图的父级大地图。
    // 大宅地图本身的 modalBackAction 指向大地图，因此这里必须在 openModal
    // 前覆盖为“大宅地图”，否则顶部返回会越级返回大地图。
    this.openModal(node, householdNodeStatus(this.state, node));
    this.modalBackAction = () => this.openHouseholdMap();
    this.modalBackAction = () => this.openHouseholdMap();
    const event = householdEvent(this.state);
    if (event?.node === node) {
      this.modal?.add(this.text(40, this.modalContentTop + 22, '本处有一桩需要家主裁量的家事。', 14, C.amber, '700'));
      this.modal?.add(this.button(215, this.modalContentTop + 84, '查看家事', () => this.openHouseholdEvent(), C.amber, 230, 48));
      return;
    }
    if (event) {
      const notice = this.text(40, this.modalContentTop + 22, `当前家事在「${event.node}」，应先处理悬案。`, 15, C.ink);
      notice.setWordWrapWidth(350, true);
      this.modal?.add(notice);
      this.modal?.add(this.button(215, this.modalContentTop + 98, `前往${event.node}`, () => this.openHouseholdEvent(), C.amber, 230, 48));
      return;
    }
    const body = this.text(40, this.modalContentTop + 22, '本年此处没有悬案家事。成员之间的信任、怨气与结盟仍会在年度结算时留下变化。', 15, C.ink);
    body.setWordWrapWidth(350, true);
    this.modal?.add(body);
    // 红点点在哪一间，点进去就必须能办哪一间的事：
    // 以前这里一律只写「没有家事」，玩家从亮着红点的花园/偏厅进来却无处下手，会以为红点坏了。
    const nodeTodoY = this.modalContentTop + 74;
    const advancable = node === '花园/偏厅'
      ? storylineCandidates(this.state).filter((view) => view.started && view.canAdvance)
      : [];
    if (node === '花园/偏厅' && this.hasStorylineAdvance() && advancable.length > 0) {
      this.modal?.add(this.text(
        40,
        nodeTodoY,
        `合家议事还有 ${advancable.length} 幕可推进：${advancable.map((view) => `${view.name}·${view.title}`).join('、')}`,
        13,
        C.amber,
        '700',
      ).setWordWrapWidth(350, true));
      this.modal?.add(this.button(215, nodeTodoY + 52, '去合家议事', () => this.openStoryPanel(), C.amber, 230, 46));
      return;
    }
    if (node === '内库' && this.hasAllowanceReliefTodo()) {
      this.modal?.add(this.text(40, nodeTodoY, '账上还有人怨气未平，这一年可以补发一次月例。', 13, C.amber, '700'));
      this.modal?.add(this.button(215, nodeTodoY + 46, '去补发月例', () => this.openAllowancePanel(), C.amber, 230, 46));
      return;
    }
    if (node === '正院' && this.state.household?.splitStage === 'ready') {
      this.modal?.add(this.text(40, nodeTodoY, '分家契约已经议定，只等家主落笔。', 13, C.amber, '700'));
      this.modal?.add(this.button(215, nodeTodoY + 46, '去立分家契约', () => this.openSplitPanel(), C.amber, 230, 46));
      return;
    }
    if (node === '书房') {
      const tutorUntil = this.state.household?.tutorUntilYear ?? 0;
      const tutorActive = tutorUntil >= this.state.year;
      const pupils = upbringingChildren(this.state);
      this.modal?.add(this.button(
        215,
        this.modalContentTop + 96,
        tutorActive ? `西席在聘（教读至第 ${tutorUntil} 年）` : '延请西席（25 银 · 聘 3 年）',
        () => this.resolveTutorFromUi(),
        tutorActive ? C.panelRaised : C.amber,
        240,
        46,
      ));
      this.modal?.add(this.button(
        215,
        this.modalContentTop + 156,
        '亲自考课（+4 教养 · 1 行动）',
        () => this.openExamTutorPanel(),
        C.jade,
        240,
        46,
      ));
      if (pupils.length) {
        this.modal?.add(this.text(40, this.modalContentTop + 216, `承教幼子：${pupils.map((child) => `${child.name}（${child.upbringing ?? 0}）`).join('、')}`, 13, C.muted));
      }
    }
  }

  private openHouseholdEvent(): void {
    prepareHouseholdYear(this.state);
    const event = householdEvent(this.state);
    if (!event) {
      this.openHouseholdMap();
      return;
    }
    this.openModalWithBack(
      event.title,
      event.body,
      () => this.openHouseholdNode(event.node),
    );
    let y = this.modalContentTop + 18;
    event.choices.forEach((choice) => {
      const detail = this.text(40, y, choice.detail, 13, C.muted);
      detail.setWordWrapWidth(350, true);
      this.modal?.add(detail);
      y += Math.max(30, detail.height) + 12;
      const unaffordable = (choice.silverCost ?? 0) > this.state.silver;
      const label = choice.silverCost
        ? `${choice.label} · ${choice.silverCost}银${unaffordable ? ' · 内库不足' : ''}`
        : choice.label;
      this.modal?.add(this.button(215, y + 22, label, () => {
        this.resolveHouseholdChoiceFromUi(choice.id);
      }, unaffordable ? C.panelRaised : C.amber, 300, 44));
      y += 68;
    });
  }

  private resolveHouseholdChoiceFromUi(choiceId: string): void {
    const result = resolveHouseholdChoice(this.state, choiceId);
    if (!result.ok) {
      this.sfx('denied', 0.4);
      this.showToast(result.message);
      return;
    }
    this.persistState();
    this.reopenInPlace(() => {
      this.openHouseholdMap();
    });
    this.showToast(result.message);
  }

  private openHouseholdReport(): void {
    prepareHouseholdYear(this.state);
    const household = this.state.household!;
    const report = this.beginStyledReport(
      '后宅报告',
      `第${this.state.year}年 · ${householdSummary(this.state)}`,
      () => this.openHouseholdMap(),
    );
    report.addSection('◆ 家宅总览');
    report.addLine(`当前状态：${householdPressureLabel(household.householdPressure)} · 和气 ${household.harmony} · 压力 ${household.householdPressure}`, 14, C.ink, 16, '700');
    report.addLine(`年度处置：${household.annualActions}/${household.maxAnnualActions} · 全局可支配 ${globalActionPowerOf(this.state)} 点`, 14, C.jade, 16, '700');
    report.addLine(household.lastReport, 13, C.muted);
    report.addSection('◆ 治理指标');
    report.addMeter('和气', household.harmony, 100, C.jade);
    report.addMeter('家宅压力', household.householdPressure, 100, C.clay);
    report.addMeter('治理权威', household.managementAuthority, 100, C.amber);
    report.addSection('◆ 家学四道');
    STYLE_KEYS.forEach((key) => {
      const level = styleLevelOf(this.state, key);
      const points = stylePointsOf(this.state, key);
      // 进度条只显示 120/300 时玩家不知道下一级还差多少，直接把门槛写进标题。
      const nextLevelPoints = Math.min(STYLE_POINT_CAP, (level + 1) * STYLE_LEVEL_STEP);
      const remain = level >= 5 ? 0 : Math.max(0, nextLevelPoints - points);
      const levelLabel = level >= 5 ? `${key}（5 级 · 已满）` : `${key}（${level} 级 · 距 ${level + 1} 级还差 ${remain} 点）`;
      report.addMeter(levelLabel, points, STYLE_POINT_CAP, key === '诗礼' ? C.amber : key === '商贾' ? C.jade : key === '武勋' ? C.clay : C.ink);
      // 只显示进度条时玩家看不出收益，补一行「当前已生效 + 下一档解锁」。
      report.addLine(styleEffectSummary(this.state, key), 12, C.muted, 16, '400');
    });
    if ((household.petFavoredYears ?? 0) >= 1) {
      const favorite = household.petFavoredMemberId != null ? this.state.members.find((m) => m.id === household.petFavoredMemberId) : undefined;
      report.addLine(`独宠 ${favorite?.name ?? '某位妾室'} 已连续 ${household.petFavoredYears} 年${(household.petFavoredYears ?? 0) >= 5 ? '——其子分家可多分一成' : ''}`, 13, C.amber, 16, '700');
    }
    report.addSection('◆ 家内关系');
    const members = livingMembers(this.state)
      .filter((member) => member.householdRole === '正室' || member.householdRole === '妾室' || member.parentsIds?.includes(this.state.currentHeadId ?? -1))
      .slice(0, 12);
    if (members.length) {
      members.forEach((member) => {
        const relation = household.profiles[String(member.id)];
        const role = member.householdRole ?? (member.role === '正室' ? '正室' : '子女');
        report.addLine(
          `${member.name} · ${role}　信任 ${relation?.trust ?? 0} · 怨气 ${relation?.grievance ?? 0}`,
          13,
          (relation?.grievance ?? 0) >= 50 ? C.clay : C.ink,
        );
      });
    } else {
      report.addLine('当前没有登记在册的妻妾与直系子女关系。', 13, C.muted);
    }
    report.addSection('◆ 家事后续');
    if (household.pendingConsequences.length) {
      household.pendingConsequences.forEach((item) => report.addLine(`第${item.dueYear}年 · ${item.text}`, 13, C.muted));
    } else {
      report.addLine('暂无已登记的延迟家事后果。', 13, C.muted);
    }
    // P2-分家：旁支供奉与分家状态。
    report.addSection('◆ 分家与旁支');
    if (household.splitStage === 'none') {
      report.addLine(splitTriggered(this.state) ? '两位成年子嗣并立、家业渐重——分家立约的时机到了。' : '尚未到分家立约之时（需两位成年子嗣，且压力积重或家主年过五旬）。', 13, C.muted);
    } else if (household.splitStage === 'ready') {
      report.addLine('分家时机已至，可到大宅立约。', 13, C.amber);
    } else if (household.branchFamilies.length) {
      const totalTribute = household.branchFamilies.reduce((sum, branch) => sum + Math.floor((this.state.lastAnnualIncome ?? 0) * branch.tributeRate / 100), 0);
      report.addLine(`已分 ${household.branchFamilies.length} 门旁支：${household.branchFamilies.map((b) => `${b.name}（${b.relation}）`).join('、')}`, 13, C.muted);
      report.addLine(`本季供奉约 ${totalTribute} 银；G18「枝繁叶茂」需两门关系 ≥50 的旁支。`, 12, C.muted);
    }
    // P3-支线：进行中的连续剧进度。
    const storyViews = storylineCandidates(this.state).filter((view) => view.started);
    if (storyViews.length) {
      report.addSection('◆ 支线进展');
      storyViews.forEach((view) => {
        report.addLine(`${view.name} · ${view.title}｜${view.ended ? `终局（${view.ending ?? '已收束'}）` : `第 ${view.step} 幕 · 下一幕：${view.nextLabel}`}`, 13, view.ended ? C.muted : C.amber);
      });
    }
    report.addSection('◆ 本年纪事');
    const householdEvents = this.state.eventHistory
      .filter((entry) => entry.includes(`第${this.state.year}年`) && entry.includes('家事'))
      .slice(0, 4);
    (householdEvents.length ? householdEvents : ['本年尚未留下新的家宅纪事。'])
      .forEach((entry) => report.addLine(entry.replace(`第${this.state.year}年，`, ''), 13, C.muted));
    report.finish();
  }

  private teardownMap(): void {
    this.input.off('pointerdown', this.onMapPointerDown);
    this.input.off('pointermove', this.onMapPointerMove);
    this.input.off('pointerup', this.onMapPointerUp);
    this.mapPointers.clear();
    this.pendingMapClick = undefined;
    this.mapDragging = false;
    this.killTweensInTree(this.mapWorld);
    this.killTweensInTree(this.mapHotspotLayer);
    this.killTweensInTree(this.mapEncounterLayer);
    this.mapContainer = undefined;
    this.mapWorld = undefined;
    this.mapHotspotLayer = undefined;
    this.mapEncounterLayer = undefined;
    this.mapMaskShape?.destroy();
    this.mapMaskShape = undefined;
  }

  private openMapHub(hub: 'family' | 'marriage'): void {
    this.notePage(`openMapHub(${String(hub)})`, () => this.openMapHub(hub));
    this.sfx('tab', 0.4);
    if (hub === 'family') {
      this.openModal('祖祠', '祭祀、传承与家族记录');
      this.modalBackAction = undefined; // 返回交给历史栈：上一页或主界面
      // 中心页的子页必须回「祖祠」，不能越过它回大地图。
      const hub = (open: () => void) => () => {
        open();
        this.modalBackAction = () => this.openMapHub('family');
      };
      const items: Array<[string, () => void, number]> = [
        ['民俗', hub(() => this.openFestivalModal()), C.amber],
        ['继承', hub(() => this.openHeirModal()), C.jade],
        ['纪事', hub(() => this.openHistoryModal()), C.amber],
        ['家风', hub(() => this.openPolicyModal()), C.jade],
      ];
      items.forEach(([label, cb, color], i) => {
        this.modal?.add(this.button(215, 168 + i * 76, label, cb, color, 240, 54));
      });
    } else {
      this.openModal('大宅', '婚配说媒与族人分工');
      this.modalBackAction = undefined; // 返回交给历史栈：上一页或主界面
      const mLocked = !isSystemUnlocked(this.state, 'marriage');
      const hub = (open: () => void) => () => {
        open();
        this.modalBackAction = () => this.openMapHub('marriage');
      };
      const items: Array<[string, () => void, number, boolean]> = [
        ['婚配', hub(() => this.openMarriageModal()), C.jade, mLocked],
        ['分工', hub(() => this.openDivisionModal()), C.clay, false],
      ];
      items.forEach(([label, cb, color, locked], i) => {
        const btn = this.button(215, 175 + i * 76, label, () => {
          if (locked) {
            this.sfx('denied', 0.4);
            this.showToast('「婚配」尚未开启，待族人成年或天资卓异，自有媒人上门。');
            return;
          }
          cb();
        }, locked ? C.line : color, 240, 54);
        this.modal?.add(btn);
      });
    }
  }

  /**
   * 家族目标：目标链已经超过 18 条，单页排不下（会把末尾几条顶出屏幕）。
   * 这里按 9 条一页分页，底部给上/下页，保证每一条都能看到。
   */
  private openGoalsModal(page = 0): void {
    this.notePage(`openGoalsModal(${String(page)})`, () => this.openGoalsModal(page));
    this.openModal('家族目标', '顺着这条脉络，把家族一代代经营下去。');
    this.modalBackAction = undefined; // 返回交给历史栈：上一页或主界面
    const pageSize = 9;
    const pageCount = Math.max(1, Math.ceil(FAMILY_GOALS.length / pageSize));
    const safePage = Math.min(Math.max(0, Math.floor(page)), pageCount - 1);
    this.goalsPage = safePage;
    const slice = FAMILY_GOALS.slice(safePage * pageSize, safePage * pageSize + pageSize);
    const top = 122;
    const rowH = 48;
    const lastRowBottom = top + slice.length * rowH + 8;
    this.modal?.add(this.add.rectangle(215, (112 + lastRowBottom) / 2, 382, lastRowBottom - 112, C.panel, 0.62)
      .setStrokeStyle(1, C.line, 0.7));
    slice.forEach((goal, index) => {
      const y = top + index * rowH;
      const value = goal.progress(this.state);
      const done = value >= goal.target;
      const claimed = (this.state.familyGoalClaims ?? []).includes(goal.id);
      const shown = Math.max(0, Math.min(value, goal.target));
      this.modal?.add(this.add.circle(36, y + 21, 4, done ? C.jade : C.line, 0.9));
      this.modal?.add(this.add.rectangle(215, y + 21, 372, 42, done ? 0x22422f : C.panelRaised, done ? 0.85 : 0.5)
        .setStrokeStyle(1, done ? C.jade : C.line, done ? 0.8 : 0.45));
      this.modal?.add(this.text(50, y + 7, goal.desc, 14, done ? C.jade : C.ink, done ? '700' : '400'));
      this.modal?.add(this.text(386, y + 10, `${shown}/${goal.target}`, 12, done ? C.jade : C.muted, '700').setOrigin(1, 0));
      // 达成后把奖励写在行内，让玩家一眼看到「这条目标换来了什么」
      const rewardText = FamilyScene.goalRewardLabel(goal);
      if (rewardText) {
        this.modal?.add(this.text(
          50,
          y + 27,
          `${claimed ? '已授' : done ? '待发' : '奖励'} · ${rewardText}`,
          10,
          done ? C.amber : C.muted,
          '400',
        ));
      }
    });
    const doneCount = FAMILY_GOALS.filter((goal) => goal.progress(this.state) >= goal.target).length;
    const navTop = Math.min(lastRowBottom + 16, FamilyScene.DESIGN_H - 96);
    // 称号册入口：不管有没有翻页都保留，玩家要能随时回看已经拿到的家族称号
    const titleCount = this.state.familyTitles?.length ?? 0;
    this.modal?.add(this.button(
      215,
      navTop + 78,
      `称号册 ${titleCount}`,
      () => this.openFamilyTitlesModal(() => this.openGoalsModal(safePage)),
      titleCount > 0 ? C.violet : C.panelRaised,
      200,
      38,
    ));
    if (pageCount <= 1) return;
    // 翻页不进返回栈：先清掉 modalBackAction 再重建面板。
    const goto = (next: number) => {
      this.modalBackAction = undefined;
      this.openGoalsModal(next);
    };
    const prev = this.button(112, navTop + 34, '上一页', () => goto(safePage - 1), safePage > 0 ? C.panelRaised : C.line, 108, 36);
    const next = this.button(318, navTop + 34, '下一页', () => goto(safePage + 1), safePage < pageCount - 1 ? C.panelRaised : C.line, 108, 36);
    if (safePage <= 0) prev.setAlpha(0.42);
    if (safePage >= pageCount - 1) next.setAlpha(0.42);
    this.modal?.add([prev, next]);
    // 页码说明放在「列表底边」和「上一页/下一页」之间的空隙正中（竖向居中对齐），
    // 原来贴按钮顶边画，文字下缘会压进按钮框 10px（右对齐文字修正后由自动体检抓出来）。
    this.modal?.add(this.text(215, navTop - 2, `已成 ${doneCount}/${FAMILY_GOALS.length} · 第 ${safePage + 1}/${pageCount} 页`, 13, C.muted, '700').setOrigin(0.5, 0.5));
  }

  /** 家族目标的奖励摘要：目标列表和称号册共用同一套文案，避免两处口径不一致。 */
  private static goalRewardLabel(goal: typeof FAMILY_GOALS[number]): string {
    const reward = goal.reward;
    if (!reward) return '';
    const parts: string[] = [];
    if (reward.silver) parts.push(`银 ${reward.silver}`);
    if (reward.influence) parts.push(`势力 ${reward.influence}`);
    if (reward.title) parts.push(`称号「${reward.title}」`);
    return parts.join(' · ');
  }

  /** 称号册：回看家族目标一路授下来的称号，按授予年份倒序。 */
  private openFamilyTitlesModal(backAction: () => void = () => this.closeModal()): void {
    this.notePage('openFamilyTitlesModal()', () => this.openFamilyTitlesModal(backAction));
    const titles = [...(this.state.familyTitles ?? [])].sort((a, b) => b.year - a.year);
    const report = this.beginStyledReport(
      '家族称号册',
      titles.length
        ? `已得 ${titles.length} 个称号 · 每一个都是一段被兑现的家族目标`
        : '完成家族目标后，称号会记在这里',
      backAction,
    );
    report.addSection('◆ 已授称号');
    if (!titles.length) {
      report.addLine('还没有称号。打开「家族目标」，从第一条开始把家门立起来。', 13, C.muted);
    } else {
      titles.forEach((item) => {
        const goal = FAMILY_GOALS.find((entry) => entry.id === item.id);
        report.addLine(`第${item.year}年 · ${item.title}`, 15, C.amber, 8, '700');
        if (goal) report.addLine(goal.desc, 12, C.muted);
      });
    }
    const pending = FAMILY_GOALS.filter((goal) => goal.reward?.title
      && !(this.state.familyTitles ?? []).some((item) => item.id === goal.id));
    report.addSection('◆ 尚未到手');
    if (pending.length) {
      pending.slice(0, 8).forEach((goal) => {
        report.addLine(`待达成 · ${goal.reward!.title} ← ${goal.desc}`, 12, C.muted);
      });
    } else {
      report.addLine('所有带称号的家族目标都已到手。', 13, C.jade);
    }
    report.finish();
  }

  // 播放激励视频：真实容器走平台 SDK，开发环境走模拟遮罩；返回是否看完可发奖
  /**
   * 广告入口统一包装：先亮 loading，至少停留 1 秒（这 1 秒内的重复点击一律忽略），
   * 加载迟迟不返回才算超时。所有调用点都走这里，不需要各自处理防连点。
   */
  private async playRewardAd(placement: RewardPlacement, fallbackMessage = '广告未看完，奖励未发放。'): Promise<{ ok: boolean; message: string }> {
    // 上一次广告还没走完就再点：必须给出可见反馈。静默返回会让玩家以为按钮坏了，
    // 而且所有广告点位看起来都「点不动」。
    if (this.adPending) return { ok: false, message: '广告正在加载中，请稍候片刻。' };
    this.adPending = true;
    const startedAt = Date.now();
    this.showAdLoading();
    // 计时一律用真实时钟：原生广告盖住 WebView 时 Phaser 的场景时钟会跟着暂停，
    // 用场景计时器兜底会一起停走，adPending 卡住后后面所有广告都点不动。
    let timeoutTimer: number | undefined;
    try {
      const timeout = new Promise<{ ok: boolean; message: string }>((resolve) => {
        timeoutTimer = window.setTimeout(
          () => resolve({ ok: false, message: '广告响应超时，请稍后再试。' }),
          FamilyScene.AD_TIMEOUT_MS,
        );
      });
      // 广告 promise 万一 reject，绝不能让它把整个调用链抛穿：
      // 那样外层 .then 不再执行，玩家点了广告既没有奖励也没有任何提示。
      const adRequest = this.requestRewardAd(placement, fallbackMessage).catch(() => ({
        ok: false,
        message: '广告加载失败，请稍后再试。',
      }));
      const result = await Promise.race([adRequest, timeout]);
      const remaining = FamilyScene.AD_LOADING_MS - (Date.now() - startedAt);
      if (remaining > 0) await new Promise<void>((resolve) => { window.setTimeout(resolve, remaining); });
      return result;
    } finally {
      if (timeoutTimer !== undefined) window.clearTimeout(timeoutTimer);
      this.adPending = false;
      this.hideAdLoading();
    }
  }

  /** 全屏 loading：挡住重复点击，也告诉玩家点了有反应。 */
  private showAdLoading(): void {
    this.hideAdLoading();
    const centerX = FamilyScene.DESIGN_W / 2;
    const centerY = FamilyScene.DESIGN_H / 2;
    const overlay = this.add.container(0, 0).setDepth(55);
    const veil = this.fullScreenFill(0x000000, 0.45).setInteractive();
    const plate = this.add.rectangle(centerX, centerY - 8, 250, 134, C.panel, 0.96)
      .setStrokeStyle(1.5, C.amber, 0.85);
    const spinner = this.add.text(centerX, centerY - 36, '◜', {
      fontFamily: 'sans-serif',
      fontSize: '30px',
      color: this.color(C.amber),
      fontStyle: 'bold',
    }).setOrigin(0.5);
    const label = this.text(centerX, centerY + 12, '广告加载中…', 15, C.ink, '700').setOrigin(0.5);
    const hint = this.text(centerX, centerY + 38, '稍候片刻，加载完成自动播放', 11, C.muted).setOrigin(0.5);
    this.adSpinner = spinner;
    this.tweens.add({ targets: spinner, angle: 360, duration: 900, repeat: -1 });
    overlay.add([veil, plate, spinner, label, hint]);
    this.mountRoot(overlay);
    this.adLoadingOverlay = overlay;
  }

  private hideAdLoading(): void {
    if (this.adSpinner) {
      this.tweens.killTweensOf(this.adSpinner);
      this.adSpinner = undefined;
    }
    this.adLoadingOverlay?.destroy(true);
    this.adLoadingOverlay = undefined;
  }

  private requestRewardAd(placement: RewardPlacement, fallbackMessage = '广告未看完，奖励未发放。'): Promise<{ ok: boolean; message: string }> {
    // 开发环境才有模拟广告：整段在构建时是死分支，连模块一起被裁掉，不进生产包
    if (import.meta.env.DEV) {
      return showNativeRewardAd(placement).then((result) => (result.ok
        ? result
        : import('../services/devMockRewardAd')
          .then((mod) => mod.runDevMockRewardAd(this.devMockAdHost(), placement))
          .then((ok) => ({ ok, message: ok ? '' : fallbackMessage }))));
    }
    return showNativeRewardAd(placement).then((result) => ({
      ok: result.ok,
      // 平台失败原因优先（「请在 App 内观看广告」「暂无可用广告」等），其次才用各点位的兜底文案
      message: result.message || fallbackMessage,
    }));
  }

  /** 开发环境模拟广告需要的宿主接口。 */
  private devMockAdHost(): DevMockAdHost {
    return {
      add: this.add,
      tweens: this.tweens,
      text: (x, y, content, size, color, weight) => this.text(x, y, content, size, color, weight),
      button: (x, y, label, onClick, color, width, height) => this.button(x, y, label, onClick, color, width, height),
      mount: (obj) => this.mountRoot(obj),
      colors: C,
    };
  }

  private handleUnaffordableChoice(choice: EventChoice): void {
    // 需要药材却不足：可选看激励广告求一份应急药材（IAA，不强插）
    if ((choice.medicine ?? 0) < 0 && this.state.medicine < Math.abs(choice.medicine as number)) {
      this.openAdMedicineGuide();
      return;
    }
    this.sfx('denied', 0.4);
    this.showToast('资源不足，无法选择此项。');
  }

  /** 日用补贴：家事簿固定栏位的激励视频，每年一次，看完即到账。 */
  private claimDailySubsidyByAd(): void {
    if (dailySubsidyRemaining(this.state) <= 0) {
      this.showToast('本年的日用补贴已经领完了，明年再来。');
      return;
    }
    this.playRewardAd('daily-subsidy', '广告未看完，补贴未到账。').then((ad) => {
      if (!ad.ok) { this.showToast(ad.message); return; }
      const result = claimDailySubsidy(this.state);
      if (!result.ok) { this.showToast(result.message); return; }
      this.sfx('gain', 0.5);
      this.persistState();
      this.renderContent();
      this.showToast(result.message);
    });
  }

  /** 产业投资券：奖励只进入下一笔本金，不会直接增加可自由支出的银钱。 */
  private claimInvestmentCreditWithAd(): void {
    if (!investmentAdCreditAvailable(this.state)) {
      const credit = Math.max(0, Math.floor(this.state.investmentAdCredit ?? 0));
      this.showToast(credit > 0 ? `先用完手上的 ${credit} 银投资券。` : '本年投资券已经领取过了，明年再来。');
      return;
    }
    this.playRewardAd('investment-credit', '广告未看完，投资券未到账。').then((ad) => {
      if (!ad.ok) { this.showToast(ad.message); return; }
      const result = claimInvestmentAdCredit(this.state);
      if (!result.ok) { this.showToast(result.message); return; }
      this.sfx('gain', 0.5);
      this.persistState();
      this.refreshInvestmentModal();
      this.showToast(result.message);
    });
  }

  /** 大地图统一入口：看完激励视频后获得可跨系统支配的全局行动力。 */
  private claimGlobalActionWithAd(): void {
    if (globalActionPowerOf(this.state) + GLOBAL_ACTION_REWARD > GLOBAL_ACTION_CAP) {
      this.showToast(`全局行动力需要先降到 ${GLOBAL_ACTION_CAP - GLOBAL_ACTION_REWARD} 点或以下，才能完整领取 ${GLOBAL_ACTION_REWARD} 点。`);
      return;
    }
    this.playRewardAd('global-action', '广告未看完，全局行动力未到账。').then((ad) => {
      if (!ad.ok) {
        this.showToast(ad.message);
        return;
      }
      const result = claimGlobalActionByAd(this.state);
      if (!result.ok) {
        this.showToast(result.message);
        return;
      }
      this.sfx('gain', 0.5);
      this.persistState();
      this.closeModal();
      this.renderContent();
      this.openRealmMap();
      this.showToast(result.message);
    });
  }

  /**
   * 远行驿站：看完激励视频补 1 点家主亲自远行动力。
   * 发奖统一交给数据层的 claimTravelActionByAd（满 3 点 / 本年已领都会拒绝），
   * 这里只负责广告与刷新界面，避免界面和数据两套规则打架。
   */
  private claimTravelActionWithAd(): void {
    // 广告播放前先按数据层的同一条规则拦一次：满 3 点 / 本年已领都直接给文案，不播广告。
    // 这里只读文案，不调用发奖函数，避免「提示失败却已经发了奖」。
    if (this.state.travelActions >= 3) {
      this.showToast('本年家主行动力已经满了。');
      return;
    }
    if (travelActionAdRemaining(this.state) <= 0) {
      this.showToast('本年的行动力补充已经用过了，明年再来。');
      return;
    }
    this.playRewardAd('travel-action', '广告未看完，远行动力未到账。').then((ad) => {
      if (!ad.ok) {
        this.showToast(ad.message);
        return;
      }
      const result = claimTravelActionByAd(this.state);
      if (!result.ok) {
        this.showToast(result.message);
        return;
      }
      this.sfx('gain', 0.5);
      this.persistState();
      this.openExpeditionModal();
      this.showToast(result.message);
    });
  }

  private openAdMedicineGuide(): void {
    this.notePage(`openAdMedicineGuide()`, () => this.openAdMedicineGuide());
    const pendingEventId = this.state.pendingEvent;
    this.openModal('应急无药', '眼下药材告罄，是否看一段激励广告，求取一份应急药材？');
    this.modalBackAction = () => this.renderContent();
    this.modal?.add(this.button(140, 188, '看广告求药', () => {
      this.closeModal();
      this.playRewardAd('emergency-medicine', '广告未看完，未获得药材。').then((ad) => {
        if (!ad.ok) { this.showToast(ad.message); return; }
        if (pendingEventId && this.state.pendingEvent !== pendingEventId) {
          this.showToast('家事状态已变化，药材未发放。');
          return;
        }
        this.state.medicine += 1;
        this.sfx('gain', 0.5);
        this.persistState();
        this.showToast('获得一份应急药材，可再行开药救治。');
        if (pendingEventId && this.state.pendingEvent === pendingEventId) this.openEventProcessing(pendingEventId);
        else this.renderContent();
      });
    }, C.jade, 150, 44));
    this.modal?.add(this.button(290, 188, '取消', () => { this.closeModal(); this.renderContent(); }, C.amber, 120, 44));
  }

  private openMemberModal(memberId: number): void {
    this.notePage(`openMemberModal(${String(memberId)})`, () => this.openMemberModal(memberId));
    const member = getMember(this.state, memberId);
    if (!member) return;
    const pKey = this.portraitKey(member);
    const portraitKey = this.portraitAssetKey(pKey);
    const anomalyKey = `anomaly-badge-${anomalyBadgeIndex(member.anomaly ?? null)}`;
    if (!this.hasAsset(portraitKey) || !this.hasAsset(anomalyKey)) {
      this.ensureAssets([portraitKey, anomalyKey], () => this.openMemberModal(memberId));
      return;
    }
    if (this.shouldShowTutorial() && this.state.tutorialStep === 1) {
      this.state.tutorialStep = 2;
      this.persistState();
    }
    this.openModal(member.name, `${member.householdRole ?? member.role} · ${member.age}岁 · ${member.gender}`);
    this.modalBackAction = () => this.openMemberModal(memberId);
    const panelTop = 112;
    const panelBottom = FamilyScene.DESIGN_H - 32;
    this.modal?.add(this.add.rectangle(215, (panelTop + panelBottom) / 2, 382, panelBottom - panelTop, C.panel, 0.78)
      .setStrokeStyle(1, C.line, 0.8));
    this.modal?.add(this.add.rectangle(40, panelTop + 3, 120, 2, C.clay, 0.9).setOrigin(0, 0.5));

    const portraitX = 305;
    const portraitY = 250;
    const portraitWidth = 200;
    const portraitHeight = 290;
    const portraitFrame = this.add.graphics();
    portraitFrame.fillStyle(0x0b1715, 0.94);
    portraitFrame.fillRoundedRect(portraitX - portraitWidth / 2, portraitY - portraitHeight / 2, portraitWidth, portraitHeight, 10);
    portraitFrame.lineStyle(1.5, C.amber, 0.78);
    portraitFrame.strokeRoundedRect(portraitX - portraitWidth / 2, portraitY - portraitHeight / 2, portraitWidth, portraitHeight, 10);
    portraitFrame.lineStyle(1, C.jade, 0.28);
    portraitFrame.strokeRoundedRect(portraitX - portraitWidth / 2 + 7, portraitY - portraitHeight / 2 + 7, portraitWidth - 14, portraitHeight - 14, 7);
    this.modal?.add(portraitFrame);
    const portraitImage = this.add.image(portraitX, portraitY, portraitKey).setOrigin(0.5);
    const portraitSource = this.textures.get(portraitKey).getSourceImage() as HTMLImageElement;
    const portraitScale = Math.min(
      (portraitWidth - 14) / portraitSource.width,
      (portraitHeight - 14) / portraitSource.height,
    );
    portraitImage.setDisplaySize(portraitSource.width * portraitScale, portraitSource.height * portraitScale);
    this.modal?.add(portraitImage);

    const sickNow = member.alive && member.sickUntilYear === this.state.year;
    const headStatus = member.departed ? (member.departReason === '遗弃' ? `遗弃 · 第${member.departYear ?? '?'}年被送出族门` : `离族 · 第${member.departYear ?? '?'}年外出谋生`)
      : !member.alive ? `已故 · 第${member.deathYear ?? '?'}年`
      : sickNow ? ((member.sickSeverity ?? 0) >= 2 ? '在世 · 重病' : '在世 · 抱恙')
      : '在世';
    this.modal?.add(this.text(40, 132, headStatus, 13, member.alive && !sickNow && !member.departed ? C.jade : C.clay, '700'));

    this.modal?.add(this.text(40, 160, '六维禀赋', 12, C.amber, '700'));
    const attrs: Array<[string, number]> = [
      ['天资', member.talent], ['体魄', member.vitality], ['品行', member.morality],
      ['文才', member.culture], ['武力', member.martial], ['谋略', member.insight],
    ];
    attrs.forEach(([label, val], i) => {
      const yy = 186 + i * 19;
      this.modal?.add(this.text(42, yy, label, 13, C.muted));
      this.modal?.add(this.text(94, yy, String(val), 13, qualityColor(val), '700'));
    });
    // 教养进度条（P0-子女）：6-14 岁孩子显示每年成长预览，成年后定格显示。
    const inUpbringing = member.alive && !member.departed && upbringingChildren(this.state).some((child) => child.id === member.id);
    // 六维最后一格在 186 + 5*19 = 281 处，教养条落在 300；成年后没有教养条时要接回原本的 318，
    // 否则空缺会让「分工」直接压在上一条属性上。
    let detailCursor = 318;
    if (inUpbringing) {
      const upbringingY = 186 + 6 * 19;
      // 文字行：左「教养 +N/年」，右「当前值/100」，两者不抢中间空位（实测间距 69px 不重叠）。
      this.modal?.add(this.text(42, upbringingY, `教养 +${upbringingYearGain(this.state, member)}/年`, 11, C.muted));
      this.modal?.add(this.text(207, upbringingY, `${member.upbringing ?? 0}/100`, 11, C.amber, '700').setOrigin(1, 0));
      // 进度条单独占下一行（42–207 全宽）：和文字同排时 42% 的条会顶到「+N/年」与数值上。
      const barY = upbringingY + 20;
      const barLeft = 42;
      const barWidth = 165;
      const ratio = Math.max(0, Math.min(1, (member.upbringing ?? 0) / 100));
      this.modal?.add(this.add.rectangle(barLeft + barWidth / 2, barY, barWidth, 8, C.panelRaised, 0.9));
      // 填充条从左端起算：以条心为原点画，42% 会看成 84%。
      this.modal?.add(this.add.rectangle(barLeft + (barWidth * ratio) / 2, barY, barWidth * ratio, 8, C.jade, 0.95).setOrigin(0.5, 0.5));
      this.modal?.add(this.add.rectangle(barLeft + barWidth / 2, barY, barWidth, 8, C.line, 0.5).setStrokeStyle(1, C.line, 0.4));
      // 教养条自身占一行，下面的「分工」必须再让出一行，避免两行字叠在一起。
      detailCursor = upbringingY + 28;
    }

    let y2 = detailCursor;
    this.modal?.add(this.text(40, y2, `分工：${member.division}`, 13, C.muted)); y2 += 22;
    const statusLine = member.inPalace ? `入宫：${member.palaceRank}`
      : member.officialRank ? `官职：${member.officialRank}${member.retired ? ' · 已退休' : ''}`
      : member.spouseId ? `婚配：${getMember(this.state, member.spouseId)?.name ?? '已婚'}` : '婚配：待定';
    this.modal?.add(this.text(40, y2, `${member.householdRole ? `身份：${member.householdRole} · ` : ''}${statusLine}`, 13, C.muted)); y2 += 24;
    // P1-宅斗：妻妾/正室详情显示「宠爱/信任/怨气」三行与盟友（后端档案同源）。
    // 打开详情前先同步档案，保证开局首年（尚未年度结算）也能看到三行。
    if (member.householdRole === '妾室' || member.householdRole === '正室') {
      syncHouseholdProfiles(this.state);
    }
    const householdRel = this.state.household?.profiles[String(member.id)];
    if (householdRel && (member.householdRole === '妾室' || member.householdRole === '正室')) {
      const allyNames = householdRel.allianceIds
        .map((id) => getMember(this.state, id)?.name)
        .filter(Boolean)
        .join('、');
      this.modal?.add(this.text(40, y2, `宠爱 ${householdRel.affection} · 信任 ${householdRel.trust} · 怨气 ${householdRel.grievance}${allyNames ? ` · 盟友：${allyNames}` : ''}`, 12, (householdRel.grievance ?? 0) >= 50 ? C.clay : C.amber, '700')); y2 += 24;
    }
    const parents = (member.parentsIds ?? []).map((id) => getMember(this.state, id)?.name).filter(Boolean).join('、') || '族谱未载';
    const children = member.childrenIds.map((id) => getMember(this.state, id)?.name).filter(Boolean).join('、') || '暂无';
    const genLine = `第${member.generation}代${member.origin && member.origin !== '本族' ? ` · ${member.origin}` : ''}`;
    const lineageText = this.text(40, y2, `${genLine}\n父母：${parents}\n子女：${children}`, 12, C.muted);
    lineageText.setWordWrapWidth(165, true);
    lineageText.setLineSpacing(2);
    this.modal?.add(lineageText);
    const aKey = member.anomaly ?? null;
    const bi = anomalyBadgeIndex(aKey);
    // 异相恢复为详情大框同宽的横栏，居中放在立绘下方。
    // 高度按正文行数撑开：以前固定 78 高，长文案换到三行就会溢出卡片、压住下面的操作按钮。
    const cardBandTop = Math.max(431, y2 + lineageText.height + 14);
    const cardBandBottom = 524; // 给 540 的操作按钮行留出 16px 空隙
    const cardBand = Math.max(78, cardBandBottom - cardBandTop);
    const anomalyTitle = this.text(110, 0, aKey ?? '凡骨无表', 16, aKey ? C.amber : C.muted, '700');
    const anomalyDetail = this.text(110, 0, aKey ? ANOMALY_DEFS[aKey].detail : '无特异禀赋，按部就班', 14, C.muted);
    anomalyDetail.setWordWrapWidth(250, true);
    anomalyDetail.setLineSpacing(2);
    let anomalyCardHeight = 38 + anomalyDetail.height + 6;
    // 版面放不下时逐级缩字号，而不是把卡片顶出可用区间（按钮位置必须稳定）。
    let anomalyDetailFont = 14;
    while (anomalyCardHeight > cardBand && anomalyDetailFont > 11) {
      anomalyDetailFont -= 1;
      anomalyDetail.setFontSize(anomalyDetailFont);
      anomalyCardHeight = 38 + anomalyDetail.height + 6;
    }
    const cardHeight = Math.min(Math.max(78, anomalyCardHeight), cardBand);
    const cardY = cardBandTop + cardHeight / 2;
    this.modal?.add(this.add.rectangle(215, cardY, 352, cardHeight, C.panelRaised, 0.9)
      .setStrokeStyle(1, C.amber, 0.45));
    const badgeSize = Math.min(62, cardHeight - 16);
    this.modal?.add(this.add.image(66, cardY, `anomaly-badge-${bi}`).setDisplaySize(badgeSize, badgeSize));
    anomalyTitle.setPosition(110, cardBandTop + 12);
    anomalyDetail.setPosition(110, cardBandTop + 12 + anomalyTitle.height + 4);
    this.modal?.add(anomalyTitle);
    this.modal?.add(anomalyDetail);

    // 已故或已离族的族人只作族谱查阅，不再有可执行的操作
    if (!member.alive || member.departed) {
      this.addMemberRadarChart(315, panelBottom - 70, 40, attrs);
      if (this.shouldShowTutorial() && this.state.tutorialStep === 2) this.showOpeningTutorial(2);
      return;
    }
    const actions: Array<[string, () => void, number]> = [];
    if (member.unnamed)
      actions.push(['为这个孩子赐名', () => this.openNewbornRename(member.id, () => this.openMemberModal(member.id)), C.jade]);
    actions.push(['安排分工', () => this.openDivisionChoice(member.id), C.jade]);
    // 科举只收男丁，女眷不显示科考入口
    if (member.gender === '男' && member.age >= this.state.adultAge && !member.examUsed && !member.inPalace)
      actions.push(['参加科举', () => this.openExamChoice(member.id), C.amber]);
    if (member.gender === '女' && member.age >= 18 && member.age <= 30 && !member.spouseId && member.role !== '正室' && !member.inPalace)
      actions.push(['参加选秀', () => this.openPalaceChoice(member.id), C.clay]);
    if (!member.spouseId && member.age >= this.state.adultAge && !member.inPalace)
      {
        const marriageState = marriageEligibility(this.state, member);
        actions.push([
          marriageState.ok ? '安排婚配' : '婚配暂缓',
          () => this.openMarriageFor(member.id),
          marriageState.ok ? C.jade : C.panelRaised,
        ]);
      }
    if (this.state.treasures.length)
      actions.push(['使用宝物', () => this.openTreasureChoice(member.id), C.amber]);
    if (successionCandidates(this.state).some((candidate) => candidate.id === member.id))
      actions.push(['立为继承', () => this.resolveHeir(member.id), C.amber]);
    if (member.age <= ABANDON_MAX_AGE)
      actions.push(['送走这个孩子', () => this.confirmAbandonChild(member.id), C.clay]);
    const actionStartY = 540;
    const actionRowGap = 52;
    actions.forEach(([label, cb, color], i) => {
      const x = i % 2 === 0 ? 125 : 305;
      const yy = actionStartY + Math.floor(i / 2) * actionRowGap;
      this.modal?.add(this.button(x, yy, label, cb, color, 150, 44));
    });

    // 每年产出放在按钮左下方，雷达图落在其右下方。
    // 不再把雷达图锚到面板最底部：长屏手机会把它推到首屏可视区外。
    // 数字与岁末结算共用 divisionAnnualGain，和实际发的奖励始终一致。
    const radarBottomPadding = 76; // 半径、标签与面板底边的安全空间
    let radarY = Math.min(panelBottom - radarBottomPadding, 720);
    if (member.age >= 4) {
      const gain = formatDivisionGain(divisionAnnualGain(this.state, member, member.division));
      const buttonRows = Math.max(1, Math.ceil(actions.length / 2));
      const lastButtonBottom = actionStartY + (buttonRows - 1) * actionRowGap + 22;
      const gainY = lastButtonBottom + 22;
      this.modal?.add(this.text(40, gainY, gain.headline, 15, member.division === '闲置' ? C.muted : C.jade, '700'));
      const gainDetail = this.text(40, gainY + 22, gain.detail, 15, C.muted);
      gainDetail.setWordWrapWidth(165, true);
      gainDetail.setLineSpacing(2);
      this.modal?.add(gainDetail);
      const chartAfterGainY = gainY + 50 + Math.min(gainDetail.height, 48);
      radarY = Math.min(panelBottom - radarBottomPadding, Math.max(700, chartAfterGainY));
    }
    this.addMemberRadarChart(315, radarY, 40, attrs);
    if (this.shouldShowTutorial() && this.state.tutorialStep === 2) this.showOpeningTutorial(2);
  }

  /** 在人物立绘下方画六维轮廓，所有标签只保留维度名，避免再次堆一串数字。 */
  private addMemberRadarChart(x: number, y: number, radius: number, attrs: Array<[string, number]>): void {
    // 图表是信息本体，不使用透明初始态或原点缩放，避免首屏/长屏时看起来像“消失”。
    const layer = this.add.container(0, 0);
    const chart = this.add.graphics();
    const maxValue = 120;
    const pointAt = (distance: number, index: number): { x: number; y: number } => {
      const angle = -Math.PI / 2 + index * (Math.PI / 3);
      return {
        x: x + Math.cos(angle) * distance,
        y: y + Math.sin(angle) * distance,
      };
    };
    const drawPolygon = (
      points: Array<{ x: number; y: number }>,
      fillColor: number,
      fillAlpha: number,
      lineColor: number,
      lineAlpha: number,
      lineWidth: number,
    ): void => {
      chart.fillStyle(fillColor, fillAlpha);
      chart.lineStyle(lineWidth, lineColor, lineAlpha);
      chart.beginPath();
      points.forEach((point, index) => {
        if (index === 0) chart.moveTo(point.x, point.y);
        else chart.lineTo(point.x, point.y);
      });
      chart.lineTo(points[0].x, points[0].y);
      chart.fillPath();
      chart.strokePath();
    };

    [1 / 3, 2 / 3, 1].forEach((scale) => {
      drawPolygon(
        attrs.map((_attribute, index) => pointAt(radius * scale, index)),
        C.panelRaised,
        scale === 1 ? 0.18 : 0.08,
        C.line,
        scale === 1 ? 0.72 : 0.45,
        1,
      );
    });
    attrs.forEach((_attribute, index) => {
      const endpoint = pointAt(radius, index);
      chart.lineStyle(1, C.line, 0.55);
      chart.beginPath();
      chart.moveTo(x, y);
      chart.lineTo(endpoint.x, endpoint.y);
      chart.strokePath();
    });

    const dataPoints = attrs.map(([, value], index) =>
      pointAt(radius * Phaser.Math.Clamp(value / maxValue, 0.08, 1), index));
    drawPolygon(dataPoints, C.jade, 0.22, C.jade, 0.95, 1.6);
    layer.add(chart);
    layer.add(this.add.circle(x, y, 2.5, C.amber, 0.9));
    attrs.forEach(([label], index) => {
      const labelPoint = pointAt(radius + 14, index);
      layer.add(this.text(labelPoint.x, labelPoint.y, label, 16, C.ink, '700').setOrigin(0.5));
    });
    this.modal?.add(layer);
  }

  /** 遗弃孩子：先讲清代价，再让孩子离族，这一步不能反悔。 */
  private confirmAbandonChild(memberId: number): void {
    const member = getMember(this.state, memberId);
    if (!member) return;
    this.openModal('送走孩子', `把「${member.name}」（${member.age}岁）送出族门：族谱上只留一行小字，家风却要付出代价——品行 -6、势力 -10、银钱 -15，且不能反悔。`);
    this.modalBackAction = () => this.openMemberModal(memberId);
    this.modal?.add(this.button(125, 260, '确认送走', () => {
      const result = abandonChild(this.state, memberId);
      this.sfx('denied', 0.4);
      this.closeModal();
      this.showToast(result.message);
      if (result.ok) this.persistState();
      this.renderContent();
    }, C.clay, 150, 48));
    this.modal?.add(this.button(305, 260, '再想想', () => {
      this.sfx('close', 0.42);
      this.openMemberModal(memberId);
    }, C.jade, 150, 48));
  }

  private openTreasureChoice(memberId: number): void {
    this.notePage(`openTreasureChoice(${String(memberId)})`, () => this.openTreasureChoice(memberId));
    const member = getMember(this.state, memberId);
    if (!member || !this.state.treasures.length) return;
    this.openModal('使用宝物', `${member.name} · 宝物会消耗并永久提升属性`);
    this.modalBackAction = () => this.openTreasureChoice(memberId);
    this.state.treasures.forEach((treasure, index) => {
      this.modal?.add(this.button(215, 170 + index * 68, treasure, () => {
        const result = useTreasure(this.state, memberId, index);
        this.closeModal();
        this.showToast(result.message);
        if (result.ok) this.persistState();
        this.renderContent();
      }, index % 2 ? C.amber : C.jade, 260, 48));
    });
  }

  private openGenealogyModal(page: number, onClose?: () => void): void {
    this.notePage(`openGenealogyModal(${String(page)})`, () => this.openGenealogyModal(page, onClose));
    if (!this.hasAsset('bg-genealogy')) {
      this.ensureAssets(['bg-genealogy'], () => this.openGenealogyModal(page, onClose));
      return;
    }
    this.sfx('genealogy', 0.45);
    // 副标题控制在单行内，视口上沿再下压 12px，避免谱系节点盖住说明文字
    this.openModal('完整族谱', '拖动查看 · 滚轮缩放 · 点击成员看详情', 'bg-genealogy', onClose);
    this.modalBackAction = () => this.openGenealogyModal(0);

    const viewport = { left: 24, top: 140, width: 382, height: 640 };
    const members = [...this.state.members].sort((a, b) => a.generation - b.generation || a.id - b.id);
    const minGeneration = members.length ? Math.min(...members.map((member) => member.generation)) : 1;
    const generations = new Map<number, FamilyMember[]>();
    members.forEach((member) => {
      const list = generations.get(member.generation) ?? [];
      list.push(member);
      generations.set(member.generation, list);
    });

    // 节点压缩到更适合移动端总览的尺寸；宽度仍给三字姓名和身份信息留出空间。
    const nodeWidth = 112;
    const nodeHeight = 46;
    const columnGap = 16;
    const generationGap = 94;
    const graphTop = viewport.top + 50;
    this.genealogyGraphTop = graphTop;
    const positions = new Map<number, { x: number; y: number }>();
    const generationPalette = [C.amber, 0x8fb9d7, C.violet, C.jade, C.clay, 0xd4a9a9];
    const generationColor = (generation: number): number => (
      generationPalette[(generation - minGeneration) % generationPalette.length]
    );

    generations.forEach((generationMembers, generation) => {
      const rowWidth = generationMembers.length * nodeWidth + Math.max(0, generationMembers.length - 1) * columnGap;
      const startX = 215 - rowWidth / 2 + nodeWidth / 2;
      const y = graphTop + (generation - minGeneration) * generationGap;
      generationMembers.forEach((member, index) => {
        positions.set(member.id, { x: startX + index * (nodeWidth + columnGap), y });
      });
    });
    const maxRowWidth = Math.max(
      nodeWidth,
      ...[...generations.values()].map((generationMembers) => (
        generationMembers.length * nodeWidth + Math.max(0, generationMembers.length - 1) * columnGap
      )),
    );
    // 宽的一代先缩到可视区附近，避免打开族谱时只能看见中间两个节点。
    this.genealogyFitScale = Phaser.Math.Clamp((viewport.width - 18) / maxRowWidth, 0.58, 1);

    this.genealogyMaskShape = this.add.graphics().setVisible(false);
    this.genealogyMaskShape.fillStyle(0xffffff, 1);
    this.genealogyMaskShape.fillRect(viewport.left * this.dpr, viewport.top * this.dpr, viewport.width * this.dpr, viewport.height * this.dpr);

    const graph = this.add.container(0, 0);
    this.genealogyGraph = graph;
    graph.setMask(this.genealogyMaskShape.createGeometryMask());

    const connections = this.add.graphics();
    // 先画婚姻横线，再画亲子折线；节点随后绘制，会自然遮住进入节点内部的线段。
    members.forEach((member) => {
      if (!member.spouseId || member.id >= member.spouseId) return;
      const memberPosition = positions.get(member.id);
      const spousePosition = positions.get(member.spouseId);
      if (!memberPosition || !spousePosition || Math.abs(spousePosition.y - memberPosition.y) >= 6) return;
      const left = Math.min(memberPosition.x, spousePosition.x);
      const right = Math.max(memberPosition.x, spousePosition.x);
      const lineStart = left + nodeWidth / 2;
      const lineEnd = right - nodeWidth / 2;
      if (lineEnd <= lineStart) return;
      connections.lineStyle(2, C.amber, 0.72);
      connections.lineBetween(lineStart, memberPosition.y, lineEnd, memberPosition.y);
      connections.fillStyle(C.amber, 0.82);
      connections.fillCircle((lineStart + lineEnd) / 2, memberPosition.y, 2.5);
    });
    members.forEach((member) => {
      const childPosition = positions.get(member.id);
      if (!childPosition) return;
      const parentPositions = (member.parentsIds ?? [])
        .map((parentId) => positions.get(parentId))
        .filter((position): position is { x: number; y: number } => Boolean(position));
      if (!parentPositions.length) return;
      const parentBottomY = Math.max(...parentPositions.map((position) => position.y + nodeHeight / 2));
      const childTopY = childPosition.y - nodeHeight / 2;
      const junctionY = parentBottomY + Math.max(8, (childTopY - parentBottomY) * 0.52);
      const minParentX = Math.min(...parentPositions.map((position) => position.x));
      const maxParentX = Math.max(...parentPositions.map((position) => position.x));
      connections.lineStyle(1.5, C.jade, 0.5);
      parentPositions.forEach((parentPosition) => {
        connections.lineBetween(parentPosition.x, parentPosition.y + nodeHeight / 2, parentPosition.x, junctionY);
      });
      connections.lineBetween(minParentX, junctionY, maxParentX, junctionY);
      connections.lineBetween((minParentX + maxParentX) / 2, junctionY, childPosition.x, junctionY);
      connections.lineBetween(childPosition.x, junctionY, childPosition.x, childTopY);
      connections.fillStyle(C.jade, 0.62);
      connections.fillCircle((minParentX + maxParentX) / 2, junctionY, 2.2);
    });
    graph.add(connections);

    // 世系标签数量固定（一代一个），一次建好，不参与下面的节点重建。
    generations.forEach((_generationMembers, generation) => {
      const rowY = graphTop + (generation - minGeneration) * generationGap;
      // 世系标签钉在可视区左沿：图谱变宽时会超出画布，按 graphLeft 定位会直接跑到屏幕外
      const generationTone = generationColor(generation);
      const generationLabel = this.text(viewport.left + 12, rowY - 36, `第 ${generation} 代`, 12, generationTone, '700');
      graph.add(generationLabel);
    });

    /**
     * 节点层按可视区间重建。族谱是唯一会一次性铺开全部族人的界面，
     * 后期几十上百人时全量建节点会瞬间造出几百张画布纹理（每个 Text 一张），
     * 手机上表现为打开族谱/拖动后长卡顿。这里只建视野上下各多一代的节点，
     * 拖动、缩放结束后再按新视野重建。
     */
    const nodesLayer = this.add.container(0, 0);
    graph.add(nodesLayer);
    const buildNodes = (): void => {
      if (!this.genealogyGraph) return;
      nodesLayer.removeAll(true);
      const scale = this.genealogyScale || 1;
      const localTop = (viewport.top - graph.y) / scale - generationGap;
      const localBottom = (viewport.top + viewport.height - graph.y) / scale + generationGap;
      const localLeft = (viewport.left - graph.x) / scale - nodeWidth * 2;
      const localRight = (viewport.left + viewport.width - graph.x) / scale + nodeWidth * 2;
      generations.forEach((generationMembers, generation) => {
        const rowY = graphTop + (generation - minGeneration) * generationGap;
        if (rowY + nodeHeight / 2 < localTop || rowY - nodeHeight / 2 > localBottom) return;
        const generationTone = generationColor(generation);
        generationMembers.forEach((member) => {
          const position = positions.get(member.id);
          if (!position) return;
          if (position.x + nodeWidth / 2 < localLeft || position.x - nodeWidth / 2 > localRight) return;
          const away = Boolean(member.departed);
          const statusColor = member.alive && !away ? (member.id === this.state.currentHeadId ? C.amber : C.jade) : C.muted;
          const genderColor = member.gender === '男' ? 0x8fc4e6 : 0xe1abc5;
          const node = this.add.container(position.x, position.y).setSize(nodeWidth, nodeHeight).setInteractive({ useHandCursor: true });
          const nodeBg = this.add.rectangle(0, 0, nodeWidth, nodeHeight, member.alive && !away ? C.panelRaised : C.panel, 0.97)
            .setStrokeStyle(1.5, generationTone, 0.88);
          const accent = this.add.rectangle(-nodeWidth / 2 + 5, 0, 4, nodeHeight - 10, statusColor, 0.95);
          const status = away
            ? (member.departReason === '遗弃' ? `遗弃 · 第${member.departYear ?? '?'}年送出` : `外流 · 第${member.departYear ?? '?'}年离族`)
            : member.alive ? `${member.role} · ${member.age}岁` : `已故 · 第${member.deathYear ?? '?'}年`;
          const name = this.add.text(-nodeWidth / 2 + 15, -18, member.name, {
            fontFamily: 'STKaiti, KaiTi, FZKai-Z03, SimSun, serif',
            fontSize: '13px',
            color: this.color(C.ink),
            fontStyle: 'bold',
            stroke: this.color(C.bg),
            strokeThickness: 2,
            resolution: this.textResolution,
          });
          const detail = this.add.text(-nodeWidth / 2 + 15, 7, status, {
            fontFamily: 'STKaiti, KaiTi, FZKai-Z03, SimSun, serif',
            fontSize: '11px',
            color: this.color(member.alive && !away ? C.muted : C.clay),
            resolution: this.textResolution,
          });
          detail.setWordWrapWidth(nodeWidth - 31, true);
          const genderBadge = this.add.circle(nodeWidth / 2 - 14, -nodeHeight / 2 + 12, 9, genderColor, 0.94)
            .setStrokeStyle(1, C.ink, 0.58);
          const genderText = this.add.text(nodeWidth / 2 - 14, -nodeHeight / 2 + 12, member.gender, {
            fontFamily: 'Noto Sans SC, Microsoft YaHei, sans-serif',
            fontSize: '10px',
            color: this.color(C.bg),
            fontStyle: 'bold',
            resolution: this.textResolution,
          }).setOrigin(0.5);
          node.add([nodeBg, accent, name, detail, genderBadge, genderText]);
          let pressX = 0;
          let pressY = 0;
          let nodeMoved = false;
          node.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
            pressX = this.uiX(pointer);
            pressY = this.uiY(pointer);
            nodeMoved = false;
            this.genealogyDragging = true;
            this.genealogyDragStartX = this.uiX(pointer);
            this.genealogyDragStartY = this.uiY(pointer);
            this.genealogyGraphStartX = graph.x;
            this.genealogyGraphStartY = graph.y;
          });
          node.on('pointermove', (pointer: Phaser.Input.Pointer) => {
            if (!pointer.isDown) return;
            if (this.genealogyPointers.size > 1) return;
            if (Phaser.Math.Distance.Between(pressX, pressY, this.uiX(pointer), this.uiY(pointer)) > 8) nodeMoved = true;
            if (nodeMoved) {
              graph.x = this.genealogyGraphStartX + this.uiX(pointer) - this.genealogyDragStartX;
              graph.y = this.genealogyGraphStartY + this.uiY(pointer) - this.genealogyDragStartY;
            }
          });
          node.on('pointerup', (pointer: Phaser.Input.Pointer) => {
            this.genealogyDragging = false;
            const moved = nodeMoved;
            if (!moved && Phaser.Math.Distance.Between(pressX, pressY, this.uiX(pointer), this.uiY(pointer)) <= 8) {
              this.openMemberModal(member.id);
              return;
            }
            // 拖完再按新视野补建节点，避免拖动过程中反复创建/销毁
            this.queueGenealogyNodeRebuild();
          });
          nodesLayer.add(node);
        });
      });
    };
    this.rebuildGenealogyNodes = buildNodes;
    buildNodes();

    this.genealogyHitArea = this.add.rectangle(215, viewport.top + viewport.height / 2, viewport.width, viewport.height, 0x000000, 0.001)
      .setInteractive({ useHandCursor: false });
    this.genealogyHitArea.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.genealogyDragging = true;
      this.genealogyDragStartX = this.uiX(pointer);
      this.genealogyDragStartY = this.uiY(pointer);
      this.genealogyGraphStartX = graph.x;
      this.genealogyGraphStartY = graph.y;
    });
    this.genealogyHitArea.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.genealogyDragging) return;
      if (this.genealogyPointers.size > 1) return;
      graph.x = this.genealogyGraphStartX + this.uiX(pointer) - this.genealogyDragStartX;
      graph.y = this.genealogyGraphStartY + this.uiY(pointer) - this.genealogyDragStartY;
    });
    this.genealogyHitArea.on('pointerup', () => {
      this.genealogyDragging = false;
      this.queueGenealogyNodeRebuild();
    });
    this.genealogyHitArea.on('pointerout', () => {
      this.genealogyDragging = false;
      this.queueGenealogyNodeRebuild();
    });
    this.modal?.add(this.genealogyHitArea);
    this.modal?.add(graph);

    this.modal?.add(this.add.rectangle(215, viewport.top, viewport.width, 1, C.amber, 0.45));
    this.modal?.add(this.add.rectangle(215, viewport.top + viewport.height, viewport.width, 1, C.amber, 0.45));
    this.genealogyScaleSummary = `${members.length} 位入谱 · ${generations.size} 代`;
    this.genealogyScaleText = this.text(
      40,
      FamilyScene.DESIGN_H - 160,
      `${this.genealogyScaleSummary} · 当前缩放 ${Math.round(this.genealogyFitScale * 100)}%`,
      12,
      C.muted,
    );
    this.modal?.add(this.genealogyScaleText);
    this.modal?.add(this.text(40, FamilyScene.DESIGN_H - 185, '边框色区分代际 · 右上徽记区分性别', 12, C.muted));
    this.modal?.add(this.button(120, FamilyScene.DESIGN_H - 120, '缩小', () => this.scaleGenealogy(0.85), C.panelRaised, 82, 38));
    this.modal?.add(this.button(215, FamilyScene.DESIGN_H - 120, '复位', () => this.resetGenealogyView(), C.jade, 82, 38));
    this.modal?.add(this.button(310, FamilyScene.DESIGN_H - 120, '放大', () => this.scaleGenealogy(1.18), C.amber, 82, 38));
    this.modal?.add(this.button(215, FamilyScene.DESIGN_H - 70, `光荣堂 · ${gloryMembers(this.state).length} 位`, () => this.openGloryHall(0), C.amber, 250, 36));

    this.genealogyWheelHandler = (_pointer, _currentlyOver, _deltaX, deltaY) => {
      if (!this.modal || !this.genealogyGraph) return;
      this.scaleGenealogy(deltaY > 0 ? 0.92 : 1.08);
    };
    this.input.on('wheel', this.genealogyWheelHandler);
    this.input.on('pointerdown', this.onGenealogyPointerDown);
    this.input.on('pointermove', this.onGenealogyPointerMove);
    this.input.on('pointerup', this.onGenealogyPointerUp);
    this.resetGenealogyView();
  }

  /** 光荣堂：金相之才、朝堂显贵、后宫高位的名录，点开看生平。 */
  private openGloryHall(page: number): void {
    this.notePage(`openGloryHall(${String(page)})`, () => this.openGloryHall(page));
    this.sfx('tab', 0.45);
    const entries = gloryMembers(this.state);
    const pageSize = 5;
    const pageCount = Math.max(1, Math.ceil(entries.length / pageSize));
    const safePage = Phaser.Math.Clamp(page, 0, pageCount - 1);
    this.openModal('光荣堂', '金相之才、一二品朝臣、后宫高位者皆入此堂。');
    this.modalBackAction = () => this.openGenealogyModal(0);
    if (!entries.length) {
      const tip = this.text(40, 240, '堂上尚且空着。\n族中若出金相之才（五项禀赋皆在金色线以上），或有子弟官居一二品、女儿入宫得高位，牌位自会供上。', 14, C.muted);
      tip.setWordWrapWidth(340, true);
      tip.setLineSpacing(6);
      this.modal?.add(tip);
      return;
    }
    entries.slice(safePage * pageSize, safePage * pageSize + pageSize).forEach((member, index) => {
      const rowY = 178 + index * 84;
      const tags = gloryTagsOf(member);
      this.modal?.add(this.add.rectangle(215, rowY, 366, 74, C.panelRaised, 0.85).setStrokeStyle(1.2, C.amber, 0.5));
      this.modal?.add(this.text(48, rowY - 28, member.name, 17, C.ink, '700'));
      this.modal?.add(this.text(48, rowY + 1, tags.join(' · '), 13, C.amber, '700'));
      const fate = member.alive && !member.departed ? `${member.age} 岁在世`
        : !member.alive ? `第${member.deathYear ?? '?'}年卒`
          : member.departReason === '遗弃' ? `第${member.departYear ?? '?'}年被送走` : `第${member.departYear ?? '?'}年离族`;
      this.modal?.add(this.text(48, rowY + 22, `第${member.generation}代 · ${member.gender} · ${fate}`, 12, C.muted));
      const hit = this.add.rectangle(215, rowY, 366, 74, 0x000000, 0.001).setInteractive({ useHandCursor: true });
      hit.on('pointerdown', () => this.openGloryCard(member.id));
      this.modal?.add(hit);
    });
    if (pageCount > 1) {
      this.modal?.add(this.button(125, 610, '上一页', () => this.openGloryHall(safePage - 1), C.panelRaised, 150, 40));
      this.modal?.add(this.text(215, 610, `${safePage + 1} / ${pageCount}`, 13, C.muted).setOrigin(0.5));
      this.modal?.add(this.button(305, 610, '下一页', () => this.openGloryHall(safePage + 1), C.panelRaised, 150, 40));
    }
  }

  /** 生平卡片：光荣堂点开后，把一个人的一生摊在一页上。 */
  private openGloryCard(memberId: number): void {
    this.notePage(`openGloryCard(${String(memberId)})`, () => this.openGloryCard(memberId));
    const member = getMember(this.state, memberId);
    if (!member) return;
    const pKey = this.portraitKey(member);
    const portraitKey = this.portraitAssetKey(pKey);
    if (!this.hasAsset(portraitKey)) {
      this.ensureAssets([portraitKey], () => this.openGloryCard(memberId));
      return;
    }
    this.sfx('exam-pass', 0.4);
    const tags = gloryTagsOf(member);
    this.openModal(member.name, `${tags.join(' · ') || '族中俊彦'} · 第${member.generation}代 · ${member.gender}`);
    this.modalBackAction = () => this.openGloryHall(0);

    const portraitX = 118;
    const portraitY = 250;
    const portraitWidth = 152;
    const portraitHeight = 216;
    const frame = this.add.graphics();
    frame.fillStyle(0x0b1715, 0.94);
    frame.fillRoundedRect(portraitX - portraitWidth / 2, portraitY - portraitHeight / 2, portraitWidth, portraitHeight, 10);
    frame.lineStyle(1.5, C.amber, 0.78);
    frame.strokeRoundedRect(portraitX - portraitWidth / 2, portraitY - portraitHeight / 2, portraitWidth, portraitHeight, 10);
    this.modal?.add(frame);
    const portraitImage = this.add.image(portraitX, portraitY, portraitKey).setOrigin(0.5);
    const portraitSource = this.textures.get(portraitKey).getSourceImage() as HTMLImageElement;
    const portraitScale = Math.min((portraitWidth - 12) / portraitSource.width, (portraitHeight - 12) / portraitSource.height);
    portraitImage.setDisplaySize(portraitSource.width * portraitScale, portraitSource.height * portraitScale);
    this.modal?.add(portraitImage);

    const attrs: Array<[string, number]> = [
      ['天资', member.talent], ['体魄', member.vitality], ['品行', member.morality],
      ['文才', member.culture], ['武力', member.martial], ['谋略', member.insight],
    ];
    attrs.forEach(([label, value], i) => {
      const yy = 160 + i * 25;
      this.modal?.add(this.text(212, yy, label, 14, C.muted));
      this.modal?.add(this.text(272, yy, String(value), 14, qualityColor(value), '700'));
    });
    let infoY = 328;
    const office = member.inPalace ? `入宫位号：${member.palaceRank}`
      : member.officialRank ? `官职：${member.officialRank}${member.retired ? '（已退休）' : ''}`
        : '一生未仕';
    this.modal?.add(this.text(212, infoY, office, 13, C.amber, '700'));
    infoY += 26;
    const fate = member.alive && !member.departed ? `${member.age} 岁 · 在世`
      : !member.alive ? `第${member.deathYear ?? '?'}年卒 · 享年 ${member.age} 岁`
        : member.departReason === '遗弃' ? `第${member.departYear ?? '?'}年被送出族门`
          : `第${member.departYear ?? '?'}年离族外出`;
    this.modal?.add(this.text(212, infoY, fate, 13, C.muted));
    infoY += 26;
    const children = member.childrenIds.length;
    this.modal?.add(this.text(212, infoY, `子嗣 ${children} 人`, 13, C.muted));

    this.modal?.add(this.text(40, 424, '生平节选', 14, C.amber, '700'));
    const records = this.state.eventHistory.filter((line) => line.includes(member.name)).slice(0, 6);
    const body = records.length ? records.map((line) => `· ${line}`).join('\n') : '· 族谱未载其行迹，只留下堂上一块牌位。';
    const recordText = this.text(40, 454, body, 13, C.ink);
    recordText.setWordWrapWidth(350, true);
    recordText.setLineSpacing(5);
    this.modal?.add(recordText);
    this.modal?.add(this.button(215, FamilyScene.DESIGN_H - 80, '返回光荣堂', () => this.openGloryHall(0), C.jade, 220, 40));
  }

  private openTreasureArchive(): void {
    this.notePage(`openTreasureArchive()`, () => this.openTreasureArchive());
    this.openModal('家族仓库', '查看家族当前可用资源与传家宝，数量会随经营、事件和消耗实时变化。');
    this.modalBackAction = undefined; // 返回交给历史栈：上一页或主界面

    this.modal?.add(this.text(40, 140, '当前库存', 15, C.amber, '700'));
    const inventory: Array<[string, string, number]> = [
      ['银钱', `${this.state.silver}`, C.amber],
      ['玉简', `${this.state.jade}`, C.clay],
      ['势力', `${this.state.influence}`, C.jade],
      ['药材', `${this.state.medicine}`, C.jade],
      ['传家宝', `${this.state.treasures.length} / 12 件`, C.amber],
    ];
    inventory.forEach(([label, value, color], index) => {
      const column = index % 2;
      const row = Math.floor(index / 2);
      const x = 40 + column * 188;
      const y = 172 + row * 38;
      this.modal?.add(
        this.add.rectangle(x + 85, y + 15, 170, 30, C.panelRaised, 0.78)
          .setStrokeStyle(1, C.line, 0.65),
      );
      this.modal?.add(this.text(x + 12, y + 5, label, 13, C.muted, '700'));
      this.modal?.add(this.text(x + 158, y + 4, value, 16, color, '700').setOrigin(1, 0));
    });

    const treasureTitleY = 305;
    this.modal?.add(this.text(40, treasureTitleY, `传家宝明细（${this.state.treasures.length} 件）`, 15, C.amber, '700'));
    if (!this.state.treasures.length) {
      this.modal?.add(this.text(40, treasureTitleY + 38, '暂无传家宝。让族人远行、赶山或处理奇遇，或许能寻得旧物。', 14, C.muted));
      return;
    }
    this.state.treasures.slice(0, 8).forEach((treasure, index) => {
      this.modal?.add(this.text(45, treasureTitleY + 38 + index * 38, `· ${treasure}`, 15, index % 2 ? C.ink : C.amber, '700'));
    });
    if (this.state.treasures.length > 8) {
      this.modal?.add(this.text(45, treasureTitleY + 38 + 8 * 38, `· 另有 ${this.state.treasures.length - 8} 件未展开`, 13, C.muted));
    }
  }

  private openMarketModal(): void {
    this.notePage(`openMarketModal()`, () => this.openMarketModal());
    const shopLevel = this.state.industries.shop?.level ?? 0;
    const clinicLevel = this.state.industries.clinic?.level ?? 0;
    const routeCycle = this.state.year % 5;
    const silverCost = Math.max(60, 100 + routeCycle * 8 - shopLevel * 6);
    const jadeReward = 5 + (shopLevel >= 3 ? 1 : 0);
    const jadeCost = 4 + Math.floor((this.state.year % 3) / 2);
    const medicineReward = 2 + (clinicLevel >= 3 ? 1 : 0);
    this.openModal('家族市集', `商路随年份起落，商铺与医馆等级会影响兑换价格。第${this.state.year}年商路指数：${routeCycle + 1}/5`);
    this.modalBackAction = undefined; // 返回交给历史栈：上一页或主界面
    this.modal?.add(this.text(40, 140, `现有：${this.state.silver} 银 · ${this.state.jade} 玉简 · ${this.state.medicine} 药材`, 14, C.ink));
    this.modal?.add(this.button(125, 235, `${silverCost} 银换 ${jadeReward} 玉简`, () => {
      if (this.state.silver < silverCost) { this.showToast('银钱不足。'); return; }
      this.state.silver -= silverCost; this.state.jade += jadeReward; this.sfx('gain', 0.5); this.state.eventHistory.unshift(`第${this.state.year}年，家族在市集以银钱换取玉简。`);
      this.persistState(); this.closeModal(); this.renderContent();
    }, C.amber, 150, 50));
    this.modal?.add(this.button(305, 235, `${jadeCost} 玉简换 ${medicineReward} 药材`, () => {
      if (this.state.jade < jadeCost) { this.showToast('玉简不足。'); return; }
      this.state.jade -= jadeCost; this.state.medicine += medicineReward; this.sfx('gain', 0.5); this.state.eventHistory.unshift(`第${this.state.year}年，家族在市集购入药材。`);
      this.persistState(); this.closeModal(); this.renderContent();
    }, C.jade, 150, 50));
    this.modal?.add(this.text(40, 330, '市场兑换不生成凭空的势力，只解决短期资源缺口。', 12, C.muted));
  }

  private openPolicyModal(): void {
    this.notePage(`openPolicyModal()`, () => this.openPolicyModal());
    // 与结算、开局选择和读档迁移共用同一份清单：面板上能选的，
    // 必须在结算里真的有效。
    const policies: readonly string[] = FAMILY_POLICIES;
    const activePolicies = this.state.activePolicies?.length
      ? this.state.activePolicies
      : this.state.policy
        ? [this.state.policy]
        : [];
    this.openModal('家风政策', `当前政策：${activePolicies.join('、') || '未立家风'} · 同时最多维持两项`);
    this.modalBackAction = () => this.openPolicyModal();
    policies.forEach((policy, index) => {
      const isActive = activePolicies.includes(policy);
      this.modal?.add(this.button(215, 170 + index * 68, `${policy}${isActive ? ' · 当前' : ''}`, () => {
        const next = isActive
          ? activePolicies.filter((item) => item !== policy)
          : activePolicies.length >= 2
            ? activePolicies
            : [...activePolicies, policy];
        if (!isActive && activePolicies.length >= 2) {
          this.showToast('家风最多同时维持两项，请先停用一项。');
          return;
        }
        this.state.activePolicies = next;
        this.state.policy = next[0] ?? null;
        this.state.eventHistory.unshift(`${isActive ? `第${this.state.year}年，家族停用家风` : `第${this.state.year}年，家族立下家风`}：${policy}。`);
        this.persistState();
        this.closeModal();
        this.renderContent();
      }, isActive ? C.amber : C.jade, 310, 48));
    });
  }

  private openGardenModal(): void {
    this.notePage(`openGardenModal()`, () => this.openGardenModal());
    this.openModal('药园', '药园不是直接产银的产业；投入种子后需等待两年成熟，期间可被疾病事件消耗。');
    this.modalBackAction = undefined; // 返回交给历史栈：上一页或主界面
    const garden = this.state as FamilyState & { gardenPlantedYear?: number | null };
    const plantedYear = garden.gardenPlantedYear ?? null;
    if (plantedYear !== null && this.state.year - plantedYear >= 2) {
      this.modal?.add(this.button(215, 210, '收获成熟灵药 · +3 药材', () => {
        this.state.medicine += 3;
        this.sfx('gain', 0.5);
        garden.gardenPlantedYear = null;
        this.state.eventHistory.unshift(`第${this.state.year}年，药园成熟，收获 3 份药材。`);
        this.persistState(); this.closeModal(); this.renderContent();
      }, C.amber, 280, 52));
    } else if (plantedYear !== null) {
      this.modal?.add(this.text(40, 220, `药园已播种，还需 ${Math.max(1, 2 - (this.state.year - plantedYear))} 年成熟。`, 15, C.muted));
    } else {
      this.modal?.add(this.button(215, 210, '播下灵药种子 · 20 银', () => {
        if (this.state.silver < 20) { this.showToast('银钱不足。'); return; }
        this.state.silver -= 20;
        this.sfx('build', 0.45);
        garden.gardenPlantedYear = this.state.year;
        this.state.eventHistory.unshift(`第${this.state.year}年，家族在药园播下灵药种子。`);
        this.persistState(); this.closeModal(); this.renderContent();
      }, C.jade, 280, 52));
    }
  }

  private scaleGenealogy(multiplier: number): void {
    this.zoomGenealogyAt(215, 128 + 566 / 2, this.genealogyScale * multiplier);
  }

  /**
   * 族谱节点是虚拟化的：只保留当前视野内的节点。缩放、拖动这类高频操作
   * 不能每次都重建（会掉帧），统一走这里做一次防抖，停手后再补建。
   */
  private queueGenealogyNodeRebuild(delay = 90): void {
    this.genealogyRebuildTimer?.remove(false);
    this.genealogyRebuildTimer = this.time.delayedCall(delay, () => {
      this.genealogyRebuildTimer = undefined;
      this.rebuildGenealogyNodes?.();
    });
  }

  /** 以屏幕某点为锚缩放族谱，保证手指按住的节点不跑位。 */
  private zoomGenealogyAt(fx: number, fy: number, nextScale: number): void {
    if (!this.genealogyGraph) return;
    const s = Phaser.Math.Clamp(nextScale, 0.58, 1.8);
    if (Math.abs(s - this.genealogyScale) < 0.001) return;
    const lx = (fx - this.genealogyGraph.x) / this.genealogyScale;
    const ly = (fy - this.genealogyGraph.y) / this.genealogyScale;
    this.genealogyScale = s;
    this.genealogyGraph.setScale(s);
    this.genealogyGraph.x = fx - lx * s;
    this.genealogyGraph.y = fy - ly * s;
    this.genealogyScaleText?.setText(`${this.genealogyScaleSummary} · 当前缩放 ${Math.round(s * 100)}%`);
    this.queueGenealogyNodeRebuild();
  }

  private onGenealogyPointerDown = (pointer: Phaser.Input.Pointer): void => {
    if (!this.genealogyGraph) return;
    this.genealogyPointers.set(pointer.id, { x: this.uiX(pointer), y: this.uiY(pointer) });
    if (this.genealogyPointers.size !== 2) return;
    const [a, b] = [...this.genealogyPointers.values()];
    this.genealogyPinchDist = Math.hypot(a.x - b.x, a.y - b.y) || 1;
    this.genealogyPinchScale = this.genealogyScale;
    this.genealogyPinchMid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    this.genealogyDragging = false;
  };

  private onGenealogyPointerMove = (pointer: Phaser.Input.Pointer): void => {
    if (!this.genealogyGraph || !this.genealogyPointers.has(pointer.id)) return;
    this.genealogyPointers.set(pointer.id, { x: this.uiX(pointer), y: this.uiY(pointer) });
    if (this.genealogyPointers.size !== 2) return;
    const [a, b] = [...this.genealogyPointers.values()];
    const dist = Math.hypot(a.x - b.x, a.y - b.y) || 1;
    const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    this.zoomGenealogyAt(mid.x, mid.y, this.genealogyPinchScale * dist / this.genealogyPinchDist);
    // 双指整体平移时同步拖动，符合地图类操作习惯
    this.genealogyGraph.x += mid.x - this.genealogyPinchMid.x;
    this.genealogyGraph.y += mid.y - this.genealogyPinchMid.y;
    this.genealogyPinchMid = mid;
  };

  private onGenealogyPointerUp = (pointer: Phaser.Input.Pointer): void => {
    if (!this.genealogyGraph) return;
    this.genealogyPointers.delete(pointer.id);
    if (this.genealogyPointers.size === 1) {
      // 松开一指后由剩下那根手指接着拖，不用重新按
      const [rest] = [...this.genealogyPointers.values()];
      this.genealogyDragging = true;
      this.genealogyDragStartX = rest.x;
      this.genealogyDragStartY = rest.y;
      this.genealogyGraphStartX = this.genealogyGraph.x;
      this.genealogyGraphStartY = this.genealogyGraph.y;
    } else if (this.genealogyPointers.size === 0) {
      this.genealogyDragging = false;
    }
  };

  private resetGenealogyView(): void {
    if (!this.genealogyGraph) return;
    const scale = this.genealogyFitScale;
    this.genealogyScale = scale;
    this.genealogyGraph.setScale(scale);
    // 以第一代的中心和顶部为锚点缩放，避免缩小后整棵树向左上角漂移。
    this.genealogyGraph.x = 215 * (1 - scale);
    this.genealogyGraph.y = this.genealogyGraphTop * (1 - scale);
    this.genealogyScaleText?.setText(`${this.genealogyScaleSummary} · 当前缩放 ${Math.round(scale * 100)}%`);
    this.queueGenealogyNodeRebuild(0);
  }

  private marriageOverlay?: Phaser.GameObjects.Container;

  /** 一行“标签 数值”，数值按品质着色 */
  private buildStatText(x: number, y: number, label: string, value: number, size = 13): Phaser.GameObjects.Text {
    return this.text(x, y, `${label} ${value}`, size, qualityColor(value));
  }

  private openMarriageModal(): void {
    this.notePage(`openMarriageModal()`, () => this.openMarriageModal());
    this.openModal('媒人说亲', '男大当婚，女大当嫁。择一位族人，请媒人寻一门外姓良缘。');
    this.modalBackAction = () => this.openMarriageModal();
    // 本族 / 收养的成年、未婚、未入宫族人（含家主），均可说媒；杜绝本族内部婚配
    const seekable = availableMarriageMembers(this.state)
      .filter((m) => m.origin === '本族' || m.origin === '收养');
    if (!seekable.length) {
      this.modal?.add(this.text(40, 210, '族中暂无适龄未婚族人。推进几年，等孩子长大，自会有媒人登门。', 15, C.muted));
      return;
    }
    seekable.slice(0, 6).forEach((m, index) => {
      const eligibility = marriageEligibility(this.state, m);
      const label = eligibility.ok
        ? `为 ${m.name} 说媒 · ${m.role}`
        : `${m.name} · 婚事暂缓`;
      this.modal?.add(this.button(215, 160 + index * 62, label, () => {
        const current = getMember(this.state, m.id);
        const result = marriageEligibility(this.state, current);
        if (!result.ok) {
          this.showToast(result.message);
          return;
        }
        this.openMarriageCandidates(m.id);
      }, !eligibility.ok ? C.panelRaised : index % 2 ? C.amber : C.jade, 320, 48));
    });
  }

  private openMarriageFor(memberId: number): void {
    const member = getMember(this.state, memberId);
    if (!member) return;
    const eligibility = marriageEligibility(this.state, member);
    if (!eligibility.ok) {
      this.showToast(eligibility.message);
      return;
    }
    this.openMarriageCandidates(member.id);
  }

  private openMarriageCandidates(memberId: number): void {
    const member = getMember(this.state, memberId);
    const eligibility = marriageEligibility(this.state, member);
    if (!member || !eligibility.ok) {
      this.showToast(eligibility.message);
      return;
    }
    this.marriageTargetId = memberId;
    this.marriageCandidates = this.spawnSuitorCandidates(member.gender === '男' ? '女' : '男', member.generation);
    this.renderMarriageOverlay();
  }

  /** 说媒候选：三名之间、与在册族人之间都不重名，并按求亲对象的辈分入谱。 */
  private spawnSuitorCandidates(gender: MemberGender, generation: number): FamilyMember[] {
    const used = new Set(this.state.members.map((member) => member.name));
    const list: FamilyMember[] = [];
    for (let index = 0; index < 3; index += 1) {
      let candidate = createExternalSuitor(this.state, gender, index, generation);
      let tries = 0;
      while (used.has(candidate.name) && tries < 20) {
        candidate = createExternalSuitor(this.state, gender, index + tries + 10, generation);
        tries += 1;
      }
      used.add(candidate.name);
      list.push(candidate);
    }
    return list;
  }

  private renderMarriageOverlay(): void {
    const target = getMember(this.state, this.marriageTargetId ?? -1);
    if (!target) return;
    const seekFemale = target.gender === '男';
    const portraitKeys = [...new Set(this.marriageCandidates.map((candidate) => {
      const variant = (candidate.portraitVariant ?? 0) + 1;
      return `${seekFemale ? 'spouse-female' : 'spouse-male'}-${variant}`;
    }))];
    if (portraitKeys.some((key) => !this.hasAsset(key))) {
      this.ensureAssets(portraitKeys, () => this.renderMarriageOverlay());
      return;
    }
    this.marriageOverlay?.destroy(true);
    const ov = this.add.container(0, 0).setDepth(60);
    this.marriageOverlay = ov;
    ov.add(this.fullScreenFill(C.bg, 0.95));
    ov.add(this.text(40, 70, seekFemale ? '媒人说亲 · 择妻' : '媒人说亲 · 招婿', 27, C.amber, '700'));
    ov.add(this.text(40, 112, `为 ${target.name} 寻一位外姓${seekFemale ? '女子' : '男子'}，花 10 银可请媒人另寻。`, 13, C.muted));

    this.marriageCandidates.forEach((cand, i) => {
      const cy = 198 + i * 172;
      ov.add(this.add.rectangle(215, cy, 395, 154, C.panelRaised, 0.94).setStrokeStyle(1.5, C.amber, 0.6));
      const v = (cand.portraitVariant ?? 0) + 1;
      const pKey = seekFemale ? `spouse-female-${v}` : `spouse-male-${v}`;
      const portrait = this.add.image(92, cy, pKey);
      portrait.setDisplaySize(124 * (portrait.width / portrait.height), 124).setOrigin(0.5);
      ov.add(portrait);
      ov.add(this.add.rectangle(92, cy, 90, 128, 0x000000, 0).setStrokeStyle(1.5, C.amber, 0.8));
      ov.add(this.text(150, cy - 56, cand.name, 19, C.ink, '700'));
      ov.add(this.buildStatText(150, cy - 29, '天资', cand.talent));
      ov.add(this.buildStatText(150, cy - 7, '体魄', cand.vitality));
      ov.add(this.buildStatText(262, cy - 29, seekFemale ? '文才' : '武艺', seekFemale ? cand.culture : cand.martial));
      ov.add(this.buildStatText(262, cy - 7, '见识', cand.insight));
      ov.add(this.text(150, cy + 17, `年方 ${cand.age}`, 13, C.muted));
      ov.add(this.button(352, cy + 30, seekFemale ? '娶她' : '招他', () => {
        if (this.marriageTargetId === null) return;
        const currentTarget = getMember(this.state, this.marriageTargetId);
        const eligibility = marriageEligibility(this.state, currentTarget);
        if (!eligibility.ok) {
          this.showToast(eligibility.message);
          return;
        }
        this.state.members.push(cand);
        this.marriageOverlay?.destroy(true);
        this.marriageOverlay = undefined;
        this.openCeremonyModal(this.marriageTargetId, cand.id);
      }, C.jade, 66, 38));
    });

    ov.add(this.button(135, 762, '花 10 银另寻', () => {
      if (this.state.silver < 10) { this.showToast('银钱不足。'); return; }
      this.state.silver -= 10;
      this.persistState();
      this.marriageCandidates = this.spawnSuitorCandidates(seekFemale ? '女' : '男', target.generation);
      this.renderMarriageOverlay();
    }, C.amber, 180, 44));
    ov.add(this.button(300, 762, '返回', () => {
      this.marriageOverlay?.destroy(true);
      this.marriageOverlay = undefined;
      this.openMarriageModal();
    }, C.panelRaised, 120, 44));
    this.mountRoot(ov);
  }

  private openCeremonyModal(firstId: number, secondId: number): void {
    this.notePage(`openCeremonyModal(${String(firstId)},${String(secondId)})`, () => this.openCeremonyModal(firstId, secondId));
    const first = getMember(this.state, firstId);
    const second = getMember(this.state, secondId);
    if (!first || !second) return;
    this.openModal('选择婚礼规格', `${first.name} 与 ${second.name}`);
    this.modalBackAction = () => this.openCeremonyModal(firstId, secondId);
    const ceremonies: Ceremony[] = ['普通婚礼', '豪华婚礼', '盛大婚礼'];
    ceremonies.forEach((ceremony, index) => {
      const cost = index === 0 ? '免费' : `${index === 1 ? 5 : 20} 玉简`;
      this.modal?.add(this.button(215, 180 + index * 78, `${ceremony} · ${cost}`, () => {
        const result = marryMembers(this.state, firstId, secondId, ceremony);
        if (result.ok) this.sfx('marry', 0.5); else this.sfx('denied', 0.4);
        this.closeModal();
        this.showToast(result.message);
        if (result.ok) this.persistState();
        this.renderContent();
      }, index === 0 ? C.jade : index === 1 ? C.amber : C.clay, 300, 50));
    });
  }

  private openExamModal(page = 0): void {
    this.notePage(`openExamModal(${String(page)})`, () => this.openExamModal(page));
    const wenPressure = examPressureOf(this.state, '文试');
    const wuPressure = examPressureOf(this.state, '武试');
    this.openModal(
      '科举入仕',
      `先选文武方向，再分三年备考，最后参加正式科举。本朝科场只收男丁，品级全看自身文才、武艺与天资。\n\n本年竞争：文试压力 +${wenPressure} · 武试压力 +${wuPressure}。年代越晚、同科备考者越多，录取越严；完成三年备考后才会按本届竞争结算品级。`,
    );
    const candidates = livingMembers(this.state).filter((member) => member.gender === '男' && member.age >= this.state.adultAge && !member.examUsed && !member.inPalace);
    const blessingY = FamilyScene.DESIGN_H - 58;
    const pagerY = blessingY - 52;
    const rowHeight = 82;
    const listBottom = pagerY - 32;
    const pageSize = Math.max(1, Math.min(6, Math.floor((listBottom - this.modalContentTop + 10) / rowHeight)));
    const pageCount = Math.max(1, Math.ceil(candidates.length / pageSize));
    const currentPage = Math.max(0, Math.min(page, pageCount - 1));
    const pageCandidates = candidates.slice(currentPage * pageSize, (currentPage + 1) * pageSize);
    this.modalBackAction = undefined; // 返回交给历史栈：上一页或主界面
    if (!candidates.length) {
      this.modal?.add(this.text(40, this.modalContentTop + 36, '暂时没有可参加科举的男丁。女眷可走选秀或持家之路。', 14, C.muted));
      return;
    }
    pageCandidates.forEach((member, index) => {
      const rowTop = this.modalContentTop + index * rowHeight;
      const y = rowTop + 40;
      const preparation = member.examPreparation ?? 0;
      const failures = member.examFailures ?? 0;
      const failureNote = failures > 0 ? ` · 已落榜 ${failures} 次` : '';
      const direction = (member.examPreparationType ? ` · ${member.examPreparationType} ${preparation}/3` : ' · 未定方向') + failureNote;
      this.modal?.add(this.text(40, rowTop, `${member.name}${direction}`, 14, C.ink, '700'));
      this.modal?.add(this.button(120, y, preparation >= 3 && member.examPreparationType === '文试' ? '参加文试' : `备考文试 ${member.examPreparationType === '文试' ? `${preparation}/3` : ''}`, () => this.handleExamAction(member.id, '文试'), C.jade, 145, 42));
      this.modal?.add(this.button(310, y, preparation >= 3 && member.examPreparationType === '武试' ? '参加武试' : `备考武试 ${member.examPreparationType === '武试' ? `${preparation}/3` : ''}`, () => this.handleExamAction(member.id, '武试'), C.amber, 145, 42));
    });
    if (pageCount > 1) {
      this.modal?.add(this.button(92, pagerY, '上一页', () => {
        if (currentPage <= 0) return;
        this.modalBackAction = undefined;
        this.openExamModal(currentPage - 1);
      }, currentPage > 0 ? C.panelRaised : C.line, 94, 34));
      this.modal?.add(this.text(215, pagerY, `${currentPage + 1} / ${pageCount}`, 13, C.muted, '700').setOrigin(0.5));
      this.modal?.add(this.button(338, pagerY, '下一页', () => {
        if (currentPage >= pageCount - 1) return;
        this.modalBackAction = undefined;
        this.openExamModal(currentPage + 1);
      }, currentPage < pageCount - 1 ? C.panelRaised : C.line, 94, 34));
    }
    // 考前祈福（IAA，可选）：看完影像，即将赴考的族人临场分数 +10
    this.modal?.add(this.button(215, blessingY, '考前祈福 · 看广告（临考 +10）', () => {
      this.playRewardAd('exam-blessing', '广告未看完，未获祈福。').then((ad) => {
        if (!ad.ok) { this.showToast(ad.message); return; }
        const count = blessReadyCandidates(this.state);
        this.persistState();
        this.showToast(count ? `祖先庇佑，${count} 位临考族人分数 +10。` : '当前没有即将赴考的族人。');
        this.openExamModal();
      });
    }, C.amber, 350, 40));
  }

  private openExamChoice(memberId: number): void {
    this.notePage(`openExamChoice(${String(memberId)})`, () => this.openExamChoice(memberId));
    const member = getMember(this.state, memberId);
    if (!member) return;
    const preparation = member.examPreparation ?? 0;
    const direction = member.examPreparationType ? `${member.examPreparationType} · 已完成 ${preparation}/3 阶段` : '尚未选择方向';
    const failures = member.examFailures ?? 0;
    const failureNote = failures > 0 ? ` · 已落榜 ${failures} 次，可重整旗鼓` : '';
    this.openModal('科举养成', `${member.name} · ${direction}${failureNote}`);
    this.modalBackAction = () => this.openExamChoice(memberId);
    const hint = this.text(40, this.modalContentTop, '每推进一年只能备考一次。完成三阶段后，正式考试才会结算品级。', 13, C.muted);
    hint.setWordWrapWidth(350, true);
    hint.setLineSpacing(4);
    this.modal?.add(hint);
    const actionY = this.modalContentTop + hint.height + 38;
    this.modal?.add(this.button(125, actionY, preparation >= 3 && member.examPreparationType === '文试' ? '参加文试' : '备考文试', () => this.handleExamAction(memberId, '文试'), C.jade, 150, 52));
    this.modal?.add(this.button(305, actionY, preparation >= 3 && member.examPreparationType === '武试' ? '参加武试' : '备考武试', () => this.handleExamAction(memberId, '武试'), C.amber, 150, 52));
    // 只给方向性的提示，具体评分与公式不摊给玩家
    const preview = member.examPreparationType
      ? examEvaluationOf(this.state, member, member.examPreparationType)
      : null;
    const previewText = preview
      ? `当前${member.examPreparationType}卷面趋势：实评约 ${preview.evaluatedScore} 分，竞争折损 ${preview.pressure}，预计 ${preview.rank ?? '暂未入品'}；完成三年备考后才最终结算。`
      : '尚未锁定文武方向，完成三阶段备考后才会形成正式预估。';
    const detail = this.text(40, actionY + 92, `科场看的是寒窗功夫：文试考文才，武试比武艺，天资、谋略或体魄、品行都在考官眼里；备考越扎实，卷面越好看。\n${previewText}\n当前：文才 ${member.culture} · 武艺 ${member.martial} · 天资 ${member.talent} · 谋略 ${member.insight} · 体魄 ${member.vitality} · 品行 ${member.morality}`, 12, C.muted);
    detail.setWordWrapWidth(340, true);
    detail.setLineSpacing(4);
    this.modal?.add(detail);
  }

  /** 前置建筑缺失时弹出带跳转的引导框，而不是只 toast 关窗。 */
  private showPrereqGuide(title: string, message: string): void {
    this.notePage(`showPrereqGuide(${String(title)},${String(message)})`, () => this.showPrereqGuide(title, message));
    this.openModal(title, message);
    this.modalBackAction = () => this.renderContent();
    this.modal?.add(this.button(125, 470, '前往产业册', () => {
      this.sfx('tab', 0.45);
      this.state.selectedTab = 'industry';
      this.closeModal();
      this.renderContent();
    }, C.amber, 150, 52));
    this.modal?.add(this.button(305, 470, '取消', () => {
      this.sfx('close', 0.42);
      this.closeModal();
      this.renderContent();
    }, C.jade, 150, 52));
  }

  private handleExamAction(memberId: number, examType: ExamType): void {
    const member = getMember(this.state, memberId);
    if (!member) return;
    const ready = (member.examPreparation ?? 0) >= 3 && member.examPreparationType === examType;
    if (ready) {
      this.resolveExam(memberId, examType);
      return;
    }
    const result = prepareForExam(this.state, memberId, examType);
    // 前置族学缺失：用带跳转的引导框，而不是一闪而过的 toast
    if (!result.ok && (this.state.industries.school?.level ?? 0) < 1) {
      this.showPrereqGuide('尚未开设族学', '族中需先置办「族学书院」，族人才能开始科举备考。是否前往产业册置办？');
      return;
    }
    this.closeModal();
    this.showToast(result.message);
    if (result.ok) this.persistState();
    this.renderContent();
  }

  private resolveExam(memberId: number, examType: ExamType): void {
    const result = runExam(this.state, memberId, examType);
    if (result.ok) this.sfx(result.message.includes('高中') ? 'exam-pass' : 'exam-fail', 0.5);
    else this.sfx('denied', 0.4);
    this.closeModal();
    this.showToast(result.message);
    if (result.ok) this.persistState();
    this.renderContent();
  }

  private palaceCandidates(): FamilyMember[] {
    return livingMembers(this.state).filter((member) => (
      member.gender === '女'
      && member.age >= 18
      && member.age <= 30
      && !member.inPalace
      && !member.spouseId
      && member.role !== '正室'
    ));
  }
  private openPalaceModal(
    returnAction: () => void = () => this.openRealmMap(),
    resetBackStack = false,
  ): void {
    // 选秀是从皇城进来的一层：不该清空页面栈，否则返回会越过皇城直接回大地图。
    void resetBackStack;
    this.notePage('openPalaceModal', () => this.openPalaceModal(returnAction));
    this.openModal('选秀入宫', `宫中每五年一选，位份高低全看女眷自身的见识与才情；入宫后不再生育。当前诏期：${this.state.year % 5 === 0 ? '本年' : `第${5 - (this.state.year % 5)}年后`}`);
    this.modalBackAction = returnAction;
    this.modalBackAction = returnAction;
    const candidates = this.palaceCandidates();
    if (!candidates.length) {
      this.modal?.add(this.text(40, this.modalContentTop + 28, '暂无符合条件的未婚女性族人。\n已婚女眷与家主正室不能参加选秀。', 14, C.muted));
      return;
    }
    const candidateStartY = this.modalContentTop + 26;
    candidates.slice(0, 8).forEach((member, index) => {
      this.modal?.add(this.button(
        215,
        candidateStartY + index * 60,
        `${member.name} · ${member.age}岁`,
        () => this.openPalaceChoice(member.id, returnAction, resetBackStack),
        index % 2 ? C.amber : C.clay,
        320,
        46,
      ));
    });
  }

  /** 选秀入册确认：讲清诏期与代价，位份留给宫中评断。 */
  private openPalaceChoice(
    memberId: number,
    returnAction: () => void = () => this.openMemberModal(memberId),
    resetBackStack = false,
  ): void {
    const member = getMember(this.state, memberId);
    if (!member) return;
    void resetBackStack;
    this.notePage('openPalaceChoice:' + memberId, () => this.openPalaceChoice(memberId, returnAction));
    this.openModal('选秀入册', `${member.name} · ${member.age}岁 · 待选女眷`);
    this.modalBackAction = returnAction;
    this.modalBackAction = returnAction;
    const hint = this.text(40, 152, '入册之后，宫中自有打量：见识、文才、品行、天资都在考评之内，得什么位份要看她自己的造化。', 14, C.ink);
    hint.setWordWrapWidth(340, true);
    hint.setLineSpacing(4);
    this.modal?.add(hint);
    this.modal?.add(this.text(40, 224, '入宫后与家族生育安排分开，不再生育族人。', 13, C.muted));
    this.modal?.add(this.text(40, 256, this.state.year % 5 === 0 ? '本年正值选秀之年。' : `诏期未到，第 ${5 - (this.state.year % 5)} 年后才开选。`, 13, C.muted));
    this.modal?.add(this.button(125, 330, '入册参选', () => this.resolvePalace(memberId), C.jade, 150, 50));
    this.modal?.add(this.button(305, 330, '再等等', () => { this.sfx('close', 0.42); returnAction(); }, C.amber, 150, 50));
  }

  private resolvePalace(memberId: number): void {
    const result = runPalaceSelection(this.state, memberId);
    if (result.ok) this.sfx('palace', 0.5); else this.sfx('denied', 0.4);
    this.closeModal();
    this.showToast(result.message);
    if (result.ok) this.persistState();
    this.renderContent();
  }

  private resolveExpedition(type: '赶山' | '赶海'): void {
    const result = runExpedition(this.state, type);
    if (result.ok) this.sfx(result.message.includes('珍稀') ? 'explore-rare' : 'explore', 0.5);
    else this.sfx('denied', 0.4);
    this.closeModal();
    this.showToast(result.message);
    if (result.ok) this.persistState();
    this.renderContent();
  }

  private resolveSwordTrial(): void {
    const result = runSwordTrial(this.state);
    // 前置武馆缺失：用带跳转的引导框
    if (!result.ok && (this.state.industries.martialHall?.level ?? 0) < 1) {
      this.showPrereqGuide('尚未开设武馆', '族中需先置办「武馆演武场」，才能举办族中比武。是否前往产业册置办？');
      return;
    }
    if (result.ok) this.sfx('duel-win', 0.5); else this.sfx('denied', 0.4);
    this.closeModal();
    this.showToast(result.message);
    if (result.ok) this.persistState();
    this.renderContent();
  }

  private openFestivalModal(): void {
    this.notePage(`openFestivalModal()`, () => this.openFestivalModal());
    this.openModal('民俗活动', '每项活动每年只能举办一次，玉简会在活动后消耗。');
    this.modalBackAction = () => this.openFestivalModal();
    const festivals: FestivalKey[] = ['祭祖', '宴席', '成人礼', '看戏', '做寿'];
    festivals.forEach((festival, index) => {
      this.modal?.add(this.button(215, 145 + index * 64, festival, () => this.resolveFestival(festival), index % 2 ? C.amber : C.jade, 260, 48));
    });
  }

  private resolveFestival(festival: FestivalKey): void {
    const result = performFestival(this.state, festival);
    if (result.ok) this.sfx('confirm', 0.45); else this.sfx('denied', 0.4);
    this.closeModal();
    this.showToast(result.message);
    if (result.ok) this.persistState();
    this.renderContent();
  }

  private openDivisionModal(page = 0): void {
    this.notePage(`openDivisionModal(${String(page)})`, () => this.openDivisionModal(page));
    const members = livingMembers(this.state);
    const pageSize = 6;
    const pageCount = Math.max(1, Math.ceil(members.length / pageSize));
    const currentPage = Math.max(0, Math.min(page, pageCount - 1));
    const active = members.filter((member) => member.division !== '闲置').length;
    const idle = members.filter((member) => member.division === '闲置').length;
    const eligibleIdle = members.filter((member) => member.division === '闲置' && member.age >= 4).length;
    const slotLimit = divisionSlotLimit(this.state.influence);
    const plan = planDivisionAssignments(this.state);
    const smartLabel = plan.assignments.length
      ? `智能补齐 · ${plan.assignments.length} 人 · 按预计收益优先`
      : '智能补齐 · 当前无需安排';

    this.openModal(
      '族人分工',
      `每年结算 · 已安排 ${active}/${slotLimit} · 闲置 ${idle}（可安排 ${eligibleIdle}） · 第 ${currentPage + 1}/${pageCount} 页`,
    );
    this.modalBackAction = () => this.openDivisionModal(currentPage);
    const divisionTop = Math.max(146, this.modalContentTop + 8);
    this.modal?.add(this.button(215, divisionTop, smartLabel, () => {
      const nextPlan = planDivisionAssignments(this.state);
      if (!nextPlan.assignments.length) {
        this.showToast(nextPlan.message);
        return;
      }
      this.openDivisionPlanPreview(nextPlan, currentPage);
    }, plan.assignments.length ? C.clay : C.panelRaised, 340, 44));
    const divisionHint = this.text(
      40,
      divisionTop + 31,
      '名额随家族势力提升；4岁以上且在府族人才可安排。收益按属性、产业等级和路线加成计算，闲置不会占用名额。',
      11,
      C.muted,
    );
    divisionHint.setWordWrapWidth(350, true);
    this.modal?.add(divisionHint);

    const pageMembers = members.slice(currentPage * pageSize, (currentPage + 1) * pageSize);
    pageMembers.forEach((member, index) => {
      const gain = formatDivisionGain(divisionAnnualGain(this.state, member, member.division));
      const row = this.button(215, divisionTop + 98 + index * 52, '', () => this.openDivisionChoice(member.id), index % 2 ? C.amber : C.jade, 384, 46);
      const palaceSuffix = member.inPalace ? ' · 宫中' : '';
      row.add(this.text(-174, -16, `${member.name} · ${member.division}${palaceSuffix}`, 15, member.division === '闲置' ? C.muted : C.ink, '700'));
      row.add(this.text(-174, 3, gain.headline, 13, member.division === '闲置' ? C.muted : C.jade));
      this.modal?.add(row);
    });
    if (!pageMembers.length) {
      this.modal?.add(this.text(40, 220, '目前没有可查看的在世族人。', 14, C.muted));
    }

    if (pageCount > 1) {
      const navY = 588;
      this.modal?.add(this.button(88, navY, '上一页', () => {
        if (currentPage <= 0) return;
        this.destroyModalOnly();
        this.openDivisionModal(currentPage - 1);
      }, currentPage > 0 ? C.panelRaised : C.line, 96, 40));
      this.modal?.add(this.text(215, navY - 8, `${currentPage + 1} / ${pageCount}`, 13, C.muted, '700').setOrigin(0.5));
      this.modal?.add(this.button(342, navY, '下一页', () => {
        if (currentPage >= pageCount - 1) return;
        this.destroyModalOnly();
        this.openDivisionModal(currentPage + 1);
      }, currentPage < pageCount - 1 ? C.panelRaised : C.line, 96, 40));
    }
  }

  private openDivisionPlanPreview(plan: DivisionPlan, returnPage: number): void {
    this.notePage(`openDivisionPlanPreview(${String(plan)},${String(returnPage)})`, () => this.openDivisionPlanPreview(plan, returnPage));
    this.openModal('智能分工预览', `将补齐 ${plan.assignments.length} 个闲置名额 · 只安排在府族人 · 原有分工不变`);
    this.modalBackAction = () => this.openDivisionModal(returnPage);
    if (!plan.assignments.length) {
      this.modal?.add(this.text(40, 210, plan.message, 15, C.muted));
      this.modal?.add(this.button(215, 300, '返回分工', () => this.goBackModal(), C.panelRaised, 180, 44));
      return;
    }

    plan.assignments.forEach((item, index) => {
      const y = 176 + index * 54;
      this.modal?.add(this.add.rectangle(215, y, 384, 46, C.panelRaised, 0.76)
        .setStrokeStyle(1, index % 2 ? C.amber : C.jade, 0.45));
      this.modal?.add(this.text(32, y - 17, `${item.memberName} → ${item.to}`, 15, C.ink, '700'));
      this.modal?.add(this.text(32, y + 5, item.reason, 12, C.muted));
    });

    const actionY = 176 + plan.assignments.length * 54 + 30;
    this.modal?.add(this.button(125, actionY, '应用安排', () => {
      const result = applyDivisionPlan(this.state, plan);
      if (result.ok) {
        this.sfx('confirm', 0.45);
        this.persistState();
      } else {
        this.sfx('denied', 0.4);
      }
      this.closeModal();
      this.showToast(result.message);
      if (result.ok) this.renderContent();
    }, C.jade, 150, 46));
    this.modal?.add(this.button(305, actionY, '返回', () => this.goBackModal(), C.panelRaised, 150, 46));
  }

  private openDivisionChoice(memberId: number): void {
    this.notePage(`openDivisionChoice(${String(memberId)})`, () => this.openDivisionChoice(memberId));
    const member = getMember(this.state, memberId);
    if (!member) return;
    if (this.shouldShowTutorial() && this.state.tutorialStep === 2) {
      this.state.tutorialStep = 3;
      this.persistState();
    }
    this.openModal(`${member.name}的分工`, member.age < 4
      ? '未满 4 岁：只能闲置。'
      : '每年结算一次 · 先看收益，再安排。');
    this.modalBackAction = () => this.openDivisionChoice(memberId);
    const divisions: Division[] = ['修文', '习武', '酿造', '远行', '学医', '经商', '务农', '闲置'];
    let cursor = 164;
    divisions.forEach((division, index) => {
      const gain = divisionAnnualGain(this.state, member, division);
      const summary = formatDivisionGain(gain, true);
      const tooYoung = member.age < 4 && division !== '闲置';
      const unavailable = tooYoung || !gain.metRequirement;
      const headline = tooYoung ? '满 4 岁后可安排'
        : gain.metRequirement ? summary.headline : (gain.requirementHint ?? summary.headline);
      const detail = unavailable ? '' : summary.detail;
      // 固定两级高度：三行内容压进安全高度，八个选项在最矮手机画布内也能完整露出。
      const height = detail ? 76 : 52;
      const row = this.button(215, cursor + height / 2, '', () => {
        const message = assignDivision(this.state, memberId, division);
        const completingTutorial = this.shouldShowTutorial()
          && this.state.tutorialStep === 3
          && message.includes('已分配至');
        if (completingTutorial) {
          this.state.tutorialStep = 4;
          this.state.selectedTab = 'industry';
          this.destroyTutorialOverlay();
        }
        this.closeModal();
        this.showToast(message);
        this.persistState();
        this.renderContent();
      }, index % 2 ? C.amber : C.jade, 384, height);
      row.add(this.text(-174, -height / 2 + 4, `${division}${member.division === division ? '（当前）' : ''}`, 17, unavailable ? C.muted : C.ink, '700'));
      row.add(this.text(-174, -height / 2 + 24, headline, 15, unavailable ? C.clay : C.jade));
      if (detail) {
        const detailText = this.text(-174, -height / 2 + 41, detail, 14, C.muted);
        detailText.setWordWrapWidth(356, true);
        detailText.setLineSpacing(0);
        row.add(detailText);
      }
      this.modal?.add(row);
      cursor += height + 4;
    });
    if (this.shouldShowTutorial() && this.state.tutorialStep === 3) this.showOpeningTutorial(3);
  }

  private openHeirModal(): void {
    this.notePage(`openHeirModal()`, () => this.openHeirModal());
    const head = getMember(this.state, this.state.currentHeadId);
    const canAbdicate = Boolean(head && head.alive && head.age >= 60);
    this.openModal('继承安排', canAbdicate
      ? '家主已年过六十，可立即传位，也可只指定候选。'
      : '可以提前指定继承候选；家主离世后会自动交接。');
    this.modalBackAction = () => this.openHeirModal();
    const candidates = successionCandidates(this.state);
    if (!candidates.length) {
      this.modal?.add(this.text(40, 220, '目前没有满足年龄和状态要求的继承候选。', 14, C.muted));
      return;
    }
    candidates.slice(0, 6).forEach((member, index) => {
      const y = 160 + index * 62;
      const selected = this.state.designatedHeirId === member.id ? ' · 已指定' : '';
      if (canAbdicate) {
        this.modal?.add(this.button(130, y, `${member.name}${selected}`, () => this.resolveHeir(member.id), C.jade, 180, 48));
        this.modal?.add(this.button(320, y, '传位', () => this.resolveAbdication(member.id), C.amber, 92, 48));
      } else {
        this.modal?.add(this.button(215, y, `${member.name}${selected}`, () => this.resolveHeir(member.id), index === 0 ? C.amber : C.jade, 300, 48));
      }
    });
  }

  private resolveAbdication(memberId: number): void {
    const result = abdicateHead(this.state, memberId);
    if (result.ok) this.sfx('inherit', 0.55); else this.sfx('denied', 0.4);
    this.closeModal();
    this.showToast(result.message);
    if (result.ok) this.persistState();
    this.renderContent();
  }

  private resolveHeir(memberId: number): void {
    // 家主位空缺有两种表现：currentHeadId 已被清空，或还指着一位已亡故 / 离族 / 入宫的家主。
    // 只判断 null 时，玩家在家主刚过世、还没推进年份的情况下点继承，会被当成「指定候选」，
    // 只写 designatedHeirId 却不换人，看起来就像「家主不能继承」。
    const head = getMember(this.state, this.state.currentHeadId);
    const isSuccession = !head || !head.alive || head.departed || head.inPalace;
    // 家主空缺属于「必须立刻有人接钥匙」的场合：只剩未成年子嗣时也要让幼主临事，
    // 否则玩家在继承安排里点谁都会被告知「需满 18 岁」，整局就此卡死。
    const result = isSuccession ? selectHeir(this.state, memberId, true) : designateHeir(this.state, memberId);
    if (result.ok) this.sfx(isSuccession ? 'inherit' : 'confirm', 0.5);
    this.closeModal();
    this.showToast(result.message);
    if (result.ok) this.persistState();
    this.renderContent();
  }

  /** 地图剧情立绘：只给红颜/妾室候选剧情使用，普通遭遇不再画占位框。 */
  private addMapPortrait(slot: string, x: number, y: number): void {
    const width = FamilyScene.PORTRAIT_FRAME_WIDTH;
    const height = FamilyScene.PORTRAIT_FRAME_HEIGHT;
    const frame = this.add.graphics();
    frame.fillStyle(0x0b1715, 0.96);
    frame.fillRoundedRect(x - width / 2, y - height / 2, width, height, 8);
    frame.lineStyle(1.5, C.amber, 0.78);
    frame.strokeRoundedRect(x - width / 2, y - height / 2, width, height, 8);
    frame.lineStyle(1, C.jade, 0.28);
    frame.strokeRoundedRect(x - width / 2 + 6, y - height / 2 + 6, width - 12, height - 12, 6);
    this.modal?.add(frame);

    if (this.hasAsset(slot)) {
      const portraitImage = this.add.image(x, y, slot).setOrigin(0.5);
      const portraitSource = this.textures.get(slot).getSourceImage() as HTMLImageElement;
      const portraitScale = Math.min(
        (width - 12) / portraitSource.width,
        (height - 12) / portraitSource.height,
      );
      portraitImage.setDisplaySize(
        portraitSource.width * portraitScale,
        portraitSource.height * portraitScale,
      );
      this.modal?.add(portraitImage);
      return;
    }

    const silhouette = this.add.graphics();
    silhouette.fillStyle(C.jade, 0.3);
    silhouette.fillCircle(x, y - 28, 20);
    silhouette.fillRoundedRect(x - 27, y + 2, 54, 42, 14);
    silhouette.lineStyle(1, C.highlight, 0.6);
    silhouette.strokeCircle(x, y - 28, 20);
    silhouette.strokeRoundedRect(x - 27, y + 2, 54, 42, 14);
    const slotLabel = slot.replace(/^portrait-/, '').split('-').join(' ');
    const label = this.text(x, y + 50, '立绘占位', 11, C.amber, '700').setOrigin(0.5);
    const key = this.text(x, y + 68, slotLabel, 9, C.muted).setOrigin(0.5);
    key.setWordWrapWidth(width - 14, true);
    this.modal?.add([silhouette, label, key]);
  }

  private mapEventPortraitSlot(event: MapStoryEvent): string | undefined {
    // 只有会进入家门的红颜/妾室候选需要立绘，其余遭遇只保留文字叙事。
    return event.candidate?.portraitSlot;
  }

  private addMapEventCard(event: MapStoryEvent): number {
    const portraitSlot = this.mapEventPortraitSlot(event);
    const hasPortrait = Boolean(portraitSlot);
    const cardTop = this.modalContentTop + 8;
    const body = this.text(40, cardTop, event.body, hasPortrait ? 17 : 18, C.ink);
    body.setWordWrapWidth(hasPortrait ? 222 : 350, true);
    body.setLineSpacing(7);
    this.modal?.add(body);
    const originY = cardTop + body.height + 16;
    const origin = this.text(40, originY, event.origin, 15, C.amber, '700');
    this.modal?.add(origin);
    if (portraitSlot) this.addMapPortrait(portraitSlot, 330, cardTop + 102);

    if (!event.candidate) return Math.max(cardTop + 202, originY + 28);
    const candidate = event.candidate;
    const candidateTop = Math.max(cardTop + 202, originY + 44);
    this.modal?.add(this.text(40, candidateTop, `${candidate.displayName} · ${candidate.origin}`, 18, C.highlight, '700'));
    const verdict = this.text(40, candidateTop + 32, candidate.verdict, 15, C.muted);
    verdict.setWordWrapWidth(350, true);
    verdict.setLineSpacing(5);
    this.modal?.add(verdict);
    // 属性仍用于入府后的角色成长，但事件卡只保留人物判断，避免信息堆叠挤压选项。
    return Math.max(430, candidateTop + 32 + verdict.height + 22);
  }

  private mapToneLabel(tone: 'opportunity' | 'risk' | 'rare'): string {
    return tone === 'rare' ? '稀有' : tone === 'risk' ? '风险' : '机缘';
  }

  private openExpeditionModal(): void {
    this.notePage(`openExpeditionModal()`, () => this.openExpeditionModal());
    if (ensureMapEncounters(this.state)) this.persistState();
    this.openModal(
      '远行驿站',
      `本年亲自远行动力 ${this.state.travelActions}/3 · 每年免费恢复 2 点 · 派遣族人会占用其本年分工产出。`,
    );
    this.modalBackAction = undefined; // 返回交给历史栈：上一页或主界面
    const pending = this.state.pendingMapEncounterId
      ? this.state.mapEncounters.find((marker) => marker.id === this.state.pendingMapEncounterId)
      : undefined;
    let cursor = this.modalContentTop;
    this.modal?.add(this.text(
      40,
      cursor,
      `亲自远行 ${this.state.travelActions}/3 · 全局储备 ${globalActionPowerOf(this.state)}`,
      14,
      this.state.travelActions > 0 || globalActionPowerOf(this.state) > 0 ? C.jade : C.clay,
      '700',
    ));
    cursor += 32;
    this.modal?.add(this.text(40, cursor, '行动力每年免费恢复；广告仅用于额外补充。', 13, C.muted));
    cursor += 30;
    // 远行动力广告：数据层早就有 claimTravelActionByAd，但界面上一直没有入口，
    // 玩家看到「广告仅用于额外补充」却找不到按钮。这里补上，限制交给数据层：
    // 满 3 点不可领、每年最多 1 次，界面只做文案提示，不做第二套判断。
    const adLeft = travelActionAdRemaining(this.state);
    if (this.state.travelActions < 3 && adLeft > 0) {
      this.modal?.add(this.button(
        215,
        cursor + 40,
        '看广告 · 家主行动力 +1',
        () => this.claimTravelActionWithAd(),
        C.amber,
        350,
        46,
      ));
      this.modal?.add(this.text(
        40,
        cursor + 70,
        `本年还可补充 ${adLeft} 次 · 行动力满 3 点后不可再领`,
        12,
        C.muted,
      ));
      cursor += 90;
    }
    if (pending) {
      // 文案控制在单行内，否则会压到下方两枚按钮。
      this.modal?.add(this.text(40, cursor, '遭遇尚未收尾；可继续处理或折返。', 15, C.clay, '700'));
      this.modal?.add(this.button(
        125,
        cursor + 52,
        '继续处理',
        () => this.openMapEncounter(pending.id, () => this.openExpeditionModal()),
        C.clay,
        150,
        48,
      ));
      this.modal?.add(this.button(
        305,
        cursor + 52,
        '折返，暂不处理',
        () => this.abandonMapJourney(pending.id),
        C.panelRaised,
        150,
        48,
      ));
      cursor += 118;
    }
    const markers = this.state.mapEncounters
      .filter((marker) => marker.expiresYear >= this.state.year)
      .filter((marker) => marker.id !== pending?.id);
    if (!markers.length && !pending) {
      this.modal?.add(this.text(40, cursor, '本年暂时没有新的地图遭遇。', 14, C.muted));
      cursor += 54;
    } else if (markers.length) {
      this.modal?.add(this.text(40, cursor, '地图遭遇', 15, C.amber, '700'));
      cursor += 34;
      markers.forEach((marker) => {
        const event = mapStoryEventForMarker(marker);
        if (!event) return;
        const color = this.mapEncounterColor(marker.tone);
        this.modal?.add(this.button(215, cursor, `${event.title} · ${MAP_REGION_LABELS[marker.region]}`, () => {
          this.openMapEncounter(marker.id, () => this.openExpeditionModal());
        }, color, 350, 48));
        this.modal?.add(this.text(
          40,
          cursor + 29,
          `${this.mapToneLabel(marker.tone)} · ${event.origin}`,
          12,
          C.muted,
        ));
        cursor += 76;
      });
    }

    const legacyTop = Math.max(FamilyScene.DESIGN_H - 152, cursor + 54);
    this.modal?.add(this.text(40, legacyTop, '常规采集', 13, C.muted, '700'));
    this.modal?.add(this.button(125, legacyTop + 38, '赶山', () => this.resolveExpedition('赶山'), C.jade, 150, 48));
    this.modal?.add(this.button(305, legacyTop + 38, '赶海', () => this.resolveExpedition('赶海'), C.amber, 150, 48));
    this.modal?.add(this.text(
      40,
      legacyTop + 75,
      `药材 ${this.state.medicine} · 珍宝 ${this.state.treasures.join('、') || '暂无'}`,
      12,
      C.muted,
    ));
  }

  private openMapEncounter(
    markerId: string,
    parentAction: () => void = () => this.openRealmMap(),
  ): void {
    const marker = this.state.mapEncounters.find((item) => item.id === markerId);
    const event = marker ? mapStoryEventForMarker(marker) : undefined;
    if (!marker || !event) {
      this.sfx('denied', 0.4);
      this.showToast('这处遭遇已经随年份散去了。');
      return;
    }
    const portraitSlot = this.mapEventPortraitSlot(event);
    if (portraitSlot
      && FamilyScene.MOUNTED_MAP_PORTRAITS.has(portraitSlot)
      && !this.hasAsset(portraitSlot)) {
      this.ensureAssets(
        [portraitSlot],
        () => this.openMapEncounter(markerId, parentAction),
        '正在准备人物立绘，请稍候。',
      );
      return;
    }
    if (this.state.pendingMapEncounterId === markerId) {
      this.openMapEncounterChoices(markerId, parentAction);
      return;
    }
    this.openModalWithBack(
      `地图遭遇 · ${event.title}`,
      `${event.origin} · ${this.mapToneLabel(event.tone)} · 家主行动力 ${this.state.travelActions}/3`,
      parentAction,
    );
    const cardBottom = this.addMapEventCard(event);
    const actionY = Math.max(this.modalContentTop + (event.candidate ? 312 : 212), cardBottom + 34);
    const canSpendJourneyAction = this.state.travelActions > 0 || globalActionPowerOf(this.state) > 0;
    this.modal?.add(this.button(
      125,
      actionY,
      `家主亲自远行 · 8 银 · ${this.state.travelActions}/3`,
      () => this.beginMapJourney(markerId),
      canSpendJourneyAction && this.state.silver >= 8 ? C.jade : C.panelRaised,
      190,
      50,
    ));
    this.modal?.add(this.button(
      305,
      actionY,
      '派遣族人',
      () => this.openMapDispatchModal(markerId),
      C.amber,
      150,
      50,
    ));
    this.modal?.add(this.text(
      40,
      actionY + 40,
      `亲自远行优先消耗年度行动力，不足时再消耗 1 点全局储备；另需 8 银。`,
      15,
      C.muted,
    ));
  }

  private beginMapJourney(markerId: string): void {
    const result = startMapJourney(this.state, markerId);
    if (!result.ok) {
      this.sfx('denied', 0.4);
      this.showToast(result.message);
      return;
    }
    this.sfx('explore', 0.5);
    this.persistState();
    const encounterParent = this.modalBackAction ?? (() => this.openRealmMap());
    this.openMapEncounterChoices(
      markerId,
      () => this.openMapEncounter(markerId, encounterParent),
    );
  }

  private openMapEncounterChoices(
    markerId: string,
    backAction: () => void = () => this.openMapEncounter(markerId),
  ): void {
    const marker = this.state.mapEncounters.find((item) => item.id === markerId);
    const event = marker ? mapStoryEventForMarker(marker) : undefined;
    if (!marker || !event) {
      this.sfx('denied', 0.4);
      this.showToast('这处遭遇已经不在地图上。');
      return;
    }
    const portraitSlot = this.mapEventPortraitSlot(event);
    if (portraitSlot
      && FamilyScene.MOUNTED_MAP_PORTRAITS.has(portraitSlot)
      && !this.hasAsset(portraitSlot)) {
      this.ensureAssets(
        [portraitSlot],
        () => this.openMapEncounterChoices(markerId, backAction),
        '正在准备人物立绘，请稍候。',
      );
      return;
    }
    this.openModalWithBack(
      `处理遭遇 · ${event.title}`,
      `${event.origin} · 家主已在途中`,
      backAction,
    );
    const cardBottom = this.addMapEventCard(event);
    const startY = Math.max(this.modalContentTop + (event.candidate ? 272 : 172), cardBottom + 24);
    // 先量出每条说明的实际行高，再统一排布：说明换行时压缩行距，
    // 让底部「折返」始终留在安全区内，不会压住最后一条说明。
    const details = event.choices.map((choice) => {
      const requirement = mapChoiceRequirement(this.state, choice);
      const detailText = this.text(
        0,
        -3000,
        requirement ? `不可选：${requirement}` : choice.detail,
        15,
        requirement ? C.clay : C.muted,
      );
      detailText.setWordWrapWidth(350, true);
      detailText.setLineSpacing(4);
      return { requirement, detailText, height: detailText.height };
    });
    // 正常排版不够时改用紧凑按钮，极窄画布再按剩余空间均分。
    const layout = layoutMapChoices(startY, details.map((item) => item.height), FamilyScene.DESIGN_H);
    let cursor = startY;
    event.choices.forEach((choice, index) => {
      const { requirement, detailText } = details[index];
      const tone = choice.kind === 'risk' ? C.clay : choice.kind === 'treasure' ? C.amber : choice.kind === 'concubine' ? C.violet : C.jade;
      this.modal?.add(this.button(
        215,
        cursor,
        choice.label,
        () => this.resolveMapChoice(markerId, index),
        requirement ? C.panelRaised : tone,
        350,
        layout.buttonHeight,
      ));
      detailText.setPosition(40, cursor + layout.detailGap);
      this.modal?.add(detailText);
      // 说明可能换成两行；下一枚按钮要避开说明底部，不能只按固定高度推进。
      cursor += layout.steps[index];
    });
    // 兜底出口：所有选项都付不起时，玩家必须能全身而退，
    // 否则「遭遇未处理」会同时锁死远行与推进年份。
    this.modal?.add(this.button(
      215,
      layout.retreatY,
      '折返 · 遭遇留存，车马费不退',
      () => this.abandonMapJourney(markerId),
      C.panelRaised,
      330,
      layout.retreatHeight,
    ));
  }

  private abandonMapJourney(markerId: string): void {
    const result = abandonMapEncounter(this.state, markerId);
    if (!result.ok) {
      this.sfx('denied', 0.4);
      this.showToast(result.message);
      return;
    }
    this.sfx('close', 0.45);
    this.closeModal();
    this.showToast(result.message);
    this.persistState();
    this.renderContent();
  }

  private resolveMapChoice(markerId: string, choiceIndex: number): void {
    const result = resolveMapEncounterChoice(this.state, markerId, choiceIndex);
    if (!result.ok) {
      this.sfx('denied', 0.4);
      this.showToast(result.message);
      return;
    }
    this.sfx(result.rare ? 'explore-rare' : 'explore', 0.5);
    this.closeModal();
    this.showToast(result.message);
    this.persistState();
    this.renderContent();
  }

  private openMapDispatchModal(markerId: string): void {
    const marker = this.state.mapEncounters.find((item) => item.id === markerId);
    const event = marker ? mapStoryEventForMarker(marker) : undefined;
    if (!marker || !event) {
      this.showToast('这处遭遇已经不在地图上。');
      return;
    }
    const encounterParent = this.modalBackAction ?? (() => this.openRealmMap());
    this.openModalWithBack(
      '派遣族人',
      `${event.title} · 会占用本年分工`,
      () => this.openMapEncounter(markerId, encounterParent),
    );
    const candidates = adultDispatchCandidates(this.state);
    if (!candidates.length) {
      this.modal?.add(this.text(40, 220, '目前没有可派遣的成年族人。', 14, C.muted));
      return;
    }
    candidates.slice(0, 7).forEach((member, index) => {
      const y = 166 + index * 68;
      const gain = formatDivisionGain(divisionAnnualGain(this.state, member, member.division));
      const row = this.button(
        215,
        y,
        '',
        () => this.resolveMapDispatch(markerId, member.id),
        index % 2 ? C.amber : C.jade,
        370,
        58,
      );
      row.add(this.text(-168, -18, `${member.name} · ${member.division}`, 14, C.ink, '700'));
      row.add(this.text(-168, 5, `放弃本年：${gain.headline.replace(/^每年 /, '')}`, 12, C.muted));
      this.modal?.add(row);
    });
  }

  private resolveMapDispatch(markerId: string, memberId: number): void {
    const result: MapActionResult = dispatchMapEncounter(this.state, markerId, memberId);
    if (!result.ok) {
      this.sfx('denied', 0.4);
      this.showToast(result.message);
      return;
    }
    this.sfx(result.rare ? 'explore-rare' : 'explore', 0.5);
    this.closeModal();
    this.showToast(result.message);
    this.persistState();
    this.renderContent();
  }

  private openHistoryModal(): void {
    this.notePage(`openHistoryModal()`, () => this.openHistoryModal());
    this.openModal('家族纪事', '每一次选择都会留下记录。');
    this.modalBackAction = () => this.openMapHub('family');
    const history = this.state.eventHistory.slice(0, 8);
    if (!history.length) {
      this.modal?.add(this.text(40, 220, '族谱还没有留下太多故事。', 16, C.ink));
    }
    // Stack entries by their actual wrapped height so long entries never
// overlap the next one.
    let historyY = 145;
    history.forEach((entry) => {
      const line = this.text(40, historyY, entry, 16, C.ink, '600');
      line.setWordWrapWidth(350, true);
      line.setLineSpacing(5);
      this.modal?.add(line);
      historyY += (line.height || 24) + 16;
    });
  }

  private openModal(title: string, subtitle: string, backgroundKey?: string, onClose?: () => void): void {
    this.destroyTutorialOverlay();
    // 每次开新弹层都推进页面域代号：上一页还没回来的素材回调不得往新页面上画东西。
    // （主界面列表重绘只推进 contentRenderGeneration，不再误伤弹层的素材回调。）
    this.assetRequestGeneration += 1;
    // 开新面板时自动把「上一页」压栈：任何页面跳转都自然形成层级，
    // 不依赖每个页面手写父级（漏写就会返回键失效或越级跳回大地图）。
    // 同 key 的原地刷新不重复压栈。
    const prevKey = this.currentPageKey;
    const prevRebuild = prevKey ? this.pageRebuilds.get(prevKey) : undefined;
    if (prevRebuild && prevKey !== this.pendingPageKey) {
      const top = this.modalBackStack[this.modalBackStack.length - 1] as unknown as { pageKey?: string } | undefined;
      const tagged = prevRebuild as unknown as { pageKey?: string };
      tagged.pageKey = prevKey;
      if (top !== (tagged as unknown as () => void)) {
        this.modalBackStack.push(tagged as unknown as () => void);
        if (this.modalBackStack.length > 20) this.modalBackStack.splice(0, this.modalBackStack.length - 20);
      }
    }
    // 页面标识换成新页：notePage 已登记的用它，没登记的先用一个占位空值。
    this.currentPageKey = this.pendingPageKey;
    this.pendingPageKey = '';
    // 这里只重置当前页的返回声明；页面建好后自己会重新声明。
    this.backActionInternal = undefined;
    this.modalBackHit = undefined;
    this.modalBackLabel = undefined;
    this.destroyModalOnly();
    this.killTweensInTree(this.toast);
    this.toast?.destroy();
    this.toast = undefined;
    this.setFrameVisible(false);
    // 主菜单之上弹窗时先隐藏菜单：面板底色是半透明的，否则会透出菜单文字
    if (this.mainMenuOverlay) {
      this.mainMenuOverlay.setVisible(false);
      this.menuHiddenForModal = true;
    }
    this.modal = this.add.container(0, 0).setDepth(50);
    if (backgroundKey) {
      this.modal.add(this.addCoverBackground(backgroundKey));
      this.modal.add(this.fullScreenFill(C.bg, 0.18));
    } else {
      this.modal.add(this.fullScreenFill(C.bg, 0.98));
    }
    this.modal.add(this.add.image(215, 58, 'ui-modal-title').setDisplaySize(400, 58));
    this.modal.add(this.text(30, 53, title, 24, C.ink, '700'));
    const modalSubtitle = this.text(30, 92, subtitle, 16, C.ink);
    modalSubtitle.setWordWrapWidth(372, true);
    modalSubtitle.setLineSpacing(4);
    // Phaser 的 Text 高度是懒更新：换行生效后必须手动刷新一次，
    // 否则窄屏副标题折成两行时 modalContentTop 仍按一行算，内容会压上去。
    modalSubtitle.updateText();
    this.modal.add(modalSubtitle);
    this.modalContentTop = Math.max(132, modalSubtitle.y + modalSubtitle.height + 18);
    // 返回键常驻创建、默认隐藏：是否为当前页显示由 syncBackButton() 决定。
    // 这样「先 openModal、后赋 modalBackAction」的页面也能立刻长出返回键。
    this.modalBackHit = this.add.rectangle(345, 54, 42, 42, 0x000000, 0.001)
      .setInteractive({ useHandCursor: true });
    this.modalBackHit.on('pointerdown', () => { this.sfx('close', 0.42); this.goBackModal(); });
    this.modal.add(this.modalBackHit);
    this.modalBackLabel = this.add.text(345, 54, '‹', {
      fontFamily: 'sans-serif',
      fontSize: '30px',
      color: this.color(C.ink),
      fontStyle: 'bold',
    }).setOrigin(0.5);
    this.modal.add(this.modalBackLabel);
    this.syncBackButton();
    const closeHit = this.add.rectangle(397, 54, 42, 42, 0x000000, 0.001).setInteractive({ useHandCursor: true });
    closeHit.on('pointerdown', () => { this.sfx('close', 0.42); this.closeModal(); onClose?.(); });
    this.modal.add(closeHit);
    this.modal.add(this.add.text(397, 54, '×', { fontFamily: 'sans-serif', fontSize: '25px', color: this.color(C.ink), fontStyle: 'bold' }).setOrigin(0.5));
    this.suspendGameInput();
    this.mountRoot(this.modal!);
  }

  private openSurnameEditor(page?: number): void {
    this.closeModal();
    this.killTweensInTree(this.toast);
    this.toast?.destroy();
    this.toast = undefined;
    this.modal = this.add.container(0, 0).setDepth(50);
    this.modal.add(this.fullScreenFill(C.bg, 0.84));
    this.modal.add(
      this.add.rectangle(215, 408, 380, 410, C.panel, 0.98)
        .setStrokeStyle(2, C.amber, 0.82),
    );
    const pageSize = 12;
    const pageCount = Math.ceil(SURNAME_POOL.length / pageSize);
    const currentIndex = SURNAME_POOL.findIndex((surname) => surname === this.state.surname);
    const defaultPage = currentIndex >= 0 ? Math.floor(currentIndex / pageSize) : 0;
    const currentPage = Math.max(0, Math.min(page ?? defaultPage, pageCount - 1));
    const pageSurnames = SURNAME_POOL.slice(currentPage * pageSize, (currentPage + 1) * pageSize);
    this.modal.add(this.text(50, 224, '更换家姓', 24, C.ink, '700'));
    this.modal.add(this.text(50, 262, `常用姓氏 ${SURNAME_POOL.length} 个 · 第 ${currentPage + 1}/${pageCount} 页`, 14, C.muted));
    this.suspendGameInput();

    const cols = 4;
    const cellW = 78;
    const cellH = 42;
    const gapX = 10;
    const gapY = 8;
    const startX = 55;
    const startY = 300;

    const applySurname = (surname: string): void => {
      const oldSurname = this.state.surname;
      this.state.surname = surname;
      const foundingHead = this.state.currentHeadId != null
        ? this.state.members.find((member) => member.id === this.state.currentHeadId)
        : undefined;
      if (foundingHead) {
        const givenName = foundingHead.name.startsWith(oldSurname)
          ? foundingHead.name.slice(oldSurname.length)
          : '砚川';
        foundingHead.name = `${surname}${givenName || '砚川'}`;
      }
      this.persistState();
      this.closeModal();
      this.renderIntroOverlay(0);
    };

    pageSurnames.forEach((surname, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const cx = startX + col * (cellW + gapX) + cellW / 2;
      const cy = startY + row * (cellH + gapY) + cellH / 2;
      const isCurrent = this.state.surname === surname;
      const btn = this.button(cx, cy, surname, () => applySurname(surname), isCurrent ? C.amber : C.panelRaised, cellW, cellH);
      this.modal?.add(btn);
    });

    this.modal?.add(this.button(84, 484, '上一页', () => {
      if (currentPage > 0) this.openSurnameEditor(currentPage - 1);
    }, currentPage > 0 ? C.panelRaised : C.line, 92, 38));
    this.modal?.add(this.button(215, 484, '随机换一个', () => {
      const alternatives = SURNAME_POOL.filter((surname) => surname !== this.state.surname);
      const next = alternatives[Math.floor(Math.random() * alternatives.length)];
      if (next) applySurname(next);
    }, C.jade, 124, 38));
    this.modal?.add(this.button(346, 484, '下一页', () => {
      if (currentPage < pageCount - 1) this.openSurnameEditor(currentPage + 1);
    }, currentPage < pageCount - 1 ? C.panelRaised : C.line, 92, 38));
    this.modal?.add(this.text(215, 520, `${currentPage + 1} / ${pageCount}`, 13, C.muted, '700').setOrigin(0.5));
    this.modal?.add(this.button(215, 568, '取消', () => this.closeModal(), C.panelRaised, 140, 40));
    this.mountRoot(this.modal!);
  }

  private goBackModal(): void {
    // 一次只退一层：页面栈存的就是「上一页本身」，优先用它（最精确）。
    // 页面自己声明的父级只在栈空时兜底（从主界面直接进入的顶层页）。
    const declared = this.backActionInternal;
    const stack = this.modalBackStack;
    const previous = stack.pop();
    this.backActionInternal = undefined;
    this.currentPageKey = '';
    const target = previous ?? declared;
    if (target) {
      this.destroyModalOnly();
      target();
      return;
    }
    this.closeModal();
  }

  /**
   * 同步标题栏「‹ 返回」的显隐。
   *
   * 判定口径：
   * 1. 当前页设了 modalBackAction（同层跳转目标，如「书院详情 → 书院地图」）→ 显示；
   * 2. 否则返回栈里还有上一层 → 显示；
   * 3. 两者都没有 → 隐藏（顶层页只剩「×」关闭）。
   * 返回键若隐藏必须同时关掉交互，避免看不见却挡住标题文字。
   */
  private syncBackButton(): void {
    if (!this.modal) return;
    // 每一页都必须有回到上一层的入口，任何情况下都不隐藏：
    // 没有父级、页面栈也空时，返回键退化为「关闭弹层回主界面」。
    this.modalBackHit?.setVisible(true).setActive(true);
    if (this.modalBackHit && (!this.modalBackHit.input || !this.modalBackHit.input.enabled)) {
      this.modalBackHit.setInteractive({ useHandCursor: true });
    }
    this.modalBackLabel?.setVisible(true);
  }

  /**
   * 登记「这一页怎么重建」。真正的入栈由 openModal() 统一完成：
   * 每次开新面板时，把上一页的重建入口压栈，任何页面跳转都自然形成层级，
   * 不依赖各页手写父级（漏写就会返回键失效或越级跳回大地图）。
   */
  private notePage(key: string, rebuild: () => void): void {
    this.pageRebuilds.set(key, rebuild);
    this.pendingPageKey = key;
  }

  /**
   * 原地刷新当前页：操作后重建同一个面板，但不进历史栈、不丢返回入口。
   * 早期写法是「modalBackStack = []; destroyModalOnly(); openXxx();」，
   * 会把 openModal 刚压进去的上一层一起清掉，返回到某一页就成了死键。
   */
  private reopenInPlace(build: () => void): void {
    const savedBack = this.backActionInternal;
    const savedKey = this.currentPageKey;
    this.backActionInternal = undefined;
    this.destroyModalOnly();
    build();
    if (this.modal) {
      // 原地刷新不是新页面：父级声明与页面标识都原样保留。
      this.backActionInternal = savedBack;
      this.currentPageKey = savedKey;
      this.syncBackButton();
    }
  }

  private suspendGameInput(): void {
    // Only disable objects that are currently enabled, and remember them so
    // resume can restore exactly those (never force-enable a genuinely disabled one).
    this.suspendedInputObjects = [];
    const collect = (obj: any): void => {
      if (obj.input && obj.input.enabled) {
        obj.input.enabled = false;
        this.suspendedInputObjects.push(obj);
      }
      if (Array.isArray(obj.list)) obj.list.forEach(collect);
    };
    collect(this.content);
    collect(this.frameContainer);
  }
  private resumeGameInput(): void {
    this.suspendedInputObjects.forEach((obj: any) => { if (obj.input) obj.input.enabled = true; });
    this.suspendedInputObjects = [];
  }

  private destroyModalOnly(): void {
    this.leaderboardRequestId += 1;
    this.modalContentTop = 132;
    if (this.genealogyWheelHandler) {
      this.input.off('wheel', this.genealogyWheelHandler);
      this.genealogyWheelHandler = undefined;
    }
    this.input.off('pointerdown', this.onGenealogyPointerDown);
    this.input.off('pointermove', this.onGenealogyPointerMove);
    this.input.off('pointerup', this.onGenealogyPointerUp);
    this.genealogyPointers.clear();
    this.genealogyDragging = false;
    this.genealogyRebuildTimer?.remove(false);
    this.genealogyRebuildTimer = undefined;
    this.rebuildGenealogyNodes = undefined;
    this.genealogyGraph = undefined;
    this.genealogyScaleText = undefined;
    this.genealogyScaleSummary = '';
    this.genealogyMaskShape?.destroy();
    this.genealogyMaskShape = undefined;
    this.genealogyHitArea = undefined;
    this.reportContent = undefined;
    this.reportMaskShape?.destroy();
    this.reportMaskShape = undefined;
    this.reportHitArea = undefined;
    this.reportScrollThumb = undefined;
    this.reportDragging = false;
    this.teardownMap();
    this.modalBackHit = undefined;
    this.modalBackLabel = undefined;
    this.surnameInput?.destroy();
    this.surnameInput = undefined;
    this.resumeGameInput();
    this.killTweensInTree(this.modal);
    this.modal?.destroy(true);
    this.modal = undefined;
  }

  private closeModal(): void {
    // 让尚未完成的专属地图加载回调失效，避免关闭后误操作新打开的弹窗。
    this.dedicatedMapLoadToken += 1;
    this.modalBackStack = [];
    // 关闭即代表页面链结束：不清空当前页标识的话，下一次打开弹层会把
    // 早已关闭的旧页面当成「上一层」压栈，返回键就会跳到不相干的页面。
    this.currentPageKey = '';
    this.pendingPageKey = '';
    this.modalBackAction = undefined;
    this.destroyModalOnly();
    if (this.menuHiddenForModal) {
      this.mainMenuOverlay?.setVisible(true);
      this.menuHiddenForModal = false;
    }
    if (!this.mainMenuOverlay && !this.introOverlay) this.setFrameVisible(true);
    // 回到主界面时如果状态动过，补一次重绘：红点、待办家事、大地图角标全部对齐真实状态。
    if (this.mainContentDirty && !this.mainMenuOverlay && !this.introOverlay && this.content?.visible) {
      this.mainContentDirty = false;
      this.renderContent();
      return;
    }
    if (!this.modal && this.content?.visible && this.shouldShowTutorial()) {
      this.showOpeningTutorial(this.state.tutorialStep ?? 0);
    }
  }

  private renderIntroOverlay(step: number): void {
    this.assetRequestGeneration += 1;
    this.setSceneBackground('bg-opening');
    this.content.setVisible(false);
    this.setFrameVisible(false);
    this.tabButtons.forEach((button) => button.disableInteractive());
    const reduceMotion = typeof window !== 'undefined'
      && typeof window.matchMedia === 'function'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.killTweensInTree(this.introOverlay);
    this.introOverlay?.destroy(true);
    this.introOverlay = this.add.container(0, 0).setDepth(30).setAlpha(0);
    // Keep the artwork recognizable on narrow/mobile previews; the panel
    // itself remains opaque enough to preserve text contrast.
    const veil = this.fullScreenFill(C.bg, 0.56);
    this.introOverlay.add(veil);
    // 左上角并排：设置 + 返回主界面，开局流程里也随时能退出，不必靠系统返回键关掉游戏
    this.introOverlay.add(this.cornerIconButton(40, 68, '⚙', () => this.openMenuSettings()));
    // 回退放在左下角：避开平台容器顶部自带的关闭按钮
    this.introOverlay.add(this.button(76, FamilyScene.DESIGN_H - 66, '‹ 主界面', () => this.abortToMainMenu(), C.panelRaised, 112, 42));
    // 面板整块按画布高度居中：平台画布偏窄时整体上移，底部按钮不会被裁掉
    const panelBaseY = (FamilyScene.DESIGN_H - 955) / 2;
    const panelLayer = this.add.container(0, panelBaseY + (reduceMotion ? 0 : 14)).setAlpha(reduceMotion ? 1 : 0);
    this.introPanelLayer = panelLayer;
    this.introOverlay.add(panelLayer);
    const panel = this.add.rectangle(215, 500, 390, 690, C.panel, 0.72)
      .setStrokeStyle(1, C.amber, 0.55);
    const panelInner = this.add.rectangle(215, 500, 378, 678, C.panelRaised, 0.18)
      .setStrokeStyle(1, C.jade, 0.24);
    const topRule = this.add.rectangle(40, 166, 350, 2, C.amber, 0.7).setOrigin(0, 0.5);
    const bottomRule = this.add.rectangle(40, 788, 350, 1, C.line, 0.8).setOrigin(0, 0.5);
    panelLayer.add([panel, panelInner, topRule, bottomRule]);
    panelLayer.add(this.text(40, 140, '祖脉开篇 · 第一卷', 15, C.jade, '700'));
    panelLayer.add(this.text(390, 140, `${step + 1} / 5`, 13, C.amber, '700').setOrigin(1, 0));
    let activeDot: Phaser.GameObjects.Arc | undefined;
    for (let index = 0; index < 5; index += 1) {
      const dot = this.add.circle(40 + index * 18, 183, index === step ? 4 : 2.5, index === step ? C.amber : C.muted, index === step ? 1 : 0.6);
      panelLayer.add(dot);
      if (index === step) activeDot = dot;
    }
    const introTitles = ['一炷香起，百年家声', '先定你身处的时代', '再选一条国策', '择一处安身', '最后立下家训'];
    const introSubtitles = ['先定家名，再定第一步。', '时代决定最先遇到的风浪。', '国策决定开局手里的余粮。', '地势决定家族先靠什么活下去。', '家训决定遇到岔路时怎么选。'];
    const title = this.text(40, 214, introTitles[step], 28, C.ink, '700');
    const subtitle = this.text(40, 260, introSubtitles[step], 15, C.muted);
    title.setAlpha(reduceMotion ? 1 : 0);
    subtitle.setAlpha(reduceMotion ? 1 : 0);
    panelLayer.add([title, subtitle]);
    panelLayer.add(this.add.rectangle(40, 298, 350, 1, C.line, 0.8).setOrigin(0, 0.5));
    if (step === 0) {
      panelLayer.add(this.text(40, 340, '你带着一纸族谱，来到溪州以东。\n先定家名，再点燃第一炷香。\n\n后面的选择，会影响家族起步。', 16, C.ink));
      this.addIntroButton(680, `家姓：${this.state.surname} · 点击更换`, () => {
        this.openSurnameEditor();
      }, C.amber);
      this.addIntroButton(770, '点燃第一炷香', () => this.renderIntroOverlay(1));
    } else if (step === 1) {
      this.addIntroButton(430, '永昌盛世 · 经济稳', () => { this.state.dynasty = '永昌盛世'; this.renderIntroOverlay(2); }, C.jade);
      this.addIntroButton(530, '边陲乱世 · 武风强', () => { this.state.dynasty = '边陲乱世'; this.renderIntroOverlay(2); }, C.clay);
      this.addIntroButton(630, '百家争鸣 · 文脉旺', () => { this.state.dynasty = '百家争鸣'; this.renderIntroOverlay(2); }, C.amber);
    } else if (step === 2) {
      this.addIntroButton(430, '生子嗣 · 玉简 +3', () => { this.state.policy = '生子嗣玉简 +3'; this.state.activePolicies = ['生子嗣玉简 +3']; this.renderIntroOverlay(3); }, C.jade);
      this.addIntroButton(530, '农桑本位 · 银钱 +40', () => { this.state.policy = '农桑本位'; this.state.activePolicies = ['农桑本位']; this.renderIntroOverlay(3); }, C.amber);
      this.addIntroButton(630, '科举兴学 · 文才 +5', () => { this.state.policy = '科举兴学'; this.state.activePolicies = ['科举兴学']; this.renderIntroOverlay(3); }, C.clay);
    } else if (step === 3) {
      this.addIntroButton(430, '溪州河谷 · 水路', () => { this.state.houseOrigin = '溪州河谷'; this.renderIntroOverlay(4); }, C.jade);
      this.addIntroButton(530, '南城旧坊 · 商旅', () => { this.state.houseOrigin = '南城旧坊'; this.renderIntroOverlay(4); }, C.amber);
      this.addIntroButton(630, '北关山麓 · 坚忍', () => { this.state.houseOrigin = '北关山麓'; this.renderIntroOverlay(4); }, C.clay);
    } else {
      this.addIntroButton(430, '厚生 · 先顾温饱', () => this.finishIntro('厚生 · 慎行'), C.jade);
      this.addIntroButton(530, '砺学 · 读书明理', () => this.finishIntro('砺学 · 明志'), C.amber);
      this.addIntroButton(630, '守义 · 以信立家', () => this.finishIntro('守义 · 守信'), C.clay);
    }
    this.tweens.add({
      targets: this.introOverlay,
      alpha: 1,
      duration: reduceMotion ? 0 : 260,
      ease: 'Cubic.easeOut',
    });
    this.tweens.add({
      targets: panelLayer,
      y: panelBaseY,
      alpha: 1,
      duration: reduceMotion ? 0 : 360,
      ease: 'Cubic.easeOut',
    });
    this.tweens.add({
      targets: title,
      y: { from: 228, to: 214 },
      alpha: 1,
      duration: reduceMotion ? 0 : 340,
      ease: 'Back.easeOut',
    });
    this.tweens.add({
      targets: subtitle,
      y: { from: 270, to: 260 },
      alpha: 1,
      delay: reduceMotion ? 0 : 55,
      duration: reduceMotion ? 0 : 280,
      ease: 'Cubic.easeOut',
    });
    if (activeDot) {
      this.tweens.add({
        targets: activeDot,
        scale: { from: 0.7, to: 1 },
        duration: reduceMotion ? 0 : 360,
        ease: 'Back.easeOut',
      });
    }
    this.mountRoot(this.introOverlay!);
  }

  private addIntroButton(y: number, label: string, onClick: () => void, color = C.clay): void {
    const button = this.button(215, y, label, onClick, color, 350, 52);
    button.setAlpha(0);
    (this.introPanelLayer ?? this.introOverlay)?.add(button);
    this.tweens.add({
      targets: button,
      alpha: 1,
      y: { from: y + 14, to: y },
      delay: typeof window !== 'undefined'
        && typeof window.matchMedia === 'function'
        && window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 0
        : Math.max(0, y - 300) * 0.35,
      duration: typeof window !== 'undefined'
        && typeof window.matchMedia === 'function'
        && window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 0
        : 280,
      ease: 'Cubic.easeOut',
    });
  }

  private finishIntro(houseRule: string): void {
    this.state.houseRule = houseRule;
    const policies = this.state.activePolicies?.length
      ? this.state.activePolicies
      : this.state.policy
        ? [this.state.policy]
        : [];
    this.state.activePolicies = policies.slice(0, 2);
    this.state.policy = this.state.activePolicies[0] ?? null;
    if (policies.includes('生子嗣玉简 +3')) this.state.jade += 3;
    if (policies.includes('农桑本位')) this.state.silver += 40;
    if (policies.includes('科举兴学')) this.state.members.forEach((m) => { m.culture = Math.min(100, m.culture + 5); });
    this.killTweensInTree(this.introOverlay);
    this.introOverlay?.destroy(true);
    this.introOverlay = undefined;
    this.showSpouseChoice();
  }

  private showSpouseChoice(): void {
    this.setFrameVisible(false);
    this.content.setVisible(false);
    this.spouseCandidates = [];
    const usedNames = new Set<string>();
    for (let i = 0; i < 3; i++) {
      let candidate = createExternalSuitor(this.state, '女', i);
      let tries = 0;
      while (usedNames.has(candidate.name) && tries < 15) {
        candidate = createExternalSuitor(this.state, '女', i + tries + 10);
        tries++;
      }
      usedNames.add(candidate.name);
      this.spouseCandidates.push(candidate);
    }
    this.spouseRerolled = false;
    this.renderSpouseOverlay();
  }

  private renderSpouseOverlay(): void {
    const portraitKeys = [...new Set(this.spouseCandidates.map((candidate) => `spouse-female-${(candidate.portraitVariant ?? 0) + 1}`))];
    if (portraitKeys.some((key) => !this.hasAsset(key))) {
      this.ensureAssets(portraitKeys, () => this.renderSpouseOverlay());
      return;
    }
    this.killTweensInTree(this.introOverlay);
    this.introOverlay?.destroy(true);
    this.introOverlay = this.add.container(0, 0).setDepth(30).setAlpha(0);
    const veil = this.fullScreenFill(C.bg, 0.88);
    this.introOverlay!.add(veil);
    this.introOverlay!.add(this.cornerIconButton(40, 68, '⚙', () => this.openMenuSettings()));
    this.introOverlay!.add(this.button(76, FamilyScene.DESIGN_H - 66, '‹ 主界面', () => this.abortToMainMenu(), C.panelRaised, 112, 42));
    this.introOverlay!.add(this.text(40, 120, '结发正室', 30, C.amber, '700'));
    this.introOverlay!.add(this.text(40, 165, '择一位贤妻入门，开枝散叶。正室一旦确定，不可更改。', 13, C.muted));
    this.introOverlay!.add(this.text(40, 184, '正室属性影响后代孩子天赋。', 12, C.highlight));

    // 三张候选卡按画布高度均分间距，底部按钮贴住画布底边：
    // 平台画布比设计稿更扁时整列自动收紧，不会把按钮挤出画面。
    const cardSpacing = Phaser.Math.Clamp((FamilyScene.DESIGN_H - 530) / 2, 176, 205);
    const actionY = FamilyScene.DESIGN_H - 66;
    this.spouseCandidates.forEach((c, i) => {
      const cy = 290 + i * cardSpacing;
      // Card background
      const card = this.add.rectangle(215, cy, 395, 170, C.panelRaised, 0.92).setStrokeStyle(1.5, C.amber, 0.6);
      this.introOverlay!.add(card);
      // Large portrait on left (spouse full body)
      const v = (c.portraitVariant ?? 0) + 1;
      const portraitKey = `spouse-female-${v}`;
      const portrait = this.add.image(95, cy, portraitKey);
      // Uniform height, preserve each portrait's native aspect ratio (no squashing)
      portrait.setDisplaySize(138 * (portrait.width / portrait.height), 138).setOrigin(0.5);
      this.introOverlay!.add(portrait);
      // Gold frame around portrait
      const frame = this.add.rectangle(95, cy, 98, 143, 0x000000, 0).setStrokeStyle(1.5, C.amber, 0.8);
      this.introOverlay!.add(frame);
      // Name
      this.introOverlay!.add(this.text(155, cy - 60, c.name, 20, C.ink, '700'));
      // 金色候选单独标出来，让「必出金相」看得见
      if (c.id === this.goldenCandidateId) {
        this.introOverlay!.add(this.text(390, cy - 76, '金相', 12, C.amber, '700').setOrigin(1, 0));
      }
      // Stats：数值按品阶上色，金色（神品）一眼可辨
      const statCol = (x: number, ty: number, label: string, value: number): void => {
        this.introOverlay!.add(this.text(x, ty, label, 13, C.muted));
        this.introOverlay!.add(this.text(x + 44, ty, String(value), 13, qualityColor(value), '700'));
      };
      statCol(155, cy - 30, '天资', c.talent);
      statCol(232, cy - 30, '体魄', c.vitality);
      statCol(155, cy - 5, '文才', c.culture);
      statCol(232, cy - 5, '武艺', c.martial);
      statCol(155, cy + 20, '见识', c.insight);
      this.introOverlay!.add(this.text(232, cy + 20, `年方 ${c.age}`, 13, C.muted));
      // Marry button
      const btn = this.button(345, cy + 35, '娶她', () => this.confirmSpouse(c.id), C.jade, 70, 38);
      this.introOverlay!.add(btn);
    });

    const regenerateCandidates = (forceGolden: boolean): void => {
      this.spouseCandidates = [];
      this.goldenCandidateId = null;
      const rerollNames = new Set<string>();
      for (let i = 0; i < 3; i++) {
        let candidate = createExternalSuitor(this.state, '女', Math.floor(Math.random() * 999));
        let tries = 0;
        while (rerollNames.has(candidate.name) && tries < 20) {
          candidate = createExternalSuitor(this.state, '女', Math.floor(Math.random() * 999));
          tries++;
        }
        rerollNames.add(candidate.name);
        this.spouseCandidates.push(candidate);
      }
      if (forceGolden) {
        // 激励广告的承诺：这一批必有一位五项全在金色线以上的正室候选
        let golden = createGoldenSuitor(this.state, '女');
        let tries = 0;
        while (rerollNames.has(golden.name) && tries < 20) {
          golden = createGoldenSuitor(this.state, '女');
          tries++;
        }
        rerollNames.add(golden.name);
        this.spouseCandidates[0] = golden;
        this.goldenCandidateId = golden.id;
      }
    };
    if (!this.spouseRerolled) {
      this.introOverlay!.add(this.button(252, actionY, '换一批媒人（仅一次）', () => {
        this.spouseRerolled = true;
        regenerateCandidates(false);
        this.renderSpouseOverlay();
      }, C.amber, 196, 42));
    } else {
      // 免费次数用完后，看激励广告继续刷新，且下一批必出全属性金色正室（IAA 点位，可选）
      this.introOverlay!.add(this.button(252, actionY, '看广告换一批（下批必出金相）', () => {
        this.playRewardAd('reroll-spouse', '广告未看完，未换媒人。').then((ad) => {
          if (!ad.ok) { this.showToast(ad.message); return; }
          regenerateCandidates(true);
          this.renderSpouseOverlay();
        });
      }, C.jade, 196, 42));
    }

    this.tweens.add({ targets: this.introOverlay, alpha: 1, duration: 300 });
    this.mountRoot(this.introOverlay!);
  }

  private confirmSpouse(chosenId: number): void {
    const chosen = this.spouseCandidates.find((c) => c.id === chosenId);
    if (!chosen) return;
    // Remove default spouse (id=2)
    this.state.members = this.state.members.filter((m) => m.id !== 2);
    // Set chosen as proper wife
    chosen.role = '正室';
    chosen.spouseId = 1;
    chosen.generation = 1;
    const head = this.state.members.find((m) => m.id === 1);
    if (head) head.spouseId = chosen.id;
    this.state.members.push(chosen);
    this.state.introComplete = true;
    this.state.tutorialStep = 0;
    this.state.tutorialSkipped = false;
    this.state.tutorialCompleted = false;
    this.killTweensInTree(this.introOverlay);
    this.introOverlay?.destroy(true);
    this.introOverlay = undefined;
    this.setFrameVisible(true);
    // 正室确认是新档第一次产生有效进度的节点，必须同步落盘。
    ensureRelationshipBootstrap(this.state);
    const updateGift = this.claimUpdateGift();
    this.persistState(true);
    this.renderContent();
    const giftToast = this.updateGiftToast(updateGift);
    this.showToast(
      `正室${chosen.name}入门，家族自此开枝散叶。`
        + (giftToast ? ` ${giftToast}` : ''),
    );
  }

  private slotKey(n: number): string {
    return `zu-save-slot-${n}`;
  }

  private slotBackupKey(n: number): string {
    return `${this.slotKey(n)}-backup`;
  }

  private slotRecoveryKey(n: number): string {
    return `${this.slotKey(n)}-unreadable`;
  }

  private slotUnlockKey(n: number): string {
    return `zu-slot-${n}-unlocked`;
  }

  /** 前两档免费；第三档空槽需看完激励广告解锁，已有有效档位可随云端恢复继续读取。 */
  private slotUnlocked(n: number): boolean {
    if (CLOUD_ONLY_PROGRESS) return false;
    if (n <= 2) return true;
    try {
      // 云端恢复的已有档位不能因为换设备后丢失本机解锁标记而变成死档；
      // 空的第三档仍需按原规则观看激励广告解锁。
      return localStorage.getItem(this.slotUnlockKey(n)) === '1'
        || this.readSlot(n) !== null;
    } catch {
      return this.readSlot(n) !== null;
    }
  }

  private unlockSlot(n: number): void {
    if (CLOUD_ONLY_PROGRESS) {
      this.showToast('云端测试模式不支持本机存档槽。');
      return;
    }
      this.playRewardAd('unlock-slot', '广告未看完，此档未解锁。').then((ad) => {
        if (!ad.ok) { this.showToast(ad.message); return; }
      try { localStorage.setItem(this.slotUnlockKey(n), '1'); } catch { /* storage unavailable */ }
      this.sfx('confirm', 0.5);
      this.openMenuSettings();
      this.showToast(`第 ${n} 档已解锁，可以存谱了。`);
    });
  }

  private readSlot(n: number): { state: FamilyState; savedAt: number; year: number; headName: string } | null {
    if (CLOUD_ONLY_PROGRESS) return null;
    const primaryKey = this.slotKey(n);
    const backupKey = this.slotBackupKey(n);
    let primaryRaw: string | null = null;
    try {
      primaryRaw = localStorage.getItem(primaryKey);
    } catch {
      return null;
    }

    const candidates: Array<{ key: string; raw: string | null }> = [
      { key: primaryKey, raw: primaryRaw },
    ];
    if (primaryRaw) {
      try {
        candidates.push({ key: backupKey, raw: localStorage.getItem(backupKey) });
      } catch {
        // 主档仍可能可读；备份不可读时继续尝试主档。
      }
    } else {
      try {
        candidates.push({ key: backupKey, raw: localStorage.getItem(backupKey) });
      } catch {
        // 没有主档且备份不可读，按空槽处理。
      }
    }

    for (const candidate of candidates) {
      if (!candidate.raw) continue;
      try {
        const parsed = JSON.parse(candidate.raw) as {
          state?: unknown;
          savedAt?: number;
          year?: number;
          headName?: string;
        };
        if (!parsed.state || typeof parsed.state !== 'object' || Array.isArray(parsed.state)) continue;
        const decoded = decodeFamilyState(JSON.stringify(parsed.state));
        if (candidate.key !== primaryKey) {
          try {
            localStorage.setItem(primaryKey, candidate.raw);
          } catch {
            // 能读备份就先让玩家继续，下一次成功保存时再修复主槽。
          }
        }
        return {
          state: decoded.state,
          savedAt: parsed.savedAt ?? decoded.state.lastSavedAt ?? 0,
          year: parsed.year ?? decoded.state.year ?? 1,
          headName: parsed.headName ?? '',
        };
      } catch {
        if (candidate.key === primaryKey && candidate.raw) {
          try {
            localStorage.setItem(this.slotRecoveryKey(n), candidate.raw);
          } catch {
            // 存储已满时继续尝试备份，不能因为救援副本失败而删除主槽。
          }
        }
        // 继续尝试备份，不在读取失败时删除任何一份数据。
      }
    }

    if (primaryRaw) {
      try {
        localStorage.setItem(this.slotRecoveryKey(n), primaryRaw);
      } catch {
        // 存储已满时保留现状，不能因为救援副本失败而删除主槽。
      }
    }
    return null;
  }

  private writeSlot(n: number): void {
    if (CLOUD_ONLY_PROGRESS) return;
    const head = this.state.members.find((m) => m.id === this.state.currentHeadId);
    const savedAt = Date.now();
    const encodedState = JSON.parse(encodeFamilyState(this.state, savedAt)) as FamilyState;
    const payload = { savedAt, year: this.state.year, headName: head?.name ?? '', state: encodedState };
    const raw = JSON.stringify(payload);
    const primaryKey = this.slotKey(n);
    try {
      const previous = localStorage.getItem(primaryKey);
      if (previous && previous !== raw) {
        try {
          localStorage.setItem(this.slotBackupKey(n), previous);
        } catch (error) {
          console.warn(`[save] 第 ${n} 档备份写入失败，将继续写入主档`, error);
        }
      }
      localStorage.setItem(primaryKey, raw);
    } catch (error) {
      this.warnStorageUnavailable();
      throw error;
    }
  }

  private confirmSlotSave(n: number): void {
    if (CLOUD_ONLY_PROGRESS) {
      this.showToast('云端测试模式不支持本机存档槽，请使用云端保存。');
      return;
    }
    if (!this.slotUnlocked(n)) {
      this.showToast(`第 ${n} 档尚未解锁。`);
      return;
    }
    // 主菜单上还没有家族时，别把空状态存进档位
    if (this.mainMenuOverlay && !this.readSave()) {
      this.showToast('还没有家族，先开始传承再来存谱。');
      return;
    }
    const slot = this.readSlot(n);
    if (!slot) {
      this.doSlotSave(n);
      return;
    }
    this.sfx('tab', 0.4);
    this.openModal(`覆盖第 ${n} 档？`, '');
    this.modal?.add(this.text(40, 200, `该档现为第${slot.year}年，家主${slot.headName || '未定'}。\n保存后，这份旧档会被当前家族替换。`, 15, C.ink));
    this.modal?.add(this.button(130, 330, '覆盖', () => this.doSlotSave(n), C.clay, 140, 46));
    this.modal?.add(this.button(300, 330, '取消', () => this.openMenuSettings(), C.jade, 140, 46));
  }

  private doSlotSave(n: number): void {
    if (CLOUD_ONLY_PROGRESS) {
      this.showToast('云端测试模式不支持本机存档槽，请使用云端保存。');
      return;
    }
    try {
      this.writeSlot(n);
    } catch {
      this.showToast('存档失败，本机存储空间可能已满。');
      return;
    }
    // 存档栏的操作不一定经过主档保存按钮；立刻把本机三档打成同一份云端包，
    // 否则玩家刚保存的新档要等下一次经营操作才会进入云端。
    this.queueCloudSave(this.currentCloudSnapshotRaw());
    void this.flushCloudSave();
    this.sfx('save', 0.5);
    this.closeModal();
    this.openMenuSettings();
    this.showToast(`已存入第 ${n} 档。`);
  }

  private confirmSlotLoad(n: number): void {
    if (CLOUD_ONLY_PROGRESS) {
      this.showToast('云端测试模式不支持本机存档槽，请使用云端读取。');
      return;
    }
    if (!this.slotUnlocked(n)) {
      this.showToast(`第 ${n} 档尚未解锁。`);
      return;
    }
    const slot = this.readSlot(n);
    if (!slot) {
      this.showToast(`第 ${n} 档还是空槽。`);
      return;
    }
    this.sfx('tab', 0.4);
    this.openModal(`读取第 ${n} 档？`, '');
    this.modal?.add(this.text(40, 200, `将读取第${slot.year}年、家主${slot.headName || '未定'}的家族。\n当前未另存的进度会被替换。`, 15, C.ink));
    this.modal?.add(this.button(130, 330, '读取', () => {
      const result = this.loadFromSlot(n);
      if (result.ok) {
        this.sfx('save', 0.5);
        this.showToast(`已读取第 ${n} 档。${result.giftToast ? ` ${result.giftToast}` : ''}`);
      } else {
        this.showToast('该档损坏，无法读取。');
      }
    }, C.amber, 140, 46));
    this.modal?.add(this.button(300, 330, '取消', () => this.openMenuSettings(), C.jade, 140, 46));
  }

  private loadFromSlot(n: number): { ok: boolean; giftToast: string } {
    if (CLOUD_ONLY_PROGRESS) return { ok: false, giftToast: '' };
    const slot = this.readSlot(n);
    if (!slot) return { ok: false, giftToast: '' };
    try {
      this.state = normalizeLoadedState(cloneValue(slot.state));
      const updateGift = this.claimUpdateGift();
      this.lastPromptedReturnHookId = undefined;
      this.closeModal();
      this.killTweensInTree(this.introOverlay);
      this.introOverlay?.destroy(true);
      this.introOverlay = undefined;
      this.setFrameVisible(true);
      this.renderContent();
      this.persistState();
      return { ok: true, giftToast: this.updateGiftToast(updateGift) };
    } catch {
      return { ok: false, giftToast: '' };
    }
  }
  private readSavedState(): FamilyState {
    const raw = this.readSave();
    if (raw) {
      const decoded = this.parseSavedState(raw, '主存档');
      if (decoded) {
        this.upgradeSaveIfNeeded(raw, decoded);
        return decoded.state;
      }
      this.preserveUnreadableSave(raw);
    }

    const backupRaw = this.readBackupSave();
    if (backupRaw && backupRaw !== raw) {
      const backupDecoded = this.parseSavedState(backupRaw, '备份存档');
      if (backupDecoded) {
        this.restorePrimarySave(backupRaw);
        this.upgradeSaveIfNeeded(backupRaw, backupDecoded);
        this.pendingSaveNotice = raw
          ? '主存档读取失败，已从上一版备份恢复。'
          : '主存档缺失，已从上一版备份恢复。';
        return backupDecoded.state;
      }
    }

    if (raw || backupRaw) {
      this.pendingSaveNotice = '存档读取失败，原数据已保留；请勿另开新档并联系开发者。';
    }
    return cloneValue(initialState);
  }

  private lampsProgressApi(): LampsProgressApi | undefined {
    if (typeof window === 'undefined') return undefined;
    return (window as unknown as { LampsPlatform?: LampsProgressApi }).LampsPlatform;
  }

  private canUseCloudProgress(): boolean {
    const api = this.lampsProgressApi();
    if (!api?.getGameProgress || !api.saveGameProgress || typeof window === 'undefined') return false;
    const bridge = typeof api.bridge === 'function' ? api.bridge() : undefined;
    // 本地浏览器预览没有宿主回包，不能让 callHost 的 15 秒超时拖住读档。
    // Lamps 沙箱通常运行在 iframe 中；原生顶层页面则由广告 bridge 提供 isAvailable。
    return window.parent !== window || Boolean(bridge?.isAvailable?.());
  }

  private cloudRawFromPayload(payload: unknown): string | null {
    if (typeof payload === 'string' && payload.trim()) return payload;
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return null;
    const record = payload as Record<string, unknown>;
    const nested = record.saveBundle
      && typeof record.saveBundle === 'object'
      && !Array.isArray(record.saveBundle)
      ? record.saveBundle as Record<string, unknown>
      : undefined;
    for (const source of [record, nested]) {
      if (!source) continue;
      const raw = source.saveRaw ?? source.activeRaw ?? source.raw ?? source.save;
      if (typeof raw === 'string' && raw.trim()) return raw;
    }
    return null;
  }

  private saveTimestamp(raw: string): number {
    try {
      const decoded = decodeFamilyState(raw);
      const stateSavedAt = decoded.state.lastSavedAt ?? 0;
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      const metadata = parsed.__zuSave;
      const metadataSavedAt = metadata
        && typeof metadata === 'object'
        && !Array.isArray(metadata)
        ? Number((metadata as Record<string, unknown>).savedAt) || 0
        : 0;
      return Math.max(stateSavedAt, metadataSavedAt);
    } catch {
      return 0;
    }
  }

  private cloudBundleFromPayload(payload: unknown): CloudSaveBundle | null {
    if (typeof payload === 'string' && payload.trim()) {
      try {
        const parsed = JSON.parse(payload) as unknown;
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          const parsedBundle = this.cloudBundleFromPayload(parsed);
          if (parsedBundle) return parsedBundle;
        }
      } catch {
        // 旧版平台可能直接把主档原文作为字符串返回，继续按旧格式读取。
      }
    }
    const activeRaw = this.cloudRawFromPayload(payload);
    if (!activeRaw) return null;
    const root = payload && typeof payload === 'object' && !Array.isArray(payload)
      ? payload as Record<string, unknown>
      : undefined;
    const nested = root?.saveBundle
      && typeof root.saveBundle === 'object'
      && !Array.isArray(root.saveBundle)
      ? root.saveBundle as Record<string, unknown>
      : undefined;
    const slotPayload = Array.isArray(root?.slots)
      ? root.slots
      : Array.isArray(nested?.slots)
        ? nested.slots
        : [];
    const slotsById = new Map<number, CloudSaveSlot>();
    slotPayload.forEach((value) => {
      if (!value || typeof value !== 'object' || Array.isArray(value)) return;
      const item = value as Record<string, unknown>;
      const slot = Number(item.slot);
      const raw = typeof item.raw === 'string' ? item.raw : '';
      if (!Number.isInteger(slot) || slot < 1 || slot > 3 || !raw.trim()) return;
      try {
        const decoded = decodeFamilyState(raw);
        const declaredSavedAt = Number(item.savedAt);
        const savedAt = declaredSavedAt > 0
          ? declaredSavedAt
          : this.saveTimestamp(raw) || decoded.state.lastSavedAt || 0;
        const candidate: CloudSaveSlot = {
          slot,
          raw,
          savedAt,
          year: Number(item.year) || decoded.state.year || 1,
          headName: typeof item.headName === 'string' ? item.headName : '',
        };
        const current = slotsById.get(slot);
        if (!current || candidate.savedAt >= current.savedAt) slotsById.set(slot, candidate);
      } catch {
        // 云端包内的坏档位不能拖垮主档读取，保留其余档位继续恢复。
      }
    });
    const declaredActiveSavedAt = Number(root?.activeSavedAt ?? root?.savedAt ?? nested?.activeSavedAt ?? nested?.savedAt);
    return {
      version: Number(root?.cloudSaveVersion ?? nested?.cloudSaveVersion) || CLOUD_SAVE_BUNDLE_VERSION,
      activeRaw,
      activeSavedAt: declaredActiveSavedAt > 0
        ? declaredActiveSavedAt
        : this.saveTimestamp(activeRaw),
      slots: [...slotsById.values()].sort((a, b) => a.slot - b.slot),
    };
  }

  private localCloudSlots(): CloudSaveSlot[] {
    if (CLOUD_ONLY_PROGRESS) return [];
    const slots: CloudSaveSlot[] = [];
    for (let slotNumber = 1; slotNumber <= 3; slotNumber += 1) {
      const slot = this.readSlot(slotNumber);
      if (!slot) continue;
      const savedAt = slot.savedAt || slot.state.lastSavedAt || Date.now();
      const slotState = cloneValue(slot.state);
      slotState.lastSavedAt = savedAt;
      slots.push({
        slot: slotNumber,
        raw: encodeFamilyState(slotState, savedAt),
        savedAt,
        year: slot.year || slotState.year || 1,
        headName: slot.headName || '',
      });
    }
    return slots;
  }

  private mergeCloudSlots(existing: CloudSaveSlot[], incoming: CloudSaveSlot[]): CloudSaveSlot[] {
    const bySlot = new Map<number, CloudSaveSlot>();
    [...existing, ...incoming].forEach((candidate) => {
      const current = bySlot.get(candidate.slot);
      if (!current || candidate.savedAt >= current.savedAt) bySlot.set(candidate.slot, candidate);
    });
    return [...bySlot.values()].sort((a, b) => a.slot - b.slot);
  }

  private buildCloudSaveBundle(raw: string, existing?: CloudSaveBundle): CloudSaveBundle {
    const activeSavedAt = this.saveTimestamp(raw) || Date.now();
    return {
      version: CLOUD_SAVE_BUNDLE_VERSION,
      activeRaw: raw,
      activeSavedAt,
      slots: this.mergeCloudSlots(existing?.slots ?? [], this.localCloudSlots()),
    };
  }

  private restoreCloudSlots(bundle: CloudSaveBundle): void {
    if (CLOUD_ONLY_PROGRESS || typeof window === 'undefined') return;
    bundle.slots.forEach((entry) => {
      const local = this.readSlot(entry.slot);
      if (local && local.savedAt >= entry.savedAt) return;
      try {
        const decoded = decodeFamilyState(entry.raw);
        const savedAt = entry.savedAt || this.saveTimestamp(entry.raw) || Date.now();
        const state = cloneValue(decoded.state);
        state.lastSavedAt = savedAt;
        const encodedState = JSON.parse(encodeFamilyState(state, savedAt)) as FamilyState;
        const raw = JSON.stringify({
          savedAt,
          year: entry.year || state.year || 1,
          headName: entry.headName || '',
          state: encodedState,
        });
        const primaryKey = this.slotKey(entry.slot);
        const previous = localStorage.getItem(primaryKey);
        if (previous && previous !== raw) {
          localStorage.setItem(this.slotBackupKey(entry.slot), previous);
        }
        localStorage.setItem(primaryKey, raw);
        if (localStorage.getItem(primaryKey) !== raw) throw new Error('cloud slot restore verification failed');
        this.queueDurableSave(primaryKey, raw);
      } catch (error) {
        console.warn('[save] cloud slot restore failed:', { slot: entry.slot, error });
      }
    });
  }

  private currentCloudSnapshotRaw(): string {
    const savedAt = Date.now();
    const state = cloneValue(this.state);
    state.lastSavedAt = savedAt;
    return encodeFamilyState(state, savedAt);
  }

  private async readCloudSave(): Promise<SaveSnapshot | null> {
    if (!this.canUseCloudProgress()) return null;
    if (this.cloudReadPromise) return this.cloudReadPromise;

    this.cloudReadError = undefined;
    const api = this.lampsProgressApi();
    if (!api?.getGameProgress) return null;
    const request = (async (): Promise<SaveSnapshot | null> => {
      try {
        const response = await api.getGameProgress!();
        if (!response?.ok) {
          this.cloudReadError = response?.message || '云端进度暂时不可用。';
          console.warn('[save] cloud progress read failed:', this.cloudReadError);
          return null;
        }
        const record = response.data?.record;
        if (!record) return null;
        const bundle = this.cloudBundleFromPayload(record.gamePayload);
        if (!bundle) {
          this.cloudReadError = '云端进度格式无法识别。';
          console.warn('[save] cloud progress payload is unreadable');
          return null;
        }
        this.cloudSaveBundle = bundle;
        this.restoreCloudSlots(bundle);
        const decoded = decodeFamilyState(bundle.activeRaw);
        const payload = record.gamePayload;
        const payloadSavedAt = payload && typeof payload === 'object' && !Array.isArray(payload)
          ? Number((payload as Record<string, unknown>).savedAt) || 0
          : 0;
        const recordSavedAt = record.updatedAt ? Date.parse(record.updatedAt) || 0 : 0;
        const contentSavedAt = Math.max(
          decoded.state.lastSavedAt ?? 0,
          bundle.activeSavedAt,
          payloadSavedAt,
        );
        return {
          raw: bundle.activeRaw,
          // 优先比较游戏写入的时间；updatedAt 是服务端时间，不能覆盖
          // 用户设备时钟下刚刚保存的本地进度。
          savedAt: contentSavedAt || recordSavedAt,
          cloudBundle: bundle,
        };
      } catch (error) {
        this.cloudReadError = '云端进度暂时不可用。';
        console.warn('[save] cloud progress read failed:', error);
        return null;
      }
    })();
    // 只做「同一时刻的并发去重」，一落定就清空缓存：
    // 旧版只在失败时清，成功后会把首次读到的快照一直留着，
    // 于是玩了一年再回主菜单看族谱，读到的还是第一次那份旧档。
    const tracked = request.then((result) => {
      this.cloudReadPromise = undefined;
      return result;
    }, () => {
      this.cloudReadPromise = undefined;
      return null;
    });
    this.cloudReadPromise = tracked;
    return tracked;
  }

  private latestLocalSave(): SaveSnapshot | null {
    const candidates = [this.readSave(), this.readBackupSave()]
      .filter((raw, index, list): raw is string => Boolean(raw) && list.indexOf(raw) === index);
    let latest: SaveSnapshot | null = null;
    candidates.forEach((raw) => {
      try {
        const decoded = decodeFamilyState(raw);
        const snapshot = {
          raw,
          savedAt: decoded.state.lastSavedAt ?? 0,
        };
        if (!latest || snapshot.savedAt > latest.savedAt) latest = snapshot;
      } catch {
        // 交给现有的本机恢复逻辑处理损坏副本，不让它阻断云端读档。
      }
    });
    return latest;
  }

  private async resolveLatestSave(): Promise<SaveSnapshot | null> {
    const local = this.latestLocalSave();
    const cloud = await this.readCloudSave();
    if (!cloud) return local;
    if (!local || cloud.savedAt > local.savedAt) {
      this.restorePrimarySave(cloud.raw);
      return cloud;
    }
    if (local.savedAt > cloud.savedAt) {
      this.queueCloudSave(local.raw);
    }
    return local;
  }

  /**
   * localStorage 是主路径，IndexedDB 是同一设备上的第二份镜像。
   * 首屏先同步读主路径；随后再比较设备镜像，避免慢设备退出时遗漏最后一次写入。
   */
  private beginDurableSaveRecovery(): void {
    if (CLOUD_ONLY_PROGRESS) {
      this.durableRecoveryReady = true;
      return;
    }
    this.durableRecoveryReady = false;
    this.durableRecoveryPromise = this.recoverDurableSave().finally(() => {
      this.durableRecoveryReady = true;
    });
  }

  private async recoverDurableSave(): Promise<void> {
    if (CLOUD_ONLY_PROGRESS) return;
    const localRaw = this.readSave();
    const localBackupRaw = this.readBackupSave();
    const [mainRaw, backupRaw] = await Promise.all([
      readDurableSave(SAVE_KEY),
      readDurableSave(SAVE_BACKUP_KEY),
    ]);
    const candidates = [
      { source: 'local-main', raw: localRaw },
      { source: 'local-backup', raw: localBackupRaw },
      { source: 'durable-main', raw: mainRaw },
      { source: 'durable-backup', raw: backupRaw },
    ].filter((candidate): candidate is { source: string; raw: string } => Boolean(candidate.raw));
    let recovered: { source: string; raw: string; decoded: DecodedFamilySave } | undefined;
    for (const candidate of candidates) {
      try {
        const decoded = decodeFamilyState(candidate.raw);
        if (
          !recovered
          || (decoded.state.lastSavedAt ?? 0) > (recovered.decoded.state.lastSavedAt ?? 0)
        ) {
          recovered = { source: candidate.source, raw: candidate.raw, decoded };
        }
      } catch {
        // 继续尝试另一份镜像，不删除设备上的原始数据。
      }
    }
    if (!recovered) return;

    this.durableStorageAvailable = Boolean(mainRaw || backupRaw);
    if (this.progressStarted) return;

    const localIsNewest = recovered.raw === localRaw;
    this.memorySaveRaw = recovered.raw;
    this.lastPersistedRaw = recovered.raw;
    if (!localIsNewest) {
      applyOfflineIncome(
        recovered.decoded.state,
        Date.now() - (recovered.decoded.state.lastSavedAt ?? Date.now()),
      );
      this.state = recovered.decoded.state;
      this.restorePrimarySave(recovered.raw);
      this.pendingSaveNotice = recovered.source.startsWith('durable-')
        ? '已从设备备用存档恢复最新进度。'
        : '主存档读取失败，已从上一版备份恢复。';
      if (this.mainMenuOverlay) {
        this.renderMainMenu();
        const notice = this.pendingSaveNotice;
        this.pendingSaveNotice = undefined;
        if (notice) this.time.delayedCall(250, () => this.showToast(notice));
      }
    } else {
      // 本地版本更新时也补写设备镜像，避免下一次退出仍只有单份存档。
      this.queueDurableSave(SAVE_KEY, recovered.raw);
    }
  }

  private queueDurableSave(key: string, raw: string): Promise<boolean> {
    if (CLOUD_ONLY_PROGRESS) return Promise.resolve(false);
    const writePromise = writeDurableSave(key, raw);
    void writePromise.then((ok) => {
      if (ok) this.durableStorageAvailable = true;
      if (!ok && this.storageFailed) {
        console.warn('[storage] durable save mirror unavailable', { key, bytes: raw.length });
      }
    });
    return writePromise;
  }

  private queueCloudSave(raw: string): void {
    if (!CLOUD_ONLY_PROGRESS && !this.canUseCloudProgress()) return;
    this.pendingCloudSaveRaw = raw;
    if (this.cloudSaveTimer !== undefined) window.clearTimeout(this.cloudSaveTimer);
    this.cloudSaveTimer = window.setTimeout(() => {
      this.cloudSaveTimer = undefined;
      void this.flushCloudSave();
    }, 420);
  }

  private flushCloudSave(): Promise<boolean> {
    if (this.cloudSaveTimer !== undefined) {
      window.clearTimeout(this.cloudSaveTimer);
      this.cloudSaveTimer = undefined;
    }
    const raw = this.pendingCloudSaveRaw;
    this.pendingCloudSaveRaw = undefined;
    if (!raw) return this.cloudSaveChain.then(() => true);

    const operation = this.cloudSaveChain.then(async () => {
      const api = this.lampsProgressApi();
      if (!api?.saveGameProgress || !this.canUseCloudProgress()) return false;
      try {
        // Lamps 每个用户只有一条最新进度；先把旧云包与本机档位按档位合并，
        // 再以一个 game_payload 写回，避免三档互相覆盖。
        const existing = this.cloudSaveBundle ?? (await this.readCloudSave())?.cloudBundle;
        const bundle = this.buildCloudSaveBundle(raw, existing);
        const response = await api.saveGameProgress({
          cloudSaveVersion: bundle.version,
          saveRaw: bundle.activeRaw,
          savedAt: bundle.activeSavedAt,
          activeSavedAt: bundle.activeSavedAt,
          slots: bundle.slots,
        });
        if (!response?.ok) {
          console.warn('[save] cloud progress write failed:', response?.message || 'unknown error');
          return false;
        }
        this.cloudSaveBundle = bundle;
        if (CLOUD_ONLY_PROGRESS) this.lastPersistedRaw = raw;
        return true;
      } catch (error) {
        console.warn('[save] cloud progress write failed:', error);
        return false;
      }
    });
    this.cloudSaveChain = operation.then(() => undefined, () => undefined);
    return operation;
  }

  /** 存档读写统一走这里：存储被禁用或写满时只降级提示，不让整局游戏崩掉。 */
  private readSave(): string | null {
    if (CLOUD_ONLY_PROGRESS) return null;
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) this.memorySaveRaw = raw;
      return raw ?? this.memorySaveRaw ?? null;
    } catch {
      this.warnStorageUnavailable();
      return this.memorySaveRaw ?? null;
    }
  }

  private readBackupSave(): string | null {
    if (CLOUD_ONLY_PROGRESS) return null;
    try {
      const raw = localStorage.getItem(SAVE_BACKUP_KEY);
      if (raw) this.memoryBackupRaw = raw;
      return raw ?? this.memoryBackupRaw ?? null;
    } catch {
      this.warnStorageUnavailable();
      return this.memoryBackupRaw ?? null;
    }
  }

  private parseSavedState(raw: string, source: string): DecodedFamilySave | null {
    try {
      const decoded = decodeFamilyState(raw);
      applyOfflineIncome(decoded.state, Date.now() - (decoded.state.lastSavedAt ?? Date.now()));
      return decoded;
    } catch (error) {
      console.warn(`[save] ${source}无法读取，未删除原数据`, {
        key: SAVE_KEY,
        bytes: raw.length,
        error,
      });
      return null;
    }
  }

  private upgradeSaveIfNeeded(raw: string, decoded: DecodedFamilySave): void {
    if (!decoded.legacy && decoded.formatVersion === CURRENT_SAVE_FORMAT_VERSION) return;
    const upgradedRaw = encodeFamilyState(decoded.state, decoded.state.lastSavedAt ?? Date.now());
    if (upgradedRaw !== raw) this.writeSave(upgradedRaw);
  }

  private preserveUnreadableSave(raw: string): void {
    if (CLOUD_ONLY_PROGRESS) return;
    this.queueDurableSave(SAVE_RECOVERY_KEY, raw);
    try {
      localStorage.setItem(SAVE_RECOVERY_KEY, raw);
    } catch {
      this.warnStorageUnavailable();
    }
  }

  private restorePrimarySave(raw: string): void {
    if (CLOUD_ONLY_PROGRESS) return;
    this.memorySaveRaw = raw;
    this.queueDurableSave(SAVE_KEY, raw);
    try {
      localStorage.setItem(SAVE_KEY, raw);
      if (localStorage.getItem(SAVE_KEY) !== raw) throw new Error('primary save write verification failed');
    } catch {
      this.warnStorageUnavailable();
    }
  }

  private writeSave(raw: string): boolean {
    if (CLOUD_ONLY_PROGRESS) {
      this.memorySaveRaw = undefined;
      this.memoryBackupRaw = undefined;
      this.queueCloudSave(raw);
      return true;
    }
    let localWritten = false;
    let previous: string | null = null;
    try {
      previous = localStorage.getItem(SAVE_KEY);
      if (previous && previous !== raw) {
        try {
          localStorage.setItem(SAVE_BACKUP_KEY, previous);
          this.memoryBackupRaw = previous;
        } catch (error) {
          console.warn('[save] 上一版备份写入失败，将继续写入主存档', error);
        }
      }
      localStorage.setItem(SAVE_KEY, raw);
      if (localStorage.getItem(SAVE_KEY) !== raw) {
        throw new Error('primary save write verification failed');
      }
      localWritten = true;
    } catch {
      this.warnStorageUnavailable();
    }
    this.memorySaveRaw = raw;
    if (previous && previous !== raw) this.queueDurableSave(SAVE_BACKUP_KEY, previous);
    this.queueDurableSave(SAVE_KEY, raw);
    this.queueCloudSave(raw);
    if (localWritten) this.lastPersistedRaw = raw;
    // localStorage 失败时由 saveGame 等待并确认 IndexedDB 结果，不能只因为
    // 浏览器暴露了 indexedDB 对象就提前告诉玩家“已保存”。
    return localWritten;
  }

  private warnStorageUnavailable(): void {
    if (!this.storageFailed) {
      this.storageFailed = true;
      console.warn('[storage] localStorage unavailable, progress will not persist');
    }
    // 首次读档发生在画面搭好之前，提示要等 content 就绪后再补上，且只说一次。
    // 失败往往紧跟别的提示（如「正室入门」），直接弹会被顶掉，所以稍后再补播一条。
    if (this.storageWarningScheduled || !this.content) return;
    this.storageWarningScheduled = true;
    this.time.delayedCall(2600, () => {
      if (this.storageWarningShown) return;
      this.storageWarningShown = true;
      this.showToast(this.durableStorageAvailable
        ? '主存储不可用，已启用设备备用存档。'
        : '本机存储不可用，本局进度无法保存。');
    });
  }

  private persistState(immediate = false): boolean {
    trimEventHistory(this.state);
    this.state.lastSavedAt = Date.now();
    // 状态一变就把主界面标记为脏：红点/待办卡在下次关弹窗时统一重绘，
    // 这样「事情做完了红点还在」和「待办数不跟着变」两个问题一起解决。
    this.mainContentDirty = true;
    this.refreshEventTabDot();
    // 只有真正写过一次进度，才允许退出兜底落盘，避免在主菜单把旧存档冲掉
    this.progressStarted = true;
    if (!immediate) {
      if (this.persistTimer !== undefined) window.clearTimeout(this.persistTimer);
      this.persistTimer = window.setTimeout(() => {
        this.persistTimer = undefined;
        this.persistState(true);
      }, 180);
      return !this.storageFailed;
    }
    const raw = encodeFamilyState(this.state, this.state.lastSavedAt);
    if (raw === this.lastPersistedRaw) return true;
    return this.writeSave(raw);
  }

  /** 切后台 / WebView 被销毁前再兜一次盘，避免最后一次操作没落盘。 */
  private flushPersistedState(): void {
    if (!this.progressStarted) return;
    if (this.persistTimer !== undefined) {
      window.clearTimeout(this.persistTimer);
      this.persistTimer = undefined;
    }
    this.persistState(true);
    void this.flushCloudSave();
  }
  private showToast(message: string, assetLoadNotice = false): Phaser.GameObjects.Text {
    if (!assetLoadNotice) this.clearAssetLoadNotice();
    this.killTweensInTree(this.toast);
    this.toast?.destroy();
      this.toast = this.add.text(215, FamilyScene.DESIGN_H - 231, message, { fontFamily: 'Noto Sans SC, Microsoft YaHei, sans-serif', fontSize: '13px', color: this.color(C.bg), backgroundColor: this.color(C.jade), padding: { left: 14, right: 14, top: 10, bottom: 10 }, align: 'center', wordWrap: { width: 340 }, resolution: this.textResolution }).setOrigin(0.5).setDepth(70);
    // 换行后提示框会长高；按实际高度上提，保证它永远压不到底部「家用 · 年支」状态行
    const statusLineTop = this.content.y + FamilyScene.ACTION_STATUS_Y - 1;
    this.toast.setY(Math.min(FamilyScene.DESIGN_H - 231, statusLineTop - 6 - this.toast.height / 2));
    this.mountRoot(this.toast);
    const toast = this.toast;
    this.tweens.add({
      targets: toast,
      alpha: 0,
      delay: 1900,
      duration: 350,
      onComplete: () => {
        toast.destroy();
        if (this.toast === toast) this.toast = undefined;
      },
    });
    return toast;
  }
}
