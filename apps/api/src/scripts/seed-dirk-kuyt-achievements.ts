import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hc700b6knm1650jjkpj';
const verifyOnly = process.argv.includes('--verify-only');
const source = 'https://en.wikipedia.org/wiki/Dirk_Kuyt';
const seeds = [
  {
    name: '荷兰成年国家队百场国脚',
    season: '2004–2014',
    remark:
      '成年国家队104场24球；2014年6月29日世界杯对墨西哥完成第100次出场。用户确认0分展示，不重复计分。'
  },
  {
    name: '三届世界杯、两届欧洲杯参赛',
    season: '2006–2014',
    remark:
      '参加2006、2010、2014世界杯及2008、2012欧洲杯。合并展示大赛经历，2010世界杯亚军与2014季军已在团队荣誉计分，本项0分。'
  },
  {
    name: '费耶诺德夺冠队长，末轮帽子戏法',
    season: '2016-17',
    remark:
      '2017年5月14日荷甲末轮对赫拉克勒斯包办三球，帮助费耶诺德3–1获胜，以队长身份带队夺得自1999年以来首个荷甲冠军。用户确认0分事迹展示，不重复冠军分。'
  },
  {
    name: '欧洲冠军联赛决赛进球',
    season: '2006-07',
    remark:
      '2007年5月23日代表利物浦在欧冠决赛攻入一球，球队最终1–2负于AC米兰。用户确认0分展示，不重复亚军分。'
  }
].map((row, index) => ({
  ...row,
  externalUrl: source,
  score: 0,
  isScoring: false,
  sortOrder: (index + 1) * 10
}));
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
      assert.equal(before.uid, '3700138');
      assert.equal(before.pa, 162);
      assert.equal(before.honorScore, 70.21);
      assert.equal(before.teamHonors.length, 21);
      assert.equal(before.awardRecipients.length, 3);
      for (const data of seeds) {
        const matches = before.honors.filter(
          (h) => h.name === data.name && h.season === data.season
        );
        assert.ok(matches.length <= 1);
        if (matches[0]) {
          for (const [key, value] of Object.entries(data))
            assert.deepEqual(matches[0][key as keyof typeof data], value);
        } else {
          assert.ok(!verifyOnly);
          await tx.playerHonor.create({ data: { playerId, ...data } });
        }
      }
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.equal(after.honors.length, 4);
      assert.deepEqual({ ...after, honors: before.honors, updatedAt: before.updatedAt }, before);
      const summary = (
        await new PlayersService(tx as unknown as PrismaService).findHonorSummary({
          keyword: '3700138'
        })
      ).items.find((p) => p.id === playerId)!;
      assert.ok(summary);
      assert.equal(summary.achievementScore, 0);
      assert.equal(summary.totalScore, 70.21);
      assert.equal(summary.personalAwardScore, 5.2);
      assert.equal(summary.teamHonorScore, 65.01);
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
  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.honors.length, 4);
  assert.equal(detail.personalHonors.length, 3);
  assert.equal(detail.honorScore, 70.21);
  assert.equal(detail.pa, 162);
}
void runSeed(prisma, main);
