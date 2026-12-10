import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const uid = '41043757';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const previousAssessment = {
  suggestedPa: 178,
  evidenceStatus: 'PARTIAL' as const,
  careerAssessment:
    '顶级禁区射手，预判跑位、反越位、抢点和终结突出；莱斯特城、埃弗顿及热刺三个不同环境的金靴，以及巴萨和英格兰的重要贡献体现持续性。按整个成年生涯综合评定，不仅取1986世界杯高峰，也不将日本晚期伤病表现简单按零能力平均。',
  honorAssessment:
    '本轮已录15条团队荣誉（14条计分38分）、12类19条个人奖项33分、10条成就（1条计1分），总分72。1986世界杯金靴及最佳阵容、1986金球奖第二和1991世界足球先生第三体现个人高度；三次旧英甲金靴支持跨队持续性。组合折减及仅展示项目不等于能力不足，72分不直接换算PA，也不因团队冠军较少机械扣分。',
  comparisonAssessment:
    '以梅西198、贝利197为总体标杆，参考正式桑切斯180、希勒181、丹尼斯·劳182，建议莱因克尔178。其得分跑位及国家队大赛贡献突出；综合持球创造、组织参与及长期俱乐部核心表现，不直接照搬这些强项的巅峰高度。与吉雷瑟177、雷东多178的相邻值只是整体校准，不以位置或荣誉总分直接排序。',
  evaluationReason:
    '2026-12-10完成本轮确认范围后建议178，状态已评定、等待用户确认；正式及初始PA176不变，不新增录入列调整记录。转世186、超钻石180、网站173为玩家及网站参考，豆包176、DP175-182、元宝177-180、千问165-175、Gemini178、历史Codex178原样保留；来源版本与巅峰/潜力/生涯口径未统一，不求平均、不取范围中点。上调两分的依据是跨队终结持续性及国家队大赛贡献，并非荣誉补录自动加分。原核心评价中的队史世界杯射手王属历史描述，不作为未经核实的当前纪录；无红黄牌不额外提高竞技能力。'
};
const assessment = {
  ...previousAssessment,
  suggestedPa: 176,
  evidenceStatus: 'VERIFIED' as const,
  comparisonAssessment:
    '以梅西198、贝利197为总体标杆，用户最终确认莱因克尔沿用176，定位世界级射手。其跑位、终结及国家队大赛贡献突出，但不以1986单届高峰或单一射手能力代表整个生涯；参考桑切斯180、希勒181、丹尼斯·劳182，保持项目内既有尺度，不因奖杯数量或荣誉72分直接排序。',
  evaluationReason:
    '2026-12-10用户最终确认继续保持176，替代本轮最初178的建议；正式、建议及初始PA均176，状态已确认，不新增调整记录。转世186、超钻石180、网站173、豆包176、DP175-182、元宝177-180、千问165-175、Gemini178及历史Codex178原样保留，来源版本和巅峰/潜力/生涯口径未统一，不求平均或取区间中点。176仍是合理的世界级定位，不因本轮荣誉补齐自动上调；原核心评价中的世界杯射手王按历史描述理解，无红黄牌不额外提高竞技能力。'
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
  assert.equal(before.chineseName, '加里·莱因克尔');
  assert.equal(before.pa, 176, '正式值已变，停止保存过时建议');
  assert.ok(before.paEvaluation);
  assert.equal(before.paEvaluation.initialPa, 176);
  assert.ok(
    ['UNREVIEWED', 'PARTIAL', 'VERIFIED'].includes(before.paEvaluation.evidenceStatus),
    '未知评定状态'
  );
  for (const key of Object.keys(assessment) as Array<keyof typeof assessment>)
    if (key !== 'evidenceStatus' && before.paEvaluation[key] !== null)
      assert.ok(
        before.paEvaluation[key] === previousAssessment[key] ||
          before.paEvaluation[key] === assessment[key],
        '不覆盖其他人工评定'
      );
  if (before.paEvaluation.evidenceStatus === 'VERIFIED')
    assert.equal(before.paEvaluation.suggestedPa, 176, '不覆盖其他已确认值');
  assert.equal(before.careers.length, 6);
  assert.equal(before.teamHonors.length, 15);
  assert.equal(before.awardRecipients.length, 19);
  assert.equal(before.honors.length, 10);
  const service = new PlayersService(prisma);
  const baseline = (await service.findHonorSummary({ keyword: uid })).items[0];
  assert.equal(baseline.teamHonorScore, 38);
  assert.equal(baseline.personalAwardScore, 33);
  assert.equal(baseline.achievementScore, 1);
  assert.equal(baseline.totalScore, 72);
  if (validateOnly) {
    console.log('预检通过：确认沿用PA176，荣誉72分不变，不新增调整记录。');
    return;
  }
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
  assert.deepEqual(
    { ...after, paEvaluation: before.paEvaluation },
    before,
    '原始评分、PA、调整记录和荣誉不得改变'
  );
  assert.deepEqual((await service.findHonorSummary({ keyword: uid })).items[0], baseline);
  const evaluated = (await service.findPaEvaluations({ keyword: uid })).items[0];
  assert.equal(evaluated.evaluation?.suggestedPa, 176);
  assert.equal(evaluated.evaluation?.evidenceStatus, 'VERIFIED');
  assert.equal(evaluated.pa, 176);
  console.log('回读通过：正式、建议及初始PA均176，已确认；原始参考、调整记录与荣誉72分不变。');
}

void runSeed(prisma, main);
