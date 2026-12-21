import assert from 'node:assert/strict';
import test from 'node:test';
import { MANUAL_CLUB_SEEDS } from '../src/scripts/data/manual-club-seeds.js';
import { DFB_POKAL_PATCHES } from '../src/scripts/data/competition-patches/club/domestic/dfb-pokal.js';
import { GERMAN_FOOTBALL_CHAMPIONSHIP_PATCHES } from '../src/scripts/data/competition-patches/club/domestic/german-football-championship.js';
import {
  buildMitropaCupStandings,
  MITROPA_CUP_RESULTS
} from '../src/scripts/data/competition-results/club/confederation/mitropa-cup.js';

test('六队使用用户指定UID、国籍与别名，现代瓦克尔的实体边界明确', () => {
  for (const [uid, name, alias] of [
    ['137973', '阿尔特阿赫', '阿尔塔奇'],
    ['159', '里德', null],
    ['16309710', '格拉茨AK', null],
    ['101154', '第一维也纳', null],
    ['5603779', '瓦克尔因斯布鲁克', null],
    ['16324690', 'WSG蒂罗尔', '瓦滕斯']
  ] as const) {
    const profiles = MANUAL_CLUB_SEEDS.filter((club) => club.uid === uid || club.name === name);
    assert.equal(profiles.length, 1);
    assert.equal(profiles[0].uid, uid);
    assert.equal(profiles[0].name, name);
    assert.equal(profiles[0].countryName, '奥地利');
    assert.equal(profiles[0].confederationCode, 'UEFA');
    if (alias) assert.ok(profiles[0].alias?.split('、').includes(alias));
  }
  assert.match(MANUAL_CLUB_SEEDS.find((club) => club.uid === '5603779')!.externalUrl!, /\(2002\)$/);
});

test('第一维也纳补齐中欧杯、德国杯冠军与德国全国锦标赛亚军，旧瓦克尔不误归新队', () => {
  const mitropa = MITROPA_CUP_RESULTS.find((row) => row.name === '1931')!;
  assert.deepEqual(
    buildMitropaCupStandings(mitropa).map((row) => [
      row.placement,
      row.standingOrder,
      row.clubName
    ]),
    [['CHAMPION', 1, '第一维也纳']]
  );
  assert.deepEqual(
    DFB_POKAL_PATCHES.find((row) => row.name === '1942-43')!.standings.map((row) => [
      row.placement,
      row.clubName
    ]),
    [['CHAMPION', '第一维也纳']]
  );
  assert.deepEqual(
    GERMAN_FOOTBALL_CHAMPIONSHIP_PATCHES.find((row) => row.name === '1942')!.standings.map(
      (row) => [row.placement, row.clubName]
    ),
    [
      ['CHAMPION', '沙尔克04'],
      ['RUNNER_UP', '第一维也纳']
    ]
  );
  for (const year of [1975, 1976]) {
    const oldWacker = MITROPA_CUP_RESULTS.find((row) => row.year === year)!;
    assert.ok(
      !buildMitropaCupStandings(oldWacker).some((row) => row.clubName === '瓦克尔因斯布鲁克')
    );
  }
});
