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
  },
  {
    name: '入选IFFHS乌拉圭历史最佳阵容替补名单',
    season: null,
    externalUrl:
      'https://web.archive.org/web/20260801040941/https://iffhs.com/en/news/iffhs-mens-all-time-uruguay-dream-team-212-2118',
    remark:
      'IFFHS官方原文存档的SUBSTITUTES明确列LW Álvaro Recoba，为替补阵容左边锋，不是历史最佳首发一阵。页面标2022-08-15，维基旧引2021-08-05，最初评选年份未核定，按用户确认年份留空；2026-08-01为存档日期，不是评选日期。0分、不参与计分。'
  },
  {
    name: 'Apertura阶段至少两次角球直接破门',
    season: '2012-13',
    externalUrl: 'https://www.180.com.uy/articulo/29476_Con-Recoba-todo-es-mas-facil',
    remark:
      '2012–13赛季Apertura阶段，2012-09-22对Fénix（国民2–1）及2012-10-20对Liverpool（国民3–1）均角球直接破门。Fénix赛后采访明确Medina未触球：https://www.montevideo.com.uy/Deportes/Recoba-tras-el-triunfo-de-Nacional-uc179819；Liverpool报道：https://www.marca.com/2012/10/21/futbol/futbol_internacional/resto_de_america/1350776187.html；比赛日期按RSSSF逐轮表：https://www.rsssf.org/tablesu/uru2013.html。仅确认至少两次，不称首位、唯一或最多；用户确认0分、不参与计分。'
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
      assert.equal(before.honorScore, 68.2);
      assert.equal(before.teamHonors.length, 21);
      assert.equal(before.awardRecipients.length, 7);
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
      assert.equal(after.honors.length, 4);
      for (const row of before.honors)
        assert.deepEqual(
          after.honors.find((item) => item.id === row.id),
          row
        );
      assert.deepEqual(
        { ...after, honors: before.honors },
        before,
        '共4条成就，仅补确认的2条，其他资料及积分不变'
      );
      assert.deepEqual(await service.findHonorSummary({ keyword: '707710' }), baseline);
      assert.deepEqual(await service.findHonorListSummary({ keyword: '707710' }), listBefore);
    },
    { timeout: 30000 }
  );
  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.honors.length, 4);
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
