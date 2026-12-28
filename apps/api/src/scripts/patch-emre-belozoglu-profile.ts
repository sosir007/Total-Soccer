import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbv00asknm1wvzlduir';
const verifyOnly = process.argv.includes('--verify-only');
// 用户确认只修改退役时间、职位、球队贡献、核心定评。
// https://www.aa.com.tr/tr/futbol/emre-belozoglu-futbol-kariyerini-noktaladi/1942813
// https://en.wikipedia.org/wiki/Emre_Bel%C3%B6zo%C4%9Flu
const profile = {
  retirementDate: Date.UTC(2020, 7, 15),
  retirementYear: null,
  staffRoles: '主教练、足球总监'
};
const evaluation = {
  coreEvaluation: '2002年世界杯季军重要成员、FIFA 100成员，土耳其代表性技术型中场之一',
  teamContribution:
    '土耳其成年国家队101场，2002年世界杯季军重要成员、2008年欧洲杯四强阵容成员；曾获2002–03赛季国米球迷票选年度最佳球员（Pirata d’Oro）'
};
const previous = {
  coreEvaluation: '2002世界杯季军核心，FIFA 100 成员，土耳其技术流中场天花板',
  teamContribution: '土耳其百场传奇，世界杯季军+欧洲杯四强核心，国米最佳球员'
};
const include = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};
async function main() {
  await prisma.$transaction(async (tx) => {
    const before = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
    assert.equal(before.uid, '2018770');
    assert.equal(before.englishName, 'Emre Belözoğlu');
    assert.ok(before.retirementYear === 2020 || before.retirementYear === null);
    assert.ok(before.retirementDate === null || before.retirementDate === profile.retirementDate);
    assert.ok(['主教练', profile.staffRoles].includes(before.staffRoles ?? ''));
    assert.ok(before.paEvaluation);
    for (const key of Object.keys(evaluation) as Array<keyof typeof evaluation>)
      assert.ok([previous[key], evaluation[key]].includes(before.paEvaluation[key] ?? ''), key);
    if (!verifyOnly) {
      await tx.player.update({ where: { id: playerId }, data: profile });
      await tx.playerPaEvaluation.update({ where: { playerId }, data: evaluation });
    }
    const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
    assert.ok(after.paEvaluation);
    assert.deepEqual(
      { ...after, updatedAt: before.updatedAt, paEvaluation: before.paEvaluation },
      { ...before, ...profile },
      '仅修改两项球员字段'
    );
    assert.deepEqual(
      { ...after.paEvaluation, updatedAt: before.paEvaluation.updatedAt },
      { ...before.paEvaluation, ...evaluation },
      '仅修改核心定评和球队贡献，保留定位、PA与来源评分'
    );
    console.log(
      JSON.stringify(
        {
          retirementDate: new Date(Number(after.retirementDate)).toISOString().slice(0, 10),
          staffRoles: after.staffRoles,
          coreEvaluation: after.paEvaluation.coreEvaluation,
          teamContribution: after.paEvaluation.teamContribution,
          pa: after.pa
        },
        null,
        2
      )
    );
  });
}
void runSeed(prisma, main);
