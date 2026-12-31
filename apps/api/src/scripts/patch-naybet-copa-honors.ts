import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';
const prisma = new PrismaService();
async function main() {
  await prisma.$transaction(async (tx) => {
    const player = await tx.player.findFirstOrThrow({ where: { uid: '18057398' } });
    const rows = await tx.playerTeamHonor.findMany({
      where: {
        playerId: player.id,
        standing: {
          placement: 'THIRD_PLACE',
          edition: {
            competition: { code: 'SPAIN_COPA_DEL_REY' },
            season: { in: ['1998-99', '2002-03'] }
          }
        }
      }
    });
    assert.ok(rows.length === 0 || rows.length === 2);
    await tx.playerTeamHonor.deleteMany({ where: { id: { in: rows.map((r) => r.id) } } });
    // Remove only the two standings introduced by this player's seed, if unreferenced.
    for (const row of rows) {
      const standing = await tx.competitionStanding.findUniqueOrThrow({
        where: { id: row.standingId },
        include: { _count: { select: { playerTeamHonors: true } } }
      });
      if (
        standing._count.playerTeamHonors === 0 &&
        standing.remark?.startsWith('四强，按项目口径关联并列季军')
      )
        await tx.competitionStanding.delete({ where: { id: standing.id } });
    }
    const summary = (
      await new PlayersService(tx as unknown as PrismaService).findHonorSummary({
        keyword: '18057398'
      })
    ).items.find((p) => p.id === player.id)!;
    assert.equal(summary.teamHonorCount, 24);
    await tx.player.update({ where: { id: player.id }, data: { honorScore: summary.totalScore } });
    const evaluation = await tx.playerPaEvaluation.findUniqueOrThrow({
      where: { playerId: player.id }
    });
    await tx.playerPaEvaluation.update({
      where: { playerId: player.id },
      data: {
        honorAssessment:
          evaluation
            .honorAssessment!.replace('26项', '24项')
            .replace('62.86', String(summary.totalScore)) +
          ' 国王杯只统计冠亚军，已移除1998–99、2002–03四强关联；欧冠四强保持。'
      }
    });
    assert.equal(player.pa, 165);
    console.log(
      JSON.stringify({
        removed: rows.length,
        teamHonors: summary.teamHonorCount,
        teamScore: summary.teamHonorScore,
        totalScore: summary.totalScore,
        pa: player.pa
      })
    );
  });
}
void runSeed(prisma, main);
