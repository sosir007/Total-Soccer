import assert from 'node:assert/strict';
import { PrismaClient } from '@prisma/client';
import { runSeed } from './helpers/competition-seed.js';
const prisma = new PrismaClient();
const verifyOnly = process.argv.includes('--verify-only');
const patch = {
  codexPa: '164',
  suggestedPa: 164,
  evidenceStatus: 'VERIFIED',
  careerAssessment:
    '已核对并录入11段俱乐部经历、成年国家队及奥运代表队各1段。头球、禁区抢点、背身支点突出；1988–89赛季意甲32场22球，是国米夺冠的重要攻击点。持续巅峰和国家队核心程度不足以支持170档。',
  honorAssessment:
    '已录入15项计分团队荣誉及1984奥运第四名展示，意甲最佳射手1项、0分文字成就3项，总荣誉分74。四次意甲冠军不能全部视为核心贡献，米兰后两冠期间联赛合计10次出场。米兰1992超级杯按用户要求排除。',
  comparisonAssessment:
    '按峰值表现、巅峰持续性、技术特点及球队角色综合判断，维持164；本次未进行同位置球员的完整量化横向排名，不以奖杯数量直接推导PA。',
  evaluationReason:
    '用户确认维持PA164。1989意甲金靴及争冠贡献支持当前定位，但缺少上调至170的持续顶级核心表现依据。来源保留于经历、奖杯、奖项和成就专项脚本及数据库备注。'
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
      where: { id: 'cmqf2gjsj00j5knqc8yzpbsv4' },
      include
    });
    assert.equal(before.englishName, 'Aldo Serena');
    assert.equal(before.pa, 164);
    assert.equal(before.honorScore, 74);
    assert.ok(before.paEvaluation);
    assert.deepEqual(
      [
        before.careers.length,
        before.teamHonors.length,
        before.awardRecipients.length,
        before.honors.length
      ],
      [13, 16, 1, 3]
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
