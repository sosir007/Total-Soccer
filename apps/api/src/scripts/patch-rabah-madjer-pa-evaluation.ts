import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbf00acknm136v27zd2';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
const previousAssessment = {
  suggestedPa: 171,
  evidenceStatus: 'PARTIAL' as const,
  careerAssessment:
    '马杰尔兼具终结、支点配合和创造机会的能力。按现有统计，波尔图138场71球、阿尔及利亚87场28球，俱乐部和国家队均有持续贡献。',
  honorAssessment:
    '1987年欧冠决赛扳平并助攻制胜，次季并列欧冠最佳射手，1990年以非洲杯最佳球员身份夺冠。1985、1987和1990年三入非洲足球先生前三，体现跨赛季稳定性，相关奖杯和个人奖不重复折算能力。',
  comparisonAssessment:
    '以梅西198、贝利197为总体标杆。与潘采夫171相比，马杰尔的持续射手统治力稍逊，前场串联和国家队大赛贡献更突出。与卡雷卡172相比，在意甲等强联赛长期担任核心的表现依据较少，建议171。',
  evaluationReason:
    '建议由170调至171，依据是波尔图多季产出和国家队持续贡献。超钻石172、历史Codex171与此接近，DP170-180、元宝165-175、千问176-178、豆包140-150口径未统一，不取均值。1987欧洲超级杯、1990-91葡甲亚军及未核实的国内年度奖等未纳入评定。'
};
const assessment = {
  ...previousAssessment,
  suggestedPa: 170,
  evidenceStatus: 'VERIFIED' as const,
  comparisonAssessment:
    '对照潘采夫171和卡雷卡172，马杰尔在串联和国家队大赛中贡献突出，持续得分统治力和强联赛长期核心表现方面的证据相对有限，维持世界级档位170。',
  evaluationReason:
    '用户确认保留原PA170，初评建议171未采用。波尔图多季产出和国家队表现支持世界级定位，原始参考值保留。1987欧洲超级杯、1990-91葡甲亚军及未核实的国内年度奖等未纳入评定。'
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
  assert.equal(before.uid, '41026063');
  assert.equal(before.chineseName, '拉巴赫·马杰尔');
  assert.equal(before.pa, 170, '正式值已变，停止保存过时建议');
  assert.ok(before.paEvaluation);
  assert.equal(before.paEvaluation.initialPa, 170);
  assert.ok(
    ['UNREVIEWED', 'PARTIAL', 'VERIFIED'].includes(before.paEvaluation.evidenceStatus),
    '评定状态无效'
  );
  for (const key of Object.keys(assessment) as Array<keyof typeof assessment>) {
    if (key !== 'evidenceStatus')
      assert.ok(
        before.paEvaluation[key] === null ||
          before.paEvaluation[key] === previousAssessment[key] ||
          before.paEvaluation[key] === assessment[key],
        `不覆盖其他人工评定：${key}`
      );
  }
  assert.equal(before.careers.length, 7);
  assert.equal(before.teamHonors.length, 21);
  assert.ok(before.teamHonors.every((row) => row.careerId && row.status === 'CONFIRMED'));
  assert.equal(before.awardRecipients.length, 9);
  assert.equal(before.honors.length, 4);
  assert.equal(before.honors.filter((row) => row.isScoring).length, 1);
  const service = new PlayersService(prisma);
  const baseline = (await service.findHonorSummary({ keyword: before.uid })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(baseline);
  assert.equal(baseline.totalScore, 80.92);
  assert.equal(baseline.teamHonorScore, 60.55);
  assert.equal(baseline.personalAwardScore, 19.37);
  if (validateOnly) {
    console.log('预检通过：确认170，正式PA、原始来源、经历及荣誉不变。');
    return;
  }
  if (!verifyOnly)
    await service.updatePaEvaluation(playerId, { ...assessment, applySuggestedPa: true });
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
    '仅保存评定，其他资料、参考来源和调整记录不变'
  );
  assert.deepEqual(
    (await service.findHonorSummary({ keyword: before.uid })).items.find(
      (row) => row.id === playerId
    ),
    baseline
  );
  const evaluated = (await service.findPaEvaluations({ keyword: before.uid })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(evaluated);
  assert.equal(evaluated.evaluation?.suggestedPa, 170);
  assert.equal(evaluated.evaluation?.evidenceStatus, 'VERIFIED');
  assert.equal(evaluated.pa, 170);
  console.log(
    '回读通过：建议、正式及初始PA均为170，状态已确认；荣誉80.92分、原始参考及调整记录全部不变。'
  );
}

void runSeed(prisma, main);
