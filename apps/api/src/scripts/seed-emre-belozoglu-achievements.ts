import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbv00asknm1wvzlduir';
const verifyOnly = process.argv.includes('--verify-only');
const wiki = 'https://en.wikipedia.org/wiki/Emre_Bel%C3%B6zo%C4%9Flu#Honours';
const seeds = [
  {
    name: 'FIFA 100入选',
    season: '2004',
    externalUrl: 'https://en.wikipedia.org/wiki/FIFA_100',
    remark: '贝利为FIFA百年庆典选出的在世球员名单，不设排名，不是年度世界最佳。用户确认仅展示0分。'
  },
  {
    name: '国米球迷票选年度最佳球员（Pirata d’Oro）',
    season: '2002-03',
    externalUrl: wiki,
    remark:
      '个人荣誉资料列2002-03获奖，原始公告尚未独立读取；俱乐部内部评选，不是意甲最佳或国米队史最佳。用户确认仅展示0分。'
  },
  {
    name: '博阿齐奇大学体育奖：年度最成功足球运动员',
    season: '2011',
    externalUrl:
      'https://www.eurosport.com.tr/futbol/spor-toto-super-lig/2011-2012/_sto3077056/story.shtml',
    remark:
      'Eurosport于2011-12-22报道，明确为大学学生投票，本人致谢。不是土超官方年度最佳，也不能据此证明2009-10未注明评选方的说法。用户确认仅展示0分。'
  }
].map((row, index) => ({ ...row, score: 0, isScoring: false, sortOrder: (index + 1) * 10 }));
// 国家勋章待核本人名单及准确名称；百场与跨四十年进球为可选叙事，本轮不扩录。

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
      assert.equal(before.uid, '2018770');
      assert.equal(before.pa, 166);
      assert.equal(before.honorScore, 65.05);
      assert.equal(before.teamHonors.length, 23);
      assert.equal(before.awardRecipients.length, 0);
      const service = new PlayersService(tx as unknown as PrismaService);
      const baseline = await service.findHonorSummary({ keyword: '2018770' });
      const listBefore = await service.findHonorListSummary({ keyword: '2018770' });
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
        '仅补3条成就，其他资料及积分不变'
      );
      assert.deepEqual(await service.findHonorSummary({ keyword: '2018770' }), baseline);
      assert.deepEqual(await service.findHonorListSummary({ keyword: '2018770' }), listBefore);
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
