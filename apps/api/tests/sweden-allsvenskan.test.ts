import assert from 'node:assert/strict';
import test from 'node:test';
import {
  SWEDEN_ALLSVENSKAN_PATCHES as editions,
  SWEDEN_ALLSVENSKAN_EXPECTED_COUNTS as counts
} from '../src/scripts/data/competition-results/club/domestic/sweden-allsvenskan.js';
import { MANUAL_CLUB_SEEDS } from '../src/scripts/data/manual-club-seeds.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (season: string) => editions.find((row) => row.name === season)!;
const club = (season: string, placement: string) =>
  edition(season).standings.find((row) => row.placement === placement)?.clubName;

test('瑞超跨年改自然年保留102季，长赛季只计一次，2027不预录', () => {
  assert.equal(editions.length, 102);
  assert.equal(new Set(editions.map((row) => row.name)).size, 102);
  assert.equal(editions[0].name, '1924-25');
  assert.equal(editions.at(-1)?.name, '2026');
  assert.equal(edition('1957-58').year, 1958);
  assert.match(edition('1957-58').remark!, /33轮/);
  assert.equal(edition('1958'), undefined);
  assert.equal(edition('2027'), undefined);
  assert.equal(edition('1991').quantity, 10);
  assert.equal(edition('2007').quantity, 14);
  assert.equal(edition('2008').quantity, 16);
  assert.equal(edition('1923-24'), undefined);
});

test('季后赛最终冠军覆盖常规赛榜首，不授予推定季军，冠军组按最终排名', () => {
  assert.equal(club('1983', 'CHAMPION'), 'IFK哥德堡');
  assert.equal(club('1983', 'RUNNER_UP'), undefined);
  assert.equal(club('1985', 'CHAMPION'), undefined);
  assert.equal(club('1985', 'RUNNER_UP'), 'IFK哥德堡');
  assert.equal(club('1987', 'CHAMPION'), 'IFK哥德堡');
  assert.equal(club('1987', 'RUNNER_UP'), '马尔默');
  assert.equal(club('1992', 'CHAMPION'), 'AIK索尔纳');
  for (let year = 1982; year <= 1990; year++)
    assert.equal(club(String(year), 'THIRD_PLACE'), undefined);
  assert.match(edition('1984').remark!, /四强出局哈马比/);
  assert.equal(club('1937-38', 'RUNNER_UP'), '赫尔辛堡');
  assert.match(edition('1937-38').remark!, /进失球比/);
  assert.equal(club('2026', 'RUNNER_UP'), '哈马比');
});

test('只关联库内五队，155条荣誉与两个指定UID一致，缺失结果仍可追溯', () => {
  const rows = editions.flatMap((row) => row.standings);
  assert.equal(rows.length, 155);
  const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];
  assert.deepEqual(
    placements.map((p) => rows.filter((row) => row.placement === p).length),
    [53, 56, 46]
  );
  assert.deepEqual(
    Object.fromEntries(
      Object.keys(counts).map((name) => [
        name,
        placements.map(
          (p) => rows.filter((row) => row.clubName === name && row.placement === p).length
        )
      ])
    ),
    counts
  );
  for (const [uid, name] of [
    ['1798', '赫尔辛堡'],
    ['1797', '哈马比']
  ]) {
    const matches = MANUAL_CLUB_SEEDS.filter((row) => row.uid === uid || row.name === name);
    assert.equal(matches.length, 1);
    assert.equal(matches[0].uid, uid);
    assert.equal(matches[0].name, name);
    assert.equal(matches[0].countryName, '瑞典');
    assert.equal(matches[0].confederationCode, 'UEFA');
  }
  assert.ok(
    editions.every(
      (row) => row.externalUrl && row.championShare === null && row.championGroupKey === null
    )
  );
  assert.equal(edition('1960').standings.length, 0);
  assert.match(edition('1960').remark!, /冠军北雪平/);
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'sweden-allsvenskan').length, 1);
});
