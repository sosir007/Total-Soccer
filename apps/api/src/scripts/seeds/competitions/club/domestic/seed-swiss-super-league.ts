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
  SWISS_SUPER_LEAGUE_CLUBS as clubs,
  SWISS_SUPER_LEAGUE_CODE as code,
  SWISS_SUPER_LEAGUE_EXPECTED as expected,
  SWISS_SUPER_LEAGUE_EXPECTED_COUNTS as expectedCounts,
  SWISS_SUPER_LEAGUE_METADATA as metadata,
  SWISS_SUPER_LEAGUE_PATCHES as patches,
  SWISS_SUPER_LEAGUE_URL as url
} from '../../../../data/competition-results/club/domestic/swiss-super-league.js';

const prisma = new PrismaClient();

const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];
const newClubs = MANUAL_CLUB_SEEDS.filter((club) =>
  [
    '1854',
    '1853',
    '1850',
    '137909',
    '1200101',
    '137924',
    '1101431',
    '5727277',
    '5724406',
    '137936'
  ].includes(club.uid)
);
const profile = {
  name: '瑞士足球超级联赛',
  englishName: 'Swiss Super League',
  shortName: '瑞士超',
  alias: '瑞士超级联赛、Swiss Football Championship、Nationalliga A、Serie A',
  externalUrl: url,
  targetType: CompetitionTargetType.CLUB,
  scopeType: CompetitionScopeType.COUNTRY,
  category: '国内',
  level: '一级',
  format: '联赛',
  lifecycleStatus: LifecycleStatus.CURRENT,
  description:
    '瑞士男子足球顶级联赛，历经Serie A、Nationalliga、Nationalliga A及Super League名称。按用户确认及草蜢官网27冠口径纳入1897-98早期非正式冠军，并保留非足协主办背景；1898-99起为足协主办的全国锦标赛。分区时代以全国决赛为准，争冠组及冠军加赛按最终结果，不重复统计阶段名次；1922-23未授冠赛季不录入。',
  dataComplete: false,
  dataUpdatedAt: new Date(`${metadata.lastVerifiedAt}T00:00:00.000Z`),
  dataRemark: metadata.notes!.join(' '),
  enabled: true,
  includeInStats: true,
  sortOrder: 7980
};

function validateCounts(rows: Array<{ placement: string; clubName?: string }>) {
  assert.equal(patches.length, expected.editions);
  assert.equal(new Set(patches.map((row) => row.name)).size, expected.editions);
  assert.equal(rows.length, expected.standings);
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [125, 116, 110]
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
  const country = await db.country.findFirstOrThrow({ where: { uid: '798', name: '瑞士' } });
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
    '瑞士或欧足联有专属系数，须先核对'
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
        { shortName: profile.shortName },
        { name: '瑞士超级联赛' },
        { englishName: profile.englishName },
        { externalUrl: url }
      ]
    },
    include: { editions: { include: { standings: { include: { club: true } } } } }
  });
  assert.ok(competitions.length <= 1, '存在同义或重复瑞士超赛事');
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
      assert.equal(
        row.standingOrder,
        source.standings.find(
          (standing) => standing.clubName === row.club?.name && standing.placement === row.placement
        )?.standingOrder ?? 0
      );
      assert.equal(row.club?.uid, clubs.find((club) => club.name === row.club?.name)?.uid);
    }
  }
  for (const club of newClubs) {
    const row = await db.club.findFirstOrThrow({ where: { uid: club.uid, name: club.name } });
    assert.equal(row.countryUid, '798');
    assert.equal(row.englishName, club.englishName);
    assert.equal(row.exists, true);
  }
  console.log(
    '回读通过：瑞士超128届、20队125冠116亚110季共351条，计795.6分；含草蜢1897-98早期非正式冠军，草蜢27冠21亚13季。'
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
          `预检通过：128届351条，待新增俱乐部${missingClubs}家，既有赛事${existing ? 1 : 0}项。`
        );
        return;
      }
      const before = {
        clubs: await tx.club.findMany({ orderBy: { id: 'asc' } }),
        otherCompetitions: await tx.competition.findMany({
          where: { code: { not: code } },
          orderBy: { id: 'asc' }
        }),
        otherEditions: await tx.competitionEdition.findMany({
          where: { competition: { code: { not: code } } },
          orderBy: { id: 'asc' }
        }),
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
          await tx.club.create({
            data: { importKey: club.importKey ?? `manual-club:${club.uid}`, ...data }
          });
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
        completedMessage: '瑞士超128届351条荣誉录入完成。'
      });
      await verify(tx);
      assert.equal(await tx.club.count(), before.clubs.length + missingClubs);
      assert.deepEqual(
        await tx.club.findMany({
          where: { id: { in: before.clubs.map((row) => row.id) } },
          orderBy: { id: 'asc' }
        }),
        before.clubs,
        '不得修改既有球队'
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
        '边界核验通过：仅新增指定的瑞士球队及瑞士超荣誉，既有球队、其他赛事与球员奖杯未变。'
      );
    },
    { timeout: 60000 }
  );
}

void runSeed(prisma, main);
