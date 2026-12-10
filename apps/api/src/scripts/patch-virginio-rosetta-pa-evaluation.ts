import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf2gjrj00htknqc9pg5iias';
const keyword = 'Virginio Rosetta';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const previousAssessment = {
  suggestedPa: 175,
  evidenceStatus: 'PARTIAL' as const,
  careerAssessment:
    '世界级防守组织型右后卫，预判、传球出球与组织能力是主要价值，尤文13个赛季及国家队长期经历体现持续性。按整个成年生涯综合评定，不将历史声望或五连冠直接等同于某一固定巅峰能力，也不因早期后卫个人奖项机会少而扣分。',
  honorAssessment:
    '本轮确认范围已录17条团队荣誉（11冠1亚4季1殿），合计108分；个人奖项暂无可确认项，2条成就均仅展示0分。生涯8次意大利顶级联赛冠军及尤文五连冠支持长期贡献；1934世界杯只在对美国首战出场1次并任队长，不描述为决赛队长或全程夺冠核心，奖杯累计不重复换算PA。',
  comparisonAssessment:
    '以梅西198、贝利197为总体标杆，对照纳萨兹179、卡布里尼178、贾尔马·桑托斯181及法切蒂184，建议罗塞塔维持175的世界级档。防守组织先驱和长期表现已在原值中体现，现有资料不足以支持进入180以上超级球星档；同位置、同时代及角色差异结合判断，不作跨时代逐分精确比较。',
  evaluationReason:
    '2026-12-10完成本轮已确认经历及荣誉后，建议维持175，等待用户确认；仅保存建议和简评，正式PA175、初始175及录入列不改，不新增调整记录。转世176、网站159、豆包175-178、DP180-190、元宝165-175、历史Codex176原样保留；超钻石、千问、Gemini缺失不按零分。转世和既往Codex与现值接近，但不把AI视为独立权威；来源版本及巅峰/潜力/生涯口径未统一，既不机械平均，也不取最高或最低值。荣誉108分不是PA公式，补齐奖杯本身不构成上调理由。934分钟纪录、2011球场50星及米特罗帕杯四强等未核候选不作为能力扣分。'
};
const assessment = {
  ...previousAssessment,
  evidenceStatus: 'VERIFIED' as const,
  evaluationReason:
    '2026-12-10用户最终确认沿用175；正式、建议及初始PA均175，状态已确认，不新增调整记录。转世176、网站159、豆包175-178、DP180-190、元宝165-175、历史Codex176原样保留；超钻石、千问、Gemini缺失不按零分。转世和既往Codex与现值接近，但不把AI视为独立权威；来源版本及巅峰/潜力/生涯口径未统一，既不机械平均，也不取最高或最低值。荣誉108分不是PA公式，补齐奖杯本身不构成上调理由。934分钟纪录、2011球场50星及米特罗帕杯四强等未核候选不作为能力扣分。'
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
  const before = await prisma.player.findUniqueOrThrow({
    where: { id: playerId },
    include: snapshotInclude
  });
  assert.equal(before.chineseName, '维尔吉尼奥·罗塞塔');
  assert.equal(before.englishName, keyword);
  assert.equal(before.pa, 175, '正式值已变，停止保存旧建议');
  assert.ok(before.paEvaluation);
  assert.equal(before.paEvaluation.initialPa, 175);
  assert.ok(
    ['UNREVIEWED', 'PARTIAL', 'VERIFIED'].includes(before.paEvaluation.evidenceStatus),
    '未知评定状态'
  );
  for (const key of Object.keys(assessment) as Array<keyof typeof assessment>) {
    if (key !== 'evidenceStatus' && before.paEvaluation[key] !== null)
      assert.ok(
        before.paEvaluation[key] === previousAssessment[key] ||
          before.paEvaluation[key] === assessment[key],
        '不覆盖已有其他人工评语或建议'
      );
  }
  if (before.paEvaluation.evidenceStatus === 'VERIFIED')
    assert.equal(before.paEvaluation.suggestedPa, 175, '不覆盖其他已确认值');
  assert.equal(before.careers.length, 3);
  assert.equal(before.teamHonors.length, 17);
  assert.equal(before.awardRecipients.length, 0);
  assert.equal(before.honors.length, 2);
  assert.ok(before.honors.every((honor) => !honor.isScoring && honor.score === 0));
  const service = new PlayersService(prisma);
  const baseline = (await service.findHonorSummary({ keyword })).items;
  assert.equal(baseline.length, 1);
  assert.equal(baseline[0].teamHonorScore, 108);
  assert.equal(baseline[0].personalAwardScore, 0);
  assert.equal(baseline[0].achievementScore, 0);
  assert.equal(baseline[0].totalScore, 108);
  if (validateOnly) {
    console.log('预检通过：确认沿用PA175，荣誉108分不变，不新增调整记录。');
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
    '正式PA、原始参考、经历、荣誉和调整记录不得改变'
  );
  assert.deepEqual((await service.findHonorSummary({ keyword })).items, baseline);
  const evaluated = (await service.findPaEvaluations({ keyword })).items;
  assert.equal(evaluated.length, 1);
  assert.equal(evaluated[0].evaluation?.suggestedPa, 175);
  assert.equal(evaluated[0].evaluation?.evidenceStatus, 'VERIFIED');
  assert.equal(evaluated[0].pa, 175);
  console.log(
    '回读通过：正式、建议及初始PA均175，状态已确认；原始评分、调整记录及荣誉108分保持不变。'
  );
}

void runSeed(prisma, main);
