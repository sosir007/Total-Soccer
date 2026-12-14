import assert from 'node:assert/strict';
import test from 'node:test';
import { AwardScopeType as Scope } from '@prisma/client';
import { selectHalfScoringAnnualLineupRecipientIds as discounted } from '../src/award-rules/award-score-combination.js';
import { DEFAULT_AWARD_RULES } from '../src/award-rules/default-award-rules.js';
import { AwardRulesService } from '../src/award-rules/award-rules.service.js';
import { PlayersService } from '../src/players/players.service.js';
import type { PrismaService } from '../src/database/prisma.service.js';

function candidate(id: string, overrides = {}) {
  return {
    recipientId: id,
    playerId: 'varane',
    scopeType: Scope.WORLD,
    category: '国际二级阵容奖',
    period: '2018',
    year: 2018,
    confederationId: null,
    score: 6,
    awardSortOrder: 1,
    awardCode: id,
    ...overrides
  };
}

test('同年同范围年度阵容最高项全分，其他半分，排序稳定', () => {
  const rows = [candidate('a'), candidate('b'), candidate('c', { score: 4 })];
  assert.deepEqual([...discounted(rows)].sort(), ['b', 'c']);
  assert.deepEqual([...discounted([...rows].reverse())].sort(), ['b', 'c']);
  assert.deepEqual([...discounted([candidate('a'), candidate('b', { score: 8 })])], ['a']);
  assert.deepEqual([...discounted([candidate('a', { awardSortOrder: 2 }), candidate('b')])], ['a']);
});

test('不同球员、年份、洲足联及非年度阵容不混合，未知年份不推定', () => {
  const rows = [
    candidate('world'),
    candidate('other-player', { playerId: 'other' }),
    candidate('other-year', { year: 2019 }),
    candidate('uefa', {
      scopeType: Scope.CONFEDERATION,
      category: '洲际二级阵容奖',
      confederationId: 'UEFA'
    }),
    candidate('afc', {
      scopeType: Scope.CONFEDERATION,
      category: '洲际二级阵容奖',
      confederationId: 'AFC'
    }),
    candidate('unknown-confed', { scopeType: Scope.CONFEDERATION, category: '洲际二级阵容奖' }),
    candidate('world-cup', { category: '世界杯二级阵容奖' }),
    candidate('ucl', { scopeType: Scope.CLUB, category: '洲联二级阵容奖' }),
    candidate('media', { scopeType: Scope.MEDIA, category: '附加分' }),
    candidate('unknown-year', { year: null, period: '-' }),
    candidate('season-only', { year: null, period: '2017-18' }),
    candidate('zero', { score: 0 })
  ];
  assert.equal(discounted(rows).size, 0);
  assert.deepEqual(
    [...discounted([candidate('a'), candidate('b', { year: null, period: '2018年' })])],
    ['b']
  );
  assert.deepEqual(
    [
      ...discounted([
        candidate('a', {
          scopeType: Scope.CONFEDERATION,
          category: '洲际二级阵容奖',
          confederationId: 'UEFA'
        }),
        candidate('b', {
          scopeType: Scope.CONFEDERATION,
          category: '洲际二级阵容奖',
          confederationId: 'UEFA'
        })
      ])
    ],
    ['b']
  );
});

function recipient(id: string, category: string, scopeType: Scope, sortOrder: number, year = 2018) {
  return {
    id,
    playerId: 'varane',
    rank: null,
    placement: '入选',
    externalUrl: null,
    edition: {
      name: `${year}年`,
      year,
      season: null,
      month: null,
      externalUrl: null,
      competitionEdition: null,
      competitionEditionId: null,
      award: {
        code: id,
        name: id,
        shortName: null,
        externalUrl: null,
        scopeType,
        category,
        confederationId: scopeType === Scope.CONFEDERATION ? 'UEFA' : null,
        countryId: null,
        competitionId: null,
        competition: null,
        sortOrder
      }
    }
  };
}

test('详情矩阵与后台重算一致，保留条数和其他阵容、专项折半规则', async () => {
  const recipients = [
    recipient('FIFPRO', '国际二级阵容奖', Scope.WORLD, 1),
    recipient('IFFHS', '国际二级阵容奖', Scope.WORLD, 2),
    recipient('UEFA', '洲际二级阵容奖', Scope.CONFEDERATION, 3),
    recipient('WORLD_CUP', '世界杯二级阵容奖', Scope.WORLD, 4),
    recipient('UCL', '洲联二级阵容奖', Scope.CLUB, 5),
    recipient('NEXT_YEAR', '国际二级阵容奖', Scope.WORLD, 6, 2019),
    { ...recipient('GOALKEEPER', '国际二级门将专项奖', Scope.WORLD, 7), rank: 1 }
  ];
  const rules = DEFAULT_AWARD_RULES.map((r) => ({
    ...r,
    rank: r.rank ?? null,
    placement: r.placement ?? null
  }));
  let saved: { awardCount: number; honorScore: number; topAwardCount: number } | undefined;
  const prisma = {
    player: {
      findMany: async () => [{ id: 'varane' }],
      update: async ({ data }: { data: typeof saved }) => {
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
  assert.equal(saved?.honorScore, 32);
  assert.equal(saved?.awardCount, 7);
  assert.equal(saved?.topAwardCount, 0);
  const service = new PlayersService(prisma);
  const player = {
    id: 'varane',
    uid: 'varane',
    careers: [],
    awardRecipients: recipients,
    teamHonors: [],
    honors: []
  };
  const summary = service['buildPlayerHonorSummaryRow'](player as never, rules as never, []);
  const list = service['buildPlayerHonorListRow'](player as never, rules as never, []);
  assert.equal(summary.personalAwardScore, saved?.honorScore);
  assert.match(list.cells.worldAward.text, /FIFPRO/);
  assert.match(list.cells.worldAward.text, /IFFHS/);
  const details = Object.values(summary.scoreDetails).flat();
  assert.equal(details.find((r) => r.competitionName === 'IFFHS')?.combinationCoefficient, 0.5);
  assert.match(details.find((r) => r.competitionName === 'IFFHS')!.ruleName, /年度阵容最高项全分/);
  assert.equal(details.find((r) => r.competitionName === 'GOALKEEPER')?.score, 3);
  assert.equal(details.find((r) => r.competitionName === 'FIFPRO')?.score, 6);
});
