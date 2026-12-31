import assert from 'node:assert/strict';
import { PrismaClient } from '@prisma/client';
import { runSeed } from './helpers/competition-seed.js';
const prisma = new PrismaClient();
const verifyOnly = process.argv.includes('--verify-only');
// 用户确认维持PA165；正式PA及来源评分不变，不新增调整记录。
const patch = {
  suggestedPa: 165,
  evidenceStatus: 'VERIFIED',
  careerAssessment:
    '长期担任拉科鲁尼亚主力中卫，1996–2004年正式比赛284场16球，参与西甲首冠并进入2003–04欧冠四强；摩洛哥成年队115场4球，两届世界杯、六届非洲杯，体现较长的高水平持续性。',
  honorAssessment:
    '已录入24项团队荣誉、1998非洲杯最佳阵容及5项0分成就，总荣誉分62.86。排除两项哈桑二世杯邀请赛、离队后举行的1993亚非杯及1992非正式阿拉伯精英杯；不以荣誉分直接换算PA。 国王杯只统计冠亚军，已移除1998–99、2002–03四强关联；欧冠四强保持。',
  comparisonAssessment:
    '按项目生涯综合口径，长期西甲争冠球队主力与国家队贡献支持160–169优秀顶级联赛主力档，建议维持165。超钻石165、DP160–170等原始来源仅作参考，不取平均；本轮未作同位置球员完整量化排名，现有依据不足以升至170。',
  evaluationReason:
    '用户确认PA维持165。结合拉科主力时期的能力、持续性及摩洛哥国家队贡献判断，补齐荣誉不自动提高评级。来源及排除口径保留于经历、团队荣誉、个人奖项和成就专项脚本及数据库备注；本次确认评定，不改正式值、原始来源或调整记录。'
};
async function main() {
  await prisma.$transaction(async (tx) => {
    const include = {
      paEvaluation: true,
      paAdjustmentEntries: { orderBy: { id: 'asc' as const } },
      careers: true,
      teamHonors: true,
      awardRecipients: true,
      honors: true
    };
    const before = await tx.player.findUniqueOrThrow({
      where: { id: 'cmqf03hc200b0knm1hvgkyulv' },
      include
    });
    assert.equal(before.englishName, 'Noureddine Naybet');
    assert.equal(before.pa, 165);
    assert.equal(before.honorScore, 62.86);
    assert.ok(before.paEvaluation);
    assert.deepEqual(
      [
        before.careers.length,
        before.teamHonors.length,
        before.awardRecipients.length,
        before.honors.length
      ],
      [6, 24, 1, 5]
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
