import 'reflect-metadata';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { PrismaClient, type Prisma } from '@prisma/client';
import { ClubsService } from '../clubs/clubs.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import type { PrismaService } from '../database/prisma.service.js';
import { PAN_PACIFIC_ADDITIONAL_CLUB_SEEDS as clubSeeds } from './data/pan-pacific-club-seeds.js';
import {
  PAN_PACIFIC_CHAMPIONSHIP_CODE as code,
  PAN_PACIFIC_CHAMPIONSHIP_METADATA as metadata,
  PAN_PACIFIC_CHAMPIONSHIP_EXPECTED as expected,
  PAN_PACIFIC_CHAMPIONSHIP_PATCHES as patches
} from './data/competition-results/club/global/pan-pacific-championship.js';

const prisma = new PrismaClient();
const ordered = { orderBy: { id: 'asc' as const } };
const names = clubSeeds.map((club) => club.name);
const uids = clubSeeds.map((club) => club.uid);
const digest = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const omit = (row: object, fields: string[]) =>
  Object.fromEntries(Object.entries(row).filter(([key]) => !fields.includes(key)));
const profile = {
  dataComplete: true,
  dataUpdatedAt: new Date(`${metadata.lastVerifiedAt}T00:00:00Z`),
  dataRemark: metadata.notes!.join(' ')
};

async function preflight(db: Prisma.TransactionClient) {
  const federations = await db.confederation.findMany({ where: { code: 'AFC' } });
  assert.equal(federations.length, 1);
  const federation = federations[0];
  const countries = await db.country.findMany({
    where: { uid: { in: ['110', '1435'] } },
    ...ordered
  });
  assert.equal(countries.length, 2);
  assert.deepEqual(countries.map((country) => [country.uid, country.name]).sort(), [
    ['110', '中国'],
    ['1435', '澳大利亚']
  ]);
  assert.ok(countries.every((country) => country.federationId === federation.id));
  const existingClubs = await db.club.findMany({
    where: {
      OR: [
        { uid: { in: uids } },
        { name: { contains: '山东' } },
        { name: { in: ['悉尼', '悉尼FC', '悉尼足球俱乐部'] } },
        { englishName: { equals: 'Sydney FC', mode: 'insensitive' } },
        { englishName: { contains: 'Shandong', mode: 'insensitive' } },
        { importKey: { in: uids.map((uid) => `manual-club:${uid}`) } }
      ]
    },
    ...ordered
  });
  for (const club of existingClubs) {
    const seed = clubSeeds.find((source) => source.uid === club.uid);
    assert.ok(seed, `同义球队或UID冲突：${club.name}`);
    assert.equal(existingClubs.filter((row) => row.uid === club.uid).length, 1);
    assert.equal(club.name, seed.name);
    assert.equal(club.englishName, seed.englishName);
    assert.equal(club.alias, seed.alias ?? null);
    assert.equal(
      club.countryId,
      countries.find((country) => country.name === seed.countryName)!.id
    );
    assert.equal(club.federationId, federation.id);
  }
  const competition = await db.competition.findUniqueOrThrow({
    where: { code },
    include: {
      editions: { ...ordered, include: { standings: { ...ordered, include: { club: true } } } }
    }
  });
  assert.deepEqual(
    [competition.targetType, competition.includeInStats, competition.category, competition.level],
    ['CLUB', false, '其他', null]
  );
  assert.equal(competition.editions.length, 2, '只补现有赛事，不创建新届次');
  let newHonors = 0;
  for (const source of patches) {
    const edition = competition.editions.find((row) => row.name === source.name);
    assert.ok(edition);
    assert.equal(edition.includeInStats, false);
    assert.equal(edition.standingMode, 'THIRD_PLACE_MATCH');
    assert.equal(edition.quantity, 4);
    for (const row of edition.standings) {
      const wanted = source.standings.find((standing) => standing.placement === row.placement);
      assert.equal(row.club?.name, wanted?.clubName, `${source.name}既有名次冲突`);
      assert.equal(row.remark, wanted?.remark);
      assert.equal(row.standingOrder, 0);
      assert.equal(row.countryId, null);
      assert.equal(
        edition.standings.filter((standing) => standing.placement === row.placement).length,
        1
      );
    }
    for (const row of source.standings) {
      if (edition.standings.some((standing) => standing.placement === row.placement)) continue;
      assert.ok(names.includes(row.clubName!) && row.placement === 'FOURTH_PLACE', '仅补两队殿军');
      newHonors++;
    }
  }
  return {
    federation,
    countries,
    existingClubs,
    competition,
    newHonors,
    newClubs: 2 - existingClubs.length
  };
}

async function protectedData(db: Prisma.TransactionClient) {
  const [clubs, competitions, editions, standings, ...rest] = await Promise.all([
    db.club.findMany({ ...ordered, where: { uid: { notIn: uids } } }),
    db.competition.findMany(ordered),
    db.competitionEdition.findMany({
      ...ordered,
      include: { competition: { select: { code: true } } }
    }),
    db.competitionStanding.findMany({
      ...ordered,
      where: { OR: [{ club: { uid: { notIn: uids } } }, { clubId: null }] }
    }),
    db.country.findMany(ordered),
    db.confederation.findMany(ordered),
    db.player.findMany(ordered),
    db.playerCareer.findMany(ordered),
    db.playerTeamHonor.findMany(ordered),
    db.honorRule.findMany({ ...ordered, include: { coefficients: ordered } }),
    db.awardRecipient.findMany(ordered),
    db.clubSeasonLink.findMany(ordered)
  ]);
  return digest({
    clubs,
    competitions: competitions.map((row) =>
      row.code === code
        ? omit(row, ['dataComplete', 'dataUpdatedAt', 'dataRemark', 'updatedAt'])
        : row
    ),
    editions: editions.map((row) =>
      row.competition.code === code ? omit(row, ['remark', 'updatedAt']) : row
    ),
    standings,
    rest
  });
}

async function verify(db: Prisma.TransactionClient) {
  const plan = await preflight(db);
  assert.equal(plan.newClubs, 0);
  assert.equal(plan.newHonors, 0);
  assert.equal(
    plan.competition.editions.flatMap((edition) => edition.standings).length,
    expected.standings
  );
  for (const key of Object.keys(profile) as Array<keyof typeof profile>)
    assert.deepEqual(plan.competition[key], profile[key]);
  for (const source of patches)
    assert.equal(
      plan.competition.editions.find((edition) => edition.name === source.name)!.remark,
      source.remark
    );
  const catalog = new CatalogStatsService(db as PrismaService);
  const service = new ClubsService(db as PrismaService, catalog);
  for (const club of plan.existingClubs) {
    assert.equal(club.exists, true);
    assert.equal(club.visibleInCatalog, false);
    assert.deepEqual(
      [
        club.honorScore,
        club.baseHonorScore,
        club.bonusHonorScore,
        club.championCount,
        club.trophyCount
      ],
      [0, 0, 0, 0, 0]
    );
    const detail = await service.findOne(club.id);
    assert.deepEqual([detail.honorScore, detail.championCount, detail.trophyCount], [0, 0, 0]);
    assert.equal(detail.honorGroups.length, 1);
    const group = detail.honorGroups[0];
    assert.equal(group.competition.code, code);
    assert.equal(group.competition.includeInStats, false);
    const records = Object.entries(group.placements).flatMap(([placement, rows]) =>
      rows.map((row) => ({ placement, ...row }))
    );
    assert.equal(records.length, 1);
    assert.equal(records[0].placement, 'FOURTH_PLACE');
    assert.equal(records[0].year, club.uid === '1300490' ? 2008 : 2009);
    assert.equal(records[0].includeInStats, false);
    assert.equal(await db.playerTeamHonor.count({ where: { standing: { clubId: club.id } } }), 0);
  }
}

async function main() {
  const args = process.argv.slice(2).filter((arg) => arg !== '--');
  assert.ok(
    args.length <= 1 &&
      args.every((arg) => ['--apply', '--verify-only', '--validate-only'].includes(arg))
  );
  const plan = await preflight(prisma);
  if (args.includes('--verify-only') || (plan.newClubs === 0 && plan.newHonors === 0)) {
    await verify(prisma);
    console.log(
      '回读通过：悉尼FC1300490、山东泰山116403及两条殿军完整，积分与计数均为0，无重复写入。'
    );
    return;
  }
  console.log(
    JSON.stringify({
      newClubs: plan.newClubs,
      newHonors: plan.newHonors,
      competition: code,
      scoreDelta: 0
    })
  );
  if (!args.includes('--apply')) return;
  const snapshot = `/private/tmp/pan-pacific-club-batch-before-${Date.now()}.json`;
  await writeFile(snapshot, JSON.stringify(plan, null, 2), { mode: 0o600 });
  await prisma.$transaction(
    async (tx) => {
      assert.equal(digest(await preflight(tx)), digest(plan), '预检后数据变化');
      const protectedBefore = await protectedData(tx);
      for (const seed of clubSeeds) {
        if (plan.existingClubs.some((club) => club.uid === seed.uid)) continue;
        const country = plan.countries.find((row) => row.name === seed.countryName)!;
        await tx.club.create({
          data: {
            importKey: `manual-club:${seed.uid}`,
            uid: seed.uid,
            name: seed.name,
            englishName: seed.englishName,
            alias: seed.alias ?? null,
            externalUrl: seed.externalUrl,
            exists: true,
            visibleInCatalog: false,
            countryId: country.id,
            countryUid: country.uid,
            country: country.name,
            federationId: plan.federation.id,
            federation: plan.federation.name,
            baseHonorScore: 0,
            bonusHonorScore: 0,
            honorScore: 0,
            championCount: 0,
            trophyCount: 0
          }
        });
      }
      for (const source of patches) {
        const edition = plan.competition.editions.find((row) => row.name === source.name)!;
        for (const row of source.standings.filter((standing) =>
          names.includes(standing.clubName!)
        )) {
          if (edition.standings.some((standing) => standing.placement === row.placement)) continue;
          const club = await tx.club.findFirstOrThrow({
            where: {
              name: row.clubName,
              uid: clubSeeds.find((seed) => seed.name === row.clubName)!.uid
            }
          });
          await tx.competitionStanding.create({
            data: {
              editionId: edition.id,
              placement: row.placement,
              clubId: club.id,
              remark: row.remark
            }
          });
        }
        if (edition.remark !== source.remark)
          await tx.competitionEdition.update({
            where: { id: edition.id },
            data: { remark: source.remark }
          });
      }
      await tx.competition.update({ where: { code }, data: profile });
      await verify(tx);
      assert.equal(await protectedData(tx), protectedBefore, '范围外数据变化，回滚');
    },
    { isolationLevel: 'Serializable', timeout: 120000 }
  );
  await verify(prisma);
  console.log(
    JSON.stringify({
      snapshot,
      newClubs: plan.newClubs,
      newHonors: plan.newHonors,
      scoreDelta: 0,
      originalStandingIdsAndPlayerHonorsPreserved: true
    })
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
