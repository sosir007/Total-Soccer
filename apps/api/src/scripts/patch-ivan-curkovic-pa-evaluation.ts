import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbz00awknm1rutgqo3a';
const verifyOnly = process.argv.includes('--verify-only');
// 本轮确认范围已录齐；删除临时清单后保留未录项目的证据边界。
// 游击1965–66欧冠亚军：未取得本人当届出场或明确个人获奖依据；不认定从未获奖。
// https://www.rsssf.org/ec/ec196566.html 决赛首发门将为Šoškić。
// 1971地中海运动会：RSSSF确认南斯拉夫冠军，但无个人名单；人物档案所载
// 1971业余队4场未直接关联该届赛事，不挂到1963–1970成年国家队经历。
// https://www.rsssf.org/tablesm/medgames71.html
// https://www.reprezentacija.rs/curkovic-ivan/
// 1980–81法国杯亚军：本人该季仅3场联赛，无法国杯出场，未录。
// https://www.asse-stats.com/ivan-curkovic/1980-1981
// 2005荣誉军团骑士勋章按用户接受的截图及旧资料录入0分，未取得法国授勋原始公告，
// 年份和级别不宣称官方独立核验；限制同时保存在成就备注。
// 1985-04-02体育表彰：reprezentacija.rs称“Zlatnu značku Francuske”，
// 未确定正式法文名称，不混同荣誉军团，不新增。1974–75欧冠四强未核个人参与，不录。
// https://www.asse-stats.com/ivan-curkovic 正式383场、414失球、145零封，
// 不采用含友谊赛或其他口径的扩大数字，不重复拆分成就；管理任职不加球员能力分。
const previousAssessment = {
  suggestedPa: 165,
  evidenceStatus: 'PARTIAL' as const,
  careerAssessment:
    '圣埃蒂安黄金时期长期主力门将，383场正式比赛及145次零封体现持续贡献；法甲三连冠、三次法国杯冠军及1976欧洲冠军杯决赛主力经历支持其生涯高度。南斯拉夫成年队19场，国家队贡献结合当时竞争环境评价，不因代表国映射改变历史归属。',
  honorAssessment:
    '已录15项团队荣誉（8冠3亚4季）55.45分、0项竞技个人奖项、1项0分成就，总分55.45。1980–81法甲冠军为3场联赛参与，不能当作全季主力；国家授勋不换算竞技能力，荣誉分不直接换算PA。',
  comparisonAssessment:
    '按成年球员生涯综合口径建议维持165。长期主力、国内统治期及欧冠决赛表现支持现值，现有个人能力与国际比赛证据不足以支持上调；不因年代较早、个人奖项缺失或待核荣誉扣分。不同评分来源未统一版本及巅峰、潜力、生涯口径，不平均或取中点。',
  evaluationReason:
    '本轮用户确认的录入范围已完成，建议维持PA165，保存为已评定、待用户确认；正式及初始PA165和调整记录不变。原始超钻石176、豆包145-155、DP145-155、元宝155-165、历史Codex164及其他空值原样保留。游击1966欧冠亚军与1971地中海运动会缺个人资格关联依据，1981法国杯无出场未录；1985体育表彰名称未明、1975欧冠四强未核个人参与，不新增。2005国家授勋按用户接受的来源限制仅展示0分，未取得官方授勋公告。上述边界已保存在本脚本及录入备注，临时清单清理不表示所有历史候选均已独立核实。'
};
const assessment = {
  ...previousAssessment,
  evidenceStatus: 'VERIFIED' as const,
  evaluationReason: previousAssessment.evaluationReason.replace(
    '本轮用户确认的录入范围已完成，建议维持PA165，保存为已评定、待用户确认；',
    '用户确认生涯综合PA维持165，评定状态已确认；'
  )
};
const include = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};
async function main() {
  await prisma.$transaction(
    async (tx) => {
      const before = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.equal(before.uid, '41008952');
      assert.equal(before.pa, 165);
      assert.equal(before.honorScore, 55.45);
      assert.equal(before.careers.length, 4);
      assert.ok(before.careers.every((row) => row.startSeason && row.endSeason));
      assert.equal(before.teamHonors.length, 15);
      assert.equal(before.awardRecipients.length, 0);
      assert.equal(before.honors.length, 1);
      assert.ok(before.honors.every((row) => !row.isScoring && row.score === 0));
      assert.equal(before.achievement, null);
      assert.ok(before.paEvaluation);
      assert.equal(before.paEvaluation.initialPa, 165);
      for (const [key, value] of Object.entries(assessment)) {
        const current = before.paEvaluation[key as keyof typeof assessment];
        assert.ok(
          current === null ||
            current === value ||
            current === previousAssessment[key as keyof typeof previousAssessment] ||
            (key === 'evidenceStatus' && current === 'UNREVIEWED'),
          `不覆盖其他评定：${key}`
        );
      }
      if (!verifyOnly)
        await tx.playerPaEvaluation.update({ where: { playerId }, data: assessment });
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.ok(after.paEvaluation);
      assert.deepEqual(after.paEvaluation, {
        ...before.paEvaluation,
        ...assessment,
        updatedAt: after.paEvaluation.updatedAt
      });
      assert.deepEqual({ ...after, paEvaluation: before.paEvaluation }, before);
      console.log(
        JSON.stringify({
          mode: verifyOnly ? '回读' : '保存',
          formalPa: after.pa,
          suggestedPa: after.paEvaluation.suggestedPa,
          status: after.paEvaluation.evidenceStatus,
          honorScore: after.honorScore,
          adjustments: after.paAdjustmentEntries.length
        })
      );
    },
    { timeout: 30000 }
  );
}
void runSeed(prisma, main);
