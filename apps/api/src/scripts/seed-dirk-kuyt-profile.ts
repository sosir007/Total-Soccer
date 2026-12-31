import assert from 'node:assert/strict';
import { PrismaClient } from '@prisma/client';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaClient();
const verifyOnly = process.argv.includes('--verify-only');
// 用户确认的四项文字修正。
// https://www.transfermarkt.com/dirk-kuyt/profil/trainer/58167
// https://en.wikipedia.org/wiki/Dirk_Kuyt
const playerPatch = {
  staffRoles: '主教练、助理教练、青年队主教练'
};
const evaluationPatch = {
  coreEvaluation:
    '荷兰百场国脚，2010年世界杯亚军主力；长期效力利物浦，以勤勉跑动、战术执行力和关键比赛贡献著称，回归费耶诺德后以队长身份帮助球队夺得荷甲冠军。',
  playerPositioning:
    '具备英超强队主力水平的团队型攻击手，可胜任右边锋、中锋及影锋，以无球跑动、压迫、防守投入和门前抢点见长。',
  teamContribution:
    '为利物浦出场285次、攻入71球，参加2007年欧冠决赛并进球，帮助球队夺得2012年联赛杯；回归费耶诺德后赢得荷兰杯及荷甲冠军，并在2016–17赛季末轮上演帽子戏法锁定联赛冠军。'
};
const include = {
  paEvaluation: true,
  careers: true,
  teamHonors: true,
  awardRecipients: true,
  honors: true,
  paAdjustmentEntries: true
};
async function main() {
  await prisma.$transaction(async (tx) => {
    const before = await tx.player.findUniqueOrThrow({
      where: { id: 'cmqf03hc700b6knm1650jjkpj' },
      include
    });
    assert.equal(before.englishName, 'Dirk Kuyt');
    assert.equal(before.uid, '3700138');
    assert.ok(before.paEvaluation);
    if (!verifyOnly) {
      await tx.player.update({ where: { id: before.id }, data: playerPatch });
      await tx.playerPaEvaluation.update({ where: { playerId: before.id }, data: evaluationPatch });
    }
    const after = await tx.player.findUniqueOrThrow({ where: { id: before.id }, include });
    assert.deepEqual(
      { ...after, paEvaluation: before.paEvaluation, updatedAt: before.updatedAt },
      { ...before, ...playerPatch }
    );
    assert.deepEqual(
      { ...after.paEvaluation, updatedAt: before.paEvaluation.updatedAt },
      { ...before.paEvaluation, ...evaluationPatch }
    );
    console.log(
      JSON.stringify(
        { mode: verifyOnly ? '回读' : '修改', ...playerPatch, ...evaluationPatch, pa: after.pa },
        null,
        2
      )
    );
  });
}
void runSeed(prisma, main);
