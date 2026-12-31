import assert from 'node:assert/strict';
import test from 'node:test';
import {
  AFRO_ASIAN_CLUB_CHAMPIONSHIP_CLUBS as clubs,
  AFRO_ASIAN_CLUB_CHAMPIONSHIP_FINALS as finals,
  AFRO_ASIAN_CLUB_CHAMPIONSHIP_PATCHES as editions,
  AFRO_ASIAN_CLUB_CHAMPIONSHIP_EXPECTED_COUNTS as counts,
  AFRO_ASIAN_CLUB_CHAMPIONSHIP_EXPECTED_SCORES as scores
} from '../src/scripts/data/competition-results/club/global/afro-asian-club-championship.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

test('保留11个通行届次及真实结束年，取消届次不制造荣誉', () => {
  assert.deepEqual(
    editions.map((e) => [e.name, e.year]),
    [
      ['1986', 1987],
      ['1987', 1988],
      ['1988', 1989],
      ['1989', 1990],
      ['1992', 1993],
      ['1993', 1994],
      ['1994', 1994],
      ['1995', 1995],
      ['1996', 1996],
      ['1997', 1997],
      ['1998', 1999]
    ]
  );
  assert.equal(new Set(editions.map((e) => e.name)).size, 11);
  assert.deepEqual(finals.at(-1)?.dates, ['1999-04-11', '1999-04-25']);
  assert.ok(editions.every((e) => !['1990', '1991', '1999', '2025'].includes(e.name!)));
  const registry = COMPETITION_SEEDS.filter((r) => r.key === 'afro-asian-club-championship');
  assert.equal(registry.length, 1);
  assert.equal(registry[0].scope, 'global');
  assert.ok(editions.every((e) => e.externalUrl && !e.externalUrl.includes('redlink')));
});

test('古河、读卖、一和和大宇皇家映射正确，取消届次不误归属', () => {
  const entries = (name: string) => editions.find((e) => e.name === name)!.standings;
  assert.deepEqual(
    entries('1986').map((row) => [row.placement, row.clubName]),
    [
      ['CHAMPION', '釜山IPark'],
      ['RUNNER_UP', '拉巴特皇家武装']
    ]
  );
  assert.deepEqual(
    entries('1987').map((r) => [r.placement, r.clubName]),
    [
      ['CHAMPION', '扎马雷克'],
      ['RUNNER_UP', '千叶市原']
    ]
  );
  assert.match(entries('1987')[1].remark!, /Furukawa Electric/);
  assert.equal(entries('1988')[1].clubName, '东京绿茵');
  assert.match(entries('1988')[1].remark!, /Yomiuri/);
  assert.deepEqual(
    entries('1996').map((r) => [r.placement, r.clubName]),
    [
      ['CHAMPION', '城南FC'],
      ['RUNNER_UP', '奥兰多海盗']
    ]
  );
  assert.match(entries('1996')[0].remark!, /Cheonan Ilhwa Chunma/);
  assert.deepEqual(
    entries('1992').map((r) => [r.placement, r.clubName]),
    [
      ['CHAMPION', '非洲人'],
      ['RUNNER_UP', '利雅得新月']
    ]
  );
  assert.ok(!editions.flatMap((e) => e.standings).some((r) => r.clubName === '卡比利亚'));
});

test('1994和1997客场进球确定唯一冠军，11届关联18队11冠11亚', () => {
  const row = (season: string) => editions.find((e) => e.name === season)!;
  assert.deepEqual(
    row('1994').standings.map((r) => [r.placement, r.clubName]),
    [
      ['CHAMPION', '泰国农民银行'],
      ['RUNNER_UP', '扎马雷克']
    ]
  );
  assert.deepEqual(
    row('1997').standings.map((r) => [r.placement, r.clubName]),
    [
      ['CHAMPION', '扎马雷克'],
      ['RUNNER_UP', '浦项制铁']
    ]
  );
  assert.match(row('1994').remark!, /客场进球/);
  assert.match(row('1997').remark!, /客场进球/);
  assert.equal(clubs.length, 18);
  const records = editions.flatMap((e) => e.standings);
  assert.deepEqual(
    [...new Set(records.map((r) => r.clubName))].sort(),
    clubs.map((c) => c.name).sort()
  );
  assert.equal(
    editions.reduce((sum, e) => sum + 2 - e.standings.length, 0),
    0
  );
  assert.deepEqual(
    ['CHAMPION', 'RUNNER_UP'].map((p) => records.filter((r) => r.placement === p).length),
    [11, 11]
  );
  for (const club of clubs) {
    const actual = ['CHAMPION', 'RUNNER_UP'].map(
      (p) => records.filter((r) => r.clubName === club.name && r.placement === p).length
    );
    assert.deepEqual(actual, counts[club.name]);
    assert.equal(actual[0] * 2 + actual[1], scores[club.name]);
  }
  assert.equal(
    Object.values(scores).reduce((a, b) => a + b, 0),
    33
  );
});

test('单场和两回合都仅计一个最终名次，正常计分不折半', () => {
  assert.deepEqual(
    finals.map((r) => r.dates.length),
    [1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2]
  );
  assert.ok(
    editions.every(
      (e) =>
        e.standingMode === 'FINAL_ONLY' &&
        e.quantity === 2 &&
        e.includeInStats === true &&
        e.championShare === null &&
        e.championGroupKey === null
    )
  );
  assert.ok(
    editions
      .flatMap((e) => e.standings)
      .every((r) => ['CHAMPION', 'RUNNER_UP'].includes(r.placement))
  );
  assert.equal(editions.filter((e) => e.year === 1994).length, 2);
  assert.equal(editions.find((e) => e.name === '1993')!.standings[0].clubName, '卡萨布兰卡维达德');
  assert.equal(editions.find((e) => e.name === '1994')!.standings[0].clubName, '泰国农民银行');
});
