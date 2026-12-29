import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hc500b4knm181ap5wye';
const verifyOnly = process.argv.includes('--verify-only');
const previousAssessment = {
  suggestedPa: 164,
  evidenceStatus: 'PARTIAL' as const,
  careerAssessment:
    '力量、射门和空中争夺能力突出的中锋，J联赛金靴、卡利亚里阶段进球及喀麦隆大赛贡献形成明确个人高度。综合整个成年生涯，欧洲顶级联赛持续主力和核心表现有限，不将2000年高峰直接等同长期常态。',
  honorAssessment:
    '12项团队荣誉36.23分、7条个人奖项10.43分、3条0分展示成就，总分46.66。两届非洲杯冠军、奥运4球夺金及2000年CAF年度最佳支持国家队核心价值；BBC奖、同年相关评选与比赛成就不重复代表多份统治力，荣誉分不直接换算PA。',
  comparisonAssessment:
    '以梅西198、贝利197为整体标杆，按160–169优秀顶级联赛主力档校准，建议维持164。认可非洲大赛高峰与终结能力；对照170以上世界级前锋所需的长期顶级联赛核心贡献，其生涯持续性尚不足以支持上调，不直接平均来源区间。',
  evaluationReason:
    '本轮已确认录入范围完成，建议生涯综合PA维持164，保存为已评定，待用户确认；正式及初始164不变，不新增调整记录。原始转世167、超钻石165、豆包170-175、DP150-160、元宝155-165、历史Codex164及网站、千问、Gemini空值原样保留，版本和潜力/巅峰/生涯口径未统一，不作同口径投票。帕尔马2001–02意大利杯、BBC2000和J联赛1997阵容采用用户确认的二手来源，限制已存对应记录。2002利比亚超级杯缺个人资格证据、东京绿茵天皇杯未核本人参赛、2002非洲杯最佳阵容未核名单，均未录；Afrique Football杂志奖未纳入本轮。2001帕尔马超级杯亚军为此前错误候选，已纠正；实际2002届本人未出场，不录。利比亚2003杯赛存在来源胜负冲突且缺本人参与，不自动归属。可选倒钩和双冠叙事不扩录，资料缺口不扣减能力。按用户要求删除临时清单，来源与处理边界保留在录入和评定脚本。'
};
const assessment = {
  ...previousAssessment,
  evidenceStatus: 'VERIFIED' as const,
  evaluationReason: previousAssessment.evaluationReason.replace(
    '建议生涯综合PA维持164，保存为已评定，待用户确认；',
    '用户确认生涯综合PA维持164，状态已确认；'
  )
};
const include = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  await prisma.$transaction(
    async (tx) => {
      const before = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.equal(before.uid, '11103');
      assert.equal(before.pa, 164);
      assert.equal(before.honorScore, 46.66);
      assert.equal(before.careers.length, 13);
      assert.equal(before.teamHonors.length, 12);
      assert.equal(before.awardRecipients.length, 7);
      assert.equal(before.honors.length, 3);
      assert.ok(before.paEvaluation);
      assert.equal(before.paEvaluation.initialPa, 164);
      for (const [key, value] of Object.entries(assessment)) {
        const current = before.paEvaluation[key as keyof typeof assessment];
        assert.ok(
          current === null ||
            current === value ||
            current === previousAssessment[key as keyof typeof previousAssessment] ||
            (key === 'evidenceStatus' && current === 'UNREVIEWED'),
          `不覆盖其他评定：${key}`
        );
      }
      const service = new PlayersService(tx as unknown as PrismaService);
      const summary = await service.findHonorSummary({ keyword: '11103' });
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
      assert.deepEqual(await service.findHonorSummary({ keyword: '11103' }), summary);
      console.log(
        JSON.stringify({
          mode: verifyOnly ? '回读' : '保存',
          formalPa: after.pa,
          suggestedPa: after.paEvaluation.suggestedPa,
          status: after.paEvaluation.evidenceStatus,
          honorScore: after.honorScore,
          adjustments: after.paAdjustmentEntries.length
        })
      );
    },
    { timeout: 30000 }
  );
}

void runSeed(prisma, main);
