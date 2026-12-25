import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbr00aoknm10vle8q6z';
const verifyOnly = process.argv.includes('--verify-only');
const seeds = [
  {
    name: 'IFFHS罗马尼亚历史最佳阵容第一阵容',
    season: '2022',
    externalUrl: 'https://en.wikipedia.org/wiki/Cristian_Chivu',
    remark:
      '用户确认按0分展示。人物页记2022年入选IFFHS罗马尼亚历史第一阵容，并引用2022-04-20报道。原名单与位置尚未独立复核，不表述为年度阵容或UEFA官方阵容。引用归档：https://web.archive.org/web/20260801023011/https://iffhs.com/en/news/iffhs-mens-all-time-romania-dream-team-164-1837'
  },
  {
    name: '罗马尼亚体育功绩勋章三级',
    season: '2008',
    externalUrl: 'https://en.wikipedia.org/wiki/Cristian_Chivu',
    remark:
      '用户确认按0分展示。人物页记2008-03-25因欧洲杯预选赛贡献获Ordinul Meritul Sportiv Class III，引用2008-03-28第241号官方公报。本人公报列名及准确中文译名尚未逐页独立核对；非竞技年度奖。公报：https://upload.wikimedia.org/wikipedia/commons/9/93/Monitorul_Oficial_al_Rom%C3%A2niei._Partea_I_2008-03-28%2C_nr._241.pdf'
  },
  {
    name: '贾辛托·法切蒂奖项',
    season: '2021',
    externalUrl:
      'https://www.inter.it/it/notizie/2021-09-20-giacinto-facchetti-awards-antonello-chivu',
    remark:
      '用户确认按0分展示。人物页列Giacinto Facchetti Awards 2021，引用国米2021-09-20公告“premiati Antonello e Chivu”；本轮未独立读取公告全文核清具体分项和主办方，不与米兰体育报同名国际奖等同，不计竞技奖积分。'
  },
  {
    name: '国际米兰三冠王成员',
    season: '2009-10',
    externalUrl: 'https://www.inter.it/en/news/cristian-chivu-new-inter-head-coach',
    remark:
      '用户确认按0分展示。国米官方生涯介绍确认随队获得2009-10意甲、意大利杯及欧洲冠军联赛三冠。对应三项冠军已分别录入团队荣誉，本条仅总结身份，不重复计分。'
  }
].map((row, index) => ({ ...row, score: 0, isScoring: false, sortOrder: 40 + index * 10 }));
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
      assert.equal(before.uid, '7200103');
      assert.equal(before.pa, 168);
      assert.equal(before.honorScore, 107.73);
      assert.equal(before.teamHonors.length, 28);
      assert.equal(before.awardRecipients.length, 11);
      const service = new PlayersService(tx as unknown as PrismaService);
      const baseline = await service.findHonorSummary({ keyword: '7200103' });
      const listBefore = await service.findHonorListSummary({ keyword: '7200103' });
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
      assert.equal(after.honors.length, 7);
      for (const row of before.honors)
        assert.deepEqual(
          after.honors.find((item) => item.id === row.id),
          row
        );
      assert.deepEqual(
        { ...after, honors: before.honors },
        before,
        '仅补4条成就，其他资料及积分不变'
      );
      assert.deepEqual(await service.findHonorSummary({ keyword: '7200103' }), baseline);
      assert.deepEqual(await service.findHonorListSummary({ keyword: '7200103' }), listBefore);
    },
    { timeout: 30000 }
  );
  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.honors.length, 7);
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
