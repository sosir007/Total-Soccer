import assert from 'node:assert/strict';
import test from 'node:test';
import {
  MOROCCO_BOTOLA_PRO_PATCHES as editions,
  MOROCCO_BOTOLA_PRO_PODIUMS as podiums,
  MOROCCO_BOTOLA_PRO_EXPECTED_COUNTS as counts,
  MOROCCO_BOTOLA_PRO_EXPECTED_SCORES as scores
} from '../src/scripts/data/competition-results/club/domestic/morocco-botola-pro.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (name: string) => editions.find((row) => row.name === name)!;
const has = (season: string, club: string, placement: string) =>
  edition(season).standings.some((row) => row.clubName === club && row.placement === placement);

test('独立后70季连续；职业化不另拆赛事，独立前及未完赛届次不混入', () => {
  assert.equal(editions.length, 70);
  assert.equal(new Set(editions.map((row) => row.name)).size, 70);
  for (let i = 0; i < editions.length; i++) {
    const start = 1956 + i;
    assert.equal(editions[i].name, `${start}-${String(start + 1).slice(-2)}`);
    assert.equal(editions[i].year, start + 1);
    assert.equal(editions[i].competitionCode, 'MOROCCO_BOTOLA_PRO');
    assert.equal(editions[i].championShare, null);
  }
  assert.equal(edition('1954-55'), undefined);
  assert.equal(edition('2026-27'), undefined);
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'morocco-botola-pro').length, 1);
});

test('1959-60依附加赛后最终排名，拉贾常规第一不计冠军', () => {
  assert.deepEqual(podiums.find((row) => row[0] === '1959-60')!.slice(1), [
    'Kénitra AC',
    'AS FAR',
    'Raja CA'
  ]);
  assert.ok(has('1959-60', '卡萨布兰卡拉贾', 'THIRD_PLACE'));
  assert.ok(!has('1959-60', '卡萨布兰卡拉贾', 'CHAMPION'));
  assert.match(edition('1959-60').remark!, /拒绝.*附加赛/);
});

test('总索引错误不覆盖逐季最终榜，1986-87不把预赛第三当全国季军', () => {
  assert.ok(has('1973-74', '卡萨布兰卡拉贾', 'RUNNER_UP'));
  assert.deepEqual(podiums.find((row) => row[0] === '1972-73')!.slice(1), [
    'Kénitra AC',
    'MAS Fès',
    'Raja CA'
  ]);
  assert.match(edition('1973-74').remark!, /FUS第十/);
  assert.equal(edition('1986-87').standings.length, 0);
  assert.match(edition('1986-87').remark!, /拉贾第五、维达德第六/);
  assert.ok(has('2017-18', '卡萨布兰卡维达德', 'RUNNER_UP'));
});

test('仅现有两队79条，库外131条保留来源；冠亚季计分及年份准确', () => {
  const standings = editions.flatMap((row) => row.standings);
  assert.equal(standings.length, 79);
  assert.equal(podiums.length * 3 - standings.length, 131);
  assert.deepEqual([...new Set(standings.map((row) => row.clubName))].sort(), [
    '卡萨布兰卡拉贾',
    '卡萨布兰卡维达德'
  ]);
  for (const club of Object.keys(counts)) {
    const actual = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'].map(
      (placement) =>
        standings.filter((row) => row.clubName === club && row.placement === placement).length
    );
    assert.deepEqual(actual, counts[club]);
    assert.equal(
      Number(actual.reduce((sum, n, i) => sum + n * [4, 1.6, 1][i], 0).toFixed(2)),
      scores[club]
    );
  }
  assert.ok(has('2025-26', '卡萨布兰卡拉贾', 'THIRD_PLACE'));
  assert.equal(edition('2025-26').standings.length, 1);
  assert.match(edition('2025-26').remark!, /MAS Fès/);
});
