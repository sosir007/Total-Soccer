import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbv00asknm1wvzlduir';
const verifyOnly = process.argv.includes('--verify-only');
// 本轮确认范围完成：9段经历、23项团队荣誉（17冠3亚2季1四强）、3项0分成就。
// 用户明确不录2006国托杯。2015-16巴萨克赛尔实际第四，不录季军。
// 2008欧洲杯按四强，首战后伤缺不表述为全程核心。
// 2009-10最佳球员评选方未核、国家勋章本人名单未核、可选里程碑不扩录。
// 马竞2012-13国王杯、其他俱乐部亚季军及欧战四强为未确认扩展候选，不自动追加。
// 早期/单场杯赛个人原始资格缺口与来源见seed-emre-belozoglu-team-honors.ts。
// 来源：英文人物页、AA退役报道、国米官方档案；不声称穷尽全部历史评选。
const previousAssessment = {
  suggestedPa: 166,
  evidenceStatus: 'PARTIAL' as const,
  careerAssessment:
    '技术细腻的左脚中场，具备摆脱、组织、定位球与对抗能力；加拉塔萨雷崛起、国米阶段展现高水平，之后长期贡献于费内巴切、巴萨克赛尔及土耳其国家队。伤病与五大联赛阶段出勤、稳定性限制更高生涯档位。',
  honorAssessment:
    '23项团队荣誉65.05分、3项0分成就，暂无确认的竞技个人奖项。2002世界杯季军的重要贡献、国内长期组织作用支持现值；2008欧洲杯仅首战后伤缺，不将四强等同全程核心。FIFA100和国米球迷奖不重复代表统治力，荣誉分不换算PA。',
  comparisonAssessment:
    '以梅西198、贝利197为整体标杆，按160-169优秀顶级联赛主力档综合校准，建议维持166。认可其创造力、领袖作用和长生涯，同时缺少持续五大联赛顶尖核心表现以支持170以上；不平均各来源或取区间中点。',
  evaluationReason:
    '用户决定国托杯不录后，本轮确认范围收尾，建议生涯综合PA维持166，保存已评定待确认，正式及初始166不变，不新增调整记录。转世167、超钻石174、豆包160-165、DP165-175、元宝155-160、千问163、Gemini162-168、历史Codex166及网站空值原样保留；来源版本及潜力/巅峰/生涯口径未统一，不作为独立同口径投票。旧核心定评、定位和球队贡献保持不变。'
};

const assessment = {
  ...previousAssessment,
  evidenceStatus: 'VERIFIED' as const,
  evaluationReason: previousAssessment.evaluationReason.replace(
    '建议生涯综合PA维持166，保存已评定待确认，正式及初始166不变，不新增调整记录。',
    '用户确认生涯综合PA维持166，状态已确认，正式及初始166不变，不新增调整记录。'
  )
};

const include = {
  careers: true,
  teamHonors: true,
  honors: true,
  awardRecipients: true,
  paEvaluation: true,
  paAdjustmentEntries: true
};
async function main() {
  const before = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
  assert.equal(before.pa, 166);
  assert.equal(before.honorScore, 65.05);
  assert.equal(before.careers.length, 9);
  assert.equal(before.teamHonors.length, 23);
  assert.equal(before.honors.length, 3);
  assert.equal(before.awardRecipients.length, 0);
  assert.ok(before.paEvaluation);
  for (const [key, value] of Object.entries(assessment)) {
    const current = before.paEvaluation[key as keyof typeof before.paEvaluation];
    assert.ok(
      current === null ||
        current === value ||
        current === previousAssessment[key as keyof typeof previousAssessment] ||
        (key === 'evidenceStatus' && current === 'UNREVIEWED'),
      key
    );
  }
  if (!verifyOnly)
    await new PlayersService(prisma).updatePaEvaluation(playerId, {
      ...assessment,
      applySuggestedPa: true
    });
  const after = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
  assert.ok(after.paEvaluation);
  for (const [key, value] of Object.entries(assessment))
    assert.equal(after.paEvaluation[key as keyof typeof after.paEvaluation], value);
  assert.deepEqual({ ...after, paEvaluation: before.paEvaluation }, before);
  const { updatedAt: oldTime, ...oldEvaluation } = before.paEvaluation;
  const { updatedAt: newTime, ...newEvaluation } = after.paEvaluation;
  assert.ok(oldTime && newTime);
  assert.deepEqual(newEvaluation, { ...oldEvaluation, ...assessment });
  console.log(
    JSON.stringify({
      careers: 9,
      teamHonors: 23,
      achievements: 3,
      awards: 0,
      score: after.honorScore,
      formalPa: after.pa,
      suggestedPa: after.paEvaluation.suggestedPa,
      status: after.paEvaluation.evidenceStatus
    })
  );
}
void runSeed(prisma, main);
