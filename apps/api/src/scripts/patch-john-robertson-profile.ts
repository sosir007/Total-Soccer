import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hc400b2knm13mjdti6p';
const verifyOnly = process.argv.includes('--verify-only');
// 11号为森林时期代表号码，不表示整个生涯使用同一号码。
// https://www.thecityground.com/player.php?player_name=John%20Robertson
// 任职及生涯依据：
// https://en.wikipedia.org/wiki/John_Robertson_(footballer,_born_1953)
// https://nationalfootballmuseum.com/halloffame/john-robertson/
const profile = {
  shirtNumber: '11',
  staffRoles: '首席球探、助理教练、主教练（格兰瑟姆镇）'
};
const evaluation = {
  coreEvaluation: '诺丁汉森林黄金时期的传奇左边锋，1979、1980年欧洲冠军杯两连冠的重要核心。',
  playerPositioning:
    '以盘带、传中和创造机会见长的左路进攻核心，诺丁汉森林崛起及欧洲冠军杯两连冠的重要成员。',
  teamContribution:
    '帮助诺丁汉森林夺得1977–78赛季英格兰顶级联赛冠军及两次欧洲冠军杯冠军；1978年联赛杯决赛重赛罚入制胜点球，1979年欧冠决赛助攻弗朗西斯破门，1980年欧冠决赛攻入唯一进球。'
};
const previous = {
  coreEvaluation: '诺丁汉森林传奇，欧冠两连冠（1979/1980）核心，助攻能力顶级',
  playerPositioning: '“历史级边路核心” 模板，远超“冠军拼图”，诺丁汉森林欧洲王朝的缔造者和绝对核心',
  teamContribution: null
};
const include = {
  careers: { orderBy: { id: 'asc' as const } },
  nationalities: { orderBy: { countryId: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};
async function main() {
  await prisma.$transaction(async (tx) => {
    const before = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
    assert.equal(before.uid, '41060410');
    assert.equal(before.englishName, 'John Robertson');
    assert.ok(before.paEvaluation);
    assert.ok(before.shirtNumber === null || before.shirtNumber === profile.shirtNumber);
    assert.ok(
      before.staffRoles === '首席球探、助理教练' || before.staffRoles === profile.staffRoles
    );
    for (const key of Object.keys(evaluation) as Array<keyof typeof evaluation>)
      assert.ok(
        before.paEvaluation[key] === previous[key] || before.paEvaluation[key] === evaluation[key],
        key
      );
    if (!verifyOnly) {
      await tx.player.update({ where: { id: playerId }, data: profile });
      await tx.playerPaEvaluation.update({ where: { playerId }, data: evaluation });
    }
    const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
    assert.ok(after.paEvaluation);
    assert.deepEqual(
      { ...after, paEvaluation: before.paEvaluation, updatedAt: before.updatedAt },
      { ...before, ...profile }
    );
    assert.deepEqual(
      { ...after.paEvaluation, updatedAt: before.paEvaluation.updatedAt },
      { ...before.paEvaluation, ...evaluation }
    );
    console.log(
      JSON.stringify(
        { mode: verifyOnly ? '回读' : '修改', ...profile, ...evaluation, pa: after.pa },
        null,
        2
      )
    );
  });
}
void runSeed(prisma, main);
