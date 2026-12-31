import 'reflect-metadata';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { Prisma, PrismaClient } from '@prisma/client';
import { ClubsService } from '../clubs/clubs.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import type { PrismaService } from '../database/prisma.service.js';
import { runSeed } from './helpers/competition-seed.js';
import { BRIDGE_CLUB_SEED as seed } from './data/bridge-club-seed.js';
import {
  AFRICAN_CUP_WINNERS_CUP_CODE as code,
  AFRICAN_CUP_WINNERS_CUP_PATCHES as patches
} from './data/competition-results/club/confederation/african-cup-winners-cup.js';

const prisma = new PrismaClient();
const digest = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const selected = patches.filter((row) => [1995, 2003].includes(row.year!));
const omit = (row: Record<string, unknown>, keys: string[]) =>
  Object.fromEntries(Object.entries(row).filter(([key]) => !keys.includes(key)));
const flags = process.argv.slice(2).filter((arg) => arg !== '--');
assert.ok(flags.every((arg) => ['--apply', '--validate-only', '--verify-only'].includes(arg)));

async function preflight(db: Prisma.TransactionClient) {
  const countries = await db.country.findMany({
    where: { OR: [{ uid: '38' }, { name: seed.countryName }] },
    include: { federationRef: true }
  });
  assert.equal(countries.length, 1);
  const country = countries[0];
  assert.equal(country.uid, '38');
  assert.equal(country.name, '尼日利亚');
  assert.equal(country.federationRef?.code, 'CAF');
  const aliases = [seed.name, seed.englishName!, seed.formerName!, ...seed.alias!.split('、')];
  const matches = await db.club.findMany({
    where: {
      OR: [
        { uid: seed.uid },
        { importKey: seed.importKey },
        { externalUrl: seed.externalUrl },
        {
          countryId: country.id,
          OR: [
            { name: { in: aliases } },
            { englishName: { in: aliases, mode: 'insensitive' } },
            { formerName: { in: aliases, mode: 'insensitive' } },
            ...aliases.map((alias) => ({
              alias: { contains: alias, mode: 'insensitive' as const }
            }))
          ]
        }
      ]
    }
  });
  assert.ok(matches.length <= 1, '布里奇实体或临时UID冲突');
  const existing = matches[0] ?? null;
  if (existing) {
    assert.equal(existing.uid, seed.uid);
    assert.equal(existing.name, seed.name);
    assert.equal(existing.countryId, country.id);
  }
  const competition = await db.competition.findUniqueOrThrow({
    where: { code },
    include: { editions: { include: { standings: { include: { club: true } } } } }
  });
  assert.equal(competition.targetType, 'CLUB');
  assert.equal(competition.confederationId, country.federationId);
  const rule = await db.honorRule.findUniqueOrThrow({
    where: { code: 'CLUB_CONTINENTAL_LEVEL_2_CUP' },
    include: { coefficients: true }
  });
  assert.deepEqual(
    [rule.enabled, rule.championScore, rule.runnerUpScore, rule.coefficient],
    [true, 8, 4, 1]
  );
  assert.deepEqual(
    rule.coefficients
      .filter((row) => row.confederationId === country.federationId)
      .map((row) => row.coefficient),
    [0.6]
  );
  assert.equal(selected.length, 2);
  let additions = 0;
  for (const source of selected) {
    const edition = competition.editions.find((row) => row.name === source.name);
    assert.ok(edition, '缺少已有非优杯届次' + source.name);
    assert.equal(edition.standingMode, 'FINAL_ONLY');
    const standing = source.standings.find((row) => row.clubName === seed.name)!;
    assert.equal(standing.placement, 'RUNNER_UP');
    const stored = edition.standings.filter((row) => row.placement === 'RUNNER_UP');
    assert.ok(stored.length <= 1);
    if (stored.length) {
      assert.equal(stored[0].clubId, existing?.id);
      assert.equal(stored[0].standingOrder, 0);
    } else additions++;
  }
  return { country, existing, competition, additions };
}

async function protectedData(db: Prisma.TransactionClient, addedIds: string[] = []) {
  const event = await db.competition.findUniqueOrThrow({ where: { code }, select: { id: true } });
  const editionIds = (
    await db.competitionEdition.findMany({
      where: { competitionId: event.id, name: { in: ['1995', '2003'] } }
    })
  ).map((row) => row.id);
  const delegates = db as unknown as Record<
    string,
    { findMany: () => Promise<Record<string, unknown>[]> }
  >;
  const data = await Promise.all(
    Prisma.dmmf.datamodel.models.map(async (model) => {
      let rows = await delegates[model.name[0].toLowerCase() + model.name.slice(1)].findMany();
      if (model.name === 'Club') rows = rows.filter((row) => row.uid !== seed.uid);
      if (model.name === 'Competition')
        rows = rows.map((row) =>
          row.id === event.id ? omit(row, ['dataRemark', 'updatedAt']) : row
        );
      if (model.name === 'CompetitionEdition')
        rows = rows.map((row) =>
          editionIds.includes(String(row.id)) ? omit(row, ['remark', 'updatedAt']) : row
        );
      if (model.name === 'CompetitionStanding')
        rows = rows.filter((row) => !addedIds.includes(String(row.id)));
      return [model.name, rows.map((row) => JSON.stringify(row)).sort()];
    })
  );
  return digest(data);
}

async function verify(db: Prisma.TransactionClient) {
  const plan = await preflight(db);
  assert.equal(plan.additions, 0);
  const club = plan.existing!;
  assert.ok(club);
  for (const key of [
    'uid',
    'name',
    'englishName',
    'formerName',
    'alias',
    'externalUrl',
    'remark',
    'exists'
  ] as const)
    assert.equal(club[key], seed[key], key);
  assert.equal(club.importKey, seed.importKey);
  assert.equal(club.countryUid, '38');
  assert.equal(club.country, '尼日利亚');
  assert.equal(club.federationId, plan.country.federationId);
  for (const source of selected) {
    const edition = plan.competition.editions.find((row) => row.name === source.name)!;
    const row = edition.standings.find((row) => row.clubId === club.id)!;
    assert.equal(row.placement, 'RUNNER_UP');
    assert.equal(row.remark, source.standings.find((row) => row.clubName === seed.name)!.remark);
  }
  const client = db as PrismaService;
  const catalog = new CatalogStatsService(client);
  const service = new ClubsService(client, catalog);
  const scores = await service['getClubHonorSummaryStats']([club.id]);
  const counts = await catalog.getClubStandingStats([club.id]);
  assert.equal(club.baseHonorScore, scores.get(club.id)!.baseHonorScore);
  assert.equal(club.honorScore, scores.get(club.id)!.honorScore);
  assert.equal(club.trophyCount, counts.get(club.id)!.trophyCount);
  assert.equal(club.championCount, counts.get(club.id)!.championCount);
  const summary = await service.findHonorSummary({
    competitionId: plan.competition.id,
    pageSize: '100'
  });
  const row = summary.items.find((row) => row.id === club.id)!;
  assert.ok(row);
  assert.deepEqual(
    [row.championCount, row.runnerUpCount, row.thirdPlaceCount, row.honorScore],
    [0, 2, 0, 4.8]
  );
  const groups = (await service.findOne(club.id)).honorGroups.filter(
    (row) => row.competition.code === code
  );
  assert.equal(groups.length, 1);
  assert.equal(groups[0].placements.RUNNER_UP.length, 2);
  return {
    name: club.name,
    uid: club.uid,
    alias: club.alias,
    cupRunnerUp: 2,
    cupScore: 4.8,
    totalScore: club.honorScore
  };
}

async function main() {
  const plan = await preflight(prisma);
  if (flags.includes('--verify-only')) {
    console.log(await verify(prisma));
    return;
  }
  console.log({ newClubs: plan.existing ? 0 : 1, newHonors: plan.additions });
  if (!flags.includes('--apply') || flags.includes('--validate-only')) return;
  if (plan.existing && !plan.additions) {
    console.log({ verified: await verify(prisma), writes: 0 });
    return;
  }
  const backup = '/private/tmp/bridge-club-before-' + Date.now() + '.json';
  await writeFile(backup, JSON.stringify(plan, null, 2), { mode: 0o600 });
  console.log('变更前快照：' + backup);
  await prisma.$transaction(
    async (tx) => {
      assert.equal(digest(await preflight(tx)), digest(plan), '预检后数据变化');
      const before = await protectedData(tx);
      const club =
        plan.existing ??
        (await tx.club.create({
          data: {
            importKey: seed.importKey!,
            uid: seed.uid,
            name: seed.name,
            englishName: seed.englishName,
            formerName: seed.formerName,
            alias: seed.alias,
            externalUrl: seed.externalUrl,
            remark: seed.remark,
            exists: true,
            visibleInCatalog: false,
            countryId: plan.country.id,
            countryUid: plan.country.uid,
            country: plan.country.name,
            federationId: plan.country.federationId,
            federation: plan.country.federationRef!.name,
            baseHonorScore: 0,
            bonusHonorScore: 0,
            honorScore: 0,
            trophyCount: 0,
            championCount: 0
          }
        }));
      const addedIds: string[] = [];
      for (const source of selected) {
        const edition = plan.competition.editions.find((row) => row.name === source.name)!;
        if (edition.standings.some((row) => row.clubId === club.id)) continue;
        const standing = source.standings.find((row) => row.clubName === seed.name)!;
        const added = await tx.competitionStanding.create({
          data: {
            editionId: edition.id,
            clubId: club.id,
            placement: standing.placement,
            standingOrder: standing.standingOrder ?? 0,
            remark: standing.remark
          }
        });
        addedIds.push(added.id);
        await tx.competitionEdition.update({
          where: { id: edition.id },
          data: { remark: source.remark }
        });
      }
      assert.equal(addedIds.length, plan.additions);
      if (addedIds.length)
        await tx.competition.update({
          where: { id: plan.competition.id },
          data: {
            dataRemark: [
              plan.competition.dataRemark,
              '布里奇（历史名Julius Berger）补1995、2003亚军两条共4.8分；当前15队14冠11亚25条共93.6分，旧批次汇总以当前数据为准。'
            ]
              .filter(Boolean)
              .join(' ')
          }
        });
      const catalog = new CatalogStatsService(tx as PrismaService);
      const scores = await new ClubsService(tx as PrismaService, catalog)[
        'getClubHonorSummaryStats'
      ]([club.id]);
      const counts = await catalog.getClubStandingStats([club.id]);
      await tx.club.update({
        where: { id: club.id },
        data: {
          baseHonorScore: scores.get(club.id)!.baseHonorScore,
          honorScore: scores.get(club.id)!.honorScore,
          trophyCount: counts.get(club.id)!.trophyCount,
          championCount: counts.get(club.id)!.championCount
        }
      });
      console.log(await verify(tx));
      assert.equal(
        await protectedData(tx, addedIds),
        before,
        '不得修改其他球队、原有名次、球员或计分规则'
      );
      console.log('边界核验通过：只新增布里奇、两个非优杯亚军及对应备注、统计缓存。');
    },
    { timeout: 60000, isolationLevel: 'Serializable' }
  );
  console.log({ verified: await verify(prisma) });
}
void runSeed(prisma, main);
