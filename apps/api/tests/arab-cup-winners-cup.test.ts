import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ARAB_CUP_WINNERS_CUP_CLUBS as clubs,
  ARAB_CUP_WINNERS_CUP_PATCHES as editions,
  ARAB_CUP_WINNERS_CUP_EXPECTED_COUNTS as counts,
  ARAB_CUP_WINNERS_CUP_EXPECTED_SCORES as scores
} from '../src/scripts/data/competition-results/club/global/arab-cup-winners-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (name: string) => editions.find((row) => row.name === name)!;

test('保留12个原始届次与延期年份，1990未赛不建届，合并后不继续新增', () => {
  assert.deepEqual(
    editions.map((row) => row.name),
    ['1989', '1991', '1992', '1993', '1994', '1995', '1996', '1997', '1998', '1999', '2000', '2001']
  );
  assert.equal(edition('1992').year, 1993);
  assert.equal(edition('1993').year, 1994);
  assert.equal(edition('1994').year, 1995);
  assert.equal(edition('2001').year, 2002);
  assert.notEqual(edition('1994').name, edition('1995').name);
  assert.equal(edition('2002'), undefined);
  const registered = COMPETITION_SEEDS.filter((row) => row.key === 'arab-cup-winners-cup');
  assert.equal(registered.length, 1);
  assert.equal(registered[0].scope, 'custom');
});

test('多哈联合归加拉法，苏丹新月及库外奥林匹克不误绑给库内近名队', () => {
  assert.deepEqual(
    edition('1999').standings.map((row) => [row.placement, row.clubName]),
    [['CHAMPION', '加拉法']]
  );
  assert.match(edition('1999').standings[0].remark!, /Al-Ittihad \(Doha\)/);
  assert.deepEqual(
    edition('2001').standings.map((r) => [r.placement, r.clubName]),
    [['RUNNER_UP', '恩图曼新月']]
  );
  assert.match(edition('2001').remark!, /Omdurman, Sudan/);
  assert.equal(edition('1991').standings.length, 0);
  assert.equal(edition('1993').standings.length, 0);
  assert.deepEqual(
    edition('1992').standings.map((row) => [row.placement, row.clubName]),
    [['RUNNER_UP', '萨德']]
  );
  assert.ok(
    !editions
      .flatMap((row) => row.standings)
      .some((row) => ['吉达联合', '卡萨布兰卡拉贾', '卡萨布兰卡维达德'].includes(row.clubName!))
  );
});

test('10家球队6冠6亚12条，其他二级冠亚军9分', () => {
  const standings = editions.flatMap((row) => row.standings);
  assert.equal(clubs.length, 10);
  assert.equal(standings.length, 12);
  assert.equal(editions.length * 2 - standings.length, 12);
  assert.deepEqual(
    ['CHAMPION', 'RUNNER_UP'].map(
      (placement) => standings.filter((r) => r.placement === placement).length
    ),
    [6, 6]
  );
  for (const club of clubs) {
    const actual = ['CHAMPION', 'RUNNER_UP'].map(
      (placement) =>
        standings.filter((row) => row.clubName === club.name && row.placement === placement).length
    );
    assert.deepEqual(actual, counts[club.name]);
    assert.equal(actual[0] + actual[1] * 0.5, scores[club.name]);
  }
  assert.equal(
    Object.values(scores).reduce((sum, score) => sum + score, 0),
    9
  );
  assert.ok(
    editions.every((row) => row.standingMode === 'FINAL_ONLY' && row.includeInStats === true)
  );
  assert.ok(editions.every((row) => row.quantity === null && row.championShare === null));
  assert.ok(standings.every((row) => ['CHAMPION', 'RUNNER_UP'].includes(row.placement)));
});
