import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbm00aiknm1pnf729y4';
const keyword = '8075';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
const previousAssessment = {
  suggestedPa: 171,
  evidenceStatus: 'PARTIAL' as const,
  careerAssessment:
    '世界级全能前锋，技术、速度、身体对抗和前场配合兼备。马赛法甲23球及欧冠6球的高峰、拉齐奥两段贡献和米德尔斯堡首季12球，体现跨联赛适应能力；反复伤病、终结稳定性和连续高产赛季较少限制进一步上调，按整个成年生涯评定。',
  honorAssessment:
    '已录15项团队荣誉（8冠4亚3季）71.45分、6条个人奖项7.30分、6条仅展示成就0分，总78.75。1993法甲最佳射手、Onze银奖和金球第四支持个人高度；马赛欧冠及尤文、拉齐奥意甲冠军按本人实际角色理解，同年Onze阵容组合0分，不重复折算同一种表现。1998世界杯因伤缺席，不计季军。',
  comparisonAssessment:
    '以梅西198、贝利197为整体标杆，参考当前卡雷卡172、潘采夫171、马杰尔170和瓦德尔169，建议博克希奇171，定位世界级全能前锋。其持球冲击与配合能力、欧洲高水平赛事贡献支持在原169上小幅调整；持续终结与国家队决赛圈影响力不及更高档代表，不按荣誉总分直接排序，相同分值允许并列。',
  evaluationReason:
    '2026-12-24本轮已确认范围录入完成，保存生涯综合建议171、已评定待用户确认；正式及初始169保持，不新增PA调整记录或批次。转世172、超钻石168、豆包172、DP165-175、元宝160-170及历史Codex169原样保留，网站、千问和Gemini缺失不按零分。来源版本及巅峰/潜力/生涯口径未统一，不求平均、不取区间中点。建议上调2分基于技术、身体与配合兼备及跨联赛实际贡献，1993个人认可作旁证，不是荣誉补齐自动加分或单季高峰定值。此前暂缓的1998-99意甲亚军、1993-94法甲亚军及三项超级杯仍保留归属缺口，不因未录候选扣减能力；国家勋章、国家历史B队和媒体外援排名仅展示，不转为竞技能力加分。'
};
const assessment = {
  ...previousAssessment,
  suggestedPa: 169,
  evidenceStatus: 'VERIFIED' as const,
  careerAssessment:
    '高水平全能前锋，技术、速度、身体对抗和前场配合兼备。马赛法甲23球及欧冠6球的高峰、拉齐奥两段贡献和米德尔斯堡首季12球体现跨联赛适应能力；综合反复伤病、终结稳定性与持续贡献，按用户最终决定维持169，不因补齐荣誉自动上调。',
  comparisonAssessment:
    '以梅西198、贝利197为整体标杆，参考当前卡雷卡172、潘采夫171、马杰尔170和瓦德尔169校准尺度；用户最终确认博克希奇维持169，替代本轮171建议。认可其持球冲击、配合能力和欧洲高水平赛事贡献，综合持续性与稳定性沿用原值；相邻分值属于项目主观校准，不按荣誉总分直接排序。',
  evaluationReason:
    '2026-12-24用户最终确认维持169，正式、建议及初始PA均169，状态已确认，替代本轮最初171建议，不新增PA调整记录或批次。转世172、超钻石168、豆包172、DP165-175、元宝160-170及历史Codex169原样保留，网站、千问和Gemini缺失不按零分；来源版本及巅峰/潜力/生涯口径未统一，不求平均或区间中点。认可其全能前锋能力和跨联赛贡献，综合伤病、终结稳定性及长期表现维持169；荣誉78.75分不直接换算PA。此前暂缓的1998-99意甲亚军、1993-94法甲亚军及三项超级杯仍保留归属缺口，不因未录候选扣减能力；国家勋章、国家历史B队和媒体外援排名仅展示。'
};
const include = {
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } },
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  nationalities: { orderBy: { countryId: 'asc' as const } }
};

async function main() {
  const before = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
  assert.equal(before.uid, keyword);
  assert.equal(before.chineseName, '阿伦·博克希奇');
  assert.equal(before.englishName, 'Alen Bokšić');
  assert.equal(before.pa, 169, '正式PA已变化，停止保存过时结论');
  assert.ok(before.paEvaluation);
  assert.equal(before.paEvaluation.initialPa, 169);
  assert.ok(['UNREVIEWED', 'PARTIAL', 'VERIFIED'].includes(before.paEvaluation.evidenceStatus));
  if (before.paEvaluation.evidenceStatus === 'VERIFIED')
    assert.equal(before.paEvaluation.suggestedPa, 169, '不覆盖其他已确认值');
  for (const key of Object.keys(assessment) as Array<keyof typeof assessment>)
    if (key !== 'evidenceStatus' && before.paEvaluation[key] !== null)
      assert.ok(
        before.paEvaluation[key] === previousAssessment[key] ||
          before.paEvaluation[key] === assessment[key],
        `不覆盖其他人工评定：${key}`
      );
  assert.equal(before.careers.length, 8);
  assert.ok(
    before.careers
      .filter((row) => row.careerType === 'CLUB' && row.showInClubProfile)
      .every((row) => row.startSeason && row.endSeason)
  );
  assert.equal(before.teamHonors.length, 15);
  assert.ok(
    before.teamHonors.every((row) => row.careerId && row.status === 'CONFIRMED' && row.isScoring)
  );
  assert.equal(before.awardRecipients.length, 6);
  assert.equal(before.honors.length, 6);
  assert.ok(before.honors.every((row) => !row.isScoring && row.score === 0));
  const batches = await prisma.playerPaAdjustmentBatch.findMany({ orderBy: { id: 'asc' } });
  const service = new PlayersService(prisma);
  const baseline = (await service.findHonorSummary({ keyword })).items.find(
    (row) => row.id === playerId
  );
  const listBefore = (await service.findHonorListSummary({ keyword })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(baseline && listBefore);
  assert.equal(baseline.teamHonorScore, 71.45);
  assert.equal(baseline.personalAwardScore, 7.3);
  assert.equal(baseline.achievementScore, 0);
  assert.equal(baseline.totalScore, 78.75);
  if (validateOnly) {
    console.log('预检通过：确认维持169，原始参考、荣誉及调整记录不变。');
    return;
  }
  if (!verifyOnly) {
    assert.deepEqual(
      await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include }),
      before
    );
    await service.updatePaEvaluation(playerId, { ...assessment, applySuggestedPa: true });
  }
  const after = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
  assert.ok(after.paEvaluation);
  assert.deepEqual(after.paEvaluation, {
    ...before.paEvaluation,
    ...assessment,
    updatedAt: after.paEvaluation.updatedAt
  });
  assert.deepEqual(
    { ...after, paEvaluation: before.paEvaluation },
    before,
    '只确认评定，正式PA、初始值、原始评分、经历、荣誉及调整记录不变'
  );
  assert.deepEqual(
    await prisma.playerPaAdjustmentBatch.findMany({ orderBy: { id: 'asc' } }),
    batches
  );
  assert.deepEqual(
    (await service.findHonorSummary({ keyword })).items.find((row) => row.id === playerId),
    baseline
  );
  assert.deepEqual(
    (await service.findHonorListSummary({ keyword })).items.find((row) => row.id === playerId),
    listBefore
  );
  const evaluated = (await service.findPaEvaluations({ keyword })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(evaluated);
  assert.equal(evaluated.pa, 169);
  assert.equal(evaluated.evaluation?.suggestedPa, 169);
  assert.equal(evaluated.evaluation?.evidenceStatus, 'VERIFIED');
  const detail = await service.findOne(playerId);
  assert.equal(detail.honorScore, 78.75);
  assert.equal(detail.teamHonors.length, 15);
  assert.equal(detail.personalHonors.length, 6);
  assert.equal(detail.honors.length, 6);
  const adjusted = (await service.findPaAdjustments({ keyword })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(adjusted);
  assert.equal(adjusted.initialPa, 169);
  assert.equal(adjusted.values.input, 169);
  console.log(
    '回读通过：正式、建议及初始PA169、已确认，录入列169；78.75荣誉分及原始参考、调整记录不变。'
  );
}

void runSeed(prisma, main);
