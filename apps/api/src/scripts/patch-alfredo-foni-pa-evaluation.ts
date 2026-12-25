import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf2gjs800irknqc6pvm7002';
const keyword = '9000000007';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly), '预检和回读模式不能同时使用');

// 本轮确认范围已录齐；临时清单删除后保留以下来源与处理边界，不自动追加荣誉。
// 1945-46尤文全国决赛组亚军：本人全季3场，已核1945-10-21北区对米兰首发；
// 完整阶段分布及个人名次归属依据仍缺，暂缓，不称因场次少而无资格。
// https://www.national-football-teams.com/player/21341/Alfredo_Foni.html
// https://it.wikipedia.org/wiki/Juventus_Football_Club_1945-1946
// https://www.magliarossonera.it/194546_ufficiali.html
// 1946-47尤文亚军按用户明确确认的6场补录3.2分，未独立核实实物奖牌发放及资格规则；
// 6场不是通用门槛。来源及确认口径已保存在对应PlayerTeamHonor备注和奖杯脚本。
// 福尔纳里杯1930-1932为友谊杯，用户明确决定不录入，亦不转0分展示。
// 人物Palmares列本人；1930-09-14次回合Caimmi (Foni)支持替补出场，1932决赛无本人。
// https://www.laziowiki.org/wiki/Foni_Alfredo
// https://www.laziowiki.org/wiki/Coppa_Fornari
// https://www.laziowiki.org/wiki/Domenica_7_settembre_1930_-_Roma,_campo_Testaccio_-_Lazio-Fiorentina_4-1
// https://www.laziowiki.org/wiki/Domenica_14_settembre_1930_-_Firenze,_stadio_velodromo_Libertas_-_Fiorentina-Lazio_2-1
// https://www.laziowiki.org/wiki/Domenica_26_giugno_1932_-_Roma,_Campo_Testaccio_-_Roma-Lazio_0-3
// 基亚索1947-48亚军：NFT出场为no data，不扩现有1948-49、3场0球的球员经历或关联。
// 尤文1933-34冠军早于加盟；1935中欧杯半决赛不自行转换季军；执教冠军不录球员荣誉。
// https://en.wikipedia.org/wiki/Alfredo_Foni
// 尤文2010年50星重选名单仅为候选，未核最终入选；官方Hall of Fame首批50人无福尼，
// 球衣入馆、传奇标记均不替代名人堂。公园命名、勋章及其他未核历史榜单不新增成就。
// https://football-italia.net/juve-take-back-boniek-star/
// https://www.juventus.com/en/hall-of-fame
// https://www.juventus.com/it/news/articoli/black-white-stories-l-inter-sulla-strada-della-finale
// 1938世界杯最佳阵容按用户确认历史阵容口径计6分，Olympedia/Sporting99与另一套名单
// 分歧及评选主体、日期未明已存获奖备注，不称FIFA当年技术研究组正式授奖或官方追授。
// https://www.olympedia.org/athletes/26050
// https://football.sporting99.com/fifa-world-cup-all-star-team.html
// https://en.wikipedia.org/wiki/FIFA_World_Cup_awards#All-Star_Team_and_Dream_Team
// 三项成就均为0分展示；1936奥运决赛队长、后卫组合及304场8球不再拆项重复计分。
// 经历统计保留用户确认值及已有分歧备注；不重跑经历脚本覆盖后续人工维护。

const previousAssessment = {
  suggestedPa: 167,
  evidenceStatus: 'PARTIAL' as const,
  careerAssessment:
    '尤文长期主力右后卫，1935-36至1941-42连续七季意甲全勤，体现稳定性和持续贡献；1938世界杯淘汰赛主力、1936奥运决赛队长支持大赛表现。按整个成年球员生涯综合评定，执教时期的链式防守声望不计入球员能力。',
  honorAssessment:
    '已确认10项团队荣誉（5冠3亚2季）65.2分、1项个人奖项6分、3项仅展示成就0分，总71.2。世界杯及奥运表现结合本人角色判断，1938最佳阵容保留名单与评选来源分歧；荣誉分不直接换算PA。',
  comparisonAssessment:
    '以梅西198、贝利197为整体标杆，参照当前罗塞塔175、尼尔森170、纳萨兹179校准后卫尺度。福尼的长期主力与大赛贡献已支持现有167，暂缺支持上调的独立能力依据；不因后卫个人奖项少、年代较早或待核荣誉扣分，建议维持167。',
  evaluationReason:
    '本轮用户确认范围已录齐，建议维持167，保存为已评定、等待确认；正式及初始167、录入列和调整记录不变。原始DP145-155、元宝150-160、历史Codex166保留，其他来源缺失不按零分；版本和巅峰/潜力/生涯口径未统一，不平均或取中点。长期主力、七季全勤与世界杯/奥运表现支持现值，执教成就不加球员能力分。1945-46亚军个人归属仍有缺口，基亚索1947-48无出场资料，福尔纳里友谊杯按用户决定排除；以上及其他未录候选的来源、处理结论已转存本脚本，不阻塞PA评定与临时清单清理。'
};
const assessment = {
  ...previousAssessment,
  evidenceStatus: 'VERIFIED' as const,
  evaluationReason:
    '用户确认维持生涯综合PA167；正式、建议及初始PA均167，状态已确认，不新增PA调整记录或批次。原始DP145-155、元宝150-160、历史Codex166保留，其他来源缺失不按零分；版本和巅峰/潜力/生涯口径未统一，不平均或取中点。长期主力、七季全勤与世界杯及奥运表现支持现值，执教成就不计入球员能力。1945-46亚军个人归属仍有缺口，基亚索1947-48无出场资料，福尔纳里友谊杯按用户决定排除；未录候选的来源与处理结论已保留于定向录入脚本，不影响本轮PA确认。'
};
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
  assert.equal(before.uid, keyword);
  assert.equal(before.chineseName, '阿尔弗雷多·福尼');
  assert.equal(before.englishName, 'Alfredo Foni');
  assert.equal(before.pa, 167, '正式PA已变化，停止保存过时建议');
  assert.ok(before.paEvaluation);
  assert.equal(before.paEvaluation.initialPa, 167);
  assert.ok(['UNREVIEWED', 'PARTIAL', 'VERIFIED'].includes(before.paEvaluation.evidenceStatus));
  for (const key of Object.keys(assessment) as Array<keyof typeof assessment>)
    if (key !== 'evidenceStatus' && before.paEvaluation[key] !== null)
      assert.ok(
        before.paEvaluation[key] === previousAssessment[key] ||
          before.paEvaluation[key] === assessment[key],
        `不覆盖其他人工评定：${key}`
      );
  assert.equal(before.careers.length, 6);
  assert.ok(before.careers.every((row) => row.startSeason && row.endSeason));
  assert.equal(before.teamHonors.length, 10);
  assert.ok(
    before.teamHonors.every((row) => row.careerId && row.status === 'CONFIRMED' && row.isScoring)
  );
  assert.ok(!before.teamHonors.some((row) => row.standingId === 'cmsedr2nu006jkn1guqq1rfqq'));
  assert.equal(before.awardRecipients.length, 1);
  assert.equal(before.honors.length, 3);
  assert.ok(before.honors.every((row) => !row.isScoring && row.score === 0));
  const batches = await prisma.playerPaAdjustmentBatch.findMany({ orderBy: { id: 'asc' } });
  const service = new PlayersService(prisma);
  const baseline = (await service.findHonorSummary({ keyword })).items.find(
    (row) => row.id === playerId
  );
  const listBefore = (await service.findHonorListSummary({ keyword })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(baseline && listBefore);
  assert.equal(baseline.teamHonorScore, 65.2);
  assert.equal(baseline.personalAwardScore, 6);
  assert.equal(baseline.achievementScore, 0);
  assert.equal(baseline.totalScore, 71.2);
  assert.equal(before.honorScore, baseline.totalScore);
  if (validateOnly) {
    console.log('预检通过：确认维持167，原始来源、正式PA、荣誉及调整记录不变。');
    return;
  }
  if (!verifyOnly) {
    assert.deepEqual(
      await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include }),
      before,
      '保存前数据已变化，停止覆盖'
    );
    await service.updatePaEvaluation(playerId, { ...assessment, applySuggestedPa: true });
  }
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
    '只确认评定；正式PA、初始值、原始评分、基础资料、经历、荣誉及调整记录不变'
  );
  assert.deepEqual(
    await prisma.playerPaAdjustmentBatch.findMany({ orderBy: { id: 'asc' } }),
    batches
  );
  assert.deepEqual(
    (await service.findHonorSummary({ keyword })).items.find((row) => row.id === playerId),
    baseline
  );
  assert.deepEqual(
    (await service.findHonorListSummary({ keyword })).items.find((row) => row.id === playerId),
    listBefore
  );
  const evaluated = (await service.findPaEvaluations({ keyword })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(evaluated);
  assert.equal(evaluated.pa, 167);
  assert.equal(evaluated.evaluation?.suggestedPa, 167);
  assert.equal(evaluated.evaluation?.evidenceStatus, 'VERIFIED');
  const detail = await service.findOne(playerId);
  assert.equal(detail.honorScore, 71.2);
  assert.equal(detail.teamHonors.length, 10);
  assert.equal(detail.personalHonors.length, 1);
  assert.equal(detail.honors.length, 3);
  const adjusted = (await service.findPaAdjustments({ keyword })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(adjusted);
  assert.equal(adjusted.initialPa, 167);
  assert.equal(adjusted.values.input, 167);
  console.log(
    '回读通过：正式、建议及初始PA167，已确认，录入列167；荣誉71.2分、原始参考和调整记录不变。'
  );
}

void runSeed(prisma, main);
