import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbz00awknm1rutgqo3a';
const verifyOnly = process.argv.includes('--verify-only');
const seeds = [
  {
    name: '法国荣誉军团骑士勋章',
    season: '2005',
    externalUrl: 'https://en.wikipedia.org/wiki/Ivan_%C4%86urkovi%C4%87',
    remark:
      '依据用户提供的荣誉清单及原始资料，用户确认接受来源限制后录入。未取得法国授勋原始公告，不声称年份和骑士级别已经官方公告独立验证；仅展示0分。1985年法国体育表彰不是本条，不混同，不录其他未核成就。'
  }
].map((row, index) => ({ ...row, score: 0, isScoring: false, sortOrder: (index + 1) * 10 }));
const include = {
  careers: true,
  teamHonors: true,
  awardRecipients: true,
  honors: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: true
};
async function main() {
  await prisma.$transaction(
    async (tx) => {
      const before = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.equal(before.uid, '41008952');
      assert.equal(before.pa, 165);
      assert.equal(before.honorScore, 55.45);
      assert.equal(before.teamHonors.length, 15);
      assert.equal(before.awardRecipients.length, 0);
      const oldText = '法国荣誉军团勋章 (2005)';
      assert.ok(before.achievement === null || before.achievement === oldText, '不覆盖其他旧文字');
      const service = new PlayersService(tx as unknown as PrismaService);
      const baseline = await service.findHonorSummary({ keyword: '41008952' });
      for (const data of seeds) {
        const matches = before.honors.filter(
          (h) => h.name === data.name && h.season === data.season
        );
        assert.ok(matches.length <= 1);
        if (matches[0])
          for (const [key, value] of Object.entries(data))
            assert.deepEqual(matches[0][key as keyof typeof data], value);
        else {
          assert.ok(!verifyOnly);
          await tx.playerHonor.create({ data: { playerId, ...data } });
        }
      }
      if (!verifyOnly)
        await tx.player.update({ where: { id: playerId }, data: { achievement: null } });
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.equal(after.honors.length, 1);
      assert.equal(after.achievement, null);
      for (const row of before.honors)
        assert.deepEqual(
          after.honors.find((h) => h.id === row.id),
          row
        );
      assert.deepEqual(
        { ...after, honors: before.honors, updatedAt: before.updatedAt },
        { ...before, achievement: null }
      );
      assert.deepEqual(await service.findHonorSummary({ keyword: '41008952' }), baseline);
      console.log(
        JSON.stringify(
          {
            mode: verifyOnly ? '回读' : '录入',
            achievements: after.honors.map((h) => ({
              name: h.name,
              season: h.season,
              score: h.score,
              isScoring: h.isScoring
            })),
            totalScore: after.honorScore,
            pa: after.pa,
            legacyTextCleared: true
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
