import assert from 'node:assert/strict';
import test from 'node:test';
import {
  PARAGUAY_PRIMERA_DIVISION_PATCHES as editions,
  PARAGUAY_PRIMERA_DIVISION_PODIUMS as podiums,
  PARAGUAY_PRIMERA_DIVISION_EXPECTED_COUNTS as counts,
  PARAGUAY_PRIMERA_DIVISION_EXPECTED_SCORES as scores
} from '../src/scripts/data/competition-results/club/domestic/paraguay-primera-division.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (season: string) => editions.find((row) => row.name === season)!;
const has = (season: string, club: string, placement: string) =>
  edition(season).standings.some((row) => row.clubName === club && row.placement === placement);

test('135届正式冠军，2007前全国年度冠军，2008起两短赛各分摊半份冠军分', () => {
  assert.equal(editions.length, 135);
  assert.equal(new Set(editions.map((row) => row.name)).size, 135);
  for (const year of [1908, 1922, 1932, 1933, 1934, 2027])
    assert.ok(!editions.some((row) => row.year === year));
  assert.equal(editions.filter((row) => row.year! <= 2007).length, 97);
  assert.equal(edition('2007').championShare, null);
  assert.equal(edition('2007 Apertura'), undefined);
  for (let year = 2008; year <= 2026; year++) {
    const shortSeasons = editions.filter((row) => row.year === year);
    assert.deepEqual(
      shortSeasons.map((row) => row.name),
      [`${year} Apertura`, `${year} Clausura`]
    );
    assert.ok(
      shortSeasons.every((row) => row.championShare === 2 && row.championGroupKey === String(year))
    );
  }
  assert.equal(
    COMPETITION_SEEDS.filter((row) => row.key === 'paraguay-primera-division').length,
    1
  );
});

test('总决赛与附加赛优先，1917阶段第一、1955第二阶段第一均不另授全国冠军', () => {
  assert.ok(has('1917', '亚松森奥林匹亚', 'RUNNER_UP'));
  assert.ok(!has('1917', '亚松森奥林匹亚', 'CHAMPION'));
  assert.ok(has('1926', '亚松森奥林匹亚', 'RUNNER_UP'));
  assert.match(edition('1926').remark!, /冲突/);
  assert.ok(has('1946', '波特诺山丘', 'THIRD_PLACE'));
  assert.ok(has('1955', '波特诺山丘', 'THIRD_PLACE'));
  assert.ok(!has('1955', '波特诺山丘', 'CHAMPION'));
  assert.ok(has('1964', '巴拉圭国民', 'RUNNER_UP'));
  assert.ok(has('1964', '波特诺山丘', 'RUNNER_UP'));
  assert.ok(!has('1964', '巴拉圭国民', 'THIRD_PLACE'));
  assert.equal(edition('1964').standings.filter((row) => row.placement === 'RUNNER_UP').length, 2);
  assert.ok(has('1967', '亚松森奥林匹亚', 'THIRD_PLACE'));
  assert.ok(has('1994', '波特诺山丘', 'CHAMPION'));
  assert.ok(has('1994', '亚松森奥林匹亚', 'RUNNER_UP'));
});

test('不把不明名次、阶段名次或解放者杯资格组排名授予全国季军', () => {
  for (const season of [
    '1919',
    '1925',
    '1936',
    '1990',
    '1991',
    '1992',
    '1993',
    '1995',
    '2000',
    '2001',
    '2003',
    '2004',
    '2005',
    '2007',
    '2020 Clausura'
  ])
    assert.ok(!edition(season).standings.some((row) => row.placement === 'THIRD_PLACE'), season);
  assert.ok(has('2020 Clausura', '亚松森奥林匹亚', 'CHAMPION'));
  assert.ok(!has('2020 Clausura', '巴拉圭国民', 'RUNNER_UP'));
  assert.ok(!has('2020 Clausura', '波特诺山丘', 'THIRD_PLACE'));
  assert.equal(podiums.filter((row) => row[3] === null).length, 47);
});

test('仅关联库内三队210条，冠军49/35/9，按真实双冠周期计分491.8', () => {
  const rows = editions.flatMap((row) => row.standings);
  assert.equal(rows.length, 210);
  assert.deepEqual([...new Set(rows.map((row) => row.clubName))].sort(), [
    '亚松森奥林匹亚',
    '巴拉圭国民',
    '波特诺山丘'
  ]);
  for (const club of Object.keys(counts)) {
    assert.deepEqual(
      ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'].map(
        (placement) =>
          rows.filter((row) => row.clubName === club && row.placement === placement).length
      ),
      counts[club]
    );
    const score = editions.reduce(
      (sum, row) =>
        sum +
        row.standings.reduce(
          (subtotal, standing) =>
            subtotal +
            (standing.clubName !== club
              ? 0
              : standing.placement === 'CHAMPION'
                ? 4 / (row.championShare ?? 1)
                : standing.placement === 'RUNNER_UP'
                  ? 1.6
                  : 1),
          0
        ),
      0
    );
    assert.equal(Number(score.toFixed(2)), scores[club]);
  }
  assert.equal(
    Number(
      Object.values(scores)
        .reduce((a, b) => a + b, 0)
        .toFixed(2)
    ),
    491.8
  );
  assert.ok(has('2026 Apertura', '亚松森奥林匹亚', 'CHAMPION'));
  assert.ok(has('2026 Clausura', '亚松森奥林匹亚', 'CHAMPION'));
  assert.ok(has('2026 Clausura', '巴拉圭国民', 'RUNNER_UP'));
});
