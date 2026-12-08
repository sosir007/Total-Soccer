import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { PA_SOURCE_KEYS } from '../players/pa-evaluation.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const uid = '40002101';
const assessment = {
  suggestedPa: 179,
  evidenceStatus: 'VERIFIED' as const,
  careerAssessment:
    '世界级门将，反应扑救、点球应对和防线领导力突出；贝弗伦长期主力、拜仁六季及比利时国家队经历支持其高水平持续性。1986世界杯是重要高峰，但不以单届大赛或1987年度门将奖代替整个生涯，伤病、状态起伏及职业后期也纳入整体判断；已有经历统计口径差异不当作零表现。',
  honorAssessment:
    '已录19条团队荣誉（10冠7亚1季1殿）、5条计分个人奖项、4条成就（1条计1分、3条仅展示），总分85.10。重点看拜仁德甲三连冠时期的实际贡献、1980欧洲杯亚军及1986世界杯四强表现，以及1987首届IFFHS世界最佳门将、1986世界杯历史最佳阵容和1978比利时金鞋奖。历史阵容保留来源性质，冠军、门将奖和世纪榜不重复当作独立能力提升依据；已删除Onze阵容不再纳入，未核实项目不作能力扣分。',
  comparisonAssessment:
    '以梅西198、贝利197为总体标杆，按门将同位置比较，建议普法夫179，处世界级档顶端；低于已确认的范德萨181、萨莫拉182。范德萨在阿贾克斯和曼联的两个高峰及职业后期持续性更有说服力，萨莫拉的战前同代地位是另一参照。普法夫有足以进入更高档讨论的巅峰表现，但现有生涯证据不足以仅凭一次世界最佳门将奖上调至180以上；1至3分差距是本项目主观校准，不是可精确测量的差异。',
  evaluationReason:
    '2026-12-08用户确认本轮建议179，正式PA及初始PA均保持179，状态已确认；数值未变化，不新增调整记录。生涯综合参考：长期豪门与国家队主力、1986世界杯高峰及反应扑救和领袖贡献支持世界级档顶端；综合持续性及相邻已确认门将，采用179。转世178、超钻石179、网站179作为重要玩家与网站参考，豆包178、DP165-172、元宝172-178、千问160-170、Gemini182及历史Codex179均原样保留。来源具体版本、日期及巅峰/潜力/生涯口径未统一，不取区间中点、不求平均、不按票数定值；历史Codex179与本轮建议同值不代表独立复核。荣誉85.10分不换算为PA，未核实候选及资料缺口不构成自动扣分。'
};

async function main() {
  const players = await prisma.player.findMany({ where: { uid }, include: { paEvaluation: true } });
  assert.equal(players.length, 1, '球员UID必须唯一');
  const { paEvaluation: before, ...playerBefore } = players[0];
  assert.equal(playerBefore.chineseName, '让-马里·普法夫');
  assert.equal(playerBefore.pa, 179, '正式PA已改变时停止，避免保存过时建议');
  assert.ok(before);
  if (before.evidenceStatus === 'VERIFIED')
    assert.equal(before.suggestedPa, 179, '不覆盖用户已确认的其他建议值');
  if (before.suggestedPa !== null)
    assert.equal(before.suggestedPa, assessment.suggestedPa, '不覆盖其他已有建议值');
  const adjustmentsBefore = await prisma.playerPaAdjustmentEntry.findMany({
    where: { playerId: playerBefore.id },
    orderBy: { id: 'asc' }
  });
  const service = new PlayersService(prisma);
  const summary = await service.findHonorSummary({ keyword: uid });
  assert.equal(summary.items.length, 1);
  const row = summary.items[0];
  assert.equal(row.teamHonorCount, 19);
  assert.equal(row.awardCount, 5);
  assert.equal(row.achievementCount, 1);
  assert.equal(row.personalAwardScore, 16.25);
  assert.equal(row.achievementScore, 1);
  assert.equal(row.totalScore, 85.1);
  if (validateOnly) {
    console.log('预检通过：用户确认PA179；正式PA、初始值、原始来源及调整记录不变。');
    return;
  }
  if (!verifyOnly)
    await service.updatePaEvaluation(playerBefore.id, { ...assessment, applySuggestedPa: true });
  const after = await prisma.playerPaEvaluation.findUniqueOrThrow({
    where: { playerId: playerBefore.id }
  });
  for (const [key, value] of Object.entries(assessment))
    assert.equal(after[key as keyof typeof after], value);
  for (const key of PA_SOURCE_KEYS) assert.equal(after[key], before[key]);
  assert.equal(after.initialPa, before.initialPa);
  assert.deepEqual(after.sourceContext, before.sourceContext);
  for (const key of ['coreEvaluation', 'playerPositioning', 'teamContribution'] as const)
    assert.equal(after[key], before[key]);
  assert.deepEqual(
    await prisma.player.findUniqueOrThrow({ where: { id: playerBefore.id } }),
    playerBefore
  );
  assert.deepEqual(
    await prisma.playerPaAdjustmentEntry.findMany({
      where: { playerId: playerBefore.id },
      orderBy: { id: 'asc' }
    }),
    adjustmentsBefore
  );
  const evaluated = await service.findPaEvaluations({ keyword: uid });
  assert.equal(evaluated.items.length, 1);
  assert.equal(evaluated.items[0].evaluation?.suggestedPa, 179);
  assert.equal(evaluated.items[0].evaluation?.evidenceStatus, 'VERIFIED');
  assert.equal(evaluated.items[0].pa, 179);
  console.log('评定回读通过：正式及建议PA179，状态已确认；初始值、原始来源和调整记录均未改变。');
}

void runSeed(prisma, main);
