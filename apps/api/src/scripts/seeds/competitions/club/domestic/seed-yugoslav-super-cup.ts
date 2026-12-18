import assert from 'node:assert/strict';
import {
  CompetitionScopeType,
  CompetitionTargetType,
  LifecycleStatus,
  PrismaClient,
  type Prisma
} from '@prisma/client';
import { runCompetitionPatchSeed, runSeed } from '../../../../helpers/competition-seed.js';
import {
  YUGOSLAV_SUPER_CUP_CLUBS as clubs,
  YUGOSLAV_SUPER_CUP_CODE as code,
  YUGOSLAV_SUPER_CUP_EXPECTED_COUNTS as expectedCounts,
  YUGOSLAV_SUPER_CUP_METADATA as metadata,
  YUGOSLAV_SUPER_CUP_PATCHES as patches,
  YUGOSLAV_SUPER_CUP_URL as url
} from '../../../../data/competition-results/club/domestic/yugoslav-super-cup.js';

const prisma = new PrismaClient();
const expected = { editions: 3, standings: 6 };
const placements = ['CHAMPION', 'RUNNER_UP'];
const profile = {
  name: '南斯拉夫超级杯',
  englishName: 'Yugoslav Super Cup',
  shortName: '南超杯',
  alias: 'Superkup Jugoslavije、南斯拉夫超级冠军赛',
  externalUrl: url,
  targetType: CompetitionTargetType.CLUB,
  scopeType: CompetitionScopeType.COUNTRY,
  category: '国内',
  level: '三级',
  format: '杯赛',
  lifecycleStatus: LifecycleStatus.DISCONTINUED,
  description:
    '南斯拉夫俱乐部超级杯历史赛事，仅举办1969、1971、1989三届。因尚无已核足协正式认可依据，按项目口径仅展示，不计俱乐部荣誉统计和积分。',
  dataComplete: true,
  dataUpdatedAt: new Date(`${metadata.lastVerifiedAt}T00:00:00.000Z`),
  dataRemark: metadata.notes!.join(' '),
  enabled: true,
  includeInStats: false,
  sortOrder: 5860
};

function validateCounts(rows: Array<{ placement: string; clubName?: string }>) {
  assert.equal(patches.length, expected.editions);
  assert.deepEqual(
    patches.map((row) => row.name),
    ['1969', '1971', '1989']
  );
  assert.equal(rows.length, expected.standings);
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [3, 3]
  );
  assert.deepEqual(
    Object.fromEntries(
      clubs.map((club) => [
        club.name,
        placements.map(
          (placement) =>
            rows.filter((row) => row.clubName === club.name && row.placement === placement).length
        )
      ])
    ),
    expectedCounts
  );
}

async function preflight(db: Prisma.TransactionClient) {
  const federation = await db.confederation.findFirstOrThrow({ where: { code: 'UEFA' } });
  const countries = await db.country.findMany({
    where: { OR: [{ uid: '586' }, { name: '南斯拉夫' }] }
  });
  assert.equal(countries.length, 1, '南斯拉夫历史国家缺失或UID/名称冲突');
  const country = countries[0];
  assert.equal(country.uid, '586');
  assert.equal(country.name, '南斯拉夫');
  assert.equal(country.isHistorical, true);
  assert.equal(country.federationId, federation.id);
  for (const club of clubs) {
    const matches = await db.club.findMany({
      where: { OR: [{ uid: club.uid }, { name: club.name }] },
      include: { countryRef: true }
    });
    assert.equal(matches.length, 1, `${club.name}缺失或UID/名称冲突`);
    assert.equal(matches[0].uid, club.uid);
    assert.equal(matches[0].name, club.name);
    assert.equal(matches[0].countryRef?.name, club.countryName);
    assert.equal(matches[0].federationId, federation.id);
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
    include: { editions: { include: { standings: { include: { club: true } } } } }
  });
  assert.ok(competitions.length <= 1, '存在重复或同义南斯拉夫超级杯赛事');
  const existing = competitions[0];
  if (existing) {
    assert.equal(existing.code, code);
    assert.equal(existing.includeInStats, false, '既有赛事统计范围不同，停止自动更改');
    for (const edition of existing.editions) {
      const source = patches.find((row) => row.name === edition.name);
      assert.ok(source, `存在非来源届次${edition.name}`);
      for (const standing of edition.standings)
        assert.ok(
          source.standings.some(
            (row) => row.placement === standing.placement && row.clubName === standing.club?.name
          ),
          `${edition.name}已有名次冲突`
        );
    }
    await runCompetitionPatchSeed({
      prisma: db as PrismaClient,
      patches,
      expected,
      validateOnly: true,
      completedMessage: ''
    });
  }
  return { country, federation, existing };
}

async function verify(db: Prisma.TransactionClient) {
  const { country, federation } = await preflight(db);
  const competition = await db.competition.findUniqueOrThrow({
    where: { code },
    include: {
      scopeCountries: true,
      scopeConfederations: true,
      editions: { include: { standings: { include: { club: true } } } }
    }
  });
  for (const key of Object.keys(profile) as Array<keyof typeof profile>)
    assert.deepEqual(competition[key], profile[key], key);
  assert.equal(competition.countryId, country.id);
  assert.equal(competition.confederationId, federation.id);
  assert.deepEqual(
    competition.scopeCountries.map((row) => row.countryId),
    [country.id]
  );
  assert.equal(competition.scopeConfederations.length, 0);
  assert.equal(competition.editions.length, 3);
  validateCounts(
    competition.editions.flatMap((edition) =>
      edition.standings.map((row) => ({ placement: row.placement, clubName: row.club?.name }))
    )
  );
  for (const source of patches) {
    const edition = competition.editions.find((row) => row.name === source.name);
    assert.ok(edition, `缺少届次${source.name}`);
    assert.equal(edition.year, source.year);
    assert.equal(edition.season, source.season);
    assert.equal(edition.quantity, 2);
    assert.equal(edition.standingMode, 'FINAL_ONLY');
    assert.equal(edition.remark, source.remark);
    assert.deepEqual(
      edition.standings.map((row) => [row.placement, row.club?.name]).sort(),
      source.standings.map((row) => [row.placement, row.clubName]).sort()
    );
  }
  console.log('回读通过：三届六条仅展示成绩，统计关闭，比赛比分及年份准确。');
}

async function main() {
  validateCounts(patches.flatMap((row) => row.standings));
  if (process.argv.includes('--verify-only')) return verify(prisma);
  await prisma.$transaction(
    async (tx) => {
      const { country, federation, existing } = await preflight(tx);
      if (process.argv.includes('--validate-only')) {
        console.log(`预检通过：3届6条，五队关联一致，已有赛事${existing ? 1 : 0}项，统计关闭。`);
        return;
      }
      const before = {
        clubs: await tx.club.findMany({ orderBy: { id: 'asc' } }),
        countries: await tx.country.findMany({ orderBy: { id: 'asc' } }),
        clubStandings: await tx.competitionStanding.findMany({
          where: { clubId: { not: null } },
          orderBy: { id: 'asc' }
        }),
        playerHonors: await tx.playerTeamHonor.findMany({ orderBy: { id: 'asc' } })
      };
      const competition = await tx.competition.upsert({
        where: { code },
        create: { code, ...profile, countryId: country.id, confederationId: federation.id },
        update: { ...profile, countryId: country.id, confederationId: federation.id }
      });
      await tx.competitionScopeCountry.upsert({
        where: {
          competitionId_countryId: { competitionId: competition.id, countryId: country.id }
        },
        create: { competitionId: competition.id, countryId: country.id },
        update: {}
      });
      await runCompetitionPatchSeed({
        prisma: tx as PrismaClient,
        patches,
        expected,
        completedMessage: '南斯拉夫超级杯3届6条仅展示成绩录入完成。'
      });
      await verify(tx);
      assert.deepEqual(
        await tx.club.findMany({ orderBy: { id: 'asc' } }),
        before.clubs,
        '不得修改球队资料或统计字段'
      );
      assert.deepEqual(
        await tx.country.findMany({ orderBy: { id: 'asc' } }),
        before.countries,
        '不得修改国家'
      );
      const currentStandings = await tx.competitionStanding.findMany({
        where: { id: { in: before.clubStandings.map((row) => row.id) } },
        orderBy: { id: 'asc' }
      });
      assert.deepEqual(currentStandings, before.clubStandings, '不得修改既有球队名次');
      assert.deepEqual(
        await tx.playerTeamHonor.findMany({ orderBy: { id: 'asc' } }),
        before.playerHonors,
        '不得自动关联球员奖杯'
      );
      console.log('边界核验通过：赛事仅展示，俱乐部统计和既有荣誉保持不变。');
    },
    { timeout: 60000 }
  );
}

void runSeed(prisma, main);
