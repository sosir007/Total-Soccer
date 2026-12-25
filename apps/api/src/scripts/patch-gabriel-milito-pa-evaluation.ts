import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbt00aqknm16wuxr4vc';
const keyword = '3100476';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));

const previousAssessment = {
  suggestedPa: 168,
  evidenceStatus: 'PARTIAL' as const,
  careerAssessment:
    '优秀顶级联赛主力中卫，左脚出球、预判、盯防及后防组织具有特点；独立竞技与萨拉戈萨长期主力，巴萨首季继续承担主力职责。2008年严重膝伤及长期缺阵影响其豪门阶段持续贡献，复出后转为轮换；按整个成年生涯综合评定，不只取伤前高峰，也不把伤停当零能力取平均。',
  honorAssessment:
    '本轮已确认12条团队荣誉（7冠5亚）50.56分、2项个人奖项6分、2项仅展示成就0分，总56.56。2002阿根廷足球先生及南美年度最佳阵容支持其早期个人水准，2004国王杯及巴萨首季的实际主力表现作贡献依据；2010-11欧冠仅2场，不以冠军数量替代本人角色，也不把第六名票分或告别赛转成能力加分。',
  comparisonAssessment:
    '以梅西198、贝利197为整体标杆，对照库内已确认的弗兰克·德波尔174及瓦拉内174，米利托在豪门和国家队长期承担核心职责的持续性较弱。认可其萨拉戈萨阶段稳定表现与巴萨首季水准，建议维持168，处于优秀顶级联赛主力档上沿；不按后卫个人奖项机会少机械扣分，不按56.56荣誉总分排序。',
  evaluationReason:
    '本轮确认范围已完成，保存生涯综合建议168、状态已评定，等待用户确认；正式及初始168保持，不新增PA调整记录或批次。原始转世170、超钻石172、豆包168、DP167、元宝150-155、千问162-165、Gemini165-169及历史Codex167原样保留，网站评分缺失不按零分。来源版本与巅峰/潜力/生涯口径未统一，不求平均或取区间中点；维持168基于成年生涯能力、实际角色和持续贡献。未录的2000闭幕赛阿甲亚军、2007-08西甲季军及两届欧冠四强仍待个人归属确认；1999南美U20冠军事实确认但缺青年赛事、经历及计分范围，U17候选缺本人名单；2008-09三冠及2009三项杯赛因无出场按当前口径暂缓。以上来源与处理结论已转入定向荣誉脚本，不因候选未录而扣减能力，不阻塞本轮收尾。'
};
const assessment = {
  ...previousAssessment,
  evidenceStatus: 'VERIFIED' as const,
  evaluationReason: previousAssessment.evaluationReason.replace(
    '本轮确认范围已完成，保存生涯综合建议168、状态已评定，等待用户确认；正式及初始168保持，不新增PA调整记录或批次。',
    '用户最终确认维持生涯综合PA168；正式、建议及初始PA均168，状态已确认，不新增PA调整记录或批次。本轮已确认荣誉录入及核验完成，临时清单已删除。'
  )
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
  assert.equal(before.chineseName, '加布里埃尔·米利托');
  assert.equal(before.englishName, 'Gabriel Milito');
  assert.equal(before.pa, 168, '正式PA已变化，停止保存过时建议');
  assert.ok(before.paEvaluation);
  assert.equal(before.paEvaluation.initialPa, 168);
  assert.ok(['PARTIAL', 'VERIFIED'].includes(before.paEvaluation.evidenceStatus));
  for (const key of Object.keys(assessment) as Array<keyof typeof assessment>)
    if (key !== 'evidenceStatus' && before.paEvaluation[key] !== null)
      assert.ok(
        before.paEvaluation[key] === previousAssessment[key] ||
          before.paEvaluation[key] === assessment[key],
        `不覆盖其他人工评定：${key}`
      );
  assert.equal(before.careers.length, 5);
  assert.ok(before.careers.every((row) => row.startSeason && row.endSeason));
  assert.equal(before.teamHonors.length, 12);
  assert.ok(
    before.teamHonors.every((row) => row.careerId && row.status === 'CONFIRMED' && row.isScoring)
  );
  assert.equal(before.awardRecipients.length, 2);
  assert.equal(before.honors.length, 2);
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
  assert.equal(baseline.teamHonorScore, 50.56);
  assert.equal(baseline.personalAwardScore, 6);
  assert.equal(baseline.achievementScore, 0);
  assert.equal(baseline.totalScore, 56.56);
  if (validateOnly) {
    console.log('预检通过：确认维持168，原始参考、荣誉及调整记录保持不变。');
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
    '只确认评定，正式PA、初始值、原始评分、资料、经历、荣誉及调整记录保持不变'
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
  assert.equal(evaluated.pa, 168);
  assert.equal(evaluated.evaluation?.suggestedPa, 168);
  assert.equal(evaluated.evaluation?.evidenceStatus, 'VERIFIED');
  const detail = await service.findOne(playerId);
  assert.equal(detail.honorScore, 56.56);
  assert.equal(detail.teamHonors.length, 12);
  assert.equal(detail.personalHonors.length, 2);
  assert.equal(detail.honors.length, 2);
  const adjusted = (await service.findPaAdjustments({ keyword })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(adjusted);
  assert.equal(adjusted.initialPa, 168);
  assert.equal(adjusted.values.input, 168);
  console.log(
    '回读通过：正式、建议及初始PA168、已确认，录入列168；56.56荣誉分、原始参考及调整记录保持不变。'
  );
}

void runSeed(prisma, main);
