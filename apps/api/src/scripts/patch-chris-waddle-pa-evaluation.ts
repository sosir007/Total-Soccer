import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbo00akknm1gyccxi3u';
const keyword = '41048766';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
const previousAssessment = {
  suggestedPa: 171,
  evidenceStatus: 'PARTIAL' as const,
  careerAssessment:
    '世界级技术型边锋，盘带摆脱、传中和进攻创造力突出；纽卡斯尔、热刺、马赛及谢菲尔德星期三的长期贡献支持其生涯持续性。马赛时期三连冠与1993年回英格兰获FWA足球先生体现跨联赛适应和高水平延续；综合整个成年生涯，不仅取1990世界杯高峰，也不把晚期低级别经历机械平均。',
  honorAssessment:
    '已确认11项团队荣誉（3冠5亚2季1殿）42.57分、7条个人奖项11分、5条仅展示成就0分，总53.57。1991Onze银奖不是金球奖第二；同年Onze阵容组合计0分，不重复体现同一表现。法甲三冠、欧冠亚军、世界杯殿军及FWA奖支持世界级定位，荣誉总分不直接换算PA。',
  comparisonAssessment:
    '以梅西198、贝利197为总体标杆，参照当前哈姆林171、德贾明哈170及吉雷瑟177，建议瓦德尔171，进入世界级档。认可其创造力、跨联赛表现与持续贡献，同时不推至180以上的超级球星档；不同进攻角色和相邻分值仅作项目尺度校准，不凭奖杯数或得分数据机械排序。',
  evaluationReason:
    '本轮用户确认范围录入已完成，保存建议171、已评定待确认（PARTIAL）；正式及初始169保持，不新增PA调整记录或批次。既有参考转世179、超钻石170、DP165-175、元宝165-172、千问170、Gemini172-176及历史Codex170原样保留，网站和豆包空值不按零分。来源版本及巅峰/潜力/生涯口径未统一，不求平均、不取区间中点、不伪造新来源分。劳斯杯赛事和两项马赛历史评选尚未录入，热刺队内奖按决定不录，不因这些非核心候选扣分。原定位文字中的金球奖竞争者不作为已获金球奖依据；不改旧评语、身体数据或其他基础资料，未要求的全面基础资料复核不属于本次收尾。'
};
const assessment = {
  ...previousAssessment,
  suggestedPa: 169,
  evidenceStatus: 'VERIFIED' as const,
  careerAssessment:
    '高水平技术型边锋，盘带摆脱、传中和进攻创造力突出；纽卡斯尔、热刺、马赛及谢菲尔德星期三的长期贡献支持其生涯持续性。马赛时期三连冠与1993年回英格兰获FWA足球先生体现跨联赛适应和高水平延续；按用户最终决定维持169，不因荣誉补齐自动上调，也不把晚期低级别经历机械平均。',
  honorAssessment:
    '已确认11项团队荣誉（3冠5亚2季1殿）42.57分、7条个人奖项11分、5条仅展示成就0分，总53.57。1991Onze银奖不是金球奖第二，同年Onze阵容组合计0分。法甲三冠、欧冠亚军、世界杯殿军及FWA奖体现本人贡献，但荣誉总分不直接换算PA。',
  comparisonAssessment:
    '以梅西198、贝利197为总体标杆，参照当前哈姆林171、德贾明哈170及吉雷瑟177校准项目尺度；用户最终确认维持169，替代本轮最初171建议。认可其创造力、跨联赛表现与持续贡献，不为补齐荣誉强行上调，不将相邻分值理解为精确可测的能力差距。',
  evaluationReason:
    '用户最终确认先维持不变，正式、建议及初始PA均169，状态已确认（VERIFIED），不新增PA调整记录或批次。本轮最初171建议不再作为待采用值。既有转世179、超钻石170、DP165-175、元宝165-172、千问170、Gemini172-176及历史Codex170原样保留，网站和豆包空值不按零分；来源版本及巅峰/潜力/生涯口径未统一，不求平均、不取区间中点。劳斯杯赛事和两项马赛历史评选尚未录入，热刺队内奖按决定不录，不因非核心候选扣分。53.57荣誉分、经历、基础资料和原始来源均不变。'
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
  assert.equal(before.englishName, 'Chris Waddle');
  assert.equal(before.pa, 169, '正式值已变化，不保存旧建议');
  assert.ok(before.paEvaluation);
  assert.equal(before.paEvaluation.initialPa, 169);
  if (before.paEvaluation.evidenceStatus === 'VERIFIED')
    assert.equal(before.paEvaluation.suggestedPa, 169, '不覆盖其他已确认值');
  for (const key of Object.keys(assessment) as Array<keyof typeof assessment>)
    if (key !== 'evidenceStatus' && before.paEvaluation[key] !== null)
      assert.ok(
        before.paEvaluation[key] === previousAssessment[key] ||
          before.paEvaluation[key] === assessment[key],
        '不覆盖其他人工建议'
      );
  assert.equal(before.careers.length, 11);
  const clubs = before.careers.filter((row) => row.careerType === 'CLUB');
  assert.equal(clubs.length, 10);
  assert.ok(clubs.every((row) => row.startSeason && row.endSeason));
  assert.equal(clubs.filter((row) => row.isLegend).length, 4);
  assert.equal(clubs.filter((row) => row.isRepresentative).length, 1);
  assert.equal(before.teamHonors.length, 11);
  assert.ok(
    before.teamHonors.every((row) => row.careerId && row.status === 'CONFIRMED' && row.isScoring)
  );
  assert.equal(before.awardRecipients.length, 7);
  assert.equal(before.honors.length, 5);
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
  assert.equal(baseline.teamHonorScore, 42.57);
  assert.equal(baseline.personalAwardScore, 11);
  assert.equal(baseline.achievementScore, 0);
  assert.equal(baseline.totalScore, 53.57);
  if (validateOnly) {
    console.log('预检通过：用户确认维持169，原始评分、荣誉及调整记录不变。');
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
    '仅确认维持169并更新简评，正式PA、初始PA、原始来源和荣誉记录不变'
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
  const row = (await service.findPaEvaluations({ keyword })).items.find(
    (item) => item.id === playerId
  );
  assert.ok(row);
  assert.equal(row.pa, 169);
  assert.equal(row.evaluation?.suggestedPa, 169);
  assert.equal(row.evaluation?.evidenceStatus, 'VERIFIED');
  const detail = await service.findOne(playerId);
  assert.equal(detail.honorScore, 53.57);
  assert.equal(detail.personalHonors.length, 7);
  assert.equal(detail.teamHonors.length, 11);
  assert.equal(detail.honors.length, 5);
  console.log('回读通过：正式、建议及初始169、已确认；53.57荣誉分、原始评分及调整记录不变。');
}

void runSeed(prisma, main);
