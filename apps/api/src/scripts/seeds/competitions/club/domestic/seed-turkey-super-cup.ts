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
  TURKEY_SUPER_CUP_CLUBS,
  TURKEY_SUPER_CUP_METADATA,
  TURKEY_SUPER_CUP_CODE,
  TURKEY_SUPER_CUP_PATCHES,
  TURKEY_SUPER_CUP_URL
} from '../../../../data/competition-results/club/domestic/turkey-super-cup.js';

const prisma = new PrismaClient();
const expected = { editions: 52, standings: 103 };

async function verify() {
  const competition = await prisma.competition.findUniqueOrThrow({
    where: { code: TURKEY_SUPER_CUP_CODE },
    include: {
      country: true,
      scopeCountries: { include: { country: true } },
      editions: { include: { standings: { include: { club: true } } } }
    }
  });
  assert.equal(competition.name, '土耳其超级杯');
  assert.equal(competition.shortName, '土超杯');
  assert.equal(competition.englishName, 'Turkish Super Cup');
  assert.equal(competition.targetType, CompetitionTargetType.CLUB);
  assert.equal(competition.scopeType, CompetitionScopeType.COUNTRY);
  assert.equal(competition.category, '国内');
  assert.equal(competition.level, '三级');
  assert.equal(competition.format, '杯赛');
  assert.equal(competition.lifecycleStatus, LifecycleStatus.CURRENT);
  assert.equal(competition.country?.uid, '799');
  assert.deepEqual(
    competition.scopeCountries.map((row) => row.country.name),
    ['土耳其']
  );
  assert.equal(competition.sortOrder, 7990);
  assert.equal(competition.externalUrl, TURKEY_SUPER_CUP_URL);
  assert.equal(competition.dataComplete, false);
  assert.equal(competition.includeInStats, true);
  assert.equal(competition.enabled, true);
  assert.equal(competition.editions.length, expected.editions);
  const standings = competition.editions.flatMap((edition) => edition.standings);
  assert.equal(standings.length, expected.standings);
  assert.equal(standings.filter((row) => row.placement === 'CHAMPION').length, 47);
  assert.equal(standings.filter((row) => row.placement === 'RUNNER_UP').length, 37);
  const clubs = new Map(TURKEY_SUPER_CUP_CLUBS.map((club) => [club.name, club.uid]));
  for (const source of TURKEY_SUPER_CUP_PATCHES) {
    const edition = competition.editions.find((row) => row.name === source.name);
    assert.ok(edition, `缺少届次${source.name}`);
    for (const field of [
      'season',
      'year',
      'quantity',
      'externalUrl',
      'remark',
      'standingMode',
      'championShare',
      'championGroupKey'
    ] as const) {
      assert.equal(edition[field] ?? null, source[field] ?? null, `${source.name}:${field}`);
    }
    assert.deepEqual(
      edition.standings.map((row) => [row.placement, row.club?.name, row.remark ?? null]).sort(),
      source.standings.map((row) => [row.placement, row.clubName, row.remark ?? null]).sort()
    );
    for (const standing of edition.standings) {
      assert.ok(standing.club && clubs.has(standing.club.name));
      assert.equal(standing.club.uid, clubs.get(standing.club.name));
    }
  }
  console.log('回读通过：52届、103条名次，逐届核对一致。');
}

async function main() {
  const validateOnly = process.argv.includes('--validate-only');
  if (process.argv.includes('--verify-only')) return verify();
  for (const club of TURKEY_SUPER_CUP_CLUBS) {
    const matches = await prisma.club.findMany({
      where: { OR: [{ uid: club.uid }, { name: club.name }] },
      select: { uid: true, name: true, countryRef: { select: { name: true } } }
    });
    assert.equal(matches.length, 1, `${club.name}缺失或UID/名称冲突`);
    assert.equal(matches[0].uid, club.uid);
    assert.equal(matches[0].name, club.name);
    assert.equal(matches[0].countryRef?.name, '土耳其');
  }
  const profile = {
    name: '土耳其超级杯',
    englishName: 'Turkish Super Cup',
    shortName: '土超杯',
    alias:
      'TFF Süper Kupa、Turkcell Süper Kupa、Cumhurbaşkanlığı Kupası、Devlet Başkanlığı Kupası、土耳其总统杯、国家元首杯',
    externalUrl: TURKEY_SUPER_CUP_URL,
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.COUNTRY,
    category: '国内',
    level: '三级',
    format: '杯赛',
    lifecycleStatus: LifecycleStatus.CURRENT,
    description:
      '土耳其足协主办的超级杯，1966创办。1966-1998总统杯（含1981、1982国家元首杯）与2006起超级杯统一建档。此前通常由联赛、杯赛冠军或依当届规则递补的球队对阵；2025届起采用四队淘汰制。2000阿塔图尔克杯、总理杯不并入。',
    dataComplete: true,
    dataUpdatedAt: new Date(`${TURKEY_SUPER_CUP_METADATA.lastVerifiedAt}T00:00:00.000Z`),
    dataRemark: TURKEY_SUPER_CUP_METADATA.notes!.join(' '),
    enabled: true,
    includeInStats: true,
    sortOrder: 7990
  };
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['土耳其']),
    clubs: validateOnly ? TURKEY_SUPER_CUP_CLUBS : [],
    competition: {
      code: TURKEY_SUPER_CUP_CODE,
      primaryCountryName: '土耳其',
      create: { code: TURKEY_SUPER_CUP_CODE, ...profile },
      update: profile,
      forceProfileFields: true
    },
    scope: { countryNames: ['土耳其'] },
    editions: validateOnly ? TURKEY_SUPER_CUP_PATCHES : [],
    buildStandings: (edition) => edition.standings,
    expected: validateOnly ? expected : { editions: 0, standings: 0 },
    allowPartialStandings: true,
    validateOnly,
    completedMessage: '土耳其超级杯赛事资料已建立。'
  });
  if (validateOnly) return;
  await runCompetitionPatchSeed({
    prisma,
    patches: TURKEY_SUPER_CUP_PATCHES,
    expected,
    completedMessage: '52届 / 103条名次录入完成。'
  });
  await verify();
}

void runSeed(prisma, main);
