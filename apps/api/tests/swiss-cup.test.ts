import assert from 'node:assert/strict';
import test from 'node:test';
import {
  SWISS_CUP_CLUBS as clubs,
  SWISS_CUP_PATCHES as editions,
  SWISS_CUP_EXPECTED_COUNTS as counts,
  SWISS_CUP_FINALS_URL
} from '../src/scripts/data/competition-results/club/domestic/swiss-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (season: string) => editions.find((row) => row.name === season)!;
const seasons = (clubName: string, placement: string) =>
  editions
    .filter((row) =>
      row.standings.some(
        (standing) => standing.clubName === clubName && standing.placement === placement
      )
    )
    .map((row) => row.name);

test('正式瑞士杯连续101届，Anglo Cup与Och Cup及未完赛季不混入', () => {
  assert.deepEqual(
    editions.map((row) => row.name),
    Array.from({ length: 101 }, (_, i) => {
      const year = 1925 + i;
      return `${year}-${String((year + 1) % 100).padStart(2, '0')}`;
    })
  );
  for (const season of [
    '1909-10',
    '1910-11',
    '1911-12',
    '1912-13',
    '1920-21',
    '1921-22',
    '1924-25',
    '2026-27'
  ]) {
    assert.equal(edition(season), undefined);
  }
  for (const row of editions) {
    assert.equal(row.year, Number(row.name!.slice(0, 4)) + 1);
    assert.equal(row.season, row.name);
    assert.equal(row.standingMode, 'FINAL_ONLY');
    assert.equal(row.quantity, null);
    assert.equal(row.championShare, null);
    assert.equal(row.championGroupKey, null);
    assert.equal(row.externalUrl, SWISS_CUP_FINALS_URL);
    assert.ok(row.host);
    assert.ok(
      row.standings.every((standing) => ['CHAMPION', 'RUNNER_UP'].includes(standing.placement))
    );
    assert.equal(
      new Set(row.standings.map((standing) => standing.placement)).size,
      row.standings.length
    );
  }
});

test('18家现有获荣誉球队98冠89亚，与官方决赛累计数逐队对应', () => {
  const expected = {
    伯尔尼年轻人: [8, 8],
    卢塞恩: [3, 4],
    塞尔维特: [8, 12],
    巴塞尔: [14, 10],
    洛桑体育: [9, 8],
    纳沙泰尔萨马克斯: [0, 5],
    草蜢: [19, 13],
    锡永: [13, 1],
    阿劳: [1, 2],
    苏黎世: [10, 1],
    圣加仑: [2, 5],
    卢加诺: [4, 7],
    拉夏德芳: [6, 1],
    温特图尔: [0, 2],
    比尔: [0, 2],
    贝林佐纳: [0, 3],
    布吕尔: [0, 0],
    格伦兴: [1, 3],
    基亚索: [0, 0],
    图恩: [0, 2]
  };
  const rows = editions.flatMap((row) => row.standings);
  assert.equal(rows.length, 187);
  assert.equal(new Set(rows.map((row) => row.clubName)).size, 18);
  assert.deepEqual(
    ['CHAMPION', 'RUNNER_UP'].map((p) => rows.filter((row) => row.placement === p).length),
    [98, 89]
  );
  assert.deepEqual(counts, expected);
  assert.deepEqual(
    Object.fromEntries(
      clubs.map((club) => [
        club.name,
        ['CHAMPION', 'RUNNER_UP'].map((p) => seasons(club.name, p).length)
      ])
    ),
    expected
  );
  assert.equal(98 * 1.5 + 89 * 0.75, 213.75);
  assert.equal(clubs.find((club) => club.name === '锡永')?.uid, '1852');
});

test('1947-48两次重赛只授一次冠军，1966-67判罚赛归巴塞尔', () => {
  assert.deepEqual(
    edition('1947-48').standings.map((row) => row.clubName),
    ['拉夏德芳', '格伦兴']
  );
  assert.match(edition('1947-48').remark!, /2-2 2-2 4-0/);
  assert.match(edition('1947-48').remark!, /两次重赛/);
  assert.equal(editions.filter((row) => row.name === '1947-48').length, 1);
  assert.deepEqual(
    edition('1966-67').standings.map((row) => row.clubName),
    ['巴塞尔', '洛桑体育']
  );
  assert.match(edition('1966-67').remark!, /第42分钟.*3-0/);
  assert.match(edition('1966-67').remark!, /判/);
});

test('锡永前13次决赛全胜且2016-17为唯一亚军，不计入联赛荣誉', () => {
  assert.deepEqual(seasons('锡永', 'CHAMPION'), [
    '1964-65',
    '1973-74',
    '1979-80',
    '1981-82',
    '1985-86',
    '1990-91',
    '1994-95',
    '1995-96',
    '1996-97',
    '2005-06',
    '2008-09',
    '2010-11',
    '2014-15'
  ]);
  assert.deepEqual(seasons('锡永', 'RUNNER_UP'), ['2016-17']);
  assert.deepEqual(seasons('伯尔尼年轻人', 'CHAMPION'), [
    '1929-30',
    '1944-45',
    '1952-53',
    '1957-58',
    '1976-77',
    '1986-87',
    '2019-20',
    '2022-23'
  ]);
  assert.equal(edition('1996-97').standings[0].clubName, '锡永');
  assert.match(edition('1996-97').remark!, /5-4/);
});

test('15条库外名次原样可追溯，同城与合并前实体不误关联', () => {
  assert.equal(202 - editions.flatMap((row) => row.standings).length, 15);
  assert.deepEqual(
    edition('1928-29').standings.map((row) => row.clubName),
    ['伯尔尼年轻人']
  );
  assert.match(edition('1928-29').remark!, /Urania Genève Sport/);
  assert.deepEqual(
    edition('1935-36').standings.map((row) => row.clubName),
    ['塞尔维特']
  );
  assert.match(edition('1935-36').remark!, /FC Young Fellows/);
  assert.deepEqual(
    edition('2003-04').standings.map((row) => row.clubName),
    ['草蜢']
  );
  assert.match(edition('2003-04').remark!, /FC Wil/);
  assert.deepEqual(
    edition('1949-50').standings.map((row) => row.clubName),
    ['洛桑体育']
  );
  assert.match(edition('1949-50').remark!, /FC Cantonal Neuchâtel/);
  assert.equal(edition('2024-25').standings[1].clubName, '比尔');
  assert.deepEqual(
    edition('2025-26').standings.map((row) => row.clubName),
    ['圣加仑']
  );
  assert.match(edition('2025-26').remark!, /FC Stade Lausanne-Ouchy/);
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'swiss-cup').length, 1);
});
