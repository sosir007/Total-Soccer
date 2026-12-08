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
  TURKEY_SECOND_DIVISION_CLUBS as clubs,
  TURKEY_SECOND_DIVISION_CODE as code,
  TURKEY_SECOND_DIVISION_PATCHES as patches,
  TURKEY_SECOND_DIVISION_URL as url
} from '../../../../data/competition-results/club/domestic/turkey-second-division.js';

const prisma = new PrismaClient();
const expected = { editions: 78, standings: 3 };
const profile = {
  name: '土耳其足球乙级联赛（旧）',
  englishName: 'Turkish Second Football League',
  shortName: '土乙（旧）',
  alias: 'Türkiye 2. Futbol Ligi、Türkiye İkinci Futbol Ligi、İkinci Lig、2. Lig（1963-2001）',
  externalUrl: url,
  targetType: CompetitionTargetType.CLUB,
  scopeType: CompetitionScopeType.COUNTRY,
  category: '国内',
  level: '二级',
  format: '联赛',
  lifecycleStatus: LifecycleStatus.DISCONTINUED,
  description:
    '1963-64创办的土耳其旧全国第二级别联赛，历史红白组及A/B/C/D组分别建档。2001年改制后旧赛事终止，二级由Category A承接并发展为TFF 1. Lig；现代同名TFF 2. Lig为三级，不能继续按二级录入。',
  dataComplete: false,
  dataUpdatedAt: new Date('2026-12-07T00:00:00.000Z'),
  dataRemark:
    '1963-64至2000-01共38个赛季，历史分组分别建档后78届；仅关联库内特拉布宗体育1971-72、1972-73红组亚军及1973-74红组冠军，共1冠2亚3条、1.3分。1973-74足协列两个冠军，红组冠军按1/2计0.5分，两亚各0.4分。库外冠军保留备注，其他名次留空，不新增球队、不自动关联球员。1992起只认最终升级组，不录首阶段及分类组前三；伊斯坦布尔BB1997-98阶段第三不记季军，其1992-93、1996-97冠军为三级。1965-66官方列两冠但最终组冠亚口径有冲突，无库内对应球队暂留空。参赛数未逐季核完留空，每届有来源。',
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
    [1, 2, 0]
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
    '回读通过：土耳其足球乙级联赛（旧）78届、3条库内荣誉，来源、名次、球队UID及分摊字段一致。'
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
    completedMessage: '土耳其足球乙级联赛（旧）赛事资料已建立。'
  });
  if (validateOnly) return;
  await runCompetitionPatchSeed({
    prisma,
    patches,
    expected,
    completedMessage: '土耳其足球乙级联赛（旧）78届 / 3条库内球队荣誉录入完成。'
  });
  await verify();
}
void runSeed(prisma, main);
