import 'reflect-metadata';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { PrismaClient, type Prisma } from '@prisma/client';
import { ClubsService } from '../../../../../clubs/clubs.service.js';
import { CatalogStatsService } from '../../../../../common/catalog-stats.service.js';
import type { PrismaService } from '../../../../../database/prisma.service.js';
import { MANUAL_CLUB_SEEDS } from '../../../../data/manual-club-seeds.js';
import type { SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import {
  CROATIAN_FIRST_FOOTBALL_LEAGUE_CODE as code,
  CROATIAN_FIRST_FOOTBALL_LEAGUE_URL as url,
  CROATIAN_FIRST_FOOTBALL_LEAGUE_METADATA as metadata,
  CROATIAN_FIRST_FOOTBALL_LEAGUE_CLUBS as clubs,
  CROATIAN_FIRST_FOOTBALL_LEAGUE_PATCHES as patches,
  CROATIAN_FIRST_FOOTBALL_LEAGUE_EXPECTED_COUNTS as expectedCounts
} from '../../../../data/competition-results/club/domestic/croatian-first-football-league.js';
import {
  YUGOSLAV_CUP_CODE,
  YUGOSLAV_CUP_METADATA,
  YUGOSLAV_CUP_PATCHES
} from '../../../../data/competition-results/club/domestic/yugoslav-cup.js';
import {
  YUGOSLAV_FIRST_LEAGUE_CODE,
  YUGOSLAV_FIRST_LEAGUE_METADATA,
  YUGOSLAV_FIRST_LEAGUE_PATCHES
} from '../../../../data/competition-results/club/domestic/yugoslav-first-league.js';

const prisma = new PrismaClient();
const apply = process.argv.includes('--apply');
const verifyOnly = process.argv.includes('--verify-only');
const round = (n: number) => Math.round(n * 100) / 100;
const digest = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const ordered = { orderBy: { id: 'asc' as const } };
const newClubs = MANUAL_CLUB_SEEDS.filter((row) =>
  ['9000000008', '9000000009', '9000000010', '9000000011'].includes(row.uid)
);
const affectedNames = clubs.filter((row) => row.name !== '马尔索尼亚').map((row) => row.name);
const legacyPatches = [
  ...YUGOSLAV_CUP_PATCHES.filter((row) => ['1977-78', '1978-79', '1986-87'].includes(row.name!)),
  ...YUGOSLAV_FIRST_LEAGUE_PATCHES.filter((row) => row.name === '1952')
];
const legacyCodes = [YUGOSLAV_CUP_CODE, YUGOSLAV_FIRST_LEAGUE_CODE];
const allCodes = [code, ...legacyCodes];
const points = (placement: string, cup = false) =>
  ({ CHAMPION: cup ? 1.5 : 4, RUNNER_UP: cup ? 0.75 : 1.6, THIRD_PLACE: 1 })[
    placement as 'CHAMPION' | 'RUNNER_UP' | 'THIRD_PLACE'
  ];

function service(db: Prisma.TransactionClient) {
  const client = db as PrismaService;
  return new ClubsService(client, new CatalogStatsService(client));
}

async function preflight(db: Prisma.TransactionClient) {
  assert.equal(newClubs.length, 4);
  const countries = await db.country.findMany({
    where: { OR: [{ uid: '761' }, { name: '克罗地亚' }] }
  });
  assert.equal(countries.length, 1);
  const country = countries[0];
  assert.equal(country.uid, '761');
  assert.equal(country.name, '克罗地亚');
  const federation = await db.confederation.findUniqueOrThrow({ where: { uid: '3' } });
  assert.equal(federation.code, 'UEFA');
  assert.equal(country.federationId, federation.id);
  for (const definition of clubs) {
    const matches = await db.club.findMany({
      where: { OR: [{ name: definition.name }, { uid: definition.uid }] }
    });
    const isNew = newClubs.some((row) => row.name === definition.name);
    assert.ok(
      matches.length === 1 || (isNew && matches.length === 0),
      `${definition.name}缺失或UID/名称冲突`
    );
    if (matches[0]) {
      assert.equal(matches[0].uid, definition.uid);
      assert.equal(matches[0].name, definition.name);
      assert.equal(matches[0].countryId, country.id);
      assert.equal(matches[0].federationId, federation.id);
    }
  }
  const duplicates = await db.competition.findMany({
    where: {
      OR: [
        { code },
        { name: metadata.name },
        { shortName: '克甲' },
        { englishName: 'Croatian Football League' }
      ]
    }
  });
  assert.ok(duplicates.length <= 1, '存在重复克甲赛事');
  if (duplicates[0]) assert.equal(duplicates[0].code, code);
  for (const [ruleCode, scores] of [
    ['CLUB_DOMESTIC_LEVEL_1_LEAGUE', [8, 3.2, 2]],
    ['CLUB_DOMESTIC_LEVEL_1_CUP', [3, 1.5, null]]
  ] as const) {
    const rule = await db.honorRule.findUniqueOrThrow({
      where: { code: ruleCode },
      include: { coefficients: true }
    });
    assert.equal(rule.enabled, true);
    assert.equal(rule.coefficient, 1);
    assert.equal(rule.qualityCoefficient, 0.5);
    assert.equal(rule.conversionType, 'NONE');
    assert.deepEqual([rule.championScore, rule.runnerUpScore, rule.thirdPlaceScore], scores);
    assert.ok(
      !rule.coefficients.some(
        (row) => row.countryId === country.id || row.confederationId === federation.id
      ),
      '存在特定系数，需重新核对'
    );
  }
  for (const [legacyCode, count] of [
    [YUGOSLAV_CUP_CODE, 44],
    [YUGOSLAV_FIRST_LEAGUE_CODE, 63]
  ] as const) {
    const row = await db.competition.findUniqueOrThrow({
      where: { code: legacyCode },
      include: { _count: { select: { editions: true } } }
    });
    assert.equal(row._count.editions, count);
    assert.equal(row.includeInStats, true);
  }
  return { country, federation };
}

// Existing records are immutable except the four legacy remarks, two coverage notes,
// and the seven affected clubs' cached totals. New records are verified separately.
async function originalIds(db: Prisma.TransactionClient) {
  const [club, competition, edition, standing] = await Promise.all([
    db.club.findMany({ select: { id: true } }),
    db.competition.findMany({ select: { id: true }, where: { code: { not: code } } }),
    db.competitionEdition.findMany({
      select: { id: true },
      where: { competition: { code: { not: code } } }
    }),
    db.competitionStanding.findMany({
      select: { id: true },
      where: { edition: { competition: { code: { not: code } } } }
    })
  ]);
  return {
    club: club.map((r) => r.id),
    competition: competition.map((r) => r.id),
    edition: edition.map((r) => r.id),
    standing: standing.map((r) => r.id)
  };
}
async function protectedData(
  db: Prisma.TransactionClient,
  ids: Awaited<ReturnType<typeof originalIds>>
) {
  const omit = (row: object, keys: string[]) =>
    Object.fromEntries(Object.entries(row).filter(([key]) => !keys.includes(key)));
  const clubRows = (await db.club.findMany({ ...ordered, where: { id: { in: ids.club } } })).map(
    (row) =>
      omit(
        row,
        affectedNames.includes(row.name)
          ? [
              'baseHonorScore',
              'bonusHonorScore',
              'honorScore',
              'trophyCount',
              'championCount',
              'updatedAt'
            ]
          : []
      )
  );
  const competitions = (
    await db.competition.findMany({ ...ordered, where: { id: { in: ids.competition } } })
  ).map((row) =>
    omit(row, legacyCodes.includes(row.code) ? ['dataRemark', 'dataUpdatedAt', 'updatedAt'] : [])
  );
  const editions = (
    await db.competitionEdition.findMany({
      ...ordered,
      where: { id: { in: ids.edition } },
      include: { competition: { select: { code: true } } }
    })
  ).map((row) =>
    omit(
      row,
      legacyPatches.some((p) => p.competitionCode === row.competition.code && p.name === row.name)
        ? ['remark', 'updatedAt']
        : []
    )
  );
  const [
    standings,
    countries,
    players,
    careers,
    playerHonors,
    teamHonors,
    awards,
    rules,
    teamRules,
    scopes,
    successors
  ] = await Promise.all([
    db.competitionStanding.findMany({ ...ordered, where: { id: { in: ids.standing } } }),
    db.country.findMany(ordered),
    db.player.findMany(ordered),
    db.playerCareer.findMany(ordered),
    db.playerHonor.findMany(ordered),
    db.playerTeamHonor.findMany(ordered),
    db.award.findMany({
      ...ordered,
      include: { editions: { ...ordered, include: { recipients: ordered } } }
    }),
    db.honorRule.findMany({ ...ordered, include: { coefficients: ordered } }),
    db.teamHonorRule.findMany(ordered),
    db.competitionScopeCountry.findMany({
      where: { competitionId: { in: ids.competition } },
      orderBy: [{ competitionId: 'asc' }, { countryId: 'asc' }]
    }),
    db.countrySuccessor.findMany({
      orderBy: [{ historicalCountryId: 'asc' }, { successorCountryId: 'asc' }]
    })
  ]);
  return digest({
    clubRows,
    competitions,
    editions,
    standings,
    countries,
    players,
    careers,
    playerHonors,
    teamHonors,
    awards,
    rules,
    teamRules,
    scopes,
    successors
  });
}

async function saveEdition(
  db: Prisma.TransactionClient,
  patch: SeedCompetitionPatch,
  clubIds: Map<string, string>,
  legacy = false
) {
  const competition = await db.competition.findUniqueOrThrow({
    where: { code: patch.competitionCode }
  });
  let edition = await db.competitionEdition.findUnique({
    where: { competitionId_name: { competitionId: competition.id, name: patch.name! } }
  });
  if (legacy) assert.ok(edition, `缺少既有届次${patch.name}`);
  if (!edition) {
    const { competitionCode: _code, standings: _standings, ...fields } = patch;
    void _code;
    void _standings;
    edition = await db.competitionEdition.create({
      data: { ...fields, name: patch.name!, competitionId: competition.id }
    });
  } else if (edition.remark !== patch.remark) {
    edition = await db.competitionEdition.update({
      where: { id: edition.id },
      data: { remark: patch.remark }
    });
  }
  const planned = legacy
    ? patch.standings.filter((r) => newClubs.some((club) => club.name === r.clubName))
    : patch.standings;
  const current = await db.competitionStanding.findMany({ where: { editionId: edition.id } });
  for (const standing of current) {
    if (!legacy)
      assert.ok(
        patch.standings.some(
          (r) => r.placement === standing.placement && clubIds.get(r.clubName!) === standing.clubId
        ),
        `非计划名次${patch.name}`
      );
  }
  for (const row of planned) {
    const matches = current.filter((r) => r.placement === row.placement && r.standingOrder === 0);
    assert.ok(matches.length <= 1, `重复名次${patch.name}`);
    const clubId = clubIds.get(row.clubName!);
    assert.ok(clubId);
    if (matches[0]) assert.equal(matches[0].clubId, clubId, `名次冲突${patch.name}`);
    else
      await db.competitionStanding.create({
        data: { editionId: edition.id, placement: row.placement, clubId, remark: row.remark }
      });
  }
}

async function verify(db: Prisma.TransactionClient) {
  const competition = await db.competition.findUniqueOrThrow({
    where: { code },
    include: {
      country: true,
      scopeCountries: true,
      editions: { include: { standings: { include: { club: true } } } }
    }
  });
  assert.equal(competition.shortName, '克甲');
  assert.equal(competition.country?.uid, '761');
  assert.deepEqual(
    competition.scopeCountries.map((r) => r.countryId),
    [competition.countryId]
  );
  assert.equal(competition.dataComplete, false);
  assert.equal(competition.editions.length, 35);
  const rows = competition.editions.flatMap((r) => r.standings);
  assert.equal(rows.length, 97);
  for (const patch of patches) {
    const edition = competition.editions.find((r) => r.name === patch.name)!;
    assert.ok(edition);
    assert.equal(edition.standingMode, 'LEAGUE_TOP_THREE');
    assert.equal(edition.year, patch.year);
    assert.deepEqual(
      edition.standings.map((r) => `${r.placement}:${r.club?.name}`).sort(),
      patch.standings.map((r) => `${r.placement}:${r.clubName}`).sort()
    );
  }
  for (const [name, counts] of Object.entries(expectedCounts)) {
    assert.deepEqual(
      ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'].map(
        (p) => rows.filter((r) => r.club?.name === name && r.placement === p).length
      ),
      counts
    );
  }
  assert.equal(round(rows.reduce((sum, r) => sum + points(r.placement), 0)), 222.4);
  for (const patch of legacyPatches) {
    const edition = await db.competitionEdition.findFirstOrThrow({
      where: { name: patch.name, competition: { code: patch.competitionCode } },
      include: { standings: { include: { club: true } } }
    });
    assert.equal(edition.remark, patch.remark);
    for (const row of patch.standings.filter((r) => newClubs.some((c) => c.name === r.clubName))) {
      assert.equal(
        edition.standings.filter(
          (r) => r.placement === row.placement && r.club?.name === row.clubName
        ).length,
        1
      );
    }
  }
  for (const [legacyCode, count] of [
    [YUGOSLAV_CUP_CODE, 71],
    [YUGOSLAV_FIRST_LEAGUE_CODE, 137]
  ] as const)
    assert.equal(
      await db.competitionStanding.count({
        where: { edition: { competition: { code: legacyCode } } }
      }),
      count
    );
}

async function main() {
  await preflight(prisma);
  if (verifyOnly) {
    await verify(prisma);
    console.log('回读通过：克甲35届97条222.4分，旧赛事4条；四队UID/国家/足联一致。');
    return;
  }
  const ids = await originalIds(prisma);
  const protectedBefore = await protectedData(prisma, ids);
  const beforeClubs = await prisma.club.findMany({ where: { name: { in: affectedNames } } });
  const beforeRows = await prisma.competitionStanding.findMany({
    where: {
      edition: { competition: { code: { in: allCodes } } },
      club: { name: { in: affectedNames } }
    },
    include: { edition: { include: { competition: true } }, club: true }
  });
  const oldCompetitions = await prisma.competition.findMany({
    where: { code: { in: allCodes } },
    include: { scopeCountries: true, editions: { include: { standings: true } } }
  });
  console.log(
    JSON.stringify({
      mode: apply ? 'apply' : 'validate-only',
      clubsToCreate:
        8 - (await prisma.club.count({ where: { name: { in: clubs.map((r) => r.name) } } })),
      editions: 35,
      standings: 97,
      legacyStandings: 4,
      scores: [4, 1.6, 1]
    })
  );
  if (!apply) return;
  const snapshot = `/private/tmp/croatian-first-football-league-before-${Date.now()}.json`;
  await writeFile(
    snapshot,
    JSON.stringify({ beforeClubs, oldCompetitions, protectedBefore }, null, 2),
    { mode: 0o600 }
  );
  const deltas: Array<{ name: string; score: number; medals: number; champions: number }> = [];
  await prisma.$transaction(
    async (tx) => {
      assert.equal(await protectedData(tx, ids), protectedBefore, '数据库已变化，停止写入');
      const { country, federation } = await preflight(tx);
      assert.equal(
        digest(await tx.club.findMany({ where: { name: { in: affectedNames } } })),
        digest(beforeClubs)
      );
      assert.equal(
        digest(
          await tx.competition.findMany({
            where: { code: { in: allCodes } },
            include: { scopeCountries: true, editions: { include: { standings: true } } }
          })
        ),
        digest(oldCompetitions)
      );
      for (const row of newClubs) {
        const existing = await tx.club.findUnique({ where: { importKey: row.importKey! } });
        if (existing) {
          assert.equal(existing.uid, row.uid);
          assert.equal(existing.name, row.name);
          continue;
        }
        assert.equal(
          await tx.club.count({ where: { OR: [{ uid: row.uid }, { name: row.name }] } }),
          0
        );
        await tx.club.create({
          data: {
            importKey: row.importKey!,
            uid: row.uid,
            name: row.name,
            englishName: row.englishName,
            externalUrl: row.externalUrl,
            remark: row.remark,
            visibleInCatalog: false,
            countryId: country.id,
            countryUid: country.uid,
            country: country.name,
            federationId: federation.id,
            federation: federation.name
          }
        });
      }
      const clubRows = await tx.club.findMany({
        where: { name: { in: clubs.map((r) => r.name) } }
      });
      const clubIds = new Map(clubRows.map((row) => [row.name, row.id]));
      const profile = {
        name: metadata.name,
        englishName: 'Croatian Football League',
        shortName: '克甲',
        alias:
          'Croatian First Football League、Hrvatska nogometna liga、Prva HNL、1. HNL、HNL、SuperSport HNL',
        externalUrl: url,
        countryId: country.id,
        confederationId: federation.id,
        targetType: 'CLUB' as const,
        scopeType: 'COUNTRY' as const,
        category: '国内',
        level: '一级',
        format: '联赛',
        lifecycleStatus: 'CURRENT' as const,
        enabled: true,
        includeInStats: true,
        sortOrder: 7610,
        dataComplete: false,
        dataUpdatedAt: new Date('2026-12-18T00:00:00Z'),
        dataRemark: metadata.notes!.join(' '),
        description:
          '克罗地亚男子全国顶级联赛，1992创办，历史名称和商业冠名统一建档。只记已完赛最终前三；南斯拉夫时期、战前战时赛事及第二级联赛独立。'
      };
      const competition = await tx.competition.upsert({
        where: { code },
        create: { code, ...profile },
        update: profile
      });
      await tx.competitionScopeCountry.upsert({
        where: {
          competitionId_countryId: { competitionId: competition.id, countryId: country.id }
        },
        create: { competitionId: competition.id, countryId: country.id },
        update: {}
      });
      for (const patch of patches) await saveEdition(tx, patch, clubIds);
      for (const patch of legacyPatches) await saveEdition(tx, patch, clubIds, true);
      for (const m of [YUGOSLAV_CUP_METADATA, YUGOSLAV_FIRST_LEAGUE_METADATA])
        await tx.competition.update({
          where: { code: m.competitionCode! },
          data: { dataRemark: m.notes!.join(' '), dataUpdatedAt: new Date('2026-12-18T00:00:00Z') }
        });
      const affectedIds = clubRows.filter((r) => affectedNames.includes(r.name)).map((r) => r.id);
      const dynamic = await service(tx)['getClubHonorSummaryStats'](affectedIds);
      const counts = await new CatalogStatsService(tx as PrismaService).getClubStandingStats(
        affectedIds
      );
      for (const name of affectedNames) {
        const expectedRows = [...patches, ...legacyPatches].flatMap((p) =>
          p.standings
            .filter(
              (r) =>
                r.clubName === name &&
                (p.competitionCode === code || newClubs.some((c) => c.name === name))
            )
            .map((r) => ({ ...r, competitionCode: p.competitionCode }))
        );
        const oldRows = beforeRows.filter(
          (r) =>
            r.club?.name === name &&
            (r.edition.competition.code === code || newClubs.some((c) => c.name === name))
        );
        const delta = round(
          expectedRows.reduce(
            (sum, r) => sum + points(r.placement, r.competitionCode === YUGOSLAV_CUP_CODE),
            0
          ) -
            oldRows.reduce(
              (sum, r) =>
                sum + points(r.placement, r.edition.competition.code === YUGOSLAV_CUP_CODE),
              0
            )
        );
        const club = clubRows.find((r) => r.name === name)!;
        const previous = beforeClubs.find((r) => r.id === club.id);
        const computed = dynamic.get(club.id)!;
        const stat = counts.get(club.id)!;
        const data = {
          baseHonorScore:
            previous?.baseHonorScore != null
              ? round(previous.baseHonorScore + delta)
              : computed.baseHonorScore,
          bonusHonorScore: computed.bonusHonorScore,
          honorScore:
            previous?.honorScore != null ? round(previous.honorScore + delta) : computed.honorScore,
          trophyCount: stat.trophyCount,
          championCount: stat.championCount
        };
        if (Object.entries(data).some(([key, value]) => club[key as keyof typeof club] !== value))
          await tx.club.update({ where: { id: club.id }, data });
        deltas.push({
          name,
          score: delta,
          medals: expectedRows.length - oldRows.length,
          champions:
            expectedRows.filter((r) => r.placement === 'CHAMPION').length -
            oldRows.filter((r) => r.placement === 'CHAMPION').length
        });
      }
      await verify(tx);
      assert.equal(await protectedData(tx, ids), protectedBefore, '范围外数据发生变化，回滚');
    },
    { isolationLevel: 'Serializable', timeout: 120000 }
  );
  assert.equal(await protectedData(prisma, ids), protectedBefore);
  await verify(prisma);
  console.log(
    JSON.stringify(
      {
        snapshot,
        deltas,
        totalScoreDelta: round(deltas.reduce((sum, r) => sum + r.score, 0)),
        totalStandingDelta: deltas.reduce((sum, r) => sum + r.medals, 0)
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
