import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbr00aoknm10vle8q6z';
const verifyOnly = process.argv.includes('--verify-only');
// 临时清单清理后的处理边界：仅录用户确认的28项奖杯、11项奖项、7项0分成就。
// 2008意超杯本人未出场，但个人名单与国米官方列入；按用户确认收录，非通用资格规则。
// https://www.inter.it/en/news/cristian-chivu-new-inter-head-coach
// 克拉约瓦1997-98/1999-00罗杯亚军分别在加盟前/离队后，不按展示年份1998-2000自动关联。
// 阿贾克斯1999意超杯无本人出场依据；2003-04冠军在离队后，不录。
// 罗马2007意超杯冠军不归已转会国米的齐沃；该届记国米亚军。
// 国家队2000欧洲杯八强、2008小组赛不补造前三或四强；教练荣誉不计球员PA。
// https://en.wikipedia.org/wiki/Cristian_Chivu
// https://it.wikipedia.org/wiki/Cristian_Chivu
// 2002荷兰金鞋不是VVCS年度球员或射手奖；2008罗马尼亚足球先生为并列第二。
// https://www.rsssf.org/miscellaneous/roempoy.html
// https://www.rsssf.org/miscellaneous/nedpoy.html
// 历史阵容、勋章、2021法切蒂奖已按用户确认0分展示，原始名单、公报名单、
// 法切蒂具体分项与主办方仍未独立核全，详见成就脚本与数据库备注；不当作额外能力加分。
// 阿贾克斯“史上最年轻队长”比较口径未核，不增加绝对纪录；国家队队长51场待逐场复核。
const previousAssessment = {
  suggestedPa: 168,
  evidenceStatus: 'PARTIAL' as const,
  careerAssessment:
    '阿贾克斯及罗马后防主力，兼任左后卫与中后卫，具备出球、定位球能力和队长领导经验；国米三冠王重要防线成员。伤病限制后期出场与持续性，按整个成年生涯综合判断，不以单次冠军或教练表现代替球员能力。',
  honorAssessment:
    '已完成6段经历、28项团队荣誉（14冠13亚1季）90.98分、11条个人奖项16.75分、7项0分成就，总107.73分。2002荷兰金鞋、UEFA年度阵容及罗马尼亚足球先生多次前三支持个人表现；团队荣誉与三冠成员身份不重复用于拔高PA。',
  comparisonAssessment:
    '以梅西198、贝利197为整体标杆，按本项目160-169优秀顶级联赛主力档评估。对照库内加布里埃尔·米利托168，齐沃的技术全面性、领导经验与国家队贡献支持现有168；欠缺进一步上调至170档所需的长期独立统治力证据，建议维持。',
  evaluationReason:
    '本轮用户确认录入范围已完成，建议维持生涯综合PA168，保存为已评定，等待用户确认，不修改正式值或调整记录。原始转世172、超钻石178、豆包162、DP160-170、元宝165-172、千问165-170、Gemini165-172、历史Codex168原样保留；版本及巅峰/潜力/生涯口径未统一，不平均或取区间中点。荣誉分不直接换算PA，早期及后期伤病和不同防线角色综合考虑；成就原始来源缺口已保留于正式脚本及备注，不阻塞评定。'
};
const assessment = {
  ...previousAssessment,
  evidenceStatus: 'VERIFIED' as const,
  evaluationReason: previousAssessment.evaluationReason.replace(
    '建议维持生涯综合PA168，保存为已评定，等待用户确认，不修改正式值或调整记录。',
    '用户已确认维持生涯综合PA168，状态为已确认；正式及初始PA保持168，不新增调整记录。'
  )
};
const include = {
  careers: true,
  teamHonors: true,
  awardRecipients: true,
  honors: true,
  paEvaluation: true,
  paAdjustmentEntries: true
};
async function main() {
  const before = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
  assert.equal(before.uid, '7200103');
  assert.equal(before.pa, 168);
  assert.equal(before.careers.length, 6);
  assert.equal(before.teamHonors.length, 28);
  assert.equal(before.awardRecipients.length, 11);
  assert.equal(before.honors.length, 7);
  assert.ok(before.honors.every((row) => row.score === 0 && !row.isScoring));
  assert.equal(before.honorScore, 107.73);
  assert.ok(before.paEvaluation);
  for (const [key, value] of Object.entries(assessment)) {
    const current = before.paEvaluation[key as keyof typeof before.paEvaluation];
    assert.ok(
      current === null ||
        current === value ||
        current === previousAssessment[key as keyof typeof previousAssessment] ||
        (key === 'evidenceStatus' && current === 'UNREVIEWED'),
      `保留其他评定：${key}`
    );
  }
  const service = new PlayersService(prisma);
  if (!verifyOnly)
    await service.updatePaEvaluation(playerId, { ...assessment, applySuggestedPa: true });
  const after = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
  assert.ok(after.paEvaluation);
  for (const [key, value] of Object.entries(assessment))
    assert.equal(after.paEvaluation[key as keyof typeof after.paEvaluation], value);
  assert.deepEqual(
    { ...after, paEvaluation: before.paEvaluation },
    before,
    '仅确认评定，正式PA及其他记录不变'
  );
  const summary = (await service.findHonorSummary({ keyword: '7200103' })).items.find(
    (row) => row.id === playerId
  )!;
  assert.equal(summary.totalScore, 107.73);
  console.log(
    JSON.stringify({
      careers: 6,
      teamHonors: 28,
      awards: 11,
      achievements: 7,
      score: summary.totalScore,
      formalPa: after.pa,
      suggestedPa: after.paEvaluation.suggestedPa,
      status: after.paEvaluation.evidenceStatus
    })
  );
}
void runSeed(prisma, main);
