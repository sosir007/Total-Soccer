import 'reflect-metadata';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { PrismaClient, Prisma } from '@prisma/client';
import { ClubsService } from '../../../../../clubs/clubs.service.js';
import { CatalogStatsService } from '../../../../../common/catalog-stats.service.js';
import { CompetitionsService } from '../../../../../competitions/competitions.service.js';
import type { PrismaService } from '../../../../../database/prisma.service.js';
import { runCompetitionPatchSeed, runSeed } from '../../../../helpers/competition-seed.js';
import {
  NIGERIA_PREMIER_LEAGUE_CODE as code,
  NIGERIA_PREMIER_LEAGUE_URL as url,
  NIGERIA_PREMIER_LEAGUE_METADATA as metadata,
  NIGERIA_PREMIER_LEAGUE_CLUBS as clubs,
  NIGERIA_PREMIER_LEAGUE_EXPECTED as expected,
  NIGERIA_PREMIER_LEAGUE_EXPECTED_COUNTS as counts,
  NIGERIA_PREMIER_LEAGUE_EXPECTED_SCORES as scores,
  NIGERIA_PREMIER_LEAGUE_PATCHES as patches
} from '../../../../data/competition-results/club/domestic/nigeria-premier-league.js';

const prisma = new PrismaClient();
const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];
const round = (value: number) => Math.round(value * 100) / 100;
const digest = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const profile = {
  name: '尼日利亚足球超级联赛',
  englishName: 'Nigeria Premier Football League',
  shortName: '尼日超',
  alias:
    '尼日利亚超级联赛、Nigeria Professional Football League、Nigerian Premier League、Nigeria Premier League、National League',
  externalUrl: url,
  targetType: 'CLUB' as const,
  scopeType: 'COUNTRY' as const,
  category: '国内',
  level: '一级',
  format: '联赛',
  lifecycleStatus: 'CURRENT' as const,
  description:
    '尼日利亚最高级别全国足球联赛，1972创办，历次职业化及更名连续统计。只取最终全国排名，取消赛季不授荣誉；仅关联库内俱乐部，早期未核名次留空。',
  dataComplete: false,
  dataUpdatedAt: new Date(`${metadata.lastVerifiedAt}T00:00:00.000Z`),
  dataRemark: metadata.notes!.join(' '),
  enabled: true,
  includeInStats: true,
  sortOrder: 286
};

function validateCounts(rows: Array<{ placement: string; clubName?: string }>) {
  assert.equal(patches.length, expected.editions);
  assert.equal(new Set(patches.map((row) => row.name)).size, expected.editions);
  assert.equal(new Set(patches.map((row) => row.season)).size, expected.editions);
  assert.equal(rows.length, expected.standings);
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [20, 9, 8]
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
        edition.standings.reduce(
          (subtotal, standing) =>
            standing.clubName !== club.name
              ? subtotal
              : subtotal +
                (standing.placement === 'CHAMPION'
                  ? 4 / (edition.championShare ?? 1)
                  : standing.placement === 'RUNNER_UP'
                    ? 1.6
                    : 1),
          0
        ),
      0
    );
    assert.equal(round(score), scores[club.name]);
  }
}

async function preflight(db: Prisma.TransactionClient) {
  const federation = await db.confederation.findFirstOrThrow({ where: { code: 'CAF' } });
  const countries = await db.country.findMany({
    where: { OR: [{ uid: '38' }, { name: '尼日利亚' }] }
  });
  assert.equal(countries.length, 1, '尼日利亚国家缺失或UID/名称冲突');
  const country = countries[0];
  assert.equal(country.uid, '38');
  assert.equal(country.name, '尼日利亚');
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
    '尼日利亚或非足联存在专属系数，须先核对'
  );
  const mapped = [];
  for (const club of clubs) {
    const matches = await db.club.findMany({
      where: { OR: [{ uid: club.uid }, { name: club.name }] }
    });
    assert.equal(matches.length, 1, `${club.name}缺失或UID/名称冲突`);
    assert.equal(matches[0].uid, club.uid);
    assert.equal(matches[0].name, club.name);
    assert.equal(matches[0].countryId, country.id);
    assert.equal(matches[0].federationId, federation.id);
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
  assert.ok(competitions.length <= 1, '存在重复或同义尼日超赛事');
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
        assert.ok(
          source.standings.some(
            (r) =>
              r.placement === row.placement &&
              (r.standingOrder ?? 0) === row.standingOrder &&
              r.clubName === row.club?.name
          ),
          `${edition.name}已有名次冲突`
        );
      }
      assert.equal(
        new Set(edition.standings.map((r) => [r.placement, r.standingOrder].join(':'))).size,
        edition.standings.length
      );
    }
  }
  return { country, federation, mapped, existing };
}

async function protectedData(db: Prisma.TransactionClient, clubIds: string[]) {
  const target = await db.competition.findUnique({
    where: { code },
    select: { id: true, editions: { select: { id: true } } }
  });
  const editionIds = target?.editions.map((e) => e.id) ?? [];
  const delegates = db as unknown as Record<
    string,
    { findMany: () => Promise<Record<string, unknown>[]> }
  >;
  const rows = await Promise.all(
    Prisma.dmmf.datamodel.models.map(async (model) => {
      let data = await delegates[model.name[0].toLowerCase() + model.name.slice(1)].findMany();
      if (model.name === 'Competition') data = data.filter((r) => r.id !== target?.id);
      if (
        ['CompetitionEdition', 'CompetitionScopeCountry', 'CompetitionScopeConfederation'].includes(
          model.name
        )
      )
        data = data.filter((r) => r.competitionId !== target?.id);
      if (model.name === 'CompetitionStanding')
        data = data.filter((r) => !editionIds.includes(String(r.editionId)));
      if (model.name === 'Club')
        data = data.map((r) =>
          !clubIds.includes(String(r.id))
            ? r
            : Object.fromEntries(
                Object.entries(r).filter(
                  ([key]) =>
                    ![
                      'baseHonorScore',
                      'honorScore',
                      'trophyCount',
                      'championCount',
                      'updatedAt'
                    ].includes(key)
                )
              )
        );
      return [model.name, data.map((r) => JSON.stringify(r)).sort()];
    })
  );
  return digest(rows);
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
  for (const key of Object.keys(profile) as Array<keyof typeof profile>)
    assert.deepEqual(competition[key], profile[key], key);
  assert.equal(competition.countryId, plan.country.id);
  assert.equal(competition.confederationId, plan.federation.id);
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
      assert.equal(edition[key], source[key], `${source.name}:${key}`);
    assert.equal(edition.includeInStats, true);
    assert.deepEqual(
      edition.standings.map((r) => [r.placement, r.standingOrder, r.club?.name, r.remark]).sort(),
      source.standings.map((r) => [r.placement, r.standingOrder ?? 0, r.clubName, r.remark]).sort()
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
  assert.equal(round(summary.items.reduce((sum, r) => sum + r.honorScore, 0)), 102.4);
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
    assert.equal(groups.length, 1, `${club.name}详情应合并为一个尼日超赛事`);
    assert.deepEqual(
      placements.map(
        (p) => groups[0].placements[p as keyof (typeof groups)[0]['placements']].length
      ),
      counts[club.name]
    );
  }
  console.log('回读通过：NIGERIA_PREMIER_LEAGUE，53届、37条、102.4分；逐届名次及球队缓存一致。');
}

async function verifyList() {
  const list = await new CompetitionsService(prisma as PrismaService).findAll({
    keyword: code,
    targetType: 'CLUB'
  });
  assert.equal(list.total, 1);
  assert.equal(list.items[0].code, code);
  assert.equal(list.items[0].shortName, '尼日超');
  console.log('赛事列表回读通过：俱乐部赛事中可按尼日超代码检索到唯一赛事。');
}

async function main() {
  validateCounts(patches.flatMap((r) => r.standings));
  if (process.argv.includes('--verify-only')) {
    await verify(prisma);
    return verifyList();
  }
  await prisma.$transaction(
    async (tx) => {
      const plan = await preflight(tx);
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
          `预检通过：尼日超53届37条、102.4分，现有俱乐部关联及规则一致，既有同义赛事${plan.existing ? 1 : 0}项。`
        );
        return;
      }
      const ids = plan.mapped.map((c) => c.id);
      if (
        plan.existing?.editions.length === expected.editions &&
        plan.existing.editions.flatMap((edition) => edition.standings).length === expected.standings
      ) {
        await verify(tx);
        console.log('本批已完整录入，无重复写入。');
        return;
      }
      const before = await protectedData(tx, ids);
      const beforeCatalog = new CatalogStatsService(tx as PrismaService);
      const beforeService = new ClubsService(tx as PrismaService, beforeCatalog);
      const oldScores = await beforeService['getClubHonorSummaryStats'](ids);
      const oldCounts = await beforeCatalog.getClubStandingStats(ids);
      const backup = `/private/tmp/nigeria-premier-league-before-${Date.now()}.json`;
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
        completedMessage: '尼日超53届37条荣誉录入完成。'
      });
      const client = tx as PrismaService;
      const catalog = new CatalogStatsService(client);
      const computed = await new ClubsService(client, catalog)['getClubHonorSummaryStats'](ids);
      const stats = await catalog.getClubStandingStats(ids);
      for (const club of plan.mapped) {
        const summary = computed.get(club.id)!;
        assert.equal(summary.bonusHonorScore, club.bonusHonorScore ?? 0);
        if (!plan.existing) {
          assert.equal(
            summary.baseHonorScore,
            round((oldScores.get(club.id)?.baseHonorScore ?? 0) + scores[club.name])
          );
          assert.equal(
            stats.get(club.id)!.trophyCount,
            (oldCounts.get(club.id)?.trophyCount ?? 0) +
              counts[club.name].reduce((a, b) => a + b, 0)
          );
          assert.equal(
            stats.get(club.id)!.championCount,
            (oldCounts.get(club.id)?.championCount ?? 0) + counts[club.name][0]
          );
        }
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
        '边界核验通过：仅写入尼日超及三家现有俱乐部荣誉缓存，未新增俱乐部、未关联球员奖杯。'
      );
    },
    { timeout: 60000, isolationLevel: 'RepeatableRead' }
  );
  if (process.argv.includes('--apply') && !process.argv.includes('--validate-only')) {
    await verify(prisma);
    await verifyList();
  }
}

void runSeed(prisma, main);
