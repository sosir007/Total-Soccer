import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbp00amknm1l3lgxvhy';
const uid = '41010515';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));

const previousAssessment = {
  suggestedPa: 168,
  evidenceStatus: 'PARTIAL' as const,
  careerAssessment:
    '奥地利1950年代代表性门将，快速正式比赛259场、国家队41场；弹跳和扑救表现、1953年FIFA世界选拔队入选及长期国家队门将出场纪录支持高水平定位。1954世界杯因伤仅在半决赛出场，不能写成季军全程主力，也不以带伤单场失利概括其生涯。',
  honorAssessment:
    '本轮确认范围已完成：20项团队荣誉55.45分、6次媒体奖获选6分、5项仅展示成就0分，总分61.45。8次联赛冠军并非每季同等贡献，1955-56仅2场但有官方个人归属；历史世界选拔队、跨项目体育奖与世纪榜不重复当成高分年度奖，荣誉总分不直接换算能力。',
  comparisonAssessment:
    '参照库内已确认门将佩鲁济170、格雷格174、普法夫179、范德萨181及萨莫拉182，建议泽曼维持168。认可其时代地位及巅峰表现，但按成年生涯综合口径，现有长期国际高水平表现与核心贡献证据不足以支持仅因补齐奖杯上调；不因年代久远、赛事机会少或资料缺口机械扣分，相邻分差属于本项目主观校准。',
  evaluationReason:
    '建议PA168，已评定、等待用户确认；正式和初始168、历史Codex168及其他原始参考值、录入列和调整记录均不改。超钻石170、豆包170-175、DP155-165、元宝160-170仅作口径未统一的参考，不求平均；转世与网站缺失不按零分。已确认经历及荣誉录完，临时清单可删除，来源在种子脚本及数据库备注保留。1959-60奥地利杯亚军本人2场（十六强替补、半决赛首发），未踢决赛，个人归属仍待确认，继续不录；媒体获选由快速官方证实，但Sportfunk/Sportschau原刊地域与细则未核全，按用户确认每次1分收录，不冒称官方联赛奖。上述缺口不阻塞PA评定，也不作为能力扣分。'
};

const assessment = {
  ...previousAssessment,
  evidenceStatus: 'VERIFIED' as const,
  evaluationReason: previousAssessment.evaluationReason
    .replace(
      '建议PA168，已评定、等待用户确认；',
      '用户确认维持PA168，正式、建议及初始均168，状态已确认；'
    )
    .replace('临时清单可删除', '临时清单已按用户要求删除')
};

// 收尾保留临时清单中的未录项目，避免删除唯一线索。
// FC Wien、SAK 1914按用户要求不录，不等于没有这两段真实经历。
// 1960-61奥地利杯本人无出场、1956米特罗帕杯本人无出场，继续不录。
// 1955-60中欧国际杯本人无出场；1960末次国家队比赛为对苏格兰友谊赛，不归该届。
// 1960-61欧冠四强不推定独立季军；1941快速两项冠军均在加盟前。
// 1954世界杯个人最佳门将/最佳阵容缺可靠获选依据，不从季军或1953选拔队推导。
// https://rapidarchiv.at/player-detail.php?id=1491
// https://rapidarchiv.at/match-search.php?search=1&team=men&competition=CU&season=1959%2F60&competitive_only=1&competition_detail=%C3%96FB-Cup&player1=1491
// https://www.rsssf.org/miscellaneous/zeman-intl.html
// https://www.rsssf.org/tablesd/drgero6.html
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
  assert.equal(before.uid, uid);
  assert.equal(before.chineseName, '沃尔特·泽曼');
  assert.equal(before.englishName, 'Walter Zeman');
  assert.equal(before.pa, 168, '正式PA已变更，停止保存旧建议');
  assert.ok(before.paEvaluation);
  assert.equal(before.paEvaluation.initialPa, 168);
  assert.ok(['PARTIAL', 'VERIFIED'].includes(before.paEvaluation.evidenceStatus));
  for (const key of Object.keys(assessment) as Array<keyof typeof assessment>)
    if (key !== 'evidenceStatus')
      assert.ok(
        before.paEvaluation[key] === previousAssessment[key] ||
          before.paEvaluation[key] === assessment[key],
        `不覆盖其他人工评定：${key}`
      );
  assert.equal(before.careers.length, 2);
  assert.ok(before.careers.every((row) => row.startSeason && row.endSeason));
  assert.equal(before.teamHonors.length, 20);
  assert.ok(
    before.teamHonors.every((row) => row.careerId && row.status === 'CONFIRMED' && row.isScoring)
  );
  assert.equal(before.awardRecipients.length, 6);
  assert.equal(before.honors.length, 5);
  assert.ok(before.honors.every((row) => row.score === 0 && !row.isScoring));
  const service = new PlayersService(prisma);
  const summary = (await service.findHonorSummary({ keyword: uid })).items.find(
    (row) => row.id === playerId
  );
  const list = (await service.findHonorListSummary({ keyword: uid })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(summary && list);
  assert.equal(summary.teamHonorCount, 20);
  assert.equal(summary.teamHonorScore, 55.45);
  assert.equal(summary.awardCount, 6);
  assert.equal(summary.personalAwardScore, 6);
  assert.equal(summary.achievementScore, 0);
  assert.equal(summary.totalScore, 61.45);
  assert.equal(list.totalScore, 61.45);
  if (validateOnly) {
    console.log('预检通过：确认PA168，荣誉及原始来源保持不变，不新增调整记录。');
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
    '正式PA、原始参考评分、经历、荣誉及调整记录必须保持不变'
  );
  const evaluated = (await service.findPaEvaluations({ keyword: uid })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(evaluated);
  assert.equal(evaluated.pa, 168);
  assert.equal(evaluated.evaluation?.suggestedPa, 168);
  assert.equal(evaluated.evaluation?.evidenceStatus, 'VERIFIED');
  const detail = await service.findOne(playerId);
  assert.equal(detail.pa, 168);
  assert.equal(detail.honorScore, 61.45);
  assert.deepEqual(
    (await service.findHonorSummary({ keyword: uid })).items.find((row) => row.id === playerId),
    summary
  );
  assert.deepEqual(
    (await service.findHonorListSummary({ keyword: uid })).items.find((row) => row.id === playerId),
    list
  );
  console.log(
    JSON.stringify(
      {
        mode: verifyOnly ? '回读' : '保存评定',
        suggestedPa: after.paEvaluation.suggestedPa,
        formalPa: after.pa,
        status: after.paEvaluation.evidenceStatus,
        totalScore: detail.honorScore,
        teamHonors: after.teamHonors.length,
        awards: after.awardRecipients.length,
        achievements: after.honors.length,
        adjustmentEntries: after.paAdjustmentEntries.length
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
