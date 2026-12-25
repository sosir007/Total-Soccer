import 'reflect-metadata';
import assert from 'node:assert/strict';
import test from 'node:test';
import { CountriesService } from '../src/countries/countries.service.js';
import { ClubsService } from '../src/clubs/clubs.service.js';
import { CatalogStatsService } from '../src/common/catalog-stats.service.js';
import { PlayersService } from '../src/players/players.service.js';
import { HonorRulesService } from '../src/honor-rules/honor-rules.service.js';
import { CompetitionsService } from '../src/competitions/competitions.service.js';

test('届次默认纳入统计，显式排除可保存，旧客户端未传开关时不重置', () => {
  const service = new CompetitionsService({} as never);
  assert.equal(service['buildEditionData']('cup', { name: '1932' }).includeInStats, true);
  assert.equal(
    service['buildEditionData']('cup', { name: '1931', includeInStats: false }).includeInStats,
    false
  );
  assert.equal(service['buildEditionUpdateData']({ includeInStats: false }).includeInStats, false);
  assert.equal('includeInStats' in service['buildEditionUpdateData']({ remark: '核实' }), false);
});

const competition = {
  id: 'balkan',
  code: 'BALKAN_CUP',
  name: '巴尔干杯',
  targetType: 'COUNTRY',
  scopeType: 'CUSTOM',
  category: '其他',
  level: '二级',
  format: '杯赛',
  includeInStats: true,
  confederationId: null,
  countryId: null,
  scopeConfederations: [],
  scopeCountries: [],
  editions: [],
  sortOrder: 80
};
const rule = {
  ...competition,
  id: 'rule',
  code: 'COUNTRY_OTHER_LEVEL_2_CUP',
  name: '其他二级杯赛',
  scopeType: null,
  enabled: true,
  isSystem: true,
  coefficients: [],
  placementScope: 'TOP_THREE',
  conversionType: 'NONE',
  baseScore: 2,
  championScore: 2,
  runnerUpScore: 1,
  thirdPlaceScore: 0.6,
  fourthPlaceScore: null,
  coefficient: 1,
  qualityCoefficient: 1
};
const rows = [true, false].map((includeInStats) => ({
  id: includeInStats ? 'official' : 'display',
  placement: 'CHAMPION',
  countryId: 'country',
  country: { id: 'country', name: '保加利亚', isHistorical: false },
  edition: {
    id: includeInStats ? 'official-edition' : 'display-edition',
    name: includeInStats ? '1932' : '1931',
    season: includeInStats ? '1932' : '1931',
    year: includeInStats ? 1932 : 1931,
    quantity: 3,
    host: null,
    externalUrl: null,
    championShare: null,
    standingMode: 'LEAGUE_TOP_THREE',
    includeInStats,
    competition
  }
}));
type StandingQuery = {
  where: { edition: { includeInStats?: boolean; competition: { includeInStats?: boolean } } };
};
function findRows(query: StandingQuery) {
  return rows.filter(
    (row) =>
      (query.where.edition.includeInStats === undefined ||
        row.edition.includeInStats === query.where.edition.includeInStats) &&
      (query.where.edition.competition.includeInStats === undefined ||
        row.edition.competition.includeInStats === query.where.edition.competition.includeInStats)
  );
}

test('国家荣誉分组保留仅展示届次，国家及俱乐部汇总排除它，历史国家自身分数也排除它', async () => {
  const prisma = {
    countrySuccessor: { findMany: async () => [] },
    competitionStanding: { findMany: async (query: StandingQuery) => findRows(query) },
    honorRule: { findMany: async () => [rule] }
  };
  const countries = new CountriesService(prisma as never, {} as never);
  const groups = await countries['getCountryHonorGroups']('country');
  assert.deepEqual(
    groups[0].placements.CHAMPION.map((row) => row.includeInStats),
    [true, false]
  );
  const summary = await countries['getCountryHonorSummaryRecords']({});
  assert.deepEqual(
    summary.map((row) => row.id),
    ['official']
  );
  const historical = await countries['getHistoricalCountryHonorScores']('country', 0, []);
  assert.equal(historical.baseHonorScore, 2);
  const clubs = new ClubsService(prisma as never, {} as never);
  assert.deepEqual(
    (await clubs['getClubHonorSummaryRecords']()).map((row) => row.id),
    ['official']
  );
});

test('球员即使手动关联1931届，团队荣誉积分仍为零；普通届次与旧调用保持计分', () => {
  const service = new PlayersService({} as never);
  assert.equal(
    service['resolveCompetitionStandingScoreDetail'](
      [rule] as never,
      competition as never,
      'CHAMPION',
      1931,
      3,
      null,
      'LEAGUE_TOP_THREE',
      false
    ),
    null
  );
  assert.equal(
    service['resolveCompetitionStandingScoreDetail'](
      [rule] as never,
      competition as never,
      'CHAMPION',
      1932,
      3,
      null,
      'LEAGUE_TOP_THREE'
    )?.score,
    2
  );
  const columns = {};
  assert.equal(
    service['addPlayerTeamHonorScores'](
      columns as never,
      {} as never,
      [{ isScoring: true, standing: rows[1] }] as never,
      [rule] as never
    ),
    0
  );
  assert.deepEqual(columns, {});
});

test('全量重算排除仅展示届次，冠军数和积分只增加一次', async () => {
  const writes: Array<{ data: { honorScore: number; championCount: number } }> = [];
  const prisma = {
    honorRule: { findMany: async () => [rule] },
    teamHonorRule: { findMany: async () => [] },
    competitionStanding: { findMany: async (query: StandingQuery) => findRows(query) },
    competition: { findMany: async () => [] },
    awardRecipient: { findMany: async () => [] },
    countrySuccessor: { findMany: async () => [] },
    country: {
      findMany: async () => [{ id: 'country' }],
      update: async (args: (typeof writes)[number]) => {
        writes.push(args);
      }
    },
    club: { findMany: async () => [] },
    $transaction: async (tasks: Promise<unknown>[]) => Promise.all(tasks)
  };
  const service = new HonorRulesService(prisma as never, {} as never);
  service['ensureDefaultRules'] = async () => {};
  service['ensureDefaultTeamHonorRules'] = async () => {};
  service['getCountryParticipationStats'] = async () => new Map();
  service['getClubParticipationStats'] = async () => new Map();
  const result = await service.recalculate();
  assert.equal(result.standingCount, 1);
  assert.equal(writes[0].data.honorScore, 2);
  assert.equal(writes[0].data.championCount, 1);
});

test('国家及俱乐部奖牌统计均排除届次开关关闭的记录', async () => {
  const prisma = {
    countrySuccessor: { findMany: async () => [] },
    competitionStanding: {
      groupBy: async (query: StandingQuery) => {
        const count = findRows(query).length;
        return [
          { countryId: 'country', clubId: 'club', placement: 'CHAMPION', _count: { _all: count } }
        ];
      }
    }
  };
  const service = new CatalogStatsService(prisma as never);
  assert.equal(
    (await service.getCountryStandingStats(['country'])).get('country')?.championCount,
    1
  );
  assert.equal((await service.getClubStandingStats(['club'])).get('club')?.championCount, 1);
});
