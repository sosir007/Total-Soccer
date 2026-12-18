import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf2gjrw00ibknqcr5fyzoze';
const keyword = 'Erik Nilsson';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
const previousAssessment = {
  suggestedPa: 170,
  evidenceStatus: 'PARTIAL' as const,
  careerAssessment:
    '世界级防守型左后卫，马尔默长期后防核心，瑞典57次出场中37次任队长，体现持续贡献与防线领导力。按整个成年生涯综合评定，不因早期后卫个人奖项机会少或没有海外经历而机械扣分，也不把一次大赛高峰代表全部生涯。',
  honorAssessment:
    '本轮19条团队荣誉60.7分、2条个人奖项8分、3条仅展示成就0分，总68.7。1950世界杯队长及最佳阵容、瑞典足球先生和两届奥运奖牌支持世界级定位；1948奥运夺冠队长不是本人，1949-50联赛奖牌及1953杯赛参与分歧保留，不把用户采用的冠军数当全部个人资格已核实，也不重复折算PA。',
  comparisonAssessment:
    '以梅西198、贝利197为总体标杆，参照当前罗塞塔175、卡布里尼178及法切蒂184，建议尼尔森维持170，属于世界级档。长期防守核心与国家队大赛表现已获认可，现有生涯证据不支持推至更高档；相邻分值只作角色和生涯贡献的项目校准，不按奖杯数或年代机械排序。',
  evaluationReason:
    '2026-12-17本轮用户确认范围录入完成，建议维持170，等待用户确认；正式与初始PA170不变，不新增调整记录或批次。转世171、豆包162、DP165-175、元宝160-165、千问168-172、Gemini170-174及历史Codex170原样保留；超钻石、网站缺失不按零分，来源版本及巅峰/潜力/生涯口径未统一，不求平均、不取区间中点、不按票数决定。68.7荣誉分不是PA公式。经历沿用用户确认马尔默326/2及瑞典57/0，不将更广范围约600场作为正式统计；未核候选不作为能力扣分。旧核心定评的奥运金牌队长不作为依据：1948队长为Birger Rosengren，尼尔森为1950世界杯队长；按用户此前边界不自动改原字段。'
};
const assessment = {
  ...previousAssessment,
  evidenceStatus: 'VERIFIED' as const,
  comparisonAssessment:
    '以梅西198、贝利197为总体标杆，用户确认尼尔森维持170，属于世界级档。参照罗塞塔175、卡布里尼178及法切蒂184，认可其长期防守核心与国家队大赛表现，不因补齐荣誉自动上调；相邻分值只作角色和生涯贡献的项目校准，不按奖杯数或年代机械排序。',
  evaluationReason:
    '2026-12-18用户确认维持170，正式、建议及初始PA均170，状态已确认，不新增调整记录或批次。转世171、豆包162、DP165-175、元宝160-165、千问168-172、Gemini170-174及历史Codex170原样保留；超钻石、网站缺失不按零分，来源版本及巅峰/潜力/生涯口径未统一，不求平均、不取区间中点、不按票数决定。68.7荣誉分不是PA公式。经历沿用用户确认马尔默326/2及瑞典57/0，不将更广范围约600场作为正式统计；未核候选不作为能力扣分。旧核心定评的奥运金牌队长不作为依据：1948队长为Birger Rosengren，尼尔森为1950世界杯队长；按用户此前边界不自动改原字段。'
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
  assert.equal(before.uid, '9000000005');
  assert.equal(before.englishName, keyword);
  assert.equal(before.pa, 170, '正式值已变化，不保存旧建议');
  assert.ok(before.paEvaluation);
  assert.equal(before.paEvaluation.initialPa, 170);
  assert.ok(['UNREVIEWED', 'PARTIAL', 'VERIFIED'].includes(before.paEvaluation.evidenceStatus));
  for (const key of Object.keys(assessment) as Array<keyof typeof assessment>)
    if (key !== 'evidenceStatus' && before.paEvaluation[key] !== null)
      assert.ok(
        before.paEvaluation[key] === previousAssessment[key] ||
          before.paEvaluation[key] === assessment[key],
        '不覆盖其他人工建议'
      );
  if (before.paEvaluation.evidenceStatus === 'VERIFIED')
    assert.equal(before.paEvaluation.suggestedPa, 170, '不覆盖其他已确认值');
  assert.equal(before.careers.length, 2);
  const clubCareers = before.careers.filter((row) => row.careerType === 'CLUB');
  assert.equal(clubCareers.length, 1);
  assert.equal(clubCareers[0].startSeason, '1934-35');
  assert.equal(clubCareers[0].endSeason, '1952-53');
  assert.ok(clubCareers[0].isLegend && clubCareers[0].isRepresentative);
  assert.equal(before.teamHonors.length, 19);
  assert.ok(before.teamHonors.every((row) => row.careerId && row.status === 'CONFIRMED'));
  assert.equal(before.awardRecipients.length, 2);
  assert.equal(before.honors.length, 3);
  assert.ok(before.honors.every((row) => !row.isScoring && row.score === 0));
  const service = new PlayersService(prisma);
  const baseline = (await service.findHonorSummary({ keyword })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(baseline);
  assert.equal(baseline.teamHonorScore, 60.7);
  assert.equal(baseline.personalAwardScore, 8);
  assert.equal(baseline.achievementScore, 0);
  assert.equal(baseline.totalScore, 68.7);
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
  assert.deepEqual({ ...after, paEvaluation: before.paEvaluation }, before);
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
  console.log('回读通过：正式、建议及初始170，已确认；68.7荣誉分和调整记录不变。');
}

void runSeed(prisma, main);
