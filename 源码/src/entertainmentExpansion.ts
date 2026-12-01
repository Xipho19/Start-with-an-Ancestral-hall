import {
  applyResourceDelta,
  livingMembers,
  trimEventHistory,
  type CricketRecord,
  type CricketState,
  type FamilyMember,
  type FamilyState,
} from './data';

export const CRICKET_MATCH_ENTRY = 14;
export const CRICKET_MAX_OWNED = 4;
export const CRICKET_MAX_MATCHES_PER_YEAR = 2;

export interface CricketOffer {
  id: string;
  name: string;
  origin: string;
  quality: number;
  temperament: number;
  price: number;
  detail: string;
}

export interface EntertainmentResult {
  ok: boolean;
  message: string;
}

function ensureCricketState(state: FamilyState): CricketState {
  if (!state.cricket) {
    state.cricket = {
      owned: [],
      nextId: 1,
      marketYear: 0,
      matchesThisYear: 0,
      lastReport: '尚未置办蛐蛐，京城虫市只在入品官员的往来中开放。',
    };
  }
  state.cricket.owned = Array.isArray(state.cricket.owned)
    ? state.cricket.owned.slice(-CRICKET_MAX_OWNED)
    : [];
  state.cricket.nextId = Math.max(1, Math.floor(state.cricket.nextId || 1));
  state.cricket.marketYear = Math.max(0, Math.floor(state.cricket.marketYear || 0));
  state.cricket.matchesThisYear = Math.max(
    0,
    Math.min(CRICKET_MAX_MATCHES_PER_YEAR, Math.floor(state.cricket.matchesThisYear || 0)),
  );
  return state.cricket;
}

function currentOfficial(state: FamilyState): FamilyMember | undefined {
  return livingMembers(state)
    .filter((member) => Boolean(member.officialRank) && !member.retired && !member.inPalace)
    .sort((left, right) => {
      const leftInfluence = left.officialInfluence ?? 0;
      const rightInfluence = right.officialInfluence ?? 0;
      if (rightInfluence !== leftInfluence) return rightInfluence - leftInfluence;
      return right.insight - left.insight;
    })[0];
}

export function canAccessCricket(state: FamilyState): EntertainmentResult {
  if (!state.court?.unlocked) {
    return { ok: false, message: '需先解锁皇城，京城虫市才会向家族开放。' };
  }
  if (!currentOfficial(state)) {
    return { ok: false, message: '需有在世、未退休且仍在任的入品官员，才有资格进入京城虫市。' };
  }
  return { ok: true, message: '' };
}

export function prepareCricketYear(state: FamilyState): CricketState {
  const cricket = ensureCricketState(state);
  if (cricket.marketYear === state.year) return cricket;

  if (cricket.marketYear > 0) {
    cricket.owned.forEach((record) => {
      record.age = Math.min(8, record.age + 1);
    });
  }
  cricket.marketYear = state.year;
  cricket.matchesThisYear = 0;
  cricket.lastReport = `第${state.year}年虫市开张，入场费 ${CRICKET_MATCH_ENTRY} 银，本年最多可赛 ${CRICKET_MAX_MATCHES_PER_YEAR} 场。`;
  return cricket;
}

function marketSeed(state: FamilyState): number {
  const official = currentOfficial(state);
  return state.year * 31
    + state.influence
    + livingMembers(state).length * 7
    + (official?.officialInfluence ?? 0)
    + (official?.insight ?? 0);
}

export function cricketMarket(state: FamilyState): CricketOffer[] {
  prepareCricketYear(state);
  const seed = marketSeed(state);
  const templates: Array<[string, string, string]> = [
    ['青篱', '城南花市', '耐力稳，适合初入虫局的玩家。'],
    ['铁翅', '西郊草窠', '性烈好斗，胜负波动较大。'],
    ['玉牙', '内河旧船行', '牙口清亮，出场时更容易打出额外气势。'],
  ];
  return templates.map(([name, origin, detail], index) => {
    const quality = Math.min(96, 43 + ((seed + index * 19) % 31) + Math.floor(state.influence / 160));
    const temperament = Math.min(96, 40 + ((seed * 3 + index * 23) % 37) + Math.floor((state.influence % 120) / 12));
    const price = 18 + Math.floor(quality / 4) + index * 7;
    return {
      id: `market-${state.year}-${index}`,
      name,
      origin,
      quality,
      temperament,
      price,
      detail,
    };
  });
}

export function cricketSellValue(record: CricketRecord): number {
  const resultBonus = record.wins * 0.1 - record.losses * 0.04;
  const qualityBonus = (record.quality - 50) / 500;
  const ageBonus = Math.min(0.12, record.age * 0.03);
  return Math.max(8, Math.min(240, Math.round(record.purchasePrice * (0.65 + resultBonus + qualityBonus + ageBonus))));
}

function recordCricketEvent(state: FamilyState, message: string): void {
  state.eventHistory.unshift(message);
  trimEventHistory(state);
}

export function buyCricket(state: FamilyState, offerId: string): EntertainmentResult {
  const access = canAccessCricket(state);
  if (!access.ok) return access;
  const cricket = prepareCricketYear(state);
  if (cricket.owned.length >= CRICKET_MAX_OWNED) {
    return { ok: false, message: `虫笼最多养 ${CRICKET_MAX_OWNED} 只，先出售或淘汰一只。` };
  }
  const offer = cricketMarket(state).find((item) => item.id === offerId);
  if (!offer) return { ok: false, message: '这只蛐蛐已经被虫贩卖走，请重新查看今日虫市。' };
  if (state.silver < offer.price) {
    return { ok: false, message: `买下${offer.name}需要 ${offer.price} 银，当前银钱不足。` };
  }

  const record: CricketRecord = {
    id: `cricket-${cricket.nextId}`,
    name: offer.name,
    origin: offer.origin,
    quality: offer.quality,
    temperament: offer.temperament,
    purchasePrice: offer.price,
    age: 0,
    wins: 0,
    losses: 0,
  };
  cricket.nextId += 1;
  cricket.owned.push(record);
  applyResourceDelta(state, { silver: -offer.price });
  cricket.lastReport = `买入${offer.name}，花费 ${offer.price} 银。${offer.detail}`;
  recordCricketEvent(state, `第${state.year}年，家族在京城虫市买下${offer.name}，支出 ${offer.price} 银。`);
  return { ok: true, message: cricket.lastReport };
}

export function sellCricket(state: FamilyState, cricketId: string): EntertainmentResult {
  const access = canAccessCricket(state);
  if (!access.ok) return access;
  const cricket = prepareCricketYear(state);
  const index = cricket.owned.findIndex((record) => record.id === cricketId);
  if (index < 0) return { ok: false, message: '虫笼里找不到这只蛐蛐。' };

  const [record] = cricket.owned.splice(index, 1);
  const value = cricketSellValue(record);
  applyResourceDelta(state, { silver: value });
  cricket.lastReport = `卖出${record.name}，收回 ${value} 银。`;
  recordCricketEvent(state, `第${state.year}年，家族将${record.name}卖回虫市，收回 ${value} 银。`);
  return { ok: true, message: cricket.lastReport };
}

export function runCricketMatch(state: FamilyState, cricketId: string): EntertainmentResult {
  const access = canAccessCricket(state);
  if (!access.ok) return access;
  const cricket = prepareCricketYear(state);
  const record = cricket.owned.find((item) => item.id === cricketId);
  if (!record) return { ok: false, message: '这只蛐蛐已经不在虫笼里。' };
  if (cricket.matchesThisYear >= CRICKET_MAX_MATCHES_PER_YEAR) {
    return { ok: false, message: `本年已经斗过 ${CRICKET_MAX_MATCHES_PER_YEAR} 场，等来年虫市再开。` };
  }
  if (state.silver < CRICKET_MATCH_ENTRY) {
    return { ok: false, message: `入场费 ${CRICKET_MATCH_ENTRY} 银，当前银钱不足。` };
  }

  const official = currentOfficial(state);
  if (!official) return { ok: false, message: '负责照看虫局的官员已经不在任，暂不能入场。' };
  const seed = state.year * 37
    + record.quality * 11
    + record.temperament * 7
    + record.wins * 13
    + record.losses * 5
    + record.id.length;
  const playerScore = record.quality
    + record.temperament * 0.3
    + official.insight * 0.08
    + (official.officialInfluence ?? 0) * 0.12
    + record.age * 2;
  const opponentScore = 50 + (seed % 35);
  const won = playerScore + (seed % 9) >= opponentScore;

  cricket.matchesThisYear += 1;
  applyResourceDelta(state, { silver: -CRICKET_MATCH_ENTRY });
  if (won) {
    record.wins += 1;
    const prize = Math.max(18, Math.round(CRICKET_MATCH_ENTRY * 1.4 + record.quality * 0.35 + record.wins * 2));
    applyResourceDelta(state, { silver: prize, influence: 2 });
    cricket.lastReport = `${record.name}胜出，收回 ${prize} 银；本年已赛 ${cricket.matchesThisYear}/${CRICKET_MAX_MATCHES_PER_YEAR}。`;
    recordCricketEvent(
      state,
      `第${state.year}年，${record.name}在京城虫局胜出，支出 ${CRICKET_MATCH_ENTRY} 银并赢回 ${prize} 银，家族势力 +2。`,
    );
    return { ok: true, message: cricket.lastReport };
  }

  record.losses += 1;
  cricket.lastReport = `${record.name}落败，交纳 ${CRICKET_MATCH_ENTRY} 银；本年已赛 ${cricket.matchesThisYear}/${CRICKET_MAX_MATCHES_PER_YEAR}。`;
  recordCricketEvent(
    state,
    `第${state.year}年，${record.name}在京城虫局落败，交纳入场费 ${CRICKET_MATCH_ENTRY} 银。`,
  );
  return { ok: true, message: cricket.lastReport };
}

export function cricketSummary(state: FamilyState): string {
  const cricket = prepareCricketYear(state);
  return `京城斗蛐蛐 · 虫笼 ${cricket.owned.length}/${CRICKET_MAX_OWNED} · 本年对局 ${cricket.matchesThisYear}/${CRICKET_MAX_MATCHES_PER_YEAR} · 入场 ${CRICKET_MATCH_ENTRY} 银 · ${cricket.lastReport}`;
}
