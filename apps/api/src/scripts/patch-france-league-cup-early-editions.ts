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
  FRANCE_LEAGUE_CUP_CODE as code,
  FRANCE_LEAGUE_CUP_CLUBS as clubs,
  FRANCE_LEAGUE_CUP_EARLY_EDITIONS as early,
  FRANCE_LEAGUE_CUP_PATCHES as patches,
  FRANCE_LEAGUE_CUP_EXPECTED as expected,
  FRANCE_LEAGUE_CUP_EXPECTED_COUNTS as counts,
  FRANCE_LEAGUE_CUP_METADATA as metadata
} from './data/competition-results/club/domestic/france-league-cup.js';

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
const points = (placement: string) => (placement === 'CHAMPION' ? 1.7 : 0.85);
const round = (value: number) => Math.round(value * 100) / 100;
const digest = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const profile = {
  description:
    '法国联赛杯历史荣誉统一统计：1963-65早期联赛杯两届、1982-1994夏季杯/旧联赛杯六届与LFP主办1994-95至2019-20现代26届，共34届。阶段性质逐届注明，不表示组织制度连续。2020末届后停办，与法国杯、法国超级杯及德拉戈杯独立。',
  dataComplete: false,
  dataUpdatedAt: new Date(`${metadata.lastVerifiedAt}T00:00:00Z`),
  dataRemark: metadata.notes!.join(' ')
};

function services(db: Prisma.TransactionClient) {
  const catalog = new CatalogStatsService(db as PrismaService);
  return { catalog, service: new ClubsService(db as PrismaService, catalog) };
}

async function preflight(db: Prisma.TransactionClient) {
  assert.equal(early.length, 8);
  assert.equal(early.flatMap((row) => row.standings).length, 10);
  assert.equal(patches.length, expected.editions);
  assert.equal(patches.flatMap((row) => row.standings).length, expected.standings);
  const competition = await db.competition.findUniqueOrThrow({ where: { code }, include });
  const countries = await db.country.findMany({ where: { uid: '769' } });
  assert.equal(countries.length, 1, '法国国家UID须唯一');
  const country = countries[0];
  assert.equal(country.name, '法国');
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
    ['CLUB', 'COUNTRY', '国内', '二级', '杯赛', true, true]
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
    where: { code: 'CLUB_DOMESTIC_LEVEL_2_CUP' },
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
    ['CLUB', '国内', '二级', '杯赛', 'COUNTRY', 'TOP_TWO', 'NONE', true, true, 2, 1, 1]
  );
  assert.deepEqual(
    rule.coefficients.filter((row) => row.countryId === country.id).map((row) => row.coefficient),
    [0.85]
  );
  const modern = competition.editions.filter((row) => !earlyNames.includes(row.name));
  assert.equal(modern.length, 26, '须保留原现代26届');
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
  assert.equal(competition.editions.length, 34);
  const rows = competition.editions.flatMap((row) => row.standings);
  assert.equal(rows.length, 57);
  assert.equal(rows.filter((row) => row.placement === 'CHAMPION').length, 30);
  assert.equal(rows.filter((row) => row.placement === 'RUNNER_UP').length, 27);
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
  assert.equal(summary.total, 20);
  assert.equal(round(summary.items.reduce((sum, row) => sum + row.honorScore, 0)), 73.95);
  for (const club of mapped) {
    const row = summary.items.find((item) => item.id === club.id)!;
    assert.deepEqual([row.championCount, row.runnerUpCount], counts[club.name], club.name);
    assert.equal(row.honorScore, round(counts[club.name][0] * 1.7 + counts[club.name][1] * 0.85));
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
    assert.equal(existingEarly.length, 8, '存在部分早期届次，须先核对');
    await verify(prisma);
    console.log('回读通过：34届20队30冠27亚57条73.95分，早期8届10条已存在，无重复写入。');
    return;
  }
  assert.ok(!args.includes('--verify-only'), '早期8届尚未录入');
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
  assert.equal(affected.length, 9);
  assert.equal(round(deltas.reduce((sum, row) => sum + row.score, 0)), 13.6);
  console.log(
    JSON.stringify({
      mode: args.includes('--apply') ? 'apply' : 'validate-only',
      editions: 8,
      standings: 10,
      affectedClubs: 9,
      score: 13.6,
      missingPlacements: 6,
      deltas
    })
  );
  if (!args.includes('--apply')) return;
  const protectedBefore = await protectedData(prisma, ids);
  const snapshot = `/private/tmp/france-league-cup-early-before-${Date.now()}.json`;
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
        expected: { editions: 8, standings: 10 },
        validateOnly: false,
        completedMessage: '早期8届10条写入完成。'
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
      newEditions: 8,
      newStandings: 10,
      scoreDelta: 13.6,
      original26EditionsUnchanged: true,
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
