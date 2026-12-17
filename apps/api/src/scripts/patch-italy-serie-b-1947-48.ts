import assert from 'node:assert/strict';
import { ClubsService } from '../clubs/clubs.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import { PrismaService } from '../database/prisma.service.js';
import { ITALY_SERIE_B_PATCHES } from './data/competition-patches/club/domestic/italy-serie-b.js';
import { runCompetitionPatchSeed, runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const patch = ITALY_SERIE_B_PATCHES.find((row) => row.name === '1947-48')!;
const verifyOnly = process.argv.includes('--verify-only');

async function main() {
  const before = await prisma.competitionEdition.findFirstOrThrow({
    where: { name: patch.name, competition: { code: patch.competitionCode } },
    include: {
      standings: { include: { club: true, _count: { select: { playerTeamHonors: true } } } }
    }
  });
  assert.equal(before.standings.length, 3);
  for (const row of patch.standings) {
    const standing = before.standings.find((item) => item.club?.name === row.clubName);
    assert.ok(standing, `缺少${row.clubName}`);
    assert.equal(standing._count.playerTeamHonors, 0, '出现新的球员关联，停止自动修正');
    const oldPlacement =
      row.clubName === '帕多瓦'
        ? 'RUNNER_UP'
        : row.clubName === '巴勒莫'
          ? 'THIRD_PLACE'
          : 'CHAMPION';
    assert.ok(standing.placement === oldPlacement || standing.placement === 'CHAMPION');
  }
  if (!verifyOnly) {
    await prisma.$transaction(async (tx) => {
      await tx.competitionEdition.update({
        where: { id: before.id },
        data: {
          championShare: patch.championShare,
          championGroupKey: patch.championGroupKey,
          remark: patch.remark
        }
      });
      for (const row of patch.standings) {
        const standing = before.standings.find((item) => item.club?.name === row.clubName)!;
        await tx.competitionStanding.update({
          where: { id: standing.id },
          data: { placement: row.placement, standingOrder: row.standingOrder }
        });
      }
    });
    // 重跑本届通用种子，确认修正可重复执行且不会重建名次。
    await runCompetitionPatchSeed({
      prisma,
      patches: [patch],
      completedMessage: '1947-48意乙种子回放通过。'
    });
  }
  const after = await prisma.competitionEdition.findUniqueOrThrow({
    where: { id: before.id },
    include: { standings: { include: { club: true } } }
  });
  assert.equal(after.championShare, 3);
  assert.equal(after.championGroupKey, '1947-48');
  assert.equal(after.standings.length, 3);
  const service = new ClubsService(prisma, new CatalogStatsService(prisma));
  for (const row of patch.standings) {
    const standing = after.standings.find((item) => item.club?.name === row.clubName)!;
    assert.equal(standing.id, before.standings.find((item) => item.clubId === standing.clubId)!.id);
    assert.equal(standing.placement, 'CHAMPION');
    assert.equal(standing.standingOrder, row.standingOrder);
    const result = await service.findHonorSummary({
      clubId: standing.clubId!,
      competitionId: before.competitionId
    });
    assert.equal(result.items.length, 1);
    const summary = result.items[0];
    const detail = summary.competitionStats[before.competitionId].details.CHAMPION.find(
      (item) => item.id === standing.id
    )!;
    assert.equal(detail.score, 0.67);
    if (row.clubName === '帕多瓦') {
      assert.equal(summary.championCount, 1);
      assert.equal(summary.runnerUpCount, 2);
      assert.equal(summary.thirdPlaceCount, 0);
    }
    if (!verifyOnly) {
      const total = (await service.findHonorSummary({ clubId: standing.clubId! })).items[0];
      await prisma.club.update({
        where: { id: standing.clubId! },
        data: {
          championCount: total.championCount,
          trophyCount: total.totalCount,
          baseHonorScore: total.baseHonorScore,
          bonusHonorScore: total.bonusHonorScore,
          honorScore: total.honorScore
        }
      });
    }
    console.log(
      `${row.clubName}：1947-48冠军1次，本届${detail.score}分；意乙${summary.championCount}冠${summary.runnerUpCount}亚${summary.thirdPlaceCount}季。`
    );
  }
}

void runSeed(prisma, main);
