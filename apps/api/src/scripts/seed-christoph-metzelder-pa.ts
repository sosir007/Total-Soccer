import assert from 'node:assert/strict';
import { PrismaClient } from '@prisma/client';
import { runSeed } from './helpers/competition-seed.js';
const prisma = new PrismaClient();
const verifyOnly = process.argv.includes('--verify-only');
// 用户确认维持161；依据已核对的经历、荣誉及逐季参赛资料。
// https://en.wikipedia.org/wiki/Christoph_Metzelder
const patch = {
  codexPa: '161',
  suggestedPa: 161,
  evidenceStatus: 'VERIFIED',
  careerAssessment:
    '已核对并录入四段俱乐部经历及德国成年队经历。德国队2002世界杯、2006世界杯、2008欧洲杯主力中卫，多特时期获德甲冠军并进入联盟杯决赛；伤病影响俱乐部出勤率和巅峰持续性，皇马三年正式比赛31场，未确立稳定主力地位。俱乐部助攻按用户提供值，未声称独立完整核实。',
  honorAssessment:
    '已录入14项团队荣誉、2002布拉沃奖及1项0分文字成就，总荣誉分71.5。2008西班牙超级杯按首回合替补名单成员录入并注明未出场；排除2003德国联赛杯、2011德国超级杯和2007西班牙超级杯。银月桂叶奖个人依据不足，未录。',
  comparisonAssessment:
    '综合国家队大赛主力表现、俱乐部贡献及巅峰持续性，维持161。现有依据不足以支持上调至170；本次未作同位置球员完整量化横向排名，不从奖杯数量直接推导PA。',
  evaluationReason:
    '用户确认PA维持161。三届国家队大赛主力经历及多特时期表现支持当前定位；俱乐部持续表现受伤病影响，皇马时期未成为稳定主力，缺少上调至170的充分依据。核实来源保留于经历、奖杯、奖项与成就专项脚本及数据库备注。'
};
async function main() {
  await prisma.$transaction(async (tx) => {
    const include = {
      paEvaluation: true,
      careers: true,
      teamHonors: true,
      awardRecipients: true,
      honors: true
    };
    const before = await tx.player.findUniqueOrThrow({
      where: { id: 'cmqf2gjsp00jbknqc9ys8u6lj' },
      include
    });
    assert.equal(before.englishName, 'Christoph Metzelder');
    assert.equal(before.pa, 161);
    assert.equal(before.honorScore, 71.5);
    assert.ok(before.paEvaluation);
    assert.deepEqual(
      [
        before.careers.length,
        before.teamHonors.length,
        before.awardRecipients.length,
        before.honors.length
      ],
      [5, 14, 1, 1]
    );
    if (!verifyOnly)
      await tx.playerPaEvaluation.update({ where: { playerId: before.id }, data: patch });
    const after = await tx.player.findUniqueOrThrow({ where: { id: before.id }, include });
    assert.deepEqual({ ...after, paEvaluation: before.paEvaluation }, before);
    assert.deepEqual(
      { ...after.paEvaluation, updatedAt: before.paEvaluation.updatedAt },
      { ...before.paEvaluation, ...patch }
    );
    console.log(
      JSON.stringify({
        mode: verifyOnly ? '回读' : '评定',
        pa: after.pa,
        suggestedPa: after.paEvaluation?.suggestedPa,
        status: after.paEvaluation?.evidenceStatus,
        honorScore: after.honorScore
      })
    );
  });
}
void runSeed(prisma, main);
