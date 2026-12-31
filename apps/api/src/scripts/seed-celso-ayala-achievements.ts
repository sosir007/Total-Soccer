import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hcd00bcknm1nxf12w36';
const verifyOnly = process.argv.includes('--verify-only');
const seeds = [
  {
    name: '南美足球先生评选第四名',
    season: '1997',
    externalUrl: 'https://www.rsssf.org/miscellaneous/sampoy97.html',
    remark:
      '乌拉圭El País评选第4名，36票；票数不是项目积分，不作为冠军或前三奖项计分。用户确认0分展示。'
  },
  {
    name: '两届世界杯参赛并进入十六强',
    season: '1998、2002',
    externalUrl: 'https://www.national-football-teams.com/player/10042/Celso_Ayala.html',
    remark:
      '两届均担任巴拉圭主力中卫，球队均进入十六强；不表述为世界杯最佳阵容，不重复计团队奖杯分。用户确认0分展示。'
  },
  {
    name: '巴拉圭成年国家队85场6球',
    season: '1993–2003',
    externalUrl: 'https://www.national-football-teams.com/player/10042/Celso_Ayala.html',
    remark:
      '采用已确认成年A级国家队口径85场6球；不混入U23及奥运队场次，不称百场国脚。用户确认0分展示。'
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
      assert.equal(before.uid, '4200612');
      assert.equal(before.pa, 159);
      assert.equal(before.honorScore, 59.8);
      assert.equal(before.teamHonors.length, 16);
      assert.equal(before.awardRecipients.length, 2);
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
      assert.equal(after.honors.length, 3);
      for (const old of before.honors)
        assert.deepEqual(
          after.honors.find((h) => h.id === old.id),
          old
        );
      assert.deepEqual({ ...after, honors: before.honors, updatedAt: before.updatedAt }, before);
      const summary = (
        await new PlayersService(tx as unknown as PrismaService).findHonorSummary({
          keyword: '4200612'
        })
      ).items.find((p) => p.id === playerId)!;
      assert.ok(summary);
      assert.equal(summary.achievementScore, 0);
      assert.equal(summary.totalScore, 59.8);
      assert.equal(summary.personalAwardScore, 8);
      assert.equal(summary.teamHonorScore, 51.8);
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
  assert.equal(detail.honors.length, 3);
  assert.equal(detail.personalHonors.length, 2);
  assert.equal(detail.honorScore, 59.8);
  assert.equal(detail.pa, 159);
}
void runSeed(prisma, main);
