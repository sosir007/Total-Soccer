import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const verifyOnly = process.argv.includes('--verify-only');
const uid = '403445';
const assessment = {
  suggestedPa: 177,
  evidenceStatus: 'VERIFIED' as const,
  careerAssessment:
    '法国魔幻方阵中的技术型组织中场，控球、传递和进攻衔接突出，波尔多长期核心及队史纪录体现高水平持续性。以整个成年生涯综合能力评定，不把1982-1984的高峰直接当作生涯常态，也不按国家队场次或身体条件机械扣分。',
  honorAssessment:
    '已录15条团队荣誉63.19分、14条个人奖项18分、4条仅展示成就0分，总分81.19。1984欧洲杯冠军及最佳阵容、1982金球奖亚军、三次法国年度最佳球员体现个人贡献；队史纪录和同年奖项不重复折算能力，奖杯总分不直接换算PA。',
  comparisonAssessment:
    '以梅西198、贝利197为总体标杆，参考已确认雷东多178、杰拉德183、兰帕德183的生涯定位，建议吉雷瑟维持177的世界级档。与雷东多角色不同，吉雷瑟的持续性和组织能力有充分依据；相邻分值仅作项目校准，不意味着逐分可测或球员之间存在精确差距。',
  evaluationReason:
    '2026-12-10完成本轮确认范围录入后，用户最终确认沿用177，状态已确认；正式PA177及初始177不变，不新增调整记录。转世176、超钻石179、网站179为重要参考，豆包178-182、DP170-180、千问172-174、Gemini178-182、历史Codex179原样保留，元宝缺失不按零分。来源版本、巅峰或生涯口径未统一，不求平均、不取范围中点、不按票数决定。综合长期俱乐部核心及国家队表现，177合理，178也属可讨论的相邻值；不因荣誉补录自动上调，不因待核跨项目体育奖或非核心四强候选扣分。'
};
const snapshotInclude = {
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } },
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } }
};

async function main() {
  const players = await prisma.player.findMany({ where: { uid }, include: snapshotInclude });
  assert.equal(players.length, 1);
  const before = players[0];
  assert.equal(before.chineseName, '阿兰·吉雷瑟');
  assert.equal(before.pa, 177, '正式值已变，停止保存过时建议');
  assert.ok(before.paEvaluation);
  assert.equal(before.paEvaluation.initialPa, 177);
  assert.ok(['UNREVIEWED', 'PARTIAL', 'VERIFIED'].includes(before.paEvaluation.evidenceStatus));
  assert.ok([null, 177].includes(before.paEvaluation.suggestedPa));
  for (const key of Object.keys(assessment) as Array<keyof typeof assessment>) {
    if (key === 'evaluationReason' && before.paEvaluation.evidenceStatus === 'PARTIAL') {
      const previousReason = assessment.evaluationReason.replace(
        '用户最终确认沿用177，状态已确认',
        '建议沿用177，等待用户确认'
      );
      assert.ok(
        [previousReason, assessment.evaluationReason].includes(before.paEvaluation[key] ?? '')
      );
      continue;
    }
    if (key !== 'evidenceStatus' && before.paEvaluation[key] !== null)
      assert.equal(before.paEvaluation[key], assessment[key], '不覆盖人工维护的评定');
  }
  assert.equal(before.careers.length, 3);
  assert.equal(before.teamHonors.length, 15);
  assert.equal(before.awardRecipients.length, 14);
  assert.equal(before.honors.length, 4);
  const service = new PlayersService(prisma);
  const baseline = (await service.findHonorSummary({ keyword: uid })).items[0];
  assert.equal(baseline.teamHonorScore, 63.19);
  assert.equal(baseline.personalAwardScore, 18);
  assert.equal(baseline.achievementScore, 0);
  assert.equal(baseline.totalScore, 81.19);
  if (!verifyOnly)
    await service.updatePaEvaluation(before.id, { ...assessment, applySuggestedPa: true });
  const after = await prisma.player.findUniqueOrThrow({
    where: { id: before.id },
    include: snapshotInclude
  });
  assert.ok(after.paEvaluation);
  assert.deepEqual(after.paEvaluation, {
    ...before.paEvaluation,
    ...assessment,
    updatedAt: after.paEvaluation.updatedAt
  });
  assert.deepEqual({ ...after, paEvaluation: before.paEvaluation }, before);
  assert.deepEqual((await service.findHonorSummary({ keyword: uid })).items[0], baseline);
  const evaluated = (await service.findPaEvaluations({ keyword: uid })).items[0];
  assert.equal(evaluated.evaluation?.suggestedPa, 177);
  assert.equal(evaluated.evaluation?.evidenceStatus, 'VERIFIED');
  assert.equal(evaluated.pa, 177);
  console.log('回读通过：正式、建议及初始PA177，状态已确认；原始来源及调整记录未改。');
}

void runSeed(prisma, main);
