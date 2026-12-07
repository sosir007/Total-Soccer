import assert from 'node:assert/strict';
import test from 'node:test';
import { DEFAULT_AWARD_RULES } from '../src/award-rules/default-award-rules.js';
import { AwardRulesService } from '../src/award-rules/award-rules.service.js';
import type { PrismaService } from '../src/database/prisma.service.js';

const ruleCode = 'CONFEDERATION_ANNUAL_LEVEL_2_SCORER_RANK_1';

function recipient(
  playerId: string,
  code: string,
  category: string | null,
  rank: number | null = 1
) {
  return {
    id: `${playerId}-${code}-${rank}`,
    playerId,
    rank,
    placement: rank === null ? '入选' : '金靴奖',
    edition: {
      name: '1989-90',
      season: '1989-90',
      year: 1990,
      month: null,
      competitionEdition: null,
      competitionEditionId: null,
      award: {
        code,
        scopeType: code === 'WORLD_SOCCER_WORLD_XI' ? 'WORLD' : 'CONFEDERATION',
        category,
        confederationId: code === 'WORLD_SOCCER_WORLD_XI' ? null : 'UEFA',
        countryId: null,
        competitionId: null,
        competition: null,
        sortOrder: 4300
      }
    }
  };
}

async function scores(recipients: ReturnType<typeof recipient>[]) {
  const saved = new Map<
    string,
    { honorScore: number; topAwardCount: number; awardCount: number }
  >();
  const ids = [...new Set(recipients.map((row) => row.playerId))];
  const rules = DEFAULT_AWARD_RULES.filter((rule) =>
    [ruleCode, 'CONFEDERATION_ANNUAL_LEVEL_2_XI_SELECTED'].includes(rule.code)
  ).map((rule) => ({ ...rule, rank: rule.rank ?? null, placement: rule.placement ?? null }));
  const prisma = {
    player: {
      findMany: async () => ids.map((id) => ({ id })),
      update: async ({
        where,
        data
      }: {
        where: { id: string };
        data: { honorScore: number; topAwardCount: number; awardCount: number };
      }) => {
        saved.set(where.id, data);
        return data;
      }
    },
    awardRule: { findMany: async () => rules, upsert: async () => undefined },
    honorRule: { findMany: async () => [] },
    awardRecipient: { findMany: async () => recipients },
    playerHonor: { findMany: async () => [] },
    $transaction: async (values: Promise<unknown>[]) => Promise.all(values)
  } as unknown as PrismaService;
  await new AwardRulesService(prisma).recalculate();
  return saved;
}

test('欧洲金靴只建立获奖第一名规则，共享得主各4分且不计顶级奖项', async () => {
  const rules = DEFAULT_AWARD_RULES.filter((rule) => rule.category === '洲际二级专项奖');
  assert.equal(rules.length, 1);
  assert.equal(rules[0].rank, 1);
  const result = await scores(
    ['sanchez', 'stoichkov'].map((id) => recipient(id, 'EUROPEAN_GOLDEN_SHOE', '洲际二级专项奖'))
  );
  for (const row of result.values()) {
    assert.equal(row.honorScore, 4);
    assert.equal(row.topAwardCount, 0);
  }
});

test('统计榜第二名不获奖，媒体仅展示阵容不折减欧洲金靴', async () => {
  const result = await scores([
    recipient('sanchez', 'EUROPEAN_GOLDEN_SHOE', '洲际二级专项奖'),
    recipient('sanchez', 'WORLD_SOCCER_WORLD_XI', null, null),
    recipient('runner-up', 'EUROPEAN_GOLDEN_SHOE', '洲际二级专项奖', 2)
  ]);
  assert.equal(result.get('sanchez')?.honorScore, 4);
  assert.equal(result.get('sanchez')?.awardCount, 2);
  assert.equal(result.get('runner-up')?.honorScore, 0);
});

test('同范围同赛季计分最佳阵容沿用专项折半，合计6分', async () => {
  const result = await scores([
    recipient('sanchez', 'EUROPEAN_GOLDEN_SHOE', '洲际二级专项奖'),
    recipient('sanchez', 'CONTINENTAL_XI', '洲际二级阵容奖', null)
  ]);
  assert.equal(result.get('sanchez')?.honorScore, 6);
});
