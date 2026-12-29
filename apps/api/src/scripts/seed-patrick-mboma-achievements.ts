import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hc500b4knm181ap5wye';
const verifyOnly = process.argv.includes('--verify-only');
const seeds = [
  {
    name: '悉尼奥运会打入4球，帮助喀麦隆夺金',
    season: '2000',
    externalUrl: 'https://www.rsssf.org/tableso/ol2000f.html',
    remark:
      '对科威特、美国、巴西和智利各进1球，共4球；决赛首发，喀麦隆2–2西班牙、点球5–3夺金。不是奥运最佳射手奖，点球大战进球不计入4球；用户确认仅展示0分，不与奥运冠军重复计分。'
  },
  {
    name: '巴黎正式比赛首秀梅开二度，客场2–1击败瓦茨',
    season: '1994-95',
    externalUrl: 'https://histoiredupsg.fr/patrick-mboma/',
    remark:
      '1994年8月24日欧冠资格赛对瓦茨，巴黎正式比赛首秀打入两球，帮助球队客场2–1获胜。用户确认代表性比赛里程碑仅展示0分，不另造个人奖项。'
  }
].map((row, index) => ({ ...row, score: 0, isScoring: false, sortOrder: (index + 2) * 10 }));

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
      assert.equal(before.uid, '11103');
      assert.equal(before.pa, 164);
      assert.equal(before.honorScore, 46.66);
      assert.equal(before.teamHonors.length, 12);
      assert.equal(before.awardRecipients.length, 7);
      const service = new PlayersService(tx as unknown as PrismaService);
      const baseline = await service.findHonorSummary({ keyword: '11103' });
      const listBefore = await service.findHonorListSummary({ keyword: '11103' });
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
      assert.equal(after.honors.length, 3);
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
      assert.deepEqual(await service.findHonorSummary({ keyword: '11103' }), baseline);
      assert.deepEqual(await service.findHonorListSummary({ keyword: '11103' }), listBefore);
    },
    { timeout: 30000 }
  );
  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.honors.length, 3);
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
