import { AwardScopeType } from '@prisma/client';

const DOMESTIC_LEAGUE_PRIMARY_COMPREHENSIVE_CATEGORY = '国联一级综合奖';
const DOMESTIC_LEAGUE_MONTHLY_CATEGORY = '国联月度奖';
export const ONZE_TEAM_OF_THE_YEAR_CODE = 'ONZE_TEAM_OF_THE_YEAR';

export type LeagueComprehensiveAwardCandidate = {
  recipientId: string;
  playerId: string;
  scopeType: AwardScopeType;
  category: string | null;
  competitionId: string | null;
  competitionEditionId: string | null;
  period: string;
  score: number;
  awardSortOrder: number;
  awardCode: string;
};

export type MonthlyAwardCandidate = {
  recipientId: string;
  playerId: string;
  category: string | null;
  competitionId: string | null;
  period: string;
  awardCode: string;
};

export type AnnualLineupAwardCandidate = Pick<
  LeagueComprehensiveAwardCandidate,
  | 'recipientId'
  | 'playerId'
  | 'scopeType'
  | 'category'
  | 'period'
  | 'score'
  | 'awardSortOrder'
  | 'awardCode'
> & {
  year: number | null;
  confederationId: string | null;
};

export function selectHalfScoringAnnualLineupRecipientIds<T extends AnnualLineupAwardCandidate>(
  candidates: T[]
) {
  const winnerByGroup = new Map<string, T>();
  const discounted = new Set<string>();
  for (const candidate of candidates) {
    const category = candidate.category?.trim();
    const world = candidate.scopeType === AwardScopeType.WORLD && category === '国际二级阵容奖';
    const continental =
      candidate.scopeType === AwardScopeType.CONFEDERATION && category === '洲际二级阵容奖';
    if ((!world && !continental) || candidate.score <= 0 || !candidate.playerId) continue;
    if (continental && !candidate.confederationId) continue;
    // A season alone does not establish the year of an annual selection.
    const periodYear = /^(\d{4})年?$/.exec(candidate.period.trim());
    const year = candidate.year ?? (periodYear ? Number(periodYear[1]) : null);
    if (!year || !Number.isInteger(year)) continue;
    const key = `${candidate.playerId}|${year}|${world ? 'WORLD' : candidate.confederationId}`;
    const winner = winnerByGroup.get(key);
    if (!winner) winnerByGroup.set(key, candidate);
    else if (compareCandidates(candidate, winner) < 0) {
      discounted.add(winner.recipientId);
      winnerByGroup.set(key, candidate);
    } else discounted.add(candidate.recipientId);
  }
  return discounted;
}

export function buildLeagueComprehensiveAwardGroupKey(
  candidate: Pick<
    LeagueComprehensiveAwardCandidate,
    'playerId' | 'scopeType' | 'category' | 'competitionId' | 'competitionEditionId' | 'period'
  >
) {
  if (
    candidate.scopeType !== AwardScopeType.LEAGUE ||
    candidate.category?.trim() !== DOMESTIC_LEAGUE_PRIMARY_COMPREHENSIVE_CATEGORY
  ) {
    return null;
  }

  if (candidate.competitionEditionId) {
    return `${candidate.playerId}|competition-edition:${candidate.competitionEditionId}`;
  }

  const period = candidate.period.trim().toLocaleLowerCase('zh-CN');

  if (!candidate.competitionId || !period || period === '-') {
    return null;
  }

  return `${candidate.playerId}|competition:${candidate.competitionId}|period:${period}`;
}

export function selectHighestLeagueComprehensiveAwardRecipientIds<
  T extends LeagueComprehensiveAwardCandidate
>(candidates: T[]) {
  const winnerByGroup = new Map<string, T>();

  for (const candidate of candidates) {
    const groupKey = buildLeagueComprehensiveAwardGroupKey(candidate);

    if (!groupKey) {
      continue;
    }

    const currentWinner = winnerByGroup.get(groupKey);

    if (!currentWinner || compareCandidates(candidate, currentWinner) < 0) {
      winnerByGroup.set(groupKey, candidate);
    }
  }

  return new Set([...winnerByGroup.values()].map((candidate) => candidate.recipientId));
}

export function buildMonthlyAwardGroupKey(
  candidate: Pick<
    MonthlyAwardCandidate,
    'playerId' | 'category' | 'competitionId' | 'period' | 'awardCode'
  >
) {
  if (candidate.category?.trim() !== DOMESTIC_LEAGUE_MONTHLY_CATEGORY) {
    return null;
  }

  const period = candidate.period.trim().toLocaleLowerCase('zh-CN');

  if (!period || period === '-') {
    return null;
  }

  const awardScope = candidate.competitionId
    ? `competition:${candidate.competitionId}`
    : `award:${candidate.awardCode}`;

  return `${candidate.playerId}|${awardScope}|period:${period}`;
}

export function selectScoringMonthlyAwardRecipientIds<T extends MonthlyAwardCandidate>(
  candidates: T[]
) {
  const winnerByGroup = new Map<string, T>();

  for (const candidate of candidates) {
    const groupKey = buildMonthlyAwardGroupKey(candidate);

    if (!groupKey) {
      continue;
    }

    const currentWinner = winnerByGroup.get(groupKey);

    if (
      !currentWinner ||
      candidate.recipientId.localeCompare(currentWinner.recipientId, 'en') < 0
    ) {
      winnerByGroup.set(groupKey, candidate);
    }
  }

  return new Set([...winnerByGroup.values()].map((candidate) => candidate.recipientId));
}

export function selectNonScoringOnzeRecipientIds<
  T extends Pick<
    LeagueComprehensiveAwardCandidate,
    'recipientId' | 'playerId' | 'period' | 'score' | 'awardSortOrder' | 'awardCode'
  >
>(candidates: T[]) {
  const winnerByGroup = new Map<string, T>();
  const excluded = new Set<string>();

  for (const candidate of candidates) {
    if (!['ONZE_DOR', ONZE_TEAM_OF_THE_YEAR_CODE].includes(candidate.awardCode)) continue;
    const period = candidate.period.trim().replace(/年$/, '');
    if (!period || period === '-' || !candidate.playerId) continue;
    const key = `${candidate.playerId}|onze:${period}`;
    const winner = winnerByGroup.get(key);
    if (!winner) winnerByGroup.set(key, candidate);
    else if (compareCandidates(candidate, winner) < 0) {
      excluded.add(winner.recipientId);
      winnerByGroup.set(key, candidate);
    } else excluded.add(candidate.recipientId);
  }

  return excluded;
}

function compareCandidates(
  left: Pick<
    LeagueComprehensiveAwardCandidate,
    'score' | 'awardSortOrder' | 'awardCode' | 'recipientId'
  >,
  right: Pick<
    LeagueComprehensiveAwardCandidate,
    'score' | 'awardSortOrder' | 'awardCode' | 'recipientId'
  >
) {
  return (
    right.score - left.score ||
    left.awardSortOrder - right.awardSortOrder ||
    left.awardCode.localeCompare(right.awardCode, 'en') ||
    left.recipientId.localeCompare(right.recipientId, 'en')
  );
}
