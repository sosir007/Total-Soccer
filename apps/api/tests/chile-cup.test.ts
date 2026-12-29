import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CHILE_CUP_PATCHES as editions,
  CHILE_CUP_FINALS as finals,
  CHILE_CUP_CLUBS as clubs,
  CHILE_CUP_EXPECTED_COUNTS as counts,
  CHILE_CUP_EXPECTED_SCORES as scores
} from '../src/scripts/data/competition-results/club/domestic/chile-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (name: string) => editions.find((row) => row.name === name)!;
const at = (name: string, placement: string) =>
  edition(name).standings.find((r) => r.placement === placement)?.clubName;
const seasons = (clubName: string, placement: string) =>
  editions
    .filter((e) => e.standings.some((s) => s.clubName === clubName && s.placement === placement))
    .map((e) => e.name);

test('46届与历史名称统一，停办及独立历史杯赛不生成额外届次', () => {
  assert.equal(editions.length, 46);
  assert.equal(new Set(editions.map((e) => e.name)).size, 46);
  assert.equal(editions[0].name, '1958');
  assert.equal(editions.at(-1)?.name, '2026');
  assert.equal(COMPETITION_SEEDS.filter((r) => r.key === 'chile-cup').length, 1);
  for (const season of [
    '1933',
    '1950',
    '1963',
    '1973',
    '1976',
    '1978',
    '1997',
    '1999',
    '2001',
    '2007',
    '2008',
    '2020',
    '2027',
    '1983 República',
    '1989 Invierno'
  ])
    assert.equal(edition(season), undefined);
  assert.equal(
    edition('1960').externalUrl,
    'https://en.wikipedia.org/wiki/1960_Copa_Preparaci%C3%B3n'
  );
  assert.equal(edition('1990').externalUrl, 'https://en.wikipedia.org/wiki/1990_Copa_Apertura');
});

test('跨年与延期保留官方届次，结束年相同的完整赛事不合并、不折半', () => {
  assert.equal(edition('2008-09').year, 2009);
  assert.equal(edition('2009').year, 2009);
  assert.equal(edition('2012-13').year, 2013);
  assert.equal(edition('2013-14').year, 2014);
  assert.equal(edition('2014-15').year, 2015);
  assert.equal(edition('2015').year, 2015);
  assert.equal(edition('2019').year, 2019);
  assert.match(edition('2019').remark!, /2020-01-22/);
  assert.equal(at('2019', 'CHAMPION'), '科洛科洛');
  assert.equal(at('2019', 'RUNNER_UP'), '智利大学');
  for (const row of editions) {
    assert.equal(row.championShare, null);
    assert.equal(row.championGroupKey, null);
    assert.equal(row.standingMode, 'FINAL_ONLY');
    assert.equal(row.quantity, null);
    assert.equal(row.includeInStats, true);
    assert.ok(row.standings.every((s) => ['CHAMPION', 'RUNNER_UP'].includes(s.placement)));
  }
});

test('1958进球率授冠、1977来源分歧、1982/1983小组前二及O’Higgins笔误逐届明确', () => {
  assert.match(edition('1958').remark!, /全赛事进球率优胜，非点球/);
  assert.equal(at('1958', 'CHAMPION'), '科洛科洛');
  assert.equal(at('1977', 'CHAMPION'), '巴勒斯坦人');
  assert.equal(at('1977', 'RUNNER_UP'), '西班牙联');
  assert.match(edition('1977').remark!, /RSSSF列1978/);
  assert.equal(at('1982', 'CHAMPION'), '科洛科洛');
  assert.equal(at('1982', 'RUNNER_UP'), '天主教大学');
  assert.equal(at('1983', 'CHAMPION'), '天主教大学');
  assert.equal(at('1983', 'RUNNER_UP'), undefined);
  assert.equal(finals.find((r) => r[0] === '1983')?.[2], "O'Higgins");
  assert.equal(finals.find((r) => r[0] === '1994')?.[2], "O'Higgins");
  assert.equal(at('1981', 'RUNNER_UP'), '奥达克斯意大利人');
  assert.equal(at('1998', 'RUNNER_UP'), '奥达克斯意大利人');
  assert.equal(at('2026', 'CHAMPION'), '智利大学');
  assert.equal(at('2026', 'RUNNER_UP'), '科洛科洛');
  assert.match(edition('2026').remark!, /点球3-2/);
});

test('37冠35亚72条81.75分覆盖12家既有球队，20个库外名次不自动建队', () => {
  const rows = editions.flatMap((e) => e.standings);
  assert.equal(rows.length, 72);
  assert.deepEqual(
    ['CHAMPION', 'RUNNER_UP'].map((p) => rows.filter((r) => r.placement === p).length),
    [37, 35]
  );
  assert.equal(clubs.length, 12);
  assert.equal(new Set(rows.map((r) => r.clubName)).size, 12);
  assert.equal(finals.length * 2 - rows.length, 20);
  assert.equal(edition('2008-09').standings.length, 0);
  assert.match(
    edition('2008-09').remark!,
    /库外已核名次留空.*Universidad de Concepción.*Deportes Ovalle/
  );
  for (const club of clubs) {
    const actual = ['CHAMPION', 'RUNNER_UP'].map(
      (p) => rows.filter((r) => r.clubName === club.name && r.placement === p).length
    );
    assert.deepEqual(actual, counts[club.name]);
    assert.equal(actual[0] * 1.5 + actual[1] * 0.75, scores[club.name]);
  }
  assert.equal(
    Object.values(scores).reduce((a, b) => a + b, 0),
    81.75
  );
  assert.deepEqual(seasons('科洛科洛', 'CHAMPION'), [
    '1958',
    '1974',
    '1981',
    '1982',
    '1985',
    '1988',
    '1989',
    '1990',
    '1994',
    '1996',
    '2016',
    '2019',
    '2021',
    '2023'
  ]);
  assert.deepEqual(seasons('智利大学', 'CHAMPION'), [
    '1979',
    '1998',
    '2000',
    '2012-13',
    '2015',
    '2024',
    '2026'
  ]);
  assert.deepEqual(seasons('巴勒斯坦人', 'CHAMPION'), ['1975', '1977', '2018']);
  assert.deepEqual(seasons('天主教大学', 'CHAMPION'), ['1983', '1991', '1995', '2011']);
});
