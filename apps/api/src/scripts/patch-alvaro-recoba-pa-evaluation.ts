import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbw00auknm1ki0zu4wv';
const verifyOnly = process.argv.includes('--verify-only');
const previousAssessment = {
  suggestedPa: 166,
  evidenceStatus: 'PARTIAL' as const,
  careerAssessment:
    '左脚技术、远射、任意球和创造性传球突出，国米时期展现高水平攻击能力，威尼斯保级及回归国民后的关键贡献明确。按整个成年生涯考察，伤病、出勤及稳定性限制长期顶尖核心定位，不将单场高光等同常态。',
  honorAssessment:
    '21项团队荣誉60.70分、6条个人奖项6.50分、2条展示成就0分，总分67.20。乌拉圭国内个人认可和国民争冠贡献支持现值；国米冠军按实际角色理解，不视为全程进攻核心，关键比赛成就不重复计分，荣誉分不换算PA。',
  comparisonAssessment:
    '以梅西198、贝利197为整体标杆，按160–169优秀顶级联赛主力档校准，建议维持166。技术上限突出，但持续顶级联赛核心表现与国家队贡献不足以支持170以上的生涯综合档位；不因转世185或其他来源区间直接取高值、平均或投票。',
  evaluationReason:
    '本轮建议生涯综合PA维持166，保存为已评定，等待用户确认；正式及初始166保持不变，不新增调整记录。原始来源转世185、超钻石166、网站156、豆包165、DP170-180、元宝165-170、千问150-165、Gemini172、历史Codex166原样保留，来源版本及评价口径未统一。已确认荣誉均录入；1997年Apertura最佳射手、2021年IFFHS乌拉圭历史阵容B队及2012-13角球直接破门记录未完成原文核实，不录入、不因此扣减能力。国民两段统计及部分助攻沿用用户确认口径，不声称所有生涯数据均已独立核实；临时清单继续保留。'
};
const previousConfirmedAssessment = {
  ...previousAssessment,
  evidenceStatus: 'VERIFIED' as const,
  evaluationReason: previousAssessment.evaluationReason.replace(
    '本轮建议生涯综合PA维持166，保存为已评定，等待用户确认；',
    '用户确认生涯综合PA维持166，状态已确认；'
  )
};
const assessment = {
  ...previousConfirmedAssessment,
  honorAssessment: previousConfirmedAssessment.honorAssessment.replace(
    '21项团队荣誉60.70分、6条个人奖项6.50分、2条展示成就0分，总分67.20。',
    '21项团队荣誉60.70分、7条个人奖项7.50分、4条展示成就0分，总分68.20。'
  ),
  evaluationReason: previousConfirmedAssessment.evaluationReason
    .replace(
      '已确认荣誉均录入；1997年Apertura最佳射手、2021年IFFHS乌拉圭历史阵容B队及2012-13角球直接破门记录未完成原文核实，不录入、不因此扣减能力。',
      '已确认荣誉均录入；1997年Apertura最佳射手（9球）按阶段奖项补录；IFFHS乌拉圭历史最佳阵容替补名单与2012-13赛季Apertura至少两次角球直接破门按0分成就展示。IFFHS最初评选年存在2021/2022差异，年份留空并保留来源说明；不称首发一阵或首位、唯一角球纪录。'
    )
    .replace('临时清单继续保留。', '本次确认范围已完成，临时清单已清理。')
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
      assert.equal(before.uid, '707710');
      assert.equal(before.pa, 166);
      assert.equal(before.honorScore, 68.2);
      assert.equal(before.careers.length, 9);
      assert.equal(before.teamHonors.length, 21);
      assert.equal(before.awardRecipients.length, 7);
      assert.equal(before.honors.length, 4);
      assert.ok(before.paEvaluation);
      assert.equal(before.paEvaluation.initialPa, 166);
      for (const [key, value] of Object.entries(assessment)) {
        const current = before.paEvaluation[key as keyof typeof assessment];
        assert.ok(
          current === null ||
            current === value ||
            current === previousAssessment[key as keyof typeof previousAssessment] ||
            current ===
              previousConfirmedAssessment[key as keyof typeof previousConfirmedAssessment] ||
            (key === 'evidenceStatus' && current === 'UNREVIEWED'),
          `不覆盖其他评定：${key}`
        );
      }
      const service = new PlayersService(tx as unknown as PrismaService);
      const summary = await service.findHonorSummary({ keyword: '707710' });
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
      assert.deepEqual(await service.findHonorSummary({ keyword: '707710' }), summary);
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
