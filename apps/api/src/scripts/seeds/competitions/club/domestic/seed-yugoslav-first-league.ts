import assert from 'node:assert/strict';
import {
  CompetitionScopeType,
  CompetitionTargetType,
  LifecycleStatus,
  PrismaClient,
  type Prisma
} from '@prisma/client';
import { runCompetitionPatchSeed, runSeed } from '../../../../helpers/competition-seed.js';
import { MANUAL_CLUB_SEEDS } from '../../../../data/manual-club-seeds.js';
import {
  YUGOSLAV_FIRST_LEAGUE_CLUBS as clubs,
  YUGOSLAV_FIRST_LEAGUE_CODE as code,
  YUGOSLAV_FIRST_LEAGUE_EXPECTED_COUNTS as expectedCounts,
  YUGOSLAV_FIRST_LEAGUE_METADATA as metadata,
  YUGOSLAV_FIRST_LEAGUE_PATCHES as patches,
  YUGOSLAV_FIRST_LEAGUE_URL as url
} from '../../../../data/competition-results/club/domestic/yugoslav-first-league.js';

const prisma = new PrismaClient();
const expected = { editions: 63, standings: 128 };
const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];
const newClubs = ['1957'].map((uid) => {
  const club = MANUAL_CLUB_SEEDS.find((row) => row.uid === uid);
  assert.ok(club);
  return club;
});
const profile = {
  name: '南斯拉夫足球甲级联赛',
  englishName: 'Yugoslav First League',
  shortName: '南甲',
  alias: '南斯拉夫甲级联赛、南斯拉夫足球锦标赛、Prva savezna liga、Prva liga',
  externalUrl: url,
  targetType: CompetitionTargetType.CLUB,
  scopeType: CompetitionScopeType.COUNTRY,
  category: '国内',
  level: '一级',
  format: '联赛',
  lifecycleStatus: LifecycleStatus.DISCONTINUED,
  description:
    '1923至1991-92的南斯拉夫顶级足球赛事，含战前全国锦标赛17届及战后联赛46届。1945代表队锦标赛、1945-46地区冠军及1992-93起南联盟联赛独立；1985-86、1986-87按最终裁定，战前萨格勒布市民荣誉不并入现代迪纳摩。',
  dataComplete: false,
  dataUpdatedAt: new Date(`${metadata.lastVerifiedAt}T00:00:00.000Z`),
  dataRemark: metadata.notes!.join(' '),
  enabled: true,
  includeInStats: true,
  sortOrder: 5860
};

function validateCounts(rows: Array<{ placement: string; clubName?: string }>) {
  assert.equal(patches.length, expected.editions);
  assert.equal(new Set(patches.map((row) => row.name)).size, expected.editions);
  assert.equal(rows.length, expected.standings);
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [45, 46, 37]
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
  const country = await db.country.findFirstOrThrow({ where: { uid: '586', name: '南斯拉夫' } });
  assert.equal(country.isHistorical, true);
  const clubCountry = await db.country.findFirstOrThrow({
    where: { uid: '802', name: '塞尔维亚' }
  });
  const federation = await db.confederation.findFirstOrThrow({ where: { code: 'UEFA' } });
  assert.equal(country.federationId, federation.id);
  assert.equal(clubCountry.federationId, federation.id);
  const rule = await db.honorRule.findUniqueOrThrow({
    where: { code: 'CLUB_DOMESTIC_LEVEL_1_LEAGUE' },
    include: { coefficients: true }
  });
  assert.deepEqual(
    [
      rule.targetType,
      rule.category,
      rule.level,
      rule.format,
      rule.scopeType,
      rule.placementScope,
      rule.conversionType,
      rule.enabled
    ],
    ['CLUB', '国内', '一级', '联赛', 'COUNTRY', 'LEAGUE_TOP_THREE', 'NONE', true]
  );
  assert.deepEqual(
    [
      rule.championScore,
      rule.runnerUpScore,
      rule.thirdPlaceScore,
      rule.coefficient,
      rule.qualityCoefficient
    ],
    [8, 3.2, 2, 1, 0.5]
  );
  assert.ok(
    !rule.coefficients.some(
      (row) => row.countryId === country.id || row.confederationId === federation.id
    ),
    '南斯拉夫或欧足联有专属系数，须先核对'
  );
  let missingClubs = 0;
  for (const club of clubs) {
    const matches = await db.club.findMany({
      where: {
        OR: [
          { uid: club.uid },
          { name: club.name },
          ...(newClubs.find((row) => row.uid === club.uid)
            ? [{ englishName: newClubs.find((row) => row.uid === club.uid)!.englishName }]
            : [])
        ]
      },
      include: { countryRef: true }
    });
    assert.ok(matches.length <= 1, `${club.name}重复或UID冲突`);
    const existing = matches[0];
    if (!existing) {
      assert.ok(
        newClubs.some((row) => row.uid === club.uid),
        `既有球队${club.name}缺失`
      );
      missingClubs += 1;
      continue;
    }
    assert.equal(existing.uid, club.uid, `${club.name}UID冲突`);
    assert.equal(existing.name, club.name);
    assert.equal(existing.countryRef?.name, club.countryName, `${club.name}国家关联冲突`);
    assert.equal(existing.federationId, federation.id);
  }
  const competitions = await db.competition.findMany({
    where: {
      OR: [
        { code },
        { name: profile.name },
        { name: '南斯拉夫甲级联赛' },
        { englishName: profile.englishName },
        { externalUrl: url }
      ]
    },
    include: { editions: { include: { standings: { include: { club: true } } } } }
  });
  assert.ok(competitions.length <= 1, '存在同义或重复南甲赛事');
  const existing = competitions[0];
  if (existing) {
    assert.equal(existing.code, code);
    for (const edition of existing.editions) {
      const source = patches.find((row) => row.name === edition.name);
      assert.ok(source, `已有非本批赛季${edition.name}`);
      for (const row of edition.standings)
        assert.ok(
          source.standings.some(
            (standing) =>
              standing.placement === row.placement &&
              standing.clubName === row.club?.name &&
              (standing.standingOrder ?? 0) === row.standingOrder
          ),
          `${edition.name}已有名次冲突`
        );
    }
  }
  if (existing)
    await runCompetitionPatchSeed({
      prisma: db as PrismaClient,
      patches,
      expected,
      validateOnly: true,
      completedMessage: ''
    });
  return { country, clubCountry, federation, existing, missingClubs };
}

async function verify(db: Prisma.TransactionClient) {
  const { country, clubCountry } = await preflight(db);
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
  assert.equal(competition.confederationId, country.federationId);
  assert.deepEqual(
    competition.scopeCountries.map((row) => row.countryId),
    [country.id]
  );
  assert.equal(competition.scopeConfederations.length, 0);
  assert.equal(competition.editions.length, expected.editions);
  validateCounts(
    competition.editions.flatMap((edition) =>
      edition.standings.map((row) => ({ placement: row.placement, clubName: row.club?.name }))
    )
  );
  for (const source of patches) {
    const edition = competition.editions.find((row) => row.name === source.name);
    assert.ok(edition, `缺少赛季${source.name}`);
    for (const key of [
      'season',
      'year',
      'quantity',
      'host',
      'externalUrl',
      'remark',
      'standingMode',
      'championShare',
      'championGroupKey'
    ] as const)
      assert.equal(edition[key], source[key], `${source.name}:${key}`);
    assert.deepEqual(
      edition.standings.map((row) => [row.placement, row.club?.name, row.remark]).sort(),
      source.standings.map((row) => [row.placement, row.clubName, row.remark]).sort()
    );
    for (const row of edition.standings) {
      assert.equal(row.countryId, null);
      assert.equal(row.standingOrder, 0);
      assert.equal(row.club?.uid, clubs.find((club) => club.name === row.club?.name)?.uid);
    }
  }
  for (const club of newClubs) {
    const row = await db.club.findFirstOrThrow({ where: { uid: club.uid, name: club.name } });
    assert.equal(row.countryUid, '802');
    assert.equal(row.countryId, clubCountry.id);
    assert.equal(row.alias, club.alias);
    assert.equal(row.federationId, clubCountry.federationId);
    assert.equal(row.englishName, club.englishName);
    assert.equal(row.exists, true);
  }
  console.log('回读通过：南甲63届、6队45冠46亚37季共128条，计290.6分；伏伊伏丁那1957为2冠3亚2季。');
}

async function main() {
  validateCounts(patches.flatMap((row) => row.standings));
  if (process.argv.includes('--verify-only')) return verify(prisma);
  await prisma.$transaction(
    async (tx) => {
      const { country, clubCountry, federation, existing, missingClubs } = await preflight(tx);
      if (process.argv.includes('--validate-only')) {
        console.log(
          `预检通过：63届128条，待新增俱乐部${missingClubs}家，既有赛事${existing ? 1 : 0}项。`
        );
        return;
      }
      const before = {
        clubs: await tx.club.findMany({ orderBy: { id: 'asc' } }),
        countries: await tx.country.findMany({ orderBy: { id: 'asc' } }),
        otherCompetitions: await tx.competition.findMany({
          where: { code: { not: code } },
          orderBy: { id: 'asc' }
        }),
        otherEditions: await tx.competitionEdition.findMany({
          where: { competition: { code: { not: code } } },
          orderBy: { id: 'asc' }
        }),
        playerHonors: await tx.playerTeamHonor.findMany({ orderBy: { id: 'asc' } }),
        otherStandings: await tx.competitionStanding.findMany({
          where: { edition: { competition: { code: { not: code } } } },
          orderBy: { id: 'asc' }
        })
      };
      for (const club of newClubs) {
        const data = {
          uid: club.uid,
          name: club.name,
          englishName: club.englishName,
          shortName: club.shortName,
          formerName: club.formerName,
          alias: club.alias,
          externalUrl: club.externalUrl,
          exists: true,
          visibleInCatalog: false,
          countryUid: clubCountry.uid,
          country: clubCountry.name,
          countryId: clubCountry.id,
          federation: federation.name,
          federationId: federation.id
        };
        const current = await tx.club.findFirst({ where: { uid: club.uid } });
        if (!current)
          await tx.club.create({ data: { importKey: `manual-club:${club.uid}`, ...data } });
      }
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
        completedMessage: '南甲63届128条荣誉录入完成。'
      });
      await verify(tx);
      assert.equal(await tx.club.count(), before.clubs.length + missingClubs);
      assert.deepEqual(
        await tx.club.findMany({
          where: { id: { in: before.clubs.map((row) => row.id) } },
          orderBy: { id: 'asc' }
        }),
        before.clubs,
        '不得改动既有球队'
      );
      assert.deepEqual(
        await tx.country.findMany({ orderBy: { id: 'asc' } }),
        before.countries,
        '不得改动国家'
      );
      assert.deepEqual(
        await tx.competition.findMany({ where: { code: { not: code } }, orderBy: { id: 'asc' } }),
        before.otherCompetitions,
        '不得改动其他赛事'
      );
      assert.deepEqual(
        await tx.competitionEdition.findMany({
          where: { competition: { code: { not: code } } },
          orderBy: { id: 'asc' }
        }),
        before.otherEditions,
        '不得改动其他赛事届次'
      );
      assert.deepEqual(
        await tx.playerTeamHonor.findMany({ orderBy: { id: 'asc' } }),
        before.playerHonors,
        '不得自动修改球员奖杯'
      );
      assert.deepEqual(
        await tx.competitionStanding.findMany({
          where: { edition: { competition: { code: { not: code } } } },
          orderBy: { id: 'asc' }
        }),
        before.otherStandings,
        '不得修改其他赛事名次'
      );
      if (existing) {
        const editionIds = existing.editions.map((row) => row.id);
        const standingIds = existing.editions.flatMap((row) =>
          row.standings.map((standing) => standing.id)
        );
        assert.equal(
          await tx.competitionEdition.count({ where: { id: { in: editionIds } } }),
          editionIds.length
        );
        assert.equal(
          await tx.competitionStanding.count({ where: { id: { in: standingIds } } }),
          standingIds.length
        );
      }
      console.log(
        '边界核验通过：只新增指定俱乐部及南甲数据，既有球队、国家、其他赛事及球员奖杯未变。'
      );
    },
    { timeout: 60000 }
  );
}

void runSeed(prisma, main);
