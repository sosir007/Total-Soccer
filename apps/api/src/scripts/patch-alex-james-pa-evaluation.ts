import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf2gjub00l5knqc99caczgc';
const verifyOnly = process.argv.includes('--verify-only');
// 用户确认范围已录齐：5段经历、11项团队荣誉、4项0分成就。
// 英国本土锦标赛、地方杯及温布利巫师等可选叙事未扩录，不宣称穷尽全生涯。
// 1930/1934慈善盾冠军、1935/1936亚军阵容无本人，不按效力年份关联。
// 苏格兰及拉茨名人堂原始公告尚未独立核全，来源状态保留于成就备注。
// 来源与统计口径见seed-alex-james-{careers,team-honors,achievements}.ts。
const previousAssessment = {
  suggestedPa: 177,
  evidenceStatus: 'PARTIAL' as const,
  careerAssessment:
    '1930年代阿森纳王朝的主要组织核心，凭控球、传球视野及攻防衔接持续贡献，另有拉茨和普雷斯顿时期积累。伤病及后期出场减少限制持续性；国家队仅8场不能单独作为能力偏低的依据。',
  honorAssessment:
    '已录11项团队荣誉（8冠2亚1季）46.7分、4项0分成就，暂无确认的竞技个人奖项。四次顶级联赛及两次足总杯的核心贡献支持世界级定位；早期球员缺乏现代年度奖评选机会，不机械扣分，荣誉分不直接换算PA。',
  comparisonAssessment:
    '按项目170-179世界级档定位，其组织核心贡献明显高于165档；对照梅西198、贝利197标杆，现有跨时代资料不足以支持180以上超级球星档。综合持续性与历史贡献建议177，不取各来源均值或范围中点。',
  evaluationReason:
    '本轮确认录入范围完成，建议生涯综合PA177，保存为已评定，待用户确认；正式及初始PA165不变，不新增调整批次。保留原始转世173、网站165、豆包170、DP172-178、元宝176-179、千问178-186、Gemini176、历史Codex177及空值；原始版本、出处及巅峰/潜力/生涯口径尚未统一。旧核心评价与定位文字保留，不将“开山鼻祖”等表述作为已证明的独占历史纪录。'
};
const assessment = {
  ...previousAssessment,
  suggestedPa: 165,
  evidenceStatus: 'VERIFIED' as const,
  comparisonAssessment:
    '用户确认沿用现有生涯综合PA165，替代本轮177建议。保留对其阿森纳组织核心贡献的认可，不据新增荣誉或其他来源评分自动上调；不以确认值反向改写原始评价。',
  evaluationReason:
    '用户明确决定维持PA不变：正式、初始及确认建议均为165，状态已确认；此前177为未采用建议，不新增调整记录或批次。原始来源评分、旧核心评价、定位与贡献文字均保留；荣誉总分46.7不直接换算PA。'
};

const include = {
  careers: true,
  teamHonors: true,
  honors: true,
  awardRecipients: true,
  paEvaluation: true,
  paAdjustmentEntries: true
};
async function main() {
  const before = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
  assert.equal(before.pa, 165);
  assert.equal(before.honorScore, 46.7);
  assert.equal(before.careers.length, 5);
  assert.equal(before.teamHonors.length, 11);
  assert.equal(before.honors.length, 4);
  assert.equal(before.awardRecipients.length, 0);
  assert.ok(before.paEvaluation);
  for (const [key, value] of Object.entries(assessment)) {
    const current = before.paEvaluation[key as keyof typeof before.paEvaluation];
    assert.ok(
      current === null ||
        current === value ||
        current === previousAssessment[key as keyof typeof previousAssessment] ||
        (key === 'evidenceStatus' && current === 'UNREVIEWED'),
      key
    );
  }
  if (!verifyOnly)
    await new PlayersService(prisma).updatePaEvaluation(playerId, {
      ...assessment,
      applySuggestedPa: true
    });
  const after = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
  assert.ok(after.paEvaluation);
  for (const [key, value] of Object.entries(assessment))
    assert.equal(after.paEvaluation[key as keyof typeof after.paEvaluation], value);
  assert.deepEqual({ ...after, paEvaluation: before.paEvaluation }, before);
  const { updatedAt: oldTime, ...oldEvaluation } = before.paEvaluation;
  const { updatedAt: newTime, ...newEvaluation } = after.paEvaluation;
  assert.ok(oldTime && newTime);
  assert.deepEqual(newEvaluation, { ...oldEvaluation, ...assessment });
  console.log(
    JSON.stringify({
      careers: 5,
      teamHonors: 11,
      achievements: 4,
      awards: 0,
      score: after.honorScore,
      formalPa: after.pa,
      suggestedPa: after.paEvaluation.suggestedPa,
      status: after.paEvaluation.evidenceStatus
    })
  );
}
void runSeed(prisma, main);
