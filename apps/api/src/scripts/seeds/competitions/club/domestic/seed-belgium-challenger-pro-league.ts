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
  BELGIUM_CHALLENGER_PRO_LEAGUE_CLUBS as clubs,
  BELGIUM_CHALLENGER_PRO_LEAGUE_CODE as code,
  BELGIUM_CHALLENGER_PRO_LEAGUE_PATCHES as patches,
  BELGIUM_CHALLENGER_PRO_LEAGUE_URL as url
} from '../../../../data/competition-results/club/domestic/belgium-challenger-pro-league.js';

const prisma = new PrismaClient();
const expected = { editions: 10, standings: 11 };
const profile = {
  name: '比利时挑战者职业联赛',
  englishName: 'Challenger Pro League',
  shortName: '比挑联',
  alias:
    'Belgian First Division B、Eerste klasse B、Division 1B、1B Pro League、Proximus League、比利时乙级职业联赛',
  externalUrl: url,
  targetType: CompetitionTargetType.CLUB,
  scopeType: CompetitionScopeType.COUNTRY,
  category: '国内',
  level: '二级',
  format: '联赛',
  lifecycleStatus: LifecycleStatus.CURRENT,
  description:
    '2016-17职业联赛改革后设立的比利时第二级别联赛，2016-22称Belgian First Division B/1B Pro League，2022起称Challenger Pro League；名称与冠名变化统一建档，与1909-2016旧乙级分开。早期阶段赛加总决赛，2022-23设争冠组，其余按完整联赛最终榜。',
  dataComplete: false,
  dataUpdatedAt: new Date('2026-12-07T00:00:00.000Z'),
  dataRemark:
    '2016-17至2025-26共10届，库内四队5冠3亚3季共11条，库外名次留空并保留原始结果。2016-20整季冠亚军取总决赛胜负，阶段冠军和累计积分榜不重复录，季军待明确最终认定暂留空；2019-20延期决赛仍归原季，比尔肖特单独夺冠，两队升级不视为并列冠军。2020-22按完整最终榜，2022-23按争冠组最终榜，2023起按最终联赛前三，附加赛不改名次；2024-25贝弗伦第四不记季军。国内二级联赛实际1/0.4/0.25分，单冠不分摊；不新增球队、不自动关联球员，旧同名实体及二队不自动归一线队，2026-27未完赛不录，每届有来源。',
  enabled: true,
  includeInStats: true,
  sortOrder: 7570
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
  assert.equal(competition.country?.uid, '757');
  assert.deepEqual(
    competition.scopeCountries.map((r) => r.country.name),
    ['比利时']
  );
  assert.equal(competition.editions.length, expected.editions);
  const standings = competition.editions.flatMap((e) => e.standings);
  assert.equal(standings.length, expected.standings);
  assert.deepEqual(
    ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'].map(
      (p) => standings.filter((r) => r.placement === p).length
    ),
    [5, 3, 3]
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
  console.log(
    '回读通过：比利时挑战者职业联赛10届、5冠3亚3季共11条，来源、名次、球队UID及分摊字段一致。'
  );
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
    assert.equal(matches[0].countryRef?.name, '比利时');
  }
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['比利时']),
    clubs: validateOnly ? clubs : [],
    competition: {
      code,
      primaryCountryName: '比利时',
      create: { code, ...profile },
      update: profile,
      forceProfileFields: true
    },
    scope: { countryNames: ['比利时'] },
    editions: validateOnly ? patches : [],
    buildStandings: (e) => e.standings,
    expected: validateOnly ? expected : { editions: 0, standings: 0 },
    allowPartialStandings: true,
    validateOnly,
    completedMessage: '比利时挑战者职业联赛赛事资料已建立。'
  });
  if (validateOnly) return;
  await runCompetitionPatchSeed({
    prisma,
    patches,
    expected,
    completedMessage: '比利时挑战者职业联赛10届 / 11条库内球队荣誉录入完成。'
  });
  await verify();
}
void runSeed(prisma, main);
