import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hc000ayknm12mm49rk7';
const verifyOnly = process.argv.includes('--verify-only');
const seeds = [
  {
    name: 'IFFHS二十世纪南美门将评选第9名',
    season: '二十世纪评选',
    externalUrl: 'https://www.rsssf.org/miscellaneous/iffhs-century.html#samkoy',
    remark:
      '完整榜单列第9名、15票。不是世界第9或年度最佳门将；不把俱乐部回顾中的2006年当作原评选年。用户确认仅展示0分，替代原始achievement重复文字。'
  },
  {
    name: '参加六届南美锦标赛，累计出场34次',
    season: '1941–1953',
    externalUrl:
      'https://cruzados.cl/news/detail/recordamos-a-sergio-livingstone-en-el-dia-de-su-cumpleanos/',
    remark:
      '六届为1941、1942、1945、1947、1949、1953。俱乐部官方回顾支持34场；该旧纪录已被打破，不写现今纪录保持者。用户确认仅展示0分。'
  },
  {
    name: '担任智利队长参加世界杯',
    season: '1950',
    externalUrl: 'https://www.rsssf.org/tables/50full.html',
    remark:
      '三场世界杯比赛名单均列Livingstone (c)，本人为队长。不是世界杯冠军或个人年度奖，用户确认仅展示0分。'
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
      assert.equal(before.uid, '41006304');
      assert.equal(before.pa, 165);
      assert.equal(before.honorScore, 14.8);
      assert.equal(before.teamHonors.length, 8);
      assert.equal(before.awardRecipients.length, 1);
      const oldText = 'IFFHS (国际足球历史和统计联合会) 评为 20 世纪第 9 伟大的南美门将';
      assert.ok(before.achievement === null || before.achievement === oldText, '不覆盖其他旧文字');
      const service = new PlayersService(tx as unknown as PrismaService);
      const baseline = await service.findHonorSummary({ keyword: '41006304' });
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
      assert.deepEqual(await service.findHonorSummary({ keyword: '41006304' }), baseline);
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
