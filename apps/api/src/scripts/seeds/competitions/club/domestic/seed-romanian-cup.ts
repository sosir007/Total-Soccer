import 'reflect-metadata';
import assert from 'node:assert/strict';
import {
  CompetitionScopeType,
  CompetitionTargetType,
  LifecycleStatus,
  PrismaClient,
  type Prisma
} from '@prisma/client';
import { ClubsService } from '../../../../../clubs/clubs.service.js';
import { CatalogStatsService } from '../../../../../common/catalog-stats.service.js';
import type { PrismaService } from '../../../../../database/prisma.service.js';
import { runCompetitionPatchSeed, runSeed } from '../../../../helpers/competition-seed.js';
import {
  ROMANIAN_CUP_CLUBS as clubs,
  ROMANIAN_CUP_CODE as code,
  ROMANIAN_CUP_EXPECTED as expected,
  ROMANIAN_CUP_EXPECTED_COUNTS as expectedCounts,
  ROMANIAN_CUP_METADATA as metadata,
  ROMANIAN_CUP_PATCHES as patches,
  ROMANIAN_CUP_URL as url
} from '../../../../data/competition-results/club/domestic/romanian-cup.js';

const prisma = new PrismaClient();
const placements = ['CHAMPION', 'RUNNER_UP'];
const round = (value: number) => Math.round(value * 100) / 100;
const profile = {
  name: '罗马尼亚杯',
  englishName: 'Romanian Cup',
  shortName: '罗杯',
  alias: 'Cupa României、Romania Cup',
  externalUrl: url,
  targetType: CompetitionTargetType.CLUB,
  scopeType: CompetitionScopeType.COUNTRY,
  category: '国内',
  level: '一级',
  format: '杯赛',
  lifecycleStatus: LifecycleStatus.CURRENT,
  description:
    '1933-34起由罗马尼亚足协举办的全国主要杯赛。仅记录最终冠亚军，重赛、加时、点球及判罚只计一届；2022-23起含小组赛仍统一统计。星队、克拉约瓦及灯塔历史按已确认的项目实体归属关联，战时非正式杯赛和联赛杯独立。',
  dataComplete: false,
  dataUpdatedAt: new Date(`${metadata.lastVerifiedAt}T00:00:00.000Z`),
  dataRemark: metadata.notes!.join(' '),
  enabled: true,
  includeInStats: true,
  sortOrder: 7901
};

function validateCounts(rows: Array<{ placement: string; clubName?: string }>) {
  assert.equal(patches.length, expected.editions);
  assert.equal(new Set(patches.map((row) => row.name)).size, expected.editions);
  assert.equal(rows.length, expected.standings);
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [75, 50]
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
  const countries = await db.country.findMany({ where: { uid: '790', name: '罗马尼亚' } });
  assert.equal(countries.length, 1, '罗马尼亚国家UID须唯一匹配');
  const country = countries[0];
  const federation = await db.confederation.findFirstOrThrow({ where: { code: 'UEFA' } });
  assert.equal(country.federationId, federation.id);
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
      (row) => row.countryId === country.id || row.confederationId === federation.id
    ),
    '罗马尼亚或欧足联专属系数须先核对'
  );
  const clubRows = [];
  for (const club of clubs) {
    const rows = await db.club.findMany({
      where: { OR: [{ uid: club.uid }, { name: club.name }] }
    });
    assert.equal(rows.length, 1, `${club.name}缺失或UID/名称冲突`);
    assert.equal(rows[0].uid, club.uid);
    assert.equal(rows[0].name, club.name);
    assert.equal(rows[0].countryId, country.id);
    assert.equal(rows[0].federationId, federation.id);
    clubRows.push(rows[0]);
  }
  const competitions = await db.competition.findMany({
    where: {
      OR: [
        { code },
        { name: profile.name },
        { shortName: profile.shortName },
        { englishName: { in: ['Romanian Cup', 'Romania Cup', 'Cupa României'] } },
        { externalUrl: url }
      ]
    },
    include: { editions: { include: { standings: { include: { club: true } } } } }
  });
  assert.ok(competitions.length <= 1, '罗马尼亚杯存在重复赛事');
  const existing = competitions[0];
  if (existing) {
    assert.equal(existing.code, code, '已有不同编码的罗马尼亚杯，须先核对');
    for (const edition of existing.editions) {
      const source = patches.find((row) => row.name === edition.name);
      assert.ok(source, `存在非本批届次${edition.name}`);
      const seen = new Set<string>();
      for (const row of edition.standings) {
        const key = `${row.placement}:${row.standingOrder}`;
        assert.ok(!seen.has(key), `${edition.name}存在重复名次`);
        seen.add(key);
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
  }
  return { country, federation, existing, clubRows };
}

function services(db: Prisma.TransactionClient) {
  const client = db as PrismaService;
  const stats = new CatalogStatsService(client);
  return { stats, service: new ClubsService(client, stats) };
}

async function protectedData(db: Prisma.TransactionClient) {
  const clubUids = new Set(clubs.map((club) => club.uid));
  const cacheFields = new Set([
    'baseHonorScore',
    'bonusHonorScore',
    'honorScore',
    'trophyCount',
    'championCount',
    'updatedAt'
  ]);
  const clubRows = await db.club.findMany({ orderBy: { id: 'asc' } });
  return {
    clubs: clubRows.map((club) =>
      clubUids.has(club.uid)
        ? Object.fromEntries(Object.entries(club).filter(([key]) => !cacheFields.has(key)))
        : club
    ),
    countries: await db.country.findMany({ orderBy: { id: 'asc' } }),
    rules: await db.honorRule.findMany({ orderBy: { id: 'asc' } }),
    otherCompetitions: await db.competition.findMany({
      where: { code: { not: code } },
      orderBy: { id: 'asc' }
    }),
    otherEditions: await db.competitionEdition.findMany({
      where: { competition: { code: { not: code } } },
      orderBy: { id: 'asc' }
    }),
    otherStandings: await db.competitionStanding.findMany({
      where: { edition: { competition: { code: { not: code } } } },
      orderBy: { id: 'asc' }
    }),
    playerHonors: await db.playerTeamHonor.findMany({ orderBy: { id: 'asc' } })
  };
}

async function verify(db: Prisma.TransactionClient) {
  const { country, federation, clubRows } = await preflight(db);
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
  const { stats, service } = services(db);
  const summary = await service.findHonorSummary({
    competitionId: competition.id,
    pageSize: '100'
  });
  assert.equal(summary.total, 18);
  assert.equal(round(summary.items.reduce((total, row) => total + row.honorScore, 0)), 150);
  for (const row of summary.items) {
    const [champions, runners] = expectedCounts[row.name];
    assert.deepEqual([row.championCount, row.runnerUpCount], [champions, runners]);
    assert.equal(row.honorScore, round(champions * 1.5 + runners * 0.75));
  }
  const ids = clubRows.map((club) => club.id);
  const scores = await service['getClubHonorSummaryStats'](ids);
  const counts = await stats.getClubStandingStats(ids);
  for (const club of clubRows) {
    const score = scores.get(club.id)!;
    const count = counts.get(club.id)!;
    assert.equal(club.honorScore, score.honorScore, `${club.name}缓存荣誉分`);
    assert.equal(club.baseHonorScore, score.baseHonorScore);
    assert.equal(club.bonusHonorScore, score.bonusHonorScore);
    assert.equal(club.trophyCount, count.trophyCount);
    assert.equal(club.championCount, count.championCount);
  }
  console.log('回读通过：罗杯88届、18队75冠50亚125条，实际150分；球队缓存与动态统计一致。');
}

async function main() {
  validateCounts(patches.flatMap((row) => row.standings));
  assert.ok(
    !(process.argv.includes('--apply') && process.argv.includes('--verify-only')),
    '--apply和--verify-only不能同时使用'
  );
  if (process.argv.includes('--verify-only')) return verify(prisma);
  await prisma.$transaction(
    async (tx) => {
      const { country, federation, existing, clubRows } = await preflight(tx);
      if (!process.argv.includes('--apply')) {
        console.log(`预检通过：88届125条，球队UID匹配，既有罗杯${existing ? 1 : 0}项；未写入。`);
        return;
      }
      const before = await protectedData(tx);
      const { stats, service } = services(tx);
      const ids = clubRows.map((club) => club.id);
      const beforeScores = await service['getClubHonorSummaryStats'](ids);
      const oldCupScores = new Map(
        clubRows.map((club) => [
          club.id,
          (existing?.editions.flatMap((edition) => edition.standings) ?? [])
            .filter((standing) => standing.clubId === club.id)
            .reduce((sum, standing) => sum + (standing.placement === 'CHAMPION' ? 1.5 : 0.75), 0)
        ])
      );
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
        validateOnly: false,
        completedMessage: '罗马尼亚杯88届125条荣誉录入完成。'
      });
      const scores = await service['getClubHonorSummaryStats'](ids);
      const counts = await stats.getClubStandingStats(ids);
      for (const club of clubRows) {
        const score = scores.get(club.id)!;
        const count = counts.get(club.id)!;
        const [champions, runners] = expectedCounts[club.name];
        assert.equal(
          score.honorScore,
          round(
            beforeScores.get(club.id)!.honorScore -
              oldCupScores.get(club.id)! +
              champions * 1.5 +
              runners * 0.75
          ),
          `${club.name}新增积分须仅来自罗杯`
        );
        const data = {
          ...score,
          trophyCount: count.trophyCount,
          championCount: count.championCount
        };
        if (Object.entries(data).some(([key, value]) => club[key as keyof typeof club] !== value))
          await tx.club.update({ where: { id: club.id }, data });
      }
      await verify(tx);
      assert.deepEqual(await protectedData(tx), before, '范围外资料发生变化，事务回滚');
      if (existing) {
        const editionIds = existing.editions.map((edition) => edition.id);
        const standingIds = existing.editions.flatMap((edition) =>
          edition.standings.map((standing) => standing.id)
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
      console.log('边界核验通过：只录罗杯并刷新18队荣誉缓存，其他赛事及球员奖杯保持原状。');
    },
    { isolationLevel: 'Serializable', timeout: 120000 }
  );
}

void runSeed(prisma, main);
