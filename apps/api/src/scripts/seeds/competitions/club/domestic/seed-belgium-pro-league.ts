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
  BEVEREN_HISTORY_REMARK,
  LIERSE_LEGACY_CLUB,
  LIERSE_LEGACY_IDENTITY_REMARK,
  BELGIUM_PRO_LEAGUE_CLUBS,
  BELGIUM_PRO_LEAGUE_CODE,
  BELGIUM_PRO_LEAGUE_PATCHES,
  BELGIUM_PRO_LEAGUE_URL
} from '../../../../data/competition-results/club/domestic/belgium-pro-league.js';

const prisma = new PrismaClient();
const expected = { editions: 123, standings: 237 };

async function verify() {
  const competition = await prisma.competition.findUniqueOrThrow({
    where: { code: BELGIUM_PRO_LEAGUE_CODE },
    include: {
      country: true,
      scopeCountries: { include: { country: true } },
      editions: { include: { standings: { include: { club: true } } } }
    }
  });
  assert.equal(competition.name, '比利时足球甲级联赛');
  assert.equal(competition.shortName, '比甲');
  assert.equal(competition.targetType, CompetitionTargetType.CLUB);
  assert.equal(competition.scopeType, CompetitionScopeType.COUNTRY);
  assert.equal(competition.category, '国内');
  assert.equal(competition.level, '一级');
  assert.equal(competition.format, '联赛');
  assert.equal(competition.lifecycleStatus, LifecycleStatus.CURRENT);
  assert.equal(competition.country?.name, '比利时');
  assert.equal(competition.country?.uid, '757');
  assert.deepEqual(
    competition.scopeCountries.map((row) => row.country.name),
    ['比利时']
  );
  assert.equal(competition.sortOrder, 7570);
  assert.equal(competition.externalUrl, BELGIUM_PRO_LEAGUE_URL);
  assert.equal(competition.dataComplete, false);
  assert.equal(competition.includeInStats, true);
  assert.equal(competition.enabled, true);
  assert.equal(competition.editions.length, expected.editions);
  assert.equal(
    competition.editions.reduce((total, edition) => total + edition.standings.length, 0),
    expected.standings
  );
  const clubs = new Map(BELGIUM_PRO_LEAGUE_CLUBS.map((club) => [club.name, club.uid]));
  for (const source of BELGIUM_PRO_LEAGUE_PATCHES) {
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
  assert.equal(
    await prisma.playerTeamHonor.count({
      where: { standing: { edition: { competitionId: competition.id } } }
    }),
    0
  );
  const beveren = await prisma.club.findFirstOrThrow({ where: { uid: '539089', name: '贝弗伦' } });
  assert.ok(beveren.remark?.includes(BEVEREN_HISTORY_REMARK));
  const lierse = await prisma.club.findFirstOrThrow({
    where: { uid: LIERSE_LEGACY_CLUB.uid, name: LIERSE_LEGACY_CLUB.name }
  });
  assert.equal(lierse.externalUrl, LIERSE_LEGACY_CLUB.externalUrl);
  assert.equal(lierse.englishName, LIERSE_LEGACY_CLUB.englishName);
  assert.ok(lierse.remark?.includes(LIERSE_LEGACY_IDENTITY_REMARK));
  console.log('回读通过：比甲123届、库内九队84冠83亚70季共237条，每届赛季外链及名次一致。');
}

async function main() {
  const validateOnly = process.argv.includes('--validate-only');
  if (process.argv.includes('--verify-only')) return verify();
  for (const club of BELGIUM_PRO_LEAGUE_CLUBS) {
    const matches = await prisma.club.findMany({
      where: { OR: [{ uid: club.uid }, { name: club.name }] },
      select: { uid: true, name: true, externalUrl: true, countryRef: { select: { name: true } } }
    });
    assert.equal(matches.length, 1, `${club.name}缺失或UID/名称冲突`);
    assert.equal(matches[0].uid, club.uid);
    assert.equal(matches[0].name, club.name);
    assert.equal(matches[0].countryRef?.name, '比利时');
    if (club.uid === LIERSE_LEGACY_CLUB.uid) {
      assert.equal(
        matches[0].externalUrl,
        LIERSE_LEGACY_CLUB.externalUrl,
        '利尔斯须保持原有1906年旧队身份，不以UID改认现代球队'
      );
    }
  }
  const profile = {
    name: '比利时足球甲级联赛',
    englishName: 'Belgian Pro League',
    shortName: '比甲',
    alias: 'Belgian First Division、Belgian First Division A、Jupiler Pro League',
    externalUrl: BELGIUM_PRO_LEAGUE_URL,
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.COUNTRY,
    category: '国内',
    level: '一级',
    format: '联赛',
    lifecycleStatus: LifecycleStatus.CURRENT,
    description:
      '比利时全国最高级别足球联赛，1895-96创办。历史更名、职业化及附加赛改革统一建档；采用赛季最终排名，不重复计常规赛、分组赛或欧战资格组头衔。',
    dataComplete: false,
    dataUpdatedAt: new Date('2026-12-07T00:00:00.000Z'),
    dataRemark:
      '1895-96至2025-26共123个正式届次，仅关联库内九队84冠83亚70季共237条；库外球队名次留空。贝弗伦UID539089按用户确认合并旧KSK Beveren两冠并注明不同注册实体；利尔斯按库内原有外链关联1906年旧队四冠两亚两季；现代比尔肖特不自动承继历史同名实体荣誉，沃特舍伊不自动归亨克。1898-99、1899-1900全国季军未确认留空，2004-05按附加赛结果亨克第三，2019-20疫情中止后正式授冠保留。停办、未完成或非正式届次不录，2026-27进行中不预录。国内一级联赛基础8/3.2/2乘默认国家系数0.5后为4/1.6/1分，附加赛积分折半不折减荣誉分。不新增球队、不自动关联球员，每届补赛季外链。',
    enabled: true,
    includeInStats: true,
    sortOrder: 7570
  };
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['比利时']),
    clubs: validateOnly ? BELGIUM_PRO_LEAGUE_CLUBS : [],
    competition: {
      code: BELGIUM_PRO_LEAGUE_CODE,
      primaryCountryName: '比利时',
      create: { code: BELGIUM_PRO_LEAGUE_CODE, ...profile },
      update: profile,
      forceProfileFields: true
    },
    scope: { countryNames: ['比利时'] },
    editions: validateOnly ? BELGIUM_PRO_LEAGUE_PATCHES : [],
    buildStandings: (edition) => edition.standings,
    expected: validateOnly ? expected : { editions: 0, standings: 0 },
    allowPartialStandings: true,
    validateOnly,
    completedMessage: '比利时足球甲级联赛赛事资料已建立。'
  });
  if (validateOnly) return;
  await runCompetitionPatchSeed({
    prisma,
    patches: BELGIUM_PRO_LEAGUE_PATCHES,
    expected,
    completedMessage: '比甲123届 / 库内九队237条冠亚季军荣誉录入完成。'
  });
  const beveren = await prisma.club.findFirstOrThrow({ where: { uid: '539089', name: '贝弗伦' } });
  if (!beveren.remark?.includes(BEVEREN_HISTORY_REMARK)) {
    await prisma.club.update({
      where: { id: beveren.id },
      data: { remark: [beveren.remark, BEVEREN_HISTORY_REMARK].filter(Boolean).join('\n') }
    });
  }
  const lierse = await prisma.club.findFirstOrThrow({
    where: { uid: LIERSE_LEGACY_CLUB.uid, name: LIERSE_LEGACY_CLUB.name }
  });
  await prisma.club.update({
    where: { id: lierse.id },
    data: {
      englishName: LIERSE_LEGACY_CLUB.englishName,
      remark: lierse.remark?.includes(LIERSE_LEGACY_IDENTITY_REMARK)
        ? lierse.remark
        : [lierse.remark, LIERSE_LEGACY_IDENTITY_REMARK].filter(Boolean).join('\n')
    }
  });
  await verify();
}

void runSeed(prisma, main);
