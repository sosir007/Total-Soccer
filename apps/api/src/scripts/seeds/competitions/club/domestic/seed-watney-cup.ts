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
  WATNEY_CUP_CODE as code,
  WATNEY_CUP_URL as url,
  WATNEY_CUP_PROFILE as profile,
  WATNEY_CUP_CLUBS as clubs,
  WATNEY_CUP_EXPECTED as expected,
  WATNEY_CUP_EXPECTED_COUNTS as counts,
  WATNEY_CUP_PATCHES as patches
} from '../../../../data/competition-results/club/domestic/watney-cup.js';

const prisma = new PrismaClient();
type Db = Prisma.TransactionClient;
const included = {
  include: {
    editions: { include: { standings: { include: { club: true } } } },
    scopeCountries: true,
    scopeConfederations: true
  }
} as const;

async function preflight(db: Db) {
  const countries = await db.country.findMany({
    where: { OR: [{ uid: '765' }, { name: '英格兰' }] }
  });
  assert.equal(countries.length, 1, '英格兰国家缺失或重复');
  const country = countries[0];
  assert.equal(country.uid, '765');
  assert.equal(country.name, '英格兰');
  assert.equal(country.isHistorical, false);
  const federation = await db.confederation.findFirstOrThrow({ where: { code: 'UEFA' } });
  assert.equal(country.federationId, federation.id);
  const mapped = [];
  for (const definition of clubs) {
    const rows = await db.club.findMany({
      where: { OR: [{ uid: definition.uid }, { name: definition.name }] }
    });
    assert.equal(rows.length, 1, `${definition.name}缺失或UID冲突`);
    assert.equal(rows[0].uid, definition.uid);
    assert.equal(rows[0].name, definition.name);
    assert.equal(rows[0].countryId, country.id);
    assert.equal(rows[0].federationId, federation.id);
    mapped.push(rows[0]);
  }
  assert.equal(
    await db.club.count({
      where: {
        OR: [
          { englishName: { contains: 'Colchester', mode: 'insensitive' } },
          { name: { contains: '科尔切' } },
          { name: { contains: '高车' } }
        ]
      }
    }),
    0,
    '科尔切斯特联已在库内，需先核对冠军映射'
  );
  const rows = await db.competition.findMany({
    where: {
      OR: [
        { code },
        { name: profile.name },
        { englishName: profile.englishName },
        { externalUrl: url }
      ]
    },
    ...included
  });
  assert.ok(rows.length <= 1, '沃特尼杯存在重复或同义赛事');
  const existing = rows[0];
  if (existing) {
    assert.equal(existing.code, code);
    assert.equal(existing.countryId, country.id);
    for (const edition of existing.editions) {
      const source = patches.find((r) => r.name === edition.name);
      assert.ok(source, `出现计划外届次${edition.name}`);
      for (const standing of edition.standings) {
        assert.equal(standing.countryId, null);
        assert.equal(standing.standingOrder, 0);
        assert.ok(
          source.standings.some(
            (s) => s.placement === standing.placement && s.clubName === standing.club?.name
          ),
          `${edition.name}已有冲突名次`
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

// 仅允许新增本赛事、届次、范围和名次；所有球队缓存、球员及其他记录必须保持不变。
async function protectedDigest(db: Db) {
  const target = await db.competition.findUnique({
    where: { code },
    select: { id: true, editions: { select: { id: true } } }
  });
  const ids = target?.editions.map((e) => e.id) ?? [];
  const delegates = db as unknown as Record<
    string,
    { findMany: () => Promise<Record<string, unknown>[]> }
  >;
  const data = await Promise.all(
    Prisma.dmmf.datamodel.models.map(async (model) => {
      let rows = await delegates[model.name[0].toLowerCase() + model.name.slice(1)].findMany();
      if (model.name === 'Competition') rows = rows.filter((r) => r.id !== target?.id);
      if (['CompetitionEdition', 'CompetitionScopeCountry'].includes(model.name))
        rows = rows.filter((r) => r.competitionId !== target?.id);
      if (model.name === 'CompetitionStanding')
        rows = rows.filter((r) => !ids.includes(String(r.editionId)));
      return [model.name, rows.map((r) => JSON.stringify(r)).sort()];
    })
  );
  return createHash('sha256').update(JSON.stringify(data)).digest('hex');
}

async function businessState(db: Db, ids: string[]) {
  const client = db as PrismaService;
  const catalog = new CatalogStatsService(client);
  const service = new ClubsService(client, catalog);
  const [scores, stats] = await Promise.all([
    service['getClubHonorSummaryStats'](ids),
    catalog.getClubStandingStats(ids)
  ]);
  return { scores: [...scores].sort(), stats: [...stats].sort() };
}

async function verify(db: Db) {
  const { country, federation, mapped, existing } = await preflight(db);
  assert.ok(existing, '沃特尼杯尚未入库');
  for (const key of Object.keys(profile) as Array<keyof typeof profile>)
    assert.deepEqual(existing[key], profile[key], key);
  assert.equal(existing.countryId, country.id);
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
    assert.ok(edition);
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
      'remark',
      'includeInStats'
    ] as const)
      assert.deepEqual(edition[key], source[key], `${source.name}:${key}`);
    assert.deepEqual(
      edition.standings.map((r) => [r.club?.name, r.placement, r.remark]).sort(),
      source.standings.map((r) => [r.clubName, r.placement, r.remark]).sort()
    );
  }
  assert.equal(
    await db.playerTeamHonor.count({
      where: { standing: { edition: { competitionId: existing.id } } }
    }),
    0,
    '不得自动关联球员荣誉'
  );
  const client = db as PrismaService;
  const service = new ClubsService(client, new CatalogStatsService(client));
  const summary = await service.findHonorSummary({ competitionId: existing.id, pageSize: '100' });
  assert.equal(summary.total, 0, '仅展示比赛不能进入荣誉计分榜');
  const detail = await new CompetitionsService(client).findOne(existing.id);
  assert.equal(detail.includeInStats, false);
  assert.equal(detail.editions.length, 4);
  for (const club of mapped) {
    const groups = (await service['getClubHonorGroups'](club.id)).filter(
      (g) => g.competition.code === code
    );
    assert.equal(groups.length, 1, `${club.name}详情缺少沃特尼杯`);
    assert.equal(groups[0].competition.includeInStats, false);
    assert.deepEqual(
      [groups[0].placements.CHAMPION.length, groups[0].placements.RUNNER_UP.length],
      counts[club.name]
    );
    assert.equal(groups[0].placements.THIRD_PLACE.length, 0);
    for (const row of [...groups[0].placements.CHAMPION, ...groups[0].placements.RUNNER_UP])
      assert.equal(row.includeInStats, false);
  }
  console.log('回读通过：沃特尼杯4届7条（3冠4亚）仅展示，球队详情可见，计分榜排除。');
}

async function verifyList() {
  const list = await new CompetitionsService(prisma as PrismaService).findAll({
    keyword: code,
    targetType: 'CLUB'
  });
  assert.equal(list.total, 1);
  assert.equal(list.items[0].includeInStats, false);
  assert.equal(list.items[0].code, code);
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
          `只读预检通过：沃特尼杯4届7条、7家既有球队，仅展示；已存在赛事${plan.existing ? 1 : 0}项。`
        );
        return;
      }
      if (plan.existing) {
        await verify(tx);
        console.log('沃特尼杯已完整录入，重复执行无写入。');
        return;
      }
      const before = await protectedDigest(tx);
      const ids = plan.mapped.map((c) => c.id);
      const businessBefore = await businessState(tx, ids);
      const snapshot = `/private/tmp/watney-cup-before-${Date.now()}.json`;
      await writeFile(
        snapshot,
        JSON.stringify({ plan, protectedDigest: before, businessBefore }, null, 2),
        { mode: 0o600 }
      );
      console.log(`本批变更前快照：${snapshot}`);
      const competition = await tx.competition.create({
        data: { code, ...profile, countryId: plan.country.id, confederationId: plan.federation.id }
      });
      await tx.competitionScopeCountry.create({
        data: { competitionId: competition.id, countryId: plan.country.id }
      });
      await runCompetitionPatchSeed({
        prisma: tx as PrismaClient,
        patches,
        expected,
        validateOnly: false,
        completedMessage: '沃特尼杯4届7条仅展示记录录入完成。'
      });
      await verify(tx);
      assert.deepEqual(
        await businessState(tx, ids),
        businessBefore,
        '仅展示引起荣誉分、冠军数或奖杯数变化'
      );
      assert.equal(await protectedDigest(tx), before, '范围外数据变化，事务回滚');
      console.log(
        '边界核验通过：所有球队荣誉缓存及计算分数、冠军数、奖杯数不变；未新增球队或关联球员。'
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
