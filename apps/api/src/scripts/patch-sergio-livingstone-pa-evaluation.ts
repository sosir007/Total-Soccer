import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hc000ayknm12mm49rk7';
const verifyOnly = process.argv.includes('--verify-only');
const previousAssessment = {
  suggestedPa: 165,
  evidenceStatus: 'PARTIAL' as const,
  careerAssessment:
    '智利早期代表性门将，长期效力天主教大学并担任国家队主力，六届南美锦标赛累计34场、1950世界杯队长经历体现持续性与领袖作用。跨时代评价应结合当时比赛环境，不把现代技术指标缺失当作能力不足。',
  honorAssessment:
    '7项团队荣誉12.90分、1项个人奖项1.15分、3条0分成就，总分14.05。1941南美锦标赛最佳球员、两次智利顶级联赛冠军和IFFHS世纪南美门将第9支持个人高度；荣誉计分受早期赛制影响，不直接换算PA，队长和出场里程碑不重复计算能力。',
  comparisonAssessment:
    '以梅西198、贝利197为整体标杆，综合同位置和时代条件建议维持165。尊重其智利历史地位和长期主力贡献，目前证据不足以支持170以上的生涯档位；不因低荣誉分或缺完整俱乐部统计降分，也不按来源范围平均定值。',
  evaluationReason:
    '本轮建议生涯综合PA维持165，保存为已评定，待用户确认；正式及初始165不变，不新增调整记录。超钻石176、DP160-170、元宝150-160、千问155-160、历史Codex164及其他来源空值原样保留；来源口径及版本未统一，不当作独立同口径投票。已确认的7项团队荣誉、1项奖项及3项成就全部录入。1958智利杯亚军仍缺本人参赛证据，不能断言未获奖，临时清单继续保留；历史Serie B按用户长期约定整项排除。1941联赛最佳门将、1943阿根廷第二佳门将、1948和1949最少失球未确认为独立正式奖，不扩录。官方回顾中675场、2006评选年和1954退役等口径未完整核实，不覆盖已确认经历。'
};
const previousConfirmedAssessment = {
  ...previousAssessment,
  evidenceStatus: 'VERIFIED' as const,
  evaluationReason: previousAssessment.evaluationReason.replace(
    '本轮建议生涯综合PA维持165，保存为已评定，待用户确认；',
    '用户确认生涯综合PA维持165，状态已确认；'
  )
};
const assessment = {
  ...previousConfirmedAssessment,
  honorAssessment: previousConfirmedAssessment.honorAssessment.replace(
    '7项团队荣誉12.90分、1项个人奖项1.15分、3条0分成就，总分14.05。',
    '8项团队荣誉13.65分、1项个人奖项1.15分、3条0分成就，总分14.80。'
  ),
  evaluationReason: previousConfirmedAssessment.evaluationReason.replace(
    '已确认的7项团队荣誉、1项奖项及3项成就全部录入。1958智利杯亚军仍缺本人参赛证据，不能断言未获奖，临时清单继续保留；',
    '已确认的8项团队荣誉、1项奖项及3项成就全部录入。1958智利杯亚军已依据决赛首发名单补录，保留二手转引及原报未直接核验的来源说明；本次确认范围已完成，临时清单已清理；'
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
      assert.equal(before.uid, '41006304');
      assert.equal(before.pa, 165);
      assert.equal(before.honorScore, 14.8);
      assert.equal(before.careers.length, 6);
      assert.equal(before.teamHonors.length, 8);
      assert.equal(before.awardRecipients.length, 1);
      assert.equal(before.honors.length, 3);
      assert.ok(before.paEvaluation);
      assert.equal(before.paEvaluation.initialPa, 165);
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
      const summary = await service.findHonorSummary({ keyword: '41006304' });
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
      assert.deepEqual(await service.findHonorSummary({ keyword: '41006304' }), summary);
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
