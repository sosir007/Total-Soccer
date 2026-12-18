import assert from 'node:assert/strict';
import test from 'node:test';
import {
  SERBIAN_CUP_PATCHES as editions,
  SERBIAN_CUP_EXPECTED_COUNTS as counts
} from '../src/scripts/data/competition-results/club/domestic/serbian-cup.js';
import { SERBIA_MONTENEGRO_CUP_PATCHES } from '../src/scripts/data/competition-results/club/domestic/serbia-montenegro-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (season: string) => editions.find((row) => row.name === season)!;
const seasons = (club: string, placement: string) =>
  editions
    .filter((row) =>
      row.standings.some(
        (standing) => standing.clubName === club && standing.placement === placement
      )
    )
    .map((row) => row.name);

test('现代塞尔维亚杯20个完赛届次，与塞黑杯边界独立且不预录2026-27', () => {
  assert.equal(editions.length, 20);
  assert.equal(new Set(editions.map((row) => row.name)).size, 20);
  assert.equal(editions[0].name, '2006-07');
  assert.equal(editions.at(-1)?.name, '2025-26');
  assert.equal(edition('2005-06'), undefined);
  assert.equal(edition('2026-27'), undefined);
  assert.ok(
    !editions.some((row) =>
      SERBIA_MONTENEGRO_CUP_PATCHES.some((predecessor) => predecessor.name === row.name)
    )
  );
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'serbian-cup').length, 1);
});

test('2010-11按正式判定保留游击冠军和伏伊伏丁那亚军，最新届次点球结果准确', () => {
  assert.deepEqual(
    edition('2010-11').standings.map((row) => [row.placement, row.clubName]),
    [
      ['CHAMPION', '贝尔格莱德游击'],
      ['RUNNER_UP', '伏伊伏丁那']
    ]
  );
  assert.match(edition('2010-11').remark!, /中断时比分2-1/);
  assert.match(edition('2010-11').remark!, /5月16日正式登记为游击3-0胜/);
  assert.match(edition('2019-20').remark!, /2-2，伏伊伏丁那点球4-2胜/);
  assert.match(edition('2020-21').remark!, /0-0，红星点球4-3胜/);
  assert.match(edition('2025-26').remark!, /2-2，红星点球5-4胜/);
});

test('三队冠军及亚军年份逐项核对，不混入历史累计冠军次数', () => {
  assert.deepEqual(seasons('贝尔格莱德红星', 'CHAMPION'), [
    '2006-07',
    '2009-10',
    '2011-12',
    '2020-21',
    '2021-22',
    '2022-23',
    '2023-24',
    '2024-25',
    '2025-26'
  ]);
  assert.deepEqual(seasons('贝尔格莱德红星', 'RUNNER_UP'), ['2016-17', '2018-19']);
  assert.deepEqual(seasons('贝尔格莱德游击', 'CHAMPION'), [
    '2007-08',
    '2008-09',
    '2010-11',
    '2015-16',
    '2016-17',
    '2017-18',
    '2018-19'
  ]);
  assert.deepEqual(seasons('贝尔格莱德游击', 'RUNNER_UP'), [
    '2014-15',
    '2019-20',
    '2020-21',
    '2021-22'
  ]);
  assert.deepEqual(seasons('伏伊伏丁那', 'CHAMPION'), ['2013-14', '2019-20']);
  assert.deepEqual(seasons('伏伊伏丁那', 'RUNNER_UP'), [
    '2006-07',
    '2009-10',
    '2010-11',
    '2012-13',
    '2023-24',
    '2024-25',
    '2025-26'
  ]);
});

test('七家库外九条名次留空并保留来源，雅戈丁那和古拉瑞奇冠军不误配游击', () => {
  assert.equal(40 - editions.flatMap((row) => row.standings).length, 9);
  for (const season of ['2012-13', '2014-15'])
    assert.ok(!edition(season).standings.some((row) => row.placement === 'CHAMPION'));
  assert.match(edition('2012-13').remark!, /库外名次留空：冠军雅戈丁那/);
  assert.match(edition('2014-15').remark!, /库外名次留空：冠军古拉瑞奇/);
  for (const [season, name] of [
    ['2007-08', '泽蒙'],
    ['2008-09', '塞沃伊诺'],
    ['2011-12', '查查克战士'],
    ['2015-16', '伊万尼察嘉沃尔'],
    ['2017-18', '卢查尼青年']
  ])
    assert.ok(edition(season).remark?.includes(`库外名次留空：亚军${name}`));
});

test('三队18冠13亚31条合计36.75分，无季殿军或分摊，参赛数待核留空', () => {
  const rows = editions.flatMap((row) => row.standings);
  assert.equal(rows.length, 31);
  assert.equal(new Set(rows.map((row) => row.clubName)).size, 3);
  const placements = ['CHAMPION', 'RUNNER_UP'];
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [18, 13]
  );
  assert.deepEqual(
    Object.fromEntries(
      Object.keys(counts).map((club) => [
        club,
        placements.map(
          (placement) =>
            rows.filter((row) => row.clubName === club && row.placement === placement).length
        )
      ])
    ),
    counts
  );
  assert.equal(
    rows.reduce((sum, row) => sum + (row.placement === 'CHAMPION' ? 1.5 : 0.75), 0),
    36.75
  );
  for (const row of editions) {
    assert.equal(row.year, Number(row.name.slice(0, 4)) + 1);
    assert.equal(row.standingMode, 'FINAL_ONLY');
    assert.equal(row.quantity, null);
    assert.equal(row.championGroupKey, null);
    assert.equal(row.championShare, null);
    assert.ok(row.externalUrl);
  }
});
