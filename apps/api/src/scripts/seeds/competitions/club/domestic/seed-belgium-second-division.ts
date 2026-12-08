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
  BELGIUM_SECOND_DIVISION_CLUBS as clubs,
  BELGIUM_SECOND_DIVISION_CODE as code,
  BELGIUM_SECOND_DIVISION_PATCHES as patches,
  BELGIUM_SECOND_DIVISION_URL as url
} from '../../../../data/competition-results/club/domestic/belgium-second-division.js';

const prisma = new PrismaClient();
const expected = { editions: 120, standings: 64 };
const profile = {
  name: '比利时足球乙级联赛',
  englishName: 'Belgian Second Division',
  shortName: '比乙（旧）',
  alias:
    'Tweede Klasse、Division 2、Promotion、Division I、Belgacom League、EXQI League、Proximus League',
  externalUrl: url,
  targetType: CompetitionTargetType.CLUB,
  scopeType: CompetitionScopeType.COUNTRY,
  category: '国内',
  level: '二级',
  format: '联赛',
  lifecycleStatus: LifecycleStatus.DISCONTINUED,
  description:
    '1909年正式设立的比利时历史全国第二级别联赛，早期名为Promotion及Division I，1952起为Division 2。1923-26、1931-52部分赛季分A/B两组各授冠军，2015-16后由新设职业1B取代；与现行挑战者职业联赛独立，不并入1905-09含预备队的前身赛事。',
  dataComplete: false,
  dataUpdatedAt: new Date('2026-12-07T00:00:00.000Z'),
  dataRemark:
    '1909-10至2015-16共99个授冠赛季，A/B双组分别建档后120届，库内九队24冠23亚17季共64条；库外或未承继历史实体对应名次留空并备注。标准列日1908-09前身冠军待核不纳入，战争停办或未完成赛季不录。按常规联赛或双组各组最终前三，升级附加赛及许可不改名次。国内二级联赛实际1/0.4/0.25分；21个双组赛季各冠0.5分，次数不折半，亚季军不折半，分母包含库外冠军。贝弗伦按已确认口径合并旧KSK四冠并注明不同注册实体，利尔斯按库内原有外链关联1906年旧队两冠五亚两季；其他旧同名球队及二队不归现代一线队。不新增球队、不自动关联球员，参赛数本批留空，每届有来源。',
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
    [24, 23, 17]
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
    '回读通过：比利时足球乙级联赛120届、24冠23亚17季共64条，来源、名次、球队UID及分摊字段一致。'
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
    completedMessage: '比利时足球乙级联赛赛事资料已建立。'
  });
  if (validateOnly) return;
  await runCompetitionPatchSeed({
    prisma,
    patches,
    expected,
    completedMessage: '比利时足球乙级联赛120届 / 64条库内球队荣誉录入完成。'
  });
  await verify();
}
void runSeed(prisma, main);
