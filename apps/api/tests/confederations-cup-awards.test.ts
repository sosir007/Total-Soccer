import assert from 'node:assert/strict';
import test from 'node:test';
import { AwardRulesService } from '../src/award-rules/award-rules.service.js';
import { DEFAULT_AWARD_RULES } from '../src/award-rules/default-award-rules.js';
import type { PrismaService } from '../src/database/prisma.service.js';
import { PlayersService } from '../src/players/players.service.js';

function recipient(code: string, rank: number | null = 1) {
  const cup = code === 'FIFA_CONFEDERATIONS_CUP_GOLDEN_BALL';
  const esm = code === 'ESM_TEAM_OF_THE_SEASON';
  const year = cup ? 1992 : esm ? 1998 : 2000;
  return {
    id: code,
    playerId: 'redondo',
    rank,
    placement: esm ? '入选' : cup ? '金球奖' : '年度最佳球员',
    externalUrl: null,
    edition: {
      name: `${year}年`,
      year,
      season: cup ? null : esm ? '1997-98' : '1999-00',
      month: null,
      externalUrl: null,
      competitionEdition: cup ? { id: 'cup-1992', year, quantity: 4, championShare: null } : null,
      competitionEditionId: cup ? 'cup-1992' : null,
      award: {
        code,
        name: code,
        shortName: null,
        scopeType: esm ? 'MEDIA' : cup ? 'WORLD' : 'CONFEDERATION',
        category: esm ? '附加分' : cup ? '国家队国际二级赛事综合奖' : '洲际一级综合奖',
        competitionId: cup ? 'cup' : null,
        confederationId: cup ? null : 'UEFA',
        countryId: null,
        sortOrder: cup ? 2600 : 4100,
        competition: cup
          ? {
              id: 'cup',
              code: 'FIFA_CONFEDERATIONS_CUP',
              targetType: 'COUNTRY',
              category: '国际',
              scopeType: 'GLOBAL',
              level: '二级',
              format: '杯赛',
              scopeConfederations: [],
              scopeCountries: [],
              editions: [{ year, quantity: 4, championShare: null }]
            }
          : null
      }
    }
  };
}

const rules = DEFAULT_AWARD_RULES.map((rule) => ({
  ...rule,
  rank: rule.rank ?? null,
  placement: rule.placement ?? null
}));

test('联合会杯金球3分、欧足联奖4分和ESM1分累加；清单隐藏同栏媒体奖但不影响计分', async () => {
  const recipients = [
    recipient('FIFA_CONFEDERATIONS_CUP_GOLDEN_BALL'),
    recipient('UEFA_CLUB_FOOTBALLER_OF_THE_YEAR'),
    recipient('ESM_TEAM_OF_THE_SEASON', null)
  ];
  let saved: { honorScore: number; awardCount: number; topAwardCount: number } | undefined;
  const prisma = {
    player: {
      findMany: async () => [{ id: 'redondo' }],
      update: async ({ data }: { data: NonNullable<typeof saved> }) => {
        saved = data;
      }
    },
    awardRule: { findMany: async () => rules, upsert: async () => undefined },
    honorRule: { findMany: async () => [] },
    awardRecipient: { findMany: async () => recipients },
    playerHonor: { findMany: async () => [] },
    $transaction: async (values: Promise<unknown>[]) => Promise.all(values)
  } as unknown as PrismaService;
  await new AwardRulesService(prisma).recalculate();
  assert.deepEqual(saved, { honorScore: 8, awardCount: 3, topAwardCount: 0 });
  const service = new PlayersService(prisma);
  const player = {
    id: 'redondo',
    uid: 'redondo',
    careers: [],
    teamHonors: [],
    honors: [],
    awardRecipients: recipients
  };
  const matrix = service['buildPlayerHonorSummaryRow'](player as never, rules as never, []);
  assert.equal(matrix.personalAwardScore, 8);
  assert.equal(matrix.scoreDetails.otherCountryAward[0].score, 3);
  assert.equal(matrix.scoreDetails.continentalAward[0].score, 4);
  assert.equal(matrix.scoreDetails.mediaAward[0].score, 1);
  const list = service['buildPlayerHonorListRow'](player as never, rules as never, []);
  assert.match(list.cells.otherCountryAward.text, /FIFA_CONFEDERATIONS_CUP_GOLDEN_BALL/);
  assert.doesNotMatch(list.cells.worldAward.text, /FIFA_CONFEDERATIONS/);
  assert.doesNotMatch(JSON.stringify(list.cells), /ESM_TEAM_OF_THE_SEASON/);
});

test('联合会杯规则只接受第一名，不把未授权的银铜或其他类别按3分计入', () => {
  const service = new PlayersService({} as PrismaService);
  const cupRules = rules.filter((rule) => rule.category === '国家队国际二级赛事综合奖');
  assert.equal(cupRules.length, 1);
  for (const rank of [2, 3, null]) {
    const row = service['buildPlayerHonorSummaryRow'](
      {
        id: 'redondo',
        uid: 'redondo',
        awardRecipients: [recipient('FIFA_CONFEDERATIONS_CUP_GOLDEN_BALL', rank)],
        teamHonors: [],
        honors: []
      } as never,
      rules as never,
      []
    );
    assert.equal(row.personalAwardScore, 0);
  }
  assert.equal(
    rules.find((rule) => rule.code === 'WORLD_CUP_LEVEL_1_OVERALL_RANK_1')?.baseScore,
    6
  );
});
