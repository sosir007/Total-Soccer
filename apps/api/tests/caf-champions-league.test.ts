import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CAF_CHAMPIONS_LEAGUE_CLUBS as clubs,
  CAF_CHAMPIONS_LEAGUE_FINALS as finals,
  CAF_CHAMPIONS_LEAGUE_PATCHES as editions,
  CAF_CHAMPIONS_LEAGUE_EXPECTED_COUNTS as counts,
  CAF_CHAMPIONS_LEAGUE_EXPECTED_SCORES as scores
} from '../src/scripts/data/competition-results/club/confederation/caf-champions-league.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

test('首届及改制前后共62届，2018与2018-19分开，未赛届次不预录', () => {
  assert.equal(editions.length, 62);
  assert.equal(new Set(editions.map((e) => e.name)).size, 62);
  assert.deepEqual(
    editions.map((e) => e.year),
    Array.from({ length: 62 }, (_, i) => 1965 + i)
  );
  assert.equal(editions[0].name, '1964-65');
  assert.deepEqual(
    editions.slice(-9).map((e) => e.name),
    ['2018', '2018-19', '2019-20', '2020-21', '2021-22', '2022-23', '2023-24', '2024-25', '2025-26']
  );
  assert.equal(COMPETITION_SEEDS.filter((s) => s.key === 'caf-champions-league').length, 1);
  assert.ok(editions.every((e) => e.externalUrl?.startsWith('https://en.wikipedia.org/wiki/')));
});

test('旧队名归属正确，处罚授冠不重复或转移荣誉', () => {
  const row = (season: string) => editions.find((e) => e.name === season)!;
  assert.deepEqual(
    row('1967').standings.map((s) => s.clubName),
    ['马赞姆贝', '阿散蒂科托科']
  );
  assert.match(row('1967').standings[0].remark!, /TP Englebert/);
  assert.equal(row('1968').standings[0].clubName, '马赞姆贝');
  assert.equal(row('1969').standings[1].placement, 'RUNNER_UP');
  assert.equal(row('1969').standings[1].clubName, '马赞姆贝');
  assert.equal(row('1981').standings[0].clubName, '卡比利亚');
  assert.match(row('1981').standings[0].remark!, /JE Tizi Ouzou/);
  assert.equal(row('1988').standings[0].clubName, '塞蒂夫');
  assert.deepEqual(
    row('2018-19').standings.map((s) => [s.placement, s.clubName]),
    [
      ['CHAMPION', '突尼斯希望'],
      ['RUNNER_UP', '卡萨布兰卡维达德']
    ]
  );
  assert.match(row('2018-19').remark!, /最终裁定/);
});

test('关联31家库内队，19个库外名次保留，不误合并同名队', () => {
  const records = editions.flatMap((e) => e.standings);
  assert.equal(clubs.length, 31);
  assert.deepEqual(
    [...new Set(records.map((s) => s.clubName))].sort(),
    clubs.map((c) => c.name).sort()
  );
  assert.equal(
    editions.reduce((sum, e) => sum + 2 - e.standings.length, 0),
    19
  );
  for (const season of ['1964-65']) {
    const row = editions.find((e) => e.name === season)!;
    assert.equal(row.standings.length, 0);
    assert.match(row.remark!, /库外名次留空/);
  }
  assert.match(editions.find((e) => e.name === '1987')!.remark!, /Al-Hilal/);
  assert.ok(!records.some((s) => s.clubName === '阿尔希拉'));
  assert.deepEqual(finals.at(-1)?.slice(0, 4), ['2025-26', 2026, 'Mamelodi Sundowns', 'FAR Rabat']);
});

test('57冠48亚105条计777.6分，无冠军分摊及推定季殿军', () => {
  const records = editions.flatMap((e) => e.standings);
  assert.deepEqual(
    ['CHAMPION', 'RUNNER_UP'].map((p) => records.filter((s) => s.placement === p).length),
    [57, 48]
  );
  assert.equal(records.length, 105);
  assert.ok(
    editions.every(
      (e) =>
        e.standingMode === 'FINAL_ONLY' &&
        e.championShare === null &&
        e.championGroupKey === null &&
        e.includeInStats === true &&
        e.quantity === null
    )
  );
  for (const club of clubs) {
    const actual = ['CHAMPION', 'RUNNER_UP'].map(
      (p) => records.filter((s) => s.clubName === club.name && s.placement === p).length
    );
    assert.deepEqual(actual, counts[club.name]);
    assert.equal(Math.round((actual[0] * 9.6 + actual[1] * 4.8) * 100) / 100, scores[club.name]);
  }
  assert.equal(Math.round(Object.values(scores).reduce((sum, n) => sum + n, 0) * 100) / 100, 777.6);
  assert.deepEqual(
    editions
      .filter((e) =>
        e.standings.some((s) => s.clubName === '开罗国民' && s.placement === 'CHAMPION')
      )
      .map((e) => e.name),
    [
      '1982',
      '1987',
      '2001',
      '2005',
      '2006',
      '2008',
      '2012',
      '2013',
      '2019-20',
      '2020-21',
      '2022-23',
      '2023-24'
    ]
  );
});
