import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf2gjsj00j5knqc8yzpbsv4';
const verifyOnly = process.argv.includes('--verify-only');
const seeds = [
  {
    name: '随三家不同俱乐部夺得意甲冠军',
    season: '1985–1993',
    externalUrl: 'https://it.wikipedia.org/wiki/Aldo_Serena',
    remark:
      '随尤文图斯（1985–86）、国际米兰（1988–89）和AC米兰（1991–92、1992–93）共获四次意甲冠军，是少数随三家不同俱乐部夺冠的球员之一。用户确认，仅文字展示，不重复计算奖杯分值。'
  },
  {
    name: '代表四家俱乐部参加米兰及都灵德比',
    season: '职业生涯',
    externalUrl: 'https://it.wikipedia.org/wiki/Aldo_Serena',
    remark:
      '曾分别代表国际米兰、AC米兰、都灵和尤文图斯参加两座城市的德比。不声称史上唯一；用户确认，仅文字展示，0分。'
  },
  {
    name: '意大利共和国功绩勋章骑士级',
    season: '1991',
    externalUrl: 'https://www.quirinale.it/onorificenze/insigniti/211971',
    remark:
      '意大利总统府官方记录：SERENA SIG. ALDO，Cavaliere Ordine al Merito della Repubblica Italiana，1991-09-30授予。国家授勋，不属于竞技奖项；用户确认，仅文字展示，0分。'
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
      assert.equal(before.uid, '9000000009');
      assert.equal(before.pa, 164);
      assert.equal(before.honorScore, 74);
      assert.equal(before.teamHonors.length, 16);
      assert.equal(before.awardRecipients.length, 1);
      assert.equal(before.achievement, null);
      const service = new PlayersService(tx as unknown as PrismaService);
      const baseline = await service.findHonorSummary({ keyword: '9000000009' });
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
      assert.deepEqual(await service.findHonorSummary({ keyword: '9000000009' }), baseline);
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
