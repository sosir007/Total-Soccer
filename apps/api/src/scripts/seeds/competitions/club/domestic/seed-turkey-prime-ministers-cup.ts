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
  TURKEY_PRIME_MINISTERS_CUP_CLUBS,
  TURKEY_PRIME_MINISTERS_CUP_CODE,
  TURKEY_PRIME_MINISTERS_CUP_PATCHES,
  TURKEY_PRIME_MINISTERS_CUP_URL
} from '../../../../data/competition-results/club/domestic/turkey-prime-ministers-cup.js';

const prisma = new PrismaClient();
const expected = { editions: 35, standings: 41 };

async function verify() {
  const competition = await prisma.competition.findUniqueOrThrow({
    where: { code: TURKEY_PRIME_MINISTERS_CUP_CODE },
    include: {
      country: true,
      scopeCountries: { include: { country: true } },
      editions: { include: { standings: { include: { club: true } } } }
    }
  });
  assert.equal(competition.name, '土耳其总理杯');
  assert.equal(competition.shortName, '总理杯');
  assert.equal(competition.englishName, "Prime Minister's Cup");
  assert.equal(competition.targetType, CompetitionTargetType.CLUB);
  assert.equal(competition.scopeType, CompetitionScopeType.COUNTRY);
  assert.equal(competition.category, '国内');
  assert.equal(competition.level, '三级');
  assert.equal(competition.format, '杯赛');
  assert.equal(competition.lifecycleStatus, LifecycleStatus.DISCONTINUED);
  assert.equal(competition.country?.uid, '799');
  assert.deepEqual(
    competition.scopeCountries.map((row) => row.country.name),
    ['土耳其']
  );
  assert.equal(competition.sortOrder, 7990);
  assert.equal(competition.externalUrl, TURKEY_PRIME_MINISTERS_CUP_URL);
  assert.equal(competition.dataComplete, false);
  assert.equal(competition.includeInStats, true);
  assert.equal(competition.enabled, true);
  assert.equal(competition.editions.length, expected.editions);
  const standings = competition.editions.flatMap((edition) => edition.standings);
  assert.equal(standings.length, expected.standings);
  assert.equal(standings.filter((row) => row.placement === 'CHAMPION').length, 24);
  assert.equal(standings.filter((row) => row.placement === 'RUNNER_UP').length, 17);
  const clubs = new Map(TURKEY_PRIME_MINISTERS_CUP_CLUBS.map((club) => [club.name, club.uid]));
  for (const source of TURKEY_PRIME_MINISTERS_CUP_PATCHES) {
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
      edition.standings.map((row) => [row.placement, row.club?.name]).sort(),
      source.standings.map((row) => [row.placement, row.clubName]).sort()
    );
    for (const standing of edition.standings) {
      assert.ok(standing.club && clubs.has(standing.club.name));
      assert.equal(standing.club.uid, clubs.get(standing.club.name));
    }
  }
  console.log('回读通过：土耳其总理杯35届、库内四队24冠17亚共41条，每届来源外链及名次一致。');
}

async function main() {
  const validateOnly = process.argv.includes('--validate-only');
  if (process.argv.includes('--verify-only')) return verify();
  for (const club of TURKEY_PRIME_MINISTERS_CUP_CLUBS) {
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
    name: '土耳其总理杯',
    englishName: "Prime Minister's Cup",
    shortName: '总理杯',
    alias: 'Başbakanlık Kupası、Chancellor Cup',
    externalUrl: TURKEY_PRIME_MINISTERS_CUP_URL,
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.COUNTRY,
    category: '国内',
    level: '三级',
    format: '杯赛',
    lifecycleStatus: LifecycleStatus.DISCONTINUED,
    description:
      '土耳其足协组织的历史杯赛，1944创办、1998停办。1944-1950主要由足球锦标赛与全国联赛冠军对阵，1966-1970由第二级别联赛与全国业余锦标赛冠军对阵，1971起主要由顶级联赛和杯赛亚军参加，存在资格递补例外。三阶段统一建档，与总统杯/超级杯、土耳其杯、阿塔图尔克杯独立。',
    dataComplete: false,
    dataUpdatedAt: new Date('2026-12-07T00:00:00.000Z'),
    dataRemark:
      '1944-1947、1950、1966-1981及1985-1998共35届，仅关联库内四队24冠17亚共41条：费内巴切8/7、贝西克塔斯6/2、特拉布宗体育5/6、加拉塔萨雷5/2；库外名次留空并保留结果，不新增俱乐部、不自动关联球员。停办届次不建荣誉，不并入1998或2000阿塔图尔克杯。特拉布宗伊德曼奥贾不映射特拉布宗体育；阿达纳德米尔与阿达纳体育分别记录。1976、1987、1995点球比分来源冲突但冠亚军一致，暂不写死具体点球比分。按确认的项目权重归国内三级杯赛，仅冠亚军，基础1/0.5乘默认国家系数0.5后为0.5/0.25分，无频率、规模或冠军分摊，无季殿军。自然年归档，每届两队，附RSSSF来源外链。',
    enabled: true,
    includeInStats: true,
    sortOrder: 7990
  };
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['土耳其']),
    clubs: validateOnly ? TURKEY_PRIME_MINISTERS_CUP_CLUBS : [],
    competition: {
      code: TURKEY_PRIME_MINISTERS_CUP_CODE,
      primaryCountryName: '土耳其',
      create: { code: TURKEY_PRIME_MINISTERS_CUP_CODE, ...profile },
      update: profile,
      forceProfileFields: true
    },
    scope: { countryNames: ['土耳其'] },
    editions: validateOnly ? TURKEY_PRIME_MINISTERS_CUP_PATCHES : [],
    buildStandings: (edition) => edition.standings,
    expected: validateOnly ? expected : { editions: 0, standings: 0 },
    allowPartialStandings: true,
    validateOnly,
    completedMessage: '土耳其总理杯赛事资料已建立。'
  });
  if (validateOnly) return;
  await runCompetitionPatchSeed({
    prisma,
    patches: TURKEY_PRIME_MINISTERS_CUP_PATCHES,
    expected,
    completedMessage: '土耳其总理杯35届 / 库内四队41条冠亚军荣誉录入完成。'
  });
  await verify();
}

void runSeed(prisma, main);
