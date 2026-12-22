import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
const previousAssessment = {
  suggestedPa: 170,
  evidenceStatus: 'PARTIAL' as const,
  careerAssessment:
    '世界级攻守兼备中场，对抗、覆盖、后插上及比赛领导力突出；马竞、国米、拉齐奥和阿根廷成年国家队的长期贡献支持170。按整个成年生涯评定，不把某次夺冠或单季高峰等同于全部生涯，也不将晚期表现机械平均。',
  honorAssessment:
    '已录16条团队荣誉（11冠3亚2季）64.22分、1条EFE个人奖项1分及4项仅展示成就0分，总65.22。西甲及意甲双冠王、联盟杯和两届美洲杯按本人参赛与角色理解；百场、双冠王成就不与对应履历重复折算能力，个人奖项较少不机械扣分。',
  comparisonAssessment:
    '以梅西198、贝利197为总体标杆，参考库内埃默森173、比达尔176、雷东多178，建议西蒙尼维持170世界级档。对抗覆盖、后插上及长期主力表现构成优势；组织控制、技术创造及更全面的跨阶段影响力用于相邻尺度比较，不按荣誉总分、国家队场次或教练成就直接排序。',
  evaluationReason:
    '本轮保存生涯综合建议170，状态已评定、等待用户确认；正式及初始PA170保留，不新增调整记录。原始转世181、超钻石172、豆包162、DP162-168、元宝165-170、千问168-172、Gemini168-172和历史Codex170原样保留，网站缺失不按零分，来源口径未统一，不求平均或取区间中点。已确认并同意录入的16项奖杯、1项个人奖项和4项零分成就均已回读。仍有两项未结：2004国际托托杯分组决赛负方，本人有参赛但库内缺赛事本体与多决赛名次口径；1991比萨米特罗帕杯亚军缺本人小组赛参赛证明，决赛名单无本人不等于整届0出场。临时清单继续保留，不宣称全部资料已完成；这些资料缺口不阻塞PA评定，不作为能力扣分。只评价球员生涯，不混入教练奖杯与最佳教练奖。'
};
const assessment = {
  ...previousAssessment,
  evidenceStatus: 'VERIFIED' as const,
  evaluationReason: previousAssessment.evaluationReason.replace(
    '本轮保存生涯综合建议170，状态已评定、等待用户确认；正式及初始PA170保留，不新增调整记录。',
    '用户确认本轮生涯综合PA维持170，正式、建议及初始PA均170，状态已确认，不新增调整记录。'
  )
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
  const players = await prisma.player.findMany({ where: { uid: '707720' }, include });
  assert.equal(players.length, 1, '西蒙尼UID必须唯一');
  const before = players[0];
  const playerId = before.id;
  assert.equal(before.chineseName, '迭戈·西蒙尼');
  assert.equal(before.pa, 170, '不覆盖已变化的正式PA');
  assert.ok(before.paEvaluation);
  assert.equal(before.paEvaluation.initialPa, 170);
  assert.ok(
    ['UNREVIEWED', 'PARTIAL', 'VERIFIED'].includes(before.paEvaluation.evidenceStatus),
    '评定状态无效'
  );
  for (const key of Object.keys(assessment) as Array<keyof typeof assessment>)
    if (key !== 'evidenceStatus' && before.paEvaluation[key] !== null)
      assert.ok(
        before.paEvaluation[key] === previousAssessment[key] ||
          before.paEvaluation[key] === assessment[key],
        `不覆盖人工评定：${key}`
      );
  assert.equal(before.careers.length, 10);
  assert.ok(
    before.careers
      .filter((row) => row.careerType === 'CLUB' && row.showInClubProfile)
      .every((row) => row.startSeason && row.endSeason)
  );
  assert.equal(before.teamHonors.length, 16);
  assert.ok(
    before.teamHonors.every((row) => row.careerId && row.status === 'CONFIRMED' && row.isScoring)
  );
  assert.equal(before.awardRecipients.length, 1);
  assert.equal(before.honors.length, 4);
  assert.ok(before.honors.every((row) => !row.isScoring && row.score === 0));
  const service = new PlayersService(prisma);
  const baseline = (await service.findHonorSummary({ keyword: before.uid })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(baseline);
  assert.equal(baseline.teamHonorScore, 64.22);
  assert.equal(baseline.personalAwardScore, 1);
  assert.equal(baseline.achievementScore, 0);
  assert.equal(baseline.totalScore, 65.22);
  if (validateOnly) {
    console.log('预检通过：用户确认170，原始参考、荣誉及调整记录不变。');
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
    '仅保存建议及简评，不改变正式PA、原始参考、经历、荣誉和调整记录'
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
  assert.equal(evaluated.pa, 170);
  assert.equal(evaluated.evaluation?.suggestedPa, 170);
  assert.equal(evaluated.evaluation?.evidenceStatus, 'VERIFIED');
  console.log('回读通过：正式、建议及初始PA均170、已确认；荣誉65.22分与原始参考、调整记录不变。');
}

void runSeed(prisma, main);
