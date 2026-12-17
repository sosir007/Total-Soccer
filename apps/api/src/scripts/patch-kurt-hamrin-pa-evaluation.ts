import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hdr00cmknm1eumjhnrt';
const keyword = 'Kurt Hamrin';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
const previousAssessment = {
  suggestedPa: 175,
  evidenceStatus: 'PARTIAL' as const,
  careerAssessment:
    '世界级得分型右边锋，盘带突破、无球切入和终结兼具；佛罗伦萨长期进攻核心及晚期米兰欧战表现体现持续贡献。沿用已确认佛罗伦萨358场203球、瑞典32场17球的统计范围，综合整个成年生涯，不只取1958世界杯高峰，也不机械平均晚期低级别经历。',
  honorAssessment:
    '本轮20条团队荣誉中19条计86.9分，10条个人奖项13分，8条成就均仅展示0分，总分99.9。1958世界杯亚军及本人4球、优胜者杯最佳射手、六次报刊位置阵容和两家俱乐部的欧战贡献支持世界级定位；冠军、进球和由同一表现产生的奖项不重复折算PA。',
  comparisonAssessment:
    '以梅西198、贝利197为总体标杆，参考当前莱因克尔176、吉雷瑟177及卡雷卡172，建议哈姆林175，位于世界级档。其得分型边锋特点和意甲长期高水平产出支持高于现171的建议，但不因奖杯较多就高于其他角色球员，也不以历史AI179或182直接推至180以上；相邻分值只作项目尺度校准。',
  evaluationReason:
    '2026-12-17本轮确认范围录入完成，建议175等待用户确认；正式与初始PA171不变，不新增调整记录或批次。转世175、超钻石171、网站170为既有参考，豆包174、DP165-175、元宝169-173、千问176-184、Gemini182及历史Codex179原样保留；来源版本与巅峰、潜力、生涯口径未统一，不求平均、不取区间中点、不按票数决定。建议上调依据是长期顶级联赛能力、持续性和本人实际贡献，不是99.9分换算PA。旧核心定评中的意甲历史外籍射手王只作历史语境，不视为当前仍保持的纪录；未核杯赛参与及历史阵容不补造，也不据此扣减能力。'
};
const assessment = {
  ...previousAssessment,
  suggestedPa: 171,
  evidenceStatus: 'VERIFIED' as const,
  comparisonAssessment:
    '以梅西198、贝利197为总体标杆，用户最终确认哈姆林沿用171，定位世界级得分型右边锋。佛罗伦萨长期核心、意甲持续产出及国家队大赛贡献支持该定位；参考莱因克尔176、吉雷瑟177和卡雷卡172的项目尺度，不按奖杯数量或进球总数机械排序，也不将相邻分值理解为精确可测的能力差距。',
  evaluationReason:
    '2026-12-17用户最终确认继续维持171，替代本轮最初175建议；正式、建议及初始PA均171，状态已确认，不新增调整记录或批次。转世175、超钻石171、网站170、豆包174、DP165-175、元宝169-173、千问176-184、Gemini182及历史Codex179原样保留；来源版本与巅峰、潜力、生涯口径未统一，不求平均、不取区间中点、不按票数决定。171仍为世界级定位，不因补齐荣誉自动上调，99.9分不是PA公式。旧核心定评中的意甲历史外籍射手王只作历史语境，不视为当前纪录；未核杯赛参与及历史阵容不补造，也不据此扣减能力。'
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
  assert.equal(before.uid, '93026448');
  assert.equal(before.englishName, keyword);
  assert.equal(before.pa, 171, '正式值已变化，不保存旧建议');
  assert.ok(before.paEvaluation);
  assert.equal(before.paEvaluation.initialPa, 171);
  assert.ok(['UNREVIEWED', 'PARTIAL', 'VERIFIED'].includes(before.paEvaluation.evidenceStatus));
  for (const key of Object.keys(assessment) as Array<keyof typeof assessment>)
    if (key !== 'evidenceStatus' && before.paEvaluation[key] !== null)
      assert.ok(
        before.paEvaluation[key] === previousAssessment[key] ||
          before.paEvaluation[key] === assessment[key],
        '不覆盖其他人工建议'
      );
  if (before.paEvaluation.evidenceStatus === 'VERIFIED')
    assert.equal(before.paEvaluation.suggestedPa, 171, '不覆盖其他已确认值');
  assert.equal(before.careers.length, 8);
  const clubCareers = before.careers.filter((row) => row.careerType === 'CLUB');
  assert.equal(clubCareers.length, 7);
  assert.ok(clubCareers.every((row) => row.startSeason && row.endSeason));
  assert.equal(clubCareers.filter((row) => row.isRepresentative).length, 1);
  assert.equal(clubCareers.filter((row) => row.isLegend).length, 1);
  assert.equal(before.teamHonors.length, 20);
  assert.ok(before.teamHonors.every((row) => row.careerId && row.status === 'CONFIRMED'));
  assert.equal(before.awardRecipients.length, 10);
  assert.equal(before.honors.length, 8);
  assert.ok(before.honors.every((row) => !row.isScoring && row.score === 0));
  const service = new PlayersService(prisma);
  const baseline = (await service.findHonorSummary({ keyword })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(baseline);
  assert.equal(baseline.totalScore, 99.9);
  assert.equal(baseline.teamHonorScore, 86.9);
  assert.equal(baseline.personalAwardScore, 13);
  assert.equal(baseline.achievementScore, 0);
  if (validateOnly) {
    console.log('预检通过：确认沿用171，原始评分和全部荣誉不改。');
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
  assert.deepEqual({ ...after, paEvaluation: before.paEvaluation }, before);
  assert.deepEqual(
    (await service.findHonorSummary({ keyword })).items.find((row) => row.id === playerId),
    baseline
  );
  const row = (await service.findPaEvaluations({ keyword })).items.find(
    (item) => item.id === playerId
  );
  assert.ok(row);
  assert.equal(row.pa, 171);
  assert.equal(row.evaluation?.suggestedPa, 171);
  assert.equal(row.evaluation?.evidenceStatus, 'VERIFIED');
  console.log('回读通过：正式、建议及初始171，已确认；荣誉99.9分及调整记录不变。');
}

void runSeed(prisma, main);
