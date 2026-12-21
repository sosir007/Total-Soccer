import assert from 'node:assert/strict';
import { PrismaClient, type Prisma } from '@prisma/client';
import { MANUAL_CLUB_SEEDS } from './data/manual-club-seeds.js';
import {
  AUSTRIA_BUNDESLIGA_CLUBS,
  AUSTRIA_BUNDESLIGA_METADATA,
  AUSTRIA_BUNDESLIGA_PATCHES
} from './data/competition-results/club/domestic/austria-bundesliga.js';
import {
  AUSTRIA_FOOTBALL_CHAMPIONSHIP_CLUBS,
  AUSTRIA_FOOTBALL_CHAMPIONSHIP_METADATA,
  AUSTRIA_FOOTBALL_CHAMPIONSHIP_PATCHES
} from './data/competition-results/club/domestic/austria-football-championship.js';
import {
  AUSTRIA_CUP_CLUBS,
  AUSTRIA_CUP_METADATA,
  AUSTRIA_CUP_PATCHES
} from './data/competition-results/club/domestic/austria-cup.js';
import {
  AUSTRIA_2_LIGA_CLUBS,
  AUSTRIA_2_LIGA_METADATA,
  AUSTRIA_2_LIGA_PATCHES
} from './data/competition-results/club/domestic/austria-2-liga.js';
import {
  AUSTRIA_SUPER_CUP_CLUBS,
  AUSTRIA_SUPER_CUP_METADATA,
  AUSTRIA_SUPER_CUP_PATCHES
} from './data/competition-results/club/domestic/austria-super-cup.js';
import {
  buildMitropaCupStandings,
  MITROPA_CUP_METADATA,
  MITROPA_CUP_RESULTS
} from './data/competition-results/club/confederation/mitropa-cup.js';
import {
  DFB_POKAL_PATCH_METADATA,
  DFB_POKAL_PATCHES
} from './data/competition-patches/club/domestic/dfb-pokal.js';
import {
  GERMAN_FOOTBALL_CHAMPIONSHIP_PATCH_METADATA,
  GERMAN_FOOTBALL_CHAMPIONSHIP_PATCHES
} from './data/competition-patches/club/domestic/german-football-championship.js';
import { runSeed, type SeedCompetitionPatch } from './helpers/competition-seed.js';

const prisma = new PrismaClient();
const uids = [
  '156',
  '154',
  '16034828',
  '137947',
  '137973',
  '159',
  '16309710',
  '101154',
  '5603779',
  '16324690'
];
const profiles = uids.map((uid) => {
  const club = MANUAL_CLUB_SEEDS.find((row) => row.uid === uid);
  assert.ok(club, `缺少俱乐部定义${uid}`);
  return club;
});
const batches = [
  { metadata: AUSTRIA_BUNDESLIGA_METADATA, patches: AUSTRIA_BUNDESLIGA_PATCHES, total: 132 },
  {
    metadata: AUSTRIA_FOOTBALL_CHAMPIONSHIP_METADATA,
    patches: AUSTRIA_FOOTBALL_CHAMPIONSHIP_PATCHES,
    total: 115
  },
  { metadata: AUSTRIA_CUP_METADATA, patches: AUSTRIA_CUP_PATCHES, total: 124 },
  { metadata: AUSTRIA_2_LIGA_METADATA, patches: AUSTRIA_2_LIGA_PATCHES, total: 49 },
  { metadata: AUSTRIA_SUPER_CUP_METADATA, patches: AUSTRIA_SUPER_CUP_PATCHES, total: 26 },
  {
    metadata: MITROPA_CUP_METADATA,
    patches: MITROPA_CUP_RESULTS.filter((row) => row.name === '1931').map(
      (row): SeedCompetitionPatch => ({
        competitionCode: 'MITROPA_CUP',
        ...row,
        standings: buildMitropaCupStandings(row)
      })
    ),
    total: 1,
    partial: true
  },
  {
    metadata: DFB_POKAL_PATCH_METADATA,
    patches: DFB_POKAL_PATCHES.filter((row) => row.name === '1942-43'),
    total: 1,
    partial: true
  },
  {
    metadata: GERMAN_FOOTBALL_CHAMPIONSHIP_PATCH_METADATA,
    patches: GERMAN_FOOTBALL_CHAMPIONSHIP_PATCHES.filter((row) => row.name === '1942'),
    total: 2,
    partial: true
  }
];
const honorClubs = [
  ...AUSTRIA_BUNDESLIGA_CLUBS,
  ...AUSTRIA_FOOTBALL_CHAMPIONSHIP_CLUBS,
  ...AUSTRIA_CUP_CLUBS,
  ...AUSTRIA_2_LIGA_CLUBS,
  ...AUSTRIA_SUPER_CUP_CLUBS
];
const codes = batches.map((batch) => batch.metadata.competitionCode);

async function preflight(db: Prisma.TransactionClient) {
  const country = await db.country.findFirstOrThrow({ where: { uid: '755', name: '奥地利' } });
  const federation = await db.confederation.findFirstOrThrow({ where: { code: 'UEFA' } });
  assert.equal(country.federationId, federation.id);
  const existing = new Map<string, string>();
  for (const profile of profiles) {
    const names = [profile.name, profile.englishName, ...(profile.alias?.split('、') ?? [])].filter(
      (name): name is string => Boolean(name)
    );
    const matches = await db.club.findMany({
      where: {
        OR: [
          { uid: profile.uid },
          { name: { in: names } },
          { englishName: { in: names } },
          { externalUrl: profile.externalUrl }
        ]
      }
    });
    assert.ok(matches.length <= 1, `${profile.name}存在重复实体或UID冲突`);
    const club = matches[0];
    if (!club) continue;
    assert.equal(club.uid, profile.uid, `${profile.name}UID冲突`);
    assert.equal(club.name, profile.name);
    assert.equal(club.countryId, country.id);
    assert.equal(club.federationId, federation.id);
    existing.set(profile.uid, club.id);
  }
  let missingStandings = 0;
  for (const batch of batches) {
    assert.equal(batch.patches.flatMap((patch) => patch.standings).length, batch.total);
    const competition = await db.competition.findUniqueOrThrow({
      where: { code: batch.metadata.competitionCode },
      include: { editions: { include: { standings: { include: { club: true } } } } }
    });
    if (!batch.partial) assert.equal(competition.countryId, country.id);
    assert.equal(competition.targetType, 'CLUB');
    if (!batch.partial) assert.equal(competition.editions.length, batch.patches.length);
    for (const patch of batch.patches) {
      const edition = competition.editions.find((row) => row.name === patch.name);
      assert.ok(edition, `${competition.code}缺少已有届次${patch.name}`);
      assert.equal(edition.standingMode, patch.standingMode);
      for (const standing of edition.standings) {
        assert.equal(standing.countryId, null);
        assert.ok(
          patch.standings.some(
            (row) =>
              row.placement === standing.placement &&
              (row.standingOrder ?? 0) === standing.standingOrder &&
              row.clubName === standing.club?.name
          ),
          `${competition.code} ${edition.name}已有名次与来源冲突`
        );
      }
      assert.equal(
        new Set(edition.standings.map((row) => row.placement)).size,
        edition.standings.length,
        `${edition.name}存在重复名次`
      );
      for (const row of patch.standings) {
        if (
          edition.standings.some(
            (standing) =>
              standing.placement === row.placement && standing.club?.name === row.clubName
          )
        )
          continue;
        assert.ok(
          profiles.some((club) => club.name === row.clubName),
          `${competition.code} ${edition.name}缺少非本批俱乐部名次，停止补录`
        );
      }
      missingStandings += patch.standings.length - edition.standings.length;
    }
  }
  return { country, federation, existing, missingStandings };
}

async function verify(db: Prisma.TransactionClient) {
  const { missingStandings } = await preflight(db);
  assert.equal(missingStandings, 0);
  for (const profile of profiles) {
    const club = await db.club.findFirstOrThrow({
      where: { uid: profile.uid, name: profile.name }
    });
    assert.equal(club.countryUid, '755');
    assert.equal(club.englishName, profile.englishName);
    for (const alias of profile.alias?.split('、') ?? [])
      assert.ok(club.alias?.split('、').includes(alias), `${profile.name}缺少别名${alias}`);
  }
  for (const batch of batches) {
    const competition = await db.competition.findUniqueOrThrow({
      where: { code: batch.metadata.competitionCode },
      include: { editions: { include: { standings: { include: { club: true } } } } }
    });
    assert.equal(competition.dataComplete, false);
    assert.equal(competition.dataRemark, batch.metadata.notes!.join(' '));
    assert.equal(
      competition.dataUpdatedAt?.toISOString().slice(0, 10),
      batch.metadata.lastVerifiedAt
    );
    assert.equal(
      competition.editions
        .filter((edition) => batch.patches.some((patch) => patch.name === edition.name))
        .flatMap((edition) => edition.standings).length,
      batch.total
    );
    for (const patch of batch.patches) {
      const edition = competition.editions.find((row) => row.name === patch.name)!;
      assert.equal(edition.remark, patch.remark ?? null);
      assert.deepEqual(
        edition.standings.map((row) => [row.placement, row.standingOrder, row.club?.name]).sort(),
        patch.standings.map((row) => [row.placement, row.standingOrder ?? 0, row.clubName]).sort()
      );
      for (const standing of edition.standings)
        if (!batch.partial || standing.club?.name === '第一维也纳')
          assert.equal(
            standing.club?.uid,
            honorClubs.find((club) => club.name === standing.club?.name)?.uid
          );
    }
    console.log(`${competition.name}：${batch.patches.length}届、${batch.total}条名次回读通过。`);
  }
}

async function main() {
  if (process.argv.includes('--verify-only')) return verify(prisma);
  await prisma.$transaction(
    async (tx) => {
      const { country, federation, existing, missingStandings } = await preflight(tx);
      console.log(
        `预检：${profiles.length}家中已有${existing.size}家，新增${profiles.length - existing.size}家，补${missingStandings}条名次。`
      );
      if (process.argv.includes('--validate-only')) return;
      const before = {
        clubs: await tx.club.findMany({ orderBy: { id: 'asc' } }),
        standings: await tx.competitionStanding.findMany({ orderBy: { id: 'asc' } }),
        playerHonors: await tx.playerTeamHonor.findMany({ orderBy: { id: 'asc' } }),
        competitions: await tx.competition.findMany({
          where: { code: { notIn: codes } },
          orderBy: { id: 'asc' }
        }),
        editions: await tx.competitionEdition.findMany({ orderBy: { id: 'asc' } })
      };
      let createdClubs = 0;
      let createdStandings = 0;
      for (const profile of profiles) {
        if (existing.has(profile.uid)) continue;
        await tx.club.create({
          data: {
            importKey: `manual-club:${profile.uid}`,
            uid: profile.uid,
            name: profile.name,
            englishName: profile.englishName,
            shortName: profile.shortName,
            alias: profile.alias,
            externalUrl: profile.externalUrl,
            remark: profile.remark,
            exists: true,
            visibleInCatalog: false,
            countryId: country.id,
            countryUid: country.uid,
            country: country.name,
            federationId: federation.id,
            federation: federation.name
          }
        });
        createdClubs += 1;
      }
      const clubMap = new Map(
        (await tx.club.findMany({ where: { countryId: country.id } })).map((club) => [
          club.name,
          club.id
        ])
      );
      for (const batch of batches) {
        const competition = await tx.competition.findUniqueOrThrow({
          where: { code: batch.metadata.competitionCode }
        });
        for (const patch of batch.patches) {
          const edition = await tx.competitionEdition.findUniqueOrThrow({
            where: { competitionId_name: { competitionId: competition.id, name: patch.name! } },
            include: { standings: true }
          });
          for (const row of patch.standings) {
            if (
              edition.standings.some(
                (standing) =>
                  standing.placement === row.placement &&
                  standing.standingOrder === (row.standingOrder ?? 0)
              )
            )
              continue;
            const clubId = clubMap.get(row.clubName!);
            assert.ok(clubId, `未找到${row.clubName}`);
            await tx.competitionStanding.create({
              data: {
                editionId: edition.id,
                placement: row.placement,
                standingOrder: row.standingOrder ?? 0,
                clubId,
                remark: row.remark
              }
            });
            createdStandings += 1;
          }
          if (edition.remark !== (patch.remark ?? null))
            await tx.competitionEdition.update({
              where: { id: edition.id },
              data: { remark: patch.remark ?? null }
            });
        }
        const dataRemark = batch.metadata.notes!.join(' ');
        const dataUpdatedAt = new Date(`${batch.metadata.lastVerifiedAt}T00:00:00.000Z`);
        const dataComplete = false;
        if (
          competition.dataRemark !== dataRemark ||
          competition.dataUpdatedAt?.getTime() !== dataUpdatedAt.getTime() ||
          competition.dataComplete !== dataComplete
        )
          await tx.competition.update({
            where: { id: competition.id },
            data: { dataRemark, dataUpdatedAt, dataComplete }
          });
      }
      await verify(tx);
      assert.deepEqual(
        await tx.club.findMany({
          where: { id: { in: before.clubs.map((club) => club.id) } },
          orderBy: { id: 'asc' }
        }),
        before.clubs,
        '已有俱乐部不得改动'
      );
      assert.deepEqual(
        await tx.competitionStanding.findMany({
          where: { id: { in: before.standings.map((row) => row.id) } },
          orderBy: { id: 'asc' }
        }),
        before.standings,
        '已有名次及ID不得改动'
      );
      assert.deepEqual(
        await tx.playerTeamHonor.findMany({ orderBy: { id: 'asc' } }),
        before.playerHonors,
        '不得自动关联球员奖杯'
      );
      assert.deepEqual(
        await tx.competition.findMany({
          where: { code: { notIn: codes } },
          orderBy: { id: 'asc' }
        }),
        before.competitions,
        '其他赛事不得改动'
      );
      const stripRemark = (edition: (typeof before.editions)[number]) => ({
        ...edition,
        remark: null,
        updatedAt: null
      });
      assert.deepEqual(
        (await tx.competitionEdition.findMany({ orderBy: { id: 'asc' } })).map(stripRemark),
        before.editions.map(stripRemark),
        '不得新增届次或改动既有赛制与年份'
      );
      assert.equal(createdStandings, missingStandings);
      assert.equal(await tx.club.count(), before.clubs.length + createdClubs);
      console.log(
        `完成：新增${createdClubs}家俱乐部、${createdStandings}条荣誉，已有俱乐部、名次ID和球员奖杯保留。`
      );
    },
    { timeout: 60000, isolationLevel: 'Serializable' }
  );
}

void runSeed(prisma, main);
