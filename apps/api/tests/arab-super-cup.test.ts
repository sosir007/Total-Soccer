import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ARAB_SUPER_CUP_PATCHES as editions,
  ARAB_SUPER_CUP_EXPECTED_COUNTS as counts,
  ARAB_SUPER_CUP_EXPECTED_DISPLAY_COUNTS as displayCounts,
  ARAB_SUPER_CUP_EXPECTED_SCORES as scores
} from '../src/scripts/data/competition-results/club/global/arab-super-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (name: string) => editions.find((row) => row.name === name)!;

test('常规七届连续，早期精英杯按1992单独仅展示，无1990重复记录', () => {
  assert.deepEqual(
    editions.map((row) => row.name),
    ['1992', '1995', '1996', '1997', '1998', '1999', '2000', '2001']
  );
  assert.equal(edition('1990'), undefined);
  assert.equal(edition('1992').includeInStats, false);
  assert.match(edition('1992').remark!, /1992-04-13/);
  assert.equal(editions.filter((row) => row.includeInStats).length, 7);
  assert.equal(edition('1996').quantity, 3);
  assert.ok(editions.filter((row) => row.name !== '1996').every((row) => row.quantity === 4));
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'arab-super-cup').length, 1);
});

test('仅展示不增加计分名次：维达德为零，新月仅计常规一冠一亚', () => {
  const rows = editions.flatMap((row) => row.standings);
  const counted = editions.filter((row) => row.includeInStats).flatMap((row) => row.standings);
  assert.equal(rows.length, 12);
  assert.equal(counted.length, 10);
  for (const club of Object.keys(counts)) {
    const count = (values: typeof rows) =>
      ['CHAMPION', 'RUNNER_UP'].map(
        (placement) =>
          values.filter((row) => row.clubName === club && row.placement === placement).length
      );
    assert.deepEqual(count(rows), displayCounts[club]);
    assert.deepEqual(count(counted), counts[club]);
    assert.equal(count(counted)[0] + count(counted)[1] * 0.5, scores[club]);
  }
  assert.deepEqual(counts['卡萨布兰卡维达德'], [0, 0]);
  assert.deepEqual(displayCounts['卡萨布兰卡维达德'], [1, 0]);
  assert.deepEqual(counts['利雅得新月'], [1, 1]);
  assert.deepEqual(displayCounts['利雅得新月'], [1, 2]);
  assert.equal(
    Object.values(scores).reduce((sum, score) => sum + score, 0),
    8.5
  );
});

test('只录循环赛最终前二，同分按最终榜，库外不误绑近名队', () => {
  assert.deepEqual(
    edition('2001').standings.map((row) => [row.placement, row.clubName]),
    [
      ['CHAMPION', '利雅得新月'],
      ['RUNNER_UP', '利雅得胜利']
    ]
  );
  assert.match(edition('2001').remark!, /同为5分/);
  assert.deepEqual(
    edition('1996').standings.map((r) => [r.placement, r.clubName]),
    [['CHAMPION', '突尼斯希望']]
  );
  assert.match(edition('1996').remark!, /Al-Riyadh/);
  assert.match(edition('1997').remark!, /2-3.*不改变最终冠军/);
  assert.equal(edition('1997').standings[0].clubName, '开罗国民');
  assert.ok(
    editions.every((row) => row.standingMode === 'FINAL_ONLY' && row.championShare === null)
  );
  assert.ok(
    editions
      .flatMap((row) => row.standings)
      .every((row) => ['CHAMPION', 'RUNNER_UP'].includes(row.placement))
  );
});
