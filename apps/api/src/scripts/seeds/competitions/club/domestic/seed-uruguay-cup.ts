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
  URUGUAY_CUP_CLUBS,
  URUGUAY_CUP_CODE,
  URUGUAY_CUP_PATCHES,
  URUGUAY_CUP_URL
} from '../../../../data/competition-results/club/domestic/uruguay-cup.js';

const prisma = new PrismaClient();
const expected = { editions: 5, standings: 3 };

async function verify() {
  const competition = await prisma.competition.findUniqueOrThrow({
    where: { code: URUGUAY_CUP_CODE },
    include: {
      editions: {
        include: { standings: { include: { club: true } } },
        orderBy: { year: 'asc' }
      }
    }
  });
  assert.equal(competition.enabled, true);
  assert.equal(competition.includeInStats, true);
  assert.equal(competition.level, '一级');
  assert.equal(competition.format, '杯赛');
  assert.equal(competition.editions.length, expected.editions);
  for (const [index, edition] of competition.editions.entries()) {
    const source = URUGUAY_CUP_PATCHES[index];
    assert.equal(edition.name, source.name);
    assert.equal(edition.year, source.year);
    assert.equal(edition.season, source.season);
    assert.equal(edition.quantity, source.quantity);
    assert.equal(edition.externalUrl, source.externalUrl);
    assert.equal(edition.standingMode, 'FINAL_ONLY');
    assert.equal(edition.championShare, null);
    assert.equal(edition.championGroupKey, null);
    assert.deepEqual(
      edition.standings.map((row) => [row.placement, row.club?.name]),
      source.standings.map((row) => [row.placement, row.clubName])
    );
  }
  console.log('回读通过：乌拉圭杯5届、2冠1亚共3条，含2023延期届次及全部赛季外链。');
}

async function main() {
  const validateOnly = process.argv.includes('--validate-only');
  if (process.argv.includes('--verify-only')) return verify();
  for (const club of URUGUAY_CUP_CLUBS) {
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
    name: '乌拉圭杯',
    englishName: 'Copa Uruguay',
    shortName: '乌拉圭杯',
    alias: 'Copa AUF Uruguay、乌拉圭足协杯',
    externalUrl: URUGUAY_CUP_URL,
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.COUNTRY,
    category: '国内',
    level: '一级',
    format: '杯赛',
    lifecycleStatus: LifecycleStatus.CURRENT,
    description:
      '乌拉圭足球协会主办、2022年创办的全国性杯赛，职业及地方业余俱乐部参赛。赛制逐届调整，2026届包含职业组小组赛及后续淘汰赛。与1969历史杯赛、乌甲阶段赛及乌拉圭超级杯独立。',
    dataComplete: false,
    dataUpdatedAt: new Date('2026-12-07T00:00:00.000Z'),
    dataRemark:
      '2022-2026五届，关联国民2024亚军、2026冠军及佩纳罗尔2025冠军，共3条。库外球队名次留空并保留来源结果，不新增球队、不自动关联球员。2023届延期至2024-05-22，仍归2023不折半。仅冠亚军，国家系数0.5后冠军1.5分、亚军0.75分。',
    enabled: true,
    includeInStats: true,
    sortOrder: 16570
  };
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['乌拉圭']),
    clubs: validateOnly ? URUGUAY_CUP_CLUBS : [],
    competition: {
      code: URUGUAY_CUP_CODE,
      primaryCountryName: '乌拉圭',
      create: { code: URUGUAY_CUP_CODE, ...profile },
      update: profile,
      forceProfileFields: true
    },
    scope: { countryNames: ['乌拉圭'] },
    editions: validateOnly ? URUGUAY_CUP_PATCHES : [],
    buildStandings: (edition) => edition.standings,
    expected: validateOnly ? expected : { editions: 0, standings: 0 },
    allowPartialStandings: true,
    validateOnly,
    completedMessage: '乌拉圭杯赛事资料已建立。'
  });
  if (validateOnly) return;
  await runCompetitionPatchSeed({
    prisma,
    patches: URUGUAY_CUP_PATCHES,
    expected,
    completedMessage: '乌拉圭杯5届 / 库内两队3条冠亚军荣誉录入完成。'
  });
  await verify();
}

void runSeed(prisma, main);
