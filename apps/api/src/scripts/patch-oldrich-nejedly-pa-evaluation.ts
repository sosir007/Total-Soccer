import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf2gju800l1knqcd8dhtec1';
const keyword = 'Oldřich Nejedlý';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const previousAssessment = {
  suggestedPa: 176,
  evidenceStatus: 'PARTIAL' as const,
  careerAssessment:
    '战前捷克斯洛伐克代表性技术型内锋，兼具配合组织和高效终结；斯巴达十年核心、联赛187场162球及国家队44场29球体现持续贡献。按整个成年生涯综合评定，不只看1934世界杯高峰，也不把晚期低级别经历机械平均为能力下降。',
  honorAssessment:
    '已录12条奖杯（5冠7亚）41.5分、1934世界杯金靴与最佳阵容两项9分、3条仅展示成就0分，总分50.5。世界杯亚军核心及两届正赛7球支持大赛表现，四次联赛冠军支持长期俱乐部贡献；金靴、帽子戏法等相关表现不重复折算PA。',
  comparisonAssessment:
    '以梅西198、贝利197为总体标杆，对照战前组织型内锋巴隆切里175、世界级射手莱因克尔176及组织中场吉雷瑟177，建议176的世界级档。终结与配合组织兼备，个人大赛贡献突出，但不凭单届金靴推至180以上；不同年代、位置仅作档位校准，不视为逐分精确差距。',
  evaluationReason:
    '2026-12-17本轮确认范围录入完成，建议176等待用户确认，正式及初始PA173不改，不新增调整记录。转世176、网站173为已有参考，版本与巅峰/潜力/生涯口径未统一；豆包185、DP165-175、元宝176-179、千问176-184、Gemini178、历史Codex178原样保留，超钻石缺失不按零分，不求平均或按票数定值，AI不作为独立权威。综合持续性、终结与组织贡献，175-176属可讨论范围，本次建议176；50.5荣誉分不直接换算PA。1934铜球、欧洲联队等暂缓候选及早期统计口径差异不作为能力扣分。'
};
const assessment = {
  ...previousAssessment,
  suggestedPa: 173,
  evidenceStatus: 'VERIFIED' as const,
  comparisonAssessment:
    '以梅西198、贝利197为总体标杆，用户最终确认内耶德里沿用173，定位世界级技术型内锋。参考战前巴隆切里175、莱因克尔176及吉雷瑟177的项目尺度，结合斯巴达长期核心和世界杯贡献判断，不将角色、年代差异转为逐分精确差距，也不因补齐荣誉自动上调。',
  evaluationReason:
    '2026-12-17用户最终确认保持173不变，替代本轮最初176的建议；正式、建议及初始PA均173，状态已确认，不新增调整记录。转世176、网站173、豆包185、DP165-175、元宝176-179、千问176-184、Gemini178、历史Codex178原样保留，超钻石缺失不按零分；各来源版本及巅峰/潜力/生涯口径未统一，不机械平均或按票数定值，不把AI当作独立权威。斯巴达长期核心及世界杯表现支持世界级定位，荣誉50.5分不是PA公式；铜球、欧洲联队等暂缓候选和早期统计口径差异不作为能力扣分。'
};

// 临时清单删除后保留未录候选与口径边界，不自动追加或覆盖经历。
// 1934铜球仅见人物条目，未核独立评选名单或FIFA追授；不当正式历史铜球。
// 欧洲联队仅有官方回顾的提名描述，年份、性质和实际出场未核，不当年度最佳阵容。
// 队内射手、地区杯、邀请赛及执教荣誉不优先追加，未核历史榜单不推定入选。
// NFT逐季斯巴达进球汇总与187场162球有差异，保留用户确认联赛口径；官方415场388球包含更广比赛。
// 拉科夫尼克早期起始年1926/1928存在分歧，结束赛季为用户采用年份整季登记，未逐季证实。
// 国家队44/29含1939年波希米亚—摩拉维亚1场1球，沿用已确认足协合并口径，不重复建经历。
// https://en.wikipedia.org/wiki/Old%C5%99ich_Nejedl%C3%BD
// https://en.wikipedia.org/wiki/FIFA_World_Cup_awards
// https://sparta.cz/cs/novinky/43849-pojmenoval-bych-ho-nejedlini
// https://www.national-football-teams.com/player/20157/Oldrich_Nejedly.html
// https://www.fotbal.cz/repre/hrac/hraci/29265
const snapshotInclude = {
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } },
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  nationalities: { orderBy: { countryId: 'asc' as const } }
};

async function main() {
  const before = await prisma.player.findUniqueOrThrow({
    where: { id: playerId },
    include: snapshotInclude
  });
  assert.equal(before.uid, '9000000003');
  assert.equal(before.chineseName, '奥尔德里希·内耶德里');
  assert.equal(before.englishName, keyword);
  assert.equal(before.pa, 173, '正式值已变化，停止保存旧建议');
  assert.ok(before.paEvaluation);
  assert.equal(before.paEvaluation.initialPa, 173);
  assert.ok(['UNREVIEWED', 'PARTIAL', 'VERIFIED'].includes(before.paEvaluation.evidenceStatus));
  for (const key of Object.keys(assessment) as Array<keyof typeof assessment>)
    if (key !== 'evidenceStatus' && before.paEvaluation[key] !== null)
      assert.ok(
        before.paEvaluation[key] === previousAssessment[key] ||
          before.paEvaluation[key] === assessment[key],
        '不覆盖其他人工评定'
      );
  if (before.paEvaluation.evidenceStatus === 'VERIFIED')
    assert.equal(before.paEvaluation.suggestedPa, 173, '不覆盖其他已确认值');
  assert.equal(before.careers.length, 4);
  assert.equal(before.teamHonors.length, 12);
  assert.equal(before.awardRecipients.length, 2);
  assert.equal(before.honors.length, 3);
  assert.ok(before.honors.every((row) => !row.isScoring && row.score === 0));
  const service = new PlayersService(prisma);
  const baseline = (await service.findHonorSummary({ keyword })).items;
  assert.equal(baseline.length, 1);
  assert.equal(baseline[0].totalScore, 50.5);
  if (validateOnly) {
    console.log('预检通过：确认沿用173，原始参考、调整记录和全部荣誉不变。');
    return;
  }
  if (!verifyOnly)
    await service.updatePaEvaluation(playerId, { ...assessment, applySuggestedPa: true });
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
  assert.deepEqual({ ...after, paEvaluation: before.paEvaluation }, before);
  assert.deepEqual((await service.findHonorSummary({ keyword })).items, baseline);
  const rows = (await service.findPaEvaluations({ keyword })).items;
  assert.equal(rows.length, 1);
  assert.equal(rows[0].evaluation?.suggestedPa, 173);
  assert.equal(rows[0].evaluation?.evidenceStatus, 'VERIFIED');
  assert.equal(rows[0].pa, 173);
  console.log('回读通过：正式、建议及初始均173，已确认；原始评分、调整记录与荣誉50.5分不变。');
}

void runSeed(prisma, main);
