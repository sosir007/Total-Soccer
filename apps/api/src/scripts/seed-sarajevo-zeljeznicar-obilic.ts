import assert from 'node:assert/strict';
import { PrismaClient, type Prisma } from '@prisma/client';
import { MANUAL_CLUB_SEEDS } from './data/manual-club-seeds.js';
import {
  YUGOSLAV_FIRST_LEAGUE_METADATA,
  YUGOSLAV_FIRST_LEAGUE_PATCHES
} from './data/competition-results/club/domestic/yugoslav-first-league.js';
import {
  SERBIA_MONTENEGRO_FIRST_LEAGUE_METADATA,
  SERBIA_MONTENEGRO_FIRST_LEAGUE_PATCHES
} from './data/competition-results/club/domestic/serbia-montenegro-first-league.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaClient();
const clubs = ['1300153', '1300156', '3503604'].map((uid) => {
  const club = MANUAL_CLUB_SEEDS.find((row) => row.uid === uid);
  assert.ok(club, `缺少手动俱乐部定义${uid}`);
  return club;
});
const datasets = [
  { metadata: YUGOSLAV_FIRST_LEAGUE_METADATA, patches: YUGOSLAV_FIRST_LEAGUE_PATCHES, total: 136 },
  {
    metadata: SERBIA_MONTENEGRO_FIRST_LEAGUE_METADATA,
    patches: SERBIA_MONTENEGRO_FIRST_LEAGUE_PATCHES,
    total: 37
  }
];
const patches = datasets.flatMap((dataset) =>
  dataset.patches.flatMap((patch) => {
    const standings = patch.standings.filter((row) =>
      clubs.some((club) => club.name === row.clubName)
    );
    return standings.length ? [{ ...patch, standings }] : [];
  })
);
assert.equal(patches.length, 12);
assert.equal(patches.flatMap((patch) => patch.standings).length, 12);

async function preflight(db: Prisma.TransactionClient) {
  const federation = await db.confederation.findFirstOrThrow({ where: { code: 'UEFA' } });
  const countries = await db.country.findMany({
    where: { name: { in: clubs.map((club) => club.countryName) } }
  });
  const countryMap = new Map(countries.map((country) => [country.name, country]));
  for (const club of clubs) {
    const country = countryMap.get(club.countryName);
    assert.ok(country, `${club.name}国家缺失`);
    assert.equal(country.uid, club.countryName === '塞尔维亚' ? '802' : '759');
    assert.equal(country.isHistorical, false);
    assert.equal(country.federationId, federation.id);
    const matches = await db.club.findMany({
      where: { OR: [{ uid: club.uid }, { name: club.name }, { englishName: club.englishName }] }
    });
    assert.ok(matches.length <= 1, `${club.name}重复或UID/名称冲突`);
    if (matches[0]) {
      assert.equal(matches[0].uid, club.uid);
      assert.equal(matches[0].name, club.name);
      assert.equal(matches[0].countryId, country.id);
      assert.equal(matches[0].federationId, federation.id);
    }
  }
  for (const dataset of datasets) {
    const competition = await db.competition.findUniqueOrThrow({
      where: { code: dataset.metadata.competitionCode },
      include: { editions: { include: { standings: { include: { club: true } } } } }
    });
    assert.equal(competition.targetType, 'CLUB');
    assert.equal(competition.editions.length, dataset.patches.length);
    for (const edition of competition.editions) {
      const source = dataset.patches.find((patch) => patch.name === edition.name);
      assert.ok(source, `${competition.name}存在非来源赛季${edition.name}`);
      for (const key of [
        'year',
        'season',
        'standingMode',
        'championShare',
        'championGroupKey'
      ] as const)
        assert.equal(edition[key], source[key], `${edition.name}:${key}`);
      for (const standing of edition.standings) {
        assert.equal(standing.standingOrder, 0);
        assert.equal(standing.countryId, null);
        assert.ok(
          source.standings.some(
            (row) => row.placement === standing.placement && row.clubName === standing.club?.name
          ),
          `${competition.name} ${edition.name}已有名次冲突`
        );
      }
      for (const placement of ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'])
        assert.ok(
          edition.standings.filter((row) => row.placement === placement).length <= 1,
          `${edition.name}名次重复`
        );
    }
  }
  return { federation, countryMap };
}

async function verify(db: Prisma.TransactionClient) {
  await preflight(db);
  for (const dataset of datasets) {
    const competition = await db.competition.findUniqueOrThrow({
      where: { code: dataset.metadata.competitionCode },
      include: { editions: { include: { standings: { include: { club: true } } } } }
    });
    assert.equal(
      competition.editions.flatMap((edition) => edition.standings).length,
      dataset.total
    );
    assert.equal(competition.dataRemark, dataset.metadata.notes!.join(' '));
    assert.equal(
      competition.dataUpdatedAt?.toISOString().slice(0, 10),
      dataset.metadata.lastVerifiedAt
    );
    for (const source of dataset.patches) {
      const edition = competition.editions.find((row) => row.name === source.name)!;
      assert.deepEqual(
        edition.standings.map((row) => [row.placement, row.club?.name]).sort(),
        source.standings.map((row) => [row.placement, row.clubName]).sort()
      );
    }
  }
  for (const patch of patches) {
    const edition = await db.competitionEdition.findFirstOrThrow({
      where: { competition: { code: patch.competitionCode }, name: patch.name },
      include: { standings: { include: { club: true } } }
    });
    assert.equal(edition.remark, patch.remark);
    for (const row of patch.standings)
      assert.equal(
        edition.standings.filter(
          (standing) => standing.placement === row.placement && standing.club?.name === row.clubName
        ).length,
        1
      );
  }
  for (const club of clubs) {
    const current = await db.club.findFirstOrThrow({ where: { uid: club.uid } });
    assert.equal(
      await db.competitionStanding.count({
        where: {
          clubId: current.id,
          edition: {
            competition: {
              code: { in: datasets.map((dataset) => dataset.metadata.competitionCode) }
            }
          }
        }
      }),
      4
    );
  }
  console.log('回读通过：三家俱乐部各4条、共12条荣誉；南甲136条、塞黑甲37条。');
}

async function main() {
  if (process.argv.includes('--verify-only')) return verify(prisma);
  await prisma.$transaction(
    async (tx) => {
      const { federation, countryMap } = await preflight(tx);
      if (process.argv.includes('--validate-only')) {
        console.log('预检通过：三家俱乐部及12条名次无冲突，仅补已有赛事。');
        return;
      }
      const beforeClubs = await tx.club.findMany({ orderBy: { id: 'asc' } });
      const beforeStandings = await tx.competitionStanding.findMany({ orderBy: { id: 'asc' } });
      let createdClubs = 0;
      let createdStandings = 0;
      for (const club of clubs) {
        if (await tx.club.findFirst({ where: { uid: club.uid } })) continue;
        const country = countryMap.get(club.countryName)!;
        await tx.club.create({
          data: {
            importKey: `manual-club:${club.uid}`,
            uid: club.uid,
            name: club.name,
            englishName: club.englishName,
            shortName: club.shortName,
            alias: club.alias,
            externalUrl: club.externalUrl,
            exists: club.exists ?? true,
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
      for (const patch of patches) {
        const edition = await tx.competitionEdition.findFirstOrThrow({
          where: { competition: { code: patch.competitionCode }, name: patch.name }
        });
        for (const standing of patch.standings) {
          const club = await tx.club.findFirstOrThrow({ where: { name: standing.clubName } });
          const current = await tx.competitionStanding.findFirst({
            where: { editionId: edition.id, placement: standing.placement, standingOrder: 0 }
          });
          if (current) {
            assert.equal(current.clubId, club.id);
            continue;
          }
          await tx.competitionStanding.create({
            data: {
              editionId: edition.id,
              placement: standing.placement,
              standingOrder: 0,
              clubId: club.id,
              remark: standing.remark
            }
          });
          createdStandings += 1;
        }
        if (edition.remark !== patch.remark)
          await tx.competitionEdition.update({
            where: { id: edition.id },
            data: { remark: patch.remark }
          });
      }
      for (const dataset of datasets) {
        const current = await tx.competition.findUniqueOrThrow({
          where: { code: dataset.metadata.competitionCode }
        });
        const dataRemark = dataset.metadata.notes!.join(' ');
        const dataUpdatedAt = new Date(`${dataset.metadata.lastVerifiedAt}T00:00:00.000Z`);
        if (
          current.dataRemark !== dataRemark ||
          current.dataUpdatedAt?.getTime() !== dataUpdatedAt.getTime()
        )
          await tx.competition.update({
            where: { id: current.id },
            data: { dataRemark, dataUpdatedAt }
          });
      }
      await verify(tx);
      assert.deepEqual(
        await tx.club.findMany({
          where: { id: { in: beforeClubs.map((row) => row.id) } },
          orderBy: { id: 'asc' }
        }),
        beforeClubs,
        '不得修改既有俱乐部'
      );
      assert.deepEqual(
        await tx.competitionStanding.findMany({
          where: { id: { in: beforeStandings.map((row) => row.id) } },
          orderBy: { id: 'asc' }
        }),
        beforeStandings,
        '不得修改既有名次或其ID'
      );
      console.log(`本次新增俱乐部${createdClubs}家，新增荣誉${createdStandings}条。`);
    },
    { timeout: 60000, isolationLevel: 'Serializable' }
  );
}

void runSeed(prisma, main);
