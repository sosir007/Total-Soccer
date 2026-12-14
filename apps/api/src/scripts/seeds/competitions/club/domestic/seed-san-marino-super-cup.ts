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
  SAN_MARINO_SUPER_CUP_CLUBS,
  SAN_MARINO_SUPER_CUP_CODE,
  SAN_MARINO_SUPER_CUP_METADATA,
  SAN_MARINO_SUPER_CUP_PATCHES,
  SAN_MARINO_SUPER_CUP_URL
} from '../../../../data/competition-results/club/domestic/san-marino-super-cup.js';

const prisma = new PrismaService();
const expected = { editions: 40, standings: 4 };
const countries = [{ uid: '792', name: '圣马力诺', confederationCode: 'UEFA' }];
const profile = {
  name: '圣马力诺超级杯',
  englishName: 'Super Coppa Sammarinese',
  shortName: '圣马超杯',
  alias: '圣马力诺联邦杯、联邦杯、Trofeo Federale、Supercoppa Sammarinese、San Marino Super Cup',
  externalUrl: SAN_MARINO_SUPER_CUP_URL,
  targetType: CompetitionTargetType.CLUB,
  scopeType: CompetitionScopeType.COUNTRY,
  category: '国内',
  level: '三级',
  format: '杯赛',
  lifecycleStatus: LifecycleStatus.CURRENT,
  description:
    '圣马力诺足协主办的超级杯性质赛事。按项目确认口径统一纳入1986-2011四队制联邦杯Trofeo Federale，以及2012起接替它的两队制超级杯；联邦杯沿革保留在赛事备注中，赛季仅展示年份，通常依据联赛和泰坦杯成绩取得资格，与联赛、泰坦杯独立统计。',
  dataComplete: false,
  dataUpdatedAt: new Date(`${SAN_MARINO_SUPER_CUP_METADATA.lastVerifiedAt}T00:00:00.000Z`),
  dataRemark: SAN_MARINO_SUPER_CUP_METADATA.notes!.join(' '),
  enabled: true,
  includeInStats: true,
  sortOrder: 7923
};

function validateRows(rows: Array<{ year: number | null; placement: string; clubName?: string }>) {
  assert.deepEqual(rows.map((row) => [row.year, row.placement, row.clubName]).sort(), [
    [2006, 'CHAMPION', '穆拉塔'],
    [2008, 'CHAMPION', '穆拉塔'],
    [2009, 'CHAMPION', '穆拉塔'],
    [2015, 'RUNNER_UP', '穆拉塔']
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
  assert.equal(clubs.length, 1, '本批仅穆拉塔；新增球队需先核对关联范围');
  assert.equal(clubs[0].uid, '1301133');
  assert.equal(clubs[0].name, '穆拉塔');
  assert.equal(clubs[0].countryId, country.id);
  return { country, club: clubs[0] };
}

async function verifyRule(countryId: string) {
  const rule = await prisma.honorRule.findUniqueOrThrow({
    where: { code: 'CLUB_DOMESTIC_LEVEL_3_CUP' },
    include: { coefficients: true }
  });
  assert.equal(rule.enabled, true);
  assert.equal(rule.targetType, 'CLUB');
  assert.equal(rule.category, '国内');
  assert.equal(rule.level, '三级');
  assert.equal(rule.format, '杯赛');
  assert.equal(rule.scopeType, 'COUNTRY');
  assert.equal(rule.placementScope, 'TOP_TWO');
  assert.equal(rule.conversionType, 'NONE');
  assert.equal(rule.coefficient, 1);
  assert.equal(rule.qualityCoefficient, 0.5);
  assert.deepEqual([rule.championScore, rule.runnerUpScore], [1, 0.5]);
  assert.equal(rule.coefficients.filter((row) => row.countryId === countryId).length, 0);
}

async function preflight() {
  const { country, club } = await loadScope();
  await verifyRule(country.id);
  const matches = await prisma.competition.findMany({
    where: {
      OR: [
        { code: { in: [SAN_MARINO_SUPER_CUP_CODE, 'SAN_MARINO_FEDERAL_TROPHY'] } },
        {
          countryId: country.id,
          OR: [
            { name: { contains: '超级杯' } },
            { name: { contains: '联邦杯' } },
            { englishName: { contains: 'Federale', mode: 'insensitive' } },
            { englishName: { contains: 'Super', mode: 'insensitive' } }
          ]
        }
      ]
    },
    include: { editions: { include: { standings: true } } }
  });
  assert.ok(matches.length <= 1, '存在分开建档的超级杯或联邦杯，停止重复录入');
  if (matches[0]) {
    assert.equal(matches[0].code, SAN_MARINO_SUPER_CUP_CODE);
    for (const edition of matches[0].editions) {
      const source = SAN_MARINO_SUPER_CUP_PATCHES.find((row) => row.name === edition.name);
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
      patches: SAN_MARINO_SUPER_CUP_PATCHES,
      expected,
      validateOnly: true,
      completedMessage: ''
    });
  }
  console.log('预检通过：联邦杯与超级杯统一建档，穆拉塔UID及三级杯赛0.5国家系数一致。');
  return club;
}

async function verify() {
  const { country } = await loadScope();
  await verifyRule(country.id);
  const competition = await prisma.competition.findUniqueOrThrow({
    where: { code: SAN_MARINO_SUPER_CUP_CODE },
    include: {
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
        year: edition.year,
        placement: row.placement,
        clubName: row.club?.name
      }))
    )
  );
  for (const source of SAN_MARINO_SUPER_CUP_PATCHES) {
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
  assert.equal(row.baseHonorScore, 1.75);
  const details = row.competitionStats[competition.id].details;
  assert.equal(details.CHAMPION.length, 3);
  assert.equal(details.RUNNER_UP.length, 1);
  assert.ok(details.CHAMPION.every((entry) => entry.score === 0.5));
  assert.deepEqual(details.CHAMPION.map((entry) => entry.label).sort(), ['2006', '2008', '2009']);
  assert.equal(details.RUNNER_UP[0].score, 0.25);
  assert.equal(details.RUNNER_UP[0].label, '2015');
  console.log('回读通过：联邦杯26届加现代超级杯14届共40届，穆拉塔3冠1亚4条、1.75分。');
}

async function main() {
  const years = SAN_MARINO_SUPER_CUP_PATCHES.map((row) => row.year!);
  assert.deepEqual(
    years,
    Array.from({ length: 41 }, (_, index) => 1986 + index).filter((year) => year !== 2020)
  );
  assert.equal(new Set(years).size, expected.editions);
  assert.equal(years.filter((year) => year <= 2011).length, 26);
  assert.equal(years.filter((year) => year >= 2012).length, 14);
  validateRows(
    SAN_MARINO_SUPER_CUP_PATCHES.flatMap((edition) =>
      edition.standings.map((row) => ({
        ...row,
        year: edition.year ?? null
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
      where: { competition: { code: SAN_MARINO_SUPER_CUP_CODE } },
      include: { standings: true }
    })
  };
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS.filter((row) => row.code === 'UEFA'),
    countries,
    clubs: validateOnly ? SAN_MARINO_SUPER_CUP_CLUBS : [],
    competition: {
      code: SAN_MARINO_SUPER_CUP_CODE,
      primaryCountryName: '圣马力诺',
      create: { code: SAN_MARINO_SUPER_CUP_CODE, ...profile },
      update: profile,
      forceProfileFields: true
    },
    scope: { countryNames: ['圣马力诺'] },
    editions: validateOnly ? SAN_MARINO_SUPER_CUP_PATCHES : [],
    buildStandings: (edition) => edition.standings,
    expected: validateOnly ? expected : { editions: 0, standings: 0 },
    allowPartialStandings: true,
    validateOnly,
    completedMessage: '圣马力诺超级杯赛事资料已建立。'
  });
  if (validateOnly) return;
  await runCompetitionPatchSeed({
    prisma,
    patches: SAN_MARINO_SUPER_CUP_PATCHES,
    expected,
    completedMessage: '联邦杯及超级杯40届和穆拉塔4条荣誉已写入。'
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
  console.log('边界核对通过：未新增球队，穆拉塔资料和球员荣誉均保持不变。');
}

void runSeed(prisma, main);
