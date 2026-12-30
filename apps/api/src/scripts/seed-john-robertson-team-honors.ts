import assert from 'node:assert/strict';
import type { Prisma, CompetitionStandingPlacement } from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { ClubsService } from '../clubs/clubs.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hc400b2knm13mjdti6p';
const verifyOnly = process.argv.includes('--verify-only');
const validateOnly = process.argv.includes('--validate-only');
assert.ok(!(verifyOnly && validateOnly));
const source = 'https://en.wikipedia.org/wiki/John_Robertson_(footballer,_born_1953)';
const seeds: Array<[string, string, string, CompetitionStandingPlacement, string]> = [
  ['诺丁汉森林', 'ENGLAND_SECOND_DIVISION', '1976-77', 'THIRD_PLACE', '联赛41场6球。'],
  ['诺丁汉森林', 'ENGLAND_FIRST_DIVISION', '1977-78', 'CHAMPION', '联赛42场12球。'],
  ['诺丁汉森林', 'ENGLAND_FIRST_DIVISION', '1978-79', 'RUNNER_UP', '联赛42场9球。'],
  [
    '诺丁汉森林',
    'ENGLAND_LEAGUE_CUP',
    '1977-78',
    'CHAMPION',
    '1978-03-18及03-22决赛首发，重赛制胜点球。'
  ],
  ['诺丁汉森林', 'ENGLAND_LEAGUE_CUP', '1978-79', 'CHAMPION', '1979-03-17决赛首发。'],
  ['诺丁汉森林', 'ENGLAND_LEAGUE_CUP', '1979-80', 'RUNNER_UP', '1980-03-15决赛首发。'],
  ['诺丁汉森林', 'ENGLAND_COMMUNITY_SHIELD', '1978', 'CHAMPION', '1978-08-12首发并进球。'],
  ['诺丁汉森林', 'UEFA_CHAMPIONS_LEAGUE', '1978-79', 'CHAMPION', '决赛首发，助攻唯一进球。'],
  ['诺丁汉森林', 'UEFA_CHAMPIONS_LEAGUE', '1979-80', 'CHAMPION', '决赛首发，攻入唯一进球。'],
  ['诺丁汉森林', 'UEFA_SUPER_CUP', '1979', 'CHAMPION', '实际1980-01-30首回合首发，仍属1979届。'],
  ['诺丁汉森林', 'UEFA_SUPER_CUP', '1980', 'RUNNER_UP', '1980-11-25首回合首发。'],
  [
    '诺丁汉森林',
    'EUROPEAN_SOUTH_AMERICAN_CUP',
    '1980',
    'RUNNER_UP',
    '实际1981-02-11决赛首发，仍属1980届。'
  ],
  [
    '诺丁汉森林',
    'ANGLO_SCOTTISH_CUP',
    '1976-77',
    'CHAMPION',
    '当届9场2球，两回合决赛首发，5–1莱顿东方。'
  ],
  [
    '苏格兰',
    'BRITISH_HOME_CHAMPIONSHIP',
    '1977-78',
    'THIRD_PLACE',
    '1978-05-13、05-17出场；仅0分展示。'
  ],
  [
    '苏格兰',
    'BRITISH_HOME_CHAMPIONSHIP',
    '1981-82',
    'RUNNER_UP',
    '1982-04-28、05-29出场；仅0分展示。'
  ]
];
const include = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function ensureAngloScottish(tx: Prisma.TransactionClient, readOnly: boolean) {
  const profile = {
    name: '英苏杯',
    englishName: 'Anglo-Scottish Cup',
    shortName: '英苏杯',
    alias: '英格兰–苏格兰杯、英格兰-苏格兰杯',
    externalUrl: 'https://en.wikipedia.org/wiki/Anglo-Scottish_Cup',
    targetType: 'CLUB' as const,
    scopeType: 'CUSTOM' as const,
    category: '其他',
    level: '二级',
    format: '杯赛',
    lifecycleStatus: 'DISCONTINUED' as const,
    dataComplete: false,
    enabled: true,
    includeInStats: true,
    sortOrder: 20008,
    description: '1975至1981年的英格兰与苏格兰俱乐部杯赛，与德士古杯独立记录。',
    dataRemark:
      '本次仅录1976-77森林冠军，其他届次及亚军尚未补全。按现有其他二级杯赛规则计分，不表示完整赛事库。'
  };
  const rule = await tx.honorRule.findUniqueOrThrow({ where: { code: 'CLUB_OTHER_LEVEL_2_CUP' } });
  assert.deepEqual(
    [rule.championScore, rule.runnerUpScore, rule.coefficient, rule.qualityCoefficient],
    [1, 0.5, 1, 1]
  );
  let competition = await tx.competition.findUnique({ where: { code: 'ANGLO_SCOTTISH_CUP' } });
  if (!competition) {
    assert.ok(!readOnly, '英苏杯尚未独立建档');
    competition = await tx.competition.create({ data: { code: 'ANGLO_SCOTTISH_CUP', ...profile } });
  }
  for (const [key, value] of Object.entries(profile))
    assert.deepEqual(competition[key as keyof typeof competition], value, key);
  for (const uid of ['765', '793']) {
    const country = await tx.country.findFirstOrThrow({ where: { uid } });
    const where = {
      competitionId_countryId: { competitionId: competition.id, countryId: country.id }
    };
    if (!readOnly)
      await tx.competitionScopeCountry.upsert({
        where,
        create: where.competitionId_countryId,
        update: {}
      });
    assert.ok(await tx.competitionScopeCountry.findUnique({ where }));
  }
  let edition = await tx.competitionEdition.findUnique({
    where: { competitionId_name: { competitionId: competition.id, name: '1976-77' } }
  });
  if (!edition) {
    assert.ok(!readOnly);
    edition = await tx.competitionEdition.create({
      data: {
        competitionId: competition.id,
        name: '1976-77',
        season: '1976-77',
        year: 1977,
        standingMode: 'FINAL_ONLY',
        externalUrl: profile.externalUrl,
        remark: '决赛莱顿东方1–1森林、森林4–0莱顿东方，总比分5–1；两回合只记一次。'
      }
    });
  }
  const club = await tx.club.findFirstOrThrow({ where: { uid: '692', name: '诺丁汉森林' } });
  const standings = await tx.competitionStanding.findMany({
    where: { editionId: edition.id, placement: 'CHAMPION' }
  });
  assert.ok(standings.length <= 1);
  if (!standings.length) {
    assert.ok(!readOnly);
    await tx.competitionStanding.create({
      data: { editionId: edition.id, clubId: club.id, placement: 'CHAMPION' }
    });
  } else assert.equal(standings[0].clubId, club.id);
}

async function main() {
  await prisma.$transaction(
    async (tx) => {
      const before = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.equal(before.uid, '41060410');
      assert.equal(before.englishName, 'John Robertson');
      assert.equal(before.pa, 164);
      assert.equal(before.careers.length, 4);
      await ensureAngloScottish(tx, verifyOnly || validateOnly);
      const savedIds: string[] = [];
      for (const [name, code, period, placement, evidence] of seeds) {
        const country = name === '苏格兰';
        const start = Number(period.slice(0, 4));
        const expanded = period.includes('-') ? `${start}-${start + 1}` : period;
        const standings = await tx.competitionStanding.findMany({
          where: {
            placement,
            ...(country ? { country: { name } } : { club: { name } }),
            edition: {
              competition: { code },
              ...(period.includes('-') ? { season: { in: [period, expanded] } } : { year: start })
            }
          },
          include: { edition: { include: { competition: true } } }
        });
        assert.equal(standings.length, 1, `${name}/${code}/${period}名次必须唯一`);
        const standing = standings[0];
        assert.ok(
          standing.edition.competition.enabled &&
            (country || standing.edition.competition.includeInStats)
        );
        const careers = before.careers.filter((c) =>
          country
            ? c.careerType === 'COUNTRY' &&
              c.countryId === standing.countryId &&
              c.nationalTeamLevel === (code === 'OLYMPIC_MENS_FOOTBALL' ? 'OLYMPIC' : 'SENIOR')
            : c.careerType === 'CLUB' &&
              c.clubId === standing.clubId &&
              start >= Number(c.startSeason?.slice(0, 4)) &&
              start <= Number(c.endSeason?.slice(0, 4))
        );
        assert.equal(careers.length, 1, `${name}/${period}经历必须唯一`);
        const data = {
          playerId,
          standingId: standing.id,
          careerId: careers[0].id,
          sourceType: 'IMPORT' as const,
          status: 'CONFIRMED' as const,
          isScoring: !country,
          remark:
            '用户确认13项俱乐部奖杯（8冠4亚1季），另2项国家队历史展示0分。' +
            evidence +
            source +
            ' 杯赛名单来源见临时清单；国家队：https://www.londonhearts.com/scotland/players/johnneilsonrobertson.html 英苏杯独立建档，不借用德士古杯。'
        };
        const existing = before.teamHonors.find((h) => h.standingId === standing.id);
        if (existing) {
          for (const [key, value] of Object.entries(data))
            assert.deepEqual(existing[key as keyof typeof existing], value);
        } else {
          assert.ok(!verifyOnly);
          if (!validateOnly) await tx.playerTeamHonor.create({ data });
        }
        savedIds.push(standing.id);
      }
      assert.equal(new Set(savedIds).size, 15);
      assert.ok(
        before.teamHonors.every((h) => savedIds.includes(h.standingId)),
        '不覆盖清单外荣誉'
      );
      if (validateOnly) {
        assert.deepEqual(
          await tx.player.findUniqueOrThrow({ where: { id: playerId }, include }),
          before
        );
        console.log('预检通过：13项俱乐部荣誉及2项0分国家队展示；PA164不变。');
        return;
      }
      const service = new PlayersService(tx as unknown as PrismaService);
      const summary = (await service.findHonorSummary({ keyword: '41060410' })).items.find(
        (p) => p.id === playerId
      );
      assert.ok(summary);
      if (!validateOnly) {
        assert.equal(summary.teamHonorCount, 13);
        if (!verifyOnly)
          await tx.player.update({
            where: { id: playerId },
            data: { honorScore: summary.totalScore }
          });
      }
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      if (!validateOnly) {
        assert.equal(after.teamHonors.length, 15);
        assert.equal(after.honorScore, summary.totalScore);
        for (const [placement, count] of [
          ['CHAMPION', 8],
          ['RUNNER_UP', 5],
          ['THIRD_PLACE', 2],
          ['FOURTH_PLACE', 0]
        ] as const) {
          const rows = await tx.playerTeamHonor.count({
            where: { playerId, standing: { placement } }
          });
          assert.equal(rows, count);
        }
      }
      assert.equal(after.honors.length, before.honors.length);
      assert.deepEqual(
        {
          ...after,
          teamHonors: before.teamHonors,
          honors: before.honors,
          updatedAt: before.updatedAt
        },
        { ...before, honorScore: validateOnly ? before.honorScore : summary.totalScore },
        '仅新增确认奖杯及积分缓存'
      );
      const client = tx as unknown as PrismaService;
      const club = await tx.club.findFirstOrThrow({ where: { uid: '692' } });
      const catalog = new CatalogStatsService(client);
      const clubs = new ClubsService(client, catalog);
      const computed = (await clubs['getClubHonorSummaryStats']([club.id])).get(club.id)!;
      const stats = (await catalog.getClubStandingStats([club.id])).get(club.id)!;
      const cache = {
        baseHonorScore: computed.baseHonorScore,
        honorScore: computed.honorScore,
        championCount: stats.championCount,
        trophyCount: stats.trophyCount
      };
      if (!verifyOnly) await tx.club.update({ where: { id: club.id }, data: cache });
      else
        for (const [key, value] of Object.entries(cache))
          assert.equal(club[key as keyof typeof club], value, `球队缓存${key}`);
      console.log(
        JSON.stringify(
          {
            mode: validateOnly ? '预检' : verifyOnly ? '回读' : '录入',
            count: after.teamHonors.length,
            scoringClubHonors: 13,
            displayOnlyNationalHonors: 2,
            teamScore: summary.teamHonorScore,
            totalScore: after.honorScore,
            pa: after.pa
          },
          null,
          2
        )
      );
    },
    { timeout: 30000 }
  );
}
void runSeed(prisma, main);
