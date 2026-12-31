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
  AFRICAN_CUP_WINNERS_CUP_CLUBS as clubs,
  AFRICAN_CUP_WINNERS_CUP_CODE as code,
  AFRICAN_CUP_WINNERS_CUP_EXPECTED as expected,
  AFRICAN_CUP_WINNERS_CUP_EXPECTED_COUNTS as expectedCounts,
  AFRICAN_CUP_WINNERS_CUP_METADATA as metadata,
  AFRICAN_CUP_WINNERS_CUP_PATCHES as patches,
  AFRICAN_CUP_WINNERS_CUP_URL as url
} from '../../../../data/competition-results/club/confederation/african-cup-winners-cup.js';

const prisma = new PrismaClient();
const placements = ['CHAMPION', 'RUNNER_UP'];
const profile = {
  name: metadata.name,
  englishName: "African Cup Winners' Cup",
  shortName: '非优杯',
  alias: 'CAF Cup Winners’ Cup、非洲杯赛冠军杯、African Cup Winners Cup',
  externalUrl: url,
  targetType: CompetitionTargetType.CLUB,
  scopeType: CompetitionScopeType.CONFEDERATION,
  category: '洲际',
  level: '二级',
  format: '杯赛',
  lifecycleStatus: LifecycleStatus.DISCONTINUED,
  description:
    '非足联CAF主办、主要面向国内杯赛冠军的洲际俱乐部赛事，1975至2003共29届。2004年与旧CAF Cup合并组建CAF Confederation Cup，历史荣誉独立保存。本项目按洲际二级杯赛计分，使用非足联系数0.6，冠亚军4.8/2.4分。',
  dataComplete: false,
  dataUpdatedAt: new Date(`${metadata.lastVerifiedAt}T00:00:00.000Z`),
  dataRemark: metadata.notes!.join(' '),
  enabled: true,
  includeInStats: true,
  sortOrder: 24
};

function validateCounts(rows: Array<{ placement: string; clubName?: string }>) {
  assert.equal(patches.length, expected.editions);
  assert.equal(new Set(patches.map((row) => row.name)).size, expected.editions);
  assert.equal(rows.length, expected.standings);
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [14, 11]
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
  const federations = await db.confederation.findMany({ where: { code: 'CAF' } });
  assert.equal(federations.length, 1, '非足联实体缺失或重复');
  const federation = federations[0];
  const rule = await db.honorRule.findUniqueOrThrow({
    where: { code: 'CLUB_CONTINENTAL_LEVEL_2_CUP' },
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
      rule.enabled,
      rule.isSystem
    ],
    ['CLUB', '洲际', '二级', '杯赛', 'CONFEDERATION', 'TOP_TWO', 'NONE', true, true]
  );
  assert.deepEqual(
    [
      rule.championScore,
      rule.runnerUpScore,
      rule.thirdPlaceScore,
      rule.fourthPlaceScore,
      rule.coefficient
    ],
    [8, 4, null, null, 1]
  );
  const coefficients = rule.coefficients.filter((row) => row.confederationId === federation.id);
  assert.equal(coefficients.length, 1, '非足联系数须唯一');
  assert.equal(coefficients[0].coefficient, 0.6);
  for (const club of clubs) {
    const matches = await db.club.findMany({
      where: { OR: [{ uid: club.uid }, { name: club.name }] },
      include: { countryRef: true }
    });
    assert.equal(matches.length, 1, `${club.name}缺失或重复`);
    assert.equal(matches[0].uid, club.uid);
    assert.equal(matches[0].name, club.name);
    assert.equal(matches[0].countryRef?.name, club.countryName);
    assert.equal(matches[0].federationId, federation.id);
  }
  const matches = await db.competition.findMany({
    where: {
      OR: [
        { code },
        { code: 'AFRICAN_CUP_WINNERS_CUP' },
        { name: { contains: '非洲优胜者' } },
        { shortName: profile.shortName },
        { englishName: { contains: 'African Cup Winners', mode: 'insensitive' } },
        { externalUrl: url }
      ]
    },
    include: { editions: { include: { standings: { include: { club: true } } } } }
  });
  assert.ok(matches.length <= 1, '存在重复或同义非洲优胜者杯赛事');
  const existing = matches[0];
  if (existing) {
    assert.equal(existing.code, code);
    assert.equal(existing.confederationId, federation.id);
    assert.equal(existing.countryId, null);
    for (const edition of existing.editions) {
      const source = patches.find((row) => row.name === edition.name);
      assert.ok(source, `已有非本批届次${edition.name}`);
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
  return federation;
}

async function verify(db: Prisma.TransactionClient) {
  const federation = await preflight(db);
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
  assert.equal(competition.countryId, null);
  assert.equal(competition.confederationId, federation.id);
  assert.deepEqual(
    competition.scopeConfederations.map((row) => row.confederationId),
    [federation.id]
  );
  assert.equal(competition.scopeCountries.length, 0);
  assert.equal(competition.editions.length, expected.editions);
  validateCounts(
    competition.editions.flatMap((edition) =>
      edition.standings.map((row) => ({ placement: row.placement, clubName: row.club?.name }))
    )
  );
  for (const source of patches) {
    const edition = competition.editions.find((row) => row.name === source.name);
    assert.ok(edition, `缺少届次${source.name}`);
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
  console.log('回读通过：非洲优胜者杯29届，库内15队14冠11亚共25条、93.6分，冠亚军4.8/2.4分。');
}

async function main() {
  validateCounts(patches.flatMap((row) => row.standings));
  if (process.argv.includes('--verify-only')) return verify(prisma);
  await prisma.$transaction(
    async (tx) => {
      const federation = await preflight(tx);
      if (process.argv.includes('--validate-only')) {
        console.log('预检通过：非洲优胜者杯29届25条，15队UID/国家/足联正确，沿用非足联系数0.6。');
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
        federations: await tx.confederation.findMany({ orderBy: { id: 'asc' } }),
        playerHonors: await tx.playerTeamHonor.findMany({ orderBy: { id: 'asc' } })
      };
      const competition = await tx.competition.upsert({
        where: { code },
        create: { code, ...profile, countryId: null, confederationId: federation.id },
        update: { ...profile, countryId: null, confederationId: federation.id }
      });
      await tx.competitionScopeConfederation.upsert({
        where: {
          competitionId_confederationId: {
            competitionId: competition.id,
            confederationId: federation.id
          }
        },
        create: { competitionId: competition.id, confederationId: federation.id },
        update: {}
      });
      await runCompetitionPatchSeed({
        prisma: tx as PrismaClient,
        patches,
        expected,
        completedMessage: '非洲优胜者杯29届25条荣誉录入完成。'
      });
      await verify(tx);
      assert.deepEqual(
        await tx.club.findMany({ orderBy: { id: 'asc' } }),
        before.clubs,
        '不得改动或新增球队'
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
        await tx.confederation.findMany({ orderBy: { id: 'asc' } }),
        before.federations,
        '不得修改足联'
      );
      assert.deepEqual(
        await tx.playerTeamHonor.findMany({ orderBy: { id: 'asc' } }),
        before.playerHonors,
        '不得自动关联球员奖杯'
      );
      console.log('边界核验通过：仅新增非洲优胜者杯及对应球队荣誉，其他数据未变。');
    },
    { timeout: 60000 }
  );
}

void runSeed(prisma, main);
