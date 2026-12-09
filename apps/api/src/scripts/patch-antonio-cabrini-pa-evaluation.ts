import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const verifyOnly = process.argv.includes('--verify-only');
const uid = '2008509';
const assessment = {
  suggestedPa: 178,
  evidenceStatus: 'VERIFIED' as const,
  careerAssessment:
    '世界级攻防左后卫，尤文13季及意大利长期主力经历支持其持续性；边路往返、插上进攻、传中和防守配合是主要价值。按整个成年生涯综合评定，不将1982世界杯或单季巅峰代表全部生涯，也不作逐季算术平均。',
  honorAssessment:
    '已录21条团队荣誉（14冠4亚1季2殿）、10条个人奖项12分、4条仅展示成就，总分165.20。六次意甲、欧洲三大杯及1982世界杯中的实际贡献是主要参考；首个尤文赛季并非绝对主力，媒体阵容1分及名人堂不额外推高能力，不把冠军、阵容和全满贯重复当作独立贡献。',
  comparisonAssessment:
    '以梅西198、贝利197为整体标杆，用户最终确认178，维持世界级边后卫定位，低于同位置参照布雷默182、法切蒂184。长期豪门和国家队主力贡献得到认可，但补齐奖杯和媒体阵容不构成必须上调的理由；相邻分值属于项目主观校准，不是精确测量。',
  evaluationReason:
    '2026-12-09用户最终确认继续178不变，替代本轮最初180的建议；正式、建议和初始PA均为178，状态已确认，数值未变，不新增调整记录。认可长期攻防贡献及持续性，补齐荣誉不直接推动上调。转世178、超钻石185、网站173、豆包176、DP170-178、元宝168-173、千问175-185、Gemini178、历史Codex178原样保留；各来源版本及巅峰/潜力/生涯口径未统一，不求平均或按票数定值。荣誉165.20分不换算PA；Sport阵容等暂缓候选及资料缺口不自动扣分。原核心定评中的“首位全满贯后卫”未确认，不作为本轮独占性成就或加分依据。'
};
const snapshotInclude = {
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } },
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } }
};

async function main() {
  const players = await prisma.player.findMany({ where: { uid }, include: snapshotInclude });
  assert.equal(players.length, 1, '球员UID必须唯一');
  const before = players[0];
  assert.equal(before.chineseName, '安东尼奥·卡布里尼');
  assert.ok(before.paEvaluation);
  assert.equal(before.pa, 178, '正式值变化后不覆盖为旧建议');
  assert.ok(['UNREVIEWED', 'PARTIAL', 'VERIFIED'].includes(before.paEvaluation.evidenceStatus));
  assert.ok([null, 178, 180].includes(before.paEvaluation.suggestedPa));
  if (before.paEvaluation.evidenceStatus === 'VERIFIED') {
    assert.equal(before.paEvaluation.suggestedPa, 178, '不覆盖其他已确认建议值');
  }
  assert.equal(before.careers.length, 5);
  assert.equal(before.teamHonors.length, 21);
  assert.equal(before.awardRecipients.length, 10);
  assert.equal(before.honors.length, 4);
  const service = new PlayersService(prisma);
  const baseline = (await service.findHonorSummary({ keyword: uid })).items[0];
  assert.equal(baseline.teamHonorScore, 153.2);
  assert.equal(baseline.awardScore, 12);
  assert.equal(baseline.achievementScore, 0);
  assert.equal(baseline.totalScore, 165.2);
  if (!verifyOnly) {
    await service.updatePaEvaluation(before.id, { ...assessment, applySuggestedPa: true });
  }
  const after = await prisma.player.findUniqueOrThrow({
    where: { id: before.id },
    include: snapshotInclude
  });
  assert.ok(after.paEvaluation);
  const expected = {
    ...before.paEvaluation,
    ...assessment,
    updatedAt: after.paEvaluation.updatedAt
  };
  assert.deepEqual(after.paEvaluation, expected, '原始参考评分及其他评定字段必须保留');
  assert.deepEqual(
    { ...after, paEvaluation: before.paEvaluation },
    before,
    '正式PA、初始值、录入列、经历和荣誉不得改变'
  );
  assert.deepEqual((await service.findHonorSummary({ keyword: uid })).items[0], baseline);
  const evaluated = (await service.findPaEvaluations({ keyword: uid })).items[0];
  assert.equal(evaluated.evaluation?.suggestedPa, 178);
  assert.equal(evaluated.evaluation?.evidenceStatus, 'VERIFIED');
  assert.equal(evaluated.pa, 178);
  console.log(
    '回读通过：正式、建议及初始PA178，已确认；来源评分、录入列和荣誉165.20均不变，未新增调整记录。'
  );
}

void runSeed(prisma, main);
