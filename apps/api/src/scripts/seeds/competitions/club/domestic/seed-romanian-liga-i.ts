import 'reflect-metadata';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { PrismaClient, type Prisma } from '@prisma/client';
import { ClubsService } from '../../../../../clubs/clubs.service.js';
import { CatalogStatsService } from '../../../../../common/catalog-stats.service.js';
import type { PrismaService } from '../../../../../database/prisma.service.js';
import { ROMANIAN_ADDITIONAL_CLUB_SEEDS } from '../../../../data/romanian-club-seeds.js';
import {
  ROMANIAN_LIGA_I_CODE as code,
  ROMANIAN_LIGA_I_URL as url,
  ROMANIAN_LIGA_I_METADATA as metadata,
  ROMANIAN_LIGA_I_CLUBS as clubs,
  ROMANIAN_LIGA_I_PATCHES as patches,
  ROMANIAN_LIGA_I_EXPECTED_COUNTS as expectedCounts,
  ROMANIAN_CLUB_HISTORY_NOTES as historyNotes,
  STEAUA_LEGACY_HONOR_TRANSFERS as transfers
} from '../../../../data/competition-results/club/domestic/romanian-liga-i.js';

const prisma = new PrismaClient();
const apply = process.argv.includes('--apply');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(apply && verifyOnly), '--apply和--verify-only不能同时使用');
const expectedStandingCount = patches.reduce((sum, row) => sum + row.standings.length, 0);
const expectedPlacements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'].map(
  (placement) =>
    patches.flatMap((row) => row.standings).filter((row) => row.placement === placement).length
);
const expectedLeagueScore =
  Math.round(
    (expectedPlacements[0] * 4 + expectedPlacements[1] * 1.6 + expectedPlacements[2]) * 100
  ) / 100;
const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];
const round = (n: number) => Math.round(n * 100) / 100;
const digest = (data: unknown) => createHash('sha256').update(JSON.stringify(data)).digest('hex');
const ordered = { orderBy: { id: 'asc' as const } };
const omit = (row: object, keys: string[]) =>
  Object.fromEntries(Object.entries(row).filter(([key]) => !keys.includes(key)));
const appendNote = (old: string | null, note: string) =>
  old?.includes(note) ? old : [old, note].filter(Boolean).join('\n');

async function preflight(db: Prisma.TransactionClient) {
  const countries = await db.country.findMany({ where: { uid: '790' } });
  assert.equal(countries.length, 1);
  const country = countries[0];
  assert.equal(country.name, '罗马尼亚');
  const federation = await db.confederation.findUniqueOrThrow({ where: { uid: '3' } });
  assert.equal(federation.code, 'UEFA');
  assert.equal(country.federationId, federation.id);
  const clubRows = [];
  const missingClubs = [];
  for (const definition of clubs) {
    const newDefinition = ROMANIAN_ADDITIONAL_CLUB_SEEDS.find((r) => r.uid === definition.uid);
    const rows = await db.club.findMany({
      where: {
        OR: [
          { uid: definition.uid },
          { name: definition.name },
          ...(newDefinition ? [{ externalUrl: newDefinition.externalUrl }] : [])
        ]
      }
    });
    assert.ok(rows.length <= 1, `${definition.name}UID/名称/来源冲突`);
    if (!rows.length) {
      assert.ok(newDefinition, `${definition.name}不是可新建球队`);
      assert.equal(
        await db.club.findUnique({ where: { importKey: newDefinition.importKey! } }),
        null
      );
      missingClubs.push(newDefinition);
      continue;
    }
    assert.equal(rows[0].uid, definition.uid);
    assert.equal(rows[0].name, definition.name);
    assert.equal(rows[0].countryId, country.id);
    assert.equal(rows[0].federationId, federation.id);
    clubRows.push(rows[0]);
  }
  const competitions = await db.competition.findMany({
    where: { OR: [{ code }, { name: metadata.name }, { shortName: '罗甲' }] }
  });
  assert.ok(competitions.length <= 1, '存在重复罗甲赛事');
  if (competitions[0]) assert.equal(competitions[0].code, code);
  const rule = await db.honorRule.findUniqueOrThrow({
    where: { code: 'CLUB_DOMESTIC_LEVEL_1_LEAGUE' },
    include: { coefficients: true }
  });
  assert.equal(rule.enabled, true);
  assert.equal(rule.coefficient, 1);
  assert.equal(rule.qualityCoefficient, 0.5);
  assert.equal(rule.conversionType, 'NONE');
  assert.deepEqual([rule.championScore, rule.runnerUpScore, rule.thirdPlaceScore], [8, 3.2, 2]);
  assert.ok(
    !rule.coefficients.some(
      (r) => r.countryId === country.id || r.confederationId === federation.id
    ),
    '存在特定系数，需重新核对'
  );
  const sourceId = clubRows.find((r) => r.uid === '1513')!.id;
  const targetId = clubRows.find((r) => r.uid === '57141891')!.id;
  for (const transfer of transfers) {
    const row = await db.competitionStanding.findUniqueOrThrow({
      where: { id: transfer.id },
      include: {
        edition: { include: { competition: true } },
        _count: { select: { playerTeamHonors: true } }
      }
    });
    assert.equal(row.edition.competition.code, transfer.code);
    assert.equal(row.edition.name, transfer.edition);
    assert.equal(row.placement, transfer.placement);
    assert.ok(row.clubId === sourceId || row.clubId === targetId);
    assert.equal(row._count.playerTeamHonors, 0, '存在球员关联，停止自动迁移');
    assert.equal(
      await db.competitionStanding.count({
        where: { editionId: row.editionId, placement: row.placement }
      }),
      1,
      '旧荣誉存在重复名次'
    );
  }
  const current = await db.competitionEdition.findMany({
    where: { competition: { code } },
    include: { standings: true }
  });
  const clubIds = new Map(clubRows.map((r) => [r.name, r.id]));
  for (const edition of current) {
    const patch = patches.find((r) => r.name === edition.name);
    assert.ok(patch, `非计划届次${edition.name}`);
    assert.equal(edition.year, patch.year);
    assert.equal(edition.season, patch.season);
    assert.equal(edition.standingMode, patch.standingMode);
    assert.equal(new Set(edition.standings.map((r) => r.placement)).size, edition.standings.length);
    for (const row of edition.standings)
      assert.ok(
        patch.standings.some(
          (r) =>
            r.placement === row.placement &&
            clubIds.get(r.clubName!) === row.clubId &&
            row.standingOrder === 0
        ),
        `非计划名次${edition.name}`
      );
  }
  return { country, federation, clubRows, clubIds, sourceId, targetId, current, missingClubs };
}

// 写入前后校验范围外记录，四项迁移仅允许clubId与updatedAt变化。
async function protectedData(db: Prisma.TransactionClient, originalClubIds: string[]) {
  const [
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
    teamRules
  ] = await Promise.all([
    db.club.findMany({ ...ordered, where: { id: { in: originalClubIds } } }),
    db.competition.findMany({
      ...ordered,
      where: { code: { not: code } },
      include: { scopeCountries: true, scopeConfederations: true }
    }),
    db.competitionEdition.findMany({ ...ordered, where: { competition: { code: { not: code } } } }),
    db.competitionStanding.findMany({
      ...ordered,
      where: { edition: { competition: { code: { not: code } } } }
    }),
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
    db.teamHonorRule.findMany(ordered)
  ]);
  return digest({
    clubRows: clubRows.map((r) =>
      omit(
        r,
        clubs.some((c) => c.uid === r.uid)
          ? [
              'baseHonorScore',
              'bonusHonorScore',
              'honorScore',
              'trophyCount',
              'championCount',
              'updatedAt',
              ...(historyNotes[r.name] ? ['remark'] : [])
            ]
          : []
      )
    ),
    competitions,
    editions,
    standings: standings.map((r) =>
      omit(r, transfers.some((t) => t.id === r.id) ? ['clubId', 'updatedAt'] : [])
    ),
    countries,
    players,
    careers,
    playerHonors,
    teamHonors,
    awards,
    rules,
    teamRules
  });
}

async function verify(db: Prisma.TransactionClient) {
  const { clubRows, targetId, country, federation, missingClubs } = await preflight(db);
  assert.equal(missingClubs.length, 0, '球队未全部建档');
  assert.equal(clubRows.length, clubs.length);
  for (const definition of ROMANIAN_ADDITIONAL_CLUB_SEEDS) {
    const club = clubRows.find((r) => r.uid === definition.uid)!;
    assert.equal(club.name, definition.name);
    assert.equal(club.englishName, definition.englishName);
    assert.equal(club.shortName, definition.shortName ?? null);
    assert.equal(club.alias, definition.alias ?? null);
    assert.equal(club.externalUrl, definition.externalUrl);
    assert.equal(club.exists, definition.exists);
    assert.equal(club.visibleInCatalog, false);
    if (definition.remark) assert.ok(club.remark?.includes(definition.remark));
  }
  const competition = await db.competition.findUniqueOrThrow({
    where: { code },
    include: {
      scopeCountries: true,
      editions: { include: { standings: { include: { club: true } } } }
    }
  });
  assert.equal(competition.shortName, '罗甲');
  assert.equal(competition.countryId, country.id);
  assert.equal(competition.confederationId, federation.id);
  assert.equal(competition.includeInStats, true);
  assert.equal(competition.dataComplete, false);
  assert.deepEqual(
    competition.scopeCountries.map((r) => r.countryId),
    [country.id]
  );
  assert.equal(competition.editions.length, patches.length);
  const rows = competition.editions.flatMap((r) => r.standings);
  assert.equal(rows.length, expectedStandingCount);
  assert.deepEqual(
    placements.map((p) => rows.filter((r) => r.placement === p).length),
    expectedPlacements
  );
  for (const patch of patches) {
    const edition = competition.editions.find((r) => r.name === patch.name)!;
    assert.ok(edition);
    assert.equal(edition.year, patch.year);
    assert.equal(edition.season, patch.season);
    assert.equal(edition.standingMode, patch.standingMode);
    assert.equal(edition.quantity, null);
    assert.equal(edition.externalUrl, patch.externalUrl);
    assert.equal(edition.remark, patch.remark ?? null);
    assert.deepEqual(
      edition.standings.map((r) => `${r.placement}:${r.club?.name}`).sort(),
      patch.standings.map((r) => `${r.placement}:${r.clubName}`).sort()
    );
    for (const standing of patch.standings)
      if (standing.remark)
        assert.equal(
          edition.standings.find((r) => r.placement === standing.placement)!.remark,
          standing.remark
        );
  }
  for (const [name, expected] of Object.entries(expectedCounts))
    assert.deepEqual(
      placements.map((p) => rows.filter((r) => r.club?.name === name && r.placement === p).length),
      expected
    );
  for (const transfer of transfers) {
    const row = await db.competitionStanding.findUniqueOrThrow({ where: { id: transfer.id } });
    assert.equal(row.clubId, targetId);
  }
  const client = db as PrismaService;
  const stats = new CatalogStatsService(client);
  const ids = clubRows.map((r) => r.id);
  const scores = await new ClubsService(client, stats)['getClubHonorSummaryStats'](ids);
  const counts = await stats.getClubStandingStats(ids);
  for (const club of clubRows) {
    const [champions, runners, thirds] = expectedCounts[club.name];
    const expectedScore = round(
      champions * 4 + runners * 1.6 + thirds + (club.id === targetId ? 28 : 0)
    );
    assert.equal(round(scores.get(club.id)!.honorScore), expectedScore, `${club.name}动态积分`);
    assert.equal(round(club.honorScore!), expectedScore, `${club.name}缓存积分`);
    assert.equal(club.trophyCount, counts.get(club.id)!.trophyCount);
    assert.equal(club.championCount, counts.get(club.id)!.championCount);
    if (historyNotes[club.name]) assert.ok(club.remark?.includes(historyNotes[club.name]));
  }
  assert.equal(
    round([...scores.values()].reduce((s, r) => s + r.honorScore, 0)),
    round(expectedLeagueScore + 28)
  );
  return clubRows.map((r) => ({
    name: r.name,
    uid: r.uid,
    counts: expectedCounts[r.name],
    honorScore: r.honorScore
  }));
}

async function main() {
  const plan = await preflight(prisma);
  if (verifyOnly) {
    console.log(JSON.stringify({ verified: true, clubs: await verify(prisma) }, null, 2));
    return;
  }
  const originalClubIds = (await prisma.club.findMany({ select: { id: true } })).map((r) => r.id);
  const beforeProtected = await protectedData(prisma, originalClubIds);
  const beforeLeagueStandings = await prisma.competitionStanding.findMany({
    where: { edition: { competition: { code } } },
    ...ordered
  });
  const verifyOriginalStandings = async (db: Prisma.TransactionClient) =>
    assert.equal(
      digest(
        await db.competitionStanding.findMany({
          where: { id: { in: beforeLeagueStandings.map((r) => r.id) } },
          ...ordered
        })
      ),
      digest(beforeLeagueStandings),
      '既有罗甲荣誉记录发生变化'
    );
  const beforeCompetition = await prisma.competition.findUnique({
    where: { code },
    include: { scopeCountries: true, editions: { include: { standings: true } } }
  });
  const beforeTransfers = await prisma.competitionStanding.findMany({
    where: { id: { in: transfers.map((r) => r.id) } },
    ...ordered
  });
  console.log(
    JSON.stringify({
      mode: apply ? 'apply' : 'validate-only',
      clubsToCreate: plan.missingClubs.length,
      editionsToCreate: patches.length - plan.current.length,
      standingsToCreate:
        expectedStandingCount - plan.current.reduce((s, r) => s + r.standings.length, 0),
      honorsToTransfer: beforeTransfers.filter((r) => r.clubId === plan.sourceId).length
    })
  );
  if (!apply) return;
  const snapshot = `/private/tmp/romanian-liga-i-before-${Date.now()}.json`;
  await writeFile(
    snapshot,
    JSON.stringify(
      {
        clubs: plan.clubRows,
        competition: beforeCompetition,
        transfers: beforeTransfers,
        protectedDigest: beforeProtected
      },
      null,
      2
    ),
    { mode: 0o600 }
  );
  await prisma.$transaction(
    async (tx) => {
      assert.equal(
        await protectedData(tx, originalClubIds),
        beforeProtected,
        '范围外数据已变化，停止写入'
      );
      const current = await preflight(tx);
      assert.equal(digest(current.clubRows), digest(plan.clubRows), '球队数据已变化');
      assert.equal(
        digest(
          await tx.competition.findUnique({
            where: { code },
            include: { scopeCountries: true, editions: { include: { standings: true } } }
          })
        ),
        digest(beforeCompetition),
        '罗甲数据已变化'
      );
      for (const definition of current.missingClubs) {
        const club = await tx.club.create({
          data: {
            importKey: definition.importKey!,
            uid: definition.uid,
            name: definition.name,
            englishName: definition.englishName,
            shortName: definition.shortName,
            alias: definition.alias,
            externalUrl: definition.externalUrl,
            remark: definition.remark,
            exists: definition.exists,
            visibleInCatalog: false,
            countryId: current.country.id,
            countryUid: current.country.uid,
            country: current.country.name,
            federationId: current.federation.id,
            federation: current.federation.name
          }
        });
        current.clubRows.push(club);
        current.clubIds.set(club.name, club.id);
      }
      const profile = {
        name: metadata.name,
        englishName: 'Romanian Liga I',
        shortName: '罗甲',
        alias: '罗马尼亚超级联赛、SuperLiga、Divizia A、Liga 1',
        externalUrl: url,
        targetType: 'CLUB' as const,
        scopeType: 'COUNTRY' as const,
        category: '国内',
        level: '一级',
        format: '联赛',
        countryId: current.country.id,
        confederationId: current.federation.id,
        lifecycleStatus: 'CURRENT' as const,
        enabled: true,
        includeInStats: true,
        sortOrder: 7900,
        dataComplete: false,
        dataUpdatedAt: new Date('2026-12-18T00:00:00Z'),
        dataRemark: metadata.notes!.join(' '),
        description:
          '罗马尼亚男子足球顶级联赛，1909年创办，包含历史Divizia A与现行Liga I／SuperLiga。只录库内俱乐部的最终冠亚季军；2015–16起取争冠附加赛最终名次。'
      };
      const competition = await tx.competition.upsert({
        where: { code },
        create: { code, ...profile },
        update: profile
      });
      await tx.competitionScopeCountry.upsert({
        where: {
          competitionId_countryId: { competitionId: competition.id, countryId: current.country.id }
        },
        create: { competitionId: competition.id, countryId: current.country.id },
        update: {}
      });
      for (const patch of patches) {
        let edition = await tx.competitionEdition.findUnique({
          where: { competitionId_name: { competitionId: competition.id, name: patch.name! } }
        });
        if (!edition)
          edition = await tx.competitionEdition.create({
            data: {
              competitionId: competition.id,
              name: patch.name!,
              season: patch.season,
              year: patch.year,
              standingMode: patch.standingMode,
              externalUrl: patch.externalUrl,
              remark: patch.remark
            }
          });
        if (edition.remark !== (patch.remark ?? null))
          await tx.competitionEdition.update({
            where: { id: edition.id },
            data: { remark: patch.remark ?? null }
          });
        for (const row of patch.standings) {
          const existing = await tx.competitionStanding.findMany({
            where: { editionId: edition.id, placement: row.placement }
          });
          if (!existing.length)
            await tx.competitionStanding.create({
              data: {
                editionId: edition.id,
                placement: row.placement,
                clubId: current.clubIds.get(row.clubName!)!,
                remark: row.remark
              }
            });
        }
      }
      for (const transfer of transfers) {
        const row = await tx.competitionStanding.findUniqueOrThrow({ where: { id: transfer.id } });
        if (row.clubId !== current.targetId)
          await tx.competitionStanding.update({
            where: { id: row.id },
            data: { clubId: current.targetId }
          });
      }
      const client = tx as PrismaService;
      const stats = new CatalogStatsService(client);
      const ids = current.clubRows.map((r) => r.id);
      const scores = await new ClubsService(client, stats)['getClubHonorSummaryStats'](ids);
      const counts = await stats.getClubStandingStats(ids);
      for (const club of current.clubRows) {
        const score = scores.get(club.id)!;
        const count = counts.get(club.id) ?? stats.getEmptyStandingStats();
        const data = {
          ...score,
          trophyCount: count.trophyCount,
          championCount: count.championCount,
          ...(historyNotes[club.name]
            ? { remark: appendNote(club.remark, historyNotes[club.name]) }
            : {})
        };
        if (Object.entries(data).some(([key, value]) => club[key as keyof typeof club] !== value))
          await tx.club.update({ where: { id: club.id }, data });
      }
      assert.equal(
        await protectedData(tx, originalClubIds),
        beforeProtected,
        '范围外数据发生变化，回滚'
      );
      await verifyOriginalStandings(tx);
      await verify(tx);
    },
    { isolationLevel: 'Serializable', timeout: 120000 }
  );
  assert.equal(await protectedData(prisma, originalClubIds), beforeProtected);
  await verifyOriginalStandings(prisma);
  console.log(JSON.stringify({ snapshot, verified: true, clubs: await verify(prisma) }, null, 2));
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
