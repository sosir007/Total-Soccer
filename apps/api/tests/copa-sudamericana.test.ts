import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildCopaSudamericanaStandings,
  COPA_SUDAMERICANA_REQUIRED_CLUBS,
  COPA_SUDAMERICANA_RESULTS
} from '../src/scripts/data/competition-results/club/confederation/copa-sudamericana.js';
import { MANUAL_CLUB_SEEDS } from '../src/scripts/data/manual-club-seeds.js';
import { ARGENTINE_PROFESSIONAL_PATCHES as ARGENTINE_PRIMERA_DIVISION_PATCHES } from '../src/scripts/data/competition-patches/club/domestic/argentine-primera-division.js';
import { ARGENTINE_PRIMERA_NACIONAL_PATCHES } from '../src/scripts/data/competition-patches/club/domestic/argentine-primera-nacional.js';
import { BRAZIL_SERIE_A_PATCHES } from '../src/scripts/data/competition-patches/club/domestic/brazil-serie-a.js';
import { BRAZIL_SERIE_B_PATCHES } from '../src/scripts/data/competition-patches/club/domestic/brazil-serie-b.js';
import { CAMPEONATO_PAULISTA_PATCHES } from '../src/scripts/data/competition-patches/club/domestic/campeonato-paulista.js';

test('南美足联杯25届、31家库内俱乐部、25冠20亚，不补库外球队', () => {
  assert.equal(COPA_SUDAMERICANA_RESULTS.length, 25);
  const names = new Set(COPA_SUDAMERICANA_REQUIRED_CLUBS.map((club) => club.name));
  assert.equal(names.size, 31);
  const standings = COPA_SUDAMERICANA_RESULTS.flatMap(buildCopaSudamericanaStandings);
  assert.equal(standings.length, 45);
  assert.equal(standings.filter((s) => s.placement === 'CHAMPION').length, 25);
  assert.equal(standings.filter((s) => s.placement === 'RUNNER_UP').length, 20);
  assert.ok(standings.every((s) => names.has(s.clubName!)));
  assert.deepEqual(
    COPA_SUDAMERICANA_RESULTS.filter((r) => !r.runnerUp).map((r) => r.year),
    [2004, 2010, 2012, 2013, 2019]
  );
  assert.equal(COPA_SUDAMERICANA_RESULTS.find((r) => r.year === 2004)?.sourceRunnerUp, '玻利瓦尔');
  assert.equal(COPA_SUDAMERICANA_RESULTS.find((r) => r.year === 2005)?.runnerUp, '墨西哥美洲狮');
  assert.ok(
    COPA_SUDAMERICANA_RESULTS.every(
      (r) =>
        r.name === `${r.year}年` &&
        r.season === String(r.year) &&
        r.standingMode === 'FINAL_ONLY' &&
        !r.championShare
    )
  );
});

test('四家新增俱乐部UID、国家和隐藏状态准确', () => {
  for (const [uid, name, countryName] of [
    ['88', '飓风', '阿根廷'],
    ['419', '巴兰基亚青年', '哥伦比亚'],
    ['317', '布拉甘蒂诺红牛', '巴西'],
    ['104750', '福塔莱萨', '巴西']
  ]) {
    const clubs = MANUAL_CLUB_SEEDS.filter((c) => c.uid === uid);
    assert.equal(clubs.length, 1);
    assert.equal(clubs[0].name, name);
    assert.equal(clubs[0].countryName, countryName);
    assert.equal(clubs[0].visibleInCatalog, false);
    assert.ok(clubs[0].englishName && clubs[0].externalUrl);
  }
});

test('飓风职业阿甲冠军与分赛季系数，1952并列季军分别保留', () => {
  const rows = ARGENTINE_PRIMERA_DIVISION_PATCHES.filter((p) =>
    p.standings.some((s) => s.clubName === '飓风')
  );
  assert.equal(rows.length, 11);
  assert.deepEqual(
    rows
      .filter((p) => p.standings.some((s) => s.clubName === '飓风' && s.placement === 'CHAMPION'))
      .map((p) => [p.season, p.championShare]),
    [['1973 Metropolitano', 2]]
  );
  const shared = rows.find((p) => p.season === '1952')!;
  assert.equal(shared.standingMode, 'DOUBLE_THIRD_PLACE');
  assert.deepEqual(
    shared.standings
      .filter((s) => s.placement === 'THIRD_PLACE')
      .map((s) => [s.clubName, s.standingOrder]),
    [
      ['独立竞技', 3],
      ['飓风', 4]
    ]
  );
  const segunda = ARGENTINE_PRIMERA_NACIONAL_PATCHES.filter((p) =>
    p.standings.some((s) => s.clubName === '飓风')
  );
  assert.deepEqual(
    segunda.map((p) => p.season),
    ['1989-90', '1999-00', '2004-05', '2006-07']
  );
});

test('布拉甘蒂诺旧名荣誉继承但不混入红牛巴西，州季军取最终排名', () => {
  assert.deepEqual(
    BRAZIL_SERIE_A_PATCHES.filter((p) =>
      p.standings.some((s) => s.clubName === '布拉甘蒂诺红牛')
    ).map((p) => p.season),
    ['1991']
  );
  assert.deepEqual(
    BRAZIL_SERIE_B_PATCHES.filter((p) => p.standings.some((s) => s.clubName === '布拉甘蒂诺红牛'))
      .map((p) => p.season)
      .sort(),
    ['1989', '2019']
  );
  assert.deepEqual(
    CAMPEONATO_PAULISTA_PATCHES.filter((p) =>
      p.standings.some((s) => s.clubName === '布拉甘蒂诺红牛')
    ).map((p) => p.season),
    ['1990', '2023', '2024']
  );
});

test('福塔莱萨1968只关联塔萨巴西尔届次，不误关联同年另一全国赛', () => {
  assert.deepEqual(
    BRAZIL_SERIE_A_PATCHES.filter((p) => p.standings.some((s) => s.clubName === '福塔莱萨')).map(
      (p) => p.name
    ),
    ['1960', '1968（塔萨巴西尔）']
  );
  assert.deepEqual(
    BRAZIL_SERIE_B_PATCHES.filter((p) => p.standings.some((s) => s.clubName === '福塔莱萨'))
      .map((p) => p.season)
      .sort(),
    ['2002', '2004', '2018']
  );
});

test('特殊届次不虚构决赛，2026赛果有独立来源', () => {
  assert.ok(COPA_SUDAMERICANA_RESULTS.find((r) => r.year === 2016)?.remark?.includes('未实际进行'));
  assert.ok(COPA_SUDAMERICANA_RESULTS.find((r) => r.year === 2012)?.remark?.includes('中止'));
  assert.ok(COPA_SUDAMERICANA_RESULTS.find((r) => r.year === 2020)?.remark?.includes('仍按2020届'));
  const latest = COPA_SUDAMERICANA_RESULTS.find((r) => r.year === 2026)!;
  assert.equal(latest.champion, '博卡青年');
  assert.equal(latest.runnerUp, '米内罗竞技');
});
