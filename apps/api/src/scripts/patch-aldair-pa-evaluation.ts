import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const uid = '23038737';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const previousAssessment = {
  suggestedPa: 174,
  evidenceStatus: 'PARTIAL' as const,
  careerAssessment:
    '罗马长期主力中卫及巴西国家队重要防线成员，预判、站位、控球出球和防守稳定性突出，罗马13季436场20球及成年国家队81场3球体现持续贡献。按整个成年生涯综合评定，不以1994世界杯高峰或晚年低级别经历作简单平均；2000-01意甲冠军赛季联赛15场，不将其描述为全季全勤核心。',
  honorAssessment:
    '本轮确认范围已完成：19条团队荣誉（8冠9亚2季）108.91分，竞技个人奖项0条，5条成就全部仅展示0分。1994世界杯、1989及1997美洲杯和罗马长期贡献为重要参考；个人奖项未核实不等同于能力不足，荣誉分不直接换算PA，世界联队、名人堂和球衣纪念不重复增加竞技能力。',
  comparisonAssessment:
    '以梅西198、贝利197为整体标杆，建议维持174，定位世界级中卫。参考库内弗兰克·德波尔174、瓦拉内174、卡布里尼178、纳萨兹179及巴雷西191；阿尔代尔的技术、阅读比赛和持续性值得肯定，但现有材料没有指出原174遗漏了足以改变档位的个人贡献，不因团队冠军或不同位置排名机械上调。',
  evaluationReason: [
    '2026-12-14本轮确认范围完成后建议维持174，状态已评定，等待用户确认；正式及初始174保持不变，不新增录入列调整记录。转世177、超钻石181、网站未填、豆包177、DP168-175、元宝165-168、千问165-175、Gemini174、历史Codex174全部保留，不平均、不取区间中点，不把不同来源的巅峰或潜力直接当作生涯综合值。',
    '临时清单删除后的边界事项：1986里约州冠军由用户明确排除；2001意超杯本人未出场不录，1991亚军确有出场已录。1987弗拉门戈按库内全国最终排名记第三，并备注Copa União绿组冠军，不按全国冠军或共享冠军另计分。裁定来源：https://noticias.stf.jus.br/postsnoticias/stf-mantem-sport-como-unico-campeao-brasileiro-de-futebol-de-1987/；排名来源：https://pt.wikipedia.org/wiki/Campeonato_Brasileiro_de_Futebol_de_1987。',
    '穆拉塔2007-08泰坦杯及2008、2009超级杯已有球队结果，但未确认本人出场或获授资格，不录；应核实际比赛日、离队日和名单，不能仅按效力年份认定。1995茵宝杯冠军及1997法国四国赛亚军属低优先级友谊赛事，本轮未建实体，不套正式大赛分值。里奥布兰科经历及2005州乙级冠军按用户要求不录。',
    '本菲卡1988-89及穆拉塔2006-07荣誉早于本人加盟赛季，不录；巴西1991、1999美洲杯、1999联合会杯、1996及1998金杯赛未有本轮个人参赛依据，不自动关联。成年国家队81场不含1996国奥6场，奥运铜牌关联巴西且careerId留空，国奥超龄身份已备注。国家队来源：https://www.rsssf.org/miscellaneous/aldair-intl.html；逐季来源：https://en.wikipedia.org/wiki/Aldair#Career_statistics。',
    '2000FIFA世界联队为SOS儿童村慈善赛，不是FIFPRO年度阵容；金足2008为传奇人物而非主奖，未直读主办方历史原件，来源限制保留在成就备注。Onze、ESM及其他媒体或世界杯阵容未核得明确年份名单，不补竞技奖项，不把证据缺口当能力扣分。罗马部分助攻及弗拉门戈联赛统计沿用用户确认口径，不宣称所有比赛统计均独立核全。官方生涯来源：https://www.asroma.com/it/club/storia/hall-of-fame/15264/aldair；其他逐项证据保留在seed-aldair-{careers,team-honors,achievements}.ts及数据库备注。'
  ].join(' ')
};
const assessment = {
  ...previousAssessment,
  evidenceStatus: 'VERIFIED' as const,
  comparisonAssessment: previousAssessment.comparisonAssessment.replace(
    '建议维持174',
    '用户最终确认维持174'
  ),
  evaluationReason: previousAssessment.evaluationReason.replace(
    '2026-12-14本轮确认范围完成后建议维持174，状态已评定，等待用户确认；正式及初始174保持不变，不新增录入列调整记录。',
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
  assert.equal(before.chineseName, '阿尔代尔（Aldair）');
  assert.equal(before.englishName, 'Aldair Nascimento dos Santos');
  assert.equal(before.pa, 174, '正式值已改变，不保存过时建议');
  assert.ok(before.paEvaluation);
  assert.equal(before.paEvaluation.initialPa, 174);
  assert.ok(['UNREVIEWED', 'PARTIAL', 'VERIFIED'].includes(before.paEvaluation.evidenceStatus));
  for (const key of Object.keys(assessment) as Array<keyof typeof assessment>)
    if (key !== 'evidenceStatus' && before.paEvaluation[key] !== null)
      assert.ok(
        before.paEvaluation[key] === assessment[key] ||
          before.paEvaluation[key] === previousAssessment[key],
        '不覆盖其他人工评定'
      );
  assert.equal(before.careers.length, 6);
  assert.ok(before.careers.every((row) => row.startSeason && row.endSeason));
  assert.equal(before.careers.find((row) => row.careerType === 'COUNTRY')?.appearances, 81);
  assert.equal(before.teamHonors.length, 19);
  assert.equal(before.awardRecipients.length, 0);
  assert.equal(before.honors.length, 5);
  assert.ok(before.teamHonors.every((row) => row.status === 'CONFIRMED' && row.isScoring));
  assert.ok(before.honors.every((row) => !row.isScoring && row.score === 0));
  const service = new PlayersService(prisma);
  const baseline = (await service.findHonorSummary({ keyword: uid })).items.find(
    (row) => row.id === before.id
  );
  assert.ok(baseline);
  assert.equal(baseline.teamHonorScore, 108.91);
  assert.equal(baseline.personalAwardScore, 0);
  assert.equal(baseline.achievementScore, 0);
  assert.equal(baseline.totalScore, 108.91);
  if (validateOnly) {
    console.log('预检通过：本轮确认范围已录完，建议174，正式值及来源不变。');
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
    '不得改动正式PA、原始来源、经历、荣誉或调整记录'
  );
  assert.deepEqual(
    (await service.findHonorSummary({ keyword: uid })).items.find((row) => row.id === before.id),
    baseline
  );
  const evaluated = (await service.findPaEvaluations({ keyword: uid })).items.find(
    (row) => row.id === before.id
  );
  assert.equal(evaluated?.evaluation?.suggestedPa, 174);
  assert.equal(evaluated?.evaluation?.evidenceStatus, 'VERIFIED');
  assert.equal(evaluated?.pa, 174);
  console.log('回读通过：正式、建议及初始174，状态已确认；108.91分、原始来源及调整记录不变。');
}

void runSeed(prisma, main);
