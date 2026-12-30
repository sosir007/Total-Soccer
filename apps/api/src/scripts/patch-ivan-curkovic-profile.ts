import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { runSeed } from './helpers/competition-seed.js';
const prisma = new PrismaService();
const playerId = 'cmqf03hbz00awknm1rutgqo3a';
const verifyOnly = process.argv.includes('--verify-only');
const profile = {
  retirementYear: 1981,
  nationality: '塞尔维亚、波黑',
  staffRoles: '塞尔维亚奥委会主席（2006–2009；2005–2006代理，含前身机构）'
};
const evaluation = {
  playerPositioning: '圣埃蒂安黄金时期主力门将、1976年欧洲冠军杯亚军核心成员，南斯拉夫国脚。',
  coreEvaluation: '圣埃蒂安黄金时期的代表性门将，三连冠及1976年欧洲冠军杯决赛的重要成员。',
  teamContribution:
    '为圣埃蒂安参加383场正式比赛，失414球、145次零封；帮助球队取得1970年代法甲三连冠、三次法国杯冠军，并进入1976年欧洲冠军杯决赛。'
};
const previous = {
  playerPositioning: '欧洲顶级豪门的主力门将，洲际级球星',
  coreEvaluation: '法甲冠军主力门将',
  teamContribution: '作为圣埃蒂安王朝和欧冠亚军主力门将的地位'
};
// 职位依据奥委会官网历任主席名单：2005–2006 v.d.（代理），2006–2009主席。
// https://oks.org.rs/cyr/istorija-olimpijskog-komiteta-srbije/predsednici-oks
// 用户确认保留塞尔维亚代表国籍映射；国籍增加波黑，不改南斯拉夫经历。
const include = {
  careers: true,
  nationalities: { orderBy: { countryId: 'asc' as const } },
  teamHonors: true,
  awardRecipients: true,
  honors: true,
  paEvaluation: true,
  paAdjustmentEntries: true
};
async function main() {
  await prisma.$transaction(async (tx) => {
    const before = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
    assert.equal(before.uid, '41008952');
    assert.ok(before.paEvaluation);
    assert.ok(before.retirementYear === null || before.retirementYear === profile.retirementYear);
    assert.ok(before.nationality === '塞尔维亚' || before.nationality === profile.nationality);
    assert.ok(before.staffRoles === '奥委会主席' || before.staffRoles === profile.staffRoles);
    for (const key of Object.keys(evaluation) as Array<keyof typeof evaluation>)
      assert.ok(
        before.paEvaluation[key] === previous[key] || before.paEvaluation[key] === evaluation[key]
      );
    const countries = await tx.country.findMany({ where: { uid: { in: ['802', '759'] } } });
    assert.equal(countries.length, 2);
    const ids = countries.map((c) => c.id).sort();
    assert.ok(before.nationalities.every((n) => ids.includes(n.countryId)));
    if (!verifyOnly) {
      for (const countryId of ids)
        await tx.playerNationality.upsert({
          where: { playerId_countryId: { playerId, countryId } },
          create: { playerId, countryId },
          update: {}
        });
      await tx.player.update({ where: { id: playerId }, data: profile });
      await tx.playerPaEvaluation.update({ where: { playerId }, data: evaluation });
    }
    const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
    assert.ok(after.paEvaluation);
    assert.deepEqual(after.nationalities.map((n) => n.countryId).sort(), ids);
    assert.deepEqual(
      {
        ...after,
        nationalities: before.nationalities,
        paEvaluation: before.paEvaluation,
        updatedAt: before.updatedAt
      },
      { ...before, ...profile }
    );
    assert.deepEqual(
      { ...after.paEvaluation, updatedAt: before.paEvaluation.updatedAt },
      { ...before.paEvaluation, ...evaluation }
    );
    console.log(
      JSON.stringify(
        {
          mode: verifyOnly ? '回读' : '修改',
          ...profile,
          ...evaluation,
          representedCountry: after.representedCountry,
          pa: after.pa
        },
        null,
        2
      )
    );
  });
}
void runSeed(prisma, main);
