import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CROATIAN_SUPER_CUP_PATCHES as editions,
  CROATIAN_SUPER_CUP_EXPECTED_COUNTS as counts,
  CROATIAN_SUPER_CUP_METADATA as metadata
} from '../src/scripts/data/competition-results/club/domestic/croatian-super-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (year: number) => editions.find((row) => row.year === year)!;
const seasons = (club: string, placement: string) =>
  editions
    .filter((e) => e.standings.some((r) => r.clubName === club && r.placement === placement))
    .map((row) => row.year);

test('只录实际14届，早期三届统一计分但保留性质，不为双冠或取消年份造荣誉', () => {
  assert.deepEqual(
    editions.map((r) => r.year),
    [1992, 1993, 1994, 2002, 2003, 2004, 2005, 2006, 2010, 2013, 2014, 2019, 2022, 2023]
  );
  assert.equal(new Set(editions.map((r) => r.name)).size, 14);
  for (const year of [1992, 1993, 1994])
    assert.match(edition(year).remark!, /RSSSF列为非正式.*统一展示及计分/);
  for (const year of [
    1995, 1996, 1997, 1998, 2007, 2008, 2009, 2011, 2012, 2015, 2016, 2017, 2018, 2020, 2021, 2024,
    2025, 2026
  ])
    assert.equal(edition(year), undefined);
  assert.match(metadata.notes!.join(' '), /2020因未能安排日期取消/);
  assert.match(metadata.notes!.join(' '), /不录1995/);
});

test('14冠13亚27条合计10.25分，只缺1992年INKER亚军', () => {
  const rows = editions.flatMap((e) => e.standings);
  assert.equal(rows.length, 27);
  assert.equal(new Set(rows.map((r) => r.clubName)).size, 4);
  assert.deepEqual(
    ['CHAMPION', 'RUNNER_UP'].map((p) => rows.filter((r) => r.placement === p).length),
    [14, 13]
  );
  for (const [name, expected] of Object.entries(counts))
    assert.deepEqual(
      ['CHAMPION', 'RUNNER_UP'].map(
        (p) => rows.filter((r) => r.clubName === name && r.placement === p).length
      ),
      expected
    );
  assert.equal(
    rows.reduce((sum, r) => sum + (r.placement === 'CHAMPION' ? 0.5 : 0.25), 0),
    10.25
  );
  assert.deepEqual(
    edition(1992).standings.map((r) => [r.placement, r.clubName]),
    [['CHAMPION', '哈伊杜克斯普利特']]
  );
  assert.match(edition(1992).remark!, /库外名次留空：亚军INKER Zapresic/);
  assert.equal(COMPETITION_SEEDS.filter((r) => r.key === 'croatian-super-cup').length, 1);
});

test('两回合按客场进球或点球确定冠军，不重复建届', () => {
  for (const year of [1993, 1994]) {
    assert.equal(edition(year).standings.length, 2);
    assert.deepEqual(
      edition(year).standings.map((r) => r.clubName),
      ['哈伊杜克斯普利特', '萨格勒布迪纳摩']
    );
    assert.match(edition(year).remark!, /两回合决赛，合并只计一届/);
  }
  assert.match(edition(1993).remark!, /总比分4-4.*客场进球/);
  assert.match(edition(1994).remark!, /总比分1-1.*点球5-4/);
  assert.match(edition(2013).remark!, /1-1，点球4-1/);
  assert.match(edition(2022).remark!, /0-0，点球4-1/);
});

test('2002两个萨格勒布分开，里耶卡2014冠军和2019亚军方向正确', () => {
  assert.deepEqual(
    edition(2002).standings.map((r) => r.clubName),
    ['萨格勒布迪纳摩', '萨格勒布']
  );
  assert.match(edition(2002).remark!, /迪纳摩为杯赛冠军，NK Zagreb为联赛冠军/);
  assert.deepEqual(seasons('里耶卡', 'CHAMPION'), [2014]);
  assert.deepEqual(seasons('里耶卡', 'RUNNER_UP'), [2005, 2006, 2019]);
  assert.deepEqual(seasons('哈伊杜克斯普利特', 'CHAMPION'), [1992, 1993, 1994, 2004, 2005]);
});

test('每届两队，按自然年及冠亚军建档，无规模换算、冠军分摊或季殿军', () => {
  for (const row of editions) {
    assert.equal(row.name, String(row.year));
    assert.equal(row.season, row.name);
    assert.equal(row.quantity, 2);
    assert.equal(row.standingMode, 'FINAL_ONLY');
    assert.equal(row.championShare, null);
    assert.equal(row.championGroupKey, null);
    assert.ok(row.standings.every((r) => ['CHAMPION', 'RUNNER_UP'].includes(r.placement)));
    assert.equal(new Set(row.standings.map((r) => r.placement)).size, row.standings.length);
  }
});
