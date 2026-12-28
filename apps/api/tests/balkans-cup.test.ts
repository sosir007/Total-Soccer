import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BALKANS_CUP_CLUBS as clubs,
  BALKANS_CUP_FINALS as finals,
  BALKANS_CUP_PATCHES as editions
} from '../src/scripts/data/competition-results/club/confederation/balkans-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (season: string) => editions.find((row) => row.season === season)!;
const years = (clubName: string, placement: string) =>
  editions
    .filter((row) =>
      row.standings.some((s) => s.clubName === clubName && s.placement === placement)
    )
    .map((row) => row.season);

test('28届跨年及多年跨度不拆分，未赛年份不建档，参赛总数未核留空', () => {
  assert.equal(editions.length, 28);
  assert.equal(new Set(editions.map((row) => row.name)).size, 28);
  assert.equal(edition('1964-66').year, 1966);
  assert.equal(edition('1981-83').year, 1983);
  assert.ok(!editions.some((row) => ['1962-63', '1989-90'].includes(row.season!)));
  for (const row of editions) {
    assert.equal(row.name, row.season);
    assert.equal(row.standingMode, 'FINAL_ONLY');
    assert.equal(row.quantity, null);
    assert.equal(row.championShare, null);
    assert.equal(row.includeInStats, true);
    assert.ok(row.externalUrl?.includes('rsssf.org'));
    assert.ok(row.standings.every((s) => ['CHAMPION', 'RUNNER_UP'].includes(s.placement)));
    assert.equal(new Set(row.standings.map((s) => s.placement)).size, row.standings.length);
  }
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'balkans-cup').length, 1);
  assert.equal(COMPETITION_SEEDS.find((row) => row.key === 'balkan-cup')?.target, 'national-team');
});

test('判罚、决赛左右顺序及小组第二名按最终归属处理', () => {
  assert.deepEqual(finals.find(([season]) => season === '1969')?.slice(1), [
    'Beroe Stara Zagora',
    'Dinamo Tiranë'
  ]);
  assert.deepEqual(finals.find(([season]) => season === '1970')?.slice(1), [
    'Partizani Tiranë',
    'Beroe Stara Zagora'
  ]);
  assert.match(edition('1969').remark!, /退赛判0-3/);
  assert.match(edition('1970').remark!, /退赛判0-3/);
  assert.match(edition('1960-61').remark!, /小组赛/);
  assert.match(edition('1983-84').remark!, /小组赛/);
  assert.deepEqual(years('布加勒斯特快速', 'CHAMPION'), ['1963-64', '1964-66']);
  assert.deepEqual(years('帕纳辛奈科斯', 'CHAMPION'), ['1977-78']);
  assert.deepEqual(years('阿尔杰什', 'RUNNER_UP'), ['1983-84', '1984-85', '1987-88']);
});

test('近名及历史归属不误关联，库外名次保留原名', () => {
  assert.deepEqual(years('索菲亚列夫斯基', 'RUNNER_UP'), ['1960-61', '1961-62']);
  assert.equal(edition('1967-68').standings.length, 0);
  assert.match(edition('1967-68').remark!, /Spartak Sofia/);
  assert.equal(edition('1970').standings.length, 0);
  assert.match(edition('1970').remark!, /Partizani Tiranë/);
  assert.equal(edition('1990-91').standings[0].clubName, '波德戈里察未来');
  assert.equal(edition('1990-91').standings[0].placement, 'RUNNER_UP');
  assert.match(edition('1990-91').standings[0].remark!, /Buducnost Titograd/);
  assert.equal(edition('1964-66').standings[1].clubName, '康斯坦察灯塔');
  assert.ok(
    editions.every((row) =>
      row.standings.every(
        (s) => !['贝尔格莱德游击', '国际扎普雷希奇', '萨斯菲尔德'].includes(s.clubName!)
      )
    )
  );
  assert.ok(
    editions
      .filter((row) => row.standings.length < 2)
      .every((row) => row.remark?.includes('库外名次留空'))
  );
});

test('17队10冠14亚24条17分，仅已有俱乐部，另外32个名次留空', () => {
  const rows = editions.flatMap((row) => row.standings);
  assert.equal(clubs.length, 17);
  assert.equal(new Set(clubs.map((row) => row.uid)).size, 17);
  assert.equal(new Set(rows.map((row) => row.clubName)).size, 17);
  assert.equal(rows.length, 24);
  assert.equal(rows.filter((row) => row.placement === 'CHAMPION').length, 10);
  assert.equal(rows.filter((row) => row.placement === 'RUNNER_UP').length, 14);
  assert.equal(
    rows.reduce((sum, row) => sum + (row.placement === 'CHAMPION' ? 1 : 0.5), 0),
    17
  );
  assert.equal(finals.length * 2 - rows.length, 32);
  assert.deepEqual(years('雅典AEK', 'RUNNER_UP'), ['1966-67']);
});
