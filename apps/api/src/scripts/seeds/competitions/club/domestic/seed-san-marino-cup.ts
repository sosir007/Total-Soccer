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
  SAN_MARINO_CUP_CLUBS,
  SAN_MARINO_CUP_CODE,
  SAN_MARINO_CUP_METADATA,
  SAN_MARINO_CUP_PATCHES,
  SAN_MARINO_CUP_URL
} from '../../../../data/competition-results/club/domestic/san-marino-cup.js';

const prisma = new PrismaService();
const expected = { editions: 65, standings: 4 };
const countries = [{ uid: '792', name: '圣马力诺', confederationCode: 'UEFA' }];
const profile = {
  name: '圣马力诺泰坦杯',
  englishName: 'Coppa Titano',
  shortName: '泰坦杯',
  alias: '圣马力诺提坦杯、提坦杯、圣马力诺杯、San Marino Cup',
  externalUrl: SAN_MARINO_CUP_URL,
  targetType: CompetitionTargetType.CLUB,
  scopeType: CompetitionScopeType.COUNTRY,
  category: '国内',
  level: '一级',
  format: '杯赛',
  lifecycleStatus: LifecycleStatus.CURRENT,
  description:
    '圣马力诺足协主办的全国性主要男子足球杯赛，现代赛事自1965起，通行荣誉统计追溯纳入1937至1961六届前身全国赛事。与圣马力诺联赛、联邦杯及超级杯独立统计；冠军可取得欧战资格。',
  dataComplete: false,
  dataUpdatedAt: new Date(`${SAN_MARINO_CUP_METADATA.lastVerifiedAt}T00:00:00.000Z`),
  dataRemark: SAN_MARINO_CUP_METADATA.notes!.join(' '),
  enabled: true,
  includeInStats: true,
  sortOrder: 7921
};

function validateRows(
  rows: Array<{ season: string | null; placement: string; clubName?: string }>
) {
  assert.deepEqual(rows.map((row) => [row.season, row.placement, row.clubName]).sort(), [
    ['1997', 'CHAMPION', '穆拉塔'],
    ['2006-07', 'CHAMPION', '穆拉塔'],
    ['2007-08', 'CHAMPION', '穆拉塔'],
    ['2014-15', 'RUNNER_UP', '穆拉塔']
  ]);
}

async function loadScope() {
  const countries = await prisma.country.findMany({
    where: { uid: '792' },
    include: { federationRef: true }
  });
  assert.equal(countries.length, 1, '圣马力诺UID缺失或重复');
  const country = countries[0];
  assert.equal(country.name, '圣马力诺');
  assert.equal(country.federationRef?.code, 'UEFA');
  const clubs = await prisma.club.findMany({
    where: { OR: [{ uid: '1301133' }, { name: '穆拉塔' }, { countryId: country.id }] }
  });
  assert.equal(clubs.length, 1, '本批仅穆拉塔；俱乐部范围变化须先核对');
  assert.equal(clubs[0].uid, '1301133');
  assert.equal(clubs[0].name, '穆拉塔');
  assert.equal(clubs[0].countryId, country.id);
  return { country, club: clubs[0] };
}

async function verifyRule(countryId: string) {
  const rule = await prisma.honorRule.findUniqueOrThrow({
    where: { code: 'CLUB_DOMESTIC_LEVEL_1_CUP' },
    include: { coefficients: true }
  });
  assert.equal(rule.enabled, true);
  assert.equal(rule.targetType, 'CLUB');
  assert.equal(rule.category, '国内');
  assert.equal(rule.level, '一级');
  assert.equal(rule.format, '杯赛');
  assert.equal(rule.scopeType, 'COUNTRY');
  assert.equal(rule.placementScope, 'TOP_TWO');
  assert.equal(rule.conversionType, 'NONE');
  assert.equal(rule.coefficient, 1);
  assert.equal(rule.qualityCoefficient, 0.5);
  assert.deepEqual([rule.championScore, rule.runnerUpScore], [3, 1.5]);
  assert.equal(rule.coefficients.filter((row) => row.countryId === countryId).length, 0);
}

async function preflight() {
  const { country, club } = await loadScope();
  await verifyRule(country.id);
  const competitions = await prisma.competition.findMany({
    where: {
      OR: [
        { code: SAN_MARINO_CUP_CODE },
        { name: { in: [profile.name, '圣马力诺提坦杯'] } },
        { englishName: { equals: profile.englishName, mode: 'insensitive' } }
      ]
    },
    include: { editions: { include: { standings: true } } }
  });
  assert.ok(competitions.length <= 1, '已有重复泰坦杯赛事');
  if (competitions[0]) {
    assert.equal(competitions[0].code, SAN_MARINO_CUP_CODE);
    for (const edition of competitions[0].editions) {
      const source = SAN_MARINO_CUP_PATCHES.find((row) => row.name === edition.name);
      assert.ok(source, `存在范围外届次${edition.name}`);
      assert.equal(
        new Set(edition.standings.map((row) => row.placement)).size,
        edition.standings.length
      );
      for (const standing of edition.standings) {
        assert.equal(standing.clubId, club.id);
        assert.equal(standing.countryId, null);
        assert.equal(standing.standingOrder, 0);
        assert.ok(source.standings.some((row) => row.placement === standing.placement));
      }
    }
    await runCompetitionPatchSeed({
      prisma,
      patches: SAN_MARINO_CUP_PATCHES,
      expected,
      validateOnly: true,
      completedMessage: ''
    });
  }
  console.log('预检通过：仅关联穆拉塔，沿用国内一级杯赛及默认0.5国家系数。');
  return club;
}

async function verify() {
  const { country } = await loadScope();
  await verifyRule(country.id);
  const competition = await prisma.competition.findUniqueOrThrow({
    where: { code: SAN_MARINO_CUP_CODE },
    include: {
      country: true,
      scopeCountries: true,
      editions: { include: { standings: { include: { club: true } } } }
    }
  });
  for (const [key, value] of Object.entries(profile)) {
    assert.deepEqual(competition[key as keyof typeof profile], value, `赛事字段${key}`);
  }
  assert.equal(competition.countryId, country.id);
  assert.deepEqual(
    competition.scopeCountries.map((row) => row.countryId),
    [country.id]
  );
  assert.equal(competition.editions.length, expected.editions);
  validateRows(
    competition.editions.flatMap((edition) =>
      edition.standings.map((row) => ({
        season: edition.season,
        placement: row.placement,
        clubName: row.club?.name
      }))
    )
  );
  for (const source of SAN_MARINO_CUP_PATCHES) {
    const edition = competition.editions.find((row) => row.name === source.name);
    assert.ok(edition, `缺少${source.name}`);
    for (const key of [
      'season',
      'year',
      'standingMode',
      'quantity',
      'host',
      'championGroupKey',
      'championShare',
      'externalUrl',
      'remark'
    ] as const) {
      assert.equal(edition[key], source[key], `${source.name}:${key}`);
    }
    assert.deepEqual(
      edition.standings.map((row) => [
        row.placement,
        row.standingOrder,
        row.club?.uid,
        row.countryId,
        row.remark
      ]),
      source.standings.map((row) => [row.placement, 0, '1301133', null, row.remark])
    );
  }
  const service = new ClubsService(prisma, new CatalogStatsService(prisma));
  const summary = await service.findHonorSummary({ competitionId: competition.id });
  assert.equal(summary.items.length, 1);
  const row = summary.items[0];
  assert.equal(row.uid, '1301133');
  assert.deepEqual([row.championCount, row.runnerUpCount, row.thirdPlaceCount], [3, 1, 0]);
  assert.equal(row.baseHonorScore, 5.25);
  const details = row.competitionStats[competition.id].details;
  assert.ok(details.CHAMPION.every((item) => item.score === 1.5));
  assert.ok(details.RUNNER_UP.every((item) => item.score === 0.75));
  console.log('回读通过：泰坦杯65届，穆拉塔3冠1亚共4条，实际计分5.25。');
}

async function main() {
  const years = SAN_MARINO_CUP_PATCHES.map((row) => row.year!);
  assert.equal(years.length, expected.editions);
  assert.equal(new Set(years).size, expected.editions);
  assert.deepEqual(
    years.filter((year) => year < 1965),
    [1937, 1950, 1954, 1958, 1959, 1961]
  );
  assert.deepEqual(
    years.filter((year) => year >= 1965),
    Array.from({ length: 62 }, (_, index) => 1965 + index).filter(
      (year) => ![1969, 1973, 2020].includes(year)
    )
  );
  validateRows(
    SAN_MARINO_CUP_PATCHES.flatMap((edition) =>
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
      where: { competition: { code: SAN_MARINO_CUP_CODE } },
      include: { standings: true }
    })
  };
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS.filter((row) => row.code === 'UEFA'),
    countries,
    clubs: validateOnly ? SAN_MARINO_CUP_CLUBS : [],
    competition: {
      code: SAN_MARINO_CUP_CODE,
      primaryCountryName: '圣马力诺',
      create: { code: SAN_MARINO_CUP_CODE, ...profile },
      update: profile,
      forceProfileFields: true
    },
    scope: { countryNames: ['圣马力诺'] },
    editions: validateOnly ? SAN_MARINO_CUP_PATCHES : [],
    buildStandings: (edition) => edition.standings,
    expected: validateOnly ? expected : { editions: 0, standings: 0 },
    allowPartialStandings: true,
    validateOnly,
    completedMessage: '圣马力诺泰坦杯赛事资料已建立。'
  });
  if (validateOnly) return;
  await runCompetitionPatchSeed({
    prisma,
    patches: SAN_MARINO_CUP_PATCHES,
    expected,
    completedMessage: '泰坦杯65届和穆拉塔4条荣誉已写入。'
  });
  await verify();
  assert.equal(await prisma.club.count(), before.clubs, '不得新增俱乐部');
  assert.deepEqual(
    await prisma.club.findUniqueOrThrow({ where: { id: club.id } }),
    club,
    '不得修改穆拉塔资料或缓存字段'
  );
  assert.deepEqual(
    await prisma.playerTeamHonor.findMany({ orderBy: { id: 'asc' } }),
    before.honors,
    '不得自动关联或修改球员奖杯'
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
      '保留既有届次、名次ID和球员关联'
    );
  }
  console.log('边界核对通过：未新增俱乐部，穆拉塔资料和球员荣誉保持不变。');
}

void runSeed(prisma, main);
