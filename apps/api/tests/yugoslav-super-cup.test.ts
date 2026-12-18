import assert from 'node:assert/strict';
import test from 'node:test';
import {
  YUGOSLAV_SUPER_CUP_PATCHES as editions,
  YUGOSLAV_SUPER_CUP_EXPECTED_COUNTS as counts
} from '../src/scripts/data/competition-results/club/domestic/yugoslav-super-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

test('仅录RSSSF明确记载的1969、1971、1989三届', () => {
  assert.deepEqual(
    editions.map((row) => row.name),
    ['1969', '1971', '1989']
  );
  assert.equal(
    editions.reduce((sum, row) => sum + row.standings.length, 0),
    6
  );
  assert.ok(editions.every((row) => row.standingMode === 'FINAL_ONLY' && row.quantity === 2));
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'yugoslav-super-cup').length, 1);
});

test('比分、届次和延期说明逐项准确', () => {
  const bySeason = Object.fromEntries(editions.map((row) => [row.name, row]));
  assert.equal(bySeason['1969'].year, 1969);
  assert.match(bySeason['1969'].remark!, /4-1、2-1.*加赛第三场/);
  assert.equal(bySeason['1971'].year, 1971);
  assert.match(bySeason['1971'].remark!, /1971年12月5日.*延期至1972年2月/);
  assert.match(bySeason['1971'].remark!, /1-0、4-2，总比分5-2/);
  assert.equal(bySeason['1989'].year, 1989);
  assert.match(bySeason['1989'].remark!, /常规时间2-2，游击点球5-4胜/);
});

test('五家库内球队冠军、亚军次数准确，并全部设置仅展示、不计分', () => {
  const rows = editions.flatMap((row) => row.standings);
  assert.deepEqual(
    Object.fromEntries(
      Object.keys(counts).map((club) => [
        club,
        ['CHAMPION', 'RUNNER_UP'].map(
          (placement) =>
            rows.filter((row) => row.clubName === club && row.placement === placement).length
        )
      ])
    ),
    counts
  );
  assert.deepEqual(rows.map((row) => row.placement).sort(), [
    'CHAMPION',
    'CHAMPION',
    'CHAMPION',
    'RUNNER_UP',
    'RUNNER_UP',
    'RUNNER_UP'
  ]);
  assert.ok(editions.every((row) => row.remark?.includes('仅展示、不计分')));
  assert.ok(rows.every((row) => row.remark?.includes('仅展示、不计分')));
});
