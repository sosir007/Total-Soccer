import assert from 'node:assert/strict';
import test from 'node:test';
import {
  GREECE_SECOND_DIVISION_PATCHES as editions,
  GREECE_SECOND_DIVISION_EXPECTED_COUNTS as counts,
  GREECE_SECOND_DIVISION_EXPECTED_SCORES as scores
} from '../src/scripts/data/competition-results/club/domestic/greece-second-division.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (name: string) => editions.find((row) => row.name === name)!;
const clubFor = (name: string, placement: string) =>
  edition(name).standings.find((row) => row.placement === placement)?.clubName;

test('64个正式二级赛季、103届，排除非正式前身及旧Football League降级后的成绩', () => {
  assert.equal(editions.length, 103);
  assert.equal(new Set(editions.map((row) => row.name)).size, 103);
  assert.equal(new Set(editions.map((row) => row.season)).size, 64);
  assert.equal(editions[0].season, '1962-63');
  assert.equal(editions.at(-1)?.season, '2025-26');
  for (const season of ['1959-60', '1960-61', '1961-62', '2026-27'])
    assert.ok(!editions.some((row) => row.season === season));
  assert.match(edition('2019-20').remark!, /PAS Giannina/);
  assert.match(edition('2020-21').remark!, /Ionikos/);
  assert.doesNotMatch(edition('2019-20').remark!, /Trikala/);
  assert.doesNotMatch(edition('2020-21').remark!, /Kalamata|Veria/);
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'greece-second-division').length, 1);
});

test('已核全国名次逐条对应，升级资格不代替最终排名', () => {
  const fixtures: Array<[string, string, string]> = [
    ['1992-93', 'THIRD_PLACE', '帕尼奥尼奥斯'],
    ['1996-97', 'CHAMPION', '帕尼奥尼奥斯'],
    ['1997-98', 'CHAMPION', '塞萨洛尼基阿瑞斯'],
    ['2005-06', 'THIRD_PLACE', '塞萨洛尼基阿瑞斯'],
    ['2014-15', 'CHAMPION', '雅典AEK'],
    ['2016-17', 'THIRD_PLACE', '塞萨洛尼基阿瑞斯'],
    ['2017-18', 'RUNNER_UP', '塞萨洛尼基阿瑞斯'],
    ['2024-25 南区', 'THIRD_PLACE', '帕尼奥尼奥斯'],
    ['2025-26 南区', 'RUNNER_UP', '帕尼奥尼奥斯']
  ];
  assert.deepEqual(
    editions.flatMap((row) =>
      row.standings
        .filter((r) => ['帕尼奥尼奥斯', '塞萨洛尼基阿瑞斯', '雅典AEK'].includes(r.clubName!))
        .map((r) => [row.name, r.placement, r.clubName])
    ),
    fixtures
  );
  assert.equal(clubFor('2005-06', 'RUNNER_UP'), undefined);
  assert.match(edition('2014-15').remark!, /全国升级组最终结果/);
  assert.equal(editions.filter((row) => row.season === '2014-15').length, 1);
});

test('历史分区各自建档且冠军分母包含库外球队，近期二级Super Cup不替代分区冠军', () => {
  assert.equal(editions.filter((row) => row.season === '1962-63').length, 4);
  assert.equal(editions.filter((row) => row.season === '1965-66').length, 3);
  assert.equal(editions.filter((row) => row.season === '1975-76').length, 2);
  for (const row of editions) {
    const groupCount = editions.filter((r) => r.season === row.season).length;
    assert.equal(row.championShare, groupCount > 1 ? groupCount : null);
    assert.equal(row.quantity, null);
    assert.equal(row.includeInStats, true);
  }
  for (const season of ['2024-25', '2025-26']) {
    assert.equal(editions.filter((row) => row.season === season).length, 2);
    assert.match(edition(`${season} 南区`).remark!, /非全国统一名次/);
    assert.match(edition(`${season} 南区`).remark!, /Super Cup为独立比赛/);
    assert.match(edition(`${season} 南区`).standings[0].remark!, /南区最终/);
  }
  assert.deepEqual(
    edition('1983-84').standings.map((row) => [row.placement, row.clubName]),
    [['RUNNER_UP', '佩亚列科斯']]
  );
  assert.match(edition('1983-84').remark!, /共享冠军/);
});

test('扩展后76条、33冠21亚22季、37.29分，分区冠军按每条折算', () => {
  const rows = editions.flatMap((row) => row.standings);
  const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];
  assert.equal(rows.length, 76);
  assert.deepEqual(
    placements.map((p) => rows.filter((r) => r.placement === p).length),
    [33, 21, 22]
  );
  for (const [name, expected] of Object.entries(counts)) {
    const actual = placements.map(
      (p) => rows.filter((r) => r.clubName === name && r.placement === p).length
    );
    assert.deepEqual(actual, expected);
    assert.equal(
      Number(
        editions
          .reduce(
            (sum, e) =>
              sum +
              e.standings
                .filter((r) => r.clubName === name)
                .reduce(
                  (n, r) =>
                    n +
                    Math.round(
                      ([1, 0.4, 0.25][placements.indexOf(r.placement)] /
                        (r.placement === 'CHAMPION' ? (e.championShare ?? 1) : 1)) *
                        100
                    ) /
                      100,
                  0
                ),
            0
          )
          .toFixed(2)
      ),
      scores[name]
    );
  }
  assert.deepEqual([...new Set(rows.map((r) => r.clubName))].sort(), Object.keys(counts).sort());
  assert.equal(
    Number(
      Object.values(scores)
        .reduce((sum, n) => sum + n, 0)
        .toFixed(2)
    ),
    37.29
  );
});
