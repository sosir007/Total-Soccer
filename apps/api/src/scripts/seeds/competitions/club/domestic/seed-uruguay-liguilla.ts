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
  URUGUAY_LIGUILLA_CLUBS,
  URUGUAY_LIGUILLA_CODE,
  URUGUAY_LIGUILLA_METADATA,
  URUGUAY_LIGUILLA_PATCHES,
  URUGUAY_LIGUILLA_URL
} from '../../../../data/competition-results/club/domestic/uruguay-liguilla.js';

const prisma = new PrismaClient();
const expected = { editions: 35, standings: 63 };

async function verify() {
  const competition = await prisma.competition.findUniqueOrThrow({
    where: { code: URUGUAY_LIGUILLA_CODE },
    include: {
      country: true,
      scopeCountries: { include: { country: true } },
      editions: {
        include: { standings: { include: { club: true } } },
        orderBy: { year: 'asc' }
      }
    }
  });
  assert.equal(competition.targetType, CompetitionTargetType.CLUB);
  assert.equal(competition.scopeType, CompetitionScopeType.COUNTRY);
  assert.equal(competition.category, '国内');
  assert.equal(competition.level, '二级');
  assert.equal(competition.format, '杯赛');
  assert.equal(competition.lifecycleStatus, LifecycleStatus.DISCONTINUED);
  assert.equal(competition.country?.name, '乌拉圭');
  assert.deepEqual(
    competition.scopeCountries.map((row) => row.country.name),
    ['乌拉圭']
  );
  assert.equal(competition.includeInStats, true);
  assert.equal(competition.enabled, true);
  assert.equal(competition.editions.length, expected.editions);
  assert.equal(
    competition.editions.reduce((total, edition) => total + edition.standings.length, 0),
    expected.standings
  );
  for (const [index, edition] of competition.editions.entries()) {
    const source = URUGUAY_LIGUILLA_PATCHES[index];
    assert.equal(edition.name, source.name);
    assert.equal(edition.season, source.season);
    assert.equal(edition.year, source.year);
    assert.equal(edition.quantity, source.quantity);
    assert.equal(edition.externalUrl, source.externalUrl);
    assert.equal(edition.remark, source.remark);
    assert.equal(edition.standingMode, source.standingMode);
    assert.equal(edition.championShare, null);
    assert.equal(edition.championGroupKey, null);
    assert.deepEqual(
      edition.standings.map((row) => [row.placement, row.club?.name, row.remark]).sort(),
      source.standings.map((row) => [row.placement, row.clubName, row.remark]).sort()
    );
  }
  console.log('回读通过：历史乌拉圭联赛杯35届、22冠19亚22季共63条，季军仅展示、不计分。');
}

async function main() {
  const validateOnly = process.argv.includes('--validate-only');
  if (process.argv.includes('--verify-only')) return verify();
  for (const club of URUGUAY_LIGUILLA_CLUBS) {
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
    name: '乌拉圭联赛杯',
    englishName: 'Liguilla Pre-Libertadores de América',
    shortName: '乌拉圭联赛杯',
    alias: '乌拉圭解放者杯资格小联赛、Liguilla Pre-Libertadores、Copa Artigas（2006-2008）',
    externalUrl: URUGUAY_LIGUILLA_URL,
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.COUNTRY,
    category: '国内',
    level: '二级',
    format: '杯赛',
    lifecycleStatus: LifecycleStatus.DISCONTINUED,
    description:
      '乌拉圭足协主办的历史解放者杯资格赛，在赛季结束后决定南美俱乐部赛事参赛资格，1974至2008-09共35届，2011正式停办。部分届次称Copa Artigas。系统按国内二级杯赛计分，实际包含短循环及争冠附加赛；独立于乌甲总冠军、乌拉圭杯和现行Copa de la Liga AUF。',
    dataComplete: false,
    dataUpdatedAt: new Date(`${URUGUAY_LIGUILLA_METADATA.lastVerifiedAt}T00:00:00.000Z`),
    dataRemark: URUGUAY_LIGUILLA_METADATA.notes!.join(' '),
    enabled: true,
    includeInStats: true,
    sortOrder: 16570
  };
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['乌拉圭']),
    clubs: validateOnly ? URUGUAY_LIGUILLA_CLUBS : [],
    competition: {
      code: URUGUAY_LIGUILLA_CODE,
      primaryCountryName: '乌拉圭',
      create: { code: URUGUAY_LIGUILLA_CODE, ...profile },
      update: profile,
      forceProfileFields: true
    },
    scope: { countryNames: ['乌拉圭'] },
    editions: validateOnly ? URUGUAY_LIGUILLA_PATCHES : [],
    buildStandings: (edition) => edition.standings,
    expected: validateOnly ? expected : { editions: 0, standings: 0 },
    allowPartialStandings: true,
    validateOnly,
    completedMessage: '历史乌拉圭联赛杯赛事资料已建立。'
  });
  if (validateOnly) return;
  await runCompetitionPatchSeed({
    prisma,
    patches: URUGUAY_LIGUILLA_PATCHES,
    expected,
    completedMessage: '历史乌拉圭联赛杯35届 / 库内四队63条荣誉录入完成，22次季军仅展示不计分。'
  });
  await verify();
}

void runSeed(prisma, main);
