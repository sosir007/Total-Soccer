import assert from 'node:assert/strict';
import {
  CompetitionScopeType,
  CompetitionTargetType,
  LifecycleStatus,
  PrismaClient
} from '@prisma/client';
import {
  runCompetitionPatchSeed,
  runCompetitionSeed,
  runSeed
} from '../../../../helpers/competition-seed.js';
import { CONFEDERATION_SEEDS, pickSeedCountries } from '../../../../helpers/seed-data.js';
import {
  URUGUAY_SUPER_CUP_CLUBS,
  URUGUAY_SUPER_CUP_CODE,
  URUGUAY_SUPER_CUP_PATCHES,
  URUGUAY_SUPER_CUP_URL
} from '../../../../data/competition-results/club/domestic/uruguay-super-cup.js';

const prisma = new PrismaClient();
const expected = { editions: 9, standings: 12 };

async function verify() {
  const competition = await prisma.competition.findUniqueOrThrow({
    where: { code: URUGUAY_SUPER_CUP_CODE },
    include: {
      editions: { include: { standings: { include: { club: true } } }, orderBy: { year: 'asc' } }
    }
  });
  assert.equal(competition.enabled, true);
  assert.equal(competition.includeInStats, true);
  assert.equal(competition.category, '国内');
  assert.equal(competition.level, '三级');
  assert.equal(competition.format, '杯赛');
  assert.equal(competition.editions.length, expected.editions);
  for (const [index, edition] of competition.editions.entries()) {
    const source = URUGUAY_SUPER_CUP_PATCHES[index];
    assert.equal(edition.name, source.name);
    assert.equal(edition.year, source.year);
    assert.equal(edition.season, source.season);
    assert.equal(edition.quantity, 2);
    assert.equal(edition.externalUrl, source.externalUrl);
    assert.equal(edition.remark, source.remark);
    assert.equal(edition.standingMode, 'FINAL_ONLY');
    assert.equal(edition.championShare, null);
    assert.equal(edition.championGroupKey, null);
    assert.deepEqual(
      edition.standings.map((row) => `${row.placement}:${row.club?.name}`).sort(),
      source.standings.map((row) => `${row.placement}:${row.clubName}`).sort()
    );
  }
  const rows = competition.editions.flatMap((edition) => edition.standings);
  assert.equal(rows.length, expected.standings);
  for (const [uid, champions, runners] of [
    ['1921', 3, 4],
    ['1922', 3, 2]
  ] as const) {
    assert.equal(
      rows.filter((row) => row.club?.uid === uid && row.placement === 'CHAMPION').length,
      champions
    );
    assert.equal(
      rows.filter((row) => row.club?.uid === uid && row.placement === 'RUNNER_UP').length,
      runners
    );
  }
  console.log('回读通过：乌拉圭超级杯9届，国民3冠4亚、佩纳罗尔3冠2亚，共12条及9个赛季外链。');
}

async function main() {
  const validateOnly = process.argv.includes('--validate-only');
  if (process.argv.includes('--verify-only')) return verify();
  for (const club of URUGUAY_SUPER_CUP_CLUBS) {
    const matches = await prisma.club.findMany({
      where: { OR: [{ uid: club.uid }, { name: club.name }] },
      select: { uid: true, name: true, countryRef: { select: { name: true } } }
    });
    assert.equal(matches.length, 1, `${club.name}缺失或UID/名称冲突`);
    assert.equal(matches[0].uid, club.uid);
    assert.equal(matches[0].name, club.name);
    assert.equal(matches[0].countryRef?.name, '乌拉圭');
  }
  const profile = {
    name: '乌拉圭超级杯',
    englishName: 'Supercopa Uruguaya',
    shortName: '乌超杯',
    alias: 'Uruguayan Supercup、Uruguayan Super Cup',
    externalUrl: URUGUAY_SUPER_CUP_URL,
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.COUNTRY,
    category: '国内',
    level: '三级',
    format: '杯赛',
    lifecycleStatus: LifecycleStatus.CURRENT,
    description:
      '乌拉圭足球协会主办、2018创办的年度单场超级杯。通常由上季乌甲总冠军与中间赛冠军参赛，双冠时由中间赛亚军递补；2022届改由开幕赛冠军科洛尼亚广场参赛。平局加时，再平点球决胜，与乌拉圭杯及联赛杯分别记录。',
    dataComplete: false,
    dataUpdatedAt: new Date('2026-12-07T00:00:00.000Z'),
    dataRemark:
      '2018-2026九届，库内国民3冠4亚、佩纳罗尔3冠2亚共12条，其余名次留空并在届次备注保留。仅冠亚军，按超级杯自身年份归档；国内三级杯赛，国家系数0.5后冠军0.5分、亚军0.25分，不作频率、规模或冠军分摊。不新增球队、不自动关联球员。',
    enabled: true,
    includeInStats: true,
    sortOrder: 16570
  };
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['乌拉圭']),
    clubs: validateOnly ? URUGUAY_SUPER_CUP_CLUBS : [],
    competition: {
      code: URUGUAY_SUPER_CUP_CODE,
      primaryCountryName: '乌拉圭',
      create: { code: URUGUAY_SUPER_CUP_CODE, ...profile },
      update: profile,
      forceProfileFields: true
    },
    scope: { countryNames: ['乌拉圭'] },
    editions: validateOnly ? URUGUAY_SUPER_CUP_PATCHES : [],
    buildStandings: (edition) => edition.standings,
    expected: validateOnly ? expected : { editions: 0, standings: 0 },
    allowPartialStandings: true,
    validateOnly,
    completedMessage: '乌拉圭超级杯赛事资料已建立。'
  });
  if (validateOnly) return;
  await runCompetitionPatchSeed({
    prisma,
    patches: URUGUAY_SUPER_CUP_PATCHES,
    expected,
    completedMessage: '乌拉圭超级杯9届 / 库内两队12条冠亚军荣誉录入完成。'
  });
  await verify();
}

void runSeed(prisma, main);
