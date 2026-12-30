import assert from 'node:assert/strict';
import { PrismaClient } from '@prisma/client';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaClient();
const verifyOnly = process.argv.includes('--verify-only');
// 用户确认的六项资料修正；不改退役年份、体重、PA及履历。
// https://en.wikipedia.org/wiki/Christoph_Metzelder
// https://www.national-football-teams.com/player/2568/Christoph_Metzelder.html
// https://www.transfermarkt.us/christoph-metzelder/profil/trainer/39203
const evaluationPatch = {
  coreEvaluation:
    '德国队2002年世界杯亚军、2006年世界杯季军及2008年欧洲杯亚军主力中卫；2001–02赛季德甲冠军成员，2002年布拉沃奖得主。',
  playerPositioning:
    '德国国家队主力中卫，职业生涯主要效力多特蒙德；伤病影响了其出勤率和巅峰持续性，皇马时期未能确立稳定主力地位。',
  teamContribution:
    '帮助多特蒙德夺得2001–02赛季德甲冠军并进入欧洲联盟杯决赛；代表德国队参加三届大赛并获得两亚一季，随沙尔克04夺得2010–11赛季德国杯；皇马时期受伤病影响，三年正式比赛出场31次。'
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
      where: { id: 'cmqf2gjsp00jbknqc9ys8u6lj' },
      include
    });
    assert.equal(before.englishName, 'Christoph Metzelder');
    assert.equal(before.uid, '9000000010');
    assert.ok(before.paEvaluation);
    const foot = await tx.preferredFoot.findUniqueOrThrow({ where: { code: '2' } });
    assert.equal(foot.name, 'Right preferred');
    const playerPatch = {
      height: 194,
      preferredFootId: foot.id,
      staffRoles: '助理教练、青年队主教练、俱乐部主席、监事会成员、足球评论员'
    };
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
        {
          mode: verifyOnly ? '回读' : '修改',
          ...playerPatch,
          foot: foot.name,
          ...evaluationPatch,
          pa: after.pa
        },
        null,
        2
      )
    );
  });
}
void runSeed(prisma, main);
