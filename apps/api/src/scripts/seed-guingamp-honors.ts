import assert from 'node:assert/strict';
import { PrismaClient } from '@prisma/client';
import { MANUAL_CLUB_SEEDS } from './data/manual-club-seeds.js';
import {
  FRANCE_CUP_METADATA,
  FRANCE_CUP_PATCHES
} from './data/competition-results/club/domestic/france-cup.js';
import {
  FRANCE_SUPER_CUP_METADATA,
  FRANCE_SUPER_CUP_PATCHES
} from './data/competition-results/club/domestic/france-super-cup.js';
import {
  FRANCE_LIGUE_2_METADATA,
  FRANCE_LIGUE_2_PATCHES
} from './data/competition-results/club/domestic/france-ligue-2.js';
import {
  FRANCE_LEAGUE_CUP_METADATA,
  FRANCE_LEAGUE_CUP_PATCHES
} from './data/competition-results/club/domestic/france-league-cup.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaClient();
const clubSeed = MANUAL_CLUB_SEEDS.find((club) => club.uid === '840')!;
const metadata = [
  FRANCE_CUP_METADATA,
  FRANCE_SUPER_CUP_METADATA,
  FRANCE_LIGUE_2_METADATA,
  FRANCE_LEAGUE_CUP_METADATA
];
const competitionCodes = metadata.map((item) => item.competitionCode);
const patches = [
  ...FRANCE_CUP_PATCHES,
  ...FRANCE_SUPER_CUP_PATCHES,
  ...FRANCE_LIGUE_2_PATCHES,
  ...FRANCE_LEAGUE_CUP_PATCHES
].filter((patch) => patch.standings.some((row) => row.clubName === '甘冈'));

const expectedRows = [
  ['FRANCE_CUP', '1996-97', 'RUNNER_UP'],
  ['FRANCE_CUP', '2008-09', 'CHAMPION'],
  ['FRANCE_CUP', '2013-14', 'CHAMPION'],
  ['FRANCE_SUPER_CUP', '2009', 'RUNNER_UP'],
  ['FRANCE_SUPER_CUP', '2014', 'RUNNER_UP'],
  ['FRANCE_LIGUE_2', '1994-95', 'RUNNER_UP'],
  ['FRANCE_LIGUE_2', '1999-00', 'RUNNER_UP'],
  ['FRANCE_LIGUE_2', '2012-13', 'RUNNER_UP'],
  ['FRANCE_LEAGUE_CUP', '2018-19', 'RUNNER_UP']
];

function validateInput() {
  assert.equal(clubSeed?.name, '甘冈');
  assert.equal(clubSeed.countryName, '法国');
  assert.equal(clubSeed.confederationCode, 'UEFA');
  assert.equal(patches.length, 9);
  assert.deepEqual(
    patches.flatMap((patch) =>
      patch.standings
        .filter((row) => row.clubName === clubSeed.name)
        .map((row) => [patch.competitionCode, patch.name, row.placement])
    ),
    expectedRows
  );
}

async function preflight() {
  const clubs = await prisma.club.findMany({
    where: {
      OR: [
        { uid: clubSeed.uid },
        { name: clubSeed.name },
        { englishName: { contains: 'Guingamp', mode: 'insensitive' } }
      ]
    }
  });
  assert.ok(clubs.length <= 1, '甘冈存在重复实体，停止写入');
  const existing = clubs[0];
  if (existing) {
    assert.equal(existing.uid, clubSeed.uid, 'UID冲突');
    assert.equal(existing.name, clubSeed.name, '名称冲突');
  }
  const countries = await prisma.country.findMany({ where: { uid: '769', name: '法国' } });
  assert.equal(countries.length, 1, '法国国家记录缺失或重复');
  const country = countries[0];
  assert.equal(country.name, clubSeed.countryName);
  const federation = await prisma.confederation.findFirstOrThrow({ where: { code: 'UEFA' } });
  if (existing) {
    assert.equal(existing.countryId, country.id, '国家关联冲突');
    assert.equal(existing.federationId, federation.id, '足联关联冲突');
  }
  const competitions = await prisma.competition.findMany({
    where: { code: { in: competitionCodes } },
    include: { editions: { include: { standings: true } } }
  });
  assert.equal(competitions.length, 4, '四项赛事必须已在库中，本脚本不创建赛事');
  for (const patch of patches) {
    const competition = competitions.find((item) => item.code === patch.competitionCode)!;
    const edition = competition.editions.find((item) => item.name === patch.name);
    assert.ok(edition, `${patch.competitionCode} ${patch.name}届次未建`);
    assert.equal(edition.standingMode, patch.standingMode);
    assert.equal(edition.externalUrl, patch.externalUrl, `${patch.name}来源链接已变化，先核对`);
    const row = patch.standings.find((item) => item.clubName === clubSeed.name)!;
    const matches = edition.standings.filter(
      (item) => item.placement === row.placement && item.standingOrder === (row.standingOrder ?? 0)
    );
    assert.ok(matches.length <= 1, `${patch.name}名次重复`);
    if (matches[0]) {
      assert.equal(matches[0].clubId, existing?.id, `${patch.name}已有其他球队`);
      assert.equal(matches[0].remark, row.remark, `${patch.name}已有备注差异，先核对`);
    }
  }
  return { existing, country, federation, competitions };
}

async function verify() {
  const { existing: club } = await preflight();
  assert.ok(club, '甘冈未入库');
  assert.equal(club.englishName, clubSeed.englishName);
  assert.equal(club.country, '法国');
  assert.equal(club.countryUid, '769');
  assert.equal(club.exists, true);
  const rows = await prisma.competitionStanding.findMany({
    where: { clubId: club.id },
    include: { edition: { include: { competition: true } } }
  });
  assert.equal(rows.length, 9);
  assert.deepEqual(
    rows.map((row) => [row.edition.competition.code, row.edition.name, row.placement]).sort(),
    [...expectedRows].sort()
  );
  for (const patch of patches) {
    const row = rows.find(
      (item) =>
        item.edition.competition.code === patch.competitionCode && item.edition.name === patch.name
    )!;
    assert.equal(row.edition.remark, patch.remark);
    assert.equal(row.edition.externalUrl, patch.externalUrl);
    assert.equal(row.edition.championShare, patch.championShare);
    assert.equal(row.remark, patch.standings.find((item) => item.clubName === club.name)!.remark);
    assert.equal(row.countryId, null);
    assert.equal(row.standingOrder, 0);
  }
  for (const source of metadata) {
    assert.equal(
      rows.find((row) => row.edition.competition.code === source.competitionCode)!.edition
        .competition.dataRemark,
      source.notes!.join(' ')
    );
  }
  console.log('回读通过：甘冈UID840，法国/欧足联，四项已建赛事共2冠7亚9条，来源及缺项备注已同步。');
}

async function main() {
  validateInput();
  if (process.argv.includes('--validate-only')) {
    console.log('静态校验通过：甘冈UID840，法国杯3条、法国超级杯2条、法乙3条、法国联赛杯1条。');
    return;
  }
  if (process.argv.includes('--verify-only')) return verify();
  const { existing, country, federation, competitions } = await preflight();
  if (process.argv.includes('--preflight-only')) {
    console.log('数据库预检通过：UID/名称无冲突，四项赛事九个届次已存在，目标名次无冲突。');
    return;
  }
  const before = {
    clubs: await prisma.club.count(),
    competitions: await prisma.competition.count(),
    editions: await prisma.competitionEdition.count(),
    playerTeamHonors: await prisma.playerTeamHonor.count(),
    standings: await prisma.competitionStanding.findMany({ orderBy: { id: 'asc' } })
  };
  await prisma.$transaction(async (tx) => {
    const club =
      existing ??
      (await tx.club.create({
        data: {
          importKey: `manual-club:${clubSeed.uid}`,
          uid: clubSeed.uid,
          name: clubSeed.name,
          englishName: clubSeed.englishName,
          shortName: clubSeed.shortName,
          alias: clubSeed.alias,
          externalUrl: clubSeed.externalUrl,
          exists: true,
          visibleInCatalog: false,
          countryId: country.id,
          countryUid: country.uid,
          country: country.name,
          federationId: federation.id,
          federation: federation.name
        }
      }));
    for (const patch of patches) {
      const competition = competitions.find((item) => item.code === patch.competitionCode)!;
      const edition = competition.editions.find((item) => item.name === patch.name)!;
      const row = patch.standings.find((item) => item.clubName === club.name)!;
      const current = await tx.competitionStanding.findFirst({
        where: { editionId: edition.id, placement: row.placement, standingOrder: 0 }
      });
      if (current) {
        assert.equal(current.clubId, club.id, `${patch.name}名次在预检后已被占用`);
        assert.equal(current.remark, row.remark, `${patch.name}备注在预检后已变化`);
      } else {
        await tx.competitionStanding.create({
          data: {
            editionId: edition.id,
            placement: row.placement,
            standingOrder: 0,
            clubId: club.id,
            remark: row.remark
          }
        });
      }
      await tx.competitionEdition.update({
        where: { id: edition.id },
        data: { remark: patch.remark }
      });
    }
    for (const source of metadata) {
      await tx.competition.update({
        where: { code: source.competitionCode },
        data: {
          dataRemark: source.notes!.join(' '),
          dataUpdatedAt: new Date('2026-12-10T00:00:00Z')
        }
      });
    }
  });
  await verify();
  assert.equal(await prisma.club.count(), before.clubs + (existing ? 0 : 1));
  assert.equal(await prisma.competition.count(), before.competitions, '不得新增赛事');
  assert.equal(await prisma.competitionEdition.count(), before.editions, '不得新建或重建届次');
  assert.equal(
    await prisma.playerTeamHonor.count(),
    before.playerTeamHonors,
    '不得自动关联球员奖杯'
  );
  assert.deepEqual(
    await prisma.competitionStanding.findMany({
      where: { id: { in: before.standings.map((row) => row.id) } },
      orderBy: { id: 'asc' }
    }),
    before.standings,
    '所有已有名次及ID必须原样保留'
  );
  console.log('写入完成：仅补甘冈俱乐部及缺失荣誉，已有名次ID和其他球队荣誉未改变。');
}

void runSeed(prisma, main);
