import assert from 'node:assert/strict';
import { PrismaClient, type Prisma } from '@prisma/client';
import { ALGERIAN_CLUB_UID_UPDATES } from './data/club-uid-updates.js';
import { MANUAL_CLUB_SEEDS } from './data/manual-club-seeds.js';
import {
  SWISS_SUPER_LEAGUE_METADATA,
  SWISS_SUPER_LEAGUE_PATCHES
} from './data/competition-results/club/domestic/swiss-super-league.js';
import {
  SWISS_CUP_METADATA,
  SWISS_CUP_PATCHES
} from './data/competition-results/club/domestic/swiss-cup.js';
import {
  SWISS_CHALLENGE_LEAGUE_METADATA,
  SWISS_CHALLENGE_LEAGUE_PATCHES
} from './data/competition-results/club/domestic/swiss-challenge-league.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import type { PrismaService } from '../database/prisma.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaClient();
const newClubs = ['727', '514173'].map((uid) => {
  const profile = MANUAL_CLUB_SEEDS.find((row) => row.uid === uid);
  assert.ok(profile);
  return profile;
});
const batches = [
  { metadata: SWISS_SUPER_LEAGUE_METADATA, patches: SWISS_SUPER_LEAGUE_PATCHES, total: 351 },
  { metadata: SWISS_CUP_METADATA, patches: SWISS_CUP_PATCHES, total: 187 },
  { metadata: SWISS_CHALLENGE_LEAGUE_METADATA, patches: SWISS_CHALLENGE_LEAGUE_PATCHES, total: 157 }
];
const thunPatches = batches.flatMap((batch) =>
  batch.patches.filter((edition) =>
    edition.standings.some((standing) => standing.clubName === '图恩')
  )
);
assert.equal(thunPatches.length, 11);

async function preflight(db: Prisma.TransactionClient) {
  const updates = [];
  for (const change of ALGERIAN_CLUB_UID_UPDATES) {
    const matches = await db.club.findMany({
      where: { OR: [{ name: change.name }, { uid: change.uid }, { uid: change.oldUid }] }
    });
    assert.equal(matches.length, 1, `${change.name}缺失或UID冲突`);
    const club = matches[0];
    assert.equal(club.name, change.name);
    assert.equal(club.country, '阿尔及利亚');
    assert.ok([change.oldUid, change.uid].includes(club.uid));
    const profile = MANUAL_CLUB_SEEDS.find((row) => row.uid === change.uid)!;
    assert.equal(club.importKey, profile.importKey);
    const players = await db.player.findMany({ where: { clubUid: change.oldUid } });
    assert.ok(
      players.every((row) => row.clubId === club.id),
      '球员旧UID与球队关联不一致'
    );
    updates.push({ change, club });
  }
  const additions = [];
  for (const profile of newClubs) {
    const country = await db.country.findFirstOrThrow({
      where: { name: profile.countryName, isHistorical: false },
      include: { federationRef: true }
    });
    assert.equal(country.federationRef?.code, 'UEFA');
    const matches = await db.club.findMany({
      where: {
        OR: [
          { uid: profile.uid },
          { name: profile.name },
          { englishName: profile.englishName },
          { externalUrl: profile.externalUrl }
        ]
      }
    });
    assert.ok(matches.length <= 1, `${profile.name}重复或UID冲突`);
    if (matches[0]) {
      assert.equal(matches[0].uid, profile.uid);
      assert.equal(matches[0].name, profile.name);
      assert.equal(matches[0].countryId, country.id);
    }
    additions.push({ profile, country, existing: matches[0] });
  }
  for (const source of thunPatches) {
    const edition = await db.competitionEdition.findFirstOrThrow({
      where: { competition: { code: source.competitionCode }, name: source.name },
      include: { standings: { include: { club: true } } }
    });
    assert.equal(edition.standingMode, source.standingMode);
    for (const standing of edition.standings) {
      const expected = source.standings.find(
        (row) =>
          row.placement === standing.placement &&
          (row.standingOrder ?? 0) === standing.standingOrder
      );
      assert.ok(
        expected && expected.clubName === standing.club?.name,
        `${source.competitionCode} ${source.name}名次冲突`
      );
      assert.equal(standing.countryId, null);
      assert.equal(standing.remark, expected.remark ?? null);
    }
  }
  return { updates, additions };
}

async function protectedSnapshot(db: Prisma.TransactionClient) {
  const codes = batches.map((batch) => batch.metadata.competitionCode);
  const mutableEditions = await db.competitionEdition.findMany({
    where: {
      OR: thunPatches.map((source) => ({
        competition: { code: source.competitionCode },
        name: source.name
      }))
    },
    select: { id: true }
  });
  const mutableIds = new Set(mutableEditions.map((row) => row.id));
  return {
    competitions: (await db.competition.findMany({ orderBy: { id: 'asc' } })).map((row) =>
      codes.includes(row.code) ? { ...row, dataRemark: null, updatedAt: null } : row
    ),
    editions: (await db.competitionEdition.findMany({ orderBy: { id: 'asc' } })).map((row) =>
      mutableIds.has(row.id) ? { ...row, remark: null, updatedAt: null } : row
    ),
    standings: await db.competitionStanding.findMany({
      where: { NOT: { club: { uid: '514173' } } },
      orderBy: { id: 'asc' }
    }),
    countries: await db.country.findMany({ orderBy: { id: 'asc' } }),
    careers: await db.playerCareer.findMany({ orderBy: { id: 'asc' } }),
    playerHonors: await db.playerTeamHonor.findMany({ orderBy: { id: 'asc' } }),
    rules: await db.honorRule.findMany({ orderBy: { id: 'asc' } }),
    coefficients: await db.honorRuleCoefficient.findMany({ orderBy: { id: 'asc' } })
  };
}

async function verify(db: Prisma.TransactionClient) {
  const { updates, additions } = await preflight(db);
  for (const { club, change } of updates) {
    assert.equal(club.uid, change.uid);
    assert.ok(!club.remark?.includes('站内临时UID'));
    assert.equal(await db.club.count({ where: { uid: change.oldUid } }), 0);
  }
  for (const { profile, country, existing } of additions) {
    assert.ok(existing);
    assert.equal(existing.englishName, profile.englishName);
    assert.equal(existing.federationId, country.federationId);
    const rows = await db.competitionStanding.findMany({ where: { clubId: existing.id } });
    assert.equal(rows.length, profile.uid === '727' ? 0 : 11);
    if (profile.uid === '514173') {
      assert.equal(existing.championCount, 3);
      assert.equal(existing.trophyCount, 11);
      assert.equal(existing.honorScore, 10.8);
    }
  }
  for (const batch of batches) {
    const competition = await db.competition.findUniqueOrThrow({
      where: { code: batch.metadata.competitionCode },
      include: { editions: { include: { standings: { include: { club: true } } } } }
    });
    assert.equal(competition.dataRemark, batch.metadata.notes!.join(' '));
    assert.equal(competition.editions.length, batch.patches.length);
    assert.equal(competition.editions.flatMap((row) => row.standings).length, batch.total);
    for (const source of batch.patches) {
      const edition = competition.editions.find((row) => row.name === source.name)!;
      assert.ok(edition);
      assert.deepEqual(
        edition.standings
          .map((row) => [row.placement, row.standingOrder, row.club?.name, row.remark])
          .sort(),
        source.standings
          .map((row) => [row.placement, row.standingOrder ?? 0, row.clubName, row.remark ?? null])
          .sort()
      );
      assert.equal(edition.remark, source.remark);
    }
  }
  console.log('回读通过：六队UID更新；托基联727、图恩514173入库，图恩3冠6亚2季共11条、10.8分。');
}

async function main() {
  if (process.argv.includes('--verify-only')) return verify(prisma);
  await prisma.$transaction(
    async (tx) => {
      const { updates, additions } = await preflight(tx);
      if (process.argv.includes('--validate-only')) {
        console.log('预检通过：六队UID无冲突，托基联和图恩唯一，11条图恩名次不覆盖其他球队。');
        return;
      }
      const before = await protectedSnapshot(tx);
      const beforeClubs = await tx.club.findMany({ orderBy: { id: 'asc' } });
      const beforePlayers = await tx.player.findMany({ orderBy: { id: 'asc' } });
      for (const { club, change } of updates) {
        const remark =
          club.remark?.replace('用户指定使用站内临时UID，后续确认FM UID后替换。', '').trim() ||
          null;
        if (club.uid !== change.uid || club.remark !== remark)
          await tx.club.update({ where: { id: club.id }, data: { uid: change.uid, remark } });
        await tx.player.updateMany({
          where: { clubId: club.id, clubUid: change.oldUid },
          data: { clubUid: change.uid }
        });
      }
      for (const { profile, country, existing } of additions) {
        if (existing) continue;
        await tx.club.create({
          data: {
            importKey: `manual-club:${profile.uid}`,
            uid: profile.uid,
            name: profile.name,
            englishName: profile.englishName,
            externalUrl: profile.externalUrl,
            exists: true,
            visibleInCatalog: false,
            countryId: country.id,
            country: country.name,
            countryUid: country.uid,
            federationId: country.federationId,
            federation: country.federationRef!.name
          }
        });
      }
      const thun = await tx.club.findFirstOrThrow({ where: { uid: '514173', name: '图恩' } });
      for (const source of thunPatches) {
        const edition = await tx.competitionEdition.findFirstOrThrow({
          where: { competition: { code: source.competitionCode }, name: source.name }
        });
        const row = source.standings.find((standing) => standing.clubName === '图恩')!;
        const existing = await tx.competitionStanding.findFirst({
          where: {
            editionId: edition.id,
            placement: row.placement,
            standingOrder: row.standingOrder ?? 0
          }
        });
        if (!existing)
          await tx.competitionStanding.create({
            data: {
              editionId: edition.id,
              placement: row.placement,
              standingOrder: row.standingOrder ?? 0,
              clubId: thun.id,
              remark: row.remark
            }
          });
        if (edition.remark !== source.remark)
          await tx.competitionEdition.update({
            where: { id: edition.id },
            data: { remark: source.remark }
          });
      }
      for (const batch of batches) {
        const competition = await tx.competition.findUniqueOrThrow({
          where: { code: batch.metadata.competitionCode }
        });
        const dataRemark = batch.metadata.notes!.join(' ');
        if (competition.dataRemark !== dataRemark)
          await tx.competition.update({ where: { id: competition.id }, data: { dataRemark } });
      }
      const catalog = new CatalogStatsService(tx as PrismaService);
      for (const profile of newClubs) {
        const club = await tx.club.findFirstOrThrow({ where: { uid: profile.uid } });
        const stats =
          (await catalog.getClubStandingStats([club.id])).get(club.id) ??
          catalog.getEmptyStandingStats();
        const data = {
          championCount: stats.championCount,
          trophyCount: stats.trophyCount,
          baseHonorScore: profile.uid === '514173' ? 10.8 : 0,
          bonusHonorScore: 0,
          honorScore: profile.uid === '514173' ? 10.8 : 0
        };
        if (Object.entries(data).some(([key, value]) => club[key as keyof typeof club] !== value))
          await tx.club.update({ where: { id: club.id }, data });
      }
      await verify(tx);
      assert.deepEqual(
        await protectedSnapshot(tx),
        before,
        '其他赛事、名次、国家、球员经历、球员荣誉及规则不得改变'
      );
      for (const old of beforeClubs) {
        const current = await tx.club.findUniqueOrThrow({ where: { id: old.id } });
        if (newClubs.some((profile) => profile.uid === old.uid)) continue;
        const update = updates.find((row) => row.club.id === old.id);
        assert.deepEqual(
          { ...current, updatedAt: old.updatedAt },
          update
            ? {
                ...old,
                uid: update.change.uid,
                remark:
                  old.remark
                    ?.replace('用户指定使用站内临时UID，后续确认FM UID后替换。', '')
                    .trim() || null
              }
            : old
        );
      }
      assert.equal(
        await tx.club.count(),
        beforeClubs.length + additions.filter((row) => !row.existing).length
      );
      const expectedPlayers = beforePlayers.map((player) => {
        const update = updates.find(
          (row) => row.club.id === player.clubId && row.change.oldUid === player.clubUid
        );
        return update ? { ...player, clubUid: update.change.uid } : player;
      });
      assert.deepEqual(
        (await tx.player.findMany({ orderBy: { id: 'asc' } })).map((row) => ({
          ...row,
          updatedAt: null
        })),
        expectedPlayers.map((row) => ({ ...row, updatedAt: null }))
      );
      console.log('边界核验通过：保留六队记录ID与已有荣誉，未新增赛事或球员奖杯。');
    },
    { timeout: 60000 }
  );
}

void runSeed(prisma, main);
