import assert from 'node:assert/strict';
import { PrismaClient } from '@prisma/client';
import { runSeed } from './helpers/competition-seed.js';
const prisma = new PrismaClient();
const verifyOnly = process.argv.includes('--verify-only');
// 保留原始参考，不新增正式PA调整记录。
// 用户确认维持159；不更改正式PA或原始参考值。
const patch = {
  suggestedPa: 159,
  evidenceStatus: 'PARTIAL',
  careerAssessment:
    '河床重要中卫、巴拉圭1998和2002世界杯主力，两次入选El País南美年度最佳阵容；站位、抢断、头球和领导力突出。西甲经历未证明长期豪门核心水平，后期伤病与出勤影响持续性。',
  honorAssessment:
    '用户批准范围已完成：16条团队荣誉（10冠5亚1季）、2项个人奖项、3项0分成就；团队51.80分、奖项8分、总分59.80。荣誉分不直接换算PA。',
  comparisonAssessment:
    '建议维持159，接近优秀顶级联赛主力档边界。南美赛场表现和国家队贡献支持现有评级；不足以仅按冠军总数推到世界级档。用户已确认维持159，正式值与建议值一致。',
  evaluationReason:
    '用户已确认本轮PA评定维持159；正式PA159及原始参考不变，不新增数值调整记录。排除全部邀请赛；奥林匹亚1990各项、1991各项、1992南美足联杯亚军、1994联赛亚军，以及河床2004 Clausura冠军、2003南美杯亚军，因个人资格证据不足未录，不等于证明没有。圣保罗2000年上半年奖杯早于加盟；科洛科洛下半年冠军及南美杯亚军未录；河床1998优胜者杯实际1999举行，已离队。U23预选赛个人资格不足不录。经历统计仍按用户截图，未统一全赛事口径；1997南美足球先生第四名为0分成就。来源：https://en.wikipedia.org/wiki/Celso_Ayala https://www.footballdatabase.eu/es/jugador/detalles/4888-celso-ayala https://www.rsssf.org/miscellaneous/sampoy97.html https://es.wikipedia.org/wiki/Equipo_Ideal_de_Am%C3%A9rica https://www.lance.com.br/sao-paulo/espera-colman-busca-redencao-paraguaia-apos-anos.html 。已确认录入范围收尾后删除临时文件。'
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
      where: { id: 'cmqf03hcd00bcknm1nxf12w36' },
      include
    });
    assert.equal(before.englishName, 'Celso Ayala');
    assert.equal(before.pa, 159);
    assert.equal(before.honorScore, 59.8);
    assert.ok(before.paEvaluation);
    assert.deepEqual(
      [
        before.careers.length,
        before.teamHonors.length,
        before.awardRecipients.length,
        before.honors.length
      ],
      [10, 16, 2, 3]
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
