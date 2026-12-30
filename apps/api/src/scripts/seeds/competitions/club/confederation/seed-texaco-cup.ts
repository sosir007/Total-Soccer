import 'reflect-metadata';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { Prisma, PrismaClient } from '@prisma/client';
import { ClubsService } from '../../../../../clubs/clubs.service.js';
import { CatalogStatsService } from '../../../../../common/catalog-stats.service.js';
import { CompetitionsService } from '../../../../../competitions/competitions.service.js';
import type { PrismaService } from '../../../../../database/prisma.service.js';
import { runCompetitionPatchSeed, runSeed } from '../../../../helpers/competition-seed.js';
import {
  TEXACO_CUP_CODE as code,
  TEXACO_CUP_COUNTRIES as countryDefinitions,
  TEXACO_CUP_URL as url,
  TEXACO_CUP_METADATA as metadata,
  TEXACO_CUP_CLUBS as clubs,
  TEXACO_CUP_EXPECTED as expected,
  TEXACO_CUP_EXPECTED_COUNTS as counts,
  TEXACO_CUP_EXPECTED_SCORES as scores,
  TEXACO_CUP_PATCHES as patches
} from '../../../../data/competition-results/club/confederation/texaco-cup.js';

const prisma = new PrismaClient();
type Db = Prisma.TransactionClient;
const placements = ['CHAMPION', 'RUNNER_UP'] as const;
const round = (value: number) => Math.round(value * 100) / 100;
const profile = {
  name: '德士古杯',
  englishName: 'Texaco Cup',
  shortName: '德士古杯',
  alias: '德士高杯、国际联赛委员会杯、International League Board Competition',
  externalUrl: url,
  targetType: 'CLUB' as const,
  scopeType: 'CUSTOM' as const,
  category: '其他',
  level: '二级',
  format: '杯赛',
  lifecycleStatus: 'DISCONTINUED' as const,
  countryId: null,
  confederationId: null,
  description:
    '1970至1975年举行的跨英格兰、苏格兰、爱尔兰和北爱尔兰俱乐部赛事，主要邀请未获欧洲赛事资格的球队。1971-72后爱尔兰及北爱尔兰球队退出；1975-76起改组为英苏杯。仅本赛事五届单独记录。',
  dataComplete: false,
  dataUpdatedAt: new Date(`${metadata.lastVerifiedAt}T00:00:00.000Z`),
  dataRemark: metadata.notes!.join(' '),
  enabled: true,
  includeInStats: true,
  sortOrder: 20007
};
const included = {
  include: {
    editions: { include: { standings: { include: { club: true } } } },
    scopeCountries: true,
    scopeConfederations: true
  }
} as const;

async function preflight(db: Db) {
  const federation = await db.confederation.findFirstOrThrow({ where: { code: 'UEFA' } });
  const countries = await db.country.findMany({
    where: {
      OR: [
        { uid: { in: countryDefinitions.map((r) => r.uid) } },
        { name: { in: countryDefinitions.map((r) => r.name) } }
      ]
    }
  });
  assert.equal(countries.length, 4, '四个赛事范围国家缺失或重复');
  for (const source of countryDefinitions) {
    const row = countries.find((r) => r.uid === source.uid);
    assert.ok(row, source.name);
    assert.equal(row.name, source.name);
    assert.equal(row.isHistorical, false);
    assert.equal(row.federationId, federation.id);
  }
  const rule = await db.honorRule.findUniqueOrThrow({
    where: { code: 'CLUB_OTHER_LEVEL_2_CUP' },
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
    ['CLUB', '其他', '二级', '杯赛', null, 'TOP_TWO', 'NONE', true]
  );
  assert.deepEqual(
    [rule.championScore, rule.runnerUpScore, rule.coefficient, rule.qualityCoefficient],
    [1, 0.5, 1, 1]
  );
  assert.equal(rule.coefficients.length, 0, '出现额外系数，重新核对后再录入');
  const mapped = [];
  for (const club of clubs) {
    const rows = await db.club.findMany({
      where: { OR: [{ uid: club.uid }, { name: club.name }] },
      include: { countryRef: true }
    });
    assert.equal(rows.length, 1, `${club.name}缺失或UID冲突`);
    assert.equal(rows[0].uid, club.uid);
    assert.equal(rows[0].name, club.name);
    assert.equal(rows[0].countryRef?.name, club.countryName);
    assert.equal(rows[0].federationId, federation.id);
    mapped.push(rows[0]);
  }
  const competitions = await db.competition.findMany({
    where: {
      OR: [
        { code },
        { name: profile.name },
        { name: '德士高杯' },
        { englishName: profile.englishName },
        { externalUrl: url }
      ]
    },
    ...included
  });
  assert.ok(competitions.length <= 1, '存在重复或同义德士古杯赛事');
  const existing = competitions[0];
  if (existing) {
    assert.equal(existing.code, code);
    assert.equal(existing.countryId, null);
    assert.equal(existing.targetType, 'CLUB');
    for (const edition of existing.editions) {
      const source = patches.find((r) => r.name === edition.name);
      assert.ok(source, `非计划届次${edition.name}`);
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
  return { countries, mapped, existing };
}

async function protectedDigest(db: Db, clubIds: string[]) {
  const target = await db.competition.findUnique({
    where: { code },
    select: { id: true, editions: { select: { id: true } } }
  });
  const editionIds = target?.editions.map((e) => e.id) ?? [];
  const delegates = db as unknown as Record<
    string,
    { findMany: () => Promise<Record<string, unknown>[]> }
  >;
  const data = await Promise.all(
    Prisma.dmmf.datamodel.models.map(async (model) => {
      const key = model.name[0].toLowerCase() + model.name.slice(1);
      let rows = await delegates[key].findMany();
      if (model.name === 'Competition') rows = rows.filter((r) => r.id !== target?.id);
      if (['CompetitionEdition', 'CompetitionScopeCountry'].includes(model.name))
        rows = rows.filter((r) => r.competitionId !== target?.id);
      if (model.name === 'CompetitionStanding')
        rows = rows.filter((r) => !editionIds.includes(String(r.editionId)));
      if (model.name === 'Club')
        rows = rows.map((row) =>
          Object.fromEntries(
            Object.entries(row).filter(
              ([k]) =>
                !clubIds.includes(String(row.id)) ||
                ![
                  'baseHonorScore',
                  'honorScore',
                  'trophyCount',
                  'championCount',
                  'updatedAt'
                ].includes(k)
            )
          )
        );
      return [model.name, rows.map((r) => JSON.stringify(r)).sort()];
    })
  );
  return createHash('sha256').update(JSON.stringify(data)).digest('hex');
}

async function verify(db: Db) {
  const { existing, mapped, countries } = await preflight(db);
  assert.ok(existing, '德士古杯未录入');
  for (const key of Object.keys(profile) as Array<keyof typeof profile>)
    assert.deepEqual(existing[key], profile[key], key);
  assert.equal(existing.confederationId, null);
  assert.deepEqual(
    existing.scopeCountries.map((r) => r.countryId).sort(),
    countries.map((r) => r.id).sort()
  );
  assert.equal(existing.scopeConfederations.length, 0);
  assert.equal(existing.editions.length, expected.editions);
  assert.equal(existing.editions.flatMap((e) => e.standings).length, expected.standings);
  for (const source of patches) {
    const edition = existing.editions.find((e) => e.name === source.name);
    assert.ok(edition, source.name);
    for (const key of [
      'name',
      'season',
      'year',
      'quantity',
      'host',
      'externalUrl',
      'standingMode',
      'championShare',
      'championGroupKey',
      'includeInStats',
      'remark'
    ] as const)
      assert.deepEqual(edition[key], source[key], `${source.name}:${key}`);
    assert.deepEqual(
      edition.standings.map((r) => [r.placement, r.club?.name, r.remark]).sort(),
      source.standings.map((r) => [r.placement, r.clubName, r.remark]).sort()
    );
  }
  assert.equal(
    await db.playerTeamHonor.count({
      where: {
        standing: { edition: { competitionId: existing.id } }
      }
    }),
    0,
    '本批不自动关联球员荣誉'
  );
  const client = db as PrismaService;
  const catalog = new CatalogStatsService(client);
  const service = new ClubsService(client, catalog);
  const ids = mapped.map((c) => c.id);
  const [computed, stats, summary, detail] = await Promise.all([
    service['getClubHonorSummaryStats'](ids),
    catalog.getClubStandingStats(ids),
    service.findHonorSummary({ competitionId: existing.id, pageSize: '100' }),
    new CompetitionsService(client).findOne(existing.id)
  ]);
  assert.equal(detail.editions.length, expected.editions);
  assert.equal(summary.total, clubs.length);
  assert.equal(round(summary.items.reduce((n, r) => n + r.honorScore, 0)), 7);
  for (const row of summary.items) {
    assert.deepEqual([row.championCount, row.runnerUpCount], counts[row.name], row.name);
    assert.equal(row.honorScore, scores[row.name], `${row.name}积分`);
    assert.equal(row.thirdPlaceCount, 0);
    assert.equal(row.fourthPlaceCount, 0);
  }
  for (const club of mapped) {
    assert.equal(
      club.baseHonorScore,
      computed.get(club.id)!.baseHonorScore,
      `${club.name}基础分缓存`
    );
    assert.equal(club.honorScore, computed.get(club.id)!.honorScore, `${club.name}总分缓存`);
    assert.equal(club.trophyCount, stats.get(club.id)!.trophyCount, `${club.name}奖杯缓存`);
    assert.equal(club.championCount, stats.get(club.id)!.championCount, `${club.name}冠军缓存`);
    const groups = (await service['getClubHonorGroups'](club.id)).filter(
      (g) => g.competition.code === code
    );
    assert.equal(groups.length, 1, `${club.name}德士古杯应合并显示`);
    assert.deepEqual(
      placements.map(
        (p) => groups[0].placements[p as keyof (typeof groups)[0]['placements']].length
      ),
      counts[club.name]
    );
  }
  console.log('回读通过：德士古杯5届、8队9条（5冠4亚），7分；球队详情分组及缓存一致。');
}

async function verifyList() {
  const list = await new CompetitionsService(prisma as PrismaService).findAll({
    keyword: code,
    targetType: 'CLUB'
  });
  assert.equal(list.total, 1);
  assert.equal(list.items[0].code, code);
  assert.equal(list.items[0].shortName, '德士古杯');
  assert.equal(list.items[0].includeInStats, true);
}

async function main() {
  const args = process.argv.slice(2).filter((arg) => arg !== '--');
  assert.ok(
    args.length <= 1 &&
      args.every((arg) => ['--apply', '--validate-only', '--verify-only'].includes(arg))
  );
  if (args.includes('--verify-only')) {
    await verify(prisma);
    return verifyList();
  }
  await prisma.$transaction(
    async (tx) => {
      const plan = await preflight(tx);
      if (!args.includes('--apply')) {
        console.log(`只读预检通过：5届9条，8家既有球队；同义赛事${plan.existing ? 1 : 0}项。`);
        return;
      }
      if (
        plan.existing?.editions.length === expected.editions &&
        plan.existing.editions.flatMap((e) => e.standings).length === expected.standings
      ) {
        await verify(tx);
        console.log('德士古杯已完整录入，本次重复执行无写入。');
        return;
      }
      const ids = plan.mapped.map((c) => c.id);
      const before = await protectedDigest(tx, ids);
      const client = tx as PrismaService;
      const catalog = new CatalogStatsService(client);
      const service = new ClubsService(client, catalog);
      const scoresBefore = await service['getClubHonorSummaryStats'](ids);
      const countsBefore = await catalog.getClubStandingStats(ids);
      const snapshot = `/private/tmp/texaco-cup-before-${Date.now()}.json`;
      await writeFile(
        snapshot,
        JSON.stringify(
          {
            competition: plan.existing,
            clubs: plan.mapped,
            protectedDigest: before,
            computed: [...scoresBefore],
            counts: [...countsBefore]
          },
          null,
          2
        ),
        { mode: 0o600 }
      );
      console.log(`本批变更前快照：${snapshot}`);
      const competition = await tx.competition.upsert({
        where: { code },
        create: {
          code,
          ...profile
        },
        update: profile
      });
      for (const country of plan.countries) {
        await tx.competitionScopeCountry.upsert({
          where: {
            competitionId_countryId: { competitionId: competition.id, countryId: country.id }
          },
          create: { competitionId: competition.id, countryId: country.id },
          update: {}
        });
      }
      await runCompetitionPatchSeed({
        prisma: tx as PrismaClient,
        patches,
        expected,
        validateOnly: false,
        completedMessage: '德士古杯5届9条荣誉录入完成。'
      });
      const computed = await service['getClubHonorSummaryStats'](ids);
      const stats = await catalog.getClubStandingStats(ids);
      for (const club of plan.mapped) {
        const value = computed.get(club.id)!;
        const stat = stats.get(club.id)!;
        assert.equal(value.bonusHonorScore, scoresBefore.get(club.id)!.bonusHonorScore);
        if (!plan.existing) {
          assert.equal(
            round(value.baseHonorScore - scoresBefore.get(club.id)!.baseHonorScore),
            scores[club.name]
          );
          assert.equal(
            stat.championCount - (countsBefore.get(club.id)?.championCount ?? 0),
            counts[club.name][0]
          );
          assert.equal(
            stat.trophyCount - (countsBefore.get(club.id)?.trophyCount ?? 0),
            counts[club.name].reduce((n, v) => n + v, 0)
          );
        }
        const data = {
          baseHonorScore: value.baseHonorScore,
          honorScore: value.honorScore,
          championCount: stat.championCount,
          trophyCount: stat.trophyCount
        };
        if (Object.entries(data).some(([key, value]) => club[key as keyof typeof club] !== value))
          await tx.club.update({ where: { id: club.id }, data });
      }
      await verify(tx);
      assert.equal(await protectedDigest(tx, ids), before, '范围外数据发生变化，回滚');
      console.log(
        '边界核验通过：仅新增德士古杯及更新8队荣誉缓存，球队资料、其他赛事及球员关联均未变。'
      );
    },
    { isolationLevel: 'Serializable', timeout: 60000 }
  );
  if (args.includes('--apply')) {
    await verify(prisma);
    await verifyList();
  }
}

void runSeed(prisma, main);
