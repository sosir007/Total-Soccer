import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { PA_SOURCE_KEYS } from '../players/pa-evaluation.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const assessment = {
  suggestedPa: 179,
  evidenceStatus: 'VERIFIED' as const,
  careerAssessment:
    '战前乌拉圭代表性后卫与防线领袖，在贝拉维斯塔、国民及国家队有长期贡献；主要价值是防守判断、对抗及防线组织。现有年代资料和比赛影像不足以逐项量化与现代后卫的差异，不凭冠军数量推定所有技术属性均处历史顶层，也不按年代自动折减。',
  honorAssessment:
    '已录13条团队荣誉（9冠3亚1季）、4条计分个人奖项、4条成就（1条计分、3条仅展示）。1930世界杯和1924、1928奥运冠军中的本人参赛、队长贡献是重点，四次美洲杯冠军支持长期大赛影响；历史最佳球员与媒体阵容保留非正式授奖说明，不能把冠军、最佳球员和队长里程碑重复当作独立能力贡献。99.92荣誉分不换算为PA，其他待核赛事与阵容不按零分或能力不足处理。',
  comparisonAssessment:
    '用户最终确认维持179，定位世界级档顶端；保留对其战前历史地位的认可，不把历史地位直接等同于现代生涯能力档位。以梅西198、贝利197为整体标杆，对照贾尔马·桑托斯181、萨莫拉182、布雷默182及巴雷西191；不按奖杯数量或历史媒体奖项机械上调。相邻数值属于本项目校准，不是精确测量结论。',
  evaluationReason:
    '2026-12-07用户最终确认正式PA保持179，建议值同步179，状态已确认，取代本轮最初180的建议。认可纳萨兹长期防线核心及队长贡献，但补齐荣誉不构成必须上调能力值的理由；在本项目相邻标杆下维持179。转世185、超钻石179、网站179、豆包175-180、DP180-190、元宝175-185及历史Codex184原样保留；千问、Gemini为空。来源版本与评价口径未统一，不求平均，历史Codex184不是本轮最终值。99.92荣誉分不换算PA，年代久远不新增统一扣分公式。初始179不变，本次无正式数值变动，不新增PA调整记录；待核历史阵容及少量赛事不影响本次确认。'
};

async function main() {
  const players = await prisma.player.findMany({
    where: { uid: '41016118' },
    include: { paEvaluation: true }
  });
  assert.equal(players.length, 1);
  const { paEvaluation: before, ...playerBefore } = players[0];
  assert.equal(playerBefore.chineseName, '何塞·纳萨兹');
  assert.equal(playerBefore.pa, 179, '正式PA已变更时停止，避免写回过时建议');
  assert.ok(before);
  if (before.evidenceStatus === 'VERIFIED') {
    assert.equal(before.suggestedPa, 179, '不覆盖其他已确认评定');
  }
  const adjustmentsBefore = await prisma.playerPaAdjustmentEntry.findMany({
    where: { playerId: playerBefore.id },
    orderBy: { id: 'asc' }
  });
  const service = new PlayersService(prisma);
  const summary = await service.findHonorSummary({ keyword: '41016118' });
  assert.equal(summary.items.length, 1);
  assert.equal(summary.items[0].teamHonorCount, 13);
  assert.equal(summary.items[0].awardCount, 4);
  assert.equal(summary.items[0].achievementCount, 1);
  assert.equal(summary.items[0].totalScore, 99.92);
  if (validateOnly) {
    console.log('预检通过：确认PA179及评语，正式值保持179，不新增调整记录。');
    return;
  }
  if (!verifyOnly) {
    await service.updatePaEvaluation(playerBefore.id, { ...assessment, applySuggestedPa: true });
  }
  const after = await prisma.playerPaEvaluation.findUniqueOrThrow({
    where: { playerId: playerBefore.id }
  });
  for (const [key, value] of Object.entries(assessment)) {
    assert.equal(after[key as keyof typeof after], value);
  }
  for (const key of PA_SOURCE_KEYS) assert.equal(after[key], before[key]);
  assert.equal(after.initialPa, before.initialPa);
  assert.deepEqual(after.sourceContext, before.sourceContext);
  for (const key of ['coreEvaluation', 'playerPositioning', 'teamContribution'] as const) {
    assert.equal(after[key], before[key]);
  }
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
  const evaluated = await service.findPaEvaluations({ keyword: '41016118' });
  assert.equal(evaluated.items.length, 1);
  assert.equal(evaluated.items[0].evaluation?.suggestedPa, 179);
  assert.equal(evaluated.items[0].evaluation?.evidenceStatus, 'VERIFIED');
  assert.equal(evaluated.items[0].pa, 179);
  console.log('评定回读通过：正式及建议PA179、状态已确认；原始来源与PA调整记录不变。');
}

void runSeed(prisma, main);
