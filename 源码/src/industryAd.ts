// 杂业广告点位（8 个）：茶窖护茶 / 戏班助演 / 渡口护船 / 相马 / 书坊递呈 /
// 行情洞察 / 重整免单 / 银号展期。
//
// 三条硬约束，改这里之前先读：
// 1) 每个点位同一年只发一次，记在 state.industryAdClaims[id] = 年份，跨年自然重置；
// 2) 效果只写「本年有效」的行业护栏字段，不改年入基线，
//    因此绝不会进 lastAnnualIncome，也就不会通过行情/倍率链滚成长期收入；
// 3) 这里全是纯函数，不碰 UI、不写盘；由 FamilyScene 调用后统一 persistState。

import { applyResourceDelta, type FamilyState, type IndustryKey } from './data';
import type { IndustryActionResult } from './industryExpansion';
import { extraOf } from './industrySpecial';

export type IndustryAdId =
  | 'industry-revive'      // 重整免单：本年第一次重整家业不花银
  | 'teahill-cask-guard'   // 茶窖护茶：本年不入霉变
  | 'market-insight'       // 行情洞察：本年多看两年行情
  | 'industry-emergency-loan' // 银号展期：把到期借款往后挪一年
  | 'troupe-tour-bonus'    // 戏班助演：本年外演收益 ×1.5
  | 'ferry-rescue'         // 渡口护船：翻船当年免掉 20 银修船费
  | 'stable-vet'           // 相马：给一匹将老死的马续一年
  | 'shufang-appeal';      // 书坊递呈：查封停业缩短一年

/** 渡口翻船的修船费，广告位 `ferry-rescue` 免的就是这一笔。 */
const FERRY_REPAIR_FEE = 20;
/** 马满十二年老死；广告位 `stable-vet` 让其中一匹拖到第十三年。 */
const HORSE_LIFESPAN = 12;

/**
 * 广告位按钮文案。统一以「看广告」打头，玩家一眼就知道点了会走激励视频；
 * 旧文案写成「求匠人重整 / 打听行情」，测试里被当成免费功能误点（2026-10-30 反馈）。
 */
export const INDUSTRY_AD_LABEL: Record<IndustryAdId, string> = {
  'industry-revive': '看广告·求匠人重整',
  'teahill-cask-guard': '看广告·请老师傅护茶',
  'market-insight': '看广告·打听行情',
  'industry-emergency-loan': '看广告·延一年',
  'troupe-tour-bonus': '看广告·请名角助演',
  'ferry-rescue': '看广告·请汛期护船',
  'stable-vet': '看广告·请相马师',
  'shufang-appeal': '看广告·递呈府衙',
};

/** 重整免单的消耗标记：发券写 id，用掉写这条，两者同一年才作废。 */
const REVIVE_USED_KEY = 'industry-revive-used';

const ok = (message: string): IndustryActionResult => ({ ok: true, message });
const no = (message: string): IndustryActionResult => ({ ok: false, message });

function claimsOf(state: FamilyState): Partial<Record<string, number>> {
  if (!state.industryAdClaims || typeof state.industryAdClaims !== 'object') state.industryAdClaims = {};
  return state.industryAdClaims;
}

/** 本年该点位是否已经领过。 */
export function industryAdClaimed(state: FamilyState, id: IndustryAdId): boolean {
  return claimsOf(state)[id] === state.year;
}

/** 重整免单券是否还在手上（本年领的、且本年没花掉）。 */
export function reviveVoucherReady(state: FamilyState): boolean {
  const claims = claimsOf(state);
  return claims['industry-revive'] === state.year && claims[REVIVE_USED_KEY] !== state.year;
}

/** 把免单券作废（重整家业实际免掉一次费用后调用）。 */
export function consumeReviveVoucher(state: FamilyState): void {
  claimsOf(state)[REVIVE_USED_KEY] = state.year;
}

/** 本年是否已打听到行情（多看后年）。 */
export function marketInsightActive(state: FamilyState): boolean {
  return (Object.keys(state.industryExtras ?? {}) as IndustryKey[])
    .some((key) => (state.industryExtras?.[key] as { marketInsightYear?: number } | undefined)?.marketInsightYear === state.year);
}

function levelOf(state: FamilyState, key: IndustryKey): number {
  return state.industries[key]?.level ?? 0;
}

/** 今年这个点位是否该出现在界面上（已领过、或前置条件不成立都返回 false）。 */
export function industryAdAvailable(state: FamilyState, id: IndustryAdId): boolean {
  if (industryAdClaimed(state, id)) return false;
  switch (id) {
    case 'industry-revive':
      // 只有被打回 1 级的产业才谈得上重整。
      return (Object.keys(state.industries) as IndustryKey[]).some((key) => levelOf(state, key) === 1);
    case 'teahill-cask-guard':
      return levelOf(state, 'teahill') > 0;
    case 'market-insight':
      return true;
    case 'industry-emergency-loan': {
      const loan = state.loan;
      return Boolean(loan) && loan!.dueYear <= state.year + 1;
    }
    case 'troupe-tour-bonus':
      return levelOf(state, 'troupe') > 0 && (extraOf(state, 'troupe').troupe ?? []).length > 0;
    case 'ferry-rescue':
      // 只在「已经翻船」的那一年出现：没翻船就没什么可免的。
      return levelOf(state, 'ferry') > 0 && extraOf(state, 'ferry').ferryWreck === true;
    case 'stable-vet': {
      // 只在有马「今年或明年就要老死」时出现，避免平时弹一堆广告按钮。
      if (levelOf(state, 'stable') <= 0) return false;
      return (extraOf(state, 'stable').horses ?? []).some((horse) =>
        !horse.vetUsed && state.year - horse.boughtYear >= HORSE_LIFESPAN - 1);
    }
    case 'shufang-appeal':
      // 只在查封停业期间出现。
      return levelOf(state, 'bookshop') > 0 && (extraOf(state, 'bookshop').closedUntilYear ?? 0) > state.year;
    default:
      return false;
  }
}

/**
 * 统一领取入口。返回的 message 直接展示给玩家。
 * 前置条件不满足时 ok=false，调用方不必自己再判一遍。
 */
export function claimIndustryAd(state: FamilyState, id: IndustryAdId): IndustryActionResult {
  if (industryAdClaimed(state, id)) return no('今年已经求过这一回了。');
  if (!industryAdAvailable(state, id)) return no('眼下没有可求之处。');
  const claims = claimsOf(state);
  const year = state.year;
  switch (id) {
    case 'industry-revive':
      claims[id] = year;
      return ok('匠人应下了：本年重整家业第一项不花银。');
    case 'teahill-cask-guard':
      extraOf(state, 'teahill').teaGuardYear = year;
      claims[id] = year;
      return ok('老师傅看过窖口：本年茶不霉。');
    case 'market-insight':
      extraOf(state, 'farm').marketInsightYear = year;
      claims[id] = year;
      return ok('牙行透了底：本年多看两年行情。');
    case 'industry-emergency-loan': {
      const loan = state.loan!;
      loan.dueYear = Math.max(loan.dueYear, year) + 1;
      claims[id] = year;
      return ok(`银号松了口：本息展到第 ${loan.dueYear} 年。`);
    }
    case 'troupe-tour-bonus':
      extraOf(state, 'troupe').tourBonusYear = year;
      claims[id] = year;
      return ok('名角答应搭一场：本年外演所得 ×1.5。');
    case 'ferry-rescue':
      // 修船费在岁末现金流里已经扣掉了，这里把那一笔原样退回来。
      extraOf(state, 'ferry').ferryRescueYear = year;
      applyResourceDelta(state, { silver: FERRY_REPAIR_FEE });
      claims[id] = year;
      return ok(`老艄公揽下了修补：这 ${FERRY_REPAIR_FEE} 银不用家里出。`);
    case 'stable-vet': {
      // 挑最老、还没续过的那匹：它离老死最近，续一年最划算。
      const horses = extraOf(state, 'stable').horses ?? [];
      const target = horses
        .filter((horse) => !horse.vetUsed && year - horse.boughtYear >= HORSE_LIFESPAN - 1)
        .sort((a, b) => a.boughtYear - b.boughtYear)[0];
      if (!target) return no('马厩里没有需要相看的马。');
      target.vetUsed = true;
      claims[id] = year;
      return ok(`相马师看过了：${target.name}还能再撑一年（第十三冬才倒）。`);
    }
    case 'shufang-appeal': {
      const extra = extraOf(state, 'bookshop');
      const until = extra.closedUntilYear ?? 0;
      if (until <= year) return no('书坊眼下没有在查封。');
      extra.closedUntilYear = Math.max(year, until - 1);
      claims[id] = year;
      return ok('府衙准了递呈：查封缩了一年，书坊提前重开。');
    }
    default:
      return no('眼下没有可求之处。');
  }
}
