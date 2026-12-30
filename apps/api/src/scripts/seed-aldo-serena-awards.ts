import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf2gjsj00j5knqc8yzpbsv4';
const verifyOnly = process.argv.includes('--verify-only');
const source = 'https://www.rsssf.org/tablesi/italtops.html';
async function main() {
  await prisma.$transaction(async (tx) => {
    const include = { careers: true, teamHonors: true, honors: true, paEvaluation: true };
    const before = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
    assert.equal(before.englishName, 'Aldo Serena');
    const award = await tx.award.findUniqueOrThrow({ where: { code: 'ITALY_SERIE_A_TOP_SCORER' } });
    assert.equal(award.scopeType, 'LEAGUE');
    assert.equal(award.category, '国联二级专项奖');
    assert.ok(award.enabled);
    const competitions = await tx.competitionEdition.findMany({
      where: { competitionId: award.competitionId!, season: { in: ['1988-89', '1988-1989'] } }
    });
    assert.equal(competitions.length, 1);
    const competitionEdition = competitions[0];
    const inter = await tx.club.findFirstOrThrow({ where: { uid: '1135', name: '国际米兰' } });
    assert.equal(
      before.careers.filter(
        (c) => c.clubId === inter.id && c.startYear === 1987 && c.endYear === 1991
      ).length,
      1
    );
    const editions = await tx.awardEdition.findMany({
      where: { awardId: award.id, OR: [{ year: 1989 }, { season: '1988-89' }, { name: '1988-89' }] }
    });
    assert.ok(editions.length <= 1);
    let edition = editions[0];
    if (!edition) {
      assert.ok(!verifyOnly);
      edition = await tx.awardEdition.create({
        data: {
          awardId: award.id,
          competitionEditionId: competitionEdition.id,
          name: '1988-89',
          season: '1988-89',
          year: 1989,
          externalUrl: source,
          remark: '阿尔多·塞雷纳，国际米兰，22球，独享最佳射手。'
        }
      });
    }
    assert.equal(edition.competitionEditionId, competitionEdition.id);
    assert.equal(edition.year, 1989);
    const data = {
      editionId: edition.id,
      playerId,
      targetType: 'PLAYER' as const,
      rank: 1,
      placement: '最佳射手',
      externalUrl: source,
      remark:
        '1988–89赛季代表国际米兰攻入22粒联赛进球，独享意甲最佳射手。https://it.wikipedia.org/wiki/Aldo_Serena'
    };
    const existing = await tx.awardRecipient.findUnique({
      where: {
        editionId_targetType_playerId: { editionId: edition.id, targetType: 'PLAYER', playerId }
      }
    });
    if (existing) {
      for (const [key, value] of Object.entries(data))
        assert.deepEqual(existing[key as keyof typeof existing], value);
    } else {
      assert.ok(!verifyOnly);
      await tx.awardRecipient.create({ data });
    }
    const summary = (
      await new PlayersService(tx as unknown as PrismaService).findHonorSummary({
        keyword: '9000000009'
      })
    ).items.find((p) => p.id === playerId);
    assert.ok(summary);
    assert.equal(summary.awardCount, 1);
    if (!verifyOnly)
      await tx.player.update({
        where: { id: playerId },
        data: {
          honorScore: summary.totalScore,
          awardCount: summary.awardCount,
          topAwardCount: before.topAwardCount
        }
      });
    const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
    assert.deepEqual(
      { ...after, updatedAt: before.updatedAt },
      {
        ...before,
        honorScore: summary.totalScore,
        awardCount: summary.awardCount,
        topAwardCount: before.topAwardCount
      }
    );
    console.log(
      JSON.stringify(
        {
          mode: verifyOnly ? '回读' : '录入',
          award: award.name,
          season: edition.season,
          club: inter.name,
          goals: 22,
          awardCount: summary.awardCount,
          awardScore: summary.awardScore,
          totalScore: summary.totalScore,
          pa: after.pa
        },
        null,
        2
      )
    );
  });
}
void runSeed(prisma, main);
