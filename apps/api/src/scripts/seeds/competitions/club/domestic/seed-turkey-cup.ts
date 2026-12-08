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
  TURKEY_CUP_CLUBS,
  TURKEY_CUP_CODE,
  TURKEY_CUP_PATCHES,
  TURKEY_CUP_URL
} from '../../../../data/competition-results/club/domestic/turkey-cup.js';

const prisma = new PrismaClient();
const expected = { editions: 64, standings: 80 };

async function verify() {
  const competition = await prisma.competition.findUniqueOrThrow({
    where: { code: TURKEY_CUP_CODE },
    include: {
      country: true,
      scopeCountries: { include: { country: true } },
      editions: { include: { standings: { include: { club: true } } } }
    }
  });
  assert.equal(competition.name, '土耳其杯');
  assert.equal(competition.shortName, '土耳其杯');
  assert.equal(competition.englishName, 'Turkish Cup');
  assert.equal(competition.targetType, CompetitionTargetType.CLUB);
  assert.equal(competition.scopeType, CompetitionScopeType.COUNTRY);
  assert.equal(competition.category, '国内');
  assert.equal(competition.level, '一级');
  assert.equal(competition.format, '杯赛');
  assert.equal(competition.lifecycleStatus, LifecycleStatus.CURRENT);
  assert.equal(competition.country?.uid, '799');
  assert.deepEqual(
    competition.scopeCountries.map((row) => row.country.name),
    ['土耳其']
  );
  assert.equal(competition.sortOrder, 7990);
  assert.equal(competition.externalUrl, TURKEY_CUP_URL);
  assert.equal(competition.dataComplete, false);
  assert.equal(competition.includeInStats, true);
  assert.equal(competition.enabled, true);
  assert.equal(competition.editions.length, expected.editions);
  const standings = competition.editions.flatMap((edition) => edition.standings);
  assert.equal(standings.length, expected.standings);
  assert.equal(standings.filter((row) => row.placement === 'CHAMPION').length, 47);
  assert.equal(standings.filter((row) => row.placement === 'RUNNER_UP').length, 33);
  const clubs = new Map(TURKEY_CUP_CLUBS.map((club) => [club.name, club.uid]));
  for (const source of TURKEY_CUP_PATCHES) {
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
  console.log('回读通过：土耳其杯64届、库内五队47冠33亚共80条，每届外链及名次一致。');
}

async function main() {
  const validateOnly = process.argv.includes('--validate-only');
  if (process.argv.includes('--verify-only')) return verify();
  for (const club of TURKEY_CUP_CLUBS) {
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
    name: '土耳其杯',
    englishName: 'Turkish Cup',
    shortName: '土耳其杯',
    alias: 'Türkiye Kupası、Federasyon Kupası、Fortis Türkiye Kupası、Ziraat Türkiye Kupası',
    externalUrl: TURKEY_CUP_URL,
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.COUNTRY,
    category: '国内',
    level: '一级',
    format: '杯赛',
    lifecycleStatus: LifecycleStatus.CURRENT,
    description:
      '土耳其足协主办的全国主要杯赛，1962创办，首届1962-63。历史上采用过淘汰赛、小组赛、单场及两回合决赛，历次名称及冠名沿用同一赛事；1980-81至1991-92称Federasyon Kupası，不与1956-57、1957-58独立的联合会杯混同，与土超和土耳其超级杯分别建档。',
    dataComplete: false,
    dataUpdatedAt: new Date('2026-12-07T00:00:00.000Z'),
    dataRemark:
      '1962-63至2025-26共64届，关联库内五队47冠33亚共80条；库外名次留空并保留原始结果，不新增俱乐部、不自动关联球员。2010-11亚军İstanbul BB SK对应现有巴萨克赛尔UID130343并备注时名。1965-66加拉塔萨雷1-0贝西克塔斯，1966-67阿尔泰与哥兹泰佩2-2后掷硬币夺冠，按RSSSF纠正维基说明错位。2025-26特拉布宗体育2-1科尼亚体育；2026-27未完赛不录。国内一级杯赛仅冠亚军，基础3/1.5乘默认国家系数0.5后为1.5/0.75分，无频率、规模或冠军分摊，不推定季殿军。参赛队数未逐届核实留空，每届有RSSSF逐届外链。',
    enabled: true,
    includeInStats: true,
    sortOrder: 7990
  };
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['土耳其']),
    clubs: validateOnly ? TURKEY_CUP_CLUBS : [],
    competition: {
      code: TURKEY_CUP_CODE,
      primaryCountryName: '土耳其',
      create: { code: TURKEY_CUP_CODE, ...profile },
      update: profile,
      forceProfileFields: true
    },
    scope: { countryNames: ['土耳其'] },
    editions: validateOnly ? TURKEY_CUP_PATCHES : [],
    buildStandings: (edition) => edition.standings,
    expected: validateOnly ? expected : { editions: 0, standings: 0 },
    allowPartialStandings: true,
    validateOnly,
    completedMessage: '土耳其杯赛事资料已建立。'
  });
  if (validateOnly) return;
  await runCompetitionPatchSeed({
    prisma,
    patches: TURKEY_CUP_PATCHES,
    expected,
    completedMessage: '土耳其杯64届 / 库内五队80条冠亚军荣誉录入完成。'
  });
  await verify();
}

void runSeed(prisma, main);
