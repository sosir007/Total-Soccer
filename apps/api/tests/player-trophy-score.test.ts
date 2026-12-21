import assert from 'node:assert/strict';
import test from 'node:test';
import { PlayersService } from '../src/players/players.service.js';
import type { PrismaService } from '../src/database/prisma.service.js';

function competition() {
  return {
    id: 'world-cup',
    code: 'FIFA_WORLD_CUP',
    name: '世界杯',
    targetType: 'COUNTRY',
    scopeType: 'GLOBAL',
    category: '国际',
    level: '一级',
    format: '杯赛',
    countryId: null,
    confederationId: null,
    scopeCountries: [],
    scopeConfederations: [],
    editions: []
  };
}

function rule(overrides = {}) {
  return {
    ...competition(),
    name: '国际赛事规则',
    sortOrder: 0,
    coefficients: [],
    baseScore: 32,
    championScore: 32,
    runnerUpScore: 16,
    thirdPlaceScore: 9.6,
    qualityCoefficient: 1,
    placementScope: 'TOP_FOUR',
    conversionType: 'NONE',
    ...overrides
  };
}

function honor(id: string, placement: string, isScoring = true) {
  return {
    id,
    isScoring,
    standing: {
      placement,
      edition: {
        year: 1998,
        quantity: 32,
        championShare: null,
        standingMode: 'THIRD_PLACE_MATCH',
        competition: competition()
      }
    }
  };
}

function service(honors: ReturnType<typeof honor>[], rules = [rule()]) {
  return new PlayersService({
    player: {
      findUnique: async () => ({
        id: 'player',
        uid: '1',
        chineseName: '测试球员',
        teamHonors: honors,
        awardRecipients: [],
        honors: [],
        careers: []
      })
    },
    awardRule: { findMany: async () => [] },
    honorRule: { findMany: async () => rules }
  } as unknown as PrismaService);
}

test('球员详情为亚军和仅展示荣誉补充冠军分，不改名次、原始数据或球员总分', async () => {
  const honors = [honor('runner', 'RUNNER_UP'), honor('display', 'CHAMPION', false)];
  const before = structuredClone(honors);
  const detail = await service(honors).findOne('player');
  assert.deepEqual(
    detail.teamHonors.map((row) => row.competitionChampionScore),
    [32, 32]
  );
  assert.equal(detail.teamHonors[0].standing.placement, 'RUNNER_UP');
  assert.equal(detail.teamHonors[1].isScoring, false);
  assert.equal(detail.honorScore, 16);
  assert.deepEqual(honors, before);
});

test('排序冠军分复用现有质量、年代和冠军分摊系数', async () => {
  const row = honor('olympic', 'RUNNER_UP', false);
  row.standing.edition.year = 1980;
  Object.assign(row.standing.edition, { championShare: 2 });
  Object.assign(row.standing.edition.competition, { countryId: 'country' });
  const detail = await service(
    [row],
    [
      rule({
        championScore: 8,
        qualityCoefficient: 0.5,
        conversionType: 'OLYMPIC_STAGE',
        coefficients: [{ countryId: 'country', confederationId: null, coefficient: 0.75 }]
      })
    ]
  ).findOne('player');
  assert.equal(detail.teamHonors[0].competitionChampionScore, 6);
  assert.equal(detail.honorScore, 0);
});

test('未配置有效规则时冠军分为空，不猜测分数', async () => {
  const detail = await service([honor('unknown', 'RUNNER_UP')], []).findOne('player');
  assert.equal(detail.teamHonors[0].competitionChampionScore, null);
  assert.equal(detail.honorScore, 0);
});
