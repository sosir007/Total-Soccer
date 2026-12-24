import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CROATIAN_CUP_PATCHES as editions,
  CROATIAN_CUP_EXPECTED_COUNTS as counts
} from '../src/scripts/data/competition-results/club/domestic/croatian-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (season: string) => editions.find((row) => row.name === season)!;
const seasons = (club: string, placement: string) =>
  editions
    .filter((row) => row.standings.some((r) => r.clubName === club && r.placement === placement))
    .map((row) => row.name);

test('克杯35届保留1992自然年，不混入战时、南杯或未完赛2026-27', () => {
  assert.equal(editions.length, 35);
  assert.equal(new Set(editions.map((r) => r.name)).size, 35);
  assert.equal(editions[0].name, '1992');
  assert.equal(editions[0].year, 1992);
  assert.equal(editions.at(-1)?.name, '2025-26');
  assert.equal(editions.at(-1)?.year, 2026);
  for (const season of ['1941', '1991-92', '2026-27']) assert.equal(edition(season), undefined);
  assert.equal(COMPETITION_SEEDS.filter((r) => r.key === 'croatian-cup').length, 1);
  for (const row of editions) {
    assert.equal(row.standingMode, 'FINAL_ONLY');
    assert.equal(row.quantity, null);
    assert.equal(row.championShare, null);
    assert.equal(row.championGroupKey, null);
    assert.ok(row.standings.every((r) => ['CHAMPION', 'RUNNER_UP'].includes(r.placement)));
  }
});

test('34冠23亚57条对应七家库内球队及68.25分，13条库外名次留空', () => {
  const rows = editions.flatMap((r) => r.standings);
  assert.equal(rows.length, 57);
  assert.equal(70 - rows.length, 13);
  assert.equal(new Set(rows.map((r) => r.clubName)).size, 7);
  assert.deepEqual(
    ['CHAMPION', 'RUNNER_UP'].map((p) => rows.filter((r) => r.placement === p).length),
    [34, 23]
  );
  for (const [name, expected] of Object.entries(counts))
    assert.deepEqual(
      ['CHAMPION', 'RUNNER_UP'].map(
        (p) => rows.filter((r) => r.clubName === name && r.placement === p).length
      ),
      expected
    );
  assert.equal(
    rows.reduce((sum, r) => sum + (r.placement === 'CHAMPION' ? 1.5 : 0.75), 0),
    68.25
  );
  assert.equal(edition('1992').standings.length, 1);
  assert.equal(edition('1992').standings[0].clubName, '萨格勒布迪纳摩');
  assert.match(edition('1992').remark!, /库外名次留空：冠军Inker Zapresic/);
});

test('现代迪纳摩旧名统一，NK Zagreb与旧瓦拉日丁保持独立', () => {
  assert.deepEqual(
    edition('1996-97').standings.map((r) => r.clubName),
    ['萨格勒布迪纳摩', '萨格勒布']
  );
  assert.deepEqual(seasons('萨格勒布', 'RUNNER_UP'), ['1996-97']);
  for (const season of ['1995-96', '1997-98', '2001-02', '2003-04', '2005-06', '2010-11']) {
    assert.match(edition(season).remark!, /库外名次留空：亚军Varteks Varazdin/);
    assert.match(edition(season).remark!, /不关联2012年成立/);
    assert.equal(edition(season).standings.length, 1);
  }
  assert.match(edition('2002-03').remark!, /库外名次留空：亚军Uljanik Pula/);
  assert.match(edition('2020-21').remark!, /库外名次留空：亚军Istra Pula/);
});

test('两回合按总结果及客场进球、点球判冠军，不把次回合失利当亚军', () => {
  assert.equal(edition('2003-04').standings[0].clubName, '萨格勒布迪纳摩');
  assert.match(edition('2003-04').remark!, /总比分1-1，冠军凭客场进球胜出/);
  assert.equal(edition('2005-06').standings[0].clubName, '里耶卡');
  assert.match(edition('2005-06').remark!, /4-0、1-5，总比分5-5，冠军凭客场进球胜出/);
  assert.match(edition('2008-09').remark!, /总比分3-3，加时后冠军点球4-3胜/);
  assert.match(edition('2014-15').remark!, /点球4-2胜/);
});

test('新四队杯赛年份完整，最近届次迪纳摩2-0里耶卡', () => {
  assert.deepEqual(seasons('里耶卡', 'CHAMPION'), [
    '2004-05',
    '2005-06',
    '2013-14',
    '2016-17',
    '2018-19',
    '2019-20',
    '2024-25'
  ]);
  assert.deepEqual(seasons('奥西耶克', 'CHAMPION'), ['1998-99']);
  assert.deepEqual(seasons('奥西耶克', 'RUNNER_UP'), ['2011-12']);
  assert.deepEqual(seasons('斯拉文贝鲁波', 'RUNNER_UP'), ['2006-07', '2015-16', '2024-25']);
  assert.deepEqual(seasons('萨格勒布火车头', 'RUNNER_UP'), ['2012-13', '2019-20']);
  assert.deepEqual(
    edition('2025-26').standings.map((r) => r.clubName),
    ['萨格勒布迪纳摩', '里耶卡']
  );
  assert.match(edition('2025-26').remark!, /2026年5月13日.*2-0/);
});
