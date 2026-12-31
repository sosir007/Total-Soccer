import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hc200b0knm1hvgkyulv';
const verifyOnly = process.argv.includes('--verify-only');
const seeds = [
  {
    name: 'IFFHS非洲20世纪最佳阵容',
    season: '2021',
    externalUrl: 'https://portal.iffhs.com/posts/1073',
    remark:
      '2021年4月29日公布，评选范围1901–2000，基于IFFHS在2000年的世纪评选；原站名单明确列入奈贝特。年份为名单公布年，不是年度阵容奖。用户确认0分展示。'
  },
  {
    name: 'IFFHS非洲历史最佳阵容第一阵容',
    season: '2021',
    externalUrl: 'https://portal.iffhs.com/posts/1140',
    remark:
      '2021年6月8日公布，范围1901–2020，新投票结果，奈贝特入选第一阵容；与20世纪阵容为独立评选。用户确认0分展示。'
  },
  {
    name: 'IFFHS摩洛哥历史最佳阵容',
    season: '2022',
    externalUrl:
      'https://www.moroccoworldnews.com/2022/03/49351/hakimi-benatia-feature-in-iffhss-all-time-morocco-mens-dream-team/',
    remark:
      '2022年3月1日同期报道完整列出十一人，包含奈贝特。IFFHS原链接本轮不可用，依据同期完整报道，不声称已直读原名单。用户确认0分展示。'
  },
  {
    name: '摩洛哥成年国家队百场国脚',
    season: '1990–2006',
    externalUrl: 'https://www.rsssf.org/miscellaneous/naybet-intl.html',
    remark:
      '沿用已确认的RSSSF统计口径：成年国家队115场4球；2004年2月4日非洲杯对南非1–1完成第100场。不使用当前纪录保持者或首位百场等未核断言。用户确认0分展示。'
  },
  {
    name: '两届世界杯、六届非洲杯参赛',
    season: '1992–2006',
    externalUrl: 'https://www.rsssf.org/miscellaneous/naybet-intl.html',
    remark:
      '世界杯1994、1998两届，实际5场；非洲杯1992、1998、2000、2002、2004、2006六届，实际20场。合并为一条生涯成就，不重复计算已录入的2004非洲杯亚军及1998最佳阵容。用户确认0分展示。'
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
      assert.equal(before.uid, '18057398');
      assert.equal(before.pa, 165);
      assert.equal(before.honorScore, 62.86);
      assert.equal(before.teamHonors.length, 24);
      assert.equal(before.awardRecipients.length, 1);
      assert.equal(before.achievement, null);
      const service = new PlayersService(tx as unknown as PrismaService);
      const baseline = await service.findHonorSummary({ keyword: '18057398' });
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
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.equal(after.honors.length, 5);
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
      assert.deepEqual(await service.findHonorSummary({ keyword: '18057398' }), baseline);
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
            zeroScoreDisplayOnly: true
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
