import assert from 'node:assert/strict';
import { PrismaClient } from '@prisma/client';
import { runSeed } from './helpers/competition-seed.js';
const prisma = new PrismaClient();
const verifyOnly = process.argv.includes('--verify-only');
// 用户确认采用162；正式PA及来源评分不变，不新增调整记录。
const patch = {
  suggestedPa: 162,
  evidenceStatus: 'VERIFIED',
  careerAssessment:
    '长期效力利物浦，正式比赛285场71球；荷兰成年队104场24球，2010世界杯七场首发。勤勉跑动、压迫、战术执行及关键比赛贡献突出，荷甲两获金鞋并获一次最佳射手，回归费耶诺德后以队长身份夺冠。',
  honorAssessment:
    '本轮确认范围已完成：8段经历、21条团队荣誉、3条个人奖项及4条0分成就。团队65.01分、个人奖项5.20分、总70.21分；2006合并奖只计一次，荣誉分不直接换算PA。',
  comparisonAssessment:
    '按160–169优秀顶级联赛主力档校准，建议维持162。长期强队主力、国家队贡献与多位置适应能力支持该档；对照罗伯逊164、塞雷纳164、雷科巴166、瓦德尔169，创造力、持球突破及长期进攻核心表现不足以支持升至170。比较属于人工校准，不是量化排名。',
  evaluationReason:
    '用户确认采用本轮建议162，状态已确认；正式与初始162、原始来源及调整记录保持不变。转世172、超钻石166、豆包162-165、DP158-162、元宝150-155、千问155-160、Gemini155-161及历史Codex162原样保留，网站缺失不按零分；来源版本与评价口径未统一，不求平均。用户确认范围已完成并删除临时文件，来源保留于经历、奖杯、奖项和成就专项脚本。连续179场因赛事范围未核不录，不阻塞评定；不录非效力期2003乌德勒支超级杯、2006利物浦社区盾、2017费耶诺德超级杯及2017-18荷兰杯，不录执教冠军、快客男孩其他年份冠军、欧战四强。2005-06荷甲按项目附加赛后最终第五，不记常规赛季军。部分助攻沿用用户值，非独立核实。'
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
      where: { id: 'cmqf03hc700b6knm1650jjkpj' },
      include
    });
    assert.equal(before.englishName, 'Dirk Kuyt');
    assert.equal(before.pa, 162);
    assert.equal(before.honorScore, 70.21);
    assert.ok(before.paEvaluation);
    assert.deepEqual(
      [
        before.careers.length,
        before.teamHonors.length,
        before.awardRecipients.length,
        before.honors.length
      ],
      [8, 21, 3, 4]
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
