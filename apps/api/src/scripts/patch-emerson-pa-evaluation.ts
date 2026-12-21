import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03he200cuknm1t0sfrd39';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
const previousAssessment = {
  suggestedPa: 175,
  evidenceStatus: 'PARTIAL' as const,
  careerAssessment:
    '世界级防守型中场，兼具拦截、位置判断、传球和攻防衔接。格雷米奥、勒沃库森、罗马及尤文时期的持续主力贡献支持175；皇马及米兰阶段影响力下降，不能把巅峰能力当作整个生涯，也不按晚期赛季机械平均。',
  honorAssessment:
    '22条奖杯104.34分、1999-00踢球者德甲阵容1项2分、2011格雷米奥星光大道1条仅展示0分，总106.34。罗马意甲冠军及巴西1999美洲杯、2005联合会杯实际贡献支持评价；尤文被撤销冠军和2002世界杯不计，奖杯与相关个人表现不重复折算能力。',
  comparisonAssessment:
    '以梅西198、贝利197为总体标杆，参考库内雷东多178、比达尔176，建议175世界级档。埃默森的防守和稳定性突出，雷东多的控场创造力及比达尔的前后场影响力提供相邻尺度；角色差异并非逐分公式，不因个人奖项较少机械扣分。',
  evaluationReason:
    '2026-12-18本轮确认范围已录齐，建议175等待用户确认，正式及初始PA172保留，不新增调整记录。原始转世181、超钻石178、网站176、豆包178-182、DP170-175、元宝168-172、千问155-165、Gemini168及历史Codex172不改；来源版本和巅峰/潜力/生涯口径未统一，不取平均或区间中点，106.34荣誉分不是PA公式。高乔州赛事、APSL及邀请赛暂不扩录，kicker原始完整阵容未独立复核的说明保留于获奖记录，不因资料缺口扣分。'
};
const assessment = {
  ...previousAssessment,
  suggestedPa: 173,
  evidenceStatus: 'VERIFIED' as const,
  careerAssessment:
    '世界级防守型中场，兼具拦截、位置判断、传球和攻防衔接。格雷米奥、勒沃库森、罗马及尤文时期有持续主力贡献；皇马及米兰阶段影响力下降。按整个成年生涯综合评定，用户最终采用173，不把巅峰能力等同于全部生涯，也不按晚期赛季机械平均。',
  comparisonAssessment:
    '以梅西198、贝利197为总体标杆，参考库内雷东多178、比达尔176，用户最终确认埃默森173，定位世界级防守型中场。防守、稳定性和攻防衔接是主要贡献；角色差异并非逐分公式，不因个人奖项较少机械扣分。',
  evaluationReason:
    '2026-12-18用户最终确认正式PA173，替代本轮最初175的建议；建议同步173、状态已确认，初始172不变，变更写入现有“录入”批次，不新建列。原始转世181、超钻石178、网站176、豆包178-182、DP170-175、元宝168-172、千问155-165、Gemini168及历史Codex172保留；来源版本和巅峰/潜力/生涯口径未统一，不取平均或区间中点，106.34荣誉分不是PA公式。未录候选及kicker证据边界保留，不因资料缺口扣分。'
};

// 临时清单删除后保留范围边界及来源，不据此自动补录。
// 高乔州1995/1996冠军缺赛事本体及逐届本人参与补证；不得套保利斯塔。
// APSL2016/2017常规赛第一及2017总冠军未建档，2016资格未核；不将常规赛与总冠军重复计数。
// 2000泰国国王杯、2005贺岁邀请赛不优先建档；单场胜利不当完整赛事冠军。
// 2007皇马西超无本人已核实参赛证据，暂不关联；不是已证明从未出场。
// 2001罗马意超和1995洲际杯无实际出场，尤文两冠已撤销；2002世界杯赛前被Ricardinho替换。
// 三国联赛夺冠和国家队首秀进球摘要不另录；不推定其他历史榜单或年度奖入选。
// https://en.wikipedia.org/wiki/Emerson_(footballer,_born_1976)
// https://it.wikipedia.org/wiki/Emerson_Ferreira_da_Rosa
// https://www.rsssf.org/miscellaneous/br-emerson-intl.html
// https://en.wikipedia.org/wiki/2001_Supercoppa_Italiana
// https://en.wikipedia.org/wiki/1995_Intercontinental_Cup
// https://en.wikipedia.org/wiki/2007_Supercopa_de_Espa%C3%B1a
// https://www.bayer04.de/en-us/news/bayer04/birthday-boy-of-the-month-2-emerson-turns-50
// https://gremio.net/conteudo/index/57
const include = {
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } },
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  nationalities: { orderBy: { countryId: 'asc' as const } }
};

async function main() {
  const before = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
  assert.equal(before.uid, '41039859');
  assert.equal(before.englishName, 'Émerson Ferreira da Rosa');
  assert.ok([172, 173].includes(before.pa ?? 0), '不覆盖已变化的正式值');
  assert.ok(before.paEvaluation);
  assert.equal(before.paEvaluation.initialPa, 172);
  if (before.paEvaluation.evidenceStatus === 'VERIFIED')
    assert.equal(before.paEvaluation.suggestedPa, 173, '不覆盖其他已确认值');
  for (const key of Object.keys(assessment) as Array<keyof typeof assessment>)
    if (key !== 'evidenceStatus' && before.paEvaluation[key] !== null)
      assert.ok(
        before.paEvaluation[key] === previousAssessment[key] ||
          before.paEvaluation[key] === assessment[key],
        '不覆盖其他人工建议'
      );
  const batches = await prisma.playerPaAdjustmentBatch.findMany({ orderBy: { id: 'asc' } });
  const inputBatch = [...batches]
    .filter((row) => row.label === '录入')
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id.localeCompare(a.id))[0];
  assert.ok(inputBatch, '必须复用已有录入列');
  assert.equal(before.careers.length, 9);
  assert.equal(before.teamHonors.length, 22);
  assert.ok(
    before.teamHonors.every((row) => row.careerId && row.status === 'CONFIRMED' && row.isScoring)
  );
  assert.equal(before.awardRecipients.length, 1);
  assert.equal(before.honors.length, 1);
  assert.equal(before.honors[0].name, '入选格雷米奥星光大道');
  assert.equal(before.honors[0].isScoring, false);
  const service = new PlayersService(prisma);
  const baseline = (await service.findHonorSummary({ keyword: before.uid })).items;
  assert.equal(baseline.length, 1);
  assert.equal(baseline[0].totalScore, 106.34);
  if (validateOnly) {
    console.log('预检通过：正式及建议改为173、已确认，初始172保留，复用录入列。');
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
    {
      ...after,
      pa: before.pa,
      updatedAt: before.updatedAt,
      paEvaluation: before.paEvaluation,
      paAdjustmentEntries: before.paAdjustmentEntries
    },
    before,
    '只更新正式PA、评定及录入列，不改原始参考、经历、荣誉或其他关联'
  );
  const entry = after.paAdjustmentEntries.filter((item) => item.batchId === inputBatch.id);
  assert.equal(entry.length, 1);
  assert.equal(entry[0].pa, 173);
  for (const existing of before.paAdjustmentEntries.filter(
    (item) => item.batchId !== inputBatch.id
  ))
    assert.deepEqual(
      after.paAdjustmentEntries.find((item) => item.id === existing.id),
      existing
    );
  assert.equal(
    after.paAdjustmentEntries.length,
    before.paAdjustmentEntries.length +
      (before.paAdjustmentEntries.some((item) => item.batchId === inputBatch.id) ? 0 : 1)
  );
  assert.deepEqual(
    await prisma.playerPaAdjustmentBatch.findMany({ orderBy: { id: 'asc' } }),
    batches
  );
  const summary = (await service.findHonorSummary({ keyword: before.uid })).items;
  assert.deepEqual(
    summary.map((item) => ({ ...item, pa: before.pa })),
    baseline
  );
  const row = (await service.findPaEvaluations({ keyword: before.uid })).items.find(
    (item) => item.id === playerId
  );
  assert.ok(row);
  assert.equal(row.pa, 173);
  assert.equal(row.evaluation?.suggestedPa, 173);
  assert.equal(row.evaluation?.evidenceStatus, 'VERIFIED');
  console.log(
    '回读通过：正式及建议173、已确认，初始172，现有录入列173；荣誉106.34分、原始参考和其他关联不变。'
  );
}

void runSeed(prisma, main);
