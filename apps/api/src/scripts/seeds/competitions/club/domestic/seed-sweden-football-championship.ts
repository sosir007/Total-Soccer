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
  SWEDEN_FOOTBALL_CHAMPIONSHIP_CLUBS as clubs,
  SWEDEN_FOOTBALL_CHAMPIONSHIP_CODE as code,
  SWEDEN_FOOTBALL_CHAMPIONSHIP_EXPECTED_COUNTS as expectedCounts,
  SWEDEN_FOOTBALL_CHAMPIONSHIP_METADATA as metadata,
  SWEDEN_FOOTBALL_CHAMPIONSHIP_PATCHES as patches,
  SWEDEN_FOOTBALL_CHAMPIONSHIP_URL as url
} from '../../../../data/competition-results/club/domestic/sweden-football-championship.js';

const prisma = new PrismaClient();
const expected = { editions: 30, standings: 45 };
const placements = ['CHAMPION', 'RUNNER_UP'];
const profile = {
  name: '瑞典足球锦标赛',
  englishName: 'Svenska Mästerskapet',
  shortName: '瑞典锦标赛',
  alias: '瑞典全国足球锦标赛、Swedish football championship',
  externalUrl: url,
  targetType: CompetitionTargetType.CLUB,
  scopeType: CompetitionScopeType.COUNTRY,
  category: '国内',
  level: '一级',
  format: '联赛',
  lifecycleStatus: LifecycleStatus.DISCONTINUED,
  description:
    '1896-1925年以淘汰赛决定瑞典全国冠军的历史赛事，原文名Svenska Mästerskapet，已停办。参照德国足球锦标赛使用国内一级联赛计分档位，仅录明确冠亚军；球队详情与瑞超汇总展示，两项赛事独立保留，不与瑞典杯混合。',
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
    placements.map((p) => rows.filter((row) => row.placement === p).length),
    [26, 19]
  );
  assert.deepEqual(
    Object.fromEntries(
      clubs.map((club) => [
        club.name,
        placements.map(
          (p) => rows.filter((row) => row.clubName === club.name && row.placement === p).length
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
    [rule.championScore, rule.runnerUpScore, rule.coefficient, rule.qualityCoefficient],
    [8, 3.2, 1, 0.5]
  );
  assert.ok(
    !rule.coefficients.some(
      (row) => row.countryId === country.id || row.confederationId === federation.id
    ),
    '瑞典或欧足联专属系数须先核对'
  );
  for (const club of clubs) {
    const rows = await db.club.findMany({
      where: { OR: [{ uid: club.uid }, { name: club.name }] }
    });
    assert.equal(rows.length, 1, `${club.name}缺失或UID/名称冲突`);
    assert.equal(rows[0].uid, club.uid);
    assert.equal(rows[0].name, club.name);
    assert.equal(rows[0].countryId, country.id);
    assert.equal(rows[0].federationId, federation.id);
  }
  const competitions = await db.competition.findMany({
    where: {
      OR: [
        { code },
        { name: profile.name },
        { englishName: { in: ['Svenska Mästerskapet', 'Swedish football championship'] } },
        { externalUrl: url }
      ]
    },
    include: { editions: { include: { standings: { include: { club: true } } } } }
  });
  assert.ok(competitions.length <= 1, '瑞典足球锦标赛存在重复赛事');
  const existing = competitions[0];
  if (existing) {
    assert.equal(existing.code, code, '已有不同编码的瑞典足球锦标赛，须先核对');
    for (const edition of existing.editions) {
      const source = patches.find((row) => row.name === edition.name);
      assert.ok(source, `存在非本批届次${edition.name}`);
      for (const row of edition.standings) {
        assert.ok(
          source.standings.some(
            (standing) =>
              standing.placement === row.placement &&
              standing.clubName === row.club?.name &&
              (standing.standingOrder ?? 0) === row.standingOrder
          ),
          `${edition.name}名次归属冲突`
        );
      }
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
    assert.ok(edition, `缺少${source.name}`);
    for (const key of [
      'season',
      'year',
      'quantity',
      'host',
      'externalUrl',
      'remark',
      'standingMode',
      'championGroupKey',
      'championShare'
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
  console.log(
    '回读通过：瑞典足球锦标赛1896至1925共30届，库内10队26冠19亚45条、134.4分，15个库外名次留空。'
  );
}

async function main() {
  validateCounts(patches.flatMap((row) => row.standings));
  if (process.argv.includes('--verify-only')) return verify(prisma);
  await prisma.$transaction(
    async (tx) => {
      const { country, federation, existing } = await preflight(tx);
      if (process.argv.includes('--validate-only')) {
        console.log(
          `预检通过：30届45条，库内球队UID与国家关联一致，既有瑞典足球锦标赛${existing ? 1 : 0}项。`
        );
        return;
      }
      const before = {
        otherCompetitions: await tx.competition.findMany({
          where: { code: { not: code } },
          orderBy: { id: 'asc' }
        }),
        clubs: await tx.club.findMany({ orderBy: { id: 'asc' } }),
        countries: await tx.country.findMany({ orderBy: { id: 'asc' } }),
        rules: await tx.honorRule.findMany({ orderBy: { id: 'asc' } }),
        playerHonors: await tx.playerTeamHonor.findMany({ orderBy: { id: 'asc' } }),
        otherEditions: await tx.competitionEdition.findMany({
          where: { competition: { code: { not: code } } },
          orderBy: { id: 'asc' }
        }),
        otherStandings: await tx.competitionStanding.findMany({
          where: { edition: { competition: { code: { not: code } } } },
          orderBy: { id: 'asc' }
        })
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
        completedMessage: '瑞典足球锦标赛30届45条荣誉录入完成。'
      });
      await verify(tx);
      assert.deepEqual(
        await tx.competition.findMany({
          where: { code: { not: code } },
          orderBy: { id: 'asc' }
        }),
        before.otherCompetitions,
        '其他赛事资料不得改动'
      );
      assert.deepEqual(
        await tx.club.findMany({ orderBy: { id: 'asc' } }),
        before.clubs,
        '俱乐部资料不得改动'
      );
      assert.deepEqual(
        await tx.country.findMany({ orderBy: { id: 'asc' } }),
        before.countries,
        '国家资料不得改动'
      );
      assert.deepEqual(
        await tx.honorRule.findMany({ orderBy: { id: 'asc' } }),
        before.rules,
        '计分规则不得改动'
      );
      assert.deepEqual(
        await tx.playerTeamHonor.findMany({ orderBy: { id: 'asc' } }),
        before.playerHonors,
        '不得自动关联球员奖杯'
      );
      assert.deepEqual(
        await tx.competitionEdition.findMany({
          where: { competition: { code: { not: code } } },
          orderBy: { id: 'asc' }
        }),
        before.otherEditions,
        '其他赛事届次不得改动'
      );
      assert.deepEqual(
        await tx.competitionStanding.findMany({
          where: { edition: { competition: { code: { not: code } } } },
          orderBy: { id: 'asc' }
        }),
        before.otherStandings,
        '其他赛事名次不得改动'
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
        '边界核验通过：只写入瑞典足球锦标赛，其他赛事、国家、俱乐部、规则和球员奖杯全部保留。'
      );
    },
    { timeout: 60000 }
  );
}

void runSeed(prisma, main);
