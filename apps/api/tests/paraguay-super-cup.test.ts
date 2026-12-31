import assert from 'node:assert/strict';
import test from 'node:test';
import {
  PARAGUAY_SUPER_CUP_EDITIONS as editions,
  PARAGUAY_SUPER_CUP_PATCHES as patches,
  PARAGUAY_SUPER_CUP_PROFILE as profile,
  PARAGUAY_SUPER_CUP_EXPECTED_COUNTS as counts,
  PARAGUAY_SUPER_CUP_EXPECTED_SCORES as scores
} from '../src/scripts/data/competition-results/club/domestic/paraguay-super-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

test('只建2021至2025五个授冠届次，未举办和延期未完赛年份不预录', () => {
  assert.deepEqual(
    editions.map((row) => row.year),
    [2021, 2022, 2023, 2024, 2025]
  );
  assert.equal(patches.length, 5);
  assert.equal(new Set(patches.map((row) => row.name)).size, 5);
  assert.deepEqual(
    [
      profile.targetType,
      profile.scopeType,
      profile.category,
      profile.level,
      profile.format,
      profile.lifecycleStatus,
      profile.includeInStats
    ],
    ['CLUB', 'COUNTRY', '国内', '三级', '杯赛', 'CURRENT', true]
  );
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'paraguay-super-cup').length, 1);
  assert.ok(
    patches.every(
      (row) =>
        row.standingMode === 'FINAL_ONLY' &&
        row.includeInStats &&
        row.championShare === null &&
        row.championGroupKey === null
    )
  );
});

test('2023官方直接授冠，只有冠军，不伪造比赛、亚军或参赛数', () => {
  const edition = editions.find((row) => row.year === 2023)!;
  assert.equal(edition.champion, 'Libertad');
  assert.equal(edition.runnerUp, null);
  assert.equal(edition.score, null);
  assert.equal(edition.playedAt, null);
  const patch = patches.find((row) => row.year === 2023)!;
  assert.equal(patch.quantity, null);
  assert.equal(patch.standings.length, 0);
  assert.match(patch.remark!, /官方直接授冠/);
  assert.ok(patches.filter((row) => row.year !== 2023).every((row) => row.quantity === 2));
  assert.equal(
    editions.reduce((sum, row) => sum + 1 + Number(row.runnerUp !== null), 0),
    9
  );
});

test('2022及2024延期分别在2023和2025比赛，仍保留原所属届次且不重复', () => {
  assert.equal(editions.find((row) => row.year === 2022)!.playedAt, '2023-01-25');
  assert.equal(editions.find((row) => row.year === 2024)!.playedAt, '2025-01-22');
  assert.deepEqual(
    patches.flatMap((edition) =>
      edition.standings.map((standing) => [edition.year, standing.clubName, standing.placement])
    ),
    [
      [2021, '亚松森奥林匹亚', 'CHAMPION'],
      [2021, '波特诺山丘', 'RUNNER_UP'],
      [2022, '亚松森奥林匹亚', 'RUNNER_UP'],
      [2024, '亚松森奥林匹亚', 'RUNNER_UP'],
      [2025, '波特诺山丘', 'CHAMPION']
    ]
  );
  assert.equal(editions.find((row) => row.year === 2025)!.runnerUp, 'General Caballero (JLM)');
  assert.equal(editions.find((row) => row.year === 2025)!.score, '5-2');
});

test('只给库内两队5条计分荣誉，共1.75分；4个库外名次留空', () => {
  const rows = patches.flatMap((row) => row.standings);
  assert.equal(rows.length, 5);
  for (const club of Object.keys(counts)) {
    const actual = ['CHAMPION', 'RUNNER_UP'].map(
      (placement) =>
        rows.filter((row) => row.clubName === club && row.placement === placement).length
    );
    assert.deepEqual(actual, counts[club]);
    assert.equal(actual[0] * 0.5 + actual[1] * 0.25, scores[club]);
  }
  assert.equal(
    Object.values(scores).reduce((sum, score) => sum + score, 0),
    1.75
  );
  assert.equal(9 - rows.length, 4);
});
