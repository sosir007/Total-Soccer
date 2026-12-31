import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const verifyOnly = process.argv.includes('--verify-only');
const playerId = 'cmqf03hc200b0knm1hvgkyulv';
const source = 'https://www.rsssf.org/tables/98a-det.html';
const evidence =
  '用户确认1998非洲国家杯最佳阵容；RSSSF的CAF TEAM OF THE TOURNAMENT明确列后卫Noureddine NAYBET。归属摩洛哥成年队及1998非洲杯，不关联拉科。基础5分乘现行赛事系数0.2925，得1.46分。';
const include = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  await prisma.$transaction(
    async (tx) => {
      const before = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.equal(before.uid, '18057398');
      assert.equal(before.englishName, 'Noureddine Naybet');
      assert.equal(before.pa, 165);
      assert.equal(before.teamHonors.length, 24);
      const rules = await tx.awardRule.findMany({ orderBy: { id: 'asc' } });
      const country = await tx.country.findFirstOrThrow({ where: { uid: '34', name: '摩洛哥' } });
      assert.equal(
        before.careers.filter((c) => c.countryId === country.id && c.nationalTeamLevel === 'SENIOR')
          .length,
        1
      );
      const award = await tx.award.findUniqueOrThrow({
        where: { code: 'AFRICA_CUP_TEAM_OF_THE_TOURNAMENT' }
      });
      assert.equal(award.scopeType, 'CONFEDERATION');
      assert.equal(award.category, '洲际杯二级阵容奖');
      const competitions = await tx.competitionEdition.findMany({
        where: { competition: { code: 'AFRICA_CUP' }, year: 1998 }
      });
      assert.equal(competitions.length, 1);
      const competitionEdition = competitions[0];
      assert.equal(award.competitionId, competitionEdition.competitionId);
      const editions = await tx.awardEdition.findMany({ where: { awardId: award.id, year: 1998 } });
      assert.ok(editions.length <= 1);
      let edition = editions[0];
      if (!edition) {
        assert.ok(!verifyOnly);
        edition = await tx.awardEdition.create({
          data: {
            awardId: award.id,
            name: '1998',
            year: 1998,
            competitionEditionId: competitionEdition.id,
            externalUrl: source,
            remark: evidence
          }
        });
      }
      assert.equal(edition.competitionEditionId, competitionEdition.id);
      const data = {
        editionId: edition.id,
        targetType: 'PLAYER' as const,
        playerId,
        countryId: null,
        clubId: null,
        rank: null,
        placement: '入选',
        externalUrl: source,
        remark: evidence
      };
      let recipient = await tx.awardRecipient.findUnique({
        where: {
          editionId_targetType_playerId: { editionId: edition.id, targetType: 'PLAYER', playerId }
        }
      });
      if (!recipient) {
        assert.ok(!verifyOnly);
        recipient = await tx.awardRecipient.create({ data });
      }
      for (const [key, value] of Object.entries(data))
        assert.deepEqual(recipient[key as keyof typeof recipient], value);
      assert.ok(
        before.awardRecipients.every((r) => r.id === recipient.id),
        '存在清单外奖项'
      );
      const summary = (
        await new PlayersService(tx as unknown as PrismaService).findHonorSummary({
          keyword: '18057398'
        })
      ).items.find((p) => p.id === playerId);
      assert.ok(summary);
      assert.equal(summary.awardCount, 1);
      assert.equal(summary.personalAwardScore, 1.46);
      assert.equal(summary.teamHonorScore, 61.4);
      assert.equal(summary.totalScore, 62.86);
      const cache = { awardCount: 1, topAwardCount: 0, honorScore: summary.totalScore };
      if (!verifyOnly) await tx.player.update({ where: { id: playerId }, data: cache });
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.equal(after.awardRecipients.length, 1);
      assert.deepEqual(
        { ...after, awardRecipients: before.awardRecipients, updatedAt: before.updatedAt },
        { ...before, ...cache }
      );
      assert.deepEqual(await tx.awardRule.findMany({ orderBy: { id: 'asc' } }), rules);
      console.log(
        JSON.stringify(
          {
            mode: verifyOnly ? '回读' : '录入',
            awards: 1,
            personalAwardScore: summary.personalAwardScore,
            totalScore: after.honorScore,
            country: country.name,
            clubId: recipient.clubId,
            pa: after.pa
          },
          null,
          2
        )
      );
    },
    { timeout: 30000 }
  );
  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.personalHonors.length, 1);
  assert.equal(detail.pa, 165);
  assert.equal(detail.honorScore, 62.86);
}
void runSeed(prisma, main);
