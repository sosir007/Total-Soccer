import assert from 'node:assert/strict';
import test from 'node:test';
import { NETHERLANDS_FOOTBALL_CHAMPIONSHIP_PATCHES as historical } from '../src/scripts/data/competition-results/club/domestic/netherlands-football-championship.js';
import { NETHERLANDS_EREDIVISIE_PATCHES as eredivisie } from '../src/scripts/data/competition-results/club/domestic/netherlands-eredivisie.js';
import { NETHERLANDS_EERSTE_DIVISIE_PATCHES as eerste } from '../src/scripts/data/competition-results/club/domestic/netherlands-eerste-divisie.js';

test('乌德勒支仅承继确认的三条前身荣誉，1954亚军归历史全国锦标赛', () => {
  const rows = [...historical, ...eredivisie, ...eerste].flatMap((edition) =>
    edition.standings
      .filter((row) => row.clubName === '乌德勒支' && edition.year! < 1970)
      .map((row) => [edition.competitionCode, edition.season, row.placement])
  );
  assert.deepEqual(rows, [
    ['NETHERLANDS_FOOTBALL_CHAMPIONSHIP', '1953-54', 'RUNNER_UP'],
    ['NETHERLANDS_EREDIVISIE', '1957-58', 'CHAMPION'],
    ['NETHERLANDS_EERSTE_DIVISIE', '1964-65', 'RUNNER_UP']
  ]);
  assert.ok(eredivisie.every((row) => row.year! >= 1957));
  assert.equal(
    eredivisie
      .find((row) => row.season === '1980-81')!
      .standings.find((row) => row.placement === 'THIRD_PLACE')?.clubName,
    '乌德勒支'
  );
});

test('原有名次保留，三项赛事的录入数量与执行入口一致', () => {
  assert.deepEqual(
    historical
      .find((row) => row.season === '1953-54')!
      .standings.map((row) => [row.placement, row.clubName]),
    [
      ['RUNNER_UP', '乌德勒支'],
      ['THIRD_PLACE', '埃因霍温']
    ]
  );
  assert.deepEqual(
    eredivisie
      .find((row) => row.season === '1957-58')!
      .standings.map((row) => [row.placement, row.clubName]),
    [
      ['CHAMPION', '乌德勒支'],
      ['THIRD_PLACE', '阿贾克斯']
    ]
  );
  assert.deepEqual(
    [historical, eredivisie, eerste].map((rows) => [
      rows.length,
      rows.reduce((total, row) => total + row.standings.length, 0)
    ]),
    [
      [29, 43],
      [68, 183],
      [14, 15]
    ]
  );
});
