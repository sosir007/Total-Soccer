import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbw00auknm1ki0zu4wv';
const verifyOnly = process.argv.includes('--verify-only');
const seeds = [
  {
    name: '国际米兰首秀替补梅开二度，逆转布雷西亚',
    season: '1997-98',
    externalUrl: 'https://en.wikipedia.org/wiki/%C3%81lvaro_Recoba',
    remark:
      '1997年8月31日国米正式比赛首秀，替补登场后远射、任意球各进一球，帮助球队2–1逆转布雷西亚。用户确认作为比赛里程碑展示，0分。'
  },
  {
    name: '乌拉圭联赛争冠决赛打入唯一进球',
    season: '2011-12',
    externalUrl: 'https://en.wikipedia.org/wiki/%C3%81lvaro_Recoba',
    remark:
      '2012年6月16日对防卫者的争冠决赛打入唯一进球，帮助国民1–0获胜并夺得2011–12赛季乌拉圭联赛冠军。仅展示关键比赛成就，0分，不与已录联赛冠军重复计分。'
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
      assert.equal(before.uid, '707710');
      assert.equal(before.pa, 166);
      assert.equal(before.honorScore, 67.2);
      assert.equal(before.teamHonors.length, 21);
      assert.equal(before.awardRecipients.length, 6);
      const service = new PlayersService(tx as unknown as PrismaService);
      const baseline = await service.findHonorSummary({ keyword: '707710' });
      const listBefore = await service.findHonorListSummary({ keyword: '707710' });
      for (const data of seeds) {
        const matches = before.honors.filter(
          (row) => row.name === data.name && row.season === data.season
        );
        assert.ok(matches.length <= 1);
        if (matches[0])
          for (const [key, value] of Object.entries(data))
            assert.equal(matches[0][key as keyof typeof data], value);
        else {
          assert.ok(!verifyOnly, `${data.name}缺失`);
          await tx.playerHonor.create({ data: { playerId, ...data } });
        }
      }
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.equal(after.honors.length, 2);
      for (const row of before.honors)
        assert.deepEqual(
          after.honors.find((item) => item.id === row.id),
          row
        );
      assert.deepEqual(
        { ...after, honors: before.honors },
        before,
        '仅补2条成就，其他资料及积分不变'
      );
      assert.deepEqual(await service.findHonorSummary({ keyword: '707710' }), baseline);
      assert.deepEqual(await service.findHonorListSummary({ keyword: '707710' }), listBefore);
    },
    { timeout: 30000 }
  );
  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.honors.length, 2);
  for (const seed of seeds) {
    const row = detail.honors.find(
      (item) => item.name === seed.name && item.season === seed.season
    );
    assert.ok(row && row.score === 0 && row.isScoring === false);
  }
  console.log(
    JSON.stringify(
      {
        mode: verifyOnly ? '回读' : '录入',
        achievements: detail.honors.map((row) => ({
          name: row.name,
          season: row.season,
          score: row.score,
          isScoring: row.isScoring
        })),
        totalScore: detail.honorScore,
        pa: detail.pa
      },
      null,
      2
    )
  );
}
void runSeed(prisma, main);
