import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const previousAssessment = {
  suggestedPa: 175,
  evidenceStatus: 'PARTIAL' as const,
  careerAssessment:
    '世界级前锋，速度、无球移动、左右脚终结、空中处理及与队友配合兼具；巴西联赛到那不勒斯的跨环境表现与1986、1990世界杯9场7球互相印证。按整个成年生涯综合评价，不仅取1986高峰，也不将日本及晚期经历按低能力简单平均。',
  honorAssessment:
    '本轮确认范围已录15条奖杯46.66分、7类9条个人奖项17.25分及3条仅展示成就0分，总分63.91。1986巴西金球、三次巴西银球、世界杯银靴及南美足球先生第二名支持个人高度；那不勒斯意甲、联盟杯和巴西联赛冠军重在本人实际贡献，不把冠军、进球和相关奖项重复视为多份能力。1989美洲杯无本人参赛，不计为冠军。',
  comparisonAssessment:
    '以梅西198、贝利197为整体标杆，参考当前正式莱因克尔176、桑切斯180、希勒181、丹尼斯·劳182，建议卡雷卡175。其技术衔接、速度和配合强于纯禁区终结定位；综合长期顶级产出、个人统治持续性和大赛积累，暂不升至180档，与莱因克尔保持相邻世界级定位，不按荣誉分或进球总数机械排序。',
  evaluationReason:
    '2026-12-16本轮资料完成后建议175，状态已评定等待用户确认；正式与初始PA172不变，不生成调整记录。转世177、网站169、豆包178-180、DP165-175、元宝168-175、历史Codex174均原样保留，缺失来源不补造，不求平均或取区间中点。相对172建议上调3分，依据是跨联赛能力组合与巴西国家队大赛实际贡献；不是补录荣誉自动加分。旧核心定评中的美洲杯冠军与本人实际参赛不符，评定不采用该描述，基础字段仍保留待人工维护。未确认的州际对抗杯和桑托斯1997地区杯参赛仍保留缺口，不据此推定荣誉或扣减能力。'
};
const assessment = {
  ...previousAssessment,
  suggestedPa: 172,
  evidenceStatus: 'VERIFIED' as const,
  comparisonAssessment:
    '以梅西198、贝利197为整体标杆，用户最终确认卡雷卡沿用172，定位世界级前锋。技术衔接、速度、终结和配合能力突出，巴西联赛、那不勒斯及国家队大赛贡献支持该定位；综合长期顶级表现和持续统治力，保持与莱因克尔176、桑切斯180、希勒181、丹尼斯·劳182的既有差距，不按荣誉分或单届世界杯直接排序。',
  evaluationReason:
    '2026-12-16用户最终确认继续保持172，替代本轮175建议；正式、建议及初始PA均172，状态已确认，不新增调整记录。转世177、网站169、豆包178-180、DP165-175、元宝168-175、历史Codex174原样保留，不求平均或取区间中点。172仍为合理的世界级定位，不因荣誉补录自动上调。旧核心定评的美洲杯冠军不作为本次能力依据；未确认的州际对抗杯和桑托斯地区杯参赛保留缺口，不据此补荣誉或扣减能力。'
};
const snapshotInclude = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  const players = await prisma.player.findMany({
    where: { chineseName: '卡雷卡（Careca）', englishName: 'Antônio de Oliveira Filho' },
    include: snapshotInclude
  });
  assert.equal(players.length, 1, '按姓名唯一匹配，不使用占位UID');
  const before = players[0];
  assert.equal(before.pa, 172, '正式值已变化，不保存过时建议');
  assert.ok(before.paEvaluation);
  assert.equal(before.paEvaluation.initialPa, 172);
  assert.ok(
    ['UNREVIEWED', 'PARTIAL', 'VERIFIED'].includes(before.paEvaluation.evidenceStatus),
    '未知评定状态'
  );
  for (const key of Object.keys(assessment) as Array<keyof typeof assessment>) {
    if (key !== 'evidenceStatus' && before.paEvaluation[key] !== null)
      assert.ok(
        before.paEvaluation[key] === previousAssessment[key] ||
          before.paEvaluation[key] === assessment[key],
        '不覆盖其他人工建议'
      );
  }
  if (before.paEvaluation.evidenceStatus === 'VERIFIED')
    assert.equal(before.paEvaluation.suggestedPa, 172, '不覆盖其他已确认值');
  assert.equal(before.careers.length, 6);
  assert.ok(
    before.careers
      .filter((row) => row.careerType === 'CLUB')
      .every((row) => row.startSeason && row.endSeason)
  );
  assert.equal(before.teamHonors.length, 15);
  assert.ok(before.teamHonors.every((row) => row.careerId && row.status === 'CONFIRMED'));
  assert.equal(before.awardRecipients.length, 9);
  assert.equal(before.honors.length, 3);
  assert.ok(before.honors.every((row) => !row.isScoring && row.score === 0));
  const service = new PlayersService(prisma);
  const baseline = (await service.findHonorSummary({ keyword: '卡雷卡' })).items.find(
    (row) => row.id === before.id
  );
  assert.ok(baseline);
  assert.equal(baseline.totalScore, 63.91);
  assert.equal(baseline.teamHonorScore, 46.66);
  assert.equal(baseline.personalAwardScore, 17.25);
  assert.equal(baseline.achievementScore, 0);
  if (validateOnly) {
    console.log('预检通过：确认沿用172，原始来源、荣誉和调整记录不变。');
    return;
  }
  if (!verifyOnly)
    await service.updatePaEvaluation(before.id, { ...assessment, applySuggestedPa: true });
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
  assert.deepEqual(
    { ...after, paEvaluation: before.paEvaluation },
    before,
    '正式PA、原始来源、调整记录、基本资料和荣誉不变'
  );
  assert.deepEqual(
    (await service.findHonorSummary({ keyword: '卡雷卡' })).items.find(
      (row) => row.id === before.id
    ),
    baseline
  );
  const evaluated = (await service.findPaEvaluations({ keyword: '卡雷卡' })).items.find(
    (row) => row.id === before.id
  );
  assert.ok(evaluated);
  assert.equal(evaluated.evaluation?.suggestedPa, 172);
  assert.equal(evaluated.evaluation?.evidenceStatus, 'VERIFIED');
  assert.equal(evaluated.pa, 172);
  console.log('回读通过：正式、建议及初始PA均172，已确认；原始参考、调整记录和荣誉63.91分不变。');
}

void runSeed(prisma, main);
