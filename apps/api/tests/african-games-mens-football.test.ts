import assert from 'node:assert/strict';
import test from 'node:test';
import {
  AFRICAN_GAMES_MENS_FOOTBALL_CODE as code,
  AFRICAN_GAMES_MENS_FOOTBALL_METADATA as metadata,
  AFRICAN_GAMES_MENS_FOOTBALL_COUNTRIES as countries,
  AFRICAN_GAMES_MENS_FOOTBALL_EXPECTED_COUNTS as counts,
  AFRICAN_GAMES_MENS_FOOTBALL_RESULTS as results,
  buildAfricanGamesMensFootballStandings as buildStandings
} from '../src/scripts/data/competition-results/national-team/confederation/african-games-mens-football.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (year: number) => results.find((row) => row.year === year)!;
const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE', 'FOURTH_PLACE'];

test('13届男子赛事保留官方2023届次，不重复创建实际举办年2024', () => {
  assert.equal(code, 'AFRICAN_GAMES_MENS_FOOTBALL');
  assert.equal(metadata.name, '非洲运动会男子足球赛');
  assert.deepEqual(
    results.map((row) => row.year),
    [1965, 1973, 1978, 1987, 1991, 1995, 1999, 2003, 2007, 2011, 2015, 2019, 2023]
  );
  assert.equal(edition(2024), undefined);
  for (const row of results) {
    assert.equal(row.name, String(row.year));
    assert.equal(row.season, String(row.year));
    assert.equal(row.mode, 'THIRD_PLACE_MATCH');
    assert.equal(row.championGroupKey, null);
    assert.equal(row.championShare, null);
    assert.deepEqual(
      buildStandings(row).map((standing) => standing.placement),
      placements
    );
  }
  assert.equal(edition(2023).externalUrl, 'https://www.rsssf.org/tablesa/afrgames2024.html');
  assert.match(edition(2023).remark!, /2024-03-22决赛加纳1-0乌干达/);
});

test('仅展示赛事按成年或业余、U23、U20阶段说明，不自动增加球员荣誉', () => {
  assert.match(metadata.notes!.join(' '), /includeInStats=false/);
  assert.match(metadata.notes!.join(' '), /不计国家队冠军数、奖牌数及荣誉分/);
  for (const result of results) {
    const rows = buildStandings(result);
    const teamType =
      result.year! >= 2019
        ? /U20青年代表队/
        : result.year! >= 1991
          ? /U23国奥代表队/
          : /成年或业余代表队阶段/;
    for (const row of rows) {
      assert.match(row.remark!, teamType);
      assert.match(row.remark!, /仅展示.*不自动关联球员/);
    }
  }
});

test('退出队伍不计实际正赛数量，2011为6队、2015为7队', () => {
  assert.equal(edition(2011).quantity, 6);
  assert.match(edition(2011).remark!, /埃及及马达加斯加均赛前退出/);
  assert.equal(edition(2015).quantity, 7);
  assert.match(edition(2015).remark!, /埃及赛前退出/);
  assert.ok(
    results.filter((row) => ![2011, 2015].includes(row.year!)).every((row) => row.quantity === 8)
  );
});

test('1965冠军为布拉柴维尔刚果，角球决胜不误写为进球数', () => {
  assert.equal(countries.find((row) => row.name === '刚果')!.uid, '49');
  assert.ok(countries.every((row) => row.uid !== '53'));
  assert.equal(edition(1965).champion, '刚果');
  assert.equal(edition(1965).runnerUp, '马里');
  assert.match(edition(1965).remark!, /决赛0-0.*角球7-2.*均非比赛进球/);
});

test('18国各名次年份独立核对，13冠13亚13季13殿共52条', () => {
  const expected: Record<string, number[][]> = {
    喀麦隆: [[1991, 1999, 2003, 2007], [], [2011], [1987]],
    埃及: [[1987, 1995], [], [1973], []],
    加纳: [[2011, 2023], [], [1978, 2003], [1973]],
    尼日利亚: [[1973], [1978, 2003, 2019], [1991, 1995, 2015], []],
    布基纳法索: [[2019], [2015], [], []],
    塞内加尔: [[2015], [], [2019, 2023], [2011]],
    阿尔及利亚: [[1978], [], [], [1965]],
    刚果: [[1965], [], [], [2015, 2023]],
    几内亚: [[], [1973, 2007], [], [1995]],
    南非: [[], [2011], [1999], []],
    突尼斯: [[], [1991], [2007], []],
    肯尼亚: [[], [1987], [], []],
    马里: [[], [1965], [], [2019]],
    乌干达: [[], [2023], [], [1999]],
    赞比亚: [[], [1999], [], [2003, 2007]],
    津巴布韦: [[], [1995], [], [1991]],
    科特迪瓦: [[], [], [1965], []],
    马拉维: [[], [], [1987], [1978]]
  };
  assert.equal(countries.length, 18);
  assert.equal(new Set(countries.map((row) => row.uid)).size, 18);
  assert.ok(countries.every((row) => row.confederationCode === 'CAF'));
  assert.deepEqual(new Set(countries.map((row) => row.name)), new Set(Object.keys(expected)));
  const rows = results.flatMap((result) =>
    buildStandings(result).map((row) => ({ ...row, year: result.year }))
  );
  assert.equal(rows.length, 52);
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [13, 13, 13, 13]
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

test('种子唯一注册，未混入女子项目、非洲杯或CHAN', () => {
  const entries = COMPETITION_SEEDS.filter((row) => row.key === 'african-games-mens-football');
  assert.equal(entries.length, 1);
  assert.equal(entries[0].target, 'national-team');
  assert.equal(entries[0].scope, 'confederation');
  assert.equal(entries[0].dataKind, 'competition-results');
  assert.deepEqual(entries[0].dataFiles, [
    'src/scripts/data/competition-results/national-team/confederation/african-games-mens-football.ts'
  ]);
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'africa-cup').length, 1);
  assert.equal(
    COMPETITION_SEEDS.filter((row) => row.key === 'african-nations-championship').length,
    1
  );
});
