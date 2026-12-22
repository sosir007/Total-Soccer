import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf2gjs300ijknqccr7urjwa';
const uid = '9000000006';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));

const previousAssessment = {
  suggestedPa: 174,
  evidenceStatus: 'PARTIAL' as const,
  careerAssessment:
    '苏格兰历史代表性右后卫，凯尔特人长期主力与队长，1970年代至1980年代初具备世界级边后卫的攻守能力、速度、技术和持续性；17年凯尔特人一线队经历及460场联赛出场支持高档评定。国家队62场、两届世界杯和长期队长经历进一步证明其时代地位。',
  honorAssessment:
    '已录31条团队荣誉、54.1分，以及1条SFWA年度最佳球员、1.5分；另有5项仅展示成就。7次联赛、5次苏格兰杯和2次联赛杯是长期核心经历的结果，但不把奖杯数量机械换算为能力，也不把名人堂、MBE和历史阵容重复计分。',
  comparisonAssessment:
    '以梅西198、贝利197为总体标杆，并参考库内贾尔马·桑托斯181、安东尼奥·卡布里尼178、埃里克·尼尔森170和库尔特·哈姆林171，建议麦格雷恩处于170–179世界级档的上段，定为174。其俱乐部持续性和历史地位突出，但国际赛影响范围、个人奖项数量及跨顶级联赛证明少于更高档后卫，因此暂不进入178以上区间。',
  evaluationReason:
    '本轮确认团队荣誉、个人奖项和成就均已完成录入；早期3项冠军、2项少量出场联赛杯亚军及英国本土锦标赛按此前决定暂不计入本次已确认范围，不作为能力扣分。综合持续性、本人贡献、国家队经历和同位置标杆，保存建议PA174，状态为已评定、等待用户确认；正式PA仍为168，不新增PA调整记录。'
};

const assessment = {
  ...previousAssessment,
  suggestedPa: 168,
  evidenceStatus: 'VERIFIED' as const,
  careerAssessment: previousAssessment.careerAssessment.replace(
    '17年凯尔特人一线队经历及460场联赛出场支持高档评定。',
    '凯尔特人17年一线队经历及生涯460场联赛出场体现长期稳定贡献。'
  ),
  comparisonAssessment:
    '用户认为本轮174建议偏高，确认继续沿用既有生涯综合PA168，替代本轮174建议。保留其时代顶尖边后卫的历史评价，但不将单一时期的世界级表现直接等同于170以上生涯综合档，也不因补齐国内荣誉、名人堂或长期队长经历自动上调。原始评分只作参照，不求平均或改写来源。',
  evaluationReason:
    '用户确认维持现状：正式、建议及初始PA均为168，状态已确认，替代本轮未采用的174建议；不新增PA调整记录。31条团队荣誉、1条个人奖项、5条仅展示成就及总分55.6保持不变。早期3项冠军、2项少量出场联赛杯亚军及英国本土锦标赛仍按此前决定暂不计入本次已确认范围，不作为能力扣分；临时清单已删除。'
};

const include = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  nationalities: { orderBy: { countryId: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  const before = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
  assert.equal(before.uid, uid);
  assert.equal(before.chineseName, '丹尼·麦格雷恩');
  assert.equal(before.englishName, 'Danny McGrain');
  assert.equal(before.pa, 168);
  assert.ok(before.paEvaluation);
  assert.equal(before.paEvaluation.initialPa, 168);
  assert.ok(['PARTIAL', 'VERIFIED'].includes(before.paEvaluation.evidenceStatus));
  for (const key of Object.keys(assessment) as Array<keyof typeof assessment>)
    if (key !== 'evidenceStatus')
      assert.ok(
        before.paEvaluation[key] === previousAssessment[key] ||
          before.paEvaluation[key] === assessment[key],
        `不覆盖人工评定：${key}`
      );

  const service = new PlayersService(prisma);
  const baseline = (await service.findHonorSummary({ keyword: uid })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(baseline);
  assert.equal(baseline.teamHonorCount, 31);
  assert.equal(baseline.teamHonorScore, 54.1);
  assert.equal(baseline.awardCount, 1);
  assert.equal(baseline.personalAwardScore, 1.5);
  assert.equal(baseline.achievementScore, 0);
  assert.equal(baseline.totalScore, 55.6);
  assert.equal(before.careers.length, 3);
  assert.ok(
    before.careers
      .filter((row) => row.careerType === 'CLUB' && row.showInClubProfile)
      .every((row) => row.startSeason && row.endSeason)
  );
  assert.equal(before.teamHonors.length, 31);
  assert.ok(before.teamHonors.every((row) => row.careerId && row.status === 'CONFIRMED'));
  assert.equal(before.awardRecipients.length, 1);
  assert.equal(before.honors.length, 5);
  assert.ok(before.honors.every((row) => !row.isScoring && row.score === 0));
  if (validateOnly) {
    console.log('预检通过：用户确认168，原始评分、荣誉及调整记录不变。');
    return;
  }

  if (!verifyOnly)
    await service.updatePaEvaluation(playerId, { ...assessment, applySuggestedPa: true });

  const after = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
  assert.ok(after.paEvaluation);
  assert.equal(after.pa, 168);
  assert.equal(after.paEvaluation.suggestedPa, 168);
  assert.equal(after.paEvaluation.evidenceStatus, 'VERIFIED');
  assert.equal(after.paEvaluation.initialPa, 168);
  assert.deepEqual(after.paEvaluation, {
    ...before.paEvaluation,
    ...assessment,
    updatedAt: after.paEvaluation.updatedAt
  });
  assert.deepEqual({ ...after, paEvaluation: before.paEvaluation }, before);
  for (const key of Object.keys(assessment) as Array<keyof typeof assessment>)
    assert.equal(after.paEvaluation[key], assessment[key]);
  assert.deepEqual(after.paAdjustmentEntries, before.paAdjustmentEntries);
  assert.equal(after.teamHonors.length, 31);
  assert.equal(after.awardRecipients.length, 1);
  assert.equal(after.honors.length, 5);
  assert.deepEqual(
    (await service.findHonorSummary({ keyword: uid })).items.find((row) => row.id === playerId),
    baseline
  );
  const evaluated = (await service.findPaEvaluations({ keyword: uid })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(evaluated);
  assert.equal(evaluated.pa, 168);
  assert.equal(evaluated.evaluation?.suggestedPa, 168);
  assert.equal(evaluated.evaluation?.evidenceStatus, 'VERIFIED');
  const detail = await service.findOne(playerId);
  assert.equal(detail.pa, 168);
  assert.equal(detail.honorScore, 55.6);
  console.log(
    `${verifyOnly ? '回读' : '保存'}通过：正式、建议及初始PA均168，状态VERIFIED，荣誉总分55.6，未新增调整记录。`
  );
}

void runSeed(prisma, main);
