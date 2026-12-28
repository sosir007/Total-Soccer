import assert from 'node:assert/strict';
import test from 'node:test';
import {
  GREECE_CUP_PATCHES as editions,
  GREECE_CUP_EXPECTED_COUNTS as counts,
  GREECE_CUP_EXPECTED_SCORES as scores
} from '../src/scripts/data/competition-results/club/domestic/greece-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (season: string) => editions.find((row) => row.name === season)!;
const seasons = (club: string, placement: string) =>
  editions
    .filter((row) => row.standings.some((r) => r.clubName === club && r.placement === placement))
    .map((row) => row.name);

test('83个授冠赛季排除未授杯、中止、停办和未完赛届次', () => {
  assert.equal(editions.length, 83);
  assert.equal(new Set(editions.map((r) => r.name)).size, 83);
  assert.equal(editions[0].name, '1931-32');
  assert.equal(editions.at(-1)?.name, '2025-26');
  for (const season of [
    '1933-34',
    '1934-35',
    '1935-36',
    '1936-37',
    '1937-38',
    '1940-41',
    '1941-42',
    '1942-43',
    '1943-44',
    '1944-45',
    '1945-46',
    '1961-62',
    '2026-27'
  ])
    assert.equal(edition(season), undefined);
  for (const row of editions) {
    assert.equal(row.year, Number(row.name!.slice(0, 4)) + 1);
    assert.equal(row.standingMode, 'FINAL_ONLY');
    assert.equal(row.quantity, null);
    assert.equal(row.championShare, null);
    assert.equal(row.championGroupKey, null);
    assert.ok(row.externalUrl!.endsWith('_Greek_Football_Cup'));
    assert.equal(new Set(row.standings.map((r) => r.placement)).size, row.standings.length);
  }
  assert.equal(COMPETITION_SEEDS.filter((r) => r.key === 'greece-cup').length, 1);
});

test('1964仅授冠无亚军，1966未出赛按确认口径记亚军，1969抽签决定冠军', () => {
  assert.equal(edition('1963-64').standings.length, 1);
  assert.equal(edition('1963-64').standings[0].placement, 'CHAMPION');
  assert.match(edition('1963-64').remark!, /冠军雅典AEK/);
  assert.match(edition('1963-64').remark!, /直接授冠，无亚军/);
  assert.deepEqual(
    edition('1965-66').standings.map((r) => [r.placement, r.clubName]),
    [
      ['CHAMPION', '雅典AEK'],
      ['RUNNER_UP', '奥林匹亚科斯']
    ]
  );
  assert.match(edition('1965-66').remark!, /未出赛.*仍记亚军/);
  assert.deepEqual(
    edition('1968-69').standings.map((r) => r.clubName),
    ['帕纳辛奈科斯', '奥林匹亚科斯']
  );
  assert.match(edition('1968-69').remark!, /抽签夺冠，不是点球/);
});

test('重赛、两回合与点球只计一届；最新OFI第二冠不倒置冠军亚军', () => {
  for (const season of ['1932-33', '1948-49', '1951-52', '1959-60'])
    assert.match(edition(season).remark!, /重赛/);
  assert.match(edition('1990-91').remark!, /两回合.*总比分5-1/);
  assert.match(edition('1991-92').remark!, /两回合.*总比分3-1/);
  assert.match(edition('2008-09').remark!, /点球15-14/);
  assert.equal(edition('2025-26').standings.length, 1);
  assert.equal(edition('2025-26').standings[0].clubName, '塞萨洛尼基');
  assert.match(edition('2025-26').remark!, /冠军OFI克里特.*亚军塞萨洛尼基（PAOK）/);
  assert.match(edition('2025-26').remark!, /2026-04-25.*加时3-2/);
});

test('库内六队76冠63亚共139条161.25分，13家库外26条保留来源', () => {
  const rows = editions.flatMap((r) => r.standings);
  const placements = ['CHAMPION', 'RUNNER_UP'];
  assert.equal(rows.length, 139);
  assert.equal(83 * 2 - 1 - rows.length, 26);
  assert.deepEqual(
    placements.map((p) => rows.filter((r) => r.placement === p).length),
    [76, 63]
  );
  for (const [club, expected] of Object.entries(counts)) {
    const actual = placements.map(
      (p) => rows.filter((r) => r.clubName === club && r.placement === p).length
    );
    assert.deepEqual(actual, expected);
    assert.equal(actual[0] * 1.5 + actual[1] * 0.75, scores[club]);
  }
  assert.equal(
    Object.values(scores).reduce((a, b) => a + b, 0),
    161.25
  );
  assert.deepEqual(seasons('帕尼奥尼奥斯', 'CHAMPION'), ['1978-79', '1997-98']);
  assert.deepEqual(seasons('塞萨洛尼基阿瑞斯', 'RUNNER_UP'), [
    '1931-32',
    '1932-33',
    '1939-40',
    '1949-50',
    '2002-03',
    '2004-05',
    '2007-08',
    '2009-10',
    '2023-24'
  ]);
  assert.deepEqual([...new Set(rows.map((r) => r.clubName))].sort(), Object.keys(counts).sort());
});
