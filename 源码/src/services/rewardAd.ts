// 统一激励视频广告服务。
// Lamps 生产环境必须由宿主桥接层确认真实激励视频完成后才发奖；
// 开发环境的场景模拟只由 FamilyScene 的 DEV 分支显式启用。

export type RewardPlacement =
  | 'reroll-spouse'      // 再换一批正室媒人，下一批必出全属性金色
  | 'emergency-medicine' // 病危时求取应急药材
  | 'reroll-anomaly'     // 重刷族人异相
  | 'exam-blessing'      // 考前祈福，提升备考 / 中榜
  | 'debt-relief'        // 家道艰难时求一笔赈济银
  | 'unlock-slot'        // 解锁第三个族谱存档位
  | 'daily-subsidy'      // 家事簿日用补贴：每年一次领银
  | 'global-action'      // 大地图统一入口：看完一次获得全局行动力
  | 'event-relief'       // 负面家事：筹得一笔只抵扣当前事件的援手银
  | 'investment-credit'  // 产业投资：领取一张抵扣下一笔本金的投资券
  | 'court-duty-boost'   // 皇城办差：本次差事收益 ×1.5（每年 2 次）
  | 'court-edict-seal'   // 皇城会审：从宽后领一封口费
  | 'court-confiscation-bribe' // 皇城抄家：打点关系，抄家损失 −20%（全局 1 次）
  | 'split-elder-arbitrate' // 后宅分家：请族老主持，各房带走比例 −5%（本代 1 次）
  | 'allowance-relief'   // 后宅月例：补发一房月例，怨气 −8、压力 −6（每年 1 次）
  | 'industry-revive'    // 杂业重整：本年第一次重整家业免银
  | 'teahill-cask-guard' // 杂业茶山：本年茶不入霉变
  | 'market-insight'     // 杂业行情：本年多看两年行情
  | 'industry-emergency-loan' // 杂业银号：到期借款顺延一年（只延不抵，不发银）
  | 'troupe-tour-bonus'  // 杂业戏班：本年外演收益 ×1.5
  | 'ferry-rescue'       // 杂业渡口：翻船当年退还 20 银修船费
  | 'stable-vet'         // 杂业马场：给一匹将老死的马续一年
  | 'shufang-appeal'     // 杂业书坊：查封停业缩短一年
  | 'travel-action';     // 远行驿站：补充 1 点家主亲自远行动力（每年 1 次）

export const PLACEMENT_LABEL: Record<RewardPlacement, string> = {
  'reroll-spouse': '再换一批媒人（必出金相）',
  'emergency-medicine': '求取应急药材',
  'reroll-anomaly': '重刷一个异相',
  'exam-blessing': '考前祈福',
  'debt-relief': '求一笔赈济',
  'unlock-slot': '解锁第三档存谱',
  'daily-subsidy': '领取日用补贴',
  'global-action': '获得 5 点全局行动力',
  'event-relief': '家事援手',
  'investment-credit': '领取投资券',
  'court-duty-boost': '办差加成（收益 ×1.5）',
  'court-edict-seal': '领一封口费',
  'court-confiscation-bribe': '打点关系（抄家损失 −20%）',
  'split-elder-arbitrate': '请族老主持分家',
  'allowance-relief': '补发一房月例',
  'industry-revive': '免一次重整',
  'teahill-cask-guard': '护住今年茶',
  'market-insight': '多看两年行情',
  'industry-emergency-loan': '借款延一年',
  'troupe-tour-bonus': '外演加成 ×1.5',
  'ferry-rescue': '退还修船费',
  'stable-vet': '延马一年',
  'shufang-appeal': '停业缩短一年',
  'travel-action': '远行动力 +1',
};

/** 激励视频结果：ok 为 false 时 message 是可直接展示给玩家的原因。 */
export interface RewardAdResult {
  ok: boolean;
  message: string;
}

/** 宿主（H5 / 小程序）注入的实现，允许直接返回布尔或返回带原因的完整结果。 */
export type HostRewardAdFn = (
  placement: RewardPlacement,
) => boolean | RewardAdResult | Promise<boolean | RewardAdResult>;

function asResult(value: boolean | RewardAdResult | undefined | null): RewardAdResult {
  if (value && typeof value === 'object') {
    return { ok: value.ok === true, message: typeof value.message === 'string' ? value.message : '' };
  }
  return { ok: value === true, message: '' };
}

declare global {
  interface Window {
    wx?: unknown;
    tt?: unknown;
    // 宿主 App 注入的真实激励广告桥。
    __nativeRewardAd?: HostRewardAdFn;
    // 新版容器挂在 LampsGame 上的激励视频入口（平台 skill v21 的 API）。
    LampsGame?: {
      showRewardedVideo?: (options?: { source?: string }) => Promise<{ ok?: boolean; code?: string; message?: string }>;
    };
  }
}

/** 失败码兜底文案：平台没给 message 时也别只丢一句「广告未看完」，玩家会误以为是自己没看完。 */
const CODE_MESSAGES: Record<string, string> = {
  APP_REQUIRED: '请在 App 内观看广告。',
  GAME_ID_REQUIRED: '广告配置缺失，请稍后再试。',
  UNAVAILABLE: '激励视频暂不可用，请稍后再试。',
  '2003': '暂无可用广告，请稍后再试。',
  '2004': '暂无可用广告，请稍后再试。',
  '2005': '广告正在进行中，请稍候再试。',
  '2007': '广告加载失败，请稍后再试。',
  '2008': '广告响应超时，请稍后再试。',
  '2009': '广告加载失败，请稍后再试。',
};

/** 宿主回包形态不统一：布尔、{ok}、{data:{ok}} 都算；只在明确未完成时判失败。 */
function normalizePlatformResult(raw: unknown): RewardAdResult {
  if (raw === true) return { ok: true, message: '' };
  if (!raw || typeof raw !== 'object') return { ok: false, message: '' };
  const box = raw as { ok?: unknown; message?: unknown; code?: unknown; data?: unknown };
  const nested = box.data && typeof box.data === 'object' ? (box.data as { ok?: unknown }) : null;
  const ok = box.ok === true || nested?.ok === true;
  if (ok) return { ok: true, message: '' };
  const message = typeof box.message === 'string' ? box.message : '';
  if (message) return { ok: false, message };
  const code = box.code == null ? '' : String(box.code);
  return { ok: false, message: CODE_MESSAGES[code] ?? '观看视频失败，请重试' };
}

function nativeAdFn(): HostRewardAdFn | null {
  const w = window;
  if (w.LampsGame && typeof w.LampsGame.showRewardedVideo === 'function') {
    return async (placement) => {
      const result = await w.LampsGame!.showRewardedVideo!({ source: placement });
      return normalizePlatformResult(result);
    };
  }
  if (typeof w.__nativeRewardAd === 'function') {
    return (placement) => Promise.resolve(w.__nativeRewardAd!(placement)).then(asResult);
  }
  const wx = w.wx as { createRewardedVideoAd?: (cfg: unknown) => unknown } | undefined;
  if (wx && typeof wx.createRewardedVideoAd === 'function') return (p) => miniProgramReward(wx, p).then(asResult);
  const tt = w.tt as { createRewardedVideoAd?: (cfg: unknown) => unknown } | undefined;
  if (tt && typeof tt.createRewardedVideoAd === 'function') return (p) => miniProgramReward(tt, p).then(asResult);
  return null;
}

export function hasNativeRewardAd(): boolean {
  return nativeAdFn() !== null;
}

export async function showNativeRewardAd(placement: RewardPlacement): Promise<RewardAdResult> {
  const fn = nativeAdFn();
  if (!fn) return { ok: false, message: '观看视频失败，请重试' };
  try {
    return asResult(await fn(placement));
  } catch (error) {
    console.warn('[reward-ad] failed', error);
    return { ok: false, message: '观看视频失败，请重试' };
  }
}

// 微信 / 抖音小程序通用骨架：上线时把 AD_UNIT_ID 换成真实广告位
const AD_UNIT_ID: Record<RewardPlacement, string> = {
  'reroll-spouse': '',
  'emergency-medicine': '',
  'reroll-anomaly': '',
  'exam-blessing': '',
  'debt-relief': '',
  'unlock-slot': '',
  'daily-subsidy': '',
  'global-action': '',
  'event-relief': '',
  'investment-credit': '',
  'court-duty-boost': '',
  'court-edict-seal': '',
  'court-confiscation-bribe': '',
  'split-elder-arbitrate': '',
  'allowance-relief': '',
  'industry-revive': '',
  'teahill-cask-guard': '',
  'market-insight': '',
  'industry-emergency-loan': '',
  'troupe-tour-bonus': '',
  'ferry-rescue': '',
  'stable-vet': '',
  'shufang-appeal': '',
  'travel-action': '',
};

function miniProgramReward(
  host: { createRewardedVideoAd?: (cfg: unknown) => unknown },
  placement: RewardPlacement,
): Promise<boolean> {
  const adUnitId = AD_UNIT_ID[placement];
  const factory = host.createRewardedVideoAd;
  if (!adUnitId || !factory) return Promise.resolve(false); // 未配置广告位 / 无工厂 -> 不发奖
  return new Promise((resolve) => {
    const ad = factory({ adUnitId }) as {
      load?: () => Promise<void>;
      show?: () => Promise<void>;
      onClose?: (cb: (res: { isEnded?: boolean }) => void) => void;
      onError?: (cb: (err: unknown) => void) => void;
    };
    const close = (res: { isEnded?: boolean }): void => resolve(Boolean(res && res.isEnded));
    ad.onClose?.(close);
    ad.onError?.(() => resolve(false));
    const doShow = (): void => { ad.show?.().catch(() => resolve(false)); };
    ad.load?.().then(doShow).catch(doShow);
  });
}
