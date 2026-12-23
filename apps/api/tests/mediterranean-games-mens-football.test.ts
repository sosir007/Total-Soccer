import assert from 'node:assert/strict';
import test from 'node:test';
import {
  MEDITERRANEAN_GAMES_MENS_FOOTBALL_CODE as code,
  MEDITERRANEAN_GAMES_MENS_FOOTBALL_METADATA as metadata,
  MEDITERRANEAN_GAMES_MENS_FOOTBALL_COUNTRIES as countries,
  MEDITERRANEAN_GAMES_MENS_FOOTBALL_EXPECTED_COUNTS as counts,
  MEDITERRANEAN_GAMES_MENS_FOOTBALL_RESULTS as results,
  buildMediterraneanGamesMensFootballStandings as buildStandings
} from '../src/scripts/data/competition-results/national-team/global/mediterranean-games-mens-football.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (year: number) => results.find((row) => row.year === year)!;
const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE', 'FOURTH_PLACE'];

test('仅包含运动会男足20届，不混入地中海杯、女子赛事或未来届次', () => {
  assert.equal(code, 'MEDITERRANEAN_GAMES_MENS_FOOTBALL');
  assert.equal(metadata.scope, 'custom');
  assert.deepEqual(
    results.map((row) => row.year),
    [
      1951, 1955, 1959, 1963, 1967, 1971, 1975, 1979, 1983, 1987, 1991, 1993, 1997, 2001, 2005,
      2009, 2013, 2018, 2022, 2026
    ]
  );
  for (const row of results) {
    assert.equal(row.name, String(row.year));
    assert.equal(row.season, String(row.year));
    assert.match(row.externalUrl!, /rsssf\.org\/tablesm\/medgames/);
  }
  assert.match(metadata.notes!.join(' '), /与1949、1950-53、1953-57.*独立/);
  assert.match(metadata.notes!.join(' '), /includeInStats=false/);
  assert.match(metadata.notes!.join(' '), /level=null/);
  assert.match(metadata.notes!.join(' '), /UEFA、CAF、AFC/);
});

test('1967意大利法国共同冠军，无亚军，使用独立名次顺序及共享标识', () => {
  const shared = edition(1967);
  assert.equal(shared.championGroupKey, 'MEDITERRANEAN_GAMES_MENS_FOOTBALL_1967');
  assert.equal(shared.championShare, 2);
  const rows = buildStandings(shared);
  assert.deepEqual(
    rows
      .filter((row) => row.placement === 'CHAMPION')
      .map((row) => [row.countryName, row.standingOrder]),
    [
      ['意大利', 1],
      ['法国', 2]
    ]
  );
  assert.equal(rows.filter((row) => row.placement === 'RUNNER_UP').length, 0);
  assert.equal(rows.find((row) => row.placement === 'THIRD_PLACE')!.countryName, '西班牙');
  assert.equal(rows.find((row) => row.placement === 'FOURTH_PLACE')!.countryName, '土耳其');
  assert.match(shared.remark!, /加时0-0.*掷硬币.*撤销决定.*共同冠军/);
  assert.ok(
    results
      .filter((row) => row.year !== 1967)
      .every((row) => row.championShare === null && row.championGroupKey === null)
  );
});

test('1951及1959三队循环赛不虚构殿军，1955循环赛按最终前四', () => {
  for (const year of [1951, 1959]) {
    assert.equal(edition(year).quantity, 3);
    assert.equal(edition(year).mode, 'LEAGUE_TOP_THREE');
    assert.deepEqual(
      buildStandings(edition(year)).map((row) => row.placement),
      placements.slice(0, 3)
    );
  }
  assert.equal(edition(1955).quantity, 4);
  assert.deepEqual(
    buildStandings(edition(1955)).map((row) => row.countryName),
    ['埃及', '西班牙', '法国', '叙利亚']
  );
  assert.match(edition(1955).remark!, /循环.*无实际决赛或季军赛/);
});

test('保留实际参赛数、混合代表队性质及2026完赛结果', () => {
  assert.equal(edition(1971).quantity, 8);
  assert.match(edition(1971).remark!, /摩洛哥实际参赛后被取消资格/);
  assert.equal(edition(1991).quantity, 11);
  assert.equal(edition(1997).quantity, 13);
  assert.equal(edition(2009).quantity, 11);
  assert.match(edition(1987).remark!, /法国为业余队、土耳其为国奥队/);
  assert.match(edition(1993).remark!, /法国明确为U21/);
  assert.match(edition(1997).remark!, /意大利U23.*土耳其U23/);
  assert.match(edition(2026).remark!, /U21赛事.*意大利实际派U18/);
  assert.deepEqual(
    buildStandings(edition(2026)).map((row) => row.countryName),
    ['阿尔及利亚', '突尼斯', '摩洛哥', '意大利']
  );
  for (const row of results.flatMap(buildStandings))
    assert.match(row.remark!, /仅展示.*不自动关联球员/);
});

test('13国逐名次年份与总表奖牌数一致，保留历史南斯拉夫原始归属', () => {
  const expected: Record<string, number[][]> = {
    意大利: [[1959, 1963, 1967, 1997], [2001, 2009, 2018, 2022], [], [1993, 2026]],
    西班牙: [[2005, 2009, 2018], [1955], [1963, 1967], [1997]],
    法国: [
      [1967, 2022],
      [1975, 1979, 1987],
      [1955, 1993, 2001],
      [1983, 2009]
    ],
    阿尔及利亚: [[1975, 2026], [1993], [1979], []],
    摩洛哥: [[1983, 2013], [], [1991, 2018, 2022, 2026], [1963, 1975, 2005]],
    希腊: [[1951, 1991], [], [1997], [1979, 1987, 2018]],
    南斯拉夫: [[1971, 1979], [], [], [1991]],
    土耳其: [[1993], [1959, 1963, 1983, 1991, 1997, 2005, 2013], [1971, 1987], [1967, 2001, 2022]],
    突尼斯: [[2001], [1971, 2026], [1975, 2013], []],
    埃及: [[1955], [1951], [1983], [1971]],
    叙利亚: [[1987], [], [1951], [1955]],
    利比亚: [[], [], [2005, 2009], [2013]],
    黎巴嫩: [[], [], [1959], []]
  };
  assert.equal(countries.length, 13);
  assert.equal(new Set(countries.map((row) => row.uid)).size, 13);
  assert.equal(countries.find((row) => row.name === '南斯拉夫')!.uid, '586');
  assert.deepEqual(new Set(countries.map((row) => row.name)), new Set(Object.keys(expected)));
  const rows = results.flatMap((result) =>
    buildStandings(result).map((row) => ({ ...row, year: result.year }))
  );
  assert.equal(rows.length, 78);
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [21, 19, 20, 18]
  );
  for (const country of countries) {
    const years = placements.map((placement) =>
      rows
        .filter((row) => row.countryName === country.name && row.placement === placement)
        .map((row) => row.year)
    );
    assert.deepEqual(years, expected[country.name], country.name);
    assert.deepEqual(
      years.map((list) => list.length),
      counts[country.name],
      country.name
    );
  }
});

test('仅注册一个独立的地中海运动会男足种子', () => {
  const entries = COMPETITION_SEEDS.filter(
    (row) => row.key === 'mediterranean-games-mens-football'
  );
  assert.equal(entries.length, 1);
  assert.equal(entries[0].target, 'national-team');
  assert.equal(entries[0].scope, 'custom');
  assert.deepEqual(entries[0].dataFiles, [
    'src/scripts/data/competition-results/national-team/global/mediterranean-games-mens-football.ts'
  ]);
});
