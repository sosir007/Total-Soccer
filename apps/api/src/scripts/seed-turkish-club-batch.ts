import 'reflect-metadata';
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { PrismaClient, type Prisma } from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import { ClubsService } from '../clubs/clubs.service.js';
import {
  runCompetitionPatchSeed,
  runSeed,
  type SeedCompetitionPatch
} from './helpers/competition-seed.js';
import { TURKISH_ADDITIONAL_CLUB_SEEDS as clubSeeds } from './data/turkish-club-seeds.js';
import type { CompetitionDataMetadata } from './data/competition-metadata.js';
import * as league from './data/competition-results/club/domestic/turkey-super-lig.js';
import * as cup from './data/competition-results/club/domestic/turkey-cup.js';
import * as superCup from './data/competition-results/club/domestic/turkey-super-cup.js';
import * as prime from './data/competition-results/club/domestic/turkey-prime-ministers-cup.js';
import * as national from './data/competition-results/club/domestic/turkey-national-division.js';
import * as championship from './data/competition-results/club/domestic/turkey-football-championship.js';
import * as current from './data/competition-results/club/domestic/turkey-first-league.js';
import * as old from './data/competition-results/club/domestic/turkey-second-division.js';
import * as balkans from './data/competition-results/club/confederation/balkans-cup.js';

const prisma = new PrismaClient();
const batches: Array<{
  code: string;
  metadata: CompetitionDataMetadata;
  patches: SeedCompetitionPatch[];
  editions: number;
  standings: number;
}> = [
  {
    code: league.TURKEY_SUPER_LIG_CODE,
    metadata: league.TURKEY_SUPER_LIG_METADATA,
    patches: league.TURKEY_SUPER_LIG_PATCHES,
    editions: 68,
    standings: 203
  },
  {
    code: cup.TURKEY_CUP_CODE,
    metadata: cup.TURKEY_CUP_METADATA,
    patches: cup.TURKEY_CUP_PATCHES,
    editions: 64,
    standings: 128
  },
  {
    code: superCup.TURKEY_SUPER_CUP_CODE,
    metadata: superCup.TURKEY_SUPER_CUP_METADATA,
    patches: superCup.TURKEY_SUPER_CUP_PATCHES,
    editions: 52,
    standings: 103
  },
  {
    code: prime.TURKEY_PRIME_MINISTERS_CUP_CODE,
    metadata: prime.TURKEY_PRIME_MINISTERS_CUP_METADATA,
    patches: prime.TURKEY_PRIME_MINISTERS_CUP_PATCHES,
    editions: 35,
    standings: 62
  },
  {
    code: national.TURKEY_NATIONAL_DIVISION_CODE,
    metadata: national.TURKEY_NATIONAL_DIVISION_METADATA,
    patches: national.TURKEY_NATIONAL_DIVISION_PATCHES,
    editions: 11,
    standings: 29
  },
  {
    code: championship.TURKEY_FOOTBALL_CHAMPIONSHIP_CODE,
    metadata: championship.TURKEY_FOOTBALL_CHAMPIONSHIP_METADATA,
    patches: championship.TURKEY_FOOTBALL_CHAMPIONSHIP_PATCHES,
    editions: 16,
    standings: 25
  },
  {
    code: current.TURKEY_FIRST_LEAGUE_CODE,
    metadata: current.TURKEY_FIRST_LEAGUE_METADATA,
    patches: current.TURKEY_FIRST_LEAGUE_PATCHES,
    editions: 25,
    standings: 40
  },
  {
    code: old.TURKEY_SECOND_DIVISION_CODE,
    metadata: old.TURKEY_SECOND_DIVISION_METADATA,
    patches: old.TURKEY_SECOND_DIVISION_PATCHES,
    editions: 78,
    standings: 107
  },
  {
    code: balkans.BALKANS_CUP_CODE,
    metadata: balkans.BALKANS_CUP_METADATA,
    patches: balkans.BALKANS_CUP_PATCHES,
    editions: 28,
    standings: 23
  }
];
const codes = batches.map((batch) => batch.code);
const completeCodes = [
  league.TURKEY_SUPER_LIG_CODE,
  cup.TURKEY_CUP_CODE,
  superCup.TURKEY_SUPER_CUP_CODE
];
const names = new Set(clubSeeds.map((club) => club.name));
const targetHonorCount = 270;
const ordered = { orderBy: { id: 'asc' as const } };
const digest = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const omit = (row: object, fields: string[]) =>
  Object.fromEntries(Object.entries(row).filter(([key]) => !fields.includes(key)));
const round = (value: number) => Math.round(value * 10000) / 10000;

async function preflight(db: Prisma.TransactionClient) {
  assert.equal(clubSeeds.length, 23);
  assert.equal(new Set(clubSeeds.map((club) => club.uid)).size, 23);
  assert.equal(
    batches
      .flatMap((batch) => batch.patches.flatMap((edition) => edition.standings))
      .filter((row) => names.has(row.clubName!)).length,
    targetHonorCount
  );
  const country = await db.country.findFirstOrThrow({ where: { uid: '799', name: '土耳其' } });
  const federation = await db.confederation.findFirstOrThrow({ where: { code: 'UEFA' } });
  assert.equal(country.federationId, federation.id);
  let newClubs = 0;
  const existingTargets = [];
  for (const seed of clubSeeds) {
    const matches = await db.club.findMany({
      where: {
        OR: [
          { uid: seed.uid },
          { name: seed.name },
          { englishName: seed.englishName },
          ...(seed.alias ? [{ name: seed.alias }] : [])
        ]
      }
    });
    assert.ok(matches.length <= 1, `${seed.name}存在重复实体`);
    if (matches[0]) {
      assert.equal(matches[0].uid, seed.uid);
      assert.equal(matches[0].name, seed.name);
      assert.equal(matches[0].countryId, country.id);
      existingTargets.push(matches[0]);
    } else {
      assert.equal(await db.club.count({ where: { importKey: `manual-club:${seed.uid}` } }), 0);
      newClubs++;
    }
  }
  const drum = await db.club.findUniqueOrThrow({ where: { importKey: 'manual:drumcondra' } });
  assert.equal(drum.name, '拉姆康德拉');
  assert.equal(drum.country, '爱尔兰');
  assert.ok(['9000000005', '552241'].includes(drum.uid));
  assert.equal(await db.club.count({ where: { uid: '552241', id: { not: drum.id } } }), 0);
  const competitions = await db.competition.findMany({
    where: { code: { in: codes } },
    include: { editions: { include: { standings: { include: { club: true } } } } }
  });
  assert.equal(competitions.length, 9, '只补库内已有9项赛事，不建立新赛事');
  let newHonors = 0;
  for (const batch of batches) {
    assert.equal(batch.patches.length, batch.editions);
    assert.equal(batch.patches.flatMap((edition) => edition.standings).length, batch.standings);
    const competition = competitions.find((row) => row.code === batch.code)!;
    assert.equal(competition.targetType, 'CLUB');
    assert.equal(competition.editions.length, batch.editions);
    if (batch.code !== balkans.BALKANS_CUP_CODE) assert.equal(competition.countryId, country.id);
    for (const source of batch.patches) {
      const edition = competition.editions.find((row) => row.name === source.name);
      assert.ok(edition, `缺少已有届次${batch.code} ${source.name}`);
      for (const row of edition.standings) {
        assert.equal(row.standingOrder, 0);
        assert.equal(row.countryId, null);
        assert.ok(
          source.standings.some(
            (s) => s.placement === row.placement && s.clubName === row.club?.name
          ),
          `既有荣誉冲突：${batch.code} ${source.name} ${row.placement}`
        );
      }
      for (const row of source.standings) {
        if (!edition.standings.some((s) => s.placement === row.placement)) {
          assert.ok(names.has(row.clubName!), '不补本批清单之外球队的荣誉');
          newHonors++;
        }
      }
    }
  }
  return { country, federation, drum, competitions, newClubs, newHonors, existingTargets };
}

async function protectedData(db: Prisma.TransactionClient, drumId: string) {
  const rows = await Promise.all([
    db.club
      .findMany({ ...ordered, where: { name: { notIn: [...names] } } })
      .then((clubs) =>
        clubs.map((club) => (club.id === drumId ? omit(club, ['uid', 'updatedAt']) : club))
      ),
    db.competition
      .findMany(ordered)
      .then((rows) =>
        rows.map((row) =>
          codes.includes(row.code)
            ? omit(row, ['dataRemark', 'dataUpdatedAt', 'dataComplete', 'updatedAt'])
            : row
        )
      ),
    db.competitionEdition
      .findMany({ ...ordered, include: { competition: { select: { code: true } } } })
      .then((rows) =>
        rows.map((row) =>
          codes.includes(row.competition.code)
            ? omit(row, ['externalUrl', 'remark', 'updatedAt'])
            : row
        )
      ),
    db.competitionStanding
      .findMany({
        ...ordered,
        where: { OR: [{ club: { name: { notIn: [...names] } } }, { clubId: null }] },
        include: { edition: { select: { competition: { select: { code: true } } } } }
      })
      .then((rows) =>
        rows.map((row) =>
          codes.includes(row.edition.competition.code) ? omit(row, ['remark', 'updatedAt']) : row
        )
      ),
    db.country.findMany(ordered),
    db.confederation.findMany(ordered),
    db.competitionScopeCountry.findMany({
      orderBy: [{ competitionId: 'asc' }, { countryId: 'asc' }]
    }),
    db.competitionScopeConfederation.findMany({
      orderBy: [{ competitionId: 'asc' }, { confederationId: 'asc' }]
    }),
    db.honorRule.findMany(ordered),
    db.honorRuleCoefficient.findMany(ordered),
    db.playerTeamHonor.findMany(ordered),
    db.playerCareer.findMany(ordered),
    db.clubSeasonLink.findMany(ordered),
    db.clubHonor.findMany(ordered),
    db.awardRecipient.findMany(ordered)
  ]);
  return digest(rows);
}

async function verify(db: Prisma.TransactionClient) {
  const plan = await preflight(db);
  assert.equal(plan.newClubs, 0);
  assert.equal(plan.newHonors, 0);
  assert.equal(plan.drum.uid, '552241');
  const targetClubs = await db.club.findMany({
    where: { uid: { in: clubSeeds.map((club) => club.uid) } }
  });
  for (const seed of clubSeeds) {
    const club = targetClubs.find((row) => row.uid === seed.uid)!;
    assert.equal(club.name, seed.name);
    assert.equal(club.alias, seed.alias ?? null);
    assert.equal(club.shortName, seed.shortName ?? null);
    assert.equal(club.englishName, seed.englishName);
    assert.equal(club.exists, seed.exists ?? true);
    assert.equal(club.externalUrl, seed.externalUrl);
    assert.equal(club.countryId, plan.country.id);
    assert.equal(club.federationId, plan.federation.id);
  }
  for (const batch of batches) {
    const competition = plan.competitions.find((row) => row.code === batch.code)!;
    assert.equal(
      competition.editions.flatMap((edition) => edition.standings).length,
      batch.standings
    );
    assert.equal(competition.dataRemark, batch.metadata.notes!.join(' '));
    for (const source of batch.patches) {
      const edition = competition.editions.find((row) => row.name === source.name)!;
      assert.deepEqual(
        edition.standings.map((row) => [row.placement, row.club?.name, row.remark]).sort(),
        source.standings.map((row) => [row.placement, row.clubName, row.remark ?? null]).sort()
      );
      assert.equal(edition.remark, source.remark ?? null);
      assert.equal(edition.externalUrl, source.externalUrl ?? null);
    }
  }
  const catalog = new CatalogStatsService(db as PrismaService);
  const service = new ClubsService(db as PrismaService, catalog);
  const report = [];
  for (const club of targetClubs) {
    const detail = await service.findOne(club.id);
    const actual = detail.honorGroups
      .flatMap((group) =>
        Object.entries(group.placements).flatMap(([placement, editions]) =>
          editions.map((edition) => `${group.competition.code}:${edition.label}:${placement}`)
        )
      )
      .sort();
    const expected = batches
      .flatMap((batch) =>
        batch.patches.flatMap((edition) =>
          edition.standings
            .filter((row) => row.clubName === club.name)
            .map((row) => `${batch.code}:${edition.season}:${row.placement}`)
        )
      )
      .sort();
    assert.deepEqual(actual, expected, `${club.name}详情荣誉年份或名次不符`);
    assert.equal(club.baseHonorScore, detail.baseHonorScore);
    assert.equal(club.honorScore, detail.honorScore);
    assert.equal(club.trophyCount, detail.trophyCount);
    assert.equal(club.championCount, detail.championCount);
    report.push({
      name: club.name,
      uid: club.uid,
      honors: actual.length,
      score: detail.honorScore
    });
  }
  assert.equal(
    report.reduce((sum, club) => sum + club.honors, 0),
    targetHonorCount
  );
  console.log(JSON.stringify(report, null, 2));
  return report;
}

void runSeed(prisma, async () => {
  if (process.argv.includes('--verify-only')) {
    await verify(prisma);
    return;
  }
  const plan = await preflight(prisma);
  console.log(
    JSON.stringify({
      newClubs: plan.newClubs,
      newHonors: plan.newHonors,
      drumcondra: `${plan.drum.uid} -> 552241`,
      existingCompetitions: 9
    })
  );
  if (!process.argv.includes('--apply')) return;
  const snapshot = `/private/tmp/turkish-club-batch-before-${Date.now()}.json`;
  await writeFile(snapshot, JSON.stringify(plan, null, 2), { mode: 0o600 });
  await prisma.$transaction(
    async (tx) => {
      const live = await preflight(tx);
      assert.equal(digest(live), digest(plan), '预检后目标数据变化，停止本次写入');
      const protectedBefore = await protectedData(tx, live.drum.id);
      const catalog = new CatalogStatsService(tx as PrismaService);
      const service = new ClubsService(tx as PrismaService, catalog);
      const priorIds = [
        ...new Set(
          live.competitions.flatMap((competition) =>
            competition.editions.flatMap((edition) =>
              edition.standings.flatMap((row) =>
                !names.has(row.club?.name ?? '') && row.clubId ? [row.clubId] : []
              )
            )
          )
        )
      ];
      const beforeScores = await service['getClubHonorSummaryStats'](priorIds);
      for (const seed of clubSeeds) {
        const existing = live.existingTargets.find((row) => row.uid === seed.uid);
        if (existing) {
          if (
            seed.uid === '450295' &&
            existing.externalUrl === 'https://en.wikipedia.org/wiki/Fenerspor'
          ) {
            await tx.club.update({
              where: { id: existing.id },
              data: { exists: seed.exists ?? true, externalUrl: seed.externalUrl }
            });
          }
          continue;
        }
        await tx.club.create({
          data: {
            importKey: `manual-club:${seed.uid}`,
            uid: seed.uid,
            name: seed.name,
            englishName: seed.englishName,
            alias: seed.alias ?? null,
            shortName: seed.shortName ?? null,
            remark: seed.remark ?? null,
            externalUrl: seed.externalUrl,
            exists: seed.exists ?? true,
            visibleInCatalog: false,
            countryId: live.country.id,
            countryUid: live.country.uid,
            country: live.country.name,
            federationId: live.federation.id,
            federation: live.federation.name
          }
        });
      }
      if (live.drum.uid !== '552241')
        await tx.club.update({ where: { id: live.drum.id }, data: { uid: '552241' } });
      await tx.player.updateMany({
        where: { clubId: live.drum.id, NOT: { clubUid: '552241' } },
        data: { clubUid: '552241' }
      });
      for (const batch of live.newHonors ? batches : []) {
        await runCompetitionPatchSeed({
          prisma: tx as PrismaClient,
          patches: batch.patches,
          expected: { editions: batch.editions, standings: batch.standings },
          completedMessage: ''
        });
        await tx.competition.update({
          where: { code: batch.code },
          data: {
            dataRemark: batch.metadata.notes!.join(' '),
            dataUpdatedAt: new Date(`${batch.metadata.lastVerifiedAt}T00:00:00.000Z`),
            ...(completeCodes.includes(batch.code) ? { dataComplete: true } : {})
          }
        });
      }
      const targets = await tx.club.findMany({ where: { name: { in: [...names] } } });
      const targetIds = targets.map((club) => club.id);
      const summaries = await service['getClubHonorSummaryStats'](targetIds);
      const counts = await catalog.getClubStandingStats(targetIds);
      for (const club of targets) {
        const score = summaries.get(club.id)!;
        const count = counts.get(club.id)!;
        await tx.club.update({
          where: { id: club.id },
          data: {
            baseHonorScore: score.baseHonorScore,
            honorScore: score.honorScore,
            trophyCount: count.trophyCount,
            championCount: count.championCount
          }
        });
      }
      const afterScores = await service['getClubHonorSummaryStats'](priorIds);
      for (const id of priorIds) {
        assert.equal(
          round(beforeScores.get(id)!.honorScore),
          round(afterScores.get(id)!.honorScore),
          '既有俱乐部总分改变'
        );
      }
      assert.equal(await protectedData(tx, live.drum.id), protectedBefore, '范围外数据改变，回滚');
      await verify(tx);
      console.log(`边界核验通过；快照：${snapshot}`);
    },
    { timeout: 120000, isolationLevel: 'RepeatableRead' }
  );
  const report = await verify(prisma);
  await writeFile('/private/tmp/turkish-club-batch-result.json', JSON.stringify(report, null, 2));
});
