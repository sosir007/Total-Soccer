import assert from 'node:assert/strict';
import test from 'node:test';
import {
  AFRICAN_NATIONS_CHAMPIONSHIP_CODE as code,
  AFRICAN_NATIONS_CHAMPIONSHIP_METADATA as metadata,
  AFRICAN_NATIONS_CHAMPIONSHIP_COUNTRIES as countries,
  AFRICAN_NATIONS_CHAMPIONSHIP_EXPECTED_COUNTS as counts,
  AFRICAN_NATIONS_CHAMPIONSHIP_RESULTS as results,
  buildAfricanNationsChampionshipStandings as buildStandings
} from '../src/scripts/data/competition-results/national-team/confederation/african-nations-championship.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (year: number) => results.find((row) => row.year === year)!;
const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE', 'FOURTH_PLACE'];

test('CHAN单独保存官方8届，延期不重复创建实际举办年份', () => {
  assert.equal(code, 'AFRICAN_NATIONS_CHAMPIONSHIP');
  assert.equal(metadata.name, '非洲国家足球锦标赛');
  assert.deepEqual(
    results.map((row) => row.year),
    [2009, 2011, 2014, 2016, 2018, 2020, 2022, 2024]
  );
  for (const year of [2010, 2012, 2013, 2021, 2023, 2025, 2026])
    assert.equal(edition(year), undefined);
  for (const row of results) {
    assert.equal(row.name, String(row.year));
    assert.equal(row.season, String(row.year));
    assert.equal(row.mode, 'THIRD_PLACE_MATCH');
    assert.equal(row.championGroupKey, null);
    assert.equal(row.championShare, null);
    assert.equal(
      row.externalUrl,
      `https://en.wikipedia.org/wiki/${row.year}_African_Nations_Championship`
    );
    assert.deepEqual(
      buildStandings(row).map((standing) => standing.placement),
      placements
    );
  }
  assert.match(edition(2020).remark!, /2021-01-16至2021-02-07.*官方2020/);
  assert.match(edition(2022).remark!, /2023-01-13至2023-02-04.*官方2022/);
  assert.match(edition(2024).remark!, /2025-08-02至2025-08-30.*官方CHAN 2024/);
});

test('实际参赛数含2022摩洛哥未参赛的例外，末届19队', () => {
  assert.deepEqual(
    results.map((row) => row.quantity),
    [8, 16, 16, 16, 16, 16, 17, 19]
  );
  assert.match(edition(2022).remark!, /原定18队.*摩洛哥未实际参赛.*17个实际队/);
  assert.ok(buildStandings(edition(2022)).every((row) => row.countryName !== '摩洛哥'));
  assert.equal(edition(2024).host, '肯尼亚、坦桑尼亚、乌干达');
});

test('民主刚果两冠关联现有国家，所有名次注明成年本土代表队性质', () => {
  const congo = countries.find((country) => country.name === '民主刚果')!;
  assert.equal(congo.uid, '53');
  assert.equal(edition(2009).champion, '民主刚果');
  assert.equal(edition(2016).champion, '民主刚果');
  assert.ok(countries.every((country) => country.name !== '刚果' && country.name !== '刚果金沙萨'));
  assert.match(metadata.notes!.join(' '), /其代表国家的国内俱乐部/);
  assert.match(metadata.notes!.join(' '), /COUNTRY_OTHER_LEVEL_2_CUP/);
  for (const row of results.flatMap(buildStandings))
    assert.match(row.remark!, /本土球员.*不自动关联球员奖杯/);
});

test('季军来自实际季军赛，点球比赛不产生并列名次', () => {
  assert.deepEqual([edition(2014).champion, edition(2014).runnerUp], ['利比亚', '加纳']);
  assert.match(edition(2014).remark!, /点球4-3夺冠/);
  assert.deepEqual([edition(2018).thirdPlace, edition(2018).fourthPlace], ['苏丹', '利比亚']);
  assert.match(edition(2018).remark!, /点球4-2获第三/);
  assert.deepEqual([edition(2022).champion, edition(2022).runnerUp], ['塞内加尔', '阿尔及利亚']);
  assert.match(edition(2022).remark!, /点球5-4夺冠/);
  assert.deepEqual([edition(2024).thirdPlace, edition(2024).fourthPlace], ['塞内加尔', '苏丹']);
  assert.match(edition(2024).remark!, /点球4-2获第三/);
});

test('18国逐项年份和次数独立核对，32条荣誉按2/1/0.6合计28.8分', () => {
  const expected: Record<string, number[][]> = {
    摩洛哥: [[2018, 2020, 2024], [], [], []],
    民主刚果: [[2009, 2016], [], [], []],
    突尼斯: [[2011], [], [], []],
    利比亚: [[2014], [], [], [2018]],
    塞内加尔: [[2022], [], [2024], [2009]],
    加纳: [[], [2009, 2014], [], []],
    马里: [[], [2016, 2020], [], []],
    尼日利亚: [[], [2018], [2014], []],
    安哥拉: [[], [2011], [], []],
    阿尔及利亚: [[], [2022], [], [2011]],
    马达加斯加: [[], [2024], [2022], []],
    苏丹: [[], [], [2011, 2018], [2024]],
    赞比亚: [[], [], [2009], []],
    科特迪瓦: [[], [], [2016], []],
    几内亚: [[], [], [2020], [2016]],
    津巴布韦: [[], [], [], [2014]],
    喀麦隆: [[], [], [], [2020]],
    尼日尔: [[], [], [], [2022]]
  };
  assert.equal(countries.length, 18);
  assert.equal(new Set(countries.map((row) => row.uid)).size, 18);
  assert.ok(countries.every((row) => row.confederationCode === 'CAF'));
  assert.deepEqual(new Set(countries.map((row) => row.name)), new Set(Object.keys(expected)));
  const rows = results.flatMap((result) =>
    buildStandings(result).map((row) => ({ ...row, year: result.year }))
  );
  assert.equal(rows.length, 32);
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [8, 8, 8, 8]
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
  const scores: Record<string, number> = {
    CHAMPION: 2,
    RUNNER_UP: 1,
    THIRD_PLACE: 0.6,
    FOURTH_PLACE: 0
  };
  assert.equal(
    Math.round(rows.reduce((sum, row) => sum + scores[row.placement], 0) * 100) / 100,
    28.8
  );
});

test('仅注册一个CHAN赛事，独立于非洲杯和后续国家联赛', () => {
  const entries = COMPETITION_SEEDS.filter((row) => row.key === 'african-nations-championship');
  assert.equal(entries.length, 1);
  assert.equal(entries[0].target, 'national-team');
  assert.equal(entries[0].scope, 'confederation');
  assert.equal(entries[0].dataKind, 'competition-results');
  assert.deepEqual(entries[0].dataFiles, [
    'src/scripts/data/competition-results/national-team/confederation/african-nations-championship.ts'
  ]);
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'africa-cup').length, 1);
});
