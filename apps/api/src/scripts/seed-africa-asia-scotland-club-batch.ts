import 'reflect-metadata';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { PrismaClient, type Prisma } from '@prisma/client';
import { ClubsService } from '../clubs/clubs.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import type { PrismaService } from '../database/prisma.service.js';
import {
  AFRICA_ASIA_SCOTLAND_CLUB_SEEDS as seeds,
  type ExpansionClubSeed
} from './data/africa-asia-scotland-club-seeds.js';
import { AFRICA_ASIA_SCOTLAND_HONOR_BATCHES as batches } from './data/africa-asia-scotland-honor-batches.js';

const prisma = new PrismaClient();
const ordered = { orderBy: { id: 'asc' as const } };
const codes = batches.map((row) => row.code);
const names = seeds.map((row) => row.name);
const digest = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const omit = (row: object, keys: string[]) =>
  Object.fromEntries(Object.entries(row).filter(([key]) => !keys.includes(key)));
const args = process.argv.slice(2).filter((arg) => arg !== '--');
assert.ok(
  args.length <= 1 &&
    args.every((arg) => ['--apply', '--verify-only', '--validate-only'].includes(arg))
);

async function preflight(db: Prisma.TransactionClient) {
  assert.equal(seeds.length, 39);
  assert.equal(new Set(seeds.map((row) => row.uid)).size, 39);
  const countries = await db.country.findMany({
    where: { name: { in: [...new Set(seeds.map((row) => row.countryName))] } },
    include: { federationRef: true },
    ...ordered
  });
  const existing = [];
  for (const seed of seeds) {
    const country = countries.filter((row) => row.name === seed.countryName);
    assert.equal(country.length, 1, seed.countryName);
    assert.equal(country[0].federationRef?.code, seed.confederationCode);
    const aliases = [
      seed.name,
      seed.englishName!,
      ...seed.sourceNames,
      ...(seed.alias?.split('、') ?? [])
    ];
    const matches = await db.club.findMany({
      where: {
        OR: [
          { uid: seed.uid },
          { externalUrl: seed.externalUrl },
          {
            countryId: country[0].id,
            OR: [
              { name: { in: aliases } },
              { englishName: { in: aliases, mode: 'insensitive' } },
              ...(seed.oldUid ? [{ uid: seed.oldUid }] : [])
            ]
          }
        ]
      },
      ...ordered
    });
    assert.ok(matches.length <= 1, seed.name + '重复实体或UID冲突');
    if (!matches.length) continue;
    const club = matches[0];
    assert.ok([seed.uid, seed.oldUid].includes(club.uid), seed.name + '存在未确认UID');
    assert.equal(club.countryId, country[0].id);
    assert.ok(aliases.includes(club.name), seed.name + '名称冲突');
    existing.push(club);
  }
  const competitions = await db.competition.findMany({
    where: { code: { in: codes } },
    ...ordered,
    include: {
      editions: { ...ordered, include: { standings: { ...ordered, include: { club: true } } } }
    }
  });
  assert.equal(competitions.length, batches.length, '只补已建档赛事');
  let newHonors = 0;
  for (const batch of batches) {
    const event = competitions.find((row) => row.code === batch.code)!;
    assert.equal(event.targetType, 'CLUB');
    for (const patch of batch.patches) {
      const wanted = patch.standings.filter((row) => names.includes(row.clubName ?? ''));
      if (!wanted.length) continue;
      const edition = event.editions.find((row) => row.name === patch.name);
      assert.ok(edition, batch.code + ' ' + patch.name + '届次缺失');
      for (const key of [
        'season',
        'year',
        'standingMode',
        'championShare',
        'championGroupKey'
      ] as const)
        assert.equal(edition[key], patch[key] ?? null, batch.code + ' ' + patch.name + ' ' + key);
      assert.equal(edition.includeInStats, patch.includeInStats ?? true);
      for (const row of wanted) {
        const matches: Array<{ club: { name: string } | null }> = edition.standings.filter(
          (stored) =>
            stored.placement === row.placement && stored.standingOrder === (row.standingOrder ?? 0)
        );
        assert.ok(matches.length <= 1, '名次重复');
        if (matches.length)
          assert.equal(
            matches[0].club?.name,
            row.clubName,
            batch.code + ' ' + patch.name + '名次已被占用'
          );
        else newHonors++;
      }
    }
  }
  return {
    countries,
    existing,
    competitions,
    newClubs: seeds.length - existing.length,
    uidUpdates: existing.filter(
      (row) => row.uid !== seeds.find((seed) => seed.name === row.name)!.uid
    ).length,
    newHonors
  };
}

function desired(
  seed: ExpansionClubSeed,
  old?: { visibleInCatalog: boolean; alias: string | null; remark: string | null }
) {
  return {
    uid: seed.uid,
    name: seed.name,
    englishName: seed.englishName!,
    shortName: seed.shortName ?? null,
    alias:
      [...new Set([...(old?.alias?.split('、') ?? []), ...(seed.alias?.split('、') ?? [])])]
        .filter(Boolean)
        .join('、') || null,
    externalUrl: seed.externalUrl,
    exists: seed.exists ?? true,
    visibleInCatalog: old?.visibleInCatalog ?? seed.visibleInCatalog ?? false,
    remark: seed.remark
      ? old?.remark?.includes(seed.remark)
        ? old.remark
        : [
            old?.remark?.replace('用户授权使用站内临时UID 9000000101，非已核实的FM UID。', ''),
            seed.remark
          ]
            .filter(Boolean)
            .join(' ')
      : (old?.remark ?? null)
  };
}

async function protectedData(
  db: Prisma.TransactionClient,
  targetIds: string[],
  addedStandingIds: string[] = []
) {
  const [clubs, competitions, editions, standings, players, ...rest] = await Promise.all([
    db.club.findMany({ ...ordered, where: { id: { notIn: targetIds } } }),
    db.competition.findMany(ordered),
    db.competitionEdition.findMany(ordered),
    db.competitionStanding.findMany({ ...ordered, where: { id: { notIn: addedStandingIds } } }),
    db.player.findMany(ordered),
    db.country.findMany(ordered),
    db.confederation.findMany(ordered),
    db.playerCareer.findMany(ordered),
    db.playerTeamHonor.findMany(ordered),
    db.playerHonor.findMany(ordered),
    db.clubHonor.findMany(ordered),
    db.awardRecipient.findMany(ordered),
    db.clubSeasonLink.findMany(ordered),
    db.honorRule.findMany({ ...ordered, include: { coefficients: ordered } })
  ]);
  const editionIds = new Set(
    editions
      .filter((row) =>
        competitions.some((event) => codes.includes(event.code) && event.id === row.competitionId)
      )
      .map((row) => row.id)
  );
  return digest({
    clubs,
    competitions: competitions.map((row) =>
      codes.includes(row.code) ? omit(row, ['dataRemark', 'updatedAt']) : row
    ),
    editions: editions.map((row) =>
      editionIds.has(row.id) ? omit(row, ['remark', 'updatedAt']) : row
    ),
    standings,
    players: players.map((row) =>
      targetIds.includes(row.clubId ?? '') ? omit(row, ['clubUid', 'updatedAt']) : row
    ),
    rest
  });
}

async function verify(db: Prisma.TransactionClient) {
  const plan = await preflight(db);
  assert.equal(plan.newClubs, 0);
  assert.equal(plan.uidUpdates, 0);
  assert.equal(plan.newHonors, 0);
  const catalog = new CatalogStatsService(db as PrismaService);
  const service = new ClubsService(db as PrismaService, catalog);
  const ids = plan.existing.map((row) => row.id);
  const scores = await service['getClubHonorSummaryStats'](ids);
  const counts = await catalog.getClubStandingStats(ids);
  const report = [];
  for (const seed of seeds) {
    const club = plan.existing.find((row) => row.uid === seed.uid)!;
    for (const [key, value] of Object.entries(desired(seed, club)))
      assert.deepEqual(club[key as keyof typeof club], value, seed.name + ' ' + key);
    for (const key of ['baseHonorScore', 'bonusHonorScore', 'honorScore'] as const)
      assert.equal(club[key], scores.get(club.id)?.[key] ?? 0);
    assert.equal(club.trophyCount, counts.get(club.id)?.trophyCount ?? 0);
    assert.equal(club.championCount, counts.get(club.id)?.championCount ?? 0);
    const detail = await service.findOne(club.id);
    const visible = detail.honorGroups
      .flatMap((group) =>
        Object.values(group.placements)
          .flat()
          .map((row) => row.id)
      )
      .sort();
    const stored = await db.competitionStanding.findMany({
      where: { clubId: club.id },
      include: { edition: { include: { competition: true } } }
    });
    assert.deepEqual(visible, stored.map((row) => row.id).sort(), seed.name + '详情荣誉');
    assert.equal(
      await db.player.count({ where: { clubId: club.id, NOT: { clubUid: seed.uid } } }),
      0,
      seed.name + '球员UID快照'
    );
    report.push({
      name: club.name,
      uid: club.uid,
      id: club.id,
      honors: stored.length,
      scoringHonors: club.trophyCount,
      champions: club.championCount,
      score: club.honorScore
    });
  }
  return report;
}

async function main() {
  const plan = await preflight(prisma);
  if (args.includes('--verify-only')) {
    console.log(JSON.stringify({ verified: await verify(prisma), writes: 0 }, null, 2));
    return;
  }
  console.log(
    JSON.stringify({
      newClubs: plan.newClubs,
      uidUpdates: plan.uidUpdates,
      newHonors: plan.newHonors,
      events: batches.length
    })
  );
  if (!args.includes('--apply')) return;
  if (!plan.newClubs && !plan.uidUpdates && !plan.newHonors) {
    console.log(JSON.stringify({ verified: await verify(prisma), writes: 0 }, null, 2));
    return;
  }
  const snapshot = '/private/tmp/africa-asia-scotland-before-' + Date.now() + '.json';
  await writeFile(snapshot, JSON.stringify(plan, null, 2), { mode: 0o600 });
  const result = await prisma.$transaction(
    async (tx) => {
      assert.equal(digest(await preflight(tx)), digest(plan), '预检后数据变化');
      const before = await protectedData(
        tx,
        plan.existing.map((row) => row.id)
      );
      for (const seed of seeds) {
        const old = plan.existing.find((row) => row.name === seed.name);
        const country = plan.countries.find((row) => row.name === seed.countryName)!;
        const data = {
          ...desired(seed, old),
          countryId: country.id,
          countryUid: country.uid,
          country: country.name,
          federationId: country.federationId,
          federation: country.federationRef!.name
        };
        if (old) {
          await tx.club.update({ where: { id: old.id }, data });
          if (old.uid !== seed.uid)
            await tx.player.updateMany({ where: { clubId: old.id }, data: { clubUid: seed.uid } });
        } else
          await tx.club.create({
            data: {
              ...data,
              importKey: seed.importKey ?? 'manual-club:' + seed.uid,
              trophyCount: 0,
              championCount: 0,
              baseHonorScore: 0,
              bonusHonorScore: 0,
              honorScore: 0
            }
          });
      }
      const clubs = await tx.club.findMany({
        where: { uid: { in: seeds.map((row) => row.uid) } },
        ...ordered
      });
      assert.equal(clubs.length, 39);
      const additions = [];
      const eventReport = [];
      for (const batch of batches) {
        const event = plan.competitions.find((row) => row.code === batch.code)!;
        let added = 0;
        for (const patch of batch.patches) {
          const wanted = patch.standings.filter((row) => names.includes(row.clubName ?? ''));
          if (!wanted.length) continue;
          const edition = event.editions.find((row) => row.name === patch.name)!;
          const labels = [];
          for (const row of wanted) {
            if (
              edition.standings.some(
                (stored) =>
                  stored.placement === row.placement &&
                  stored.standingOrder === (row.standingOrder ?? 0)
              )
            )
              continue;
            const standing = await tx.competitionStanding.create({
              data: {
                editionId: edition.id,
                clubId: clubs.find((club) => club.name === row.clubName)!.id,
                placement: row.placement,
                standingOrder: row.standingOrder ?? 0,
                remark: row.remark ?? null
              }
            });
            additions.push(standing.id);
            added++;
            labels.push(row.clubName);
          }
          if (labels.length)
            await tx.competitionEdition.update({
              where: { id: edition.id },
              data: {
                remark: [
                  edition.remark,
                  '本批补关联：' +
                    [...new Set(labels)].join('、') +
                    '。原备注对应库外状态以当前名次为准。'
                ]
                  .filter(Boolean)
                  .join(' ')
              }
            });
        }
        if (added)
          await tx.competition.update({
            where: { id: event.id },
            data: {
              dataRemark: [
                event.dataRemark,
                '39队扩充批次：本赛事补关联' +
                  added +
                  '条已有赛果名次；旧批次汇总与库外状态以当前数据为准，计分规则不变。'
              ]
                .filter(Boolean)
                .join(' ')
            }
          });
        eventReport.push({ code: batch.code, added });
      }
      assert.equal(additions.length, plan.newHonors);
      const catalog = new CatalogStatsService(tx as PrismaService);
      const service = new ClubsService(tx as PrismaService, catalog);
      const scores = await service['getClubHonorSummaryStats'](clubs.map((row) => row.id));
      const counts = await catalog.getClubStandingStats(clubs.map((row) => row.id));
      for (const club of clubs)
        await tx.club.update({
          where: { id: club.id },
          data: {
            ...(scores.get(club.id) ?? { baseHonorScore: 0, bonusHonorScore: 0, honorScore: 0 }),
            trophyCount: counts.get(club.id)?.trophyCount ?? 0,
            championCount: counts.get(club.id)?.championCount ?? 0
          }
        });
      assert.equal(
        await protectedData(
          tx,
          clubs.map((row) => row.id),
          additions
        ),
        before,
        '范围外数据或原关联被改变'
      );
      return { clubs: await verify(tx), events: eventReport };
    },
    { isolationLevel: 'Serializable', timeout: 120000 }
  );
  console.log(
    JSON.stringify(
      {
        ...result,
        newClubs: plan.newClubs,
        uidUpdates: plan.uidUpdates,
        newHonors: plan.newHonors,
        protectedDataUnchanged: true,
        snapshot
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
