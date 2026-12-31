import assert from 'node:assert/strict';
import { PrismaClient } from '@prisma/client';
import { runSeed } from './helpers/competition-seed.js';
const prisma = new PrismaClient();
const verifyOnly = process.argv.includes('--verify-only');
// 用户确认维持160；保留原始参考，不新增数值调整记录。
const patch = {
  suggestedPa: 160,
  evidenceStatus: 'VERIFIED',
  careerAssessment:
    '凯泽斯劳滕夺冠队长与组织核心之一，德甲累计265场；瑞士成年队79场6球，参加1994世界杯及1996欧洲杯。传球、节奏控制和比赛阅读突出，但拜仁第二段及国米时期未持续确立核心地位，后期伤病影响出勤。',
  honorAssessment:
    '本轮确认录入范围完成：10段经历、19项团队荣誉、3项个人奖项及4项0分成就，总荣誉分77.50。凯泽德甲冠军体现核心贡献，拜仁2001欧冠为赛事参与者而非决赛主力，奖杯分不直接换算PA。',
  comparisonAssessment:
    '按160–169优秀顶级联赛主力档校准，用户确认维持160。德甲争冠队组织核心、国家队领袖及持续贡献支持该档；豪门适应表现与后期持续性不足以支持170世界级档。不是对原始参考分取平均。',
  evaluationReason:
    '本轮曾建议163，用户决定维持160，建议与正式值均160，状态已确认；正式与初始PA160不变，不新增调整记录。原始转世169、超钻石160、豆包159、DP160-168、元宝158-162、千问155-165、Gemini165、历史Codex163及网站空值原样保留；来源版本、口径与独立性未统一。用户确认范围完成，临时文件删除，来源在各专项脚本及记录保留。未录候选：1988草蜢超级杯亚军、1988-89瑞士杯草蜢/阿劳归属、1998凯泽联赛杯亚军仍需个人资格核查；草蜢1988-89联赛亚军为半季离队口径待核；2002-03拜仁双冠不自动归属离队球员；1994金球第21名未核完整表而未录。排除草蜢1989-90联赛和杯赛冠军、阿劳1987-88联赛季军、凯泽1995-96德国杯及1996-97德乙冠军、教练与预备队荣誉、杯赛四强。草蜢首段81/5及助攻沿用用户截图，未全部独立核实；瑞士79/6与NFT78场A级赛加1场非FIFA记录保留差异。参考链接：https://de.wikipedia.org/wiki/Ciriaco_Sforza https://www.kicker.de/ciriaco-sforza/laufbahn https://www.rsssf.org/miscellaneous/zwit-recintlp.html 。上述缺口不阻塞PA建议，也不当作能力扣分。'
};
async function main() {
  await prisma.$transaction(async (tx) => {
    const include = {
      paEvaluation: true,
      paAdjustmentEntries: { orderBy: { id: 'asc' as const } },
      careers: true,
      teamHonors: true,
      awardRecipients: true,
      honors: true
    };
    const before = await tx.player.findUniqueOrThrow({
      where: { id: 'cmqf03heg00daknm1lrv35qjg' },
      include
    });
    assert.equal(before.englishName, 'Ciriaco Sforza');
    assert.equal(before.pa, 160);
    assert.equal(before.honorScore, 77.5);
    assert.ok(before.paEvaluation);
    assert.deepEqual(
      [
        before.careers.length,
        before.teamHonors.length,
        before.awardRecipients.length,
        before.honors.length
      ],
      [10, 19, 3, 4]
    );
    if (!verifyOnly)
      await tx.playerPaEvaluation.update({ where: { playerId: before.id }, data: patch });
    const after = await tx.player.findUniqueOrThrow({ where: { id: before.id }, include });
    assert.deepEqual({ ...after, paEvaluation: before.paEvaluation }, before);
    assert.deepEqual(
      { ...after.paEvaluation, updatedAt: before.paEvaluation.updatedAt },
      { ...before.paEvaluation, ...patch }
    );
    console.log(
      JSON.stringify({
        mode: verifyOnly ? '回读' : '评定',
        pa: after.pa,
        suggestedPa: after.paEvaluation?.suggestedPa,
        status: after.paEvaluation?.evidenceStatus,
        honorScore: after.honorScore
      })
    );
  });
}
void runSeed(prisma, main);
