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
  ALGERIA_LIGUE_1_CLUBS as clubs,
  ALGERIA_LIGUE_1_CODE as code,
  ALGERIA_LIGUE_1_EXPECTED as expected,
  ALGERIA_LIGUE_1_EXPECTED_COUNTS as expectedCounts,
  ALGERIA_LIGUE_1_METADATA as metadata,
  ALGERIA_LIGUE_1_PATCHES as patches,
  ALGERIA_LIGUE_1_URL as url
} from '../../../../data/competition-results/club/domestic/algeria-ligue-1.js';

const prisma = new PrismaClient();
const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];
const profile = {
  name: '阿尔及利亚足球甲级联赛',
  englishName: 'Algerian Ligue Professionnelle 1',
  shortName: '阿尔甲',
  alias: '阿尔及利亚职业足球甲级联赛、Algerian Championnat National、Championnat National 1',
  externalUrl: url,
  targetType: CompetitionTargetType.CLUB,
  scopeType: CompetitionScopeType.COUNTRY,
  category: '国内',
  level: '一级',
  format: '联赛',
  lifecycleStatus: LifecycleStatus.CURRENT,
  description:
    '阿尔及利亚男子足球顶级联赛，1962年独立后创办。统一统计Championnat National及2010年职业化后的Ligue Professionnelle 1历史；早期分区赛采用全国决赛最终名次，独立前地区联赛与北非赛事不并入。',
  dataComplete: false,
  dataUpdatedAt: new Date(`${metadata.lastVerifiedAt}T00:00:00.000Z`),
  dataRemark: metadata.notes!.join(' '),
  enabled: true,
  includeInStats: true,
  sortOrder: 50
};

function validateCounts(rows: Array<{ placement: string; clubName?: string }>) {
  assert.equal(patches.length, expected.editions);
  assert.equal(new Set(patches.map((row) => row.name)).size, expected.editions);
  assert.equal(rows.length, expected.standings);
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [55, 43, 36]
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
  const country = await db.country.findFirstOrThrow({ where: { uid: '5', name: '阿尔及利亚' } });
  const federation = await db.confederation.findFirstOrThrow({ where: { code: 'CAF' } });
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
    '阿尔及利亚或非足联专属系数已变化，须重新核对'
  );
  for (const club of clubs) {
    const matches = await db.club.findMany({
      where: { OR: [{ uid: club.uid }, { name: club.name }] }
    });
    assert.equal(matches.length, 1, `${club.name}缺失或重复`);
    assert.equal(matches[0].uid, club.uid);
    assert.equal(matches[0].name, club.name);
    assert.equal(matches[0].countryId, country.id);
    assert.equal(matches[0].federationId, federation.id);
  }
  const matches = await db.competition.findMany({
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
  assert.ok(matches.length <= 1, '存在重复或同义阿尔甲赛事');
  const existing = matches[0];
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
  }
  return { country, federation };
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
    for (const standing of edition.standings) {
      assert.equal(standing.countryId, null);
      assert.equal(standing.standingOrder, 0);
      assert.equal(standing.club?.uid, clubs.find((row) => row.name === standing.club?.name)?.uid);
    }
  }
  console.log(
    '回读通过：阿尔甲64届，七队55冠43亚36季共134条、324.8分；1979-80按用户确认采用侯赛因德尔季军，1992-93及1997-98季军留空。'
  );
}

async function main() {
  validateCounts(patches.flatMap((row) => row.standings));
  if (process.argv.includes('--verify-only')) return verify(prisma);
  await prisma.$transaction(
    async (tx) => {
      const { country, federation } = await preflight(tx);
      if (process.argv.includes('--validate-only')) {
        console.log('预检通过：仅录阿尔甲64届134条，不改七队资料及其他赛事。');
        return;
      }
      const before = {
        clubs: await tx.club.findMany({ orderBy: { id: 'asc' } }),
        competitions: await tx.competition.findMany({
          where: { code: { not: code } },
          orderBy: { id: 'asc' }
        }),
        editions: await tx.competitionEdition.findMany({
          where: { competition: { code: { not: code } } },
          orderBy: { id: 'asc' }
        }),
        standings: await tx.competitionStanding.findMany({
          where: { edition: { competition: { code: { not: code } } } },
          orderBy: { id: 'asc' }
        }),
        countries: await tx.country.findMany({ orderBy: { id: 'asc' } }),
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
        completedMessage: '阿尔甲64届134条荣誉录入完成。'
      });
      await verify(tx);
      assert.deepEqual(
        await tx.club.findMany({ orderBy: { id: 'asc' } }),
        before.clubs,
        '不得修改既有球队'
      );
      assert.deepEqual(
        await tx.competition.findMany({ where: { code: { not: code } }, orderBy: { id: 'asc' } }),
        before.competitions,
        '不得修改其他赛事'
      );
      assert.deepEqual(
        await tx.competitionEdition.findMany({
          where: { competition: { code: { not: code } } },
          orderBy: { id: 'asc' }
        }),
        before.editions,
        '不得修改其他届次'
      );
      assert.deepEqual(
        await tx.competitionStanding.findMany({
          where: { edition: { competition: { code: { not: code } } } },
          orderBy: { id: 'asc' }
        }),
        before.standings,
        '不得修改其他名次'
      );
      assert.deepEqual(
        await tx.country.findMany({ orderBy: { id: 'asc' } }),
        before.countries,
        '不得修改国家'
      );
      assert.deepEqual(
        await tx.playerTeamHonor.findMany({ orderBy: { id: 'asc' } }),
        before.playerHonors,
        '不得自动关联球员奖杯'
      );
      console.log('边界核验通过：仅新增阿尔甲及对应俱乐部荣誉，其他数据未变。');
    },
    { timeout: 60000 }
  );
}

void runSeed(prisma, main);
