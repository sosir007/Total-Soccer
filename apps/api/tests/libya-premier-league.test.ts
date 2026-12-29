import assert from 'node:assert/strict';
import test from 'node:test';
import {
  LIBYA_PREMIER_LEAGUE_PATCHES as editions,
  LIBYA_PREMIER_LEAGUE_PODIUMS as podiums,
  LIBYA_PREMIER_LEAGUE_EXPECTED_COUNTS as counts,
  LIBYA_PREMIER_LEAGUE_EXPECTED_SCORES as scores
} from '../src/scripts/data/competition-results/club/domestic/libya-premier-league.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (name: string) => editions.find((row) => row.name === name)!;
const seasons = (placement: string) =>
  editions
    .filter((row) =>
      row.standings.some((r) => r.placement === placement && r.clubName === '的黎波里联合')
    )
    .map((row) => row.name);

test('51届明确全国冠军，跨年跨度及自然年保留，争议/中断/停办季不混入', () => {
  assert.equal(editions.length, 51);
  assert.equal(new Set(editions.map((row) => row.name)).size, 51);
  assert.equal(editions[0].name, '1963-64');
  assert.equal(editions.at(-1)?.name, '2025-26');
  for (const season of [
    '1962-63',
    '1966-67',
    '1967-68',
    '1978-79',
    '1979-80',
    '2010-11',
    '2014-15',
    '2016-17',
    '2018-19',
    '2019-20',
    '2026-27'
  ])
    assert.equal(edition(season), undefined);
  for (const [name, year] of [
    ['1966-68', 1968],
    ['1987', 1987],
    ['2000', 2000],
    ['2015-16', 2016],
    ['2020-21', 2021]
  ] as const)
    assert.equal(edition(name).year, year);
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'libya-premier-league').length, 1);
});

test('18个冠军年份和六个已核亚军逐条准确，附加赛及地区名次不倒置', () => {
  assert.deepEqual(seasons('CHAMPION'), [
    '1964-65',
    '1965-66',
    '1968-69',
    '1985-86',
    '1987-88',
    '1988-89',
    '1989-90',
    '1990-91',
    '2001-02',
    '2002-03',
    '2004-05',
    '2005-06',
    '2006-07',
    '2007-08',
    '2008-09',
    '2009-10',
    '2020-21',
    '2021-22'
  ]);
  assert.deepEqual(seasons('RUNNER_UP'), [
    '1966-68',
    '1976-77',
    '1992-93',
    '1993-94',
    '2003-04',
    '2013-14'
  ]);
  assert.deepEqual(seasons('THIRD_PLACE'), ['1972-73', '1974-75', '1987']);
  assert.equal(
    edition('1966-68').standings.find((r) => r.clubName === '的黎波里联合')?.placement,
    'RUNNER_UP'
  );
  assert.match(edition('1966-68').remark!, /Al-Tahaddi 2-0 Al-Ittihad/);
  assert.ok(!edition('2000').standings.some((r) => r.clubName === '的黎波里联合'));
  assert.match(edition('2000').remark!, /仅为第一阶段榜首/);
  assert.ok(!edition('2017-18').standings.some((r) => r.clubName === '的黎波里联合'));
  assert.match(edition('2017-18').remark!, /Al-Ittihad最终第四/);
});

test('缺失及冲突名次不推定，2025-26未进行季军赛不授并列第三', () => {
  for (const row of editions) {
    assert.equal(row.quantity, null);
    assert.equal(row.championShare, null);
    assert.equal(row.championGroupKey, null);
    assert.equal(row.includeInStats, true);
    assert.equal(new Set(row.standings.map((r) => r.placement)).size, row.standings.length);
  }
  assert.equal(
    edition('1997-98').standings.find((r) => r.placement === 'CHAMPION')?.clubName,
    '的黎波里马哈拉'
  );
  assert.match(edition('1997-98').remark!, /存在明显冲突/);
  assert.equal(podiums.find(([season]) => season === '1997-98')?.[1], 'Al-Mahalla');
  assert.equal(edition('2025-26').standingMode, 'FINAL_ONLY');
  assert.match(edition('2025-26').remark!, /季军赛未进行/);
  assert.match(edition('2021-22').remark!, /附加赛Al-Ittihad 2-1/);
  assert.equal(edition('2020-21').standingMode, 'FINAL_ONLY');
});

test('扩展117条，联合原18冠6亚3季84.6分保留，同名球队不混淆', () => {
  assert.equal(editions.flatMap((row) => row.standings).length, 117);
  const rows = editions
    .flatMap((row) => row.standings)
    .filter((r) => r.clubName === '的黎波里联合');
  const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];
  assert.equal(rows.length, 27);
  assert.deepEqual([...new Set(rows.map((row) => row.clubName))], ['的黎波里联合']);
  const actual = placements.map((p) => rows.filter((r) => r.placement === p).length);
  assert.deepEqual(actual, counts.的黎波里联合);
  assert.equal(
    Number(actual.reduce((sum, n, i) => sum + n * [4, 1.6, 1][i], 0).toFixed(2)),
    scores.的黎波里联合
  );
  assert.equal(new Set(podiums.map((row) => row[1])).size, 11);
  assert.equal(podiums.filter((row) => row[1] === 'Al-Ahli Tripoli').length, 14);
  assert.equal(podiums.filter((row) => row[1] === 'Al-Ittihad Tripoli').length, 18);
});
