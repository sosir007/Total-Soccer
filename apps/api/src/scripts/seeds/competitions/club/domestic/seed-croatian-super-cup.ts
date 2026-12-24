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
  CROATIAN_SUPER_CUP_CODE as code,
  CROATIAN_SUPER_CUP_URL as url,
  CROATIAN_SUPER_CUP_METADATA as metadata,
  CROATIAN_SUPER_CUP_CLUBS as clubs,
  CROATIAN_SUPER_CUP_PATCHES as patches,
  CROATIAN_SUPER_CUP_EXPECTED as expected,
  CROATIAN_SUPER_CUP_EXPECTED_COUNTS as counts
} from '../../../../data/competition-results/club/domestic/croatian-super-cup.js';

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
  name: '克罗地亚超级杯',
  englishName: 'Croatian Football Super Cup',
  shortName: '克超杯',
  alias: 'Hrvatski nogometni superkup、Croatian Super Cup、SuperSport Superkup',
  externalUrl: url,
  targetType: 'CLUB' as const,
  scopeType: 'COUNTRY' as const,
  category: '国内',
  level: '三级',
  format: '杯赛',
  lifecycleStatus: 'CURRENT' as const,
  description:
    '克罗地亚联赛冠军与杯赛冠军间的超级杯。按确认口径统一录入早期及正式实际比赛，只记冠亚军；双冠未赛年份不自动授杯，间断举办不等同正式停办。',
  dataComplete: false,
  dataUpdatedAt: new Date(`${metadata.lastVerifiedAt}T00:00:00Z`),
  dataRemark: metadata.notes!.join(' '),
  enabled: true,
  includeInStats: true,
  sortOrder: 7610
};

function validateCounts(rows: Array<{ placement: string; clubName?: string }>) {
  assert.equal(patches.length, expected.editions);
  assert.equal(new Set(patches.map((row) => row.name)).size, expected.editions);
  assert.equal(rows.length, expected.standings);
  assert.deepEqual(
    ['CHAMPION', 'RUNNER_UP'].map((p) => rows.filter((r) => r.placement === p).length),
    [14, 13]
  );
  for (const [name, expectedCounts] of Object.entries(counts)) {
    assert.deepEqual(
      ['CHAMPION', 'RUNNER_UP'].map(
        (p) => rows.filter((r) => r.clubName === name && r.placement === p).length
      ),
      expectedCounts,
      name
    );
  }
  assert.equal(
    round(rows.reduce((sum, row) => sum + (row.placement === 'CHAMPION' ? 0.5 : 0.25), 0)),
    10.25
  );
}

async function preflight(db: Prisma.TransactionClient) {
  validateCounts(patches.flatMap((row) => row.standings));
  const countries = await db.country.findMany({
    where: { OR: [{ uid: '761' }, { name: '克罗地亚' }] }
  });
  assert.equal(countries.length, 1, '克罗地亚国家UID或名称冲突');
  const country = countries[0];
  assert.equal(country.uid, '761');
  assert.equal(country.name, '克罗地亚');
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
    where: { code: 'CLUB_DOMESTIC_LEVEL_3_CUP' },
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
    ['CLUB', 'COUNTRY', '国内', '三级', '杯赛', 'TOP_TWO', 'NONE', true]
  );
  assert.deepEqual(
    [rule.championScore, rule.runnerUpScore, rule.coefficient, rule.qualityCoefficient],
    [1, 0.5, 1, 0.5]
  );
  assert.ok(
    !rule.coefficients.some(
      (row) => row.countryId === country.id || row.confederationId === federation.id
    ),
    '发现克罗地亚或欧足联特定系数，停止录入'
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
  assert.ok(competitions.length <= 1, '存在重复克罗地亚超级杯');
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
// the four affected clubs' score/count caches may change.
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
  assert.ok(existing, '克罗地亚超级杯尚未入库');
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
      e.standings.map((r) => ({ placement: r.placement, clubName: r.club?.name }))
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

async function main() {
  const plan = await preflight(prisma);
  if (process.argv.includes('--verify-only')) {
    await verify(prisma);
    console.log('回读通过：克超杯14届、14冠13亚27条、10.25分，1条库外名次保留来源。');
    return;
  }
  const affected = plan.mapped.filter((row) => counts[row.name].some(Boolean));
  const affectedIds = affected.map((row) => row.id);
  const protectedBefore = await protectedData(prisma, affectedIds);
  const missingCount =
    27 - (plan.existing?.editions.reduce((sum, row) => sum + row.standings.length, 0) ?? 0);
  console.log(
    JSON.stringify({
      mode: apply ? 'apply' : 'validate-only',
      editions: 14,
      standings: 27,
      pendingStandings: missingCount,
      score: 10.25,
      newClubs: 0
    })
  );
  if (!apply) return;
  const snapshot = `/private/tmp/croatian-super-cup-before-${Date.now()}.json`;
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
        completedMessage: '克超杯14届27条录入完成。'
      });
      const client = tx as PrismaService;
      const statsService = new CatalogStatsService(client);
      const scoreMap = await new ClubsService(client, statsService)['getClubHonorSummaryStats'](
        affectedIds
      );
      const countMap = await statsService.getClubStandingStats(affectedIds);
      for (const club of affected) {
        const [champions, runners] = counts[club.name];
        const oldRows =
          plan.existing?.editions.flatMap((e) => e.standings).filter((r) => r.clubId === club.id) ??
          [];
        const score = round(
          champions * 0.5 +
            runners * 0.25 -
            oldRows.reduce((sum, r) => sum + (r.placement === 'CHAMPION' ? 0.5 : 0.25), 0)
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
          medals: champions + runners - oldRows.length,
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
