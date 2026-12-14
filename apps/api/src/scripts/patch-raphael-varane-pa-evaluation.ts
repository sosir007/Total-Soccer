import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const uid = '85075627';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const previousAssessment = {
  suggestedPa: 174,
  evidenceStatus: 'PARTIAL' as const,
  careerAssessment:
    '以整个成年生涯的综合水平评定，不取单场巅峰，也不把晚期伤病简单当作零能力平均。皇马与法国队长期主力中卫，速度、回追覆盖、空中对抗和大赛执行突出；2018世界杯七场全勤，皇马欧冠三连冠后两届决赛首发。早期并非每季绝对主力，后期伤病影响出勤及持续性；持球组织、独立统领防线和长期稳定性不直接等同历史最顶尖中卫。',
  honorAssessment:
    '本轮确认范围已完成：35条团队荣誉（22冠9亚4季）213.3分，5项个人奖项23分，4条成就仅展示0分，总236.3分。FIFPRO2018计6分、IFFHS2018同年同范围折半3分，欧足联年度阵容4分、欧冠2017-18阵容4分、世界杯2018阵容6分。皇马18冠和法国世界杯冠军体现高水平贡献，但不可把球队奖杯、阵容入选与同年双冠里程碑重复换算能力；2012西超杯等按已确认个人冠军归属记录，不称每冠均绝对核心。',
  comparisonAssessment:
    '以梅西198、贝利197为总体标杆，建议维持174，属于170-179档，不因荣誉总分高自动进入180以上超级球星档。参考库内弗兰克·德波尔174、卡布里尼178、纳萨兹179、布雷默182、巴雷西191。瓦拉内速度、回追与巅峰大赛表现有优势，但与组织、防线指挥和长期持续贡献不同，不把不同位置或时代球员按冠军数量直接排序。',
  evaluationReason:
    '2026-12-14完成本轮确认范围后的PA建议为174，状态已评定、等待用户确认，正式与初始174不变，不新增录入列调整记录。转世172、超钻石176是玩家参考，网站未填；豆包174、DP170、元宝170-180、千问168、Gemini172-176、历史Codex174均原样保留。来源版本、峰值或潜力与生涯综合口径未统一，不机械取平均、区间中点或按票数定值。荣誉236.3分不等于PA，应结合本人角色与持续表现。原核心评价中的历史级中卫不作为上调依据，以已核定位皇马与法国队主力中卫、巅峰世界级为准。2011西超杯个人资格未确认不录；2016欧洲杯因伤退出、2024社区盾在离队后不录；科莫按用户要求不录。2014最佳年轻球员仅提名，不录奖项；细分最年轻纪录未核完整历史，不录成就。IFFHS及法国勋章历史原文存在访问限制，来源及口径已在入选和成就备注保留，不把这些限制当作能力扣分。参考来源：https://www.realmadrid.com/en-US/the-club/history/football-legends/raphael-varane；https://www.fff.fr/equipe-nationale/joueur/8493-varane-raphael/fiche.html；其余逐项来源保留在录入脚本和数据库备注。'
};
const assessment = {
  ...previousAssessment,
  evidenceStatus: 'VERIFIED' as const,
  comparisonAssessment: previousAssessment.comparisonAssessment.replace(
    '建议维持174',
    '用户最终确认维持174'
  ),
  evaluationReason: previousAssessment.evaluationReason.replace(
    '2026-12-14完成本轮确认范围后的PA建议为174，状态已评定、等待用户确认，正式与初始174不变，不新增录入列调整记录。',
    '2026-12-14用户最终确认维持174，正式、建议及初始PA均174，状态已确认，不新增录入列调整记录。'
  )
};
const include = {
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } },
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } }
};

async function main() {
  const players = await prisma.player.findMany({ where: { uid }, include });
  assert.equal(players.length, 1);
  const before = players[0];
  assert.equal(before.chineseName, '拉斐尔·瓦拉内');
  assert.equal(before.englishName, 'Raphaël Varane');
  assert.equal(before.pa, 174, '正式PA已改变，不覆盖');
  assert.ok(before.paEvaluation);
  assert.equal(before.paEvaluation.initialPa, 174);
  assert.ok(
    ['UNREVIEWED', 'PARTIAL', 'VERIFIED'].includes(before.paEvaluation.evidenceStatus),
    '未知评定状态'
  );
  for (const key of Object.keys(assessment) as Array<keyof typeof assessment>)
    if (key !== 'evidenceStatus' && before.paEvaluation[key] !== null)
      assert.ok(
        before.paEvaluation[key] === assessment[key] ||
          before.paEvaluation[key] === previousAssessment[key],
        '不覆盖其他人工评定'
      );
  if (before.paEvaluation.evidenceStatus === 'VERIFIED')
    assert.equal(before.paEvaluation.suggestedPa, 174, '不覆盖其他已确认值');
  assert.equal(before.careers.length, 4);
  assert.equal(before.teamHonors.length, 35);
  assert.equal(before.awardRecipients.length, 5);
  assert.equal(before.honors.length, 4);
  assert.ok(before.teamHonors.every((r) => r.status === 'CONFIRMED' && r.isScoring));
  assert.ok(before.honors.every((r) => !r.isScoring && r.score === 0));
  const standings = await prisma.competitionStanding.findMany({
    where: { id: { in: before.teamHonors.map((r) => r.standingId) } }
  });
  for (const [placement, count] of Object.entries({ CHAMPION: 22, RUNNER_UP: 9, THIRD_PLACE: 4 }))
    assert.equal(standings.filter((r) => r.placement === placement).length, count);
  const service = new PlayersService(prisma);
  const baseline = (await service.findHonorSummary({ keyword: uid })).items.find(
    (r) => r.id === before.id
  );
  assert.ok(baseline);
  assert.equal(baseline.teamHonorScore, 213.3);
  assert.equal(baseline.personalAwardScore, 23);
  assert.equal(baseline.achievementScore, 0);
  assert.equal(baseline.totalScore, 236.3);
  if (validateOnly) {
    console.log('预检通过：35条团队荣誉、5项奖项、4条仅展示成就；建议174，正式PA和来源不变。');
    return;
  }
  if (!verifyOnly)
    await service.updatePaEvaluation(before.id, { ...assessment, applySuggestedPa: true });
  const after = await prisma.player.findUniqueOrThrow({ where: { id: before.id }, include });
  assert.ok(after.paEvaluation);
  assert.deepEqual(after.paEvaluation, {
    ...before.paEvaluation,
    ...assessment,
    updatedAt: after.paEvaluation.updatedAt
  });
  assert.deepEqual(
    { ...after, paEvaluation: before.paEvaluation },
    before,
    '不得改变正式PA、来源、荣誉或调整记录'
  );
  assert.deepEqual(
    (await service.findHonorSummary({ keyword: uid })).items.find((r) => r.id === before.id),
    baseline
  );
  const evaluated = (await service.findPaEvaluations({ keyword: uid })).items.find(
    (r) => r.id === before.id
  );
  assert.equal(evaluated?.evaluation?.suggestedPa, 174);
  assert.equal(evaluated?.evaluation?.evidenceStatus, 'VERIFIED');
  assert.equal(evaluated?.pa, 174);
  console.log('回读通过：正式、建议及初始174，已确认；玩家和AI参考、236.3荣誉分及调整记录不变。');
}

void runSeed(prisma, main);
