import { inferAwardType } from '../awards/award-type.js';
import assert from 'node:assert/strict';
import {
  AwardScopeType as Scope,
  AwardTargetType,
  CompetitionEditionStandingMode,
  type AwardEdition,
  type Prisma
} from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const official = 'https://www.saopaulofc.net/careca-completa-50-anos-e-recebe-homenagem/';
const authorization =
  '2026-12-16用户确认补建三个奖项及卡雷卡五条获奖记录，复用现有规则，不调整PA。';
const seeds = [
  {
    code: 'BRAZIL_BOLA_DE_OURO',
    name: '巴西金球奖',
    englishName: 'Bola de Ouro',
    shortName: '巴西金球',
    scope: Scope.LEAGUE,
    category: '国联一级综合奖',
    level: '综合奖项',
    sortOrder: 7100,
    rule: 'LEAGUE_TOP_LEVEL_1_OVERALL_RANK_1',
    baseScore: 3,
    years: [1986],
    rank: 1,
    placement: '获奖',
    score: 2.25,
    source: official,
    description:
      '巴甲赛季最佳球员奖，由巴西《Placar》杂志创设，按赛季表现评选；不是France Football金球奖或巴西国家足球先生。按国联一级综合奖及实际巴甲赛事系数计分。',
    evidence: '圣保罗官方个人履历明确列Bola de Ouro 1986，表现归属圣保罗。'
  },
  {
    code: 'BRAZIL_BOLA_DE_PRATA',
    name: '巴西银球奖',
    englishName: 'Bola de Prata',
    shortName: '巴西银球',
    scope: Scope.LEAGUE,
    category: '国联二级阵容奖',
    level: '阵容奖项',
    sortOrder: 7200,
    rule: 'LEAGUE_TOP_LEVEL_2_XI_SELECTED',
    baseScore: 2,
    years: [1982, 1985, 1986],
    rank: null,
    placement: '入选',
    score: 1.5,
    source: official,
    description:
      '由巴西《Placar》杂志创设，按位置评选巴甲赛季最佳阵容；不是巴西金球奖第二名，不与同次巴甲最佳阵容另计两条。入选不分第一第二第三名，按国联二级阵容奖及实际巴甲赛事系数计分。',
    evidence:
      '圣保罗官方个人履历明确列Bola de Prata 1982、1985、1986。1982归瓜拉尼，1985及1986归圣保罗；1986与巴甲射手奖同届，触发专项折半。'
  },
  {
    code: 'SOUTH_AMERICAN_TEAM_OF_THE_YEAR',
    name: '南美年度最佳阵容',
    englishName: 'South American Team of the Year',
    shortName: '南美年度最佳阵容',
    scope: Scope.CONFEDERATION,
    category: '洲际二级阵容奖',
    level: '阵容奖项',
    sortOrder: 4200,
    rule: 'CONFEDERATION_ANNUAL_LEVEL_2_XI_SELECTED',
    baseScore: 4,
    years: [1986],
    rank: null,
    placement: '入选',
    score: 4,
    source: 'https://www.rsssf.org/miscellaneous/sam-toy.html',
    description:
      '乌拉圭《El País》自1986年评选的美洲联赛范围年度理想阵容（Equipo Ideal de América），不是美洲杯赛事阵容，也不表述为南美足联直接授奖。按洲际二级年度阵容奖计4分，不乘巴西系数，不归媒体附加奖。',
    evidence: 'RSSSF 1986完整名单明确列前锋Antonio de Oliveira Filho CARECA，Brazil / São Paulo。'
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
  const result = await prisma.$transaction(
    async (tx) => {
      const players = await tx.player.findMany({
        where: { chineseName: '卡雷卡（Careca）', englishName: 'Antônio de Oliveira Filho' },
        include: snapshotInclude
      });
      assert.equal(players.length, 1, '卡雷卡按姓名唯一匹配，不使用占位UID');
      const before = players[0];
      const protectedAwards = await tx.award.findMany({ orderBy: { id: 'asc' } });
      const protectedEditions = await tx.awardEdition.findMany({ orderBy: { id: 'asc' } });
      const protectedRecipients = await tx.awardRecipient.findMany({ orderBy: { id: 'asc' } });
      const confederations = await tx.confederation.findMany({ where: { code: 'CONMEBOL' } });
      assert.equal(confederations.length, 1);
      const countries = await tx.country.findMany({ where: { uid: '1651', name: '巴西' } });
      assert.equal(countries.length, 1);
      const brazil = countries[0];
      const league = await tx.competition.findUniqueOrThrow({ where: { code: 'BRAZIL_SERIE_A' } });
      assert.equal(league.countryId, brazil.id);
      let created = 0;
      let createdAwards = 0;
      const targetIds: string[] = [];
      for (const seed of seeds) {
        const rule = await tx.awardRule.findUniqueOrThrow({ where: { code: seed.rule } });
        assert.equal(rule.scopeType, seed.scope);
        assert.equal(rule.category, seed.category);
        assert.equal(rule.rank, seed.rank);
        assert.equal(rule.baseScore * rule.coefficient, seed.baseScore);
        assert.ok(rule.enabled && !rule.topAward);
        const isLeague = seed.scope === Scope.LEAGUE;
        const data: Prisma.AwardUncheckedCreateInput = {
          code: seed.code,
          name: seed.name,
          englishName: seed.englishName,
          shortName: seed.shortName,
          targetType: AwardTargetType.PLAYER,
          scopeType: seed.scope,
          category: seed.category,
          level: inferAwardType({
            name: seed.name,
            targetType: AwardTargetType.PLAYER,
            category: seed.category
          }),
          competitionId: isLeague ? league.id : null,
          countryId: null,
          confederationId: isLeague ? null : confederations[0].id,
          externalUrl: seed.source,
          description: seed.description,
          enabled: true,
          sortOrder: seed.sortOrder,
          dataComplete: false,
          dataUpdatedAt: new Date('2026-12-16T00:00:00.000Z'),
          dataRemark:
            '本次仅录卡雷卡明确获奖年份，不代表历届或各届获奖者完整；媒体主办方不等于媒体附加计分。'
        };
        let award = await tx.award.findUnique({ where: { code: seed.code } });
        if (!award) {
          const aliases = protectedAwards.filter(
            (row) =>
              row.name === seed.name ||
              row.englishName === seed.englishName ||
              row.shortName === seed.shortName
          );
          assert.equal(aliases.length, 0, `${seed.code}发现同名奖项，停止重复创建`);
          if (verifyOnly) assert.fail(`${seed.code}尚未创建`);
          if (!validateOnly) {
            award = await tx.award.create({ data });
            createdAwards += 1;
          }
        }
        if (award)
          for (const key of [
            'name',
            'englishName',
            'shortName',
            'scopeType',
            'category',
            'level',
            'competitionId',
            'countryId',
            'confederationId',
            'enabled'
          ] as const)
            assert.equal(award[key], data[key], `${seed.code}不覆盖已有不同本体`);
        for (const year of seed.years) {
          const competitionEditions = isLeague
            ? await tx.competitionEdition.findMany({ where: { competitionId: league.id, year } })
            : [];
          if (isLeague && competitionEditions.length === 0) {
            assert.equal(year, 1985, '仅允许补已确认缺失的1985巴甲届次');
            const aliases = await tx.competitionEdition.findMany({
              where: { competitionId: league.id, OR: [{ name: '1985' }, { season: '1985' }] }
            });
            assert.equal(aliases.length, 0, '存在年份未标的1985届次，停止重复创建');
            if (verifyOnly) assert.fail('1985巴甲届次未创建');
            if (!validateOnly)
              competitionEditions.push(
                await tx.competitionEdition.create({
                  data: {
                    competitionId: league.id,
                    name: '1985',
                    year: 1985,
                    season: '1985',
                    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
                    externalUrl:
                      'https://en.wikipedia.org/wiki/1985_Campeonato_Brasileiro_S%C3%A9rie_A',
                    remark:
                      '2026-12-16为关联卡雷卡巴西银球奖补建届次基础资料；本次不补球队名次，不表示历史前三已录齐。'
                  }
                })
              );
          }
          if (isLeague)
            assert.ok(
              competitionEditions.length === 1 ||
                (validateOnly && year === 1985 && competitionEditions.length === 0),
              `${year}巴甲届次须唯一`
            );
          const competitionEditionId = competitionEditions[0]?.id ?? null;
          const matches = award
            ? await tx.awardEdition.findMany({
                where: {
                  awardId: award.id,
                  OR: [{ year }, { name: `${year}年` }, { name: String(year) }]
                }
              })
            : [];
          assert.ok(matches.length <= 1, `${seed.code}/${year}届次须唯一`);
          let edition: AwardEdition | undefined = matches[0];
          if (!edition && verifyOnly) assert.fail(`${seed.code}/${year}届次缺失`);
          if (!edition && award && !validateOnly)
            edition = await tx.awardEdition.create({
              data: {
                awardId: award.id,
                name: `${year}年`,
                year,
                season: isLeague ? String(year) : null,
                competitionEditionId,
                externalUrl: seed.source,
                remark: `${authorization}${seed.evidence}`
              }
            });
          if (!edition) continue;
          assert.equal(edition.year, year);
          assert.equal(edition.season, isLeague ? String(year) : null);
          assert.equal(edition.competitionEditionId, competitionEditionId);
          const recipientData = {
            editionId: edition.id,
            playerId: before.id,
            targetType: AwardTargetType.PLAYER,
            rank: seed.rank,
            placement: seed.placement,
            clubId: null,
            countryId: null,
            externalUrl: seed.source,
            remark: `${authorization}${seed.evidence}`
          };
          let recipient = before.awardRecipients.find((row) => row.editionId === edition.id);
          if (recipient)
            for (const key of Object.keys(recipientData) as Array<keyof typeof recipientData>)
              assert.equal(recipient[key], recipientData[key], '不覆盖已有不同获奖记录');
          if (!recipient && verifyOnly) assert.fail(`${seed.code}/${year}获奖记录缺失`);
          if (!recipient && !validateOnly) {
            recipient = await tx.awardRecipient.create({ data: recipientData });
            created += 1;
          }
          if (recipient) targetIds.push(recipient.id);
        }
        assert.deepEqual(
          await tx.awardRule.findUniqueOrThrow({ where: { id: rule.id } }),
          rule,
          '不修改现行规则'
        );
      }
      const after = await tx.player.findUniqueOrThrow({
        where: { id: before.id },
        include: snapshotInclude
      });
      assert.deepEqual(
        { ...after, awardRecipients: before.awardRecipients },
        before,
        '基础资料、经历、奖杯、成就、PA不变'
      );
      assert.equal(after.awardRecipients.length, before.awardRecipients.length + created);
      if (!validateOnly) {
        assert.equal(after.awardRecipients.length, 9);
        assert.equal(new Set(targetIds).size, 5);
      }
      for (const row of protectedAwards)
        assert.deepEqual(await tx.award.findUniqueOrThrow({ where: { id: row.id } }), row);
      for (const row of protectedEditions)
        assert.deepEqual(await tx.awardEdition.findUniqueOrThrow({ where: { id: row.id } }), row);
      for (const row of protectedRecipients)
        assert.deepEqual(await tx.awardRecipient.findUniqueOrThrow({ where: { id: row.id } }), row);
      console.log(
        `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：新增${createdAwards}个奖项本体、${created}条获奖记录。`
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
  assert.equal(summary.awardCount, 9);
  assert.equal(summary.personalAwardScore, 17.25);
  assert.equal(summary.teamHonorScore, 46.66);
  assert.equal(summary.teamHonorCount, 15);
  assert.equal(summary.totalScore, 63.91);
  assert.equal(detail.honorScore, summary.totalScore);
  assert.equal(list.totalScore, summary.totalScore);
  const scoreDetails = Object.values(summary.scoreDetails).flat();
  for (const seed of seeds)
    for (const year of seed.years) {
      const rows = detail.personalHonors.filter(
        (row) => row.edition.award.code === seed.code && row.edition.year === year
      );
      assert.equal(rows.length, 1);
      assert.equal(rows[0].rank, seed.rank);
      assert.equal(rows[0].placement, seed.placement);
      assert.equal(rows[0].isScoring, true);
      const scores = scoreDetails.filter(
        (row) => row.competitionName === seed.shortName && row.label === String(year)
      );
      assert.equal(scores.length, 1);
      assert.equal(scores[0].score, seed.score);
    }
  const shooter = summary.scoreDetails.domesticLeagueAward.filter(
    (row) => row.competitionName === '巴甲最佳射手' && row.label === '1986'
  );
  assert.equal(shooter.length, 1);
  assert.equal(shooter[0].score, 0.75);
  assert.equal(shooter[0].combinationCoefficient, 0.5);
  assert.match(list.cells.domesticLeagueAward.text, /巴西金球|巴西银球/);
  assert.match(list.cells.continentalAward.text, /1986.*年度最佳阵容/);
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
      scoring: [
        ...summary.scoreDetails.worldCupAward,
        ...summary.scoreDetails.continentalAward,
        ...summary.scoreDetails.domesticLeagueAward
      ].map(({ label, competitionName, score, combinationCoefficient }) => ({
        label,
        competitionName,
        score,
        combinationCoefficient
      }))
    })
  );
}

void runSeed(prisma, main);
