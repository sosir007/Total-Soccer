import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hc000ayknm12mm49rk7';
const verifyOnly = process.argv.includes('--verify-only');
const source =
  'https://cruzados.cl/news/detail/recordamos-a-sergio-livingstone-en-el-dia-de-su-cumpleanos/';
const remark =
  '俱乐部官方历史回顾明确称利文斯通为1941年南美锦标赛最佳球员；按用户确认录入早期历史评选，不冒称已读取1941年原始颁奖公告。';
const include = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: true
};

async function main() {
  await prisma.$transaction(
    async (tx) => {
      const before = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.equal(before.uid, '41006304');
      assert.equal(before.pa, 165);
      assert.equal(before.teamHonors.length, 8);
      const award = await tx.award.findUniqueOrThrow({
        where: { code: 'COPA_AMERICA_BEST_PLAYER' }
      });
      const rules = await tx.awardRule.findMany({ orderBy: { id: 'asc' } });
      assert.ok(award.competitionId);
      const competitionEdition = await tx.competitionEdition.findFirstOrThrow({
        where: { competitionId: award.competitionId, year: 1941 }
      });
      let edition = await tx.awardEdition.findUnique({
        where: { awardId_name: { awardId: award.id, name: '1941' } }
      });
      if (!edition) {
        assert.ok(!verifyOnly);
        edition = await tx.awardEdition.create({
          data: {
            awardId: award.id,
            name: '1941',
            year: 1941,
            competitionEditionId: competitionEdition.id,
            externalUrl: source,
            remark
          }
        });
      }
      assert.equal(edition.competitionEditionId, competitionEdition.id);
      const data = {
        editionId: edition.id,
        playerId,
        targetType: 'PLAYER' as const,
        rank: 1,
        placement: '第一名',
        externalUrl: source,
        remark
      };
      const existing = await tx.awardRecipient.findUnique({
        where: {
          editionId_targetType_playerId: { editionId: edition.id, targetType: 'PLAYER', playerId }
        }
      });
      if (!existing) {
        assert.ok(!verifyOnly);
        await tx.awardRecipient.create({ data });
      } else
        for (const [key, value] of Object.entries(data))
          assert.deepEqual(existing[key as keyof typeof existing], value);
      const summary = (
        await new PlayersService(tx as unknown as PrismaService).findHonorSummary({
          keyword: '41006304'
        })
      ).items.find((r) => r.id === playerId);
      assert.ok(summary);
      assert.equal(summary.awardCount, 1);
      assert.equal(summary.teamHonorScore, 13.65);
      assert.ok(summary.personalAwardScore > 0);
      const cache = { awardCount: 1, topAwardCount: 0, honorScore: summary.totalScore };
      if (!verifyOnly) await tx.player.update({ where: { id: playerId }, data: cache });
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.equal(after.awardRecipients.length, 1);
      assert.deepEqual(
        { ...after, awardRecipients: before.awardRecipients, updatedAt: before.updatedAt },
        { ...before, ...cache }
      );
      assert.deepEqual(await tx.award.findUniqueOrThrow({ where: { id: award.id } }), award);
      assert.deepEqual(await tx.awardRule.findMany({ orderBy: { id: 'asc' } }), rules);
      console.log(
        JSON.stringify(
          {
            mode: verifyOnly ? '回读' : '录入',
            award: award.name,
            year: 1941,
            score: summary.personalAwardScore,
            totalScore: summary.totalScore,
            pa: after.pa
          },
          null,
          2
        )
      );
    },
    { timeout: 30000 }
  );
}
void runSeed(prisma, main);
