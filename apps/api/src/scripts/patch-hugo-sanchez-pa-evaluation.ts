import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { PA_SOURCE_KEYS } from '../players/pa-evaluation.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const verifyOnly = process.argv.includes('--verify-only');
const assessment = {
  suggestedPa: 180,
  evidenceStatus: 'VERIFIED' as const,
  careerAssessment:
    '超级球星级中锋，禁区移动、抢点、左右空间判断、头球及凌空终结突出。马竞到皇马的连续四季皮奇奇和六季五次获奖体现跨队持续性，1989-90的38球是高峰旁证；不将单季最高表现当作整个生涯，也不按晚期能力作算术平均。',
  honorAssessment:
    '已录32条团队荣誉、21条个人奖项及9条成就，其中成就2条计2分，总荣誉分135.2。重点看皇马五连冠主力射手及联盟杯贡献、五次皮奇奇和欧洲金靴；球队冠军、金靴及进球纪录不重复当作三份独立能力贡献。国家队大赛影响力较俱乐部有限，但不能只凭墨西哥奖杯机会扣分。',
  comparisonAssessment:
    '以梅西198、贝利197为整体标杆，用户最终确定桑切斯180，低于丹尼斯·劳182及希勒181。劳的1964年金球奖是个人最高认可的重要参照；进球数量须统一赛事口径，不能单凭总进球作跨球员排序。桑切斯的持续顶级终结支持超级球星档，但组织、持球推进及整体进攻创造不照搬其终结高度。',
  evaluationReason:
    '2026-12-04用户最终确认PA180，较初始179上调1分，在超级球星档起点定位，与丹尼斯·劳182拉开两分。此前本轮建议182未直接采用，最终值以用户确认180为准。转世179、超钻石186、网站180、豆包176、DP178-184、元宝176-179、千问186-192、Gemini183及历史Codex184均保留，不求平均或按票数决定。来源具体版本和巅峰/潜力/生涯口径未统一，既往Codex184不是本轮建议。荣誉分135.2不直接换算为PA。'
};

async function main() {
  const players = await prisma.player.findMany({
    where: { uid: '5660995' },
    include: { paEvaluation: true }
  });
  assert.equal(players.length, 1);
  const { paEvaluation: before, ...playerBefore } = players[0];
  assert.equal(playerBefore.chineseName, '乌戈·桑切斯');
  assert.ok(before);
  assert.ok([179, 180].includes(playerBefore.pa ?? -1), '不覆盖其他正式PA');
  const adjustmentsBefore = await prisma.playerPaAdjustmentEntry.findMany({
    where: { playerId: playerBefore.id },
    orderBy: { id: 'asc' }
  });
  const service = new PlayersService(prisma);
  const summary = await service.findHonorSummary({ keyword: '5660995' });
  assert.equal(summary.items.length, 1);
  const row = summary.items[0];
  assert.equal(row.teamHonorCount, 31);
  assert.equal(row.awardCount, 21);
  assert.equal(row.achievementCount, 2);
  assert.equal(row.totalScore, 135.2);
  assert.equal(await prisma.playerHonor.count({ where: { playerId: playerBefore.id } }), 9);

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
  const playerAfter = await prisma.player.findUniqueOrThrow({ where: { id: playerBefore.id } });
  assert.deepEqual(playerAfter, {
    ...playerBefore,
    pa: 180,
    updatedAt: playerAfter.updatedAt
  });
  const adjustmentsAfter = await prisma.playerPaAdjustmentEntry.findMany({
    where: { playerId: playerBefore.id },
    include: { batch: true },
    orderBy: { id: 'asc' }
  });
  const inputEntries = adjustmentsAfter.filter((entry) => entry.batch.label === '录入');
  assert.equal(inputEntries.length, 1);
  assert.equal(inputEntries[0].pa, 180);
  assert.equal(inputEntries[0].remark, assessment.evaluationReason);
  assert.deepEqual(
    adjustmentsAfter
      .filter((entry) => entry.batch.label !== '录入')
      .map(({ id, batchId, playerId, pa, remark, createdAt, updatedAt }) => ({
        id,
        batchId,
        playerId,
        pa,
        remark,
        createdAt,
        updatedAt
      })),
    adjustmentsBefore.filter((entry) => !inputEntries.some((input) => input.id === entry.id))
  );
  console.log(
    `评定已确认：正式PA180，录入列180；初始值${after.initialPa}、原始来源及其他批次记录均未改变。`
  );
}

void runSeed(prisma, main);
