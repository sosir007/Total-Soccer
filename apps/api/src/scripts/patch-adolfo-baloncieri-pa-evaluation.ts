import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf2gjuq00llknqcohr038tz';
const keyword = 'Adolfo Baloncieri';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const assessment = {
  suggestedPa: 175,
  evidenceStatus: 'PARTIAL' as const,
  careerAssessment:
    '战前意大利代表性组织型内锋，兼具传球组织、进攻衔接及进球能力；都灵奇迹三重奏中的核心角色和意大利国家队47场25球支持其高水平定位。按成年生涯综合能力评定，结合长期贡献判断，不以单场7球推定常态能力，也不因年代久远或个人奖项尚未建立而自动扣分。',
  honorAssessment:
    '本轮已确认范围录入5条团队荣誉（2冠1亚1季1殿），合计19.2分；暂无可确认的正式个人奖项，2条成就均仅展示0分。1927-28意大利顶级联赛冠军、1927-30中欧国际杯冠军及1928奥运铜牌支持俱乐部和国家队贡献。1926-27都灵冠军已撤销，不按两次有效联赛冠军或连冠计入；奖杯总分不直接换算PA，早期个人奖项机会有限也不等于个人能力低。',
  comparisonAssessment:
    '以梅西198、贝利197为总体标杆，对照已确认吉雷瑟177、雷东多178及同时代罗塞塔175，建议巴隆切里维持175的世界级档。其组织与进球兼备有历史依据，但现有证据不足以支持180以上超级球星档；不同角色和时代仅作档位校准，不能把相邻分值理解为精确可测的能力差距。',
  evaluationReason:
    '2026-12-10完成本轮已确认经历及荣誉后，建议沿用175，等待用户确认；本次只保存建议与简评，正式及初始PA175、录入列和调整记录不变。转世183为玩家自制历史档参考，豆包177、DP172-180、元宝175-178、千问155-165、Gemini175及历史Codex177原样保留，超钻石和网站缺失不按零分。来源版本及巅峰、潜力或生涯口径未统一，不机械平均、不按票数决定，也不把AI回答当作独立权威；综合组织能力、进球贡献与持续性，175合理，176-177属可讨论相邻范围。19.2分不是能力上限，补录荣誉本身不构成上调理由。奥运11场8球沿用此前人物资料，本轮未重新逐场复算；未核实名人堂、勋章及可选摘要不作为扣分依据。'
};

// 临时清单清理后保留未录入项目的依据，避免后续将候选当作已确认荣誉。
// 都灵名人堂的英文维基引文是2010年Supereva同名人物栏目，未核官方授予名单；
// 2010文章时间和2016存档时间均不当作入选年份。
// CONI金质荣誉缺授予年份及分支，不当作奥运金牌；1930王冠骑士勋章不优先录足球荣誉。
// 47场25球、曾保持47次出场及28次队长纪录不再拆成就，普通数据已在经历中体现。
// 亚历山德里亚用户确认123/74，意语逐季123/75差异保留在经历备注；不覆盖用户口径。
// 1924奥运并列第五、分区成绩、纪念邀请赛及执教冠军不补为球员有效奖杯。
// 来源：https://it.wikipedia.org/wiki/Adolfo_Baloncieri
// https://www.olympedia.org/athletes/25989
// https://web.archive.org/web/20160304192058/http://guide.supereva.it/torino_fc/interventi/2010/07/hall-of-fame-adolfo-baloncieri
// 已录奖杯和成就的逐项来源保留在同名team-honors、achievements种子脚本和数据库备注。
const snapshotInclude = {
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } },
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } }
};

async function main() {
  const before = await prisma.player.findUniqueOrThrow({
    where: { id: playerId },
    include: snapshotInclude
  });
  assert.equal(before.chineseName, '阿道夫·巴隆切里');
  assert.equal(before.englishName, keyword);
  assert.equal(before.pa, 175, '正式值已变，停止保存过时建议');
  assert.ok(before.paEvaluation);
  assert.equal(before.paEvaluation.initialPa, 175);
  assert.ok(['UNREVIEWED', 'PARTIAL'].includes(before.paEvaluation.evidenceStatus));
  for (const key of Object.keys(assessment) as Array<keyof typeof assessment>) {
    if (key !== 'evidenceStatus' && before.paEvaluation[key] !== null)
      assert.equal(before.paEvaluation[key], assessment[key], '不覆盖人工维护的评定');
  }
  assert.equal(before.careers.length, 6);
  assert.equal(before.teamHonors.length, 5);
  assert.equal(before.awardRecipients.length, 0);
  assert.equal(before.honors.length, 2);
  assert.ok(before.honors.every((honor) => !honor.isScoring && honor.score === 0));
  const service = new PlayersService(prisma);
  const baseline = (await service.findHonorSummary({ keyword })).items;
  assert.equal(baseline.length, 1);
  assert.equal(baseline[0].teamHonorScore, 19.2);
  assert.equal(baseline[0].personalAwardScore, 0);
  assert.equal(baseline[0].achievementScore, 0);
  assert.equal(baseline[0].totalScore, 19.2);
  if (validateOnly) {
    console.log('预检通过：仅保存建议PA175与简评，正式PA、原始评分及荣誉不变。');
    return;
  }
  if (!verifyOnly) await service.updatePaEvaluation(playerId, assessment);
  const after = await prisma.player.findUniqueOrThrow({
    where: { id: playerId },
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
    '正式PA、初始值、原始评分、经历、荣誉和调整记录不得改变'
  );
  assert.deepEqual((await service.findHonorSummary({ keyword })).items, baseline);
  const rows = (await service.findPaEvaluations({ keyword })).items;
  assert.equal(rows.length, 1);
  assert.equal(rows[0].evaluation?.suggestedPa, 175);
  assert.equal(rows[0].evaluation?.evidenceStatus, 'PARTIAL');
  assert.equal(rows[0].pa, 175);
  console.log('回读通过：建议175待确认，正式及初始175、原始评分及荣誉19.2分不变。');
}

void runSeed(prisma, main);
