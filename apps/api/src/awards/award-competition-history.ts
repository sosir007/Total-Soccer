import type { Prisma } from '@prisma/client';

export const AWARD_SCORING_COMPETITION_INCLUDE = {
  scopeConfederations: true,
  scopeCountries: true,
  editions: { select: { year: true, quantity: true, championShare: true } }
} satisfies Prisma.CompetitionInclude;

// 持续评选跨越英格兰顶级联赛改制；本体默认关联现行联赛，具体届次保留实际联赛。
export const ENGLISH_TOP_FLIGHT_COMPETITION_CODES = [
  'ENGLAND_FIRST_DIVISION',
  'ENGLAND_PREMIER_LEAGUE'
];

export const ENGLISH_TOP_FLIGHT_AWARDS: Record<
  string,
  { name: string; shortName: string; englishName?: string; description: string }
> = {
  PFA_PLAYERS_PLAYER_OF_THE_YEAR: {
    name: 'PFA年度最佳球员',
    shortName: 'PFA年度最佳球员',
    description:
      '职业球员工会成员投票评选的年度最佳球员，1973-74起持续颁发，统一保存旧英甲与英超时期纪录；各届关联实际联赛赛季，按国联一级综合奖计分，同赛季综合奖只取最高项。'
  },
  FWA_FOOTBALLER_OF_THE_YEAR: {
    name: 'FWA年度足球先生',
    shortName: 'FWA年度足球先生',
    description:
      '英格兰足球记者协会评选的年度足球先生，1947-48起持续颁发，统一保存旧英甲与英超时期纪录；各届关联实际联赛赛季，按国联一级综合奖计分，同赛季综合奖只取最高项。'
  },
  PFA_ENGLISH_TOP_FLIGHT_TEAM_OF_THE_YEAR: {
    name: 'PFA英格兰顶级联赛年度最佳阵容',
    shortName: 'PFA英格兰顶级联赛年度最佳阵容',
    englishName: 'PFA English Top Flight Team of the Year',
    description:
      'PFA自1973-74赛季持续评选的英格兰男子顶级联赛年度最佳阵容，统一保存旧英甲与英超时期记录，各届关联实际联赛赛季；不包含低级别联赛或女子阵容。按国联二级阵容奖计分，每次入选基础2分，沿用实际赛事系数及同届专项奖折半规则。'
  }
};

export function isEnglishTopFlightAward(code: string) {
  return Object.hasOwn(ENGLISH_TOP_FLIGHT_AWARDS, code);
}

export function awardHistoryCompetitionCodes(code: string): string[] {
  if (isEnglishTopFlightAward(code)) return ENGLISH_TOP_FLIGHT_COMPETITION_CODES;
  if (code === 'PFA_ENGLISH_SECOND_TIER_TEAM_OF_THE_YEAR')
    return ['ENGLAND_SECOND_DIVISION', 'ENGLAND_CHAMPIONSHIP'];
  return [];
}

export function resolveAwardCompetition<T>(
  award: { code: string; competition: T | null },
  edition: { competition?: T | null } | null
): T | null {
  return awardHistoryCompetitionCodes(award.code).length > 0
    ? (edition?.competition ?? award.competition)
    : award.competition;
}
