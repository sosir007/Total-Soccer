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
  URUGUAY_SEGUNDA_DIVISION_CLUBS,
  URUGUAY_SEGUNDA_DIVISION_CODE,
  URUGUAY_SEGUNDA_DIVISION_PATCHES,
  URUGUAY_SEGUNDA_DIVISION_URL
} from '../../../../data/competition-results/club/domestic/uruguay-segunda-division.js';

const prisma = new PrismaClient();
const expected = { editions: 85, standings: 18 };

async function verify() {
  const competition = await prisma.competition.findUniqueOrThrow({
    where: { code: URUGUAY_SEGUNDA_DIVISION_CODE },
    include: {
      country: true,
      scopeCountries: { include: { country: true } },
      editions: {
        include: { standings: { include: { club: true } } }
      }
    }
  });
  assert.equal(competition.name, '乌拉圭足球乙级联赛');
  assert.equal(competition.shortName, '乌乙');
  assert.equal(competition.targetType, CompetitionTargetType.CLUB);
  assert.equal(competition.scopeType, CompetitionScopeType.COUNTRY);
  assert.equal(competition.category, '国内');
  assert.equal(competition.level, '二级');
  assert.equal(competition.format, '联赛');
  assert.equal(competition.lifecycleStatus, LifecycleStatus.CURRENT);
  assert.equal(competition.country?.name, '乌拉圭');
  assert.equal(competition.country?.uid, '1657');
  assert.deepEqual(
    competition.scopeCountries.map((row) => row.country.name),
    ['乌拉圭']
  );
  assert.equal(competition.sortOrder, 16570);
  assert.equal(competition.externalUrl, URUGUAY_SEGUNDA_DIVISION_URL);
  assert.equal(competition.dataComplete, false);
  assert.equal(competition.includeInStats, true);
  assert.equal(competition.enabled, true);
  assert.equal(competition.editions.length, expected.editions);
  assert.equal(
    competition.editions.reduce((total, edition) => total + edition.standings.length, 0),
    expected.standings
  );
  for (const source of URUGUAY_SEGUNDA_DIVISION_PATCHES) {
    const edition = competition.editions.find((row) => row.name === source.name);
    assert.ok(edition, `缺少届次${source.name}`);
    assert.equal(edition.season, source.season);
    assert.equal(edition.year, source.year);
    assert.equal(edition.quantity, source.quantity);
    assert.equal(edition.host, source.host);
    assert.equal(edition.externalUrl, source.externalUrl);
    assert.equal(edition.remark, source.remark);
    assert.equal(edition.standingMode, source.standingMode);
    assert.equal(edition.championShare, source.championShare);
    assert.equal(edition.championGroupKey, source.championGroupKey);
    assert.deepEqual(
      edition.standings.map((row) => [row.placement, row.club?.name, row.remark]).sort(),
      source.standings.map((row) => [row.placement, row.clubName, row.remark]).sort()
    );
  }
  console.log('回读通过：现代乌乙85届、库内两队8冠4亚6季共18条，含2009-10亚军说明及2016两冠分摊。');
}

async function main() {
  const validateOnly = process.argv.includes('--validate-only');
  if (process.argv.includes('--verify-only')) return verify();
  for (const club of URUGUAY_SEGUNDA_DIVISION_CLUBS) {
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
    name: '乌拉圭足球乙级联赛',
    englishName: 'Segunda División Profesional',
    shortName: '乌乙',
    alias: 'Primera División B、Primera B、Segunda División、Uruguayan Segunda División',
    externalUrl: URUGUAY_SEGUNDA_DIVISION_URL,
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.COUNTRY,
    category: '国内',
    level: '二级',
    format: '联赛',
    lifecycleStatus: LifecycleStatus.CURRENT,
    description:
      '乌拉圭足协主办的职业第二级别联赛，1942创办，早期名为Primera División B（Primera B），1996起称Segunda División Profesional。独立于1903-1914旧乙级和1915-1941旧中级联赛；只记本赛事最终荣誉，开闭幕赛阶段冠军不重复计入，升级名额与最终名次逐届区分。',
    dataComplete: false,
    dataUpdatedAt: new Date('2026-12-07T00:00:00.000Z'),
    dataRemark:
      '1942-2026共85个已授冠届次，1948未完成不建。只关联库内多瑙河3冠1亚1季、贝拉维斯塔5冠3亚5季共18条；其余冠军保留来源名称，亚季军未全量补齐，未核参赛数留空。2009-10贝拉维斯塔年度榜第三，附加赛后西语资料明确为亚军，保留说明，不重复记季军。基础2/0.8/0.5乘国家系数0.5后为1/0.4/0.25分；2005与2005-06不折半，2015-16和2016按同一结束年两冠各计1/2冠军分。1922旧中级联赛暂不录，1959中级已属三级；不新增球队、不自动关联球员。',
    enabled: true,
    includeInStats: true,
    sortOrder: 16570
  };
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['乌拉圭']),
    clubs: validateOnly ? URUGUAY_SEGUNDA_DIVISION_CLUBS : [],
    competition: {
      code: URUGUAY_SEGUNDA_DIVISION_CODE,
      primaryCountryName: '乌拉圭',
      create: { code: URUGUAY_SEGUNDA_DIVISION_CODE, ...profile },
      update: profile,
      forceProfileFields: true
    },
    scope: { countryNames: ['乌拉圭'] },
    editions: validateOnly ? URUGUAY_SEGUNDA_DIVISION_PATCHES : [],
    buildStandings: (edition) => edition.standings,
    expected: validateOnly ? expected : { editions: 0, standings: 0 },
    allowPartialStandings: true,
    validateOnly,
    completedMessage: '乌拉圭足球乙级联赛赛事资料已建立。'
  });
  if (validateOnly) return;
  await runCompetitionPatchSeed({
    prisma,
    patches: URUGUAY_SEGUNDA_DIVISION_PATCHES,
    expected,
    completedMessage: '现代乌乙85届 / 库内两队18条冠亚季军荣誉录入完成。'
  });
  await verify();
}

void runSeed(prisma, main);
