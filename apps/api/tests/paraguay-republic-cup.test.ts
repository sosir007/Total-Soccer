import assert from 'node:assert/strict';
import test from 'node:test';
import {
  PARAGUAY_REPUBLIC_CUP_EDITIONS as editions,
  PARAGUAY_REPUBLIC_CUP_PATCHES as patches,
  PARAGUAY_REPUBLIC_CUP_PROFILE as profile,
  PARAGUAY_REPUBLIC_CUP_EXPECTED_COUNTS as counts,
  PARAGUAY_REPUBLIC_CUP_EXPECTED_SCORES as scores
} from '../src/scripts/data/competition-results/club/domestic/paraguay-republic-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

test('已核五届独立建档，不补造1994，不并甲级联赛或现代巴拉圭杯', () => {
  assert.deepEqual(
    editions.map((row) => row.year),
    [1990, 1991, 1992, 1993, 1995]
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
    ['CLUB', 'COUNTRY', '国内', '二级', '杯赛', 'DISCONTINUED', true]
  );
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'paraguay-republic-cup').length, 1);
  assert.ok(
    patches.every(
      (row) =>
        row.competitionCode === 'PARAGUAY_REPUBLIC_CUP' &&
        row.standingMode === 'FINAL_ONLY' &&
        row.includeInStats &&
        row.championShare === null &&
        row.championGroupKey === null
    )
  );
});

test('决赛两回合只计一届，1992冠军为Olimpia，1995冠军为Cerro而非当年联赛冠军', () => {
  assert.deepEqual(
    patches.flatMap((row) =>
      row.standings.map((standing) => [row.year, standing.clubName, standing.placement])
    ),
    [
      [1991, '波特诺山丘', 'CHAMPION'],
      [1992, '亚松森奥林匹亚', 'CHAMPION'],
      [1992, '波特诺山丘', 'RUNNER_UP'],
      [1995, '波特诺山丘', 'CHAMPION']
    ]
  );
  assert.match(editions.find((row) => row.year === 1991)!.score!, /总比分2-0/);
  assert.match(editions.find((row) => row.year === 1992)!.score!, /总比分2-1/);
  assert.match(editions.find((row) => row.year === 1995)!.score!, /总比分7-2/);
});

test('1993冠军不被解放者杯资格附加赛覆盖，半决赛负者不获季军，未核值留空', () => {
  const edition = editions.find((row) => row.year === 1993)!;
  assert.equal(edition.champion, 'Cerro Corá');
  assert.equal(edition.runnerUp, 'Guaraní (Coronel Oviedo)');
  assert.equal(patches.find((row) => row.year === 1993)!.standings.length, 0);
  assert.match(patches.find((row) => row.year === 1993)!.remark!, /资格赛.*不改写/);
  assert.equal(edition.quantity, 16);
  assert.equal(editions.find((row) => row.year === 1991)!.quantity, 24);
  for (const year of [1990, 1992, 1995])
    assert.equal(editions.find((row) => row.year === year)!.quantity, null);
  assert.equal(editions.find((row) => row.year === 1990)!.score, null);
});

test('库内两队4条合计3.5分，库外六个名次保留来源，冠军不分摊', () => {
  const rows = patches.flatMap((row) => row.standings);
  assert.equal(rows.length, 4);
  assert.equal(editions.length * 2 - rows.length, 6);
  for (const club of Object.keys(counts)) {
    const actual = ['CHAMPION', 'RUNNER_UP'].map(
      (placement) =>
        rows.filter((row) => row.clubName === club && row.placement === placement).length
    );
    assert.deepEqual(actual, counts[club]);
    assert.equal(actual[0] + actual[1] * 0.5, scores[club]);
  }
  assert.equal(
    Object.values(scores).reduce((sum, score) => sum + score, 0),
    3.5
  );
});
