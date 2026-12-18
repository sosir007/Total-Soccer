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
  SERBIAN_SUPERLIGA_CLUBS as clubs,
  SERBIAN_SUPERLIGA_CODE as code,
  SERBIAN_SUPERLIGA_EXPECTED_COUNTS as expectedCounts,
  SERBIAN_SUPERLIGA_METADATA as metadata,
  SERBIAN_SUPERLIGA_PATCHES as patches,
  SERBIAN_SUPERLIGA_URL as url
} from '../../../../data/competition-results/club/domestic/serbian-superliga.js';

const prisma = new PrismaClient();
const expected = { editions: 20, standings: 48 };
const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];
const profile = {
  name: '塞尔维亚超级联赛',
  englishName: 'Serbian SuperLiga',
  shortName: '塞超',
  alias:
    '塞尔维亚足球超级联赛、Serbian Super League、Super liga Srbije、Meridian SuperLiga、Jelen SuperLiga、Linglong Tire SuperLiga、Mozzart Bet SuperLiga',
  externalUrl: url,
  targetType: CompetitionTargetType.CLUB,
  scopeType: CompetitionScopeType.COUNTRY,
  category: '国内',
  level: '一级',
  format: '联赛',
  lifecycleStatus: LifecycleStatus.CURRENT,
  description:
    '2006-07起塞尔维亚独立后的全国最高级别足球联赛。合并各历次商业冠名，按赛季全国最终前三统计；此前旧南甲与塞黑甲独立，常规赛及争冠组不重复授冠。',
  dataComplete: false,
  dataUpdatedAt: new Date(`${metadata.lastVerifiedAt}T00:00:00.000Z`),
  dataRemark: metadata.notes!.join(' '),
  enabled: true,
  includeInStats: true,
  sortOrder: 8020
};

function validateCounts(rows: Array<{ placement: string; clubName?: string }>) {
  assert.equal(patches.length, expected.editions);
  assert.equal(new Set(patches.map((row) => row.name)).size, expected.editions);
  assert.equal(rows.length, expected.standings);
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [20, 18, 10]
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
    where: { OR: [{ uid: '802' }, { name: '塞尔维亚' }] }
  });
  assert.equal(countries.length, 1, '塞尔维亚国家缺失或UID/名称冲突');
  const country = countries[0];
  assert.equal(country.uid, '802');
  assert.equal(country.name, '塞尔维亚');
  assert.equal(country.isHistorical, false);
  assert.equal(country.federationId, federation.id);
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
      (row) => row.confederationId === federation.id || row.countryId === country.id
    ),
    '塞尔维亚或欧足联存在专属系数，须先核对'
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
        { name: '塞尔维亚足球超级联赛' },
        { englishName: profile.englishName },
        { externalUrl: url }
      ]
    },
    include: { editions: { include: { standings: { include: { club: true } } } } }
  });
  assert.ok(competitions.length <= 1, '存在重复或同义塞超赛事，停止录入');
  const existing = competitions[0];
  if (existing) {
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
  console.log('回读通过：塞超20届、三队20冠18亚10季共48条，118.8分；12条库外名次保留来源。');
}

async function main() {
  validateCounts(patches.flatMap((row) => row.standings));
  if (process.argv.includes('--verify-only')) return verify(prisma);
  await prisma.$transaction(
    async (tx) => {
      const { country, federation, existing } = await preflight(tx);
      if (process.argv.includes('--validate-only')) {
        console.log(`预检通过：20届48条，三家球队关联一致，既有赛事${existing ? 1 : 0}项。`);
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
        completedMessage: '塞超20届48条荣誉录入完成。'
      });
      await verify(tx);
      assert.equal(await tx.country.count(), before.countries.length);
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
        '边界核验通过：仅新增塞超赛事数据；既有国家、继承关系、球队、其他赛事及球员奖杯保留。'
      );
    },
    { timeout: 60000 }
  );
}

void runSeed(prisma, main);
