import assert from 'node:assert/strict';
import { CompetitionScopeType, CompetitionTargetType, LifecycleStatus } from '@prisma/client';
import { CatalogStatsService } from '../../../../../common/catalog-stats.service.js';
import { ClubsService } from '../../../../../clubs/clubs.service.js';
import { PrismaService } from '../../../../../database/prisma.service.js';
import {
  runCompetitionPatchSeed,
  runCompetitionSeed,
  runSeed
} from '../../../../helpers/competition-seed.js';
import { CONFEDERATION_SEEDS } from '../../../../helpers/seed-data.js';
import {
  SAN_MARINO_CHAMPIONSHIP_CLUBS,
  SAN_MARINO_CHAMPIONSHIP_CODE,
  SAN_MARINO_CHAMPIONSHIP_METADATA,
  SAN_MARINO_CHAMPIONSHIP_PATCHES,
  SAN_MARINO_CHAMPIONSHIP_URL
} from '../../../../data/competition-results/club/domestic/san-marino-championship.js';

const prisma = new PrismaService();
const expected = { editions: 41, standings: 5 };
const countries = [{ uid: '792', name: '圣马力诺', confederationCode: 'UEFA' }];
const profile = {
  name: '圣马力诺足球锦标赛',
  englishName: 'Campionato Sammarinese di Calcio',
  shortName: '圣马甲',
  alias:
    'Campionato Sammarinese、Sammarinese Football Championship、Campionato Dilettanti、Serie A1',
  externalUrl: SAN_MARINO_CHAMPIONSHIP_URL,
  targetType: CompetitionTargetType.CLUB,
  scopeType: CompetitionScopeType.COUNTRY,
  category: '国内',
  level: '一级',
  format: '联赛',
  lifecycleStatus: LifecycleStatus.CURRENT,
  description:
    '圣马力诺足协主办的国内最高级别成年男子足球联赛，正式创办于1985-86。历史分组与争冠附加赛按赛季最终名次统计，2022-23起冠军由循环赛产生，名次附加赛决定最终第二、第三；不与提坦杯、超级杯、联邦杯或旧第二级别合并。',
  dataComplete: false,
  dataUpdatedAt: new Date(`${SAN_MARINO_CHAMPIONSHIP_METADATA.lastVerifiedAt}T00:00:00.000Z`),
  dataRemark: SAN_MARINO_CHAMPIONSHIP_METADATA.notes!.join(' '),
  enabled: true,
  includeInStats: true,
  sortOrder: 7920
};

function validateRows(
  rows: Array<{ season: string | null; placement: string; clubName?: string }>
) {
  assert.deepEqual(rows.map((row) => [row.season, row.placement, row.clubName]).sort(), [
    ['2004-05', 'RUNNER_UP', '穆拉塔'],
    ['2005-06', 'CHAMPION', '穆拉塔'],
    ['2006-07', 'CHAMPION', '穆拉塔'],
    ['2007-08', 'CHAMPION', '穆拉塔'],
    ['2023-24', 'THIRD_PLACE', '穆拉塔']
  ]);
}

async function loadCountry() {
  const matches = await prisma.country.findMany({
    where: { uid: '792' },
    include: { federationRef: true }
  });
  assert.equal(matches.length, 1, '圣马力诺国家UID缺失或重复');
  assert.equal(matches[0].name, '圣马力诺');
  assert.equal(matches[0].federationRef?.code, 'UEFA');
  return matches[0];
}

async function verifyRule() {
  const rule = await prisma.honorRule.findUniqueOrThrow({
    where: { code: 'CLUB_DOMESTIC_LEVEL_1_LEAGUE' },
    include: { coefficients: true }
  });
  assert.equal(rule.enabled, true);
  assert.equal(rule.targetType, 'CLUB');
  assert.equal(rule.category, '国内');
  assert.equal(rule.level, '一级');
  assert.equal(rule.format, '联赛');
  assert.equal(rule.scopeType, 'COUNTRY');
  assert.equal(rule.placementScope, 'LEAGUE_TOP_THREE');
  assert.equal(rule.conversionType, 'NONE');
  assert.equal(rule.coefficient, 1);
  assert.equal(rule.qualityCoefficient, 0.5);
  assert.deepEqual([rule.championScore, rule.runnerUpScore, rule.thirdPlaceScore], [8, 3.2, 2]);
  const country = await loadCountry();
  assert.equal(rule.coefficients.filter((row) => row.countryId === country.id).length, 0);
}

async function preflight() {
  const country = await loadCountry();
  const clubs = await prisma.club.findMany({
    where: { OR: [{ uid: '1301133' }, { name: '穆拉塔' }, { countryId: country.id }] }
  });
  assert.equal(clubs.length, 1, '当前范围仅穆拉塔，俱乐部新增或UID冲突时须先重新核对');
  assert.equal(clubs[0].uid, '1301133');
  assert.equal(clubs[0].name, '穆拉塔');
  assert.equal(clubs[0].countryId, country.id);
  const matches = await prisma.competition.findMany({
    where: {
      OR: [
        { code: SAN_MARINO_CHAMPIONSHIP_CODE },
        { name: profile.name },
        { englishName: profile.englishName }
      ]
    },
    include: { editions: { include: { standings: { include: { club: true } } } } }
  });
  assert.ok(matches.length <= 1, '存在同名赛事，停止重复建档');
  if (matches[0]) {
    assert.equal(matches[0].code, SAN_MARINO_CHAMPIONSHIP_CODE);
    for (const edition of matches[0].editions) {
      const source = SAN_MARINO_CHAMPIONSHIP_PATCHES.find((row) => row.name === edition.name);
      assert.ok(source, `存在范围外届次${edition.name}`);
      assert.equal(
        new Set(edition.standings.map((row) => row.placement)).size,
        edition.standings.length
      );
      for (const standing of edition.standings) {
        assert.ok(
          source.standings.some(
            (row) =>
              row.placement === standing.placement &&
              row.clubName === standing.club?.name &&
              (row.standingOrder ?? 0) === standing.standingOrder
          )
        );
      }
    }
    await runCompetitionPatchSeed({
      prisma,
      patches: SAN_MARINO_CHAMPIONSHIP_PATCHES,
      expected,
      validateOnly: true,
      completedMessage: ''
    });
  }
  await verifyRule();
  console.log('预检通过：穆拉塔UID、国家及现有国内一级联赛规则一致。');
  return clubs[0];
}

async function verify() {
  const competition = await prisma.competition.findUniqueOrThrow({
    where: { code: SAN_MARINO_CHAMPIONSHIP_CODE },
    include: {
      country: true,
      scopeCountries: { include: { country: true } },
      editions: { include: { standings: { include: { club: true } } } }
    }
  });
  for (const [field, value] of Object.entries(profile)) {
    assert.deepEqual(competition[field as keyof typeof profile], value, `赛事资料${field}`);
  }
  assert.equal(competition.country?.uid, '792');
  assert.deepEqual(
    competition.scopeCountries.map((row) => row.country.uid),
    ['792']
  );
  assert.equal(competition.editions.length, expected.editions);
  const rows = competition.editions.flatMap((edition) =>
    edition.standings.map((row) => ({
      season: edition.season,
      placement: row.placement,
      clubName: row.club?.name
    }))
  );
  validateRows(rows);
  for (const source of SAN_MARINO_CHAMPIONSHIP_PATCHES) {
    const edition = competition.editions.find((row) => row.name === source.name)!;
    assert.ok(edition, `缺少${source.name}`);
    for (const field of [
      'season',
      'year',
      'quantity',
      'standingMode',
      'externalUrl',
      'remark',
      'championShare',
      'championGroupKey',
      'host'
    ] as const) {
      assert.equal(edition[field], source[field], `${source.name}:${field}`);
    }
    assert.equal(edition.standings.length, source.standings.length);
    for (const standing of edition.standings) {
      assert.equal(standing.club?.uid, '1301133');
      assert.equal(standing.standingOrder, 0);
      assert.equal(standing.countryId, null);
      assert.equal(standing.remark, source.standings[0].remark);
    }
  }
  await verifyRule();
  const clubs = new ClubsService(prisma, new CatalogStatsService(prisma));
  const summary = await clubs.findHonorSummary({ competitionId: competition.id });
  assert.equal(summary.items.length, 1);
  const row = summary.items[0];
  assert.equal(row.uid, '1301133');
  assert.deepEqual([row.championCount, row.runnerUpCount, row.thirdPlaceCount], [3, 1, 1]);
  assert.equal(row.baseHonorScore, 14.6);
  const details = row.competitionStats[competition.id].details;
  for (const [placement, score] of [
    ['CHAMPION', 4],
    ['RUNNER_UP', 1.6],
    ['THIRD_PLACE', 1]
  ] as const) {
    assert.ok(details[placement].every((entry) => entry.score === score));
  }
  console.log('回读通过：圣马力诺联赛41届，穆拉塔3冠1亚1季5条，实际荣誉分14.6。');
}

async function main() {
  assert.equal(SAN_MARINO_CHAMPIONSHIP_PATCHES.length, expected.editions);
  assert.deepEqual(
    SAN_MARINO_CHAMPIONSHIP_PATCHES.map((row) => row.year),
    Array.from({ length: 41 }, (_, index) => 1986 + index)
  );
  validateRows(
    SAN_MARINO_CHAMPIONSHIP_PATCHES.flatMap((edition) =>
      edition.standings.map((row) => ({
        ...row,
        season: edition.season ?? null
      }))
    )
  );
  if (process.argv.includes('--verify-only')) return verify();
  const club = await preflight();
  const validateOnly = process.argv.includes('--validate-only');
  const before = {
    clubs: await prisma.club.count(),
    honors: await prisma.playerTeamHonor.findMany({ orderBy: { id: 'asc' } }),
    editions: await prisma.competitionEdition.findMany({
      where: { competition: { code: SAN_MARINO_CHAMPIONSHIP_CODE } },
      include: { standings: true }
    })
  };
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS.filter((row) => row.code === 'UEFA'),
    countries,
    clubs: validateOnly ? SAN_MARINO_CHAMPIONSHIP_CLUBS : [],
    competition: {
      code: SAN_MARINO_CHAMPIONSHIP_CODE,
      primaryCountryName: '圣马力诺',
      create: { code: SAN_MARINO_CHAMPIONSHIP_CODE, ...profile },
      update: profile,
      forceProfileFields: true
    },
    scope: { countryNames: ['圣马力诺'] },
    editions: validateOnly ? SAN_MARINO_CHAMPIONSHIP_PATCHES : [],
    buildStandings: (edition) => edition.standings,
    expected: validateOnly ? expected : { editions: 0, standings: 0 },
    allowPartialStandings: true,
    validateOnly,
    completedMessage: '圣马力诺联赛事项已建立。'
  });
  if (validateOnly) return;
  await runCompetitionPatchSeed({
    prisma,
    patches: SAN_MARINO_CHAMPIONSHIP_PATCHES,
    expected,
    completedMessage: '圣马力诺联赛41届及穆拉塔5条荣誉已写入。'
  });
  await verify();
  assert.equal(await prisma.club.count(), before.clubs, '不得新增俱乐部');
  assert.deepEqual(
    await prisma.club.findUniqueOrThrow({ where: { id: club.id } }),
    club,
    '不修改穆拉塔资料或缓存字段'
  );
  assert.deepEqual(
    await prisma.playerTeamHonor.findMany({ orderBy: { id: 'asc' } }),
    before.honors,
    '不修改或自动关联球员荣誉'
  );
  for (const edition of before.editions) {
    assert.ok(await prisma.competitionEdition.findUnique({ where: { id: edition.id } }));
    assert.equal(
      await prisma.competitionStanding.count({
        where: {
          id: { in: edition.standings.map((standing) => standing.id) }
        }
      }),
      edition.standings.length,
      '保留既有名次ID及球员关联'
    );
  }
  console.log('边界核对通过：未新增俱乐部，穆拉塔资料和球员荣誉均保持不变。');
}

void runSeed(prisma, main);
