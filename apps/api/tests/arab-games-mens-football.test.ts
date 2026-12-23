import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ARAB_GAMES_MENS_FOOTBALL_CODE as code,
  ARAB_GAMES_MENS_FOOTBALL_METADATA as metadata,
  ARAB_GAMES_MENS_FOOTBALL_COUNTRIES as countries,
  ARAB_GAMES_MENS_FOOTBALL_EXPECTED_COUNTS as counts,
  ARAB_GAMES_MENS_FOOTBALL_RESULTS as results,
  ARAB_GAMES_NEW_COUNTRIES as newCountries,
  buildArabGamesMensFootballStandings as buildStandings
} from '../src/scripts/data/competition-results/national-team/global/arab-games-mens-football.js';
import { FIFA_ARAB_CUP_RESULTS as cupResults } from '../src/scripts/data/competition-results/national-team/global/fifa-arab-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (year: number) => results.find((row) => row.year === year)!;
const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE', 'FOURTH_PLACE'];

test('12届独立运动会男足，不录2004未办男足或未来届次', () => {
  assert.equal(code, 'ARAB_GAMES_MENS_FOOTBALL');
  assert.equal(metadata.scope, 'custom');
  assert.deepEqual(
    results.map((row) => row.year),
    [1953, 1957, 1961, 1965, 1976, 1985, 1992, 1997, 1999, 2007, 2011, 2023]
  );
  assert.equal(edition(2004), undefined);
  for (const row of results) {
    assert.equal(row.name, String(row.year));
    assert.equal(row.season, String(row.year));
    assert.equal(row.championShare, null);
    assert.equal(row.championGroupKey, null);
  }
  assert.match(metadata.notes!.join(' '), /includeInStats=false/);
  assert.match(metadata.notes!.join(' '), /level=null/);
});

test('1992与阿拉伯杯同场结果一致但运动会不重复计分，1985为不同比赛', () => {
  const cup = cupResults.find((row) => row.year === 1992)!;
  assert.ok('thirdPlace' in cup && 'fourthPlace' in cup);
  assert.deepEqual(
    buildStandings(edition(1992)).map((row) => row.countryName),
    [cup.champion, cup.runnerUp, cup.thirdPlace, cup.fourthPlace]
  );
  assert.equal(edition(1992).externalUrl, 'https://www.rsssf.org/tablesa/arabcup.html#92');
  assert.match(edition(1992).remark!, /埃及国奥队/);
  for (const row of buildStandings(edition(1992))) assert.match(row.remark!, /本条不重复计分/);
  assert.equal(edition(1985).host, '摩洛哥');
  assert.equal(cupResults.find((row) => row.year === 1985)!.host, '沙特阿拉伯塔伊夫');
  assert.match(edition(1985).remark!, /伊拉克B队.*阿尔及利亚B队.*分别举办/);
});

test('1999利比亚巴勒斯坦共同季军，无殿军，不按半决赛比分排名', () => {
  const row = edition(1999);
  assert.equal(row.mode, 'DOUBLE_THIRD_PLACE');
  assert.equal(row.quantity, 11);
  const standings = buildStandings(row);
  assert.deepEqual(
    standings
      .filter((s) => s.placement === 'THIRD_PLACE')
      .map((s) => [s.countryName, s.standingOrder]),
    [
      ['利比亚', 1],
      ['巴勒斯坦', 2]
    ]
  );
  assert.equal(standings.filter((s) => s.placement === 'FOURTH_PLACE').length, 0);
  assert.match(row.remark!, /阿尔及利亚赛前退出/);
});

test('循环赛前四、弃赛授牌及代表队性质保留明确说明', () => {
  for (const year of [1961, 1976, 2007]) {
    assert.match(edition(year).remark!, /单循环.*无实际决赛或季军赛/);
    assert.equal(buildStandings(edition(year)).length, 4);
  }
  assert.match(edition(1957).remark!, /摩洛哥退出季军赛.*黎巴嫩不战获季军/);
  assert.match(edition(1985).remark!, /沙特未出场季军赛.*阿尔及利亚B队不战获季军/);
  assert.match(edition(1997).remark!, /科威特为预备队/);
  assert.match(edition(2007).remark!, /阿联酋U23殿军/);
  assert.equal(edition(1965).quantity, 10);
  assert.deepEqual(
    buildStandings(edition(2023)).map((row) => row.countryName),
    ['沙特阿拉伯', '叙利亚', '苏丹', '阿尔及利亚']
  );
  for (const row of results.flatMap(buildStandings))
    assert.match(row.remark!, /仅展示.*不自动关联球员/);
});

test('新增巴勒斯坦与历史南也门使用占位UID并按名称区分，不猜测FM编号', () => {
  assert.deepEqual(
    newCountries.map((row) => [row.name, row.uid, row.isHistorical]),
    [
      ['巴勒斯坦', '-', false],
      ['南也门', '-', true]
    ]
  );
  assert.ok(newCountries.every((row) => row.confederationCode === 'AFC'));
  assert.equal(
    buildStandings(edition(1976)).find((row) => row.placement === 'FOURTH_PLACE')!.countryName,
    '南也门'
  );
  assert.ok(countries.every((row) => row.name !== '也门'));
});

test('16国逐名次年份及48条记录独立核对', () => {
  const expected: Record<string, number[][]> = {
    埃及: [[1953, 1965, 1992, 2007], [1961], [], []],
    约旦: [[1997, 1999], [2011], [], [1953]],
    摩洛哥: [[1961, 1976], [1985], [], [1957]],
    叙利亚: [[1957], [1953, 1997, 2023], [1976], [1992]],
    伊拉克: [[1985], [1999], [], []],
    巴林: [[2011], [], [], []],
    沙特阿拉伯: [[2023], [1976, 1992], [2007], [1985]],
    突尼斯: [[], [1957], [], []],
    利比亚: [[], [2007], [1953, 1961, 1965, 1999], []],
    黎巴嫩: [[], [], [1957, 1997], [1961]],
    苏丹: [[], [1965], [2023], []],
    阿尔及利亚: [[], [], [1985], [2023]],
    科威特: [[], [], [1992, 2011], [1997]],
    巴勒斯坦: [[], [], [1999], [1965, 2011]],
    南也门: [[], [], [], [1976]],
    阿拉伯联合酋长国: [[], [], [], [2007]]
  };
  assert.equal(countries.length, 16);
  assert.deepEqual(new Set(countries.map((row) => row.name)), new Set(Object.keys(expected)));
  assert.equal(new Set(countries.filter((row) => row.uid !== '-').map((row) => row.uid)).size, 14);
  const rows = results.flatMap((result) =>
    buildStandings(result).map((row) => ({ ...row, year: result.year }))
  );
  assert.equal(rows.length, 48);
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [12, 12, 13, 11]
  );
  for (const country of countries) {
    const years = placements.map((placement) =>
      rows
        .filter((row) => row.countryName === country.name && row.placement === placement)
        .map((row) => row.year)
    );
    assert.deepEqual(years, expected[country.name], country.name);
    assert.deepEqual(
      years.map((ys) => ys.length),
      counts[country.name],
      country.name
    );
  }
});

test('运动会种子唯一注册，独立于阿拉伯杯', () => {
  const entries = COMPETITION_SEEDS.filter((row) => row.key === 'arab-games-mens-football');
  assert.equal(entries.length, 1);
  assert.equal(entries[0].scope, 'custom');
  assert.equal(entries[0].target, 'national-team');
  assert.deepEqual(entries[0].dataFiles, [
    'src/scripts/data/competition-results/national-team/global/arab-games-mens-football.ts'
  ]);
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'fifa-arab-cup').length, 1);
});
