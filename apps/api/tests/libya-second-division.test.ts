import assert from 'node:assert/strict';
import test from 'node:test';
import {
  LIBYA_SECOND_DIVISION_CODE as code,
  LIBYA_SECOND_DIVISION_PATCHES as editions,
  LIBYA_SECOND_DIVISION_PODIUMS as podiums,
  LIBYA_SECOND_DIVISION_CLUBS as clubs,
  LIBYA_SECOND_DIVISION_EXPECTED as expected,
  LIBYA_SECOND_DIVISION_EXPECTED_COUNTS as counts,
  LIBYA_SECOND_DIVISION_EXPECTED_SCORES as scores,
  LIBYA_SECOND_DIVISION_METADATA as metadata
} from '../src/scripts/data/competition-results/club/domestic/libya-second-division.js';
import { LIBYA_PREMIER_LEAGUE_PATCHES as premier } from '../src/scripts/data/competition-results/club/domestic/libya-premier-league.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (season: string) => editions.find((row) => row.season === season);

test('只建九个已核第二级赛季，结束年份准确，不补早期未知或近年第三级', () => {
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'libya-second-division').length, 1);
  assert.deepEqual(expected, { editions: 9, standings: 8 });
  assert.deepEqual(
    editions.map((row) => row.season),
    [
      '1998-99',
      '2001-02',
      '2004-05',
      '2005-06',
      '2006-07',
      '2007-08',
      '2008-09',
      '2009-10',
      '2017-18'
    ]
  );
  for (const row of editions) {
    assert.equal(row.competitionCode, code);
    assert.equal(row.year, Number(row.season!.slice(0, 4)) + 1);
    assert.equal(row.quantity, null);
    assert.equal(row.includeInStats, true);
    assert.equal(row.championShare, null);
    assert.equal(row.championGroupKey, null);
  }
  for (const season of [
    '1963-64',
    '2002-03',
    '2003-04',
    '2022-23',
    '2023-24',
    '2025-26',
    '2026-27'
  ])
    assert.equal(edition(season), undefined);
  assert.match(metadata.notes!.join(' '), /近年名为Second Division的第三级不并入/);
  assert.match(metadata.notes!.join(' '), /dataComplete=false/);
});

test('1998-99两队第二级成绩与当季顶级冠军分开，保留升级备注差异', () => {
  assert.deepEqual(
    edition('1998-99')!.standings.map((row) => [row.placement, row.clubName]),
    [
      ['CHAMPION', '的黎波里联合'],
      ['RUNNER_UP', '的黎波里阿赫利']
    ]
  );
  assert.match(edition('1998-99')!.remark!, /20分.*18分.*升级备注.*未提联合.*净胜球差1球/);
  assert.ok(
    !premier
      .find((row) => row.season === '1998-99')!
      .standings.some((row) => row.clubName === '的黎波里联合' || row.clubName === '的黎波里阿赫利')
  );
  assert.equal(edition('2005-06')!.standingMode, 'FINAL_ONLY');
  assert.match(edition('2005-06')!.remark!, /2006-03-30.*2-1 Khaleej Sart/);
});

test('全国争冠组与预赛、升级组区分，已锁定和未锁定名次分别处理', () => {
  assert.deepEqual(
    edition('2007-08')!.standings.map((row) => [row.placement, row.clubName]),
    [
      ['CHAMPION', '阿尔希拉'],
      ['THIRD_PLACE', '阿斯威利']
    ]
  );
  assert.match(edition('2007-08')!.remark!, /末场.*比分缺失.*冠亚季已锁定/);
  assert.deepEqual(
    edition('2008-09')!.standings.map((row) => [row.placement, row.clubName]),
    [
      ['RUNNER_UP', '阿尔塔哈迪'],
      ['THIRD_PLACE', '的黎波里马哈拉']
    ]
  );
  assert.match(edition('2008-09')!.remark!, /达赫拉18分第五.*分组第一不重复授冠/);
  assert.equal(podiums.find((row) => row[0] === '2009-10')![3], null);
  assert.match(edition('2009-10')!.remark!, /末场未进行.*第三未锁定/);
  assert.match(edition('2017-18')!.remark!, /presumably as runners-up.*推测.*不录亚军/);
  assert.ok(
    !editions
      .flatMap((row) => row.standings)
      .some((row) => ['阿克达', '的黎波里沙特', '的黎波里达赫拉'].includes(row.clubName!))
  );
});

test('八队4冠2亚2季8条5.3分，只关联库内实体，15个库外名次保留来源', () => {
  const rows = editions.flatMap((row) => row.standings);
  const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];
  assert.equal(clubs.length, 8);
  assert.equal(new Set(clubs.map((row) => row.uid)).size, 8);
  assert.equal(rows.length, 8);
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [4, 2, 2]
  );
  assert.equal(podiums.flatMap(([, ...names]) => names.filter(Boolean)).length - rows.length, 15);
  for (const club of clubs) {
    const actual = placements.map(
      (placement) =>
        rows.filter((row) => row.clubName === club.name && row.placement === placement).length
    );
    assert.deepEqual(actual, counts[club.name]);
    assert.equal(
      Number(actual.reduce((sum, n, i) => sum + n * [1, 0.4, 0.25][i], 0).toFixed(2)),
      scores[club.name]
    );
  }
  assert.equal(
    Number(
      Object.values(scores)
        .reduce((sum, score) => sum + score, 0)
        .toFixed(2)
    ),
    5.3
  );
  for (const season of ['2001-02', '2006-07', '2009-10', '2017-18']) {
    assert.equal(edition(season)!.standings.length, 0);
    assert.match(edition(season)!.remark!, /库外已核名次留空/);
  }
});
