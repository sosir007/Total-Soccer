import 'reflect-metadata';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { PrismaClient, type Prisma } from '@prisma/client';
import type { PrismaService } from '../database/prisma.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import { ClubsService } from '../clubs/clubs.service.js';
import { GREEK_ADDITIONAL_CLUB_SEEDS as clubSeeds } from './data/greek-club-seeds.js';
import * as league from './data/competition-results/club/domestic/greece-super-league.js';
import * as cup from './data/competition-results/club/domestic/greece-cup.js';
import * as superCup from './data/competition-results/club/domestic/greece-super-cup.js';
import * as balkans from './data/competition-results/club/confederation/balkans-cup.js';
import {
  runCompetitionPatchSeed,
  runSeed,
  type SeedCompetitionPatch
} from './helpers/competition-seed.js';

const prisma = new PrismaClient();
const batches = [
  {
    code: league.GREECE_SUPER_LEAGUE_CODE,
    metadata: league.GREECE_SUPER_LEAGUE_METADATA,
    patches: league.GREECE_SUPER_LEAGUE_PATCHES,
    expected: league.GREECE_SUPER_LEAGUE_EXPECTED,
    counts: league.GREECE_SUPER_LEAGUE_EXPECTED_COUNTS,
    score: 591
  },
  {
    code: cup.GREECE_CUP_CODE,
    metadata: cup.GREECE_CUP_METADATA,
    patches: cup.GREECE_CUP_PATCHES,
    expected: cup.GREECE_CUP_EXPECTED,
    counts: cup.GREECE_CUP_EXPECTED_COUNTS,
    score: 186
  },
  {
    code: superCup.GREECE_SUPER_CUP_CODE,
    metadata: superCup.GREECE_SUPER_CUP_METADATA,
    patches: superCup.GREECE_SUPER_CUP_PATCHES,
    expected: superCup.GREECE_SUPER_CUP_EXPECTED,
    counts: superCup.GREECE_SUPER_CUP_EXPECTED_COUNTS,
    score: 8.25
  },
  {
    code: balkans.BALKANS_CUP_CODE,
    metadata: balkans.BALKANS_CUP_METADATA,
    patches: balkans.BALKANS_CUP_PATCHES,
    expected: balkans.BALKANS_CUP_EXPECTED,
    counts: balkans.BALKANS_CUP_EXPECTED_COUNTS,
    score: 19
  }
];
const codes = batches.map((batch) => batch.code);
const names = clubSeeds.map((club) => club.name);
const expectedTargets: Record<
  string,
  { medals: number; champions: number; runners: number; thirds: number; score: number }
> = {
  雅典AEK: { medals: 88, champions: 32, runners: 36, thirds: 20, score: 142.75 },
  塞萨洛尼基: { medals: 51, champions: 12, runners: 27, thirds: 12, score: 69.6 }
};
const ordered = { orderBy: { id: 'asc' as const } };
const round = (n: number) => Math.round(n * 100) / 100;
const digest = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const omit = (row: object, fields: string[]) =>
  Object.fromEntries(Object.entries(row).filter(([key]) => !fields.includes(key)));

async function preflight(db: Prisma.TransactionClient) {
  const country = await db.country.findFirstOrThrow({ where: { uid: '772', name: '希腊' } });
  const federation = await db.confederation.findFirstOrThrow({ where: { code: 'UEFA' } });
  assert.equal(country.federationId, federation.id);
  const existingClubs = [];
  for (const seed of clubSeeds) {
    const matches = await db.club.findMany({
      where: {
        OR: [
          { uid: seed.uid },
          { name: seed.name },
          { englishName: seed.englishName },
          { externalUrl: seed.externalUrl },
          ...(seed.uid === '982' ? [{ name: { in: ['塞萨洛尼基PAOK', '帕奥克'] } }] : [])
        ]
      }
    });
    assert.ok(matches.length <= 1, `${seed.name}存在重复或UID冲突`);
    if (matches[0]) {
      assert.equal(matches[0].uid, seed.uid);
      assert.equal(matches[0].name, seed.name);
      assert.equal(matches[0].countryId, country.id);
      existingClubs.push(matches[0]);
    } else {
      assert.equal(await db.club.count({ where: { importKey: `manual-club:${seed.uid}` } }), 0);
    }
  }
  const competitions = await db.competition.findMany({
    where: { code: { in: codes } },
    include: { editions: { include: { standings: { include: { club: true } } } } }
  });
  assert.equal(competitions.length, batches.length, '只补库内已有赛事');
  let newHonors = 0;
  for (const batch of batches) {
    const competition = competitions.find((row) => row.code === batch.code)!;
    assert.equal(competition.targetType, 'CLUB');
    assert.equal(competition.includeInStats, true);
    assert.equal(competition.editions.length, batch.expected.editions);
    assert.equal(batch.patches.flatMap((e) => e.standings).length, batch.expected.standings);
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
          `${batch.code} ${source.name}既有名次冲突`
        );
      }
      for (const row of source.standings) {
        if (
          !edition.standings.some(
            (s) => s.placement === row.placement && s.club?.name === row.clubName
          )
        ) {
          assert.ok(names.includes(row.clubName!), `不应新增其他球队荣誉：${row.clubName}`);
          newHonors++;
        }
      }
    }
  }
  const targetRows = batches.flatMap((b) =>
    b.patches.flatMap((e) => e.standings.filter((s) => names.includes(s.clubName!)))
  );
  assert.equal(targetRows.length, 139);
  return {
    country,
    federation,
    existingClubs,
    competitions,
    newClubs: clubSeeds.length - existingClubs.length,
    newHonors
  };
}

// Existing IDs, non-target standings, club profiles and player associations must survive the backfill.
async function protectedData(db: Prisma.TransactionClient) {
  const [clubs, competitions, editions, standings, ...rest] = await Promise.all([
    db.club.findMany({ ...ordered, where: { NOT: { uid: { in: clubSeeds.map((c) => c.uid) } } } }),
    db.competition.findMany(ordered),
    db.competitionEdition.findMany({
      ...ordered,
      include: { competition: { select: { code: true } } }
    }),
    db.competitionStanding.findMany({
      ...ordered,
      where: { NOT: { club: { uid: { in: clubSeeds.map((c) => c.uid) } } } }
    }),
    db.country.findMany(ordered),
    db.confederation.findMany(ordered),
    db.countrySuccessor.findMany({
      orderBy: [{ historicalCountryId: 'asc' }, { successorCountryId: 'asc' }]
    }),
    db.player.findMany(ordered),
    db.playerCareer.findMany(ordered),
    db.playerTeamHonor.findMany(ordered),
    db.playerHonor.findMany(ordered),
    db.clubSeasonLink.findMany(ordered),
    db.clubHonor.findMany(ordered),
    db.honorRule.findMany({ ...ordered, include: { coefficients: ordered } }),
    db.awardRecipient.findMany(ordered)
  ]);
  return digest([
    clubs,
    competitions.map((row) =>
      codes.includes(row.code) ? omit(row, ['dataRemark', 'dataUpdatedAt', 'updatedAt']) : row
    ),
    editions.map((row) =>
      codes.includes(row.competition.code) ? omit(row, ['remark', 'updatedAt']) : row
    ),
    standings,
    ...rest
  ]);
}

async function verify(db: Prisma.TransactionClient) {
  const plan = await preflight(db);
  assert.equal(plan.newClubs, 0);
  assert.equal(plan.newHonors, 0);
  const catalog = new CatalogStatsService(db as PrismaService);
  const service = new ClubsService(db as PrismaService, catalog);
  for (const batch of batches) {
    const competition = plan.competitions.find((row) => row.code === batch.code)!;
    assert.equal(competition.editions.flatMap((e) => e.standings).length, batch.expected.standings);
    assert.equal(competition.dataRemark, batch.metadata.notes!.join(' '));
    for (const source of batch.patches) {
      const edition = competition.editions.find((row) => row.name === source.name)!;
      assert.equal(edition.remark, source.remark);
      assert.deepEqual(
        edition.standings.map((s) => [s.placement, s.club?.name, s.remark]).sort(),
        source.standings.map((s) => [s.placement, s.clubName, s.remark ?? null]).sort()
      );
    }
    const summary = await service.findHonorSummary({
      competitionId: competition.id,
      pageSize: '100'
    });
    assert.equal(round(summary.items.reduce((sum, r) => sum + r.honorScore, 0)), batch.score);
    for (const row of summary.items) {
      const expected = batch.counts[row.name];
      assert.ok(expected, `非计划球队${row.name}`);
      assert.deepEqual(
        [
          row.championCount,
          row.runnerUpCount,
          ...(expected.length === 3 ? [row.thirdPlaceCount] : [])
        ],
        expected
      );
    }
  }
  const report = [];
  for (const seed of clubSeeds) {
    const club = plan.existingClubs.find((c) => c.uid === seed.uid)!;
    for (const field of [
      'name',
      'englishName',
      'externalUrl',
      'exists',
      'visibleInCatalog'
    ] as const)
      assert.equal(club[field], seed[field]);
    assert.equal(club.alias, seed.alias ?? null);
    assert.equal(club.federationId, plan.federation.id);
    const detail = await service.findOne(club.id);
    const expected = expectedTargets[club.name];
    // Later batches may add honors in other competitions, such as the second division.
    const batchGroups = detail.honorGroups.filter((group) =>
      codes.includes(group.competition.code)
    );
    const actual = batchGroups
      .flatMap((group) =>
        Object.entries(group.placements).flatMap(([p, rows]) =>
          rows.map((e) => `${group.competition.code}:${e.label}:${p}`)
        )
      )
      .sort();
    const wanted = batches
      .flatMap((b) =>
        b.patches.flatMap((e) =>
          e.standings
            .filter((s) => s.clubName === club.name)
            .map((s) => `${b.code}:${e.name}:${s.placement}`)
        )
      )
      .sort();
    assert.deepEqual(actual, wanted, `${club.name}荣誉逐季比对`);
    assert.equal(actual.length, expected.medals);
    assert.equal(actual.filter((key) => key.endsWith(':CHAMPION')).length, expected.champions);
    assert.equal(actual.filter((key) => key.endsWith(':RUNNER_UP')).length, expected.runners);
    assert.equal(actual.filter((key) => key.endsWith(':THIRD_PLACE')).length, expected.thirds);
    const scopedSummaries = await Promise.all(
      plan.competitions.map((competition) =>
        service.findHonorSummary({
          clubId: club.id,
          competitionId: competition.id,
          pageSize: '100'
        })
      )
    );
    const scopedScore = round(
      scopedSummaries.reduce(
        (sum, summary) =>
          sum + summary.items.reduce((subtotal, row) => subtotal + row.honorScore, 0),
        0
      )
    );
    assert.equal(scopedScore, expected.score);
    for (const key of ['trophyCount', 'championCount', 'baseHonorScore', 'honorScore'] as const)
      assert.equal(club[key], detail[key], `${club.name}缓存${key}`);
    assert.equal(batchGroups.length, club.name === '雅典AEK' ? 4 : 2);
    report.push({
      name: club.name,
      uid: club.uid,
      honors: actual.length,
      championCount: expected.champions,
      score: scopedScore
    });
  }
  console.log(JSON.stringify(report, null, 2));
  console.log('回读通过：两队139条荣誉、212.35分，四项库内赛事名次及两队详情缓存一致。');
}

void runSeed(prisma, async () => {
  if (process.argv.includes('--verify-only')) return verify(prisma);
  const plan = await preflight(prisma);
  console.log(
    JSON.stringify({
      newClubs: plan.newClubs,
      newHonors: plan.newHonors,
      existingCompetitions: codes
    })
  );
  if (!process.argv.includes('--apply')) return;
  const snapshot = `/private/tmp/greek-club-batch-before-${Date.now()}.json`;
  await writeFile(snapshot, JSON.stringify(plan, null, 2), { mode: 0o600 });
  await prisma.$transaction(
    async (tx) => {
      const live = await preflight(tx);
      assert.equal(digest(live), digest(plan), '预检后目标数据已变化');
      const protectedBefore = await protectedData(tx);
      for (const seed of clubSeeds) {
        if (live.existingClubs.some((c) => c.uid === seed.uid)) continue;
        await tx.club.create({
          data: {
            importKey: `manual-club:${seed.uid}`,
            uid: seed.uid,
            name: seed.name,
            englishName: seed.englishName,
            alias: seed.alias ?? null,
            externalUrl: seed.externalUrl,
            exists: true,
            visibleInCatalog: false,
            countryId: live.country.id,
            countryUid: live.country.uid,
            country: live.country.name,
            federationId: live.federation.id,
            federation: live.federation.name
          }
        });
      }
      for (const batch of batches) {
        await runCompetitionPatchSeed({
          prisma: tx as PrismaClient,
          patches: batch.patches.map((edition) => ({
            ...edition,
            standings: edition.standings.filter((row) => names.includes(row.clubName!))
          })) as SeedCompetitionPatch[],
          expected: {
            editions: batch.expected.editions,
            standings: batch.patches.reduce(
              (sum, edition) =>
                sum + edition.standings.filter((row) => names.includes(row.clubName!)).length,
              0
            )
          },
          validateOnly: false,
          completedMessage: ''
        });
        await tx.competition.update({
          where: { code: batch.code },
          data: {
            dataRemark: batch.metadata.notes!.join(' '),
            dataUpdatedAt: new Date(`${batch.metadata.lastVerifiedAt}T00:00:00.000Z`)
          }
        });
      }
      const targets = await tx.club.findMany({
        where: { uid: { in: clubSeeds.map((c) => c.uid) } }
      });
      const catalog = new CatalogStatsService(tx as PrismaService);
      const service = new ClubsService(tx as PrismaService, catalog);
      const ids = targets.map((c) => c.id);
      const [summaries, counts] = await Promise.all([
        service['getClubHonorSummaryStats'](ids),
        catalog.getClubStandingStats(ids)
      ]);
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
      assert.equal(await protectedData(tx), protectedBefore, '范围外数据改变，回滚');
      const oldIds = live.competitions.flatMap((c) =>
        c.editions.flatMap((e) => e.standings.map((s) => s.id))
      );
      assert.equal(
        await tx.competitionStanding.count({ where: { id: { in: oldIds } } }),
        oldIds.length
      );
      await verify(tx);
      console.log(`边界核验通过：仅新增两队及对应荣誉，既有荣誉ID与球员关联保留；快照${snapshot}`);
    },
    { timeout: 120000, isolationLevel: 'RepeatableRead' }
  );
  await verify(prisma);
});
