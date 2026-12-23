import assert from 'node:assert/strict';
import test from 'node:test';
import {
  FIFA_ARAB_CUP_CODE as code,
  FIFA_ARAB_CUP_METADATA as metadata,
  FIFA_ARAB_CUP_COUNTRIES as countries,
  FIFA_ARAB_CUP_EXPECTED_COUNTS as counts,
  FIFA_ARAB_CUP_RESULTS as results,
  buildFifaArabCupStandings as buildStandings
} from '../src/scripts/data/competition-results/national-team/global/fifa-arab-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (year: number) => results.find((row) => row.year === year)!;
const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE', 'FOURTH_PLACE'];
const scores: Record<string, number> = {
  CHAMPION: 2,
  RUNNER_UP: 1,
  THIRD_PLACE: 0.6,
  FOURTH_PLACE: 0
};

test('历史Arab Cup、UAFA与FIFA阶段统一为11届，不预录取消和未来届次', () => {
  assert.equal(code, 'FIFA_ARAB_CUP');
  assert.equal(metadata.name, '国际足联阿拉伯杯');
  assert.deepEqual(
    results.map((row) => row.year),
    [1963, 1964, 1966, 1985, 1988, 1992, 1998, 2002, 2012, 2021, 2025]
  );
  for (const year of [2009, 2029, 2033]) assert.equal(edition(year), undefined);
  for (const row of results) {
    assert.equal(row.name, String(row.year));
    assert.equal(row.season, String(row.year));
    assert.equal(row.championShare, null);
    assert.equal(row.championGroupKey, null);
    assert.match(row.externalUrl!, new RegExp(`${row.year}_`));
  }
  assert.match(metadata.notes!.join(' '), /COUNTRY_OTHER_LEVEL_2_CUP/);
});

test('1963与1964取循环赛最终前四，1964相互交锋决定黎巴嫩第三', () => {
  for (const year of [1963, 1964]) {
    assert.equal(edition(year).quantity, 5);
    assert.match(edition(year).remark!, /五队单循环.*无决赛或季军赛/);
    assert.deepEqual(
      buildStandings(edition(year)).map((row) => row.placement),
      placements
    );
  }
  assert.deepEqual(
    buildStandings(edition(1963)).map((row) => row.countryName),
    ['突尼斯', '叙利亚', '黎巴嫩', '科威特']
  );
  assert.deepEqual(
    buildStandings(edition(1964)).map((row) => row.countryName),
    ['伊拉克', '利比亚', '黎巴嫩', '科威特']
  );
  assert.match(edition(1964).remark!, /黎巴嫩相互交锋3-2取第三/);
});

test('1966阿曼退出后按9个有效队，现代16队只指决赛圈', () => {
  assert.equal(edition(1966).quantity, 9);
  assert.match(edition(1966).remark!, /10队报名.*阿曼.*0-21作废/);
  assert.ok(buildStandings(edition(1966)).every((row) => row.countryName !== '阿曼'));
  assert.equal(edition(2021).quantity, 16);
  assert.equal(edition(2025).quantity, 16);
  assert.match(edition(2021).remark!, /决赛圈参赛数，不含资格赛/);
});

test('1992埃及国奥及2012摩洛哥A′冠军保留阵容性质，运动会不重复计分', () => {
  const egypt = buildStandings(edition(1992)).find((row) => row.placement === 'CHAMPION')!;
  const morocco = buildStandings(edition(2012)).find((row) => row.placement === 'CHAMPION')!;
  assert.equal(egypt.countryName, '埃及');
  assert.match(egypt.remark!, /国奥.*阿拉伯运动会.*不自动关联球员/);
  assert.match(edition(1992).remark!, /未来录入运动会不重复计分/);
  assert.equal(morocco.countryName, '摩洛哥');
  assert.match(morocco.remark!, /A′.*不自动关联球员/);
});

test('2002无季军赛且来源名次不一致，只关联沙特冠军、巴林亚军', () => {
  assert.equal(edition(2002).mode, 'FINAL_ONLY');
  assert.deepEqual(
    buildStandings(edition(2002)).map((row) => [row.placement, row.countryName]),
    [
      ['CHAMPION', '沙特阿拉伯'],
      ['RUNNER_UP', '巴林']
    ]
  );
  assert.match(edition(2002).remark!, /约旦、摩洛哥.*并列第三.*第三、摩洛哥第四/);
  assert.match(edition(2002).remark!, /季殿军暂空/);
});

test('2025两队并列第三各0.6分，有独立顺序且没有殿军', () => {
  const rows = buildStandings(edition(2025));
  assert.equal(edition(2025).mode, 'DOUBLE_THIRD_PLACE');
  assert.deepEqual(
    rows.map((row) => [row.placement, row.countryName, row.standingOrder ?? 0]),
    [
      ['CHAMPION', '摩洛哥', 0],
      ['RUNNER_UP', '约旦', 0],
      ['THIRD_PLACE', '沙特阿拉伯', 1],
      ['THIRD_PLACE', '阿拉伯联合酋长国', 2]
    ]
  );
  for (const row of rows.filter((row) => row.placement === 'THIRD_PLACE')) {
    assert.equal(scores[row.placement], 0.6);
    assert.match(row.remark!, /天气中止.*各计0.6分.*无殿军/);
  }
  assert.equal(rows.filter((row) => row.placement === 'FOURTH_PLACE').length, 0);
});

test('14国独立年份预期及11冠11亚11季9殿均准确，42条共39.6分', () => {
  const expected: Record<string, number[][]> = {
    伊拉克: [[1964, 1966, 1985, 1988], [], [2012], []],
    沙特阿拉伯: [[1998, 2002], [1992], [1985, 2025], [2012]],
    摩洛哥: [[2012, 2025], [], [], []],
    突尼斯: [[1963], [2021], [], []],
    埃及: [[1992], [], [1988], [2021]],
    阿尔及利亚: [[2021], [], [], []],
    叙利亚: [[], [1963, 1966, 1988], [], [1992]],
    利比亚: [[], [1964, 2012], [1966], []],
    巴林: [[], [1985, 2002], [], []],
    卡塔尔: [[], [1998], [2021], [1985]],
    约旦: [[], [2025], [], [1988]],
    科威特: [[], [], [1992, 1998], [1963, 1964]],
    黎巴嫩: [[], [], [1963, 1964], [1966]],
    阿拉伯联合酋长国: [[], [], [2025], [1998]]
  };
  const rows = results.flatMap((result) =>
    buildStandings(result).map((row) => ({ ...row, year: result.year }))
  );
  assert.equal(countries.length, 14);
  assert.equal(new Set(countries.map((row) => row.uid)).size, 14);
  assert.deepEqual(new Set(countries.map((row) => row.name)), new Set(Object.keys(expected)));
  assert.equal(countries.filter((row) => row.confederationCode === 'AFC').length, 9);
  assert.equal(countries.filter((row) => row.confederationCode === 'CAF').length, 5);
  assert.equal(rows.length, 42);
  assert.deepEqual(
    placements.map((p) => rows.filter((row) => row.placement === p).length),
    [11, 11, 11, 9]
  );
  assert.ok(rows.every((row) => countries.some((country) => country.name === row.countryName)));
  for (const country of countries) {
    const years = placements.map((p) =>
      rows
        .filter((row) => row.countryName === country.name && row.placement === p)
        .map((row) => row.year)
    );
    assert.deepEqual(years, expected[country.name], country.name);
    assert.deepEqual(
      years.map((list) => list.length),
      counts[country.name],
      country.name
    );
  }
  assert.equal(
    Math.round(rows.reduce((sum, row) => sum + scores[row.placement], 0) * 100) / 100,
    39.6
  );
});

test('注册唯一的国家队自定义范围赛事，与阿拉伯俱乐部杯及青年赛事分开', () => {
  const entries = COMPETITION_SEEDS.filter((row) => row.key === 'fifa-arab-cup');
  assert.equal(entries.length, 1);
  assert.equal(entries[0].target, 'national-team');
  assert.equal(entries[0].scope, 'custom');
  assert.equal(entries[0].dataKind, 'competition-results');
  assert.deepEqual(entries[0].dataFiles, [
    'src/scripts/data/competition-results/national-team/global/fifa-arab-cup.ts'
  ]);
});
