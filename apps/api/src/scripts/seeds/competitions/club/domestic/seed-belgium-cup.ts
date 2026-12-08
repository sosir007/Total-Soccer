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
  BELGIUM_CUP_CLUBS,
  BELGIUM_CUP_CODE,
  BELGIUM_CUP_PATCHES,
  BELGIUM_CUP_URL
} from '../../../../data/competition-results/club/domestic/belgium-cup.js';

const prisma = new PrismaClient();
const expected = { editions: 71, standings: 87 };

async function verify() {
  const competition = await prisma.competition.findUniqueOrThrow({
    where: { code: BELGIUM_CUP_CODE },
    include: {
      country: true,
      scopeCountries: { include: { country: true } },
      editions: { include: { standings: { include: { club: true } } } }
    }
  });
  assert.equal(competition.name, '比利时杯');
  assert.equal(competition.englishName, 'Belgian Cup');
  assert.equal(competition.shortName, '比利时杯');
  assert.equal(competition.targetType, CompetitionTargetType.CLUB);
  assert.equal(competition.scopeType, CompetitionScopeType.COUNTRY);
  assert.equal(competition.category, '国内');
  assert.equal(competition.level, '一级');
  assert.equal(competition.format, '杯赛');
  assert.equal(competition.lifecycleStatus, LifecycleStatus.CURRENT);
  assert.equal(competition.country?.uid, '757');
  assert.deepEqual(
    competition.scopeCountries.map((row) => row.country.name),
    ['比利时']
  );
  assert.equal(competition.sortOrder, 7570);
  assert.equal(competition.externalUrl, BELGIUM_CUP_URL);
  assert.equal(competition.dataComplete, false);
  assert.equal(competition.enabled, true);
  assert.equal(competition.includeInStats, true);
  assert.equal(competition.editions.length, expected.editions);
  const standings = competition.editions.flatMap((edition) => edition.standings);
  assert.equal(standings.length, expected.standings);
  assert.equal(standings.filter((row) => row.placement === 'CHAMPION').length, 48);
  assert.equal(standings.filter((row) => row.placement === 'RUNNER_UP').length, 39);
  const clubs = new Map(BELGIUM_CUP_CLUBS.map((club) => [club.name, club.uid]));
  for (const source of BELGIUM_CUP_PATCHES) {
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
      assert.equal(edition[field], source[field], `${source.name}:${field}`);
    }
    assert.deepEqual(
      edition.standings.map((row) => [row.placement, row.club?.name, row.remark]).sort(),
      source.standings.map((row) => [row.placement, row.clubName, row.remark]).sort()
    );
    for (const standing of edition.standings) {
      assert.ok(standing.club && clubs.has(standing.club.name));
      assert.equal(standing.club.uid, clubs.get(standing.club.name));
    }
  }
  console.log('回读通过：比利时杯71届、库内九队48冠39亚共87条，每届来源外链及名次一致。');
}

async function main() {
  const validateOnly = process.argv.includes('--validate-only');
  if (process.argv.includes('--verify-only')) return verify();
  for (const club of BELGIUM_CUP_CLUBS) {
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
    name: '比利时杯',
    englishName: 'Belgian Cup',
    shortName: '比利时杯',
    alias: "Beker van België、Coupe de Belgique、Croky Cup、Cofidis Cup、Coca-Cola Cup、Kings' Cup",
    externalUrl: BELGIUM_CUP_URL,
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.COUNTRY,
    category: '国内',
    level: '一级',
    format: '杯赛',
    lifecycleStatus: LifecycleStatus.CURRENT,
    description:
      '比利时足协主办的全国主要淘汰制杯赛，首届俱乐部赛事为1911-12，1963-64起连续举办。历史更名和冠名变化统一建档，2015-16起冠名Croky Cup；1908、1909省代表队杯不并入，与比利时联赛杯、超级杯独立。',
    dataComplete: false,
    dataUpdatedAt: new Date('2026-12-07T00:00:00.000Z'),
    dataRemark:
      '1911-12至2025-26共71届，关联库内九队48冠39亚共87条；库外或未承继历史球队名次留空，在备注保留原始结果。贝弗伦UID539089按用户确认合并旧KSK Beveren两冠三亚并注明不同注册实体。利尔斯按库内原有外链关联旧Lierse SK两冠一亚；现代比尔肖特不自动承继旧队及赫米纳尔荣誉，沃特舍伊不自动归亨克；RC Gand、RC Mechelen、CS Brugeois不混入根特、KV梅赫伦、布鲁日。2019-20延期至2020年8月仍归原赛季。国内一级杯赛，仅冠亚军，基础3/1.5乘默认国家系数0.5后为1.5/0.75分，无频率、规模或冠军分摊，不推定季殿军；不新增球队、不自动关联球员。停办、未完成及2026-27未赛完不录，各届参赛数未核留空，每届有来源外链。',
    enabled: true,
    includeInStats: true,
    sortOrder: 7570
  };
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['比利时']),
    clubs: validateOnly ? BELGIUM_CUP_CLUBS : [],
    competition: {
      code: BELGIUM_CUP_CODE,
      primaryCountryName: '比利时',
      create: { code: BELGIUM_CUP_CODE, ...profile },
      update: profile,
      forceProfileFields: true
    },
    scope: { countryNames: ['比利时'] },
    editions: validateOnly ? BELGIUM_CUP_PATCHES : [],
    buildStandings: (edition) => edition.standings,
    expected: validateOnly ? expected : { editions: 0, standings: 0 },
    allowPartialStandings: true,
    validateOnly,
    completedMessage: '比利时杯赛事资料已建立。'
  });
  if (validateOnly) return;
  await runCompetitionPatchSeed({
    prisma,
    patches: BELGIUM_CUP_PATCHES,
    expected,
    completedMessage: '比利时杯71届 / 库内九队87条冠亚军荣誉录入完成。'
  });
  await verify();
}

void runSeed(prisma, main);
