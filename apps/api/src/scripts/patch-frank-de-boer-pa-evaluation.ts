import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hb500a2knm1nz989evk';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const assessment = {
  suggestedPa: 174,
  evidenceStatus: 'VERIFIED' as const,
  careerAssessment:
    '长期担任阿贾克斯和荷兰国家队核心后卫，兼任中后卫与左后卫，出球、长传、定位球及阅读比赛突出；巴萨时期继续保持高水平主力贡献。按整个成年生涯综合评价，速度、回追及一对一防守并非同代最高档，不以单次巅峰或后期出勤作简单平均。',
  honorAssessment:
    '本轮确认29条团队荣誉111.02分、3项个人奖项12分、3条仅展示成就0分，总123.02分。主要依据阿贾克斯欧冠和联盟杯夺冠中的核心贡献、1998世界杯及2000欧洲杯最佳阵容和112场国家队履历；ESM1995-96按2026-12-11新口径计媒体附加1分。冠军数量和总分不直接换算PA，教练成绩不计入。',
  comparisonAssessment:
    '以梅西198、贝利197为总体标杆，用户最终确认维持174，属于170-179世界级档。参考库内卡布里尼178、布雷默182、法切蒂184、巴雷西191，不因组织能力突出就等同历史最顶尖防守球员，也不因缺少高分个人奖而机械压低后卫。174与玩家参考中的173接近，综合生涯表现合理，不采用本轮最初176的建议。',
  evaluationReason: [
    '2026-12-11用户最终确认继续保持174，替代本轮最初176的建议；正式、建议及初始PA均174，状态已确认，数值未变，不新增调整记录。转世181、超钻石173、网站173为重要玩家参考；豆包178、DP170-180、元宝160-165、千问168、Gemini172-176、历史Codex174全部保留，来源版本及巅峰/潜力/生涯口径未统一，不取平均或按票数定值。综合长期组织型后卫贡献、大赛表现及防守局限，沿用174，不进入180以上超级球星档。',
    '本轮确认范围完成；以下边界项不阻塞PA评定：',
    '1998-99荷兰杯：1998-10-29对UDI 19首发90分钟，但1999年1月离队，个人冠军归属待用户确认，本轮未录。',
    '1998荷兰超级杯：逐场表记拒绝参赛，未录亚军；1999超级杯在离队后，不录。',
    '赖扬2005埃米尔杯冠军为球员条目错误，赛事冠军是萨德，不录；2004届不以转会年份推定个人归属。',
    '边界来源：https://www.afc-ajax.info/nl/voetballer/frank-de-boer/wedstrijden；国家队：https://www.rsssf.org/miscellaneous/fdeboer-intl.html。其余来源保留在各项已录荣誉备注中。',
    '世界杯及欧洲杯历史原始新闻存档未直读；金足传奇名单由球员条目与历届名单交叉确认。阿贾克斯434场44球采用既定口径；巴萨255场17球13助攻等沿用用户确认，并不宣称全部独立核实。'
  ].join(' ')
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
  const before = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
  assert.equal(before.uid, '354');
  assert.equal(before.englishName, 'Frank de Boer');
  assert.equal(before.pa, 174, '正式PA已改变，停止保存过时建议');
  assert.ok(before.paEvaluation);
  assert.equal(before.paEvaluation.initialPa, 174);
  assert.ok(
    ['UNREVIEWED', 'PARTIAL', 'VERIFIED'].includes(before.paEvaluation.evidenceStatus),
    '未知评定状态'
  );
  assert.ok([null, 174, 176].includes(before.paEvaluation.suggestedPa));
  if (before.paEvaluation.evidenceStatus === 'VERIFIED')
    assert.equal(before.paEvaluation.suggestedPa, 174, '不覆盖其他已确认建议值');
  assert.equal(before.careers.length, 6);
  assert.equal(before.teamHonors.length, 29);
  assert.equal(before.awardRecipients.length, 3);
  assert.equal(before.honors.length, 3);
  assert.ok(before.honors.every((row) => !row.isScoring && row.score === 0));
  const service = new PlayersService(prisma);
  const baseline = (await service.findHonorSummary({ keyword: '354' })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(baseline);
  assert.equal(baseline.totalScore, 123.02);
  assert.equal(baseline.teamHonorScore, 111.02);
  assert.equal(baseline.personalAwardScore, 12);
  if (validateOnly) {
    console.log('预检通过：用户确认正式与建议174，数值不变。');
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
    '不得改正式PA、来源评分、荣誉或调整记录'
  );
  assert.deepEqual(
    (await service.findHonorSummary({ keyword: '354' })).items.find((row) => row.id === playerId),
    baseline
  );
  const evaluated = (await service.findPaEvaluations({ keyword: '354' })).items.find(
    (row) => row.id === playerId
  );
  assert.equal(evaluated?.evaluation?.suggestedPa, 174);
  assert.equal(evaluated?.evaluation?.evidenceStatus, 'VERIFIED');
  assert.equal(evaluated?.pa, 174);
  console.log('回读通过：正式、建议及初始174，已确认；原始来源、荣誉123.02分及调整记录不变。');
}

void runSeed(prisma, main);
