import assert from 'node:assert/strict';
import test from 'node:test';
import {
  MOROCCO_THRONE_CUP_PATCHES as editions,
  MOROCCO_THRONE_CUP_EXPECTED_COUNTS as counts,
  MOROCCO_THRONE_CUP_EXPECTED_SCORES as scores
} from '../src/scripts/data/competition-results/club/domestic/morocco-throne-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (season: string) => editions.find((row) => row.season === season)!;
const winners = (club: string) =>
  editions
    .filter((row) =>
      row.standings.some(
        (standing) => standing.clubName === club && standing.placement === 'CHAMPION'
      )
    )
    .map((row) => row.season);

test('独立后68个赛季唯一连续，67届决出冠亚军；殖民时期不混入', () => {
  assert.equal(editions.length, 68);
  assert.equal(new Set(editions.map((row) => row.name)).size, 68);
  for (let i = 0; i < 68; i++) {
    const year = 1957 + i;
    assert.equal(editions[i].name, `${year - 1}-${String(year).slice(-2)}`);
    assert.equal(editions[i].year, year);
    assert.equal(editions[i].standingMode, 'FINAL_ONLY');
    assert.equal(editions[i].quantity, null);
    assert.equal(editions[i].championShare, null);
  }
  assert.equal(edition('1955-56'), undefined);
  assert.equal(edition('2024-25'), undefined);
  assert.equal(editions.filter((row) => row.includeInStats).length, 67);
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'morocco-throne-cup').length, 1);
});

test('1957平局按当届先入球规则；1971-72未赛不授予或计分', () => {
  assert.deepEqual(
    edition('1956-57').standings.map((row) => [row.clubName, row.placement]),
    [['卡萨布兰卡维达德', 'RUNNER_UP']]
  );
  assert.match(edition('1956-57').remark!, /先入球的MC Oujda获冠/);
  assert.equal(edition('1971-72').includeInStats, false);
  assert.equal(edition('1971-72').standings.length, 0);
  assert.match(edition('1971-72').remark!, /决赛.*未举行/);
});

test('延期决赛保留所属赛季，1999-00跨世纪及同日不同届次不合并', () => {
  assert.equal(edition('1999-00').year, 2000);
  assert.equal(edition('2000-01').year, 2001);
  assert.match(edition('2000-01').remark!, /2 Nov 2002/);
  assert.equal(edition('2001-02').year, 2002);
  assert.match(edition('2001-02').remark!, /11 Jan 2004/);
  assert.match(edition('2002-03').remark!, /11 Jan 2004/);
  assert.match(edition('2019-20').remark!, /14 May 2022/);
  assert.match(edition('2022-23').remark!, /1 Jul 2024/);
  assert.match(edition('2023-24').remark!, /29 Jun 2025/);
});

test('10队92条名次，维达德9冠7亚、拉贾9冠6亚，只有冠亚军', () => {
  const standings = editions.flatMap((row) => row.standings);
  assert.equal(standings.length, 92);
  assert.equal(67 * 2 - standings.length, 42);
  assert.deepEqual(winners('卡萨布兰卡维达德'), [
    '1969-70',
    '1977-78',
    '1978-79',
    '1980-81',
    '1988-89',
    '1993-94',
    '1996-97',
    '1997-98',
    '2000-01'
  ]);
  assert.deepEqual(winners('卡萨布兰卡拉贾'), [
    '1973-74',
    '1976-77',
    '1981-82',
    '1995-96',
    '2001-02',
    '2004-05',
    '2011-12',
    '2016-17',
    '2022-23'
  ]);
  for (const club of Object.keys(counts)) {
    const actual = ['CHAMPION', 'RUNNER_UP'].map(
      (placement) =>
        standings.filter((row) => row.placement === placement && row.clubName === club).length
    );
    assert.deepEqual(actual, counts[club]);
    assert.equal(actual[0] * 1.5 + actual[1] * 0.75, scores[club]);
  }
  assert.ok(
    standings.every((row) => row.placement === 'CHAMPION' || row.placement === 'RUNNER_UP')
  );
  assert.deepEqual(
    [...new Set(standings.map((row) => row.clubName))].sort(),
    [
      '卡萨布兰卡拉贾',
      '卡萨布兰卡维达德',
      '拉巴特皇家武装',
      '马格里布费斯',
      '盖尼特拉竞技',
      '马拉克奇',
      '阿加迪尔哈萨尼亚',
      '马格里布得土安',
      '拉巴特联盟',
      '贝尔卡内复兴'
    ].sort()
  );
});
