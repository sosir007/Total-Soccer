import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const verifyOnly = process.argv.includes('--verify-only');
const uid = '41011442';
const assessment = {
  suggestedPa: 178,
  evidenceStatus: 'VERIFIED' as const,
  careerAssessment:
    '技术型后腰，摆脱压迫、控球组织与防守衔接突出，特内里费和皇马时期表现支持世界级定位，巅峰具备更高评价空间。按整个成年生涯综合评定，不只取2000年前后巅峰；米兰时期长期伤停限制高水平持续性，但不把伤停简单按零能力平均。',
  honorAssessment:
    '已录15条团队荣誉100.81分、3条个人奖项8分、5条成就中1条计1分，总分109.81；ESM1997-98按2026-12-11新口径计媒体附加1分。主要参考皇马两次欧冠夺冠中的中场核心作用、1999-00欧足联年度最佳俱乐部球员和1992联合会杯金球；米兰欧冠及联赛冠军的本人贡献与皇马核心时期区别看待，不将奖杯、最佳球员和EFE十年最佳重复折算能力。',
  comparisonAssessment:
    '以梅西198、贝利197为总体标杆，用户最终确认沿用178，定位世界级档，不采用本轮最初181的建议。现有同为中场的杰拉德183、兰帕德183提供持续性参照；雷东多的后腰价值不能用进球数直接比较，综合生涯高水平覆盖和后期出勤，不直接采用186-188的来源值。相邻分值是项目主观校准，并非精确测量。',
  evaluationReason:
    '2026-12-09用户最终确认沿用178，替代本轮最初181的建议；正式、建议及初始PA均178，状态已确认，数值未变，不新增调整记录。转世186、超钻石188、网站186为重要参考，豆包178-181、DP178-184、元宝173-176、千问170-180、Gemini178、历史Codex181原样保留。来源版本与巅峰/潜力/生涯口径未统一，不取中点、不求平均、不按票数定值。原核心评价中的“终极化身”“位置革命者”等为旧主观描述，不当作已核实独占成就。荣誉109.81分不换算PA，未核实候选不作能力扣分。'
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
  const players = await prisma.player.findMany({ where: { uid }, include: snapshotInclude });
  assert.equal(players.length, 1, '雷东多UID必须唯一');
  const before = players[0];
  assert.equal(before.chineseName, '费尔南多·雷东多');
  assert.equal(before.pa, 178, '正式值已变，停止保存过时建议');
  assert.ok(before.paEvaluation);
  assert.ok(['UNREVIEWED', 'PARTIAL', 'VERIFIED'].includes(before.paEvaluation.evidenceStatus));
  assert.ok([null, 178, 181].includes(before.paEvaluation.suggestedPa));
  if (before.paEvaluation.evidenceStatus === 'VERIFIED') {
    assert.equal(before.paEvaluation.suggestedPa, 178, '不覆盖其他已确认建议值');
  }
  assert.equal(before.careers.length, 5);
  assert.equal(before.teamHonors.length, 15);
  assert.equal(before.awardRecipients.length, 3);
  assert.equal(before.honors.length, 5);
  const service = new PlayersService(prisma);
  const baseline = (await service.findHonorSummary({ keyword: uid })).items[0];
  assert.equal(baseline.teamHonorScore, 100.81);
  assert.equal(baseline.personalAwardScore, 8);
  assert.equal(baseline.achievementScore, 1);
  assert.equal(baseline.totalScore, 109.81);
  if (!verifyOnly) {
    await service.updatePaEvaluation(before.id, { ...assessment, applySuggestedPa: true });
  }
  const after = await prisma.player.findUniqueOrThrow({
    where: { id: before.id },
    include: snapshotInclude
  });
  assert.ok(after.paEvaluation);
  assert.deepEqual(after.paEvaluation, {
    ...before.paEvaluation,
    ...assessment,
    updatedAt: after.paEvaluation.updatedAt
  });
  assert.deepEqual({ ...after, paEvaluation: before.paEvaluation }, before);
  assert.deepEqual((await service.findHonorSummary({ keyword: uid })).items[0], baseline);
  const evaluated = (await service.findPaEvaluations({ keyword: uid })).items[0];
  assert.equal(evaluated.evaluation?.suggestedPa, 178);
  assert.equal(evaluated.evaluation?.evidenceStatus, 'VERIFIED');
  assert.equal(evaluated.pa, 178);
  console.log(
    '回读通过：正式、建议及初始PA178，已确认；原始参考值、录入列与荣誉109.81分不变，未新增调整记录。'
  );
}

void runSeed(prisma, main);
