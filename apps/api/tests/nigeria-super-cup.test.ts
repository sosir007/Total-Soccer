import assert from 'node:assert/strict';
import test from 'node:test';
import {
  NIGERIA_SUPER_CUP_FINALS as finals,
  NIGERIA_SUPER_CUP_PATCHES as patches,
  NIGERIA_SUPER_CUP_PROFILE as profile,
  NIGERIA_SUPER_CUP_EXPECTED_COUNTS as counts,
  NIGERIA_SUPER_CUP_EXPECTED_SCORES as scores
} from '../src/scripts/data/competition-results/club/domestic/nigeria-super-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (year: number) => patches.find((row) => row.year === year)!;
const years = (clubName: string, placement: string) =>
  patches
    .filter((row) =>
      row.standings.some(
        (standing) => standing.clubName === clubName && standing.placement === placement
      )
    )
    .map((row) => row.year);

test('只建11个明确实赛届次，争议及未核年份不产生任何计分或展示名次', () => {
  const included = [1984, 1999, 2000, 2001, 2002, 2003, 2006, 2009, 2015, 2016, 2018];
  assert.deepEqual(
    finals.map((row) => row.year),
    included
  );
  assert.deepEqual(
    patches.map((row) => row.year),
    included
  );
  assert.equal(new Set(patches.map((row) => row.name)).size, 11);
  for (const year of [2004, 2005, 2007, 2008, 2010, 2011, 2012, 2013, 2014, 2017, 2019, 2026])
    assert.equal(edition(year), undefined);
  assert.deepEqual(
    [
      profile.targetType,
      profile.scopeType,
      profile.category,
      profile.level,
      profile.format,
      profile.lifecycleStatus,
      profile.dataComplete
    ],
    ['CLUB', 'COUNTRY', '国内', '三级', '杯赛', 'CURRENT', false]
  );
  assert.match(profile.dataRemark, /2004.*不建荣誉届次/);
  assert.match(profile.dataRemark, /2010.*待核/);
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'nigeria-super-cup').length, 1);
});

test('三家既有实体逐年核对，布里奇历史名称连续，流浪者不提前补2004冠军', () => {
  assert.deepEqual(years('布里奇', 'CHAMPION'), [2000, 2002]);
  assert.deepEqual(years('布里奇', 'RUNNER_UP'), []);
  assert.deepEqual(years('安耶巴国际', 'CHAMPION'), [2001, 2003]);
  assert.deepEqual(years('安耶巴国际', 'RUNNER_UP'), [2002, 2009, 2015]);
  assert.deepEqual(years('埃努古流浪者', 'CHAMPION'), []);
  assert.deepEqual(years('埃努古流浪者', 'RUNNER_UP'), [1984, 2016, 2018]);
  assert.match(edition(2000).standings[0].remark!, /Julius Berger.*同一实体/);
  assert.equal(edition(2002).standings.length, 2);
  assert.ok(
    !patches.flatMap((row) => row.standings).some((row) => row.clubName === 'Julius Berger')
  );
});

test('保留所属届次而非实际比赛年，点球比分不反转冠军或增加届次', () => {
  for (const [year, date] of [
    [2000, '2001-02-18'],
    [2002, '2003-01-12'],
    [2003, '2004-01-10'],
    [2015, '2016-02-17'],
    [2016, '2017-01-11']
  ] as const) {
    assert.equal(finals.find((row) => row.year === year)!.playedAt, date);
    assert.equal(edition(year).season, String(year));
    assert.match(edition(year).remark!, /保留所属届次/);
  }
  assert.equal(finals.find((row) => row.year === 1999)!.playedAt, null);
  assert.equal(finals.find((row) => row.year === 2018)!.playedAt, null);
  assert.equal(finals.find((row) => row.year === 2003)!.score, '0-0，点球5-3');
  assert.equal(finals.find((row) => row.year === 2016)!.score, '0-0，点球5-4');
  assert.ok(
    patches.every(
      (row) =>
        row.standingMode === 'FINAL_ONLY' &&
        row.quantity === 2 &&
        row.includeInStats &&
        row.championShare === null &&
        row.championGroupKey === null
    )
  );
});

test('只关联10条4冠6亚共3.5分，12个库外名次只保留来源且不推定第三', () => {
  const rows = patches.flatMap((row) => row.standings);
  assert.equal(rows.length, 10);
  assert.equal(new Set(rows.map((row) => row.clubName)).size, 3);
  assert.equal(finals.length * 2 - rows.length, 12);
  assert.deepEqual(
    ['CHAMPION', 'RUNNER_UP'].map((p) => rows.filter((row) => row.placement === p).length),
    [4, 6]
  );
  for (const club of Object.keys(counts)) {
    const actual = ['CHAMPION', 'RUNNER_UP'].map(
      (p) => rows.filter((row) => row.clubName === club && row.placement === p).length
    );
    assert.deepEqual(actual, counts[club]);
    assert.equal(actual[0] * 0.5 + actual[1] * 0.25, scores[club]);
  }
  assert.equal(
    Object.values(scores).reduce((a, b) => a + b, 0),
    3.5
  );
  assert.equal(edition(1999).standings.length, 0);
  assert.equal(edition(2006).standings.length, 0);
  assert.match(edition(1999).remark!, /库外已核名次留空/);
  assert.ok(
    rows.every(
      (row) => ['CHAMPION', 'RUNNER_UP'].includes(row.placement) && row.standingOrder === 0
    )
  );
});
