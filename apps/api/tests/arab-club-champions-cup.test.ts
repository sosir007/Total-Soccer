import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ARAB_CLUB_CHAMPIONS_CUP_CLUBS as clubs,
  ARAB_CLUB_CHAMPIONS_CUP_RESULTS as results,
  ARAB_CLUB_CHAMPIONS_CUP_PATCHES as editions,
  ARAB_CLUB_CHAMPIONS_CUP_EXPECTED_COUNTS as counts,
  ARAB_CLUB_CHAMPIONS_CUP_EXPECTED_SCORES as scores
} from '../src/scripts/data/competition-results/club/global/arab-club-champions-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

test('30届连续保存更名历史，延期仍归原赛季，中止和未来届次不录', () => {
  assert.equal(results.length, 30);
  assert.equal(new Set(editions.map((e) => e.name)).size, 30);
  assert.equal(editions[0].name, '1981-82');
  assert.equal(editions.at(-1)!.name, '2023');
  const row = (name: string) => editions.find((e) => e.name === name)!;
  assert.equal(row('1992').year, 1993);
  assert.equal(row('2002').year, 2003);
  assert.equal(row('2003').year, 2003);
  assert.equal(row('2019-20').year, 2021);
  assert.match(row('2019-20').remark!, /2021-08-21/);
  assert.ok(!editions.some((e) => ['1990', '2021', '2027', '2029'].includes(e.name!)));
  const registered = COMPETITION_SEEDS.filter((r) => r.key === 'arab-club-champions-cup');
  assert.equal(registered.length, 1);
  assert.equal(registered[0].scope, 'custom');
  assert.match(row('2003-04').externalUrl!, /Arab_Champions_League$/);
  assert.match(row('2012-13').externalUrl!, /UAFA_Club_Cup$/);
  assert.match(row('2017').externalUrl!, /Arab_Club_Championship$/);
});

test('1992亚军归多哈阿拉伯人，2012-13科威特同名队和吉达国民不误绑定', () => {
  const row = (name: string) => editions.find((e) => e.name === name)!;
  assert.deepEqual(
    row('1992').standings.map((r) => [r.placement, r.clubName]),
    [
      ['CHAMPION', '利雅得青年'],
      ['RUNNER_UP', '多哈阿拉伯人']
    ]
  );
  assert.match(row('1992').remark!, /Qatar Doha/);
  assert.deepEqual(
    row('2012-13').standings.map((r) => [r.placement, r.clubName]),
    [['CHAMPION', 'USM阿尔及尔']]
  );
  assert.match(row('2012-13').remark!, /科威特/);
  assert.deepEqual(
    row('2002').standings.map((r) => [r.placement, r.clubName]),
    [
      ['CHAMPION', '吉达国民'],
      ['RUNNER_UP', '非洲人']
    ]
  );
  assert.match(row('2002').remark!, /Al-Ahli \(Jeddah\)/);
  assert.equal(
    editions.flatMap((e) => e.standings).filter((r) => r.clubName === '多哈阿拉伯人').length,
    1
  );
  assert.ok(
    !editions
      .flatMap((e) => e.standings)
      .some((r) => ['多哈国民', '的黎波里阿赫利', '加拉法'].includes(r.clubName!))
  );
});

test('24家球队30冠20亚50条80分，10个库外名次保留来源', () => {
  const records = editions.flatMap((e) => e.standings);
  assert.equal(clubs.length, 24);
  assert.equal(records.length, 50);
  assert.deepEqual(
    [...new Set(records.map((r) => r.clubName))].sort(),
    clubs.map((c) => c.name).sort()
  );
  assert.deepEqual(
    ['CHAMPION', 'RUNNER_UP'].map((p) => records.filter((r) => r.placement === p).length),
    [30, 20]
  );
  assert.equal(
    editions.reduce((sum, e) => sum + 2 - e.standings.length, 0),
    10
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
    80
  );
  for (const season of [
    '1981-82',
    '1984',
    '1985',
    '1986',
    '1988',
    '1993',
    '2000',
    '2002',
    '2003-04',
    '2017'
  ])
    if (editions.find((e) => e.name === season)!.standings.length < 2)
      assert.match(editions.find((e) => e.name === season)!.remark!, /库外名次留空/);
});

test('早期循环赛只取前二，点球和两回合只计单一冠军，不扩录季殿军', () => {
  assert.ok(
    editions.every(
      (e) =>
        e.standingMode === 'FINAL_ONLY' &&
        e.quantity === null &&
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
  for (const season of ['1984', '1985', '1986'])
    assert.match(editions.find((e) => e.name === season)!.remark!, /循环赛.*无单独决赛/);
  assert.deepEqual(
    editions.find((e) => e.name === '2023')!.standings.map((r) => [r.placement, r.clubName]),
    [
      ['CHAMPION', '利雅得胜利'],
      ['RUNNER_UP', '利雅得新月']
    ]
  );
  assert.deepEqual(
    editions
      .filter((e) => e.standings.some((r) => r.clubName === '塞蒂夫' && r.placement === 'CHAMPION'))
      .map((e) => e.name),
    ['2006-07', '2007-08']
  );
});
