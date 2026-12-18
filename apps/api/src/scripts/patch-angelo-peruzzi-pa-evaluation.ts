import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbd00aaknm1egfx9eik';
const keyword = 'Angelo Peruzzi';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
const assessment = {
  suggestedPa: 170,
  evidenceStatus: 'VERIFIED' as const,
  careerAssessment:
    '世界级门将，尤文主力时期的反应扑救、门线能力及欧冠决赛表现，以及拉齐奥时期的持续贡献支持170。按整个成年生涯评定，不把一次决赛高峰等同于全部生涯，也不因国家队长期竞争替补角色机械扣分。',
  honorAssessment:
    '已录26条团队荣誉135.6分、7条个人奖项14分、3条仅展示成就0分，总149.6。三次AIC意甲最佳门将、1997年IFFHS世界门将第二名及尤文欧冠主力贡献是重要依据；2006世界杯按正式名单计32分，但本人决赛圈0出场，不当作主力夺冠表现重复提高能力评级。',
  comparisonAssessment:
    '以梅西198、贝利197为总体标杆，参照当前已确认门将普法夫179、格雷格174，佩鲁济维持世界级档170。认可其长期顶级联赛表现及俱乐部高峰；不同球员的大赛贡献和历史定位分别比较，分差属于本项目主观校准，不由奖杯数量、年代或荣誉总分自动换算。',
  evaluationReason:
    '2026-12-18用户确认维持170，正式、建议及初始PA均170，状态已确认，不新增调整记录或批次。转世172、超钻石169、网站162、豆包177、DP165-175、元宝168-178及历史Codex170原样保留；缺失来源不按零分，来源版本及巅峰/潜力/生涯口径未统一，不取平均、不取区间中点。149.6荣誉分不是PA公式。用户明确不录1992年U21欧青赛冠军；CONI金项圈等未核候选不作为能力扣分。不改旧核心定评、定位描述、球队贡献或经历统计。'
};
const snapshotInclude = {
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } },
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  nationalities: { orderBy: { countryId: 'asc' as const } }
};

async function main() {
  const before = await prisma.player.findUniqueOrThrow({
    where: { id: playerId },
    include: snapshotInclude
  });
  assert.equal(before.uid, '41043784');
  assert.equal(before.chineseName, '安吉洛·佩鲁济');
  assert.equal(before.englishName, keyword);
  assert.equal(before.pa, 170, '正式值已变化，不保存旧建议');
  assert.ok(before.paEvaluation);
  assert.equal(before.paEvaluation.initialPa, 170);
  for (const key of Object.keys(assessment) as Array<keyof typeof assessment>)
    if (key !== 'evidenceStatus' && before.paEvaluation[key] !== null)
      assert.equal(before.paEvaluation[key], assessment[key], '不覆盖其他人工建议');
  if (before.paEvaluation.evidenceStatus === 'VERIFIED')
    assert.equal(before.paEvaluation.suggestedPa, 170, '不覆盖其他已确认值');
  assert.equal(before.careers.length, 7);
  assert.equal(before.teamHonors.length, 26);
  assert.ok(before.teamHonors.every((row) => row.careerId && row.status === 'CONFIRMED'));
  assert.equal(before.awardRecipients.length, 7);
  assert.equal(before.honors.length, 3);
  assert.ok(before.honors.every((row) => !row.isScoring && row.score === 0));
  const service = new PlayersService(prisma);
  const baseline = (await service.findHonorSummary({ keyword })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(baseline);
  assert.equal(baseline.teamHonorScore, 135.6);
  assert.equal(baseline.personalAwardScore, 14);
  assert.equal(baseline.achievementScore, 0);
  assert.equal(baseline.totalScore, 149.6);
  if (validateOnly) {
    console.log('预检通过：确认维持170，原始参考及荣誉不改。');
    return;
  }
  if (!verifyOnly)
    await service.updatePaEvaluation(playerId, { ...assessment, applySuggestedPa: true });
  const after = await prisma.player.findUniqueOrThrow({
    where: { id: playerId },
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
    '仅维护评定，不改原始评分、经历、荣誉、正式PA或调整记录'
  );
  assert.deepEqual(
    (await service.findHonorSummary({ keyword })).items.find((row) => row.id === playerId),
    baseline
  );
  const row = (await service.findPaEvaluations({ keyword })).items.find(
    (item) => item.id === playerId
  );
  assert.ok(row);
  assert.equal(row.pa, 170);
  assert.equal(row.evaluation?.suggestedPa, 170);
  assert.equal(row.evaluation?.evidenceStatus, 'VERIFIED');
  console.log('回读通过：正式、建议及初始170，已确认；149.6荣誉分、原始来源和调整记录不变。');
}

void runSeed(prisma, main);
