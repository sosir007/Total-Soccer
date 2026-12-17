import 'reflect-metadata';
import assert from 'node:assert/strict';
import test from 'node:test';
import { CountriesService } from '../src/countries/countries.service.js';
import type { CatalogStatsService } from '../src/common/catalog-stats.service.js';
import type { PrismaService } from '../src/database/prisma.service.js';

function setup(isHistorical = true) {
  const country = {
    id: 'historical',
    uid: '585',
    name: '捷克斯洛伐克',
    isHistorical,
    baseHonorScore: 0,
    bonusHonorScore: 0,
    honorScore: 0,
    averageHonorScore: null
  };
  const competition = {
    code: 'FIFA_WORLD_CUP',
    targetType: 'COUNTRY',
    scopeType: 'GLOBAL',
    category: '国际',
    level: '一级',
    format: '杯赛',
    includeInStats: true,
    countryId: null,
    confederationId: null,
    scopeCountries: [],
    scopeConfederations: []
  };
  const rules = [
    {
      name: '世界杯规则',
      targetType: 'COUNTRY',
      scopeType: 'GLOBAL',
      category: '国际',
      level: '一级',
      format: '杯赛',
      countryId: null,
      confederationId: null,
      placementScope: 'TOP_TWO',
      championScore: 32,
      runnerUpScore: 16,
      qualityCoefficient: 1,
      coefficients: [],
      conversionType: 'NONE'
    }
  ];
  const record = (countryId: string, placement: string, year: number, includeInStats = true) => ({
    countryId,
    placement,
    edition: {
      year,
      quantity: 32,
      championShare: null,
      competition: { ...competition, includeInStats }
    }
  });
  let rows = [
    record('historical', 'RUNNER_UP', 1934),
    record('historical', 'RUNNER_UP', 1962),
    record('successor', 'CHAMPION', 2026),
    record('predecessor', 'CHAMPION', 1930),
    record('historical', 'CHAMPION', 1950, false),
    record('historical', 'FOURTH_PLACE', 1990)
  ];
  let ruleRows = rules;
  let bonus = [
    { id: 'own-bonus', score: 1.25, sourceName: null },
    { id: 'inherited-bonus', score: 9, sourceName: '前身国家' }
  ];
  let scoreQueries = 0;
  const service = new CountriesService(
    {
      country: {
        findFirst: async () => country,
        findMany: async () => [country],
        update: () => assert.fail('详情不能写入国家或继承国分数')
      },
      competitionStanding: {
        findMany: async ({
          where
        }: {
          where: {
            countryId: string;
            edition: { competition: { targetType: string; includeInStats: boolean } };
          };
        }) => {
          scoreQueries += 1;
          assert.equal(where.countryId, country.id, '仅查询历史国家自身，不引入继承链');
          assert.deepEqual(where.edition.competition, {
            targetType: 'COUNTRY',
            includeInStats: true
          });
          return rows.filter(
            (row) => row.countryId === where.countryId && row.edition.competition.includeInStats
          );
        }
      },
      honorRule: { findMany: async () => ruleRows }
    } as unknown as PrismaService,
    {
      getCountryParticipationStats: async () => new Map([[country.id, { playerCount: 2 }]]),
      getCountryStandingStats: async () => new Map([[country.id, { championCount: 0 }]])
    } as unknown as CatalogStatsService
  );
  // 与本次计分无关的详情内容独立返回，计分匹配及请求入口使用真实实现。
  service['getCountryHonorRecords'] = async () => [];
  service['getCountryHonorGroups'] = async () => [];
  service['getCountryCareerProfile'] = async () => ({}) as never;
  service['getCountryBonusHonorDetailMap'] = async () => new Map([[country.id, bonus as never]]);
  return {
    service,
    country,
    queries: () => scoreQueries,
    empty: () => {
      rows = [];
      ruleRows = [];
      bonus = [];
    }
  };
}

test('历史详情按自身荣誉计分，排除继承链、仅展示赛事及规则未覆盖名次', async () => {
  const state = setup();
  const detail = await state.service.findOne('historical');
  assert.equal(detail.baseHonorScore, 32);
  assert.equal(detail.bonusHonorScore, 1.25);
  assert.equal(detail.honorScore, 33.25);
  assert.equal(detail.averageHonorScore, 16.63);
  assert.deepEqual(
    detail.bonusHonorDetails.map((row) => row.id),
    ['own-bonus']
  );
  assert.equal(state.country.honorScore, 0, '只修正详情响应，不修改持久化汇总');
  assert.equal(state.queries(), 1);
});

test('空荣誉和无规则时返回零分，现行国家保留既有统计及继承附加分', async () => {
  const historical = setup();
  historical.empty();
  const empty = await historical.service.findOne('historical');
  assert.deepEqual([empty.baseHonorScore, empty.bonusHonorScore, empty.honorScore], [0, 0, 0]);
  const modern = setup(false);
  modern.country.baseHonorScore = 100;
  modern.country.bonusHonorScore = 5;
  modern.country.honorScore = 105;
  const detail = await modern.service.findOne('historical');
  assert.deepEqual(
    [detail.baseHonorScore, detail.bonusHonorScore, detail.honorScore],
    [100, 5, 105]
  );
  assert.equal(detail.bonusHonorDetails.length, 2);
  assert.equal(modern.queries(), 0);
});
