import assert from 'node:assert/strict';
import test from 'node:test';
import {
  GREECE_EXPANSION_CLUB_SEEDS as greek,
  LIBYA_EXPANSION_CLUB_SEEDS as libyan
} from '../src/scripts/data/greece-libya-club-seeds.js';
import { GREECE_LIBYA_HONOR_BATCHES as batches } from '../src/scripts/data/greece-libya-honor-batches.js';
import { MANUAL_CLUB_SEEDS } from '../src/scripts/data/manual-club-seeds.js';

const clubs = [...greek, ...libyan];
const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];
const expected: Array<[string, string, number, number, number, number]> = [
  ['978', '拉里萨', 8, 8, 1, 15.38],
  ['980', 'OFI克里特', 7, 6, 5, 13.08],
  ['968', '斯米尔尼阿波罗', 5, 4, 8, 13.09],
  ['976', '伊拉克里斯', 4, 9, 2, 14.1],
  ['129692', '阿特罗米托斯', 3, 5, 2, 6.53],
  ['694366', '阿斯特拉斯特里波利斯', 1, 1, 1, 2.75],
  ['973', '比雷埃夫斯', 2, 2, 2, 6.2],
  ['2000126219', '卡斯托里亚', 2, 3, 2, 3.38],
  ['129682', '多克萨德拉马斯', 3, 5, 4, 5.8],
  ['129668', '佩亚列科斯', 1, 4, 1, 2.53],
  ['970', '雅典科斯', 2, 1, 0, 2.75],
  ['975', '伊奥尼科斯', 2, 2, 2, 3.65],
  ['985', '克桑西', 1, 2, 0, 2.15],
  ['5340988', '的黎波里阿赫利', 26, 14, 5, 94.35],
  ['12012639', '班加西阿赫利', 7, 14, 4, 43.85],
  ['5341596', '班加西胜利', 7, 8, 3, 28.75],
  ['5341602', '阿尔塔哈迪', 4, 2, 0, 14.85],
  ['5341595', '玛迪纳', 5, 4, 2, 19.85],
  ['5341594', '阿斯威利', 1, 3, 0, 6.6],
  ['5341601', '阿尔希拉', 1, 10, 5, 15.55],
  ['5341597', '阿克达', 0, 6, 2, 5.5],
  ['5340976', '的黎波里马哈拉', 3, 2, 0, 10.35],
  ['8627126', '奥林匹克阿扎维亚', 1, 2, 1, 6],
  ['5341600', '的黎波里达赫拉', 1, 0, 0, 4],
  ['5341606', '的黎波里沙特', 2, 2, 0, 7.35]
];

test('25队使用用户UID，指定名称、别名和简称保留，国家与足联分开', () => {
  assert.equal(greek.length, 13);
  assert.equal(libyan.length, 12);
  assert.equal(new Set(clubs.map((club) => club.uid)).size, 25);
  assert.deepEqual(
    clubs.map((club) => [club.uid, club.name]),
    expected.map((row) => row.slice(0, 2))
  );
  for (const club of clubs) {
    assert.equal(MANUAL_CLUB_SEEDS.filter((row) => row.uid === club.uid).length, 1);
    assert.equal(club.countryName, greek.includes(club) ? '希腊' : '利比亚');
    assert.equal(club.confederationCode, greek.includes(club) ? 'UEFA' : 'CAF');
    assert.equal(club.visibleInCatalog, false);
  }
  assert.equal(clubs.find((club) => club.uid === '970')?.shortName, '雅典');
  assert.equal(clubs.find((club) => club.uid === '973')?.alias, '埃斯尼科斯比里亚斯、艾斯尼科斯');
  assert.equal(clubs.find((club) => club.uid === '5341601')?.alias, '尔班加西新月');
  assert.equal(clubs.find((club) => club.uid === '694366')?.englishName, 'Asteras Tripolis');
});

test('八项现有赛事补录270条，每队冠亚季与逐条折算积分符合已核清单', () => {
  assert.deepEqual(
    batches.map((batch) => batch.newHonors),
    [22, 26, 6, 67, 2, 90, 35, 22]
  );
  let total = 0;
  for (const [, name, champion, runner, third, score] of expected) {
    const rows = batches.flatMap((batch) =>
      batch.patches.flatMap((edition) =>
        edition.standings
          .filter((row) => row.clubName === name)
          .map((row) => ({ batch, edition, row }))
      )
    );
    total += rows.length;
    assert.deepEqual(
      placements.map((p) => rows.filter(({ row }) => row.placement === p).length),
      [champion, runner, third],
      name
    );
    const actual = rows.reduce(
      (sum, { batch, edition, row }) =>
        sum +
        Math.round(
          (batch.points[placements.indexOf(row.placement)] /
            (row.placement === 'CHAMPION' ? (edition.championShare ?? 1) : 1)) *
            100
        ) /
          100,
      0
    );
    assert.equal(Math.round(actual * 100) / 100, score, name);
  }
  assert.equal(total, 270);
});

test('来源冲突、预赛和附加赛名次不误授，历史冠军分区正确', () => {
  const second = batches.find((batch) => batch.code === 'GREECE_SECOND_DIVISION')!;
  const edition = (name: string) => second.patches.find((row) => row.name === name)!;
  assert.equal(
    edition('1978-79 北区').standings.find((row) => row.placement === 'CHAMPION')?.clubName,
    '多克萨德拉马斯'
  );
  assert.deepEqual(
    edition('1983-84').standings.map((row) => [row.placement, row.clubName]),
    [['RUNNER_UP', '佩亚列科斯']]
  );
  assert.equal(
    edition('2009-10').standings.some((row) => row.clubName === 'OFI克里特'),
    false
  );
  assert.equal(
    edition('2010-11').standings.find((row) => row.placement === 'THIRD_PLACE')?.clubName,
    'OFI克里特'
  );
  assert.equal(edition('2021-22').standings.length, 0);
  assert.equal(
    edition('1974-75 第2组').standings.find((row) => row.placement === 'CHAMPION')?.clubName,
    '斯米尔尼阿波罗'
  );
  assert.equal(
    edition('1974-75 第3组').standings.find((row) => row.placement === 'CHAMPION')?.clubName,
    '佩亚列科斯'
  );
  assert.equal(
    edition('2014-15').standings.find((row) => row.clubName === '伊拉克里斯')?.placement,
    'RUNNER_UP'
  );
  assert.deepEqual(
    batches.filter((batch) => batch.dataComplete).map((batch) => batch.code),
    ['GREECE_CUP', 'GREECE_SUPER_CUP']
  );
});
