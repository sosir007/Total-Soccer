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
import { MANUAL_CLUB_SEEDS } from '../../../../data/manual-club-seeds.js';
import {
  TURKEY_SUPER_LIG_CLUBS,
  TURKEY_SUPER_LIG_CODE,
  TURKEY_SUPER_LIG_PATCHES,
  TURKEY_SUPER_LIG_URL
} from '../../../../data/competition-results/club/domestic/turkey-super-lig.js';

const prisma = new PrismaClient();
const expected = { editions: 68, standings: 179 };

async function verify() {
  const competition = await prisma.competition.findUniqueOrThrow({
    where: { code: TURKEY_SUPER_LIG_CODE },
    include: {
      country: true,
      scopeCountries: { include: { country: true } },
      editions: { include: { standings: { include: { club: true } } } }
    }
  });
  assert.equal(competition.name, '土耳其足球超级联赛');
  assert.equal(competition.shortName, '土超');
  assert.equal(competition.targetType, CompetitionTargetType.CLUB);
  assert.equal(competition.scopeType, CompetitionScopeType.COUNTRY);
  assert.equal(competition.category, '国内');
  assert.equal(competition.level, '一级');
  assert.equal(competition.format, '联赛');
  assert.equal(competition.lifecycleStatus, LifecycleStatus.CURRENT);
  assert.equal(competition.country?.uid, '799');
  assert.deepEqual(
    competition.scopeCountries.map((row) => row.country.name),
    ['土耳其']
  );
  assert.equal(competition.sortOrder, 7990);
  assert.equal(competition.externalUrl, TURKEY_SUPER_LIG_URL);
  assert.equal(competition.dataComplete, false);
  assert.equal(competition.includeInStats, true);
  assert.equal(competition.enabled, true);
  assert.equal(competition.editions.length, expected.editions);
  assert.equal(
    competition.editions.reduce((total, edition) => total + edition.standings.length, 0),
    expected.standings
  );
  const clubs = new Map(TURKEY_SUPER_LIG_CLUBS.map((club) => [club.name, club.uid]));
  for (const source of TURKEY_SUPER_LIG_PATCHES) {
    const edition = competition.editions.find((row) => row.name === source.name);
    assert.ok(edition, `缺少届次${source.name}`);
    for (const field of [
      'season',
      'year',
      'quantity',
      'host',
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
  const besiktas = await prisma.club.findFirstOrThrow({
    where: { uid: '1866', name: '贝西克塔斯' },
    include: { countryRef: true }
  });
  assert.equal(besiktas.englishName, 'Beşiktaş JK');
  assert.equal(besiktas.countryRef?.name, '土耳其');
  console.log(
    '回读通过：土超68届、库内五队67冠63亚49季共179条，每届外链及名次一致；贝西克塔斯UID1866。'
  );
}

async function main() {
  const validateOnly = process.argv.includes('--validate-only');
  if (process.argv.includes('--verify-only')) return verify();
  const besiktas = MANUAL_CLUB_SEEDS.find((club) => club.uid === '1866');
  assert.ok(besiktas, '贝西克塔斯手动俱乐部资料缺失');
  for (const club of TURKEY_SUPER_LIG_CLUBS) {
    const matches = await prisma.club.findMany({
      where: { OR: [{ uid: club.uid }, { name: club.name }] },
      select: { uid: true, name: true, countryRef: { select: { name: true } } }
    });
    assert.ok(matches.length <= 1, `${club.name} UID/名称冲突`);
    if (!matches.length) {
      assert.equal(club.uid, besiktas.uid, `未授权新增${club.name}`);
      continue;
    }
    assert.equal(matches[0].uid, club.uid);
    assert.equal(matches[0].name, club.name);
    assert.equal(matches[0].countryRef?.name, '土耳其');
  }
  const profile = {
    name: '土耳其足球超级联赛',
    englishName: 'Süper Lig',
    shortName: '土超',
    alias:
      '土耳其超级联赛、Millî Lig、Turkish National League、Türkiye 1. Futbol Ligi、Trendyol Süper Lig',
    externalUrl: TURKEY_SUPER_LIG_URL,
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.COUNTRY,
    category: '国内',
    level: '一级',
    format: '联赛',
    lifecycleStatus: LifecycleStatus.CURRENT,
    description:
      '土耳其全国最高级别职业联赛，1959创办。Millî Lig、Türkiye 1. Futbol Ligi及Süper Lig历史名称统一建档，不与当前第二级别TFF 1. Lig混同。按最终全国名次，不重复记录小组、常规赛或争冠附加赛阶段头衔。',
    dataComplete: false,
    dataUpdatedAt: new Date('2026-12-07T00:00:00.000Z'),
    dataRemark:
      '1959至2025-26共68届，库内五队67冠63亚49季共179条；仅新增贝西克塔斯UID1866，库外名次留空并备注，不自动关联球员。1959分组后决赛仅冠亚军，无全国季军。1962-63、2011-12采用最终争冠阶段排名；2010-11采用足协认定的费内巴切冠军。1956-57、1957-58联合会杯及更早全国赛事独立，不混入，故贝西克塔斯土超14冠而非含联合会杯16冠，加拉塔萨雷11亚而非13亚。2026-27未完赛不录。国内一级联赛基础8/3.2/2乘土耳其默认系数0.5后为4/1.6/1分，无频率、规模或冠军分摊，每届有来源外链。',
    enabled: true,
    includeInStats: true,
    sortOrder: 7990
  };
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['土耳其']),
    clubs: validateOnly
      ? [...TURKEY_SUPER_LIG_CLUBS.filter((club) => club.uid !== besiktas.uid), besiktas]
      : [besiktas],
    competition: {
      code: TURKEY_SUPER_LIG_CODE,
      primaryCountryName: '土耳其',
      create: { code: TURKEY_SUPER_LIG_CODE, ...profile },
      update: profile,
      forceProfileFields: true
    },
    scope: { countryNames: ['土耳其'] },
    editions: validateOnly ? TURKEY_SUPER_LIG_PATCHES : [],
    buildStandings: (edition) => edition.standings,
    expected: validateOnly ? expected : { editions: 0, standings: 0 },
    allowPartialStandings: true,
    validateOnly,
    completedMessage: '土超赛事资料与贝西克塔斯已建立。'
  });
  if (validateOnly) return;
  await runCompetitionPatchSeed({
    prisma,
    patches: TURKEY_SUPER_LIG_PATCHES,
    expected,
    completedMessage: '土超68届 / 库内五队179条冠亚季军荣誉录入完成。'
  });
  await verify();
}

void runSeed(prisma, main);
