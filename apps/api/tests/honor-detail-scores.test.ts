import assert from 'node:assert/strict';
import test from 'node:test';
import { CompetitionsService } from '../src/competitions/competitions.service.js';
import { AwardsService } from '../src/awards/awards.service.js';
import { DEFAULT_AWARD_RULES } from '../src/award-rules/default-award-rules.js';
import type { PrismaService } from '../src/database/prisma.service.js';

function competition(overrides = {}) {
  return {
    id: 'competition',
    code: 'FIFA_WORLD_CUP',
    targetType: 'COUNTRY',
    scopeType: 'GLOBAL',
    category: '国际',
    level: '一级',
    format: '杯赛',
    confederationId: null,
    countryId: null,
    scopeConfederations: [],
    scopeCountries: [],
    editions: [
      { year: 2022, quantity: 32, championShare: null, standingMode: 'THIRD_PLACE_MATCH' }
    ],
    ...overrides
  };
}

function honorRule(overrides = {}) {
  return {
    targetType: 'COUNTRY',
    scopeType: 'GLOBAL',
    category: '国际',
    level: '一级',
    format: '杯赛',
    confederationId: null,
    countryId: null,
    coefficients: [],
    qualityCoefficient: 1,
    placementScope: 'TOP_FOUR',
    conversionType: 'NONE',
    baseScore: 32,
    championScore: 32,
    runnerUpScore: 16,
    thirdPlaceScore: 9.6,
    fourthPlaceScore: 6.4,
    semiFinalistScore: 8,
    ...overrides
  };
}

function mockPrisma(
  event = competition(),
  rules = [honorRule()],
  award = {},
  teamRules: unknown[] = []
) {
  return {
    competition: { findUnique: async () => event, findMany: async () => [] },
    honorRule: { findMany: async () => rules },
    award: { findUnique: async () => award },
    awardRule: {
      findMany: async () =>
        DEFAULT_AWARD_RULES.map((rule) => ({
          ...rule,
          rank: rule.rank ?? null,
          placement: rule.placement ?? null
        }))
    },
    teamHonorRule: { findMany: async () => teamRules },
    $transaction: async (queries: Promise<unknown>[]) => Promise.all(queries)
  } as unknown as PrismaService;
}

test('赛事详情按实际计分范围展示四名、两名、前三名和四强', async () => {
  const full = await new CompetitionsService(mockPrisma()).findOne('competition');
  assert.deepEqual(
    full.scoreBreakdown.map((item) => [item.label, item.score]),
    [
      ['冠军', 32],
      ['亚军', 16],
      ['季军', 9.6],
      ['殿军', 6.4]
    ]
  );
  for (const [scope, scores] of [
    ['CHAMPION_ONLY', [32]],
    ['TOP_TWO', [32, 16]],
    ['TOP_THREE', [32, 16, 9.6]],
    ['LEAGUE_TOP_THREE', [32, 16, 9.6]]
  ] as const) {
    const result = await new CompetitionsService(
      mockPrisma(competition(), [honorRule({ placementScope: scope })])
    ).findOne('competition');
    assert.deepEqual(
      result.scoreBreakdown.map((item) => item.score),
      scores
    );
  }
  const semi = await new CompetitionsService(
    mockPrisma(
      competition({
        editions: [
          { year: 2022, quantity: 32, championShare: null, standingMode: 'SEMI_FINALISTS' }
        ]
      })
    )
  ).findOne('competition');
  assert.deepEqual(
    semi.scoreBreakdown.map((item) => [item.label, item.score]),
    [
      ['冠军', 32],
      ['亚军', 16],
      ['四强', 8]
    ]
  );
});

test('赛事分值沿用质量及年代系数，冠军拆分不影响亚军，零和缺失不猜值', async () => {
  const result = await new CompetitionsService(
    mockPrisma(
      competition({
        editions: [
          { year: 1980, quantity: 32, championShare: 2, standingMode: 'THIRD_PLACE_MATCH' }
        ]
      }),
      [
        honorRule({
          qualityCoefficient: 0.5,
          conversionType: 'OLYMPIC_STAGE',
          thirdPlaceScore: 0,
          fourthPlaceScore: null
        })
      ]
    )
  ).findOne('competition');
  assert.deepEqual(
    result.scoreBreakdown.map((item) => item.score),
    [16, 16, 0, null]
  );
  assert.match(result.scoreBreakdown[0].description!, /年代系数/);
  const missing = await new CompetitionsService(mockPrisma(competition(), [])).findOne(
    'competition'
  );
  assert.equal(missing.score, null);
  assert.deepEqual(missing.scoreBreakdown, []);
});

function playerAward(category: string, overrides = {}) {
  return {
    code: 'TEST_AWARD',
    targetType: 'PLAYER',
    scopeType: 'WORLD',
    category,
    competition: null,
    editions: [],
    ...overrides
  };
}

test('金球等排名奖取各名次规则，通用获奖规则不能覆盖第二第三名', async () => {
  const result = await new AwardsService(
    mockPrisma(competition(), [], playerAward('国际一级综合奖'))
  ).findOne('award');
  assert.deepEqual(
    result.scoreBreakdown.map((item) => [item.label, item.score]),
    [
      ['第1名', 6],
      ['第2名', 3],
      ['第3名', 1.8]
    ]
  );
});

test('最佳阵容只显示一个标准分，不受球员同年折扣影响；无规则显示为空', async () => {
  const service = new AwardsService(mockPrisma(competition(), [], playerAward('国际二级阵容奖')));
  const result = await service.findOne('award');
  assert.deepEqual(
    result.scoreBreakdown.map((item) => item.score),
    [6]
  );
  const missing = await new AwardsService(
    mockPrisma(competition(), [], playerAward('未知奖项'))
  ).findOne('award');
  assert.deepEqual(missing.scoreBreakdown, []);
});

test('赛事奖项沿用赛事系数；只有第一名的规则不自动推算二三名', async () => {
  const award = playerAward('国家队国际二级赛事综合奖', { competition: competition() });
  const result = await new AwardsService(
    mockPrisma(competition(), [honorRule({ qualityCoefficient: 0.8 })], award)
  ).findOne('award');
  assert.deepEqual(
    result.scoreBreakdown.map((item) => item.score),
    [2.4]
  );
  assert.match(result.scoreBreakdown[0].description!, /赛事质量系数/);
});

test('团队奖使用团队规则，按目标对象及名次匹配，不串入球员规则', async () => {
  const teamRules = [1, 2, 3].map((rank) => ({
    targetType: 'CLUB',
    scopeType: 'WORLD',
    category: '年度俱乐部排名',
    rank,
    placement: null,
    baseScore: 2,
    coefficient: rank === 1 ? 1 : rank === 2 ? 0.5 : 0.3
  }));
  const award = playerAward('年度俱乐部排名', { targetType: 'CLUB' });
  const result = await new AwardsService(mockPrisma(competition(), [], award, teamRules)).findOne(
    'award'
  );
  assert.deepEqual(
    result.scoreBreakdown.map((item) => item.score),
    [2, 1, 0.6]
  );
});
