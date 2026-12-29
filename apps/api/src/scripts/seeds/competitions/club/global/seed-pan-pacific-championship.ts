import 'reflect-metadata';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import {
  CompetitionScopeType,
  CompetitionTargetType,
  LifecycleStatus,
  PrismaClient,
  type Prisma
} from '@prisma/client';
import { ClubsService } from '../../../../../clubs/clubs.service.js';
import { CatalogStatsService } from '../../../../../common/catalog-stats.service.js';
import type { PrismaService } from '../../../../../database/prisma.service.js';
import { runCompetitionPatchSeed } from '../../../../helpers/competition-seed.js';
import {
  PAN_PACIFIC_CHAMPIONSHIP_CODE as code,
  PAN_PACIFIC_CHAMPIONSHIP_URL as url,
  PAN_PACIFIC_CHAMPIONSHIP_METADATA as metadata,
  PAN_PACIFIC_CHAMPIONSHIP_CLUBS as clubs,
  PAN_PACIFIC_CHAMPIONSHIP_EXPECTED as expected,
  PAN_PACIFIC_CHAMPIONSHIP_EXPECTED_COUNTS as counts,
  PAN_PACIFIC_CHAMPIONSHIP_PATCHES as patches
} from '../../../../data/competition-results/club/global/pan-pacific-championship.js';

const prisma = new PrismaClient();
const ordered = { orderBy: { id: 'asc' as const } };
const include = {
  scopeCountries: true,
  scopeConfederations: true,
  editions: { ...ordered, include: { standings: { ...ordered, include: { club: true } } } }
};
const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE', 'FOURTH_PLACE'] as const;
const digest = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const profile = {
  name: metadata.name,
  englishName: 'Pan-Pacific Championship',
  shortName: '泛太平洋锦标赛',
  alias: '泛太平洋足球锦标赛、パンパシフィックチャンピオンシップ',
  externalUrl: url,
  targetType: CompetitionTargetType.CLUB,
  scopeType: CompetitionScopeType.GLOBAL,
  category: '其他',
  level: null,
  format: '杯赛',
  description:
    '2008、2009年在美国举行的四队制跨国俱乐部友谊邀请赛，均设半决赛、季军赛和决赛。大阪钢巴与水原三星蓝翼各夺冠一次。作为历史荣誉仅展示，不计俱乐部冠军数、奖牌数和荣誉分。',
  confederationId: null,
  countryId: null,
  lifecycleStatus: LifecycleStatus.DISCONTINUED,
  dataComplete: true,
  dataUpdatedAt: new Date(`${metadata.lastVerifiedAt}T00:00:00Z`),
  dataRemark: metadata.notes!.join(' '),
  enabled: true,
  includeInStats: false,
  sortOrder: 90
};

function validateData() {
  assert.deepEqual(
    patches.map((row) => row.year),
    [2008, 2009]
  );
  assert.equal(patches.length, expected.editions);
  const rows = patches.flatMap((row) => row.standings);
  assert.equal(rows.length, expected.standings);
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [2, 2, 2, 2]
  );
  for (const club of clubs)
    assert.deepEqual(
      placements.map(
        (placement) =>
          rows.filter((row) => row.clubName === club.name && row.placement === placement).length
      ),
      counts[club.name],
      club.name
    );
  assert.ok(patches.every((row) => row.includeInStats === false));
}

async function preflight(db: Prisma.TransactionClient) {
  const mapped = [];
  for (const source of clubs) {
    const matches = await db.club.findMany({
      where: { OR: [{ uid: source.uid }, { name: source.name }] },
      include: { countryRef: true }
    });
    assert.equal(matches.length, 1, `${source.name}UID或名称冲突`);
    assert.equal(matches[0].uid, source.uid);
    assert.equal(matches[0].name, source.name);
    assert.equal(matches[0].countryRef?.name, source.countryName);
    mapped.push(matches[0]);
  }
  const competitions = await db.competition.findMany({
    where: {
      OR: [
        { code },
        { name: { contains: '泛太平洋' } },
        { englishName: { contains: 'Pan-Pacific', mode: 'insensitive' } },
        { externalUrl: url }
      ]
    },
    include
  });
  assert.ok(competitions.length <= 1, '存在同义赛事冲突');
  const existing = competitions[0] ?? null;
  if (existing) {
    assert.equal(existing.code, code);
    assert.equal(existing.targetType, 'CLUB');
    assert.equal(existing.includeInStats, false);
    assert.equal(existing.scopeCountries.length, 0);
    assert.equal(existing.scopeConfederations.length, 0);
  }
  return { mapped, existing };
}

function services(db: Prisma.TransactionClient) {
  const catalog = new CatalogStatsService(db as PrismaService);
  return { catalog, service: new ClubsService(db as PrismaService, catalog) };
}

async function verify(db: Prisma.TransactionClient) {
  const { mapped, existing } = await preflight(db);
  assert.ok(existing, '赛事尚未录入');
  for (const key of Object.keys(profile) as Array<keyof typeof profile>)
    assert.deepEqual(existing[key], profile[key], key);
  assert.equal(existing.editions.length, expected.editions);
  assert.equal(existing.editions.flatMap((row) => row.standings).length, expected.standings);
  for (const source of patches) {
    const edition = existing.editions.find((row) => row.name === source.name);
    assert.ok(edition, `${source.name}缺失`);
    for (const key of [
      'year',
      'season',
      'host',
      'quantity',
      'externalUrl',
      'includeInStats',
      'standingMode',
      'championGroupKey',
      'championShare',
      'remark'
    ] as const)
      assert.equal(edition[key], source[key], `${source.name}:${key}`);
    assert.deepEqual(
      edition.standings.map((row) => [row.placement, row.club?.name, row.remark]).sort(),
      source.standings.map((row) => [row.placement, row.clubName, row.remark]).sort()
    );
    assert.ok(edition.standings.every((row) => row.countryId === null && row.standingOrder === 0));
  }
  const { catalog, service } = services(db);
  assert.equal((await service.findHonorSummary({ competitionId: existing.id })).total, 0);
  const countedRows = await catalog.getClubStandingStats(mapped.map((club) => club.id));
  for (const club of mapped) {
    const group = (await service['getClubHonorGroups'](club.id)).find(
      (row) => row.competition.code === code
    );
    assert.ok(group, `${club.name}详情应展示`);
    assert.equal(group.competition.includeInStats, false);
    assert.deepEqual(
      placements.map((placement) => group.placements[placement].length),
      counts[club.name]
    );
    assert.ok(
      Object.values(group.placements)
        .flat()
        .every((row) => row.includeInStats === false)
    );
    if (['1300490', '116403'].includes(club.uid))
      assert.deepEqual(
        countedRows.get(club.id) ?? catalog.getEmptyStandingStats(),
        catalog.getEmptyStandingStats(),
        `${club.name}仅展示殿军不增加统计`
      );
  }
  assert.equal(
    await db.playerTeamHonor.count({
      where: { standing: { edition: { competitionId: existing.id } } }
    }),
    0
  );
}

async function protectedData(db: Prisma.TransactionClient) {
  const [competitions, editions, clubs, countries, players, rules] = await Promise.all([
    db.competition.findMany({
      ...ordered,
      where: { code: { not: code } },
      include: {
        scopeCountries: { orderBy: { countryId: 'asc' } },
        scopeConfederations: { orderBy: { confederationId: 'asc' } }
      }
    }),
    db.competitionEdition.findMany({
      ...ordered,
      where: { competition: { code: { not: code } } },
      include: { standings: ordered }
    }),
    db.club.findMany(ordered),
    db.country.findMany(ordered),
    db.playerTeamHonor.findMany(ordered),
    db.honorRule.findMany({ ...ordered, include: { coefficients: ordered } })
  ]);
  return digest({ competitions, editions, clubs, countries, players, rules });
}

async function stats(db: Prisma.TransactionClient, ids: string[]) {
  const { catalog, service } = services(db);
  return {
    scores: [...(await service['getClubHonorSummaryStats'](ids))],
    medals: [...(await catalog.getClubStandingStats(ids))]
  };
}

async function main() {
  validateData();
  const args = process.argv.slice(2).filter((arg) => arg !== '--');
  assert.ok(
    args.length <= 1 &&
      args.every((arg) => ['--apply', '--validate-only', '--verify-only'].includes(arg))
  );
  const before = await preflight(prisma);
  if (before.existing) {
    await verify(prisma);
    console.log('回读通过：泛太平洋锦标赛2届、7队8条仅展示荣誉，冠亚季殿军完整；未重复写入。');
    return;
  }
  assert.ok(!args.includes('--verify-only'), '赛事尚未录入');
  console.log(
    JSON.stringify({
      mode: args.includes('--apply') ? 'apply' : 'validate-only',
      ...expected,
      clubs: 7,
      missingPlacements: 0,
      score: 0,
      includeInStats: false
    })
  );
  if (!args.includes('--apply')) return;
  const protectedBefore = await protectedData(prisma);
  const snapshot = `/private/tmp/pan-pacific-championship-before-${Date.now()}.json`;
  await writeFile(snapshot, JSON.stringify({ before, protectedBefore }, null, 2), { mode: 0o600 });
  await prisma.$transaction(
    async (tx) => {
      assert.equal(digest(await preflight(tx)), digest(before), '实体已变化，停止写入');
      assert.equal(await protectedData(tx), protectedBefore, '数据已变化，停止写入');
      const ids = before.mapped.map((club) => club.id);
      const previous = await stats(tx, ids);
      await tx.competition.create({ data: { code, ...profile } });
      await runCompetitionPatchSeed({
        prisma: tx as PrismaClient,
        patches,
        expected,
        validateOnly: false,
        completedMessage: '泛太平洋锦标赛两届8条仅展示荣誉已写入。'
      });
      await verify(tx);
      assert.deepEqual(await stats(tx, ids), previous, '仅展示荣誉不得改变积分或冠军奖牌数');
      assert.equal(await protectedData(tx), protectedBefore, '范围外数据变化，回滚');
    },
    { isolationLevel: 'Serializable', timeout: 120000 }
  );
  await verify(prisma);
  assert.equal(await protectedData(prisma), protectedBefore);
  console.log(
    JSON.stringify({
      snapshot,
      editions: 2,
      standings: 8,
      scoreDelta: 0,
      cachedStatsUnchanged: true,
      unrelatedDataUnchanged: true
    })
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
