import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const verifyOnly = process.argv.includes('--verify-only');
const source = 'https://es.wikipedia.org/wiki/Equipo_Ideal_de_Am%C3%A9rica';
async function main() {
  await prisma.$transaction(
    async (tx) => {
      const before = await tx.player.findFirstOrThrow({
        where: { uid: '4200612' },
        include: {
          careers: true,
          teamHonors: true,
          honors: true,
          paEvaluation: true,
          awardRecipients: true
        }
      });
      assert.equal(before.englishName, 'Celso Ayala');
      assert.equal(before.teamHonors.length, 16);
      const award = await tx.award.findUniqueOrThrow({
        where: { code: 'SOUTH_AMERICAN_TEAM_OF_THE_YEAR' }
      });
      assert.equal(award.category, '洲际二级阵容奖');
      assert.equal(award.scopeType, 'CONFEDERATION');
      const rule = await tx.awardRule.findUniqueOrThrow({
        where: { code: 'CONFEDERATION_ANNUAL_LEVEL_2_XI_SELECTED' }
      });
      assert.ok(rule.enabled);
      assert.equal(rule.baseScore * rule.coefficient, 4);
      const club = await tx.club.findFirstOrThrow({ where: { uid: '94', name: '河床竞技' } });
      assert.ok(
        before.careers.some((career) => career.clubId === club.id && career.startYear === 1995)
      );
      for (const year of [1996, 1997]) {
        let editions = await tx.awardEdition.findMany({ where: { awardId: award.id, year } });
        assert.ok(editions.length <= 1);
        if (!editions.length) {
          assert.ok(!verifyOnly);
          editions = [
            await tx.awardEdition.create({
              data: {
                awardId: award.id,
                year,
                name: `${year}年`,
                externalUrl: source,
                remark: '仅补阿亚拉本人记录，不代表当届名单完整。'
              }
            })
          ];
        }
        const data = {
          editionId: editions[0].id,
          targetType: 'PLAYER' as const,
          playerId: before.id,
          rank: null,
          placement: '入选',
          externalUrl: source,
          remark:
            '用户确认；乌拉圭El País南美年度最佳阵容，后卫，效力河床竞技；洲际二级阵容奖4分，不作为媒体附加奖重复计分，不是南美足球先生排名。'
        };
        const existing = await tx.awardRecipient.findMany({
          where: { editionId: data.editionId, playerId: before.id }
        });
        assert.ok(existing.length <= 1);
        if (!existing.length) {
          assert.ok(!verifyOnly);
          await tx.awardRecipient.create({ data });
        } else
          for (const [key, value] of Object.entries(data))
            assert.deepEqual(existing[0][key as keyof (typeof existing)[0]], value);
      }
      const summary = (
        await new PlayersService(tx as unknown as PrismaService).findHonorSummary({
          keyword: '4200612'
        })
      ).items.find((row) => row.id === before.id)!;
      assert.ok(summary);
      assert.equal(summary.personalAwardScore, 8);
      assert.equal(summary.teamHonorScore, 51.8);
      assert.equal(summary.totalScore, 59.8);
      assert.equal(summary.awardCount, 2);
      if (!verifyOnly)
        await tx.player.update({
          where: { id: before.id },
          data: { honorScore: summary.totalScore, awardCount: 2, topAwardCount: 0 }
        });
      const after = await tx.player.findUniqueOrThrow({
        where: { id: before.id },
        include: {
          careers: true,
          teamHonors: true,
          honors: true,
          paEvaluation: true,
          awardRecipients: true
        }
      });
      assert.equal(after.awardRecipients.length, 2);
      assert.deepEqual(
        { ...after, awardRecipients: before.awardRecipients, updatedAt: before.updatedAt },
        { ...before, honorScore: 59.8, awardCount: 2, topAwardCount: 0 }
      );
      console.log(
        JSON.stringify({
          mode: verifyOnly ? 'verify' : 'write',
          awards: [1996, 1997],
          personalAwardScore: summary.personalAwardScore,
          totalScore: after.honorScore,
          pa: after.pa
        })
      );
    },
    { timeout: 30000 }
  );
}
void runSeed(prisma, main);
