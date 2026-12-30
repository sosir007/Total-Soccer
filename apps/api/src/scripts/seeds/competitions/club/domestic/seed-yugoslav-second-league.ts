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
  YUGOSLAV_SECOND_LEAGUE_CODE as code,
  YUGOSLAV_SECOND_LEAGUE_URL as url,
  YUGOSLAV_SECOND_LEAGUE_METADATA as metadata,
  YUGOSLAV_SECOND_LEAGUE_CLUBS as clubs,
  YUGOSLAV_SECOND_LEAGUE_EXPECTED as expected,
  YUGOSLAV_SECOND_LEAGUE_EXPECTED_COUNTS as counts,
  YUGOSLAV_SECOND_LEAGUE_EXPECTED_SCORES as scores,
  YUGOSLAV_SECOND_LEAGUE_PATCHES as patches
} from '../../../../data/competition-results/club/domestic/yugoslav-second-league.js';

const prisma = new PrismaClient();
type Db = Prisma.TransactionClient;
const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];
const round = (value: number) => Math.round(value * 100) / 100;
const profile = {
  name: '南斯拉夫足球乙级联赛',
  englishName: 'Yugoslav Second League',
  shortName: '南乙',
  alias: '南斯拉夫乙级联赛、南斯拉夫第二联邦联赛、Druga savezna liga、Second Federal League',
  externalUrl: url,
  targetType: 'CLUB' as const,
  scopeType: 'COUNTRY' as const,
  category: '国内',
  level: '二级',
  format: '联赛',
  lifecycleStatus: 'DISCONTINUED' as const,
  description:
    '1947年成立、1992年结束的原南斯拉夫第二级别联赛，包含全国联赛及历史共和国、跨共和国和分区阶段。各组名次保留地区标识，升级资格赛不重复授冠；1992年后南联盟／塞黑及各独立国家联赛分别维护。',
  dataComplete: false,
  dataUpdatedAt: new Date(`${metadata.lastVerifiedAt}T00:00:00.000Z`),
  dataRemark: metadata.notes!.join(' '),
  enabled: true,
  includeInStats: true,
  sortOrder: 5861
};
const included = {
  include: {
    editions: { include: { standings: { include: { club: true } } } },
    scopeCountries: true,
    scopeConfederations: true
  }
} as const;

async function preflight(db: Db) {
  const countries = await db.country.findMany({
    where: { OR: [{ uid: '586' }, { name: '南斯拉夫' }] }
  });
  assert.equal(countries.length, 1, '历史南斯拉夫缺失或重复');
  const country = countries[0];
  const federation = await db.confederation.findFirstOrThrow({ where: { code: 'UEFA' } });
  assert.equal(country.uid, '586');
  assert.equal(country.name, '南斯拉夫');
  assert.equal(country.isHistorical, true);
  assert.equal(country.federationId, federation.id);
  const rule = await db.honorRule.findUniqueOrThrow({
    where: { code: 'CLUB_DOMESTIC_LEVEL_2_LEAGUE' },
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
    ['CLUB', '国内', '二级', '联赛', 'COUNTRY', 'LEAGUE_TOP_THREE', 'NONE', true]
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
      (r) => r.countryId === country.id || r.confederationId === federation.id
    ),
    '出现南斯拉夫或欧足联专属系数，须重新核对'
  );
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
        { shortName: profile.shortName },
        { englishName: profile.englishName },
        { externalUrl: url }
      ]
    },
    ...included
  });
  assert.ok(competitions.length <= 1, '存在重复或同义南乙赛事');
  const existing = competitions[0];
  if (existing) {
    assert.equal(existing.code, code);
    assert.equal(existing.countryId, country.id);
    assert.equal(existing.targetType, 'CLUB');
    for (const edition of existing.editions) {
      const source = patches.find((r) => r.name === edition.name);
      assert.ok(source, `出现非计划届次${edition.name}`);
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
  const { existing, mapped, country, federation } = await preflight(db);
  assert.ok(existing, '南乙未录入');
  for (const key of Object.keys(profile) as Array<keyof typeof profile>)
    assert.deepEqual(existing[key], profile[key], key);
  assert.equal(existing.confederationId, federation.id);
  assert.deepEqual(
    existing.scopeCountries.map((r) => r.countryId),
    [country.id]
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
  assert.equal(round(summary.items.reduce((n, r) => n + r.honorScore, 0)), 43.11);
  for (const row of summary.items) {
    assert.deepEqual(
      [row.championCount, row.runnerUpCount, row.thirdPlaceCount],
      counts[row.name],
      row.name
    );
    assert.equal(row.honorScore, scores[row.name], `${row.name}分摊积分`);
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
    assert.equal(groups.length, 1, `${club.name}南乙应合并显示`);
    assert.deepEqual(
      placements.map(
        (p) => groups[0].placements[p as keyof (typeof groups)[0]['placements']].length
      ),
      counts[club.name]
    );
  }
  console.log(
    '回读通过：南乙45季106届、19队113条（54冠34亚25季），43.11分；球队详情分组及缓存一致。'
  );
}

async function verifyList() {
  const list = await new CompetitionsService(prisma as PrismaService).findAll({
    keyword: code,
    targetType: 'CLUB'
  });
  assert.equal(list.total, 1);
  assert.equal(list.items[0].code, code);
  assert.equal(list.items[0].shortName, '南乙');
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
        console.log(
          `只读预检通过：45季106届113条，19家既有球队；同义赛事${plan.existing ? 1 : 0}项。`
        );
        return;
      }
      if (
        plan.existing?.editions.length === expected.editions &&
        plan.existing.editions.flatMap((e) => e.standings).length === expected.standings
      ) {
        await verify(tx);
        console.log('南乙已完整录入，本次重复执行无写入。');
        return;
      }
      const ids = plan.mapped.map((c) => c.id);
      const before = await protectedDigest(tx, ids);
      const client = tx as PrismaService;
      const catalog = new CatalogStatsService(client);
      const service = new ClubsService(client, catalog);
      const scoresBefore = await service['getClubHonorSummaryStats'](ids);
      const countsBefore = await catalog.getClubStandingStats(ids);
      const snapshot = `/private/tmp/yugoslav-second-league-before-${Date.now()}.json`;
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
        completedMessage: '南乙106届113条荣誉录入完成。'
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
        '边界核验通过：仅新增南乙及更新19队荣誉缓存，球队资料、其他赛事及球员关联均未变。'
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
