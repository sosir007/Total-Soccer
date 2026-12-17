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
  SWEDEN_ALLSVENSKAN_CLUBS as clubs,
  SWEDEN_ALLSVENSKAN_CODE as code,
  SWEDEN_ALLSVENSKAN_EXPECTED_COUNTS as expectedCounts,
  SWEDEN_ALLSVENSKAN_METADATA as metadata,
  SWEDEN_ALLSVENSKAN_PATCHES as patches,
  SWEDEN_ALLSVENSKAN_URL as url
} from '../../../../data/competition-results/club/domestic/sweden-allsvenskan.js';

const prisma = new PrismaClient();
const expected = { editions: 102, standings: 155 };
const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];
const newClubs = ['1798', '1797'].map((uid) => {
  const club = MANUAL_CLUB_SEEDS.find((row) => row.uid === uid);
  assert.ok(club);
  return club;
});
const profile = {
  name: '瑞典足球超级联赛',
  englishName: 'Allsvenskan',
  shortName: '瑞超',
  alias: '瑞典超级联赛、Fotbollsallsvenskan',
  externalUrl: url,
  targetType: CompetitionTargetType.CLUB,
  scopeType: CompetitionScopeType.COUNTRY,
  category: '国内',
  level: '一级',
  format: '联赛',
  lifecycleStatus: LifecycleStatus.CURRENT,
  description:
    '1924-25创办的瑞典全国男子最高级别联赛。1982-1990按季后赛最终冠亚军、1991-1992按冠军组最终前三，其余按最终联赛排名；常规赛不重复授冠，早期全国锦标赛独立。',
  dataComplete: false,
  dataUpdatedAt: new Date(`${metadata.lastVerifiedAt}T00:00:00.000Z`),
  dataRemark: metadata.notes!.join(' '),
  enabled: true,
  includeInStats: true,
  sortOrder: 7970
};

function validateCounts(rows: Array<{ placement: string; clubName?: string }>) {
  assert.equal(patches.length, expected.editions);
  assert.equal(new Set(patches.map((row) => row.name)).size, expected.editions);
  assert.equal(rows.length, expected.standings);
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [53, 56, 46]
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
  const country = await db.country.findFirstOrThrow({ where: { uid: '797', name: '瑞典' } });
  const federation = await db.confederation.findFirstOrThrow({ where: { code: 'UEFA' } });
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
      (row) => row.countryId === country.id || row.confederationId === federation.id
    ),
    '瑞典或欧足联有专属系数，须先核对'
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
      }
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
    assert.equal(existing.countryId, country.id, `${club.name}国家关联冲突`);
    assert.equal(existing.federationId, federation.id);
  }
  const competitions = await db.competition.findMany({
    where: {
      OR: [
        { code },
        { name: profile.name },
        { englishName: profile.englishName },
        { externalUrl: url }
      ]
    },
    include: { editions: { include: { standings: { include: { club: true } } } } }
  });
  assert.ok(competitions.length <= 1, '存在同义或重复瑞超赛事');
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
  return { country, federation, existing, missingClubs };
}

async function verify(db: Prisma.TransactionClient) {
  const { country } = await preflight(db);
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
    assert.equal(row.countryUid, '797');
    assert.equal(row.englishName, club.englishName);
    assert.equal(row.exists, true);
  }
  const malmo = await db.club.findFirstOrThrow({ where: { uid: '1816', name: '马尔默' } });
  assert.equal(malmo.countryUid, '797');
  console.log(
    '回读通过：瑞超102届、5队53冠56亚46季共155条，计347.6分；赫尔辛堡1798为7冠8亚8季，哈马比1797为1冠5亚4季。'
  );
}

async function main() {
  validateCounts(patches.flatMap((row) => row.standings));
  if (process.argv.includes('--verify-only')) return verify(prisma);
  await prisma.$transaction(
    async (tx) => {
      const { country, federation, existing, missingClubs } = await preflight(tx);
      if (process.argv.includes('--validate-only')) {
        console.log(
          `预检通过：102届155条，待新增俱乐部${missingClubs}家，既有赛事${existing ? 1 : 0}项。`
        );
        return;
      }
      const before = {
        clubs: await tx.club.count(),
        countries: await tx.country.count(),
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
          countryUid: country.uid,
          country: country.name,
          countryId: country.id,
          federation: federation.name,
          federationId: federation.id
        };
        const current = await tx.club.findFirst({ where: { uid: club.uid } });
        if (!current)
          await tx.club.create({ data: { importKey: `manual-club:${club.uid}`, ...data } });
      }
      const malmo = await tx.club.findFirstOrThrow({ where: { uid: '1816', name: '马尔默' } });
      if (malmo.countryUid !== country.uid)
        await tx.club.update({ where: { id: malmo.id }, data: { countryUid: country.uid } });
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
        completedMessage: '瑞超102届155条荣誉录入完成。'
      });
      await verify(tx);
      assert.equal(await tx.club.count(), before.clubs + missingClubs);
      assert.equal(await tx.country.count(), before.countries);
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
        '边界核验通过：只新增指定两家俱乐部及瑞超数据，其他赛事与球员奖杯未变，马尔默国家UID已修正。'
      );
    },
    { timeout: 60000 }
  );
}

void runSeed(prisma, main);
