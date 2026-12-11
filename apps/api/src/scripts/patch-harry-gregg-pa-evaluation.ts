import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hb900a6knm1aez0c0gv';
const uid = '41000550';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const previousAssessment = {
  suggestedPa: 174,
  evidenceStatus: 'PARTIAL' as const,
  careerAssessment:
    '曼联重要主力门将，北爱尔兰代表性门将。1958世界杯表现及曼联247次正式比赛出场支持其高水平定位；按成年生涯综合能力评定，不把单届世界杯高峰当作整个生涯常态。后期伤病与出场减少影响持续性，但不以国家队25场或所处年代机械扣分。未录入的斯托克城短期经历不等于没有发生，也不因用户精简录入范围扣分。',
  honorAssessment:
    '用户确认的本轮范围已录3条曼联亚军7.9分、1958世界杯最佳阵容6分及历史最佳门将3分，个人奖项合计9分，总分16.9；3条成就均仅展示0分。最佳门将与同届阵容按既有专项折半，不作为两份完全独立的巅峰证据重复加权。门将历史评选缺独立原始证据的限制已保留，不称1958年获颁现代金手套。按用户决定不关联俱乐部冠军，不因奖杯少直接推断能力低；救援事迹、纪录转会及MBE/OBE不转为竞技能力加分。',
  comparisonAssessment:
    '以梅西198、贝利197为总体标杆，按门将同位置对照已确认萨莫拉182、范德萨181、普法夫179，建议格雷格维持174。他有值得肯定的大赛高峰与曼联主力表现，但长期最高水平的持续证据弱于这些标杆，目前不足以支持上调至178-180。174作为本项目世界级门将档定位合理，相邻分差属于主观校准，不代表可精确测量的跨时代实力差距。',
  evaluationReason:
    '2026-12-11本轮用户确认的经历、奖杯、奖项、成就和基础资料已完成，建议维持174，等待用户最终确认；仅保存建议和简评，正式及初始PA174、录入列与调整记录不变。超钻石178、网站174、豆包177、DP160-168、元宝165-170、千问155-165、Gemini176-179、历史Codex176原样保留；转世缺失不按零分。玩家档是重要参考，AI回答不作为独立权威；巅峰、潜力及生涯口径与版本未统一，不机械平均、不按多数票选值。综合大赛表现、俱乐部贡献及持续性，174合理，175-176可作相邻讨论值，但本轮没有充分上调理由。16.9分不是能力上限；未核实名人堂、本土锦标赛及四强候选不作为扣分依据。'
};
const assessment = {
  ...previousAssessment,
  evidenceStatus: 'VERIFIED' as const,
  evaluationReason: previousAssessment.evaluationReason.replace(
    '建议维持174，等待用户最终确认；仅保存建议和简评，正式及初始PA174、录入列与调整记录不变。',
    '用户最终确认维持174，状态已确认；正式、建议及初始PA均174，录入列与调整记录不变。'
  )
};

// 临时清单删除后保留未录入项目边界，已录项目来源另存于同名种子脚本及数据库备注。
// 用户只录3条亚军，明确排除1962-63足总杯冠军；其他俱乐部冠军不因在队自动继承。
// 1964-65正式比赛0场，1966-67联赛2场后离队；1957社区盾在加盟前，1963/1965未参赛。
// 欧冠1957-58、1965-66及足总杯1965-66四强未录；四强不能冒充季军。
// 英国本土锦标赛候选需逐届核出场和共享冠军；既有项目口径仅展示，本轮未授权补录。
// 1963-64本土锦标赛有1963年11月对英格兰末次出场线索，不因自然年生涯止于1963排除。
// 北爱尔兰足协名人堂专题的2020文章日期不等于入选年份；英格兰名人堂年份未核，均未录。
// 1958世界杯八强仅为摘要候选，不再单列成就；斯托克城经历、失球及零封按用户要求不补。
// 转会费足协23750英镑与MUFCInfo23500有差异，仅保留门将纪录不填确定金额。
// 足协全文有358场合计及1952年18岁等错误，不整体照搬；国家队25场而非贴吧20场。
// 来源：https://www.irishfa.com/news/2020/may/ni-hall-of-fame-harry-gregg
// https://www.mufcinfo.com/manupag/a-z_player_archive/a-z_player_archive_pages/gregg_harry.html
// https://nationalfootballmuseum.com/halloffame/harry-gregg/
// https://www.rsssf.org/miscellaneous/fifa-awards.html#yashin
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
  assert.equal(before.uid, uid);
  assert.equal(before.chineseName, '哈里·格雷格');
  assert.equal(before.englishName, 'Harry Gregg');
  assert.equal(before.pa, 174, '正式值已变化，停止保存旧建议');
  assert.ok(before.paEvaluation);
  assert.equal(before.paEvaluation.initialPa, 174);
  assert.ok(['UNREVIEWED', 'PARTIAL', 'VERIFIED'].includes(before.paEvaluation.evidenceStatus));
  for (const key of Object.keys(assessment) as Array<keyof typeof assessment>) {
    if (key !== 'evidenceStatus' && before.paEvaluation[key] !== null)
      assert.ok(
        before.paEvaluation[key] === previousAssessment[key] ||
          before.paEvaluation[key] === assessment[key],
        '不覆盖其他人工评定'
      );
  }
  if (before.paEvaluation.evidenceStatus === 'VERIFIED')
    assert.equal(before.paEvaluation.suggestedPa, 174, '不覆盖其他已确认值');
  assert.equal(before.careers.length, 3);
  assert.equal(before.teamHonors.length, 3);
  assert.equal(before.awardRecipients.length, 2);
  assert.equal(before.honors.length, 3);
  assert.ok(before.honors.every((row) => !row.isScoring && row.score === 0));
  assert.ok(before.teamHonors.every((row) => row.status === 'CONFIRMED' && row.isScoring));
  const service = new PlayersService(prisma);
  const baseline = (await service.findHonorSummary({ keyword: uid })).items;
  assert.equal(baseline.length, 1);
  assert.equal(baseline[0].teamHonorScore, 7.9);
  assert.equal(baseline[0].personalAwardScore, 9);
  assert.equal(baseline[0].achievementScore, 0);
  assert.equal(baseline[0].totalScore, 16.9);
  if (validateOnly) {
    console.log('预检通过：用户确认PA174，原始参考、调整记录和荣誉不变。');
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
    '不得改变正式PA、原始评分、基础资料、经历、荣誉或调整记录'
  );
  assert.deepEqual((await service.findHonorSummary({ keyword: uid })).items, baseline);
  const rows = (await service.findPaEvaluations({ keyword: uid })).items;
  assert.equal(rows.length, 1);
  assert.equal(rows[0].evaluation?.suggestedPa, 174);
  assert.equal(rows[0].evaluation?.evidenceStatus, 'VERIFIED');
  assert.equal(rows[0].pa, 174);
  console.log(
    '回读通过：正式、建议及初始PA174，状态已确认，原始评分、调整记录和荣誉16.9分均不变。'
  );
}

void runSeed(prisma, main);
