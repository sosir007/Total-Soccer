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
  SERBIA_MONTENEGRO_COUNTRY as historicalCountry,
  SERBIA_MONTENEGRO_FIRST_LEAGUE_CLUBS as clubs,
  SERBIA_MONTENEGRO_FIRST_LEAGUE_CODE as code,
  SERBIA_MONTENEGRO_FIRST_LEAGUE_EXPECTED_COUNTS as expectedCounts,
  SERBIA_MONTENEGRO_FIRST_LEAGUE_METADATA as metadata,
  SERBIA_MONTENEGRO_FIRST_LEAGUE_PATCHES as patches,
  SERBIA_MONTENEGRO_FIRST_LEAGUE_URL as url
} from '../../../../data/competition-results/club/domestic/serbia-montenegro-first-league.js';

const prisma = new PrismaClient();
const expected = { editions: 14, standings: 33 };
const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];
const profile = {
  name: '塞尔维亚和黑山甲级联赛',
  englishName: 'First League of Serbia and Montenegro',
  shortName: '塞黑甲',
  alias:
    '南斯拉夫联盟共和国甲级联赛、南联盟甲级联赛、塞尔维亚和黑山超级联赛、First League of FR Yugoslavia、Prva liga Srbije i Crne Gore、Meridian SuperLiga',
  externalUrl: url,
  targetType: CompetitionTargetType.CLUB,
  scopeType: CompetitionScopeType.COUNTRY,
  category: '国内',
  level: '一级',
  format: '联赛',
  lifecycleStatus: LifecycleStatus.DISCONTINUED,
  description:
    '1992-93至2005-06塞尔维亚与黑山共同举办的最高级别足球联赛，共14届。南联盟、2003年改国名后的塞黑甲级及末届塞黑超级联赛连续统计；此前旧南甲与2006-07起两国各自联赛独立。',
  dataComplete: false,
  dataUpdatedAt: new Date(`${metadata.lastVerifiedAt}T00:00:00.000Z`),
  dataRemark: metadata.notes!.join(' '),
  enabled: true,
  includeInStats: true,
  // 历史国家FM UID未知，暂沿用后继国家塞尔维亚802的国内赛事排序段。
  sortOrder: 8020
};

function validateCounts(rows: Array<{ placement: string; clubName?: string }>) {
  assert.equal(patches.length, expected.editions);
  assert.equal(new Set(patches.map((row) => row.name)).size, expected.editions);
  assert.equal(rows.length, expected.standings);
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [13, 13, 7]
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
    where: {
      OR: [
        { importKey: historicalCountry.importKey },
        { name: historicalCountry.name },
        { name: '塞黑' },
        { name: '南斯拉夫联盟共和国' },
        { englishName: historicalCountry.englishName },
        { englishName: 'Federal Republic of Yugoslavia' }
      ]
    }
  });
  assert.ok(countries.length <= 1, '存在重复或同义塞黑历史国家，停止录入');
  const country = countries[0];
  if (country) {
    assert.equal(country.name, historicalCountry.name);
    assert.equal(country.englishName, historicalCountry.englishName);
    assert.equal(country.isHistorical, true);
    assert.equal(country.federationId, federation.id);
  }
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
      (row) => row.confederationId === federation.id || (country && row.countryId === country.id)
    ),
    '塞黑或欧足联存在专属系数，须先核对'
  );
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
        { name: '南斯拉夫联盟共和国甲级联赛' },
        { englishName: profile.englishName },
        { externalUrl: url }
      ]
    },
    include: { editions: { include: { standings: { include: { club: true } } } } }
  });
  assert.ok(competitions.length <= 1, '存在重复或同义塞黑甲赛事，停止录入');
  const existing = competitions[0];
  if (existing) {
    assert.ok(country, '既有赛事缺少历史国家');
    assert.equal(existing.code, code);
    assert.equal(existing.countryId, country.id);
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
  assert.ok(country, '塞黑历史国家未建档');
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
  console.log('回读通过：塞黑甲14届、三队13冠13亚7季共33条，79.8分；九条库外名次保留来源。');
}

async function main() {
  validateCounts(patches.flatMap((row) => row.standings));
  if (process.argv.includes('--verify-only')) return verify(prisma);
  await prisma.$transaction(
    async (tx) => {
      const { country: existingCountry, federation, existing } = await preflight(tx);
      if (process.argv.includes('--validate-only')) {
        console.log(
          `预检通过：14届33条，待新增历史国家${existingCountry ? 0 : 1}个，既有赛事${existing ? 1 : 0}项。`
        );
        return;
      }
      const before = {
        clubs: await tx.club.findMany({ orderBy: { id: 'asc' } }),
        countries: await tx.country.findMany({ orderBy: { id: 'asc' } }),
        successors: await tx.countrySuccessor.findMany({
          orderBy: [{ historicalCountryId: 'asc' }, { successorCountryId: 'asc' }]
        }),
        otherCompetitions: await tx.competition.findMany({
          where: { code: { not: code } },
          orderBy: { id: 'asc' }
        }),
        otherEditions: await tx.competitionEdition.findMany({
          where: { competition: { code: { not: code } } },
          orderBy: { id: 'asc' }
        }),
        otherStandings: await tx.competitionStanding.findMany({
          where: { edition: { competition: { code: { not: code } } } },
          orderBy: { id: 'asc' }
        }),
        playerHonors: await tx.playerTeamHonor.findMany({ orderBy: { id: 'asc' } })
      };
      // UID未知用系统允许的-占位，按独立importKey和名称识别，保留未来手工补齐的UID。
      const country =
        existingCountry ??
        (await tx.country.create({
          data: { ...historicalCountry, federation: federation.name, federationId: federation.id }
        }));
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
        completedMessage: '塞黑甲14届33条荣誉录入完成。'
      });
      await verify(tx);
      assert.equal(await tx.country.count(), before.countries.length + (existingCountry ? 0 : 1));
      assert.deepEqual(
        await tx.country.findMany({
          where: { id: { in: before.countries.map((row) => row.id) } },
          orderBy: { id: 'asc' }
        }),
        before.countries,
        '不得修改既有国家'
      );
      assert.deepEqual(
        await tx.club.findMany({ orderBy: { id: 'asc' } }),
        before.clubs,
        '不得修改或新增球队'
      );
      assert.deepEqual(
        await tx.countrySuccessor.findMany({
          orderBy: [{ historicalCountryId: 'asc' }, { successorCountryId: 'asc' }]
        }),
        before.successors,
        '不得修改国家继承关系'
      );
      assert.deepEqual(
        await tx.competition.findMany({ where: { code: { not: code } }, orderBy: { id: 'asc' } }),
        before.otherCompetitions,
        '不得修改其他赛事'
      );
      assert.deepEqual(
        await tx.competitionEdition.findMany({
          where: { competition: { code: { not: code } } },
          orderBy: { id: 'asc' }
        }),
        before.otherEditions,
        '不得修改其他赛事届次'
      );
      assert.deepEqual(
        await tx.competitionStanding.findMany({
          where: { edition: { competition: { code: { not: code } } } },
          orderBy: { id: 'asc' }
        }),
        before.otherStandings,
        '不得修改其他赛事名次'
      );
      assert.deepEqual(
        await tx.playerTeamHonor.findMany({ orderBy: { id: 'asc' } }),
        before.playerHonors,
        '不得自动关联或修改球员奖杯'
      );
      if (existing) {
        const editions = await tx.competitionEdition.findMany({
          where: { id: { in: existing.editions.map((row) => row.id) } }
        });
        assert.equal(editions.length, existing.editions.length);
        const standingIds = existing.editions.flatMap((row) =>
          row.standings.map((standing) => standing.id)
        );
        assert.equal(
          await tx.competitionStanding.count({ where: { id: { in: standingIds } } }),
          standingIds.length
        );
      }
      console.log(
        '边界核验通过：仅新增塞黑历史国家和本赛事数据；既有国家、继承关系、球队、其他赛事及球员奖杯保留。'
      );
    },
    { timeout: 60000 }
  );
}

void runSeed(prisma, main);
