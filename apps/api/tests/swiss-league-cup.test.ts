import assert from 'node:assert/strict';
import test from 'node:test';
import {
  SWISS_LEAGUE_CUP_CLUBS as clubs,
  SWISS_LEAGUE_CUP_EXPECTED_COUNTS as counts,
  SWISS_LEAGUE_CUP_PATCHES as editions,
  SWISS_LEAGUE_CUP_FINALS_URL
} from '../src/scripts/data/competition-results/club/domestic/swiss-league-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (season: string) => editions.find((row) => row.name === season)!;
const seasons = (club: string, placement: string) =>
  editions
    .filter((row) =>
      row.standings.some(
        (standing) => standing.clubName === club && standing.placement === placement
      )
    )
    .map((row) => row.name);

test('瑞士联赛杯只有10届，1972、1973自然年与之后跨年赛季均保留', () => {
  assert.deepEqual(
    editions.map((row) => row.name),
    [
      '1972',
      '1973',
      '1974-75',
      '1975-76',
      '1976-77',
      '1977-78',
      '1978-79',
      '1979-80',
      '1980-81',
      '1981-82'
    ]
  );
  assert.equal(editions.length, 10);
  assert.equal(editions.flatMap((row) => row.standings).length, 20);
  assert.equal(edition('1972').year, 1972);
  assert.equal(edition('1974-75').year, 1975);
  assert.equal(edition('1981-82').year, 1982);
  for (const row of editions) {
    assert.equal(row.standingMode, 'FINAL_ONLY');
    assert.equal(row.quantity, null);
    assert.equal(row.championShare, null);
    assert.equal(
      row.externalUrl,
      `${SWISS_LEAGUE_CUP_FINALS_URL}#${row.name === '1974-75' ? '75' : row.name.slice(-2)}`
    );
    assert.deepEqual(
      row.standings.map((standing) => standing.placement),
      ['CHAMPION', 'RUNNER_UP']
    );
  }
});

test('10家球队10冠10亚，冠军和亚军逐队对应', () => {
  const rows = editions.flatMap((row) => row.standings);
  assert.deepEqual(
    ['CHAMPION', 'RUNNER_UP'].map((p) => rows.filter((row) => row.placement === p).length),
    [10, 10]
  );
  assert.deepEqual(counts, {
    巴塞尔: [1, 1],
    温特图尔: [0, 2],
    草蜢: [2, 2],
    苏黎世: [1, 2],
    伯尔尼年轻人: [1, 0],
    塞尔维特: [3, 0],
    纳沙泰尔萨马克斯: [0, 1],
    圣加仑: [1, 1],
    洛桑体育: [0, 1],
    阿劳: [1, 0]
  });
  assert.deepEqual(seasons('塞尔维特', 'CHAMPION'), ['1976-77', '1978-79', '1979-80']);
  assert.deepEqual(seasons('温特图尔', 'RUNNER_UP'), ['1972', '1973']);
  assert.deepEqual(seasons('圣加仑', 'CHAMPION'), ['1977-78']);
  assert.equal(clubs.length, 10);
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'swiss-league-cup').length, 1);
});

test('延期、点球和两回合备注保留，实际比赛日期不改变届次', () => {
  assert.equal(edition('1973-74'), undefined);
  assert.equal(edition('1974'), undefined);
  assert.equal(edition('1982-83'), undefined);
  assert.match(edition('1973').remark!, /点球5-4/);
  assert.match(edition('1974-75').remark!, /延期至1975-03-26/);
  assert.match(edition('1978-79').remark!, /点球4-3/);
  assert.match(edition('1980-81').remark!, /两回合/);
  assert.match(edition('1980-81').remark!, /1981-09-08/);
  assert.equal(edition('1980-81').year, 1981);
  assert.match(edition('1981-82').remark!, /总比分1-0/);
  assert.equal(edition('1980-81').standings[0].clubName, '苏黎世');
  assert.equal(edition('1981-82').standings[0].clubName, '阿劳');
});
