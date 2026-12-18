import assert from 'node:assert/strict';
import test from 'node:test';
import {
  SERBIAN_SUPERLIGA_PATCHES as editions,
  SERBIAN_SUPERLIGA_EXPECTED_COUNTS as counts
} from '../src/scripts/data/competition-results/club/domestic/serbian-superliga.js';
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

test('现代塞超20个完赛赛季与塞黑甲独立，不预录未完赛季', () => {
  assert.equal(editions.length, 20);
  assert.equal(new Set(editions.map((row) => row.name)).size, 20);
  assert.equal(editions[0].name, '2006-07');
  assert.equal(editions.at(-1)?.name, '2025-26');
  assert.equal(edition('2005-06'), undefined);
  assert.equal(edition('2026-27'), undefined);
  for (const row of editions) {
    assert.equal(row.year, Number(row.name.slice(0, 4)) + 1);
    assert.equal(row.standingMode, 'LEAGUE_TOP_THREE');
    assert.equal(row.quantity, null);
    assert.equal(row.championShare, null);
    assert.equal(row.championGroupKey, null);
    assert.match(row.externalUrl!, /_Serbian_SuperLiga$/);
    assert.equal(
      new Set(row.standings.map((standing) => standing.placement)).size,
      row.standings.length
    );
  }
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'serbian-superliga').length, 1);
});

test('疫情两季使用统一最终榜，2020-21伏伊伏丁那第四不授季军', () => {
  assert.match(edition('2019-20').remark!, /完成常规赛30轮后结束，不举行争冠组/);
  assert.match(edition('2020-21').remark!, /20队主客场38轮.*无争冠组/);
  for (const season of ['2019-20', '2020-21'])
    assert.doesNotMatch(edition(season).remark!, /按争冠组最终全国前三/);
  assert.deepEqual(
    edition('2019-20').standings.map((row) => row.clubName),
    ['贝尔格莱德红星', '贝尔格莱德游击', '伏伊伏丁那']
  );
  assert.ok(!edition('2020-21').standings.some((row) => row.clubName === '伏伊伏丁那'));
  assert.match(edition('2020-21').remark!, /季军古拉瑞奇/);
});

test('三队冠军年份及伏伊伏丁那亚季军准确，不采用跨历史累计冠军数', () => {
  assert.deepEqual(seasons('贝尔格莱德红星', 'CHAMPION'), [
    '2006-07',
    '2013-14',
    '2015-16',
    '2017-18',
    '2018-19',
    '2019-20',
    '2020-21',
    '2021-22',
    '2022-23',
    '2023-24',
    '2024-25',
    '2025-26'
  ]);
  assert.deepEqual(seasons('贝尔格莱德游击', 'CHAMPION'), [
    '2007-08',
    '2008-09',
    '2009-10',
    '2010-11',
    '2011-12',
    '2012-13',
    '2014-15',
    '2016-17'
  ]);
  assert.deepEqual(seasons('伏伊伏丁那', 'RUNNER_UP'), ['2008-09', '2025-26']);
  assert.deepEqual(seasons('伏伊伏丁那', 'THIRD_PLACE'), [
    '2006-07',
    '2007-08',
    '2010-11',
    '2011-12',
    '2012-13',
    '2016-17',
    '2019-20'
  ]);
  assert.deepEqual(
    edition('2025-26').standings.map((row) => row.clubName),
    ['贝尔格莱德红星', '伏伊伏丁那', '贝尔格莱德游击']
  );
});

test('六家库外12条名次留空，库内48条按一级联赛合计118.8分', () => {
  const rows = editions.flatMap((row) => row.standings);
  const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];
  assert.equal(rows.length, 48);
  assert.equal(60 - rows.length, 12);
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [20, 18, 10]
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
    Number(
      rows.reduce((sum, row) => sum + [4, 1.6, 1][placements.indexOf(row.placement)], 0).toFixed(2)
    ),
    118.8
  );
  assert.equal(edition('2022-23').standings.length, 1);
  assert.match(
    edition('2022-23').remark!,
    /库外名次留空：亚军托波拉（TSC）、季军古拉瑞奇（Čukarički）/
  );
  assert.match(edition('2009-10').remark!, /季军OFK贝尔格莱德/);
  assert.match(edition('2013-14').remark!, /季军雅戈丁那/);
  assert.match(edition('2018-19').remark!, /亚军尼什工人/);
  assert.match(edition('2024-25').remark!, /季军新帕扎尔/);
});
