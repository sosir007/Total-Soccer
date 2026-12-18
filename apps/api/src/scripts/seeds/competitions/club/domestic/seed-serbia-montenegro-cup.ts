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
  SERBIA_MONTENEGRO_CUP_CLUBS as clubs,
  SERBIA_MONTENEGRO_CUP_CODE as code,
  SERBIA_MONTENEGRO_CUP_EXPECTED_COUNTS as expectedCounts,
  SERBIA_MONTENEGRO_CUP_METADATA as metadata,
  SERBIA_MONTENEGRO_CUP_PATCHES as patches,
  SERBIA_MONTENEGRO_CUP_URL as url
} from '../../../../data/competition-results/club/domestic/serbia-montenegro-cup.js';

const prisma = new PrismaClient();
const expected = { editions: 14, standings: 21 };
const placements = ['CHAMPION', 'RUNNER_UP'];
const profile = {
  name: '塞尔维亚和黑山杯',
  englishName: 'Serbia and Montenegro Cup',
  shortName: '塞黑杯',
  alias:
    '南斯拉夫联盟共和国杯、南联盟杯、FR Yugoslavia Cup、Kup Srbije i Crne Gore、Kup Jugoslavije',
  externalUrl: url,
  targetType: CompetitionTargetType.CLUB,
  scopeType: CompetitionScopeType.COUNTRY,
  category: '国内',
  level: '一级',
  format: '杯赛',
  lifecycleStatus: LifecycleStatus.DISCONTINUED,
  description:
    '1992-93至2005-06全国杯赛，涵盖南联盟及2003年改国名后的塞黑时期，仅决赛冠亚军。此前1991-92归旧南斯拉夫杯，2006-07起塞尔维亚杯与黑山杯独立，不重复统计。',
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
    [12, 9]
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
        { importKey: 'manual-country:serbia-and-montenegro' },
        { name: '塞尔维亚和黑山' },
        { englishName: 'Serbia and Montenegro' }
      ]
    }
  });
  assert.equal(countries.length, 1, '塞黑历史国家缺失或名称关联冲突');
  const country = countries[0];
  assert.equal(country.name, '塞尔维亚和黑山');
  assert.equal(country.isHistorical, true);
  assert.equal(country.federationId, federation.id);
  const predecessor = await db.competitionEdition.findFirstOrThrow({
    where: { competition: { code: 'YUGOSLAV_CUP' }, name: '1991-92' },
    include: { standings: { include: { club: true } } }
  });
  assert.deepEqual(predecessor.standings.map((row) => [row.placement, row.club?.name]).sort(), [
    ['CHAMPION', '贝尔格莱德游击'],
    ['RUNNER_UP', '贝尔格莱德红星']
  ]);
  const rule = await db.honorRule.findUniqueOrThrow({
    where: { code: 'CLUB_DOMESTIC_LEVEL_1_CUP' },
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
    ['CLUB', '国内', '一级', '杯赛', 'COUNTRY', 'TOP_TWO', 'NONE', true]
  );
  assert.deepEqual(
    [rule.championScore, rule.runnerUpScore, rule.coefficient, rule.qualityCoefficient],
    [3, 1.5, 1, 0.5]
  );
  assert.ok(
    !rule.coefficients.some(
      (row) => row.confederationId === federation.id || row.countryId === country.id
    ),
    '塞黑历史国家或欧足联存在专属系数，须先核对'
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
        { name: '南斯拉夫联盟共和国杯' },
        { englishName: profile.englishName },
        { externalUrl: url }
      ]
    },
    include: { editions: { include: { standings: { include: { club: true } } } } }
  });
  assert.ok(competitions.length <= 1, '存在重复或同义塞黑杯赛事，停止录入');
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
  console.log('回读通过：塞黑杯14届、四队12冠9亚共21条，24.75分；六家库外球队七条名次保留来源。');
}

async function main() {
  validateCounts(patches.flatMap((row) => row.standings));
  if (process.argv.includes('--verify-only')) return verify(prisma);
  await prisma.$transaction(
    async (tx) => {
      const { country, federation, existing } = await preflight(tx);
      if (process.argv.includes('--validate-only')) {
        console.log(`预检通过：14届21条，四家球队关联一致，既有赛事${existing ? 1 : 0}项。`);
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
        completedMessage: '塞黑杯14届21条荣誉录入完成。'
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
        '边界核验通过：仅新增塞黑杯赛事数据；既有国家、继承关系、球队、其他赛事及球员奖杯保留。'
      );
    },
    { timeout: 60000 }
  );
}

void runSeed(prisma, main);
