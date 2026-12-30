import { inferAwardType } from '../awards/award-type.js';
import assert from 'node:assert/strict';
import { AwardScopeType as Scope, AwardTargetType, LifecycleStatus } from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hdr00cmknm1eumjhnrt';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const cupUrl = 'https://www.rsssf.org/tablesi/italcuptops.html';
const seeds = [
  {
    code: 'SWEDEN_ALLSVENSKAN_TOP_SCORER',
    name: '瑞典足球超级联赛最佳射手',
    englishName: 'Allsvenskan Top Scorer',
    shortName: '瑞超最佳射手',
    competition: 'SWEDEN_ALLSVENSKAN',
    scope: Scope.LEAGUE,
    category: '国联二级专项奖',
    rule: 'LEAGUE_TOP_LEVEL_2_SPECIALTY_RANK_1',
    baseScore: 2,
    score: 1,
    season: '1954-55',
    year: 1955,
    team: 'AIK索尔纳',
    teamUid: '1780',
    goals: 22,
    sortOrder: 7971,
    discontinued: false,
    url: 'https://en.wikipedia.org/wiki/List_of_Allsvenskan_top_scorers',
    evidence: '1954-55瑞超射手榜确认22球独享第一，代表AIK索尔纳；基础2分乘瑞典系数0.5。'
  },
  {
    code: 'UEFA_CUP_WINNERS_CUP_TOP_SCORER',
    name: '欧洲优胜者杯最佳射手',
    englishName: "UEFA Cup Winners' Cup Top Scorer",
    shortName: '优胜者杯最佳射手',
    competition: 'UEFA_CUP_WINNERS_CUP',
    scope: Scope.CLUB,
    category: '洲联二级专项奖',
    rule: 'CLUB_CONTINENTAL_LEVEL_2_SPECIALTY_RANK_1',
    baseScore: 4,
    score: 4,
    season: '1960-61',
    year: 1961,
    team: '佛罗伦萨',
    teamUid: '1129',
    goals: 6,
    sortOrder: 6320,
    discontinued: true,
    url: 'https://www.rsssf.org/ec/ec2tops.html',
    evidence: 'RSSSF逐届最佳射手表确认1960-61、佛罗伦萨、6球；不是1961-62或1967-68最佳射手。'
  },
  ...[
    { season: '1963-64', year: 1964, goals: 4 },
    { season: '1965-66', year: 1966, goals: 5 }
  ].map((row) => ({
    ...row,
    code: 'ITALY_COPPA_ITALIA_TOP_SCORER',
    name: '意大利杯最佳射手',
    englishName: 'Coppa Italia Top Scorer',
    shortName: '意杯最佳射手',
    competition: 'ITALY_COPPA_ITALIA',
    scope: Scope.CLUB,
    category: '国杯一级奖',
    rule: 'DOMESTIC_CUP_LEVEL_1_RANK_1',
    baseScore: 1,
    score: 1,
    team: '佛罗伦萨',
    teamUid: '1129',
    sortOrder: 7410,
    discontinued: false,
    url: cupUrl,
    evidence:
      row.year === 1964
        ? 'RSSSF确认4球，与Pedro Manfredini、Joaquín Peiró、Juan Seminario并列第一；共享最佳射手不自行除以4，不另建银靴。'
        : 'RSSSF确认5球独享第一。'
  }))
];
const protectedInclude = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  nationalities: { orderBy: { countryId: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  assert.equal(seeds.length, 4);
  const baseline = await prisma.player.findUniqueOrThrow({
    where: { id: playerId },
    include: protectedInclude
  });
  assert.equal(baseline.uid, '93026448');
  assert.equal(baseline.englishName, 'Kurt Hamrin');
  await prisma.$transaction(
    async (tx) => {
      const protectedAwards = await tx.award.findMany({ orderBy: { id: 'asc' } });
      const protectedEditions = await tx.awardEdition.findMany({ orderBy: { id: 'asc' } });
      const protectedRecipients = await tx.awardRecipient.findMany({ orderBy: { id: 'asc' } });
      const rules = await tx.awardRule.findMany({ orderBy: { id: 'asc' } });
      let createdAwards = 0;
      let createdRecipients = 0;
      for (const seed of seeds) {
        const rule = rules.find((row) => row.code === seed.rule);
        assert.ok(rule?.enabled && !rule.topAward);
        assert.equal(rule.category, seed.category);
        assert.equal(rule.scopeType, seed.scope);
        assert.equal(rule.rank, 1);
        assert.equal(rule.baseScore * rule.coefficient, seed.baseScore);
        const competitions = await tx.competitionEdition.findMany({
          where: { competition: { code: seed.competition }, season: seed.season },
          include: { competition: true }
        });
        assert.equal(competitions.length, 1, `${seed.season}赛事届次必须唯一`);
        const event = competitions[0];
        assert.equal(event.year, seed.year);
        assert.ok(event.competition.enabled && event.competition.includeInStats);
        const clubs = await tx.club.findMany({ where: { uid: seed.teamUid, name: seed.team } });
        assert.equal(clubs.length, 1);
        const careers = baseline.careers.filter((row) => row.clubId === clubs[0].id);
        assert.equal(careers.length, 1);
        assert.ok(seed.season >= careers[0].startSeason! && seed.season <= careers[0].endSeason!);
        let award = await tx.award.findUnique({ where: { code: seed.code } });
        if (!award) {
          assert.ok(
            !protectedAwards.some(
              (row) => row.name === seed.name || row.englishName === seed.englishName
            ),
            '发现同名奖项，停止重复创建'
          );
          assert.notEqual(seed.code, 'ITALY_COPPA_ITALIA_TOP_SCORER', '必须复用已有意杯奖项');
          if (verifyOnly) assert.fail(`缺少奖项本体：${seed.code}`);
          if (!validateOnly) {
            award = await tx.award.create({
              data: {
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
                competitionId: event.competitionId,
                externalUrl: seed.url,
                lifecycleStatus: seed.discontinued
                  ? LifecycleStatus.DISCONTINUED
                  : LifecycleStatus.CURRENT,
                description: `${seed.name}，按赛季射手榜第一记录；沿用${seed.category}规则及赛事系数，不属于媒体附加奖。`,
                enabled: true,
                sortOrder: seed.sortOrder,
                dataComplete: false,
                dataUpdatedAt: new Date('2026-12-17T00:00:00.000Z'),
                dataRemark: '仅补哈姆林已确认获奖赛季，不代表历届获奖者完整。'
              }
            });
            createdAwards += 1;
          }
        }
        if (!award) continue;
        assert.equal(award.targetType, AwardTargetType.PLAYER);
        assert.equal(award.scopeType, seed.scope);
        assert.equal(award.category, seed.category);
        assert.equal(award.competitionId, event.competitionId);
        assert.ok(award.enabled);
        const editions = await tx.awardEdition.findMany({
          where: {
            awardId: award.id,
            OR: [
              { season: seed.season },
              { year: seed.year },
              { name: { in: [seed.season, `${seed.season}赛季`] } }
            ]
          }
        });
        assert.ok(editions.length <= 1, `${seed.code}/${seed.season}不得重复届次`);
        let edition = editions[0];
        if (!edition && verifyOnly) assert.fail(`缺少奖项届次：${seed.code}/${seed.season}`);
        if (!edition && !validateOnly)
          edition = await tx.awardEdition.create({
            data: {
              awardId: award.id,
              competitionEditionId: event.id,
              name: seed.season,
              season: seed.season,
              year: seed.year,
              externalUrl: seed.url,
              remark: '本次补录哈姆林，不表示本届所有获奖者已录齐。'
            }
          });
        if (!edition) continue;
        assert.equal(edition.year, seed.year);
        assert.equal(edition.season, seed.season);
        assert.equal(edition.competitionEditionId, event.id);
        const data = {
          editionId: edition.id,
          targetType: AwardTargetType.PLAYER,
          playerId,
          clubId: null,
          countryId: null,
          rank: 1,
          placement: '最佳射手',
          externalUrl: seed.url,
          remark: `2026-12-17用户确认仅录4次最佳射手；${seed.team}，${seed.season}，${seed.goals}球。${seed.evidence}`
        };
        const saved = await tx.awardRecipient.findUnique({
          where: {
            editionId_targetType_playerId: {
              editionId: edition.id,
              targetType: AwardTargetType.PLAYER,
              playerId
            }
          }
        });
        if (saved) {
          assert.equal(saved.rank, 1);
          assert.equal(saved.placement, data.placement);
          assert.equal(saved.clubId, null);
          assert.equal(saved.countryId, null);
        } else if (verifyOnly) assert.fail(`缺少获奖记录：${seed.code}/${seed.season}`);
        else if (!validateOnly) {
          await tx.awardRecipient.create({ data });
          createdRecipients += 1;
        }
      }
      const afterAwards = await tx.award.findMany({ orderBy: { id: 'asc' } });
      const afterEditions = await tx.awardEdition.findMany({ orderBy: { id: 'asc' } });
      const afterRecipients = await tx.awardRecipient.findMany({ orderBy: { id: 'asc' } });
      for (const [before, after] of [
        [protectedAwards, afterAwards],
        [protectedEditions, afterEditions],
        [protectedRecipients, afterRecipients]
      ] as const)
        for (const row of before)
          assert.deepEqual(
            after.find((item) => item.id === row.id),
            row,
            '不覆盖既有人工数据'
          );
      assert.equal(afterAwards.length, protectedAwards.length + createdAwards);
      assert.equal(afterRecipients.length, protectedRecipients.length + createdRecipients);
      assert.deepEqual(await tx.awardRule.findMany({ orderBy: { id: 'asc' } }), rules);
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({ where: { id: playerId }, include: protectedInclude }),
        baseline,
        '不得改变球员资料、经历、奖杯、成就或PA'
      );
      console.log(
        `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：新增${createdAwards}个奖项本体、${createdRecipients}条获奖记录。`
      );
    },
    { timeout: 30000 }
  );
  if (validateOnly) return;
  const service = new PlayersService(prisma);
  const detail = await service.findOne(playerId);
  const summary = (await service.findHonorSummary({ keyword: 'Kurt Hamrin' })).items.find(
    (row) => row.id === playerId
  );
  const list = (await service.findHonorListSummary({ keyword: 'Kurt Hamrin' })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(summary && list);
  assert.equal(detail.personalHonors.length, 4);
  assert.equal(summary.awardCount, 4);
  assert.equal(summary.personalAwardScore, 7);
  assert.equal(summary.teamHonorCount, 19);
  assert.equal(summary.teamHonorScore, 86.9);
  assert.equal(summary.totalScore, 93.9);
  assert.equal(list.totalScore, summary.totalScore);
  assert.equal(list.awardCount, 4);
  assert.equal(detail.honorScore, summary.totalScore);
  assert.equal(detail.pa, baseline.pa);
  const details = Object.values(summary.scoreDetails).flat();
  for (const seed of seeds) {
    const rows = detail.personalHonors.filter(
      (row) => row.edition.award.code === seed.code && row.edition.season === seed.season
    );
    assert.equal(rows.length, 1);
    assert.ok(rows[0].isScoring);
    assert.equal(rows[0].rank, 1);
    const scores = details.filter(
      (row) => row.competitionName === seed.shortName && row.label === seed.season
    );
    assert.equal(scores.length, 1);
    assert.equal(scores[0].score, seed.score);
  }
  if (!verifyOnly)
    await prisma.player.update({
      where: { id: playerId },
      data: { awardCount: summary.awardCount, honorScore: summary.awardScore }
    });
  const saved = await prisma.player.findUniqueOrThrow({
    where: { id: playerId },
    include: protectedInclude
  });
  assert.equal(saved.awardCount, 4);
  assert.equal(saved.honorScore, summary.awardScore);
  assert.deepEqual(
    {
      ...saved,
      awardCount: baseline.awardCount,
      honorScore: baseline.honorScore,
      updatedAt: baseline.updatedAt
    },
    baseline,
    '仅刷新奖项派生统计，其他数据不变'
  );
  console.log(
    JSON.stringify({
      awards: seeds.map((seed) => ({ name: seed.name, season: seed.season, score: seed.score })),
      personalAwardScore: summary.personalAwardScore,
      teamHonorScore: summary.teamHonorScore,
      totalScore: summary.totalScore,
      pa: saved.pa
    })
  );
}

void runSeed(prisma, main);
