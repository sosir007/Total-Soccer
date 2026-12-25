import 'reflect-metadata';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { PrismaClient, type Prisma } from '@prisma/client';
import { ClubsService } from '../../../../../clubs/clubs.service.js';
import { CatalogStatsService } from '../../../../../common/catalog-stats.service.js';
import type { PrismaService } from '../../../../../database/prisma.service.js';
import { runCompetitionPatchSeed } from '../../../../helpers/competition-seed.js';
import {
  ROMANIAN_LIGA_II_CODE as code,
  ROMANIAN_LIGA_II_URL as url,
  ROMANIAN_LIGA_II_METADATA as metadata,
  ROMANIAN_LIGA_II_CLUBS as clubs,
  ROMANIAN_LIGA_II_PATCHES as patches,
  ROMANIAN_LIGA_II_EXPECTED as expected,
  ROMANIAN_LIGA_II_EXPECTED_COUNTS as counts,
  ROMANIAN_LIGA_II_EXPECTED_SCORES as scores
} from '../../../../data/competition-results/club/domestic/romanian-liga-ii.js';

const prisma = new PrismaClient();
const apply = process.argv.includes('--apply');
const round = (value: number) => Math.round(value * 100) / 100;
const digest = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const ordered = { orderBy: { id: 'asc' as const } };
const competitionInclude = {
  scopeCountries: { orderBy: { countryId: 'asc' as const } },
  scopeConfederations: { orderBy: { confederationId: 'asc' as const } },
  editions: { ...ordered, include: { standings: { ...ordered, include: { club: true } } } }
};
const profile = {
  name: '罗马尼亚乙级联赛',
  englishName: 'Liga II',
  shortName: '罗乙',
  alias:
    'Liga 2、Divizia B、Divizia A（1992-1997第二级）、Liga 2 Casa Pariurilor、Romanian Second Division',
  externalUrl: url,
  targetType: 'CLUB' as const,
  scopeType: 'COUNTRY' as const,
  category: '国内',
  level: '二级',
  format: '联赛',
  lifecycleStatus: 'CURRENT' as const,
  description:
    '1934年创办的罗马尼亚全国第二级别联赛，历史Divizia B、1992-1997第二级Divizia A与Liga II统一统计。历史平行分组分别归档，2016-17起全国单组；取争冠阶段最终名次，升级附加赛及保级组不另计奖。',
  dataComplete: false,
  dataUpdatedAt: new Date(`${metadata.lastVerifiedAt}T00:00:00Z`),
  dataRemark: metadata.notes!.join(' '),
  enabled: true,
  includeInStats: true,
  sortOrder: 7902
};

const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];
const points = (placement: string, championShare?: number | null) =>
  round(
    placement === 'CHAMPION' ? 1 / (championShare || 1) : placement === 'RUNNER_UP' ? 0.4 : 0.25
  );
function validateCounts(
  rows: Array<{ placement: string; clubName?: string; championShare?: number | null }>
) {
  assert.equal(patches.length, expected.editions);
  assert.equal(new Set(patches.map((row) => row.name)).size, expected.editions);
  assert.equal(new Set(patches.map((row) => row.season)).size, 86);
  assert.equal(rows.length, expected.standings);
  assert.deepEqual(
    placements.map((p) => rows.filter((r) => r.placement === p).length),
    [48, 29, 31]
  );
  for (const [name, expectedCounts] of Object.entries(counts)) {
    const clubRows = rows.filter((r) => r.clubName === name);
    assert.deepEqual(
      placements.map((p) => clubRows.filter((r) => r.placement === p).length),
      expectedCounts,
      name
    );
    assert.equal(
      round(clubRows.reduce((sum, r) => sum + points(r.placement, r.championShare), 0)),
      scores[name],
      name
    );
  }
  assert.equal(
    round(rows.reduce((sum, r) => sum + points(r.placement, r.championShare), 0)),
    41.27
  );
}

async function preflight(db: Prisma.TransactionClient) {
  validateCounts(
    patches.flatMap((e) => e.standings.map((r) => ({ ...r, championShare: e.championShare })))
  );
  const countries = await db.country.findMany({
    where: { OR: [{ uid: '790' }, { name: '罗马尼亚' }] }
  });
  assert.equal(countries.length, 1, '罗马尼亚国家UID或名称冲突');
  const country = countries[0];
  assert.equal(country.uid, '790');
  assert.equal(country.name, '罗马尼亚');
  assert.equal(country.isHistorical, false);
  const federation = await db.confederation.findUniqueOrThrow({ where: { uid: '3' } });
  assert.equal(federation.code, 'UEFA');
  assert.equal(country.federationId, federation.id);
  const mapped = [];
  for (const definition of clubs) {
    const matches = await db.club.findMany({
      where: { OR: [{ uid: definition.uid }, { name: definition.name }] }
    });
    assert.equal(matches.length, 1, `${definition.name} UID或名称冲突`);
    const row = matches[0];
    assert.equal(row.uid, definition.uid);
    assert.equal(row.name, definition.name);
    assert.equal(row.countryId, country.id);
    assert.equal(row.federationId, federation.id);
    mapped.push(row);
  }
  const rule = await db.honorRule.findUniqueOrThrow({
    where: { code: 'CLUB_DOMESTIC_LEVEL_2_LEAGUE' },
    include: { coefficients: true }
  });
  assert.deepEqual(
    [
      rule.targetType,
      rule.scopeType,
      rule.category,
      rule.level,
      rule.format,
      rule.placementScope,
      rule.conversionType,
      rule.enabled
    ],
    ['CLUB', 'COUNTRY', '国内', '二级', '联赛', 'LEAGUE_TOP_THREE', 'NONE', true]
  );
  assert.deepEqual(
    [
      rule.championScore,
      rule.runnerUpScore,
      rule.thirdPlaceScore,
      rule.coefficient,
      rule.qualityCoefficient
    ],
    [2, 0.8, 0.5, 1, 0.5]
  );
  assert.ok(
    !rule.coefficients.some(
      (row) => row.countryId === country.id || row.confederationId === federation.id
    ),
    '发现罗马尼亚或欧足联特定系数，停止录入'
  );
  const competitions = await db.competition.findMany({
    where: {
      OR: [
        { code },
        { name: profile.name },
        { shortName: profile.shortName },
        { englishName: profile.englishName },
        { externalUrl: url }
      ]
    },
    include: competitionInclude
  });
  assert.ok(competitions.length <= 1, '存在重复罗马尼亚乙级联赛');
  const existing = competitions[0] ?? null;
  if (existing) {
    assert.equal(existing.code, code);
    assert.equal(existing.countryId, country.id);
    assert.equal(existing.targetType, 'CLUB');
    for (const edition of existing.editions) {
      const source = patches.find((row) => row.name === edition.name);
      assert.ok(source, `非计划届次${edition.name}`);
      for (const row of edition.standings) {
        assert.equal(row.standingOrder, 0);
        assert.equal(row.countryId, null);
        assert.ok(
          source.standings.some(
            (r) => r.placement === row.placement && r.clubName === row.club?.name
          ),
          `已有名次冲突${edition.name}`
        );
      }
      assert.equal(
        new Set(edition.standings.map((r) => r.placement)).size,
        edition.standings.length,
        '存在重复名次'
      );
    }
  }
  return { country, federation, mapped, existing };
}

// Protect unrelated entities and all existing results. Only this competition and
// the 14 affected clubs' score/count caches may change.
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
  const [
    countries,
    successors,
    competitions,
    players,
    careers,
    teamHonors,
    playerHonors,
    awards,
    rules,
    teamRules,
    awardRules,
    clubHonors
  ] = await Promise.all([
    db.country.findMany(ordered),
    db.countrySuccessor.findMany({
      orderBy: [{ historicalCountryId: 'asc' }, { successorCountryId: 'asc' }]
    }),
    db.competition.findMany({
      ...ordered,
      where: { code: { not: code } },
      include: {
        scopeCountries: competitionInclude.scopeCountries,
        scopeConfederations: competitionInclude.scopeConfederations,
        editions: { ...ordered, include: { standings: ordered } }
      }
    }),
    db.player.findMany(ordered),
    db.playerCareer.findMany(ordered),
    db.playerTeamHonor.findMany(ordered),
    db.playerHonor.findMany(ordered),
    db.award.findMany({
      ...ordered,
      include: { editions: { ...ordered, include: { recipients: ordered } } }
    }),
    db.honorRule.findMany({ ...ordered, include: { coefficients: ordered } }),
    db.teamHonorRule.findMany(ordered),
    db.awardRule.findMany(ordered),
    db.clubHonor.findMany(ordered)
  ]);
  return digest({
    clubRows,
    countries,
    successors,
    competitions,
    players,
    careers,
    teamHonors,
    playerHonors,
    awards,
    rules,
    teamRules,
    awardRules,
    clubHonors
  });
}

async function verify(db: Prisma.TransactionClient) {
  const { country, federation, existing } = await preflight(db);
  assert.ok(existing, '罗马尼亚乙级联赛尚未入库');
  for (const key of Object.keys(profile) as Array<keyof typeof profile>)
    assert.deepEqual(existing[key], profile[key], key);
  assert.equal(existing.countryId, country.id);
  assert.equal(existing.confederationId, federation.id);
  assert.deepEqual(
    existing.scopeCountries.map((row) => row.countryId),
    [country.id]
  );
  assert.equal(existing.scopeConfederations.length, 0);
  assert.equal(existing.editions.length, expected.editions);
  validateCounts(
    existing.editions.flatMap((e) =>
      e.standings.map((r) => ({
        placement: r.placement,
        clubName: r.club?.name,
        championShare: e.championShare
      }))
    )
  );
  for (const source of patches) {
    const edition = existing.editions.find((row) => row.name === source.name)!;
    for (const key of [
      'season',
      'year',
      'quantity',
      'host',
      'externalUrl',
      'remark',
      'standingMode',
      'championShare',
      'championGroupKey'
    ] as const)
      assert.equal(edition[key], source[key], `${source.name}:${key}`);
    assert.deepEqual(
      edition.standings.map((row) => [row.placement, row.club?.name, row.remark]).sort(),
      source.standings.map((row) => [row.placement, row.clubName, row.remark]).sort()
    );
  }
  return existing;
}

async function verifyCaches() {
  const mapped = await prisma.club.findMany({ where: { uid: { in: clubs.map((c) => c.uid!) } } });
  const ids = mapped.map((c) => c.id);
  const client = prisma as PrismaService;
  const catalog = new CatalogStatsService(client);
  const service = new ClubsService(client, catalog);
  const summaries = await service['getClubHonorSummaryStats'](ids);
  const stats = await catalog.getClubStandingStats(ids);
  const competition = await prisma.competition.findUniqueOrThrow({ where: { code } });
  const summary = await service.findHonorSummary({
    competitionId: competition.id,
    pageSize: '100'
  });
  assert.equal(summary.total, 14);
  assert.equal(round(summary.items.reduce((sum, row) => sum + row.honorScore, 0)), 41.27);
  for (const row of summary.items) {
    assert.deepEqual([row.championCount, row.runnerUpCount, row.thirdPlaceCount], counts[row.name]);
    assert.equal(row.honorScore, scores[row.name]);
  }
  for (const club of mapped) {
    const computed = summaries.get(club.id)!;
    const counted = stats.get(club.id)!;
    assert.equal(club.baseHonorScore, computed.baseHonorScore, `${club.name}缓存基础分`);
    assert.equal(club.honorScore, computed.honorScore, `${club.name}缓存总分`);
    assert.equal(club.trophyCount, counted.trophyCount, `${club.name}缓存奖牌`);
    assert.equal(club.championCount, counted.championCount, `${club.name}缓存冠军`);
    const groups = (await service['getClubHonorGroups'](club.id)).filter(
      (group) => group.competition.code === code
    );
    assert.equal(groups.length, 1, `${club.name}详情须合并为一项罗乙`);
    assert.deepEqual(
      placements.map(
        (placement) =>
          groups[0].placements[placement as keyof (typeof groups)[0]['placements']].length
      ),
      counts[club.name],
      `${club.name}详情冠亚季计数`
    );
  }
}

async function main() {
  assert.ok(
    !(apply && process.argv.includes('--verify-only')),
    '--apply和--verify-only不能同时使用'
  );
  const plan = await preflight(prisma);
  if (process.argv.includes('--verify-only')) {
    await verify(prisma);
    await verifyCaches();
    console.log('回读通过：罗乙86季204届、48冠29亚31季108条、41.27分，缓存与规则计算一致。');
    return;
  }
  const affected = plan.mapped.filter((row) => counts[row.name].some(Boolean));
  const affectedIds = affected.map((row) => row.id);
  const protectedBefore = await protectedData(prisma, affectedIds);
  const missingCount =
    expected.standings -
    (plan.existing?.editions.reduce((sum, row) => sum + row.standings.length, 0) ?? 0);
  console.log(
    JSON.stringify({
      mode: apply ? 'apply' : 'validate-only',
      editions: expected.editions,
      standings: expected.standings,
      pendingStandings: missingCount,
      score: 41.27,
      newClubs: 0
    })
  );
  if (!apply) return;
  const snapshot = `/private/tmp/romanian-liga-ii-before-${Date.now()}.json`;
  await writeFile(
    snapshot,
    JSON.stringify(
      {
        verifiedAt: metadata.lastVerifiedAt,
        competition: plan.existing,
        clubs: plan.mapped,
        protectedBefore
      },
      null,
      2
    ),
    { mode: 0o600 }
  );
  const deltas: Array<{ name: string; score: number; medals: number; champions: number }> = [];
  await prisma.$transaction(
    async (tx) => {
      assert.equal(
        await protectedData(tx, affectedIds),
        protectedBefore,
        '数据库已变化，请重新预检'
      );
      const current = await preflight(tx);
      assert.equal(digest(current), digest(plan), '关联球队或本赛事已变化，停止写入');
      const competition = await tx.competition.upsert({
        where: { code },
        create: {
          code,
          ...profile,
          countryId: plan.country.id,
          confederationId: plan.federation.id
        },
        update: { ...profile, countryId: plan.country.id, confederationId: plan.federation.id }
      });
      await tx.competitionScopeCountry.upsert({
        where: {
          competitionId_countryId: { competitionId: competition.id, countryId: plan.country.id }
        },
        create: { competitionId: competition.id, countryId: plan.country.id },
        update: {}
      });
      await runCompetitionPatchSeed({
        prisma: tx as PrismaClient,
        patches,
        expected,
        validateOnly: false,
        completedMessage: '罗乙86季204届108条录入完成。'
      });
      const client = tx as PrismaService;
      const statsService = new CatalogStatsService(client);
      const scoreMap = await new ClubsService(client, statsService)['getClubHonorSummaryStats'](
        affectedIds
      );
      const countMap = await statsService.getClubStandingStats(affectedIds);
      for (const club of affected) {
        const [champions, runners, thirds] = counts[club.name];
        const oldRows =
          plan.existing?.editions.flatMap((e) =>
            e.standings
              .filter((r) => r.clubId === club.id)
              .map((r) => ({ ...r, championShare: e.championShare }))
          ) ?? [];
        const score = round(
          scores[club.name] -
            oldRows.reduce((sum, r) => sum + points(r.placement, r.championShare), 0)
        );
        const stats = countMap.get(club.id)!;
        const computed = scoreMap.get(club.id)!;
        assert.equal(computed.bonusHonorScore, club.bonusHonorScore ?? 0, '不修改附加荣誉');
        if (club.baseHonorScore != null)
          assert.equal(
            computed.baseHonorScore,
            round(club.baseHonorScore + score),
            `${club.name}基础分增量`
          );
        if (club.honorScore != null)
          assert.equal(computed.honorScore, round(club.honorScore + score), `${club.name}总分增量`);
        const data = {
          baseHonorScore: computed.baseHonorScore,
          honorScore: computed.honorScore,
          trophyCount: stats.trophyCount,
          championCount: stats.championCount
        };
        if (Object.entries(data).some(([key, value]) => club[key as keyof typeof club] !== value))
          await tx.club.update({ where: { id: club.id }, data });
        deltas.push({
          name: club.name,
          score,
          medals: champions + runners + thirds - oldRows.length,
          champions: champions - oldRows.filter((r) => r.placement === 'CHAMPION').length
        });
      }
      const saved = await verify(tx);
      const previousIds =
        plan.existing?.editions.flatMap((e) => [e.id, ...e.standings.map((r) => r.id)]) ?? [];
      const savedIds = new Set(
        saved.editions.flatMap((e) => [e.id, ...e.standings.map((r) => r.id)])
      );
      assert.ok(
        previousIds.every((id) => savedIds.has(id)),
        '既有届次或荣誉ID不得改变'
      );
      assert.equal(
        await protectedData(tx, affectedIds),
        protectedBefore,
        '范围外数据发生变化，回滚'
      );
    },
    { isolationLevel: 'Serializable', timeout: 120000 }
  );
  await verify(prisma);
  await verifyCaches();
  assert.equal(await protectedData(prisma, affectedIds), protectedBefore);
  console.log(
    JSON.stringify(
      {
        snapshot,
        deltas,
        standingDelta: deltas.reduce((sum, r) => sum + r.medals, 0),
        scoreDelta: round(deltas.reduce((sum, r) => sum + r.score, 0))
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
