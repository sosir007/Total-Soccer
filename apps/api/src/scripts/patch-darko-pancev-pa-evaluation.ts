import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbb00a8knm1sblarzr6';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
const previousAssessment = {
  suggestedPa: 171,
  evidenceStatus: 'PARTIAL' as const,
  careerAssessment:
    '世界级禁区中锋，抢点、射门嗅觉和终结效率突出；瓦尔达尔时期成名、红星时期连续三季联赛最佳射手并在欧战证明得分能力。转战意甲后未能延续产出，顶级联赛适应性、全面性及长期稳定表现不足以支持更高生涯评级；不把1991单年巅峰视为整个生涯，也不将晚期低产出简单平均。',
  honorAssessment:
    '已录10条团队荣誉（6冠4亚）39.2分、6条个人奖项11分及7项仅展示成就0分，总分50.2。欧洲金靴、1991金球奖并列第二、四次南甲最佳射手以及红星欧冠和洲际杯本人贡献支持世界级定位；同一表现产生的进球、冠军与奖项不重复折算能力。锡永1996-97联赛冠军缺赛事本体暂未录，瑞士杯参与和ADN评选待核，不因缺项扣减能力。',
  comparisonAssessment:
    '以梅西198、贝利197为总体标杆，参考库内卡雷卡172、莱因克尔176与哈姆林171。潘采夫巅峰终结和欧战贡献突出，但跨顶级联赛持续表现与国家队大赛贡献较卡雷卡、莱因克尔有限，建议维持171。与哈姆林同分不表示角色、长处或生涯轨迹相同，不按荣誉总分机械排序。',
  evaluationReason:
    '本轮保存生涯综合建议171，状态已评定，等待用户确认；正式及初始PA171不变，不新增调整记录。原始参考转世180、超钻石168、豆包165、DP155-165、元宝170-175、千问176、Gemini175-178和历史Codex171全部保留，网站缺失不按零分。来源口径与独立性未统一，不求平均、不取区间中点或按票数定值。综合本人成年生涯表现、持续性及项目内前锋尺度维持世界级档位，不因本轮荣誉补录自动加分；临时清单保留以跟踪瑞士赛事与未核事项。'
};
const assessment = {
  ...previousAssessment,
  evidenceStatus: 'VERIFIED' as const,
  evaluationReason:
    '用户确认本轮生涯综合PA继续171，正式、建议及初始PA均171，状态已确认，不新增调整记录。原始参考转世180、超钻石168、豆包165、DP155-165、元宝170-175、千问176、Gemini175-178和历史Codex171全部保留，网站缺失不按零分。来源口径与独立性未统一，不求平均、不取区间中点或按票数定值。综合本人成年生涯表现、持续性及项目内前锋尺度维持世界级档位，不因本轮荣誉补录自动加分；临时清单继续保留以跟踪锡永1996-97瑞士联赛冠军缺赛事本体、瑞士杯本人参赛证据及ADN评选资料缺口。'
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
  assert.equal(before.uid, '2010289');
  assert.equal(before.chineseName, '达尔科·潘采夫');
  assert.equal(before.pa, 171, '正式值已变，停止保存过时建议');
  assert.ok(before.paEvaluation);
  assert.equal(before.paEvaluation.initialPa, 171);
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
  assert.equal(before.careers.length, 9);
  assert.equal(before.teamHonors.length, 10);
  assert.ok(before.teamHonors.every((row) => row.careerId && row.status === 'CONFIRMED'));
  assert.equal(before.awardRecipients.length, 6);
  assert.equal(before.honors.length, 7);
  assert.ok(before.honors.every((row) => !row.isScoring && row.score === 0));
  const service = new PlayersService(prisma);
  const baseline = (await service.findHonorSummary({ keyword: before.uid })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(baseline);
  assert.equal(baseline.totalScore, 50.2);
  assert.equal(baseline.teamHonorScore, 39.2);
  assert.equal(baseline.personalAwardScore, 11);
  if (validateOnly) {
    console.log('预检通过：用户确认171，正式PA、原始来源、经历及荣誉不变。');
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
  assert.equal(evaluated.evaluation?.suggestedPa, 171);
  assert.equal(evaluated.evaluation?.evidenceStatus, 'VERIFIED');
  assert.equal(evaluated.pa, 171);
  console.log(
    '回读通过：正式、建议及初始PA171，状态已确认；荣誉50.2分、原始参考及调整记录全部不变。'
  );
}

void runSeed(prisma, main);
