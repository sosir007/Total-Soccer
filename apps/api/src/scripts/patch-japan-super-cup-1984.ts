import 'reflect-metadata';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { PrismaClient, type Prisma } from '@prisma/client';
import { ClubsService } from '../clubs/clubs.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import type { PrismaService } from '../database/prisma.service.js';
import { runCompetitionPatchSeed } from './helpers/competition-seed.js';
import {
  JAPAN_SUPER_CUP_CODE as code,
  JAPAN_SUPER_CUP_CLUBS as clubs,
  JAPAN_SUPER_CUP_DESCRIPTION as description,
  JAPAN_SUPER_CUP_EARLY_EDITIONS as early,
  JAPAN_SUPER_CUP_PATCHES as patches,
  JAPAN_SUPER_CUP_EXPECTED as expected,
  JAPAN_SUPER_CUP_EXPECTED_COUNTS as counts,
  JAPAN_SUPER_CUP_METADATA as metadata
} from './data/competition-results/club/domestic/japan-super-cup.js';

const prisma = new PrismaClient();
const ordered = { orderBy: { id: 'asc' as const } };
const include = {
  editions: {
    ...ordered,
    include: {
      standings: { ...ordered, include: { club: true } }
    }
  }
};
const earlyNames = early.map((row) => row.name!);
const points = (placement: string) => (placement === 'CHAMPION' ? 0.5 : 0.25);
const round = (value: number) => Math.round(value * 100) / 100;
const digest = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const profile = {
  description,
  dataComplete: false,
  dataUpdatedAt: new Date(`${metadata.lastVerifiedAt}T00:00:00Z`),
  dataRemark: metadata.notes!.join(' ')
};

function services(db: Prisma.TransactionClient) {
  const catalog = new CatalogStatsService(db as PrismaService);
  return { catalog, service: new ClubsService(db as PrismaService, catalog) };
}

async function preflight(db: Prisma.TransactionClient) {
  assert.equal(early.length, 1);
  assert.equal(early.flatMap((row) => row.standings).length, 2);
  assert.equal(patches.length, expected.editions);
  assert.equal(patches.flatMap((row) => row.standings).length, expected.standings);
  const competition = await db.competition.findUniqueOrThrow({ where: { code }, include });
  const countries = await db.country.findMany({ where: { uid: '116' } });
  assert.equal(countries.length, 1, '日本国家UID须唯一');
  const country = countries[0];
  assert.equal(country.name, '日本');
  assert.equal(competition.countryId, country.id);
  assert.deepEqual(
    [
      competition.targetType,
      competition.scopeType,
      competition.category,
      competition.level,
      competition.format,
      competition.includeInStats,
      competition.enabled
    ],
    ['CLUB', 'COUNTRY', '国内', '三级', '杯赛', true, true]
  );
  const mapped = [];
  for (const source of clubs) {
    const matches = await db.club.findMany({
      where: { OR: [{ uid: source.uid }, { name: source.name }] }
    });
    assert.equal(matches.length, 1, `${source.name}UID或名称冲突`);
    const club = matches[0];
    assert.equal(club.uid, source.uid);
    assert.equal(club.name, source.name);
    assert.equal(club.countryId, country.id);
    mapped.push(club);
  }
  const rule = await db.honorRule.findUniqueOrThrow({
    where: { code: 'CLUB_DOMESTIC_LEVEL_3_CUP' },
    include: { coefficients: true }
  });
  assert.deepEqual(
    [
      rule.targetType,
      rule.category,
      rule.level,
      rule.format,
      rule.scopeType,
      rule.placementScope,
      rule.conversionType,
      rule.enabled,
      rule.isSystem,
      rule.championScore,
      rule.runnerUpScore,
      rule.coefficient
    ],
    ['CLUB', '国内', '三级', '杯赛', 'COUNTRY', 'TOP_TWO', 'NONE', true, true, 1, 0.5, 1]
  );
  const overrides = rule.coefficients.filter((row) => row.countryId === country.id);
  assert.ok(overrides.length <= 1);
  assert.equal(overrides[0]?.coefficient ?? rule.qualityCoefficient, 0.5);
  const modern = competition.editions.filter((row) => !earlyNames.includes(row.name));
  assert.equal(modern.length, 32, '须保留原现代32届');
  for (const edition of competition.editions) {
    const source = patches.find((row) => row.name === edition.name);
    assert.ok(source, `非计划届次${edition.name}`);
    assert.deepEqual(
      edition.standings.map((row) => [row.placement, row.club?.name, row.remark]).sort(),
      source.standings.map((row) => [row.placement, row.clubName, row.remark]).sort(),
      `${edition.name}已有名次冲突`
    );
  }
  return { competition, mapped };
}

async function protectedData(db: Prisma.TransactionClient, affectedIds: string[]) {
  const clubRows = (await db.club.findMany(ordered)).map((row) =>
    Object.fromEntries(
      Object.entries(row).filter(
        ([key]) =>
          !affectedIds.includes(row.id) ||
          !['baseHonorScore', 'honorScore', 'trophyCount', 'championCount', 'updatedAt'].includes(
            key
          )
      )
    )
  );
  const [competitions, editions, players, rules, countries] = await Promise.all([
    db.competition
      .findMany(ordered)
      .then((rows) =>
        rows.map((row) =>
          row.code === code
            ? Object.fromEntries(
                Object.entries(row).filter(
                  ([key]) =>
                    ![
                      'description',
                      'dataComplete',
                      'dataUpdatedAt',
                      'dataRemark',
                      'updatedAt'
                    ].includes(key)
                )
              )
            : row
        )
      ),
    db.competitionEdition.findMany({
      ...ordered,
      where: { NOT: { competition: { code }, name: { in: earlyNames } } },
      include: { standings: ordered }
    }),
    db.playerTeamHonor.findMany(ordered),
    db.honorRule.findMany({ ...ordered, include: { coefficients: ordered } }),
    db.country.findMany(ordered)
  ]);
  return digest({ clubRows, competitions, editions, players, rules, countries });
}

async function verify(db: Prisma.TransactionClient) {
  const { competition, mapped } = await preflight(db);
  assert.equal(competition.editions.length, 33);
  const rows = competition.editions.flatMap((row) => row.standings);
  assert.equal(rows.length, 66);
  assert.equal(rows.filter((row) => row.placement === 'CHAMPION').length, 33);
  assert.equal(rows.filter((row) => row.placement === 'RUNNER_UP').length, 33);
  for (const key of Object.keys(profile) as Array<keyof typeof profile>)
    assert.deepEqual(competition[key], profile[key]);
  for (const source of early) {
    const edition = competition.editions.find((row) => row.name === source.name)!;
    for (const key of [
      'year',
      'season',
      'quantity',
      'host',
      'remark',
      'externalUrl',
      'standingMode',
      'includeInStats',
      'championGroupKey',
      'championShare'
    ] as const)
      assert.equal(edition[key], source[key], `${source.name}:${key}`);
    assert.ok(edition.standings.every((row) => row.countryId === null && row.standingOrder === 0));
  }
  const { catalog, service } = services(db);
  const ids = mapped.map((row) => row.id);
  const scoreMap = await service['getClubHonorSummaryStats'](ids);
  const countMap = await catalog.getClubStandingStats(ids);
  const summary = await service.findHonorSummary({
    competitionId: competition.id,
    pageSize: '100'
  });
  assert.equal(summary.total, 18);
  assert.equal(round(summary.items.reduce((sum, row) => sum + row.honorScore, 0)), 24.75);
  for (const club of mapped) {
    const row = summary.items.find((item) => item.id === club.id)!;
    assert.deepEqual([row.championCount, row.runnerUpCount], counts[club.name], club.name);
    assert.equal(row.honorScore, round(counts[club.name][0] * 0.5 + counts[club.name][1] * 0.25));
    const affected = early.some((edition) =>
      edition.standings.some((s) => s.clubName === club.name)
    );
    if (affected) {
      assert.equal(club.baseHonorScore, scoreMap.get(club.id)!.baseHonorScore);
      assert.equal(club.honorScore, scoreMap.get(club.id)!.honorScore);
      assert.equal(club.trophyCount, countMap.get(club.id)!.trophyCount);
      assert.equal(club.championCount, countMap.get(club.id)!.championCount);
    }
    const group = (await service['getClubHonorGroups'](club.id)).find(
      (g) => g.competition.code === code
    )!;
    assert.deepEqual(
      [group.placements.CHAMPION.length, group.placements.RUNNER_UP.length],
      counts[club.name]
    );
  }
  assert.equal(
    await db.playerTeamHonor.count({
      where: {
        standing: {
          edition: {
            competitionId: competition.id,
            name: { in: earlyNames }
          }
        }
      }
    }),
    0
  );
}

async function main() {
  const args = process.argv.slice(2);
  assert.ok(
    args.length <= 1 &&
      args.every((arg) => ['--apply', '--verify-only', '--validate-only'].includes(arg))
  );
  const before = await preflight(prisma);
  const existingEarly = before.competition.editions.filter((row) => earlyNames.includes(row.name));
  if (existingEarly.length) {
    assert.equal(existingEarly.length, 1);
    await verify(prisma);
    console.log('回读通过：33届18队33冠33亚66条24.75分，1984旧超级杯已存在，无重复写入。');
    return;
  }
  assert.ok(!args.includes('--verify-only'), '1984旧超级杯尚未录入');
  const affected = before.mapped.filter((club) =>
    early.some((row) => row.standings.some((s) => s.clubName === club.name))
  );
  const ids = affected.map((row) => row.id);
  const deltas = affected.map((club) => {
    const rows = early.flatMap((row) => row.standings).filter((row) => row.clubName === club.name);
    return {
      name: club.name,
      score: round(rows.reduce((sum, row) => sum + points(row.placement), 0)),
      champions: rows.filter((row) => row.placement === 'CHAMPION').length,
      medals: rows.length
    };
  });
  assert.equal(affected.length, 2);
  assert.equal(round(deltas.reduce((sum, row) => sum + row.score, 0)), 0.75);
  console.log(
    JSON.stringify({
      mode: args.includes('--apply') ? 'apply' : 'validate-only',
      editions: 1,
      standings: 2,
      affectedClubs: 2,
      score: 0.75,
      deltas
    })
  );
  if (!args.includes('--apply')) return;
  const protectedBefore = await protectedData(prisma, ids);
  const snapshot = `/private/tmp/japan-super-cup-1984-before-${Date.now()}.json`;
  await writeFile(snapshot, JSON.stringify({ before, protectedBefore }, null, 2), { mode: 0o600 });
  await prisma.$transaction(
    async (tx) => {
      assert.equal(digest(await preflight(tx)), digest(before), '数据库已变化，停止覆盖');
      assert.equal(await protectedData(tx, ids), protectedBefore);
      const { catalog, service } = services(tx);
      const beforeScores = await service['getClubHonorSummaryStats'](ids);
      const beforeCounts = await catalog.getClubStandingStats(ids);
      await runCompetitionPatchSeed({
        prisma: tx as PrismaClient,
        patches: early,
        expected: { editions: 1, standings: 2 },
        validateOnly: false,
        completedMessage: '1984旧超级杯2条写入完成。'
      });
      await tx.competition.update({ where: { id: before.competition.id }, data: profile });
      const afterScores = await service['getClubHonorSummaryStats'](ids);
      const afterCounts = await catalog.getClubStandingStats(ids);
      for (const club of affected) {
        const delta = deltas.find((row) => row.name === club.name)!;
        const old = beforeScores.get(club.id) ?? {
          baseHonorScore: 0,
          honorScore: 0,
          bonusHonorScore: 0
        };
        const previous = beforeCounts.get(club.id) ?? catalog.getEmptyStandingStats();
        const score = afterScores.get(club.id)!;
        const count = afterCounts.get(club.id)!;
        assert.equal(
          score.baseHonorScore,
          round(old.baseHonorScore + delta.score),
          `${club.name}基础分增量`
        );
        assert.equal(score.honorScore, round(old.honorScore + delta.score), `${club.name}总分增量`);
        assert.equal(score.bonusHonorScore, old.bonusHonorScore);
        assert.equal(count.championCount, previous.championCount + delta.champions);
        assert.equal(count.trophyCount, previous.trophyCount + delta.medals);
        await tx.club.update({
          where: { id: club.id },
          data: {
            baseHonorScore: score.baseHonorScore,
            honorScore: score.honorScore,
            championCount: count.championCount,
            trophyCount: count.trophyCount
          }
        });
      }
      await verify(tx);
      assert.equal(await protectedData(tx, ids), protectedBefore, '原有名次或范围外数据变化，回滚');
    },
    { isolationLevel: 'Serializable', timeout: 120000 }
  );
  await verify(prisma);
  assert.equal(await protectedData(prisma, ids), protectedBefore);
  console.log(
    JSON.stringify({
      snapshot,
      newEditions: 1,
      newStandings: 2,
      scoreDelta: 0.75,
      original32EditionsUnchanged: true,
      deltas
    })
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
