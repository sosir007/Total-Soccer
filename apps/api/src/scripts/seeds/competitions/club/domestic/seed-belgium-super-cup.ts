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
  BELGIUM_SUPER_CUP_CLUBS,
  BELGIUM_SUPER_CUP_CODE,
  BELGIUM_SUPER_CUP_PATCHES,
  BELGIUM_SUPER_CUP_URL
} from '../../../../data/competition-results/club/domestic/belgium-super-cup.js';

const prisma = new PrismaClient();
const expected = { editions: 46, standings: 76 };

async function verify() {
  const competition = await prisma.competition.findUniqueOrThrow({
    where: { code: BELGIUM_SUPER_CUP_CODE },
    include: {
      country: true,
      scopeCountries: { include: { country: true } },
      editions: { include: { standings: { include: { club: true } } }, orderBy: { year: 'asc' } }
    }
  });
  assert.equal(competition.name, '比利时超级杯');
  assert.equal(competition.shortName, '比超杯');
  assert.equal(competition.externalUrl, BELGIUM_SUPER_CUP_URL);
  assert.equal(competition.targetType, 'CLUB');
  assert.equal(competition.scopeType, 'COUNTRY');
  assert.equal(competition.lifecycleStatus, 'CURRENT');
  assert.equal(competition.enabled, true);
  assert.equal(competition.includeInStats, true);
  assert.equal(competition.dataComplete, false);
  assert.equal(competition.category, '国内');
  assert.equal(competition.level, '三级');
  assert.equal(competition.format, '杯赛');
  assert.equal(competition.sortOrder, 7570);
  assert.equal(competition.country?.uid, '757');
  assert.deepEqual(
    competition.scopeCountries.map((row) => row.country.name),
    ['比利时']
  );
  assert.equal(competition.editions.length, expected.editions);
  const clubs = new Map(BELGIUM_SUPER_CUP_CLUBS.map((club) => [club.name, club.uid]));
  for (const [index, edition] of competition.editions.entries()) {
    const source = BELGIUM_SUPER_CUP_PATCHES[index];
    for (const field of [
      'name',
      'season',
      'year',
      'quantity',
      'externalUrl',
      'remark',
      'standingMode',
      'championShare',
      'championGroupKey'
    ] as const) {
      assert.equal(edition[field], source[field], `${source.name}:${field}`);
    }
    assert.deepEqual(
      edition.standings.map((row) => [row.placement, row.club?.name, row.remark]).sort(),
      source.standings.map((row) => [row.placement, row.clubName, row.remark]).sort()
    );
    for (const row of edition.standings) {
      assert.ok(row.club && clubs.has(row.club.name));
      assert.equal(row.club.uid, clubs.get(row.club.name));
    }
  }
  const rows = competition.editions.flatMap((edition) => edition.standings);
  assert.equal(rows.length, expected.standings);
  assert.equal(rows.filter((row) => row.placement === 'CHAMPION').length, 43);
  assert.equal(rows.filter((row) => row.placement === 'RUNNER_UP').length, 33);
  assert.equal(
    await prisma.playerTeamHonor.count({
      where: { standing: { edition: { competitionId: competition.id } } }
    }),
    0
  );
  console.log('回读通过：比利时超级杯46届、库内九队43冠33亚共76条，名次、UID及届次外链一致。');
}

async function main() {
  const validateOnly = process.argv.includes('--validate-only');
  if (process.argv.includes('--verify-only')) return verify();
  for (const club of BELGIUM_SUPER_CUP_CLUBS) {
    const matches = await prisma.club.findMany({
      where: { OR: [{ uid: club.uid }, { name: club.name }] },
      select: { uid: true, name: true, countryRef: { select: { name: true } } }
    });
    assert.equal(matches.length, 1, `${club.name}缺失或UID/名称冲突`);
    assert.equal(matches[0].uid, club.uid);
    assert.equal(matches[0].name, club.name);
    assert.equal(matches[0].countryRef?.name, '比利时');
  }
  const profile = {
    name: '比利时超级杯',
    englishName: 'Belgian Super Cup',
    shortName: '比超杯',
    alias:
      'Belgische Supercup、Supercoupe de Belgique、Belgischer Fußball-Super Cup、Pro League Supercup、Volkswagen Supercup',
    externalUrl: BELGIUM_SUPER_CUP_URL,
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.COUNTRY,
    category: '国内',
    level: '三级',
    format: '杯赛',
    lifecycleStatus: LifecycleStatus.CURRENT,
    description:
      '比利时足协及职业联赛组织的年度超级杯，1979创办，通常由上季比甲冠军对阵比利时杯冠军，双冠时由杯赛亚军递补。通常单场决胜，1987为两回合；2025起Volkswagen冠名仍沿用同一赛事，与比甲、比利时杯独立。',
    dataComplete: false,
    dataUpdatedAt: new Date('2026-12-07T00:00:00.000Z'),
    dataRemark:
      '1979-2026共46个已授冠届次，1989、2020未举办不建，2027未赛不录。仅关联库内九队43冠33亚共76条，库外名次留空；贝弗伦合并旧队1979、1984冠军和1980、1983亚军并注明不同注册实体，利尔斯按库内原有外链关联旧队1997、1999两冠；其他历史同名队不自动承继。1980、1982特殊递补，1987两回合及2006中断重赛均只记一届。2026圣吉罗斯联合1-1布鲁日、点球5-4，采用已核逐届结果。国内三级杯赛，仅冠亚军，基础1/0.5乘默认国家系数0.5后为0.5/0.25分，不作频率、规模或冠军分摊。按自身自然年归档，每届有来源外链，不新增球队、不自动关联球员。',
    enabled: true,
    includeInStats: true,
    sortOrder: 7570
  };
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['比利时']),
    clubs: validateOnly ? BELGIUM_SUPER_CUP_CLUBS : [],
    competition: {
      code: BELGIUM_SUPER_CUP_CODE,
      primaryCountryName: '比利时',
      create: { code: BELGIUM_SUPER_CUP_CODE, ...profile },
      update: profile,
      forceProfileFields: true
    },
    scope: { countryNames: ['比利时'] },
    editions: validateOnly ? BELGIUM_SUPER_CUP_PATCHES : [],
    buildStandings: (edition) => edition.standings,
    expected: validateOnly ? expected : { editions: 0, standings: 0 },
    allowPartialStandings: true,
    validateOnly,
    completedMessage: '比利时超级杯赛事资料已建立。'
  });
  if (validateOnly) return;
  await runCompetitionPatchSeed({
    prisma,
    patches: BELGIUM_SUPER_CUP_PATCHES,
    expected,
    completedMessage: '比利时超级杯46届 / 库内九队76条冠亚军荣誉录入完成。'
  });
  await verify();
}

void runSeed(prisma, main);
