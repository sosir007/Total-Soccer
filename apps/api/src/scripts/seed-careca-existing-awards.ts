import assert from 'node:assert/strict';
import { AwardTargetType } from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const official = 'https://www.saopaulofc.net/careca-completa-50-anos-e-recebe-homenagem/';
const seeds = [
  {
    code: 'FIFA_WORLD_CUP_GOLDEN_BOOT',
    category: '世界杯二级专项奖',
    scope: 'WORLD',
    competition: 'FIFA_WORLD_CUP',
    year: 1986,
    rank: 2,
    placement: '银靴奖',
    score: 3,
    rule: 'WORLD_CUP_LEVEL_2_SPECIALTY_RANK_2',
    ruleScore: 3,
    source: 'https://en.wikipedia.org/wiki/Careca#Honours',
    note: '1986世界杯5球银靴，复用金靴本体第二名，不建重复银靴本体；本次没有本人世界杯最佳阵容，不作专项折半。'
  },
  {
    code: 'BRAZIL_SERIE_A_TOP_SCORER',
    category: '国联二级专项奖',
    scope: 'LEAGUE',
    competition: 'BRAZIL_SERIE_A',
    year: 1986,
    rank: 1,
    placement: '最佳射手',
    score: 1.5,
    rule: 'LEAGUE_TOP_LEVEL_2_SPECIALTY_RANK_1',
    ruleScore: 2,
    source: official,
    note: '圣保罗，1986巴甲25球最佳射手，基础2乘巴西系数0.75。本轮尚未录入Placar银球阵容奖，暂计1.5分；将来补入同届计分阵容后由统一组合规则自动折半为0.75分，不预先修改规则。'
  },
  {
    code: 'CAMPEONATO_PAULISTA_TOP_SCORER',
    category: '二级国联二级专项奖',
    scope: 'LEAGUE',
    competition: 'CAMPEONATO_PAULISTA',
    year: 1985,
    rank: 1,
    placement: '最佳射手',
    score: 0.75,
    rule: 'LEAGUE_SECOND_LEVEL_2_SPECIALTY_RANK_1',
    ruleScore: 1,
    source: official,
    note: '圣保罗，1985保利斯塔锦标赛23球最佳射手。州级顶级联赛复用既有二级国联专项规则，基础1乘巴西系数0.75，不误作全国巴甲金靴。'
  },
  {
    code: 'SOUTH_AMERICAN_FOOTBALLER_OF_THE_YEAR',
    category: '洲际一级综合奖',
    scope: 'CONFEDERATION',
    competition: null,
    year: 1986,
    rank: 2,
    placement: '第二名',
    score: 2,
    rule: 'CONFEDERATION_ANNUAL_LEVEL_1_OVERALL_RANK_2',
    ruleScore: 2,
    source: 'https://www.rsssf.org/miscellaneous/sampoy86.html',
    note: '1986《El País》南美足球先生第二名，第一名阿尔萨门迪；按库内1986起主流评选口径，不重复录同年《El Mundo》延续排名。不是南美年度最佳阵容。'
  }
];
const snapshotInclude = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  assert.equal(seeds.length, 4);
  const result = await prisma.$transaction(
    async (tx) => {
      const players = await tx.player.findMany({
        where: { chineseName: '卡雷卡（Careca）', englishName: 'Antônio de Oliveira Filho' },
        include: snapshotInclude
      });
      assert.equal(players.length, 1, '球员须按姓名唯一匹配，不使用占位UID');
      const before = players[0];
      let created = 0;
      for (const seed of seeds) {
        const award = await tx.award.findUniqueOrThrow({ where: { code: seed.code } });
        assert.equal(award.targetType, AwardTargetType.PLAYER);
        assert.equal(award.scopeType, seed.scope);
        assert.equal(award.category, seed.category);
        assert.equal(award.enabled, true);
        const rule = await tx.awardRule.findUniqueOrThrow({ where: { code: seed.rule } });
        assert.equal(rule.baseScore * rule.coefficient, seed.ruleScore);
        assert.ok(rule.enabled && !rule.topAward);
        let competitionEditionId: string | null = null;
        if (seed.competition) {
          const competition = await tx.competition.findUniqueOrThrow({
            where: { code: seed.competition }
          });
          assert.equal(award.competitionId, competition.id);
          const editions = await tx.competitionEdition.findMany({
            where: { competitionId: competition.id, year: seed.year }
          });
          assert.equal(editions.length, 1, `${seed.code}赛事届次须唯一`);
          competitionEditionId = editions[0].id;
        } else {
          assert.equal(award.competitionId, null);
          const confederations = await tx.confederation.findMany({
            where: { code: 'CONMEBOL' }
          });
          assert.equal(confederations.length, 1);
          assert.equal(award.confederationId, confederations[0].id);
        }
        const matches = await tx.awardEdition.findMany({
          where: {
            awardId: award.id,
            OR: [{ year: seed.year }, { name: `${seed.year}年` }, { name: String(seed.year) }]
          }
        });
        assert.ok(matches.length <= 1, `${seed.code}同年届次须唯一`);
        let edition = matches[0];
        const existingEdition = edition;
        const priorRecipients = edition
          ? await tx.awardRecipient.findMany({ where: { editionId: edition.id } })
          : [];
        if (!edition && !validateOnly && !verifyOnly)
          edition = await tx.awardEdition.create({
            data: {
              awardId: award.id,
              name: `${seed.year}年`,
              year: seed.year,
              season: seed.scope === 'LEAGUE' ? String(seed.year) : null,
              competitionEditionId,
              externalUrl: seed.source,
              remark: '仅补卡雷卡获奖记录，不表示本届所有获奖者已录齐。'
            }
          });
        if (verifyOnly) assert.ok(edition, `${seed.code}奖项届次缺失`);
        if (edition) {
          assert.equal(edition.year, seed.year);
          assert.equal(edition.competitionEditionId, competitionEditionId);
          const data = {
            editionId: edition.id,
            targetType: AwardTargetType.PLAYER,
            playerId: before.id,
            clubId: null,
            countryId: null,
            rank: seed.rank,
            placement: seed.placement,
            externalUrl: seed.source,
            remark: `2026-12-16用户确认先录已有奖项，不创建缺失奖项本体。${seed.note}`
          };
          const saved = await tx.awardRecipient.findUnique({
            where: {
              editionId_targetType_playerId: {
                editionId: edition.id,
                targetType: AwardTargetType.PLAYER,
                playerId: before.id
              }
            }
          });
          if (saved)
            for (const key of Object.keys(data) as Array<keyof typeof data>)
              assert.equal(saved[key], data[key], `${seed.code}不覆盖已有不同获奖记录`);
          if (verifyOnly) assert.ok(saved, `${seed.code}本人记录缺失`);
          if (!saved && !validateOnly && !verifyOnly) {
            await tx.awardRecipient.create({ data });
            created += 1;
          }
        }
        assert.deepEqual(
          await tx.award.findUniqueOrThrow({ where: { id: award.id } }),
          award,
          '不改奖项本体'
        );
        assert.deepEqual(
          await tx.awardRule.findUniqueOrThrow({ where: { id: rule.id } }),
          rule,
          '不改评分规则'
        );
        if (existingEdition)
          assert.deepEqual(
            await tx.awardEdition.findUniqueOrThrow({ where: { id: existingEdition.id } }),
            existingEdition
          );
        for (const row of priorRecipients)
          assert.deepEqual(
            await tx.awardRecipient.findUniqueOrThrow({ where: { id: row.id } }),
            row,
            '保留其他球员的获奖记录'
          );
      }
      const after = await tx.player.findUniqueOrThrow({
        where: { id: before.id },
        include: snapshotInclude
      });
      assert.deepEqual(
        { ...after, awardRecipients: before.awardRecipients },
        before,
        '不得修改其他球员资料、经历、奖杯、成就或PA'
      );
      assert.equal(after.awardRecipients.length, before.awardRecipients.length + created);
      for (const row of before.awardRecipients)
        assert.deepEqual(
          after.awardRecipients.find((item) => item.id === row.id),
          row
        );
      if (!validateOnly) assert.ok(after.awardRecipients.length >= 4);
      console.log(
        `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：4条已有奖项，新增${created}条。`
      );
      return before;
    },
    { timeout: 30000 }
  );
  if (validateOnly) return;
  const service = new PlayersService(prisma);
  const summary = (await service.findHonorSummary({ keyword: '卡雷卡' })).items.find(
    (row) => row.id === result.id
  );
  const list = (await service.findHonorListSummary({ keyword: '卡雷卡' })).items.find(
    (row) => row.id === result.id
  );
  const detail = await service.findOne(result.id);
  assert.ok(summary && list);
  const additionalAwardsRecorded = detail.personalHonors.some(
    (row) => row.edition.award.code === 'BRAZIL_BOLA_DE_PRATA' && row.edition.year === 1986
  );
  assert.equal(summary.awardCount, additionalAwardsRecorded ? 9 : 4);
  assert.equal(summary.personalAwardScore, additionalAwardsRecorded ? 17.25 : 7.25);
  assert.equal(summary.teamHonorCount, 15);
  assert.equal(summary.teamHonorScore, 46.66);
  assert.equal(summary.totalScore, additionalAwardsRecorded ? 63.91 : 53.91);
  assert.equal(list.totalScore, summary.totalScore);
  assert.equal(detail.honorScore, summary.totalScore);
  assert.equal(detail.pa, result.pa);
  for (const seed of seeds) {
    const rows = detail.personalHonors.filter(
      (row) => row.edition.award.code === seed.code && row.edition.year === seed.year
    );
    assert.equal(rows.length, 1);
    assert.equal(rows[0].isScoring, true);
    assert.equal(rows[0].rank, seed.rank);
    const scores: Array<{ competitionName: string | null; label: string; score: number }> =
      Object.values(summary.scoreDetails)
        .flat()
        .filter(
          (row) =>
            row.competitionName ===
              (seed.code === 'FIFA_WORLD_CUP_GOLDEN_BOOT'
                ? '世界杯银靴奖'
                : (rows[0].edition.award.shortName ?? rows[0].edition.award.name)) &&
            row.label.includes(String(seed.year))
        );
    assert.equal(scores.length, 1);
    assert.equal(
      scores[0].score,
      additionalAwardsRecorded && seed.code === 'BRAZIL_SERIE_A_TOP_SCORER' ? 0.75 : seed.score
    );
  }
  const cache = { awardCount: summary.awardCount, honorScore: summary.awardScore };
  if (!verifyOnly) await prisma.player.update({ where: { id: result.id }, data: cache });
  const saved = await prisma.player.findUniqueOrThrow({ where: { id: result.id } });
  assert.equal(saved.awardCount, cache.awardCount);
  assert.equal(saved.honorScore, cache.honorScore);
  assert.equal(saved.pa, result.pa);
  assert.equal(saved.topAwardCount, result.topAwardCount);
  console.log(
    JSON.stringify({
      awardCount: summary.awardCount,
      personalAwardScore: summary.personalAwardScore,
      teamHonorScore: summary.teamHonorScore,
      totalScore: summary.totalScore,
      pa: saved.pa,
      scoring: seeds.map(({ code, score }) => ({
        code,
        score: additionalAwardsRecorded && code === 'BRAZIL_SERIE_A_TOP_SCORER' ? 0.75 : score
      }))
    })
  );
}

void runSeed(prisma, main);
