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
  TURKEY_FIRST_LEAGUE_CLUBS as clubs,
  TURKEY_FIRST_LEAGUE_CODE as code,
  TURKEY_FIRST_LEAGUE_PATCHES as patches,
  TURKEY_FIRST_LEAGUE_URL as url
} from '../../../../data/competition-results/club/domestic/turkey-first-league.js';

const prisma = new PrismaClient();
const expected = { editions: 25, standings: 2 };
const profile = {
  name: '土耳其足球甲级联赛',
  englishName: 'TFF 1. Lig',
  shortName: '土甲',
  alias:
    'Türkiye 2. Futbol Ligi A Kategorisi、Turkish Second League Category A、Lig A、TFF First League、Bank Asya 1. Lig、PTT 1. Lig、Spor Toto 1. Lig、Trendyol 1. Lig',
  externalUrl: url,
  targetType: CompetitionTargetType.CLUB,
  scopeType: CompetitionScopeType.COUNTRY,
  category: '国内',
  level: '二级',
  format: '联赛',
  lifecycleStatus: LifecycleStatus.CURRENT,
  description:
    '2001-02联赛改制后建立的土耳其全国第二级别联赛，最初称第二联赛A类别或Lig A，2007-08起称TFF 1. Lig，历史冠名统一建档。与旧二级联赛、现代第三级别TFF 2. Lig及土耳其顶级联赛独立。',
  dataComplete: false,
  dataUpdatedAt: new Date('2026-12-07T00:00:00.000Z'),
  dataRemark:
    '2001-02至2025-26共25届，仅关联库内伊斯坦布尔巴萨克赛尔2006-07亚军、2013-14冠军，共1冠1亚2条、1.4分。İstanbul BB及İstanbul BBSK沿用UID130343并保留历史时名。采用最终联赛积分榜前三，升级附加赛不改变名次，1461 Trabzon及二队不转母队；库外冠军保留备注，其他名次留空。国内二级联赛实际冠亚季1/0.4/0.25分，单冠不分摊，不新增球队、不自动关联球员。参赛数未逐季核完留空，每届有足协外链，2026-27未完赛不录。',
  enabled: true,
  includeInStats: true,
  sortOrder: 7990
};

async function verify() {
  const competition = await prisma.competition.findUniqueOrThrow({
    where: { code },
    include: {
      country: true,
      scopeCountries: { include: { country: true } },
      editions: { include: { standings: { include: { club: true } } } }
    }
  });
  for (const field of [
    'name',
    'englishName',
    'shortName',
    'alias',
    'externalUrl',
    'targetType',
    'scopeType',
    'category',
    'level',
    'format',
    'lifecycleStatus',
    'description',
    'dataComplete',
    'dataRemark',
    'enabled',
    'includeInStats',
    'sortOrder'
  ] as const) {
    assert.equal(competition[field], profile[field], field);
  }
  assert.equal(competition.dataUpdatedAt?.toISOString(), profile.dataUpdatedAt.toISOString());
  assert.equal(competition.country?.uid, '799');
  assert.deepEqual(
    competition.scopeCountries.map((r) => r.country.name),
    ['土耳其']
  );
  assert.equal(competition.editions.length, expected.editions);
  const standings = competition.editions.flatMap((e) => e.standings);
  assert.equal(standings.length, expected.standings);
  assert.deepEqual(
    ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'].map(
      (p) => standings.filter((r) => r.placement === p).length
    ),
    [1, 1, 0]
  );
  const clubUids = new Map(clubs.map((c) => [c.name, c.uid]));
  for (const source of patches) {
    const edition = competition.editions.find((r) => r.name === source.name);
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
    ] as const)
      assert.equal(edition[field], source[field], `${source.name}:${field}`);
    assert.deepEqual(
      edition.standings.map((r) => [r.placement, r.club?.name, r.remark]).sort(),
      source.standings.map((r) => [r.placement, r.clubName, r.remark]).sort()
    );
    for (const standing of edition.standings) {
      assert.ok(standing.club && clubUids.has(standing.club.name));
      assert.equal(standing.club.uid, clubUids.get(standing.club.name));
    }
  }
  console.log('回读通过：土耳其足球甲级联赛25届、2条库内荣誉，来源、名次、球队UID及分摊字段一致。');
}

async function main() {
  const validateOnly = process.argv.includes('--validate-only');
  if (process.argv.includes('--verify-only')) return verify();
  for (const club of clubs) {
    const matches = await prisma.club.findMany({
      where: { OR: [{ uid: club.uid }, { name: club.name }] },
      select: { uid: true, name: true, countryRef: { select: { name: true } } }
    });
    assert.equal(matches.length, 1, `${club.name}缺失或UID/名称冲突`);
    assert.equal(matches[0].uid, club.uid);
    assert.equal(matches[0].name, club.name);
    assert.equal(matches[0].countryRef?.name, '土耳其');
  }
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['土耳其']),
    clubs: validateOnly ? clubs : [],
    competition: {
      code,
      primaryCountryName: '土耳其',
      create: { code, ...profile },
      update: profile,
      forceProfileFields: true
    },
    scope: { countryNames: ['土耳其'] },
    editions: validateOnly ? patches : [],
    buildStandings: (e) => e.standings,
    expected: validateOnly ? expected : { editions: 0, standings: 0 },
    allowPartialStandings: true,
    validateOnly,
    completedMessage: '土耳其足球甲级联赛赛事资料已建立。'
  });
  if (validateOnly) return;
  await runCompetitionPatchSeed({
    prisma,
    patches,
    expected,
    completedMessage: '土耳其足球甲级联赛25届 / 2条库内球队荣誉录入完成。'
  });
  await verify();
}
void runSeed(prisma, main);
