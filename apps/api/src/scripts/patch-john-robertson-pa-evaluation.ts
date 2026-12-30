import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { runSeed } from './helpers/competition-seed.js';
const prisma = new PrismaService();
const playerId = 'cmqf03hc400b2knm13mjdti6p';
const verifyOnly = process.argv.includes('--verify-only');
// 删除临时清单后保留未采纳项与资料边界：
// 森林502/95及12/0采用用户确认值，The City Ground合计513/95分歧已存经历备注。
// 1979超级杯实际1980举行；1980洲际杯实际1981-02-11，按赛事届次关联。
// 英苏杯独立建档仅补1976-77森林冠军，其他届次未完整，不借用德士古杯。
// 1983-84森林季军时本人在德比，不录。1979/1983本土锦标赛无本人出场不随队录入，
// 1981赛事未完成无冠军；1978/1982仅0分展示，世界杯小组出局无名次奖杯。
// https://www.londonhearts.com/scotland/players/johnneilsonrobertson.html
// 苏格兰名人堂2006为本球员，2019为1964年出生的同名哈茨前锋。
// https://en.wikipedia.org/wiki/Scottish_Football_Hall_of_Fame
// 2016英格兰名人堂个人入选与森林1978–1980团队入选不同，不称森林俱乐部个人名人堂。
// 连续243场非仅联赛，不宣称世界纪录；决赛制胜贡献已写球队贡献，不另拆计分成就。
// https://nationalfootballmuseum.com/halloffame/john-robertson/
// 2015最受欢迎球员票选未核原报道名称及年份，不录；后期非联赛经历年份和统计不全，
// 未编造0场，退役年留空，执教冠军不加球员荣誉。逐场站访问曾被审批拒绝，使用此前保存资料。
// https://en.wikipedia.org/wiki/John_Robertson_(footballer,_born_1953)
// 两届PFA阵容分别属于1976-77第二级别和1977-78顶级，均已录。
// https://en.wikipedia.org/wiki/PFA_Team_of_the_Year_(1970s)
const previousAssessment = {
  suggestedPa: 170,
  evidenceStatus: 'PARTIAL' as const,
  careerAssessment:
    '诺丁汉森林黄金时期左路进攻核心，以盘带、双脚技术、传中和创造机会见长；1976年12月至1980年12月连续243场出场体现持续性。1979欧冠决赛助攻唯一进球、1980决赛攻入唯一进球，结合1978联赛杯重赛制胜点球，支持顶级俱乐部大赛贡献。德比及回归森林后的回落、国家队28场8球亦纳入生涯评定，不仅取两个决赛。',
  honorAssessment:
    '13项俱乐部荣誉55.70分（8冠4亚1季），另2条国家队0分展示；2项PFA阵容合计4分，3项成就0分，总59.70。1976-77PFA为第二级别，不能当作顶级阵容；名人堂和连续出场不另换算能力加分，荣誉分不直接换算PA。',
  comparisonAssessment:
    '成年球员生涯综合PA建议170，较现值164上调6。黄金期左路创造作用、连续两届欧冠决赛决定性贡献及持续出勤支持高于现值；国家队规模与后期回落限制继续上调，暂不建议175以上。以梅西198、贝利197为整体尺度，不因两座欧冠直接进入最高档，不平均各来源区间或以多数票定值。',
  evaluationReason:
    '本轮确认范围已录齐，保存建议PA170为已评定、待用户确认；正式及初始PA164不变，不新增调整记录。原始超钻石163、豆包165-170、DP165-175、元宝170-180、千问173-175、历史Codex167及空值保留，来源版本及巅峰/潜力/生涯口径未统一。综合持续贡献及大赛表现建议上调6，尚未取得用户对新PA的确认。未录项目与来源分歧已保存在本脚本和定向录入备注；清理临时清单不表示所有历史疑点均已解决。'
};
const assessment = {
  ...previousAssessment,
  suggestedPa: 164,
  evidenceStatus: 'VERIFIED' as const,
  comparisonAssessment:
    '按用户最终决定，生涯综合PA维持164。森林黄金期的左路创造作用、连续两届欧冠决赛贡献及持续出勤作为评价依据保留，结合国家队经历及后期表现综合看待，不以冠军数量直接换算能力，也不平均不同来源区间。',
  evaluationReason:
    '用户确认PA保持164，正式、初始及建议PA均164，评定状态已确认；不新增调整记录。原始超钻石163、豆包165-170、DP165-175、元宝170-180、千问173-175、历史Codex167及空值原样保留，来源口径未统一。此前170建议未获采纳，不应用上调。未录项目与来源分歧已保存在本脚本和定向录入备注，荣誉分59.70不变。'
};
const include = {
  careers: true,
  teamHonors: true,
  awardRecipients: true,
  honors: true,
  paEvaluation: true,
  paAdjustmentEntries: true
};
async function main() {
  await prisma.$transaction(
    async (tx) => {
      const before = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.equal(before.uid, '41060410');
      assert.equal(before.pa, 164);
      assert.equal(before.honorScore, 59.7);
      assert.equal(before.careers.length, 4);
      assert.equal(before.teamHonors.length, 15);
      assert.equal(before.teamHonors.filter((h) => h.isScoring).length, 13);
      assert.equal(before.awardRecipients.length, 2);
      assert.equal(before.honors.length, 3);
      assert.ok(before.honors.every((h) => !h.isScoring && h.score === 0));
      assert.equal(before.achievement, null);
      assert.ok(before.paEvaluation);
      assert.equal(before.paEvaluation.initialPa, 164);
      for (const [key, value] of Object.entries(assessment)) {
        const current = before.paEvaluation[key as keyof typeof assessment];
        assert.ok(
          current === null ||
            current === value ||
            current === previousAssessment[key as keyof typeof previousAssessment] ||
            (key === 'evidenceStatus' && current === 'UNREVIEWED'),
          key
        );
      }
      if (!verifyOnly)
        await tx.playerPaEvaluation.update({ where: { playerId }, data: assessment });
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.ok(after.paEvaluation);
      assert.deepEqual(after.paEvaluation, {
        ...before.paEvaluation,
        ...assessment,
        updatedAt: after.paEvaluation.updatedAt
      });
      assert.deepEqual({ ...after, paEvaluation: before.paEvaluation }, before);
      console.log(
        JSON.stringify({
          mode: verifyOnly ? '回读' : '保存',
          formalPa: after.pa,
          suggestedPa: after.paEvaluation.suggestedPa,
          status: after.paEvaluation.evidenceStatus,
          totalScore: after.honorScore,
          adjustments: after.paAdjustmentEntries.length
        })
      );
    },
    { timeout: 30000 }
  );
}
void runSeed(prisma, main);
