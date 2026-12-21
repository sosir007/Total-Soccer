import assert from 'node:assert/strict';
import { PrismaClient, type Prisma } from '@prisma/client';
import { MANUAL_CLUB_SEEDS } from './data/manual-club-seeds.js';
import {
  buildMitropaCupStandings,
  MITROPA_CUP_METADATA,
  MITROPA_CUP_RESULTS
} from './data/competition-results/club/confederation/mitropa-cup.js';
import {
  CZECH_FIRST_LEAGUE_METADATA,
  CZECH_FIRST_LEAGUE_PATCHES
} from './data/competition-results/club/domestic/czech-first-league.js';
import {
  CZECH_SECOND_LEAGUE_METADATA,
  CZECH_SECOND_LEAGUE_PATCHES
} from './data/competition-results/club/domestic/czech-second-league.js';
import {
  CZECH_CUP_METADATA,
  CZECH_CUP_PATCHES
} from './data/competition-results/club/domestic/czech-cup.js';
import {
  CZECH_SUPER_CUP_METADATA,
  CZECH_SUPER_CUP_PATCHES
} from './data/competition-results/club/domestic/czech-super-cup.js';
import {
  CZECHOSLOVAK_FIRST_LEAGUE_METADATA,
  CZECHOSLOVAK_FIRST_LEAGUE_PATCHES
} from './data/competition-results/club/domestic/czechoslovak-first-league.js';
import {
  CZECHOSLOVAK_CUP_METADATA,
  CZECHOSLOVAK_CUP_PATCHES
} from './data/competition-results/club/domestic/czechoslovak-cup.js';
import {
  runCompetitionPatchSeed,
  runSeed,
  type SeedCompetitionPatch
} from './helpers/competition-seed.js';

const prisma = new PrismaClient();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const uids = ['1300301', '468', '136156', '1300309', '465', '131288', '473', '466', '478'];
const profiles = uids.map((uid) => {
  const profile = MANUAL_CLUB_SEEDS.find((club) => club.uid === uid);
  assert.ok(profile, `缺少俱乐部种子${uid}`);
  return profile;
});
const mitropaPatches: SeedCompetitionPatch[] = MITROPA_CUP_RESULTS.filter((row) =>
  ['1969', '1988-89'].includes(row.name)
).map((row) => ({
  competitionCode: 'MITROPA_CUP',
  ...row,
  standings: buildMitropaCupStandings(row)
}));
const batches = [
  {
    metadata: CZECH_FIRST_LEAGUE_METADATA,
    patches: CZECH_FIRST_LEAGUE_PATCHES,
    complete: true,
    total: 99
  },
  {
    metadata: CZECH_SECOND_LEAGUE_METADATA,
    patches: CZECH_SECOND_LEAGUE_PATCHES,
    complete: false,
    total: 24
  },
  { metadata: CZECH_CUP_METADATA, patches: CZECH_CUP_PATCHES, complete: false, total: 58 },
  {
    metadata: CZECH_SUPER_CUP_METADATA,
    patches: CZECH_SUPER_CUP_PATCHES,
    complete: true,
    total: 12
  },
  {
    metadata: CZECHOSLOVAK_FIRST_LEAGUE_METADATA,
    patches: CZECHOSLOVAK_FIRST_LEAGUE_PATCHES,
    complete: false,
    total: 143
  },
  {
    metadata: CZECHOSLOVAK_CUP_METADATA,
    patches: CZECHOSLOVAK_CUP_PATCHES,
    complete: false,
    total: 42
  },
  { metadata: MITROPA_CUP_METADATA, patches: mitropaPatches, complete: false, total: 3 }
];

async function verify(db: Prisma.TransactionClient) {
  for (const profile of profiles) {
    const rows = await db.club.findMany({
      where: { OR: [{ uid: profile.uid }, { name: profile.name }] },
      include: { countryRef: true, federationRef: true }
    });
    assert.equal(rows.length, 1, `${profile.name}重复或缺失`);
    assert.equal(rows[0].uid, profile.uid);
    assert.equal(rows[0].name, profile.name);
    assert.equal(rows[0].alias, profile.alias);
    assert.equal(rows[0].exists, profile.exists);
    assert.equal(rows[0].countryRef?.uid, '763');
    assert.equal(rows[0].federationRef?.code, 'UEFA');
  }
  // 旧编号已由普日布拉姆迁出，可被其他俱乐部使用，不能再断言全库无人使用。
  assert.equal(await db.club.count({ where: { uid: '9000000005', name: '普日布拉姆' } }), 0);
  for (const batch of batches) {
    const competition = await db.competition.findUniqueOrThrow({
      where: { code: batch.metadata.competitionCode },
      include: { editions: { include: { standings: { include: { club: true } } } } }
    });
    assert.equal(competition.dataComplete, batch.complete);
    assert.equal(competition.dataRemark, batch.metadata.notes!.join(' '));
    if (competition.code !== 'MITROPA_CUP') {
      assert.equal(competition.editions.length, batch.patches.length);
    }
    let count = 0;
    for (const source of batch.patches) {
      const edition = competition.editions.find((row) => row.name === source.name)!;
      assert.ok(edition, `${competition.code}缺少${source.name}`);
      assert.equal(edition.standingMode, source.standingMode);
      assert.equal(edition.remark, source.remark);
      assert.equal(edition.externalUrl, source.externalUrl);
      const actual = edition.standings.map((row) => [
        row.placement,
        row.standingOrder,
        row.club?.name,
        row.remark
      ]);
      const expected = source.standings.map((row) => [
        row.placement,
        row.standingOrder ?? 0,
        row.clubName,
        row.remark ?? null
      ]);
      assert.deepEqual(actual.sort(), expected.sort(), `${competition.code} ${source.name}`);
      assert.equal(
        new Set(edition.standings.map((row) => row.placement)).size,
        edition.standings.length
      );
      count += edition.standings.length;
    }
    assert.equal(count, batch.total, competition.code);
    console.log(
      `${competition.code}: ${batch.patches.length}届 / ${count}条核对通过，完整=${batch.complete}`
    );
  }
}

async function main() {
  if (verifyOnly) return verify(prisma);
  await prisma.$transaction(
    async (tx) => {
      const country = await tx.country.findFirstOrThrow({
        where: { uid: '763', name: '捷克' },
        include: { federationRef: true }
      });
      assert.equal(country.federationRef?.code, 'UEFA');
      const existing = new Map<string, string>();
      for (const profile of profiles) {
        const matches = await tx.club.findMany({
          where: {
            OR: [{ uid: profile.uid }, { name: profile.name }, { externalUrl: profile.externalUrl }]
          }
        });
        assert.ok(matches.length <= 1, `${profile.name}存在UID或名称冲突`);
        if (!matches.length) continue;
        const club = matches[0];
        assert.equal(club.name, profile.name);
        assert.equal(club.countryId, country.id);
        assert.ok(
          club.uid === profile.uid || (profile.uid === '131288' && club.uid === '9000000005')
        );
        existing.set(profile.name, club.id);
      }
      const before = {
        clubs: await tx.club.count(),
        editions: await tx.competitionEdition.count(),
        competitions: await tx.competition.count(),
        standings: await tx.competitionStanding.findMany({
          select: {
            id: true,
            editionId: true,
            placement: true,
            standingOrder: true,
            clubId: true,
            countryId: true,
            remark: true
          },
          orderBy: { id: 'asc' }
        }),
        playerHonors: await tx.playerTeamHonor.findMany({ orderBy: { id: 'asc' } })
      };
      // 预检所有已有届次，拒绝重建赛事、覆盖其他球队名次或改动赛制。
      let missingStandings = 0;
      for (const batch of batches) {
        assert.equal(batch.patches.flatMap((row) => row.standings).length, batch.total);
        for (const source of batch.patches) {
          const edition = await tx.competitionEdition.findFirstOrThrow({
            where: { competition: { code: source.competitionCode }, name: source.name },
            include: { standings: { include: { club: true } } }
          });
          assert.equal(edition.standingMode, source.standingMode);
          for (const row of edition.standings) {
            const match = source.standings.find(
              (item) =>
                item.placement === row.placement && (item.standingOrder ?? 0) === row.standingOrder
            );
            assert.ok(
              match && match.clubName === row.club?.name,
              `${source.competitionCode} ${source.name}已有名次冲突`
            );
            assert.equal(row.countryId, null);
            assert.equal(row.remark, match.remark ?? null);
          }
          missingStandings += source.standings.length - edition.standings.length;
        }
      }
      console.log(
        `预检通过：新增${profiles.length - existing.size}队，更新${existing.size}队，补${missingStandings}条名次。`
      );
      if (validateOnly) return;
      for (const profile of profiles) {
        const id = existing.get(profile.name);
        if (id) {
          await tx.club.update({
            where: { id },
            data: { uid: profile.uid, alias: profile.alias, remark: profile.remark }
          });
          if (profile.uid === '131288') {
            await tx.player.updateMany({
              where: { clubId: id, clubUid: '9000000005' },
              data: { clubUid: profile.uid }
            });
          }
        } else {
          await tx.club.create({
            data: {
              importKey: `manual-club:${profile.uid}`,
              uid: profile.uid,
              name: profile.name,
              englishName: profile.englishName,
              shortName: profile.shortName,
              formerName: profile.formerName,
              alias: profile.alias,
              externalUrl: profile.externalUrl,
              remark: profile.remark,
              exists: profile.exists,
              visibleInCatalog: false,
              countryId: country.id,
              countryUid: country.uid,
              country: country.name,
              federationId: country.federationRef!.id,
              federation: country.federationRef!.name
            }
          });
        }
      }
      for (const batch of batches) {
        await runCompetitionPatchSeed({
          prisma: tx as PrismaClient,
          patches: batch.patches,
          expected: { editions: batch.patches.length, standings: batch.total },
          completedMessage: ''
        });
        await tx.competition.update({
          where: { code: batch.metadata.competitionCode },
          data: {
            dataComplete: batch.complete,
            dataUpdatedAt: new Date('2026-12-17T00:00:00.000Z'),
            dataRemark: batch.metadata.notes!.join(' ')
          }
        });
      }
      await verify(tx);
      assert.equal(await tx.club.count(), before.clubs + profiles.length - existing.size);
      assert.equal(await tx.competition.count(), before.competitions);
      assert.equal(await tx.competitionEdition.count(), before.editions);
      assert.equal(
        await tx.competitionStanding.count(),
        before.standings.length + missingStandings
      );
      assert.deepEqual(
        await tx.competitionStanding.findMany({
          where: { id: { in: before.standings.map((row) => row.id) } },
          select: {
            id: true,
            editionId: true,
            placement: true,
            standingOrder: true,
            clubId: true,
            countryId: true,
            remark: true
          },
          orderBy: { id: 'asc' }
        }),
        before.standings,
        '已有名次ID、球队和备注必须保留'
      );
      assert.deepEqual(
        await tx.playerTeamHonor.findMany({ orderBy: { id: 'asc' } }),
        before.playerHonors,
        '球员奖杯关联必须保留'
      );
      console.log('录入完成：UID及别名已更新，原有名次和球员奖杯关联全部保留。');
    },
    { timeout: 60000 }
  );
}

void runSeed(prisma, main);
