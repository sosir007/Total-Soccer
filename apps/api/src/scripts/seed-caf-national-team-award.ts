import 'reflect-metadata';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import {
  AwardScopeType,
  AwardTargetType,
  LifecycleStatus,
  PrismaClient,
  type Prisma
} from '@prisma/client';
import { AwardsService } from '../awards/awards.service.js';
import { ClubsService } from '../clubs/clubs.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import { CountriesService } from '../countries/countries.service.js';
import type { PrismaService } from '../database/prisma.service.js';
import { ANNUAL_TEAM_HONOR_RULES } from '../honor-rules/annual-team-honor-rules.js';
import {
  CAF_TEAM_AWARD_CODE as code,
  CAF_TEAM_AWARD_URL as url,
  CAF_TEAM_AWARD_VERIFIED_AT as verifiedAt,
  CAF_TEAM_AWARD_COVERAGE as coverage,
  CAF_TEAM_AWARD_COUNTRIES as countries,
  CAF_TEAM_AWARD_RESULTS as results,
  cafTeamAwardPlacement,
  cafTeamAwardSource
} from './data/caf-national-team-of-the-year.js';

const prisma = new PrismaClient();
const apply = process.argv.includes('--apply');
const validateData = process.argv.includes('--validate-data');
const mediaCodes = [
  'WORLD_SOCCER_TEAM_OF_THE_YEAR_COUNTRY',
  'WORLD_SOCCER_TEAM_OF_THE_YEAR_CLUB',
  'GAZZETTA_WORLD_TEAM_OF_THE_YEAR_COUNTRY',
  'GAZZETTA_WORLD_TEAM_OF_THE_YEAR_CLUB'
];
const ruleCodes = ANNUAL_TEAM_HONOR_RULES.map((rule) => rule.code);
const round = (value: number) => Math.round(value * 100) / 100;
const digest = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const ordered = { orderBy: { id: 'asc' as const } };
const awardInclude = {
  editions: {
    ...ordered,
    include: { recipients: ordered }
  }
};

async function preflight(db: Prisma.TransactionClient) {
  assert.equal(new Set(results.map((row) => row.year)).size, results.length);
  const [federations, mappings, affectedAwards] = await Promise.all([
    db.confederation.findMany({ where: { code: 'CAF' } }),
    db.country.findMany({ where: { uid: { in: countries.map((row) => row.uid) } } }),
    db.award.findMany({
      where: {
        scopeType: AwardScopeType.MEDIA,
        category: '年度最佳团队',
        targetType: { in: [AwardTargetType.COUNTRY, AwardTargetType.CLUB] }
      },
      include: awardInclude
    })
  ]);
  assert.equal(federations.length, 1, 'CAF足联映射必须唯一');
  assert.deepEqual(affectedAwards.map((award) => award.code).sort(), [...mediaCodes].sort());
  const countryMap = new Map(
    countries.map((definition) => {
      const matches = mappings.filter(
        (row) => row.uid === definition.uid && row.name === definition.name
      );
      assert.equal(matches.length, 1, `${definition.name} UID ${definition.uid} 映射必须唯一`);
      assert.equal(matches[0].federationId, federations[0].id);
      return [definition.name, matches[0]] as const;
    })
  );
  return { confederationId: federations[0].id, countryMap, affectedAwards };
}

// Fingerprint the unrelated football data, including existing award/edition/recipient IDs.
async function protectedData(db: Prisma.TransactionClient) {
  const [competitions, players, careers, playerHonors, teamHonors, awards, rules, awardRules] =
    await Promise.all([
      db.competition.findMany({
        ...ordered,
        include: { editions: { ...ordered, include: { standings: ordered } } }
      }),
      db.player.findMany(ordered),
      db.playerCareer.findMany(ordered),
      db.playerHonor.findMany(ordered),
      db.playerTeamHonor.findMany(ordered),
      db.award.findMany({ ...ordered, where: { code: { not: code } }, include: awardInclude }),
      db.teamHonorRule.findMany({ ...ordered, where: { code: { notIn: ruleCodes } } }),
      db.awardRule.findMany(ordered)
    ]);
  return Object.fromEntries(
    Object.entries({
      competitions,
      players,
      careers,
      playerHonors,
      teamHonors,
      awards,
      rules,
      awardRules
    }).map(([key, value]) => [key, digest(value)])
  );
}

async function bonusMaps(db: Prisma.TransactionClient, countryIds: string[], clubIds: string[]) {
  const client = db as PrismaService;
  const catalog = new CatalogStatsService(client);
  const countryService = new CountriesService(client, catalog);
  const clubService = new ClubsService(client, catalog);
  return {
    countries: countryIds.length
      ? await countryService['getCountryBonusHonorDetailMap'](countryIds)
      : new Map(),
    clubs: clubIds.length ? await clubService['getClubBonusHonorDetailMap'](clubIds) : new Map()
  };
}

function sumDetails(rows: Array<{ score: number }> = []) {
  return round(rows.reduce((sum, row) => sum + row.score, 0));
}

async function main() {
  const plan = await preflight(prisma);
  const [oldCountries, oldClubs, oldRules, oldAward, protectedBefore] = await Promise.all([
    prisma.country.findMany(ordered),
    prisma.club.findMany(ordered),
    prisma.teamHonorRule.findMany({ where: { code: { in: ruleCodes } }, ...ordered }),
    prisma.award.findUnique({ where: { code }, include: awardInclude }),
    protectedData(prisma)
  ]);
  const recipients = plan.affectedAwards.flatMap((award) =>
    award.editions.flatMap((edition) => edition.recipients)
  );
  const countryIds = [
    ...new Set([
      ...[...plan.countryMap.values()].map((country) => country.id),
      ...recipients.flatMap((row) => (row.countryId ? [row.countryId] : []))
    ])
  ];
  const successors = await prisma.countrySuccessor.findMany({
    where: { historicalCountryId: { in: countryIds } }
  });
  countryIds.push(
    ...successors.map((row) => row.successorCountryId).filter((id) => !countryIds.includes(id))
  );
  const clubIds = [...new Set(recipients.flatMap((row) => (row.clubId ? [row.clubId] : [])))];
  const beforeMaps = await bonusMaps(prisma, countryIds, clubIds);
  console.log(
    JSON.stringify({
      mode: apply ? 'apply' : validateData ? 'validate-data' : 'validate-only',
      mediaAwards: plan.affectedAwards.map((row) => ({
        code: row.code,
        editions: row.editions.length
      })),
      cafEditions: results.length,
      coverage,
      affectedCountries: countryIds.length,
      affectedClubs: clubIds.length
    })
  );
  if (!apply && !validateData) return;

  if (apply) {
    const snapshotPath = `/private/tmp/annual-team-awards-before-${Date.now()}.json`;
    await writeFile(
      snapshotPath,
      JSON.stringify(
        {
          verifiedAt,
          oldCountries,
          oldClubs,
          oldRules,
          oldAward,
          protectedBefore,
          beforeMaps: { countries: [...beforeMaps.countries], clubs: [...beforeMaps.clubs] }
        },
        null,
        2
      ),
      { mode: 0o600 }
    );
    console.log(`写前快照：${snapshotPath}`);

    await prisma.$transaction(
      async (tx) => {
        const [currentCountries, currentClubs] = await Promise.all([
          tx.country.findMany(ordered),
          tx.club.findMany(ordered)
        ]);
        assert.equal(digest(currentCountries), digest(oldCountries), '国家数据已变化，请重新核验');
        assert.equal(digest(currentClubs), digest(oldClubs), '俱乐部数据已变化，请重新核验');
        for (const rule of ANNUAL_TEAM_HONOR_RULES) {
          await tx.teamHonorRule.upsert({ where: { code: rule.code }, create: rule, update: rule });
        }
        const profile = {
          name: '非洲年度最佳国家队（男子）',
          englishName: "CAF Men's National Team of the Year",
          shortName: '非洲年度最佳国家队',
          externalUrl: url,
          targetType: AwardTargetType.COUNTRY,
          scopeType: AwardScopeType.CONFEDERATION,
          category: '年度最佳团队',
          level: '团队附加分',
          confederationId: plan.confederationId,
          lifecycleStatus: LifecycleStatus.CURRENT,
          description:
            '非洲足联CAF Awards男子年度最佳国家队主奖。成年国家队最终获奖1分；青年队获主奖明确标注队伍性质，仅展示0分。独立青年队奖、女足奖、提名以及《法国足球》非洲国家队评选不混入；不自动关联球员。',
          dataComplete: false,
          dataUpdatedAt: new Date(`${verifiedAt}T00:00:00Z`),
          dataRemark: coverage,
          enabled: true,
          sortOrder: 20400
        };
        const award = await tx.award.upsert({
          where: { code },
          create: { code, ...profile },
          update: profile
        });
        for (const row of results) {
          const externalUrl = cafTeamAwardSource(row);
          const edition = await tx.awardEdition.upsert({
            where: { awardId_name: { awardId: award.id, name: String(row.year) } },
            create: {
              awardId: award.id,
              name: String(row.year),
              season: String(row.year),
              year: row.year,
              externalUrl
            },
            update: { year: row.year, season: String(row.year), externalUrl }
          });
          const countryId = plan.countryMap.get(row.country)!.id;
          const data = {
            rank: 1,
            placement: cafTeamAwardPlacement(row),
            externalUrl,
            remark:
              row.team === '成年队'
                ? `${row.country}男子成年国家队；按奖项年份登记。`
                : `${row.country}U20青年队获男子主奖；仅展示，不计成年国家队附加分；与独立青年队奖不同。`
          };
          await tx.awardRecipient.upsert({
            where: {
              editionId_targetType_countryId: {
                editionId: edition.id,
                targetType: AwardTargetType.COUNTRY,
                countryId
              }
            },
            create: {
              editionId: edition.id,
              targetType: AwardTargetType.COUNTRY,
              countryId,
              ...data
            },
            update: data
          });
        }
        const maps = await bonusMaps(tx, countryIds, clubIds);
        for (const country of oldCountries.filter((row) => countryIds.includes(row.id))) {
          const bonusHonorScore = sumDetails(maps.countries.get(country.id));
          const honorScore = round(
            (country.baseHonorScore ?? (country.honorScore ?? 0) - (country.bonusHonorScore ?? 0)) +
              bonusHonorScore
          );
          const data = {
            bonusHonorScore,
            honorScore,
            averageHonorScore: country.playerCount ? round(honorScore / country.playerCount) : null
          };
          if (
            digest(data) !==
            digest({
              bonusHonorScore: country.bonusHonorScore,
              honorScore: country.honorScore,
              averageHonorScore: country.averageHonorScore
            })
          ) {
            await tx.country.update({ where: { id: country.id }, data });
          }
        }
        for (const club of oldClubs.filter((row) => clubIds.includes(row.id))) {
          const bonusHonorScore = sumDetails(maps.clubs.get(club.id));
          const honorScore = round(
            (club.baseHonorScore ?? (club.honorScore ?? 0) - (club.bonusHonorScore ?? 0)) +
              bonusHonorScore
          );
          if (club.bonusHonorScore !== bonusHonorScore || club.honorScore !== honorScore) {
            await tx.club.update({ where: { id: club.id }, data: { bonusHonorScore, honorScore } });
          }
        }
        assert.deepEqual(
          await protectedData(tx),
          protectedBefore,
          '范围外的赛事、球员或既有奖项发生变化'
        );
        const newAward = await tx.award.findUniqueOrThrow({
          where: { code },
          include: awardInclude
        });
        assert.equal(newAward.editions.length, results.length);
        assert.equal(newAward.editions.flatMap((row) => row.recipients).length, results.length);
      },
      { timeout: 120000, isolationLevel: 'Serializable' }
    );
  }

  // Read through the actual services after commit, including list/summary and cache values.
  const client = prisma as PrismaService;
  const catalog = new CatalogStatsService(client);
  const countryService = new CountriesService(client, catalog);
  const clubService = new ClubsService(client, catalog);
  const award = await prisma.award.findUniqueOrThrow({ where: { code } });
  const detail = await new AwardsService(client).findOne(award.id);
  assert.equal(detail.score, 1);
  assert.ok(detail.scoreBreakdown.some((row) => row.label === '仅展示' && row.score === 0));
  const maps = await bonusMaps(prisma, countryIds, clubIds);
  const persistedCountries = await prisma.country.findMany({ where: { id: { in: countryIds } } });
  const persistedClubs = await prisma.club.findMany({ where: { id: { in: clubIds } } });
  const changes = [];
  for (const countryId of countryIds) {
    const data = await countryService.findOne(countryId);
    const expected = sumDetails(maps.countries.get(countryId));
    assert.equal(data.bonusHonorScore, expected, `${data.name}附加分缓存`);
    assert.equal(round(data.bonusHonorDetails.reduce((sum, row) => sum + row.score, 0)), expected);
    const before = oldCountries.find((row) => row.id === countryId)!;
    assert.equal(
      persistedCountries.find((row) => row.id === countryId)!.honorScore,
      round(
        (before.baseHonorScore ?? (before.honorScore ?? 0) - (before.bonusHonorScore ?? 0)) +
          expected
      )
    );
    // Historical-country detail calculates its own event score instead of the inherited cache.
    assert.equal(data.honorScore, round((data.baseHonorScore ?? 0) + expected));
    for (const row of data.bonusHonorDetails.filter((row) => row.awardId === award.id)) {
      const source = results.find(
        (result) => result.year === row.year && result.country === data.name
      );
      assert.ok(source);
      assert.equal(row.score, source.team === '成年队' ? 1 : 0);
    }
    changes.push({
      type: '国家',
      name: data.name,
      before: before.bonusHonorScore,
      after: expected
    });
  }
  for (const clubId of clubIds) {
    const data = await clubService.findOne(clubId);
    assert.equal(data.bonusHonorScore, sumDetails(maps.clubs.get(clubId)));
    const before = oldClubs.find((row) => row.id === clubId)!;
    assert.equal(
      persistedClubs.find((row) => row.id === clubId)!.honorScore,
      round(
        (before.baseHonorScore ?? (before.honorScore ?? 0) - (before.bonusHonorScore ?? 0)) +
          (data.bonusHonorScore ?? 0)
      )
    );
    assert.equal(data.honorScore, round((data.baseHonorScore ?? 0) + (data.bonusHonorScore ?? 0)));
    changes.push({
      type: '俱乐部',
      name: data.name,
      before: before.bonusHonorScore,
      after: data.bonusHonorScore
    });
  }
  const [newCountries, newClubs] = await Promise.all([
    prisma.country.findMany(ordered),
    prisma.club.findMany(ordered)
  ]);
  const stripCaches = (rows: Array<{ id: string }>, ids: string[]) =>
    rows.map((row) =>
      Object.fromEntries(
        Object.entries(row).filter(
          ([key]) =>
            !ids.includes(row.id) ||
            !['bonusHonorScore', 'honorScore', 'averageHonorScore', 'updatedAt'].includes(key)
        )
      )
    );
  assert.equal(
    digest(stripCaches(oldCountries, countryIds)),
    digest(stripCaches(newCountries, countryIds))
  );
  assert.equal(digest(stripCaches(oldClubs, clubIds)), digest(stripCaches(newClubs, clubIds)));
  assert.deepEqual(await protectedData(prisma), protectedBefore);
  console.log(
    JSON.stringify(
      {
        readback: 'passed',
        cafEditions: detail.editions.length,
        adult: results.filter((row) => row.team === '成年队').length,
        displayOnly: results.filter((row) => row.team !== '成年队').length,
        changes
      },
      null,
      2
    )
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
