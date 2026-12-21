import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbj00agknm1wiuzq21r';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
const previousAssessment = {
  suggestedPa: 171,
  evidenceStatus: 'PARTIAL' as const,
  careerAssessment:
    '技术型进攻中场，控球、摆脱、创造性传球和进攻组织突出，巴西联赛个人表现及拉科鲁尼亚首冠贡献支持世界级定位。按整个成年生涯评定，不把技术集锦或单季高峰当作长期常态；顶级联赛持续性、稳定性和国家队贡献限制进一步上调。',
  honorAssessment:
    '已录14条团队荣誉43.29分、3条个人奖项5.25分、2条仅展示成就0分，总分48.54。1996巴西金球、1993及1996巴西银球支持个人高度，西甲首冠和1997美洲杯按实际角色理解，不与相应贡献成就重复代表多份能力。1991里约州冠军缺赛事本体未录，2003奥地利超级杯缺本人参与证据暂不录，不因资料缺口扣减能力。',
  comparisonAssessment:
    '以梅西198、贝利197为整体标杆，参考库内吉雷瑟177的长期组织核心与国家队贡献、卡雷卡172的跨联赛表现，建议德贾明哈171，保持世界级技术型中场定位。相邻球员角色不同，仅用于生涯层级校准；不按奖杯总分、国家队场次或技术天赋单项直接排序。',
  evaluationReason:
    '2026-12-18保存本轮生涯综合建议171，状态已评定，等待用户确认；正式和初始PA170不变，不新增调整记录。转世175、超钻石177、豆包168-170、DP165-175、元宝165-170、千问172-175、Gemini178及历史Codex171原样保留，网站来源缺失不按零分，不求平均、不取区间中点或按票数决定。相对170建议上调1分，依据是已确认的巴西联赛个人认可与拉科鲁尼亚组织贡献，而非荣誉补录自动加分。临时清单保留至1991里约州冠军缺项处理完成；2002-03奥地利杯0出场不录，奥地利超级杯参与待核，青年队及退役室内足球不并入本轮成年十一人制荣誉。'
};
const previousConfirmedAssessment = {
  ...previousAssessment,
  suggestedPa: 170,
  evidenceStatus: 'VERIFIED' as const,
  comparisonAssessment:
    '以梅西198、贝利197为整体标杆，参考库内吉雷瑟177的长期组织核心与国家队贡献、卡雷卡172的跨联赛表现，用户最终确认德贾明哈沿用170，保持世界级技术型中场定位。相邻球员角色不同，仅用于生涯层级校准；不按奖杯总分、国家队场次或技术天赋单项直接排序。',
  evaluationReason:
    '2026-12-18用户最终确认继续170，替代本轮171建议；正式、建议与初始PA均170，状态已确认，不新增调整记录。转世175、超钻石177、豆包168-170、DP165-175、元宝165-170、千问172-175、Gemini178及历史Codex171原样保留，网站来源缺失不按零分，不求平均、不取区间中点或按票数决定。技术创造力与组织贡献支持世界级定位，综合持续性、稳定性与国家队贡献维持170，不因荣誉补录自动加分。临时清单继续保留：1991里约州冠军缺赛事本体未录，2003奥地利超级杯缺本人参与证据暂不录；2002-03奥地利杯0出场不录，青年队及退役室内足球不并入本轮成年十一人制荣誉。'
};
const assessment = {
  ...previousConfirmedAssessment,
  honorAssessment:
    '已录15条团队荣誉44.79分（10冠3亚2季）、3条个人奖项5.25分、2条仅展示成就0分，总分50.04。1996巴西金球、1993及1996巴西银球支持个人高度，西甲首冠和1997美洲杯按实际角色理解，不与相应贡献成就重复代表多份能力。1991里约州冠军已核实本人出场并补录1.50分；2003奥地利超级杯已核实本人未出场，按俱乐部参赛口径不录。',
  evaluationReason:
    '用户最终确认继续170，替代本轮171建议；正式、建议与初始PA均170，状态已确认，不新增调整记录。转世175、超钻石177、豆包168-170、DP165-175、元宝165-170、千问172-175、Gemini178及历史Codex171原样保留，网站来源缺失不按零分，不求平均、不取区间中点或按票数决定。技术创造力与组织贡献支持世界级定位，综合持续性、稳定性与国家队贡献维持170，不因荣誉补录自动加分。本轮确认范围已完成：1991里约州冠军依据1991-12-02对坎普格兰德首发及1991-11-18对圣克里斯托旺替补记录补录，https://flaestatistica.com.br/jogos/flamengo-campo-grande-02-12-1991 。2003奥地利超级杯依据完整出场名单排除，https://www.austria-archiv.at/spiel.php?Spiel_ID=9697 。2002-03奥地利杯0出场不录，青年队及退役室内足球不并入本轮成年十一人制荣誉；临时清单按用户此前要求清理，来源保留在录入脚本及记录备注。'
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
  const before = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
  assert.equal(before.uid, '7749188');
  assert.equal(before.chineseName, '德贾明哈（Djalminha）');
  assert.equal(before.pa, 170, '正式值已变，停止保存过时建议');
  assert.ok(before.paEvaluation);
  assert.equal(before.paEvaluation.initialPa, 170);
  assert.ok(['UNREVIEWED', 'PARTIAL', 'VERIFIED'].includes(before.paEvaluation.evidenceStatus));
  for (const key of Object.keys(assessment) as Array<keyof typeof assessment>) {
    if (key !== 'evidenceStatus' && before.paEvaluation[key] !== null)
      assert.ok(
        before.paEvaluation[key] === previousAssessment[key] ||
          before.paEvaluation[key] === previousConfirmedAssessment[key] ||
          before.paEvaluation[key] === assessment[key],
        '不覆盖其他人工评定'
      );
  }
  if (before.paEvaluation.evidenceStatus === 'VERIFIED')
    assert.equal(before.paEvaluation.suggestedPa, 170, '不覆盖其他已确认值');
  assert.equal(before.careers.length, 10);
  assert.ok(
    before.careers
      .filter((row) => row.careerType === 'CLUB' && row.showInClubProfile)
      .every((row) => row.startSeason && row.endSeason)
  );
  assert.equal(before.teamHonors.length, 15);
  assert.ok(before.teamHonors.every((row) => row.careerId && row.status === 'CONFIRMED'));
  assert.equal(before.awardRecipients.length, 3);
  assert.equal(before.honors.length, 2);
  assert.ok(before.honors.every((row) => !row.isScoring && row.score === 0));
  const service = new PlayersService(prisma);
  const baseline = (await service.findHonorSummary({ keyword: before.uid })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(baseline);
  assert.equal(baseline.totalScore, 50.04);
  assert.equal(baseline.teamHonorScore, 44.79);
  assert.equal(baseline.personalAwardScore, 5.25);
  assert.equal(baseline.achievementScore, 0);
  if (validateOnly) {
    console.log('预检通过：用户确认沿用170，原始来源、经历、荣誉和调整记录不变。');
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
  assert.deepEqual({ ...after, paEvaluation: before.paEvaluation }, before);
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
  assert.equal(evaluated.evaluation?.suggestedPa, 170);
  assert.equal(evaluated.evaluation?.evidenceStatus, 'VERIFIED');
  assert.equal(evaluated.pa, 170);
  console.log('回读通过：正式、建议及初始PA均170，已确认；原始来源及荣誉50.04分不变。');
}

void runSeed(prisma, main);
