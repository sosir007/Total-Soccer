import 'reflect-metadata';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { PrismaClient, type Prisma } from '@prisma/client';
import { ClubsService } from '../../../../../clubs/clubs.service.js';
import { CatalogStatsService } from '../../../../../common/catalog-stats.service.js';
import { CompetitionsService } from '../../../../../competitions/competitions.service.js';
import type { PrismaService } from '../../../../../database/prisma.service.js';
import { runCompetitionPatchSeed, runSeed } from '../../../../helpers/competition-seed.js';
import {
  CHILE_PRIMERA_DIVISION_CODE as code,
  CHILE_PRIMERA_DIVISION_URL as url,
  CHILE_PRIMERA_DIVISION_METADATA as metadata,
  CHILE_PRIMERA_DIVISION_CLUBS as clubs,
  CHILE_PRIMERA_DIVISION_EXPECTED as expected,
  CHILE_PRIMERA_DIVISION_EXPECTED_COUNTS as counts,
  CHILE_PRIMERA_DIVISION_EXPECTED_SCORES as scores,
  CHILE_ADDITIONAL_CLUBS as additionalClubs,
  CHILE_PRIMERA_DIVISION_TOTAL_SCORE as totalScore,
  CHILE_PRIMERA_DIVISION_PATCHES as patches
} from '../../../../data/competition-results/club/domestic/chile-primera-division.js';

const prisma = new PrismaClient();
const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];
const ordered = { orderBy: { id: 'asc' as const } };
const round = (value: number) => Math.round(value * 100) / 100;
const digest = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const profile = {
  name: '智利足球甲级联赛',
  englishName: 'Liga de Primera',
  shortName: '智利甲',
  alias: '智利甲级联赛、Primera División de Chile、Campeonato Nacional、Chilean Primera División',
  externalUrl: url,
  targetType: 'CLUB' as const,
  scopeType: 'COUNTRY' as const,
  category: '国内',
  level: '一级',
  format: '联赛',
  lifecycleStatus: 'CURRENT' as const,
  description:
    '智利全国顶级职业联赛，自1933年连续记录；历史开幕赛、闭幕赛独立分届，2018年起全年单冠。采用最终全国积分榜、争冠阶段或决赛结果，不重复计地区、阶段和资格赛。',
  dataComplete: false,
  dataUpdatedAt: new Date(`${metadata.lastVerifiedAt}T00:00:00.000Z`),
  dataRemark: metadata.notes!.join(' '),
  enabled: true,
  includeInStats: true,
  sortOrder: 16520
};

function validateCounts(rows: Array<{ placement: string; clubName?: string }>) {
  assert.equal(patches.length, expected.editions);
  assert.equal(new Set(patches.map((row) => row.name)).size, expected.editions);
  assert.equal(new Set(patches.map((row) => row.season)).size, 110);
  assert.equal(rows.length, expected.standings);
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [105, 96, 72]
  );
  for (const club of clubs) {
    const actual = placements.map(
      (placement) =>
        rows.filter((r) => r.clubName === club.name && r.placement === placement).length
    );
    assert.deepEqual(actual, counts[club.name], club.name);
    const score = patches.reduce(
      (sum, edition) =>
        sum +
        edition.standings.reduce((subtotal, row) => {
          if (row.clubName !== club.name) return subtotal;
          return (
            subtotal +
            (row.placement === 'CHAMPION'
              ? 4 / (edition.championShare ?? 1)
              : row.placement === 'RUNNER_UP'
                ? 1.6
                : 1)
          );
        }, 0),
      0
    );
    assert.equal(round(score), scores[club.name]);
  }
}

async function preflight(db: Prisma.TransactionClient) {
  const federation = await db.confederation.findFirstOrThrow({ where: { code: 'CONMEBOL' } });
  const countries = await db.country.findMany({
    where: { OR: [{ uid: '1652' }, { name: '智利' }] }
  });
  assert.equal(countries.length, 1, '智利国家缺失或UID/名称冲突');
  const country = countries[0];
  assert.equal(country.uid, '1652');
  assert.equal(country.name, '智利');
  assert.equal(country.isHistorical, false);
  assert.equal(country.federationId, federation.id);
  const rule = await db.honorRule.findUniqueOrThrow({
    where: { code: 'CLUB_DOMESTIC_LEVEL_1_LEAGUE' },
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
      rule.enabled
    ],
    ['CLUB', '国内', '一级', '联赛', 'COUNTRY', 'LEAGUE_TOP_THREE', 'NONE', true]
  );
  assert.deepEqual(
    [
      rule.championScore,
      rule.runnerUpScore,
      rule.thirdPlaceScore,
      rule.coefficient,
      rule.qualityCoefficient
    ],
    [8, 3.2, 2, 1, 0.5]
  );
  assert.ok(
    !rule.coefficients.some(
      (r) => r.countryId === country.id || r.confederationId === federation.id
    ),
    '智利或南美足联存在专属系数，须先核对'
  );
  const mapped = [];
  for (const club of clubs) {
    const matches = await db.club.findMany({
      where: { OR: [{ uid: club.uid }, { name: club.name }, { externalUrl: club.externalUrl! }] }
    });
    assert.ok(matches.length <= 1, `${club.name}存在重复或UID冲突`);
    if (!matches.length) {
      assert.ok(
        additionalClubs.some((c) => c.uid === club.uid),
        `${club.name}既有球队缺失`
      );
      assert.equal(
        await db.club.count({ where: { importKey: `manual-club:chile:${club.uid}` } }),
        0
      );
      continue;
    }
    assert.equal(matches[0].uid, club.uid);
    assert.equal(matches[0].name, club.name);
    assert.equal(matches[0].countryId, country.id);
    assert.equal(matches[0].federationId, federation.id);
    if (additionalClubs.some((c) => c.uid === club.uid)) {
      assert.equal(matches[0].englishName, club.englishName);
      assert.equal(matches[0].alias, club.alias ?? null);
    }
    mapped.push(matches[0]);
  }
  const competitions = await db.competition.findMany({
    where: {
      OR: [
        { code },
        { externalUrl: url },
        { shortName: profile.shortName },
        { name: profile.name },
        { englishName: profile.englishName }
      ]
    },
    include: { editions: { include: { standings: { include: { club: true } } } } }
  });
  assert.ok(competitions.length <= 1, '存在重复或同义智利甲赛事');
  const existing = competitions[0] ?? null;
  if (existing) {
    assert.equal(existing.code, code);
    assert.equal(existing.countryId, country.id);
    assert.equal(existing.targetType, 'CLUB');
    for (const edition of existing.editions) {
      const source = patches.find((r) => r.name === edition.name);
      assert.ok(source, `非计划赛季${edition.name}`);
      for (const row of edition.standings) {
        assert.equal(row.countryId, null);
        assert.equal(row.standingOrder, 0);
        assert.ok(
          source.standings.some(
            (r) => r.placement === row.placement && r.clubName === row.club?.name
          ),
          `${edition.name}已有名次冲突`
        );
      }
      assert.equal(
        new Set(edition.standings.map((r) => r.placement)).size,
        edition.standings.length
      );
    }
  }
  return { country, federation, mapped, existing };
}

async function protectedData(db: Prisma.TransactionClient, ids: string[]) {
  const clubRows = (
    await db.club.findMany({
      ...ordered,
      where: { NOT: { name: { in: additionalClubs.map((c) => c.name) } } }
    })
  ).map((row) =>
    Object.fromEntries(
      Object.entries(row).filter(
        ([key]) =>
          !ids.includes(row.id) ||
          !['baseHonorScore', 'honorScore', 'trophyCount', 'championCount', 'updatedAt'].includes(
            key
          )
      )
    )
  );
  const data = await Promise.all([
    db.country.findMany(ordered),
    db.countrySuccessor.findMany({
      orderBy: [{ historicalCountryId: 'asc' }, { successorCountryId: 'asc' }]
    }),
    db.competition.findMany({
      ...ordered,
      where: { code: { not: code } },
      include: { editions: { ...ordered, include: { standings: ordered } } }
    }),
    db.player.findMany(ordered),
    db.playerCareer.findMany(ordered),
    db.playerTeamHonor.findMany(ordered),
    db.playerHonor.findMany(ordered),
    db.honorRule.findMany({ ...ordered, include: { coefficients: ordered } }),
    db.clubHonor.findMany(ordered)
  ]);
  return digest([clubRows, ...data]);
}

async function verify(db: Prisma.TransactionClient) {
  const plan = await preflight(db);
  const competition = await db.competition.findUniqueOrThrow({
    where: { code },
    include: {
      scopeCountries: true,
      scopeConfederations: true,
      editions: { include: { standings: { include: { club: true } } } }
    }
  });
  for (const key of Object.keys(profile) as Array<keyof typeof profile>) {
    // 已存简称智甲与历史种子简称等价，回读不重写用户调整。
    if (key === 'shortName') assert.ok(['智利甲', '智甲'].includes(competition[key] ?? ''));
    else assert.deepEqual(competition[key], profile[key], key);
  }
  assert.equal(plan.mapped.length, clubs.length);
  assert.equal(competition.countryId, plan.country.id);
  // 国家范围赛事允许从智利实体推导足联，保持既有空直连值。
  assert.equal(competition.confederationId ?? plan.country.federationId, plan.federation.id);
  assert.deepEqual(
    competition.scopeCountries.map((r) => r.countryId),
    [plan.country.id]
  );
  assert.equal(competition.scopeConfederations.length, 0);
  assert.equal(competition.editions.length, expected.editions);
  validateCounts(
    competition.editions.flatMap((e) =>
      e.standings.map((r) => ({ placement: r.placement, clubName: r.club?.name }))
    )
  );
  for (const source of patches) {
    const edition = competition.editions.find((r) => r.name === source.name);
    assert.ok(edition, `缺少赛季${source.name}`);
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
      assert.equal(
        key === 'remark'
          ? edition[key]
              ?.replaceAll('马加拉内斯', '麦哲伦')
              .replaceAll('圣地亚哥漫游者', '圣地亚哥流浪者')
              .replaceAll('帕莱斯蒂诺', '巴勒斯坦人')
          : edition[key],
        source[key],
        `${source.name}:${key}`
      );
    assert.equal(edition.includeInStats, true);
    assert.deepEqual(
      edition.standings.map((r) => [r.placement, r.club?.name, r.remark]).sort(),
      source.standings.map((r) => [r.placement, r.clubName, r.remark]).sort()
    );
  }
  const client = db as PrismaService;
  const catalog = new CatalogStatsService(client);
  const service = new ClubsService(client, catalog);
  const ids = plan.mapped.map((c) => c.id);
  const [computed, stats, summary, detail] = await Promise.all([
    service['getClubHonorSummaryStats'](ids),
    catalog.getClubStandingStats(ids),
    service.findHonorSummary({ competitionId: competition.id, pageSize: '100' }),
    new CompetitionsService(client).findOne(competition.id)
  ]);
  assert.equal(detail.editions.length, expected.editions);
  assert.equal(summary.total, clubs.length);
  assert.equal(round(summary.items.reduce((sum, r) => sum + r.honorScore, 0)), totalScore);
  for (const row of summary.items) {
    assert.deepEqual([row.championCount, row.runnerUpCount, row.thirdPlaceCount], counts[row.name]);
    assert.equal(row.honorScore, scores[row.name]);
  }
  for (const club of plan.mapped) {
    assert.equal(
      club.baseHonorScore,
      computed.get(club.id)!.baseHonorScore,
      `${club.name}基础分缓存`
    );
    assert.equal(club.honorScore, computed.get(club.id)!.honorScore, `${club.name}总分缓存`);
    assert.equal(club.trophyCount, stats.get(club.id)!.trophyCount, `${club.name}奖牌缓存`);
    assert.equal(club.championCount, stats.get(club.id)!.championCount, `${club.name}冠军缓存`);
    const groups = (await service['getClubHonorGroups'](club.id)).filter(
      (g) => g.competition.code === code
    );
    assert.equal(groups.length, 1, `${club.name}详情应合并为一个智利甲赛事`);
    assert.deepEqual(
      placements.map(
        (p) => groups[0].placements[p as keyof (typeof groups)[0]['placements']].length
      ),
      counts[club.name]
    );
  }
  console.log('回读通过：智利甲110届、12队273条荣誉；赛事详情、球队荣誉汇总及球队缓存一致。');
}

async function verifyList() {
  const list = await new CompetitionsService(prisma as PrismaService).findAll({
    keyword: code,
    targetType: 'CLUB'
  });
  assert.equal(list.total, 1);
  assert.equal(list.items[0].code, code);
  assert.ok(['智利甲', '智甲'].includes(list.items[0].shortName ?? ''));
  console.log('赛事列表回读通过：俱乐部赛事中可按智利甲代码检索到唯一赛事。');
}

async function main() {
  validateCounts(patches.flatMap((r) => r.standings));
  if (process.argv.includes('--verify-only')) {
    await verify(prisma);
    return verifyList();
  }
  await prisma.$transaction(
    async (tx) => {
      let plan = await preflight(tx);
      if (!process.argv.includes('--apply') || process.argv.includes('--validate-only')) {
        if (plan.existing)
          await runCompetitionPatchSeed({
            prisma: tx as PrismaClient,
            patches,
            expected,
            validateOnly: true,
            completedMessage: ''
          });
        console.log(
          `预检通过：智利甲110届273条，俱乐部映射及规则一致，既有同义赛事${plan.existing ? 1 : 0}项。`
        );
        return;
      }
      let ids = plan.mapped.map((c) => c.id);
      const before = await protectedData(tx, ids);
      const backup = `/private/tmp/chile-primera-division-before-${Date.now()}.json`;
      await writeFile(
        backup,
        JSON.stringify(
          { competition: plan.existing, clubs: plan.mapped, protectedDigest: before },
          null,
          2
        ),
        { mode: 0o600 }
      );
      console.log(`本批变更前快照：${backup}`);
      for (const seed of additionalClubs) {
        if (plan.mapped.some((c) => c.uid === seed.uid)) continue;
        await tx.club.create({
          data: {
            importKey:
              seed.uid === '9000000011'
                ? 'manual-club:santiago-morning'
                : `manual-club:chile:${seed.uid}`,
            uid: seed.uid,
            name: seed.name,
            englishName: seed.englishName,
            alias: seed.alias ?? null,
            externalUrl: seed.externalUrl,
            remark: seed.remark,
            exists: true,
            visibleInCatalog: false,
            countryId: plan.country.id,
            countryUid: plan.country.uid,
            country: plan.country.name,
            federationId: plan.federation.id,
            federation: plan.federation.name
          }
        });
      }
      plan = await preflight(tx);
      ids = plan.mapped.map((c) => c.id);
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
        completedMessage: '智利甲110届273条荣誉录入完成。'
      });
      const client = tx as PrismaService;
      const catalog = new CatalogStatsService(client);
      const computed = await new ClubsService(client, catalog)['getClubHonorSummaryStats'](ids);
      const stats = await catalog.getClubStandingStats(ids);
      for (const club of plan.mapped) {
        const summary = computed.get(club.id)!;
        assert.equal(summary.bonusHonorScore, club.bonusHonorScore ?? 0);
        const data = {
          baseHonorScore: summary.baseHonorScore,
          honorScore: summary.honorScore,
          trophyCount: stats.get(club.id)!.trophyCount,
          championCount: stats.get(club.id)!.championCount
        };
        if (Object.entries(data).some(([k, v]) => club[k as keyof typeof club] !== v))
          await tx.club.update({ where: { id: club.id }, data });
      }
      await verify(tx);
      assert.equal(
        await protectedData(tx, ids),
        before,
        '不得修改其他赛事、球队资料、国家、球员或荣誉规则'
      );
      if (plan.existing) {
        const editionIds = plan.existing.editions.map((e) => e.id);
        const standingIds = plan.existing.editions.flatMap((e) => e.standings.map((r) => r.id));
        assert.equal(
          await tx.competitionEdition.count({ where: { id: { in: editionIds } } }),
          editionIds.length
        );
        assert.equal(
          await tx.competitionStanding.count({ where: { id: { in: standingIds } } }),
          standingIds.length
        );
      }
      console.log(
        '边界核验通过：仅新增授权七队及智利甲，刷新12队荣誉缓存，其他赛事及球员资料保持。'
      );
    },
    { timeout: 60000, isolationLevel: 'RepeatableRead' }
  );
  if (process.argv.includes('--apply') && !process.argv.includes('--validate-only'))
    await verifyList();
}

void runSeed(prisma, main);
