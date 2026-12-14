import assert from 'node:assert/strict';
import { selectHalfScoringAnnualLineupRecipientIds } from '../award-rules/award-score-combination.js';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const include = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  const recipients = await prisma.awardRecipient.findMany({
    where: {
      targetType: 'PLAYER',
      edition: { award: { enabled: true, category: { in: ['国际二级阵容奖', '洲际二级阵容奖'] } } }
    },
    include: { edition: { include: { award: true } } }
  });
  const rules = await prisma.awardRule.findMany({ where: { enabled: true } });
  const candidates = recipients.map((row) => {
    const award = row.edition.award;
    const rule = rules.find(
      (r) =>
        r.scopeType === award.scopeType &&
        r.category === award.category &&
        r.rank === null &&
        r.placement === null
    );
    return {
      recipientId: row.id,
      playerId: row.playerId ?? '',
      scopeType: award.scopeType,
      category: award.category,
      year: row.edition.year,
      confederationId: award.confederationId,
      period: row.edition.season ?? row.edition.name,
      score: rule ? rule.baseScore * rule.coefficient : 0,
      awardSortOrder: award.sortOrder,
      awardCode: award.code
    };
  });
  const discounted = selectHalfScoringAnnualLineupRecipientIds(candidates);
  const playerIds = [
    ...new Set(candidates.filter((c) => discounted.has(c.recipientId)).map((c) => c.playerId))
  ];
  const service = new PlayersService(prisma);
  for (const playerId of playerIds) {
    const before = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
    const detail = await service.findOne(playerId);
    const summary = (
      await service.findHonorSummary({ keyword: before.uid ?? before.chineseName })
    ).items.find((r) => r.id === playerId);
    const list = (
      await service.findHonorListSummary({ keyword: before.uid ?? before.chineseName })
    ).items.find((r) => r.id === playerId);
    assert.ok(summary && list);
    assert.equal(detail.honorScore, summary.totalScore);
    assert.equal(list.totalScore, summary.totalScore);
    const cache = {
      awardCount: summary.awardCount,
      topAwardCount: detail.topAwardCount,
      honorScore: summary.awardScore
    };
    if (!validateOnly && !verifyOnly) {
      await prisma.$transaction(async (tx) => {
        assert.deepEqual(
          await tx.player.findUniqueOrThrow({ where: { id: playerId }, include }),
          before
        );
        if (
          before.awardCount !== cache.awardCount ||
          before.topAwardCount !== cache.topAwardCount ||
          before.honorScore !== cache.honorScore
        )
          await tx.player.update({ where: { id: playerId }, data: cache });
      });
    }
    const after = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
    if (!validateOnly) {
      assert.equal(after.honorScore, cache.honorScore);
      assert.equal(after.awardCount, cache.awardCount);
      assert.equal(after.topAwardCount, cache.topAwardCount);
    }
    assert.deepEqual(
      {
        ...after,
        honorScore: before.honorScore,
        awardCount: before.awardCount,
        topAwardCount: before.topAwardCount,
        updatedAt: before.updatedAt
      },
      before,
      '不得改动荣誉记录、经历、PA和参考评分'
    );
    console.log(
      JSON.stringify({
        mode: validateOnly ? '预检' : verifyOnly ? '回读' : '更新',
        player: before.chineseName,
        previousAwardScore: before.honorScore,
        awardScore: summary.awardScore,
        teamHonorScore: summary.teamHonorScore,
        totalScore: summary.totalScore,
        pa: after.pa,
        discounted: Object.values(summary.scoreDetails)
          .flat()
          .filter((r) => r.ruleName.includes('年度阵容最高项全分'))
      })
    );
  }
  console.log(`检查完成：${playerIds.length}名球员、${discounted.size}条年度阵容折减记录。`);
}

void runSeed(prisma, main);
