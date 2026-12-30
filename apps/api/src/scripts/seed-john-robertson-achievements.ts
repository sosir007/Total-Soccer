import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hc400b2knm13mjdti6p';
const verifyOnly = process.argv.includes('--verify-only');
const seeds = [
  {
    name: '苏格兰足球名人堂',
    season: '2006',
    externalUrl: 'https://en.wikipedia.org/wiki/Scottish_Football_Hall_of_Fame',
    remark:
      '用户确认录入，0分展示。年表2006条目为1953年出生的森林左边锋；2019入选者为1964年出生的同名哈茨前锋，不能混同。未声称本次直接取得原始授奖公告。'
  },
  {
    name: '英格兰足球名人堂',
    season: '2016',
    externalUrl: 'https://nationalfootballmuseum.com/halloffame/john-robertson/',
    remark:
      '英国国家足球博物馆官方个人页明确Inducted 2016。个人入选，与森林1978–1980团队入选分别处理；不能改称诺丁汉森林俱乐部个人名人堂。用户确认，仅展示0分。'
  },
  {
    name: '诺丁汉森林连续243场出场',
    season: '1976–1980',
    externalUrl: 'https://nationalfootballmuseum.com/halloffame/john-robertson/',
    remark:
      '官方博物馆个人页记载1976年12月至1980年12月连续243场代表森林出场；不是243场连续联赛，不宣称世界纪录。用户确认，仅展示0分。'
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
      assert.equal(before.uid, '41060410');
      assert.equal(before.pa, 164);
      assert.equal(before.honorScore, 59.7);
      assert.equal(before.teamHonors.length, 15);
      assert.equal(before.awardRecipients.length, 2);
      const oldText = '诺丁汉森林名人堂成员、苏格兰足球博物馆名人堂成员（2006 入选）';
      assert.ok(before.achievement === null || before.achievement === oldText, '不覆盖其他旧文字');
      const service = new PlayersService(tx as unknown as PrismaService);
      const baseline = await service.findHonorSummary({ keyword: '41060410' });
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
      assert.equal(after.honors.length, 3);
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
      assert.deepEqual(await service.findHonorSummary({ keyword: '41060410' }), baseline);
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
