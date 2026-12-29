import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BOSNIA_CUP_PATCHES as editions,
  BOSNIA_CUP_FINALS as finals,
  BOSNIA_CUP_CLUBS as clubs,
  BOSNIA_CUP_EXPECTED_COUNTS as counts,
  BOSNIA_CUP_EXPECTED_SCORES as scores
} from '../src/scripts/data/competition-results/club/domestic/bosnia-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (season: string) => editions.find((e) => e.season === season)!;
const at = (season: string, placement: string) =>
  edition(season).standings.find((r) => r.placement === placement)?.clubName;
const seasons = (name: string, placement: string) =>
  editions
    .filter((e) => e.standings.some((r) => r.clubName === name && r.placement === placement))
    .map((e) => e.season);

test('保留1994-95起前身的31个授冠届次，疫情停办和未来届次不造荣誉', () => {
  assert.equal(editions.length, 31);
  assert.equal(new Set(editions.map((e) => e.name)).size, 31);
  assert.equal(COMPETITION_SEEDS.filter((r) => r.key === 'bosnia-cup').length, 1);
  assert.deepEqual(
    editions.map((e) => e.season),
    Array.from({ length: 32 }, (_, i) => `${1994 + i}-${String(1995 + i).slice(-2)}`).filter(
      (s) => s !== '2019-20'
    )
  );
  assert.equal(edition('2019-20'), undefined);
  assert.equal(edition('2026-27'), undefined);
  for (const e of editions) {
    assert.equal(e.year, Number(e.season!.slice(0, 4)) + 1);
    assert.equal(e.standingMode, 'FINAL_ONLY');
    assert.equal(e.quantity, null);
    assert.equal(e.includeInStats, true);
    assert.equal(e.championShare, null);
    assert.equal(e.championGroupKey, null);
  }
});

test('1997-98只录全国超级决赛，2000三队决赛组不把Bosna再记亚军', () => {
  assert.equal(at('1996-97', 'CHAMPION'), '萨拉热窝');
  assert.equal(at('1996-97', 'RUNNER_UP'), '萨拉热窝铁路工人');
  assert.equal(at('1997-98', 'CHAMPION'), '萨拉热窝');
  assert.equal(finals.find((r) => r[0] === '1997-98')?.[2], 'Orašje');
  assert.equal(at('1997-98', 'RUNNER_UP'), undefined);
  assert.equal(edition('1997-98').standings.length, 1);
  assert.match(edition('1997-98').remark!, /Sloboda为分区杯亚军/);
  assert.equal(at('1999-00', 'CHAMPION'), '萨拉热窝铁路工人');
  assert.equal(finals.find((r) => r[0] === '1999-00')?.[2], 'Sloboda Tuzla');
  assert.match(edition('1999-00').remark!, /Bosna1分.*不是另一个亚军/);
  assert.equal(edition('1999-00').standings.length, 1);
  assert.ok(
    editions
      .flatMap((e) => e.standings)
      .every((r) => ['CHAMPION', 'RUNNER_UP'].includes(r.placement))
  );
});

test('准确保留两回合单届、Sarajevo八冠及Velež最新两次亚军', () => {
  assert.deepEqual(seasons('萨拉热窝', 'CHAMPION'), [
    '1996-97',
    '1997-98',
    '2001-02',
    '2004-05',
    '2013-14',
    '2018-19',
    '2020-21',
    '2024-25'
  ]);
  assert.deepEqual(seasons('萨拉热窝', 'RUNNER_UP'), ['1998-99', '2000-01', '2016-17', '2021-22']);
  assert.deepEqual(seasons('萨拉热窝铁路工人', 'CHAMPION'), [
    '1999-00',
    '2000-01',
    '2002-03',
    '2010-11',
    '2011-12',
    '2017-18'
  ]);
  assert.deepEqual(seasons('萨拉热窝铁路工人', 'RUNNER_UP'), [
    '1996-97',
    '2001-02',
    '2009-10',
    '2012-13'
  ]);
  assert.deepEqual(seasons('莫斯塔尔维列兹', 'CHAMPION'), ['2021-22']);
  assert.deepEqual(seasons('莫斯塔尔维列兹', 'RUNNER_UP'), ['2022-23', '2025-26']);
  assert.match(edition('2018-19').remark!, /总比分3-1/);
  assert.match(edition('2025-26').remark!, /2026-05-06.*05-13.*总比分2-1/);
});

test('只关联三家既有俱乐部15冠10亚25条30分，37个库外名次不自动建队', () => {
  const rows = editions.flatMap((e) => e.standings);
  assert.equal(clubs.length, 3);
  assert.equal(rows.length, 25);
  assert.equal(finals.length * 2 - rows.length, 37);
  assert.deepEqual(
    ['CHAMPION', 'RUNNER_UP'].map((p) => rows.filter((r) => r.placement === p).length),
    [15, 10]
  );
  for (const c of clubs) {
    const n = ['CHAMPION', 'RUNNER_UP'].map(
      (p) => rows.filter((r) => r.clubName === c.name && r.placement === p).length
    );
    assert.deepEqual(n, counts[c.name]);
    assert.equal(n[0] * 1.5 + n[1] * 0.75, scores[c.name]);
  }
  assert.equal(
    Object.values(scores).reduce((a, b) => a + b, 0),
    30
  );
  assert.ok(rows.every((r) => clubs.some((c) => c.name === r.clubName)));
});
