import assert from 'node:assert/strict';
import test from 'node:test';
import {
  PARAGUAY_CUP_FINALS as finals,
  PARAGUAY_CUP_PATCHES as patches,
  PARAGUAY_CUP_PROFILE as profile,
  PARAGUAY_CUP_EXPECTED_COUNTS as counts,
  PARAGUAY_CUP_EXPECTED_SCORES as scores
} from '../src/scripts/data/competition-results/club/domestic/paraguay-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

test('现代全国杯赛8届，2020停办，旧共和国锦标赛和未来届次不并入', () => {
  assert.deepEqual(
    finals.map((row) => row.year),
    [2018, 2019, 2021, 2022, 2023, 2024, 2025, 2026]
  );
  assert.equal(patches.length, 8);
  assert.equal(new Set(patches.map((row) => row.name)).size, 8);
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
    ['CLUB', 'COUNTRY', '国内', '一级', '杯赛', 'CURRENT', true]
  );
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'paraguay-cup').length, 1);
  assert.ok(
    patches.every(
      (row) =>
        row.includeInStats &&
        row.standingMode === 'FINAL_ONLY' &&
        row.championShare === null &&
        row.championGroupKey === null
    )
  );
});

test('严格关联库内冠亚军，国民季军和波特诺第四不误录，巴西瓜拉尼不映射', () => {
  const rows = patches.flatMap((edition) =>
    edition.standings.map((standing) => [edition.year, standing.clubName, standing.placement])
  );
  assert.deepEqual(rows, [
    [2018, '亚松森奥林匹亚', 'RUNNER_UP'],
    [2021, '亚松森奥林匹亚', 'CHAMPION'],
    [2022, '巴拉圭国民', 'RUNNER_UP'],
    [2024, '巴拉圭国民', 'RUNNER_UP']
  ]);
  assert.equal(finals.length * 2 - rows.length, 12);
  assert.equal(patches.find((row) => row.year === 2023)!.standings.length, 0);
  assert.equal(patches.find((row) => row.year === 2025)!.standings.length, 0);
  assert.equal(patches.find((row) => row.year === 2026)!.standings.length, 0);
  assert.match(patches.find((row) => row.year === 2026)!.remark!, /决赛于2026-12-06结束/);
  assert.equal(finals[0].score, '2-2，点球5-3');
  assert.equal(finals.find((row) => row.year === 2021)!.champion, 'Olimpia');
  assert.equal(finals.find((row) => row.year === 2022)!.champion, 'Sportivo Ameliano');
  assert.equal(finals.find((row) => row.year === 2025)!.champion, 'General Caballero (JLM)');
});

test('沿用国内一级杯赛冠亚1.5/0.75分，仅4条共3.75分且不分摊', () => {
  const rows = patches.flatMap((edition) => edition.standings);
  for (const club of Object.keys(counts)) {
    const actual = ['CHAMPION', 'RUNNER_UP'].map(
      (placement) =>
        rows.filter((row) => row.clubName === club && row.placement === placement).length
    );
    assert.deepEqual(actual, counts[club]);
    assert.equal(actual[0] * 1.5 + actual[1] * 0.75, scores[club]);
  }
  assert.equal(
    Object.values(scores).reduce((sum, score) => sum + score, 0),
    3.75
  );
});
