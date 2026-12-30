import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BOSNIA_FEDERATION_FIRST_LEAGUE_PATCHES as federation,
  BOSNIA_FEDERATION_FIRST_LEAGUE_PODIUMS as federationPodiums,
  BOSNIA_FEDERATION_FIRST_LEAGUE_CLUBS as clubs
} from '../src/scripts/data/competition-results/club/domestic/bosnia-federation-first-league.js';
import {
  BOSNIA_REPUBLIKA_SRPSKA_FIRST_LEAGUE_PATCHES as srpska,
  BOSNIA_REPUBLIKA_SRPSKA_FIRST_LEAGUE_PODIUMS as srpskaPodiums
} from '../src/scripts/data/competition-results/club/domestic/bosnia-republika-srpska-first-league.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

test('两项独立二级赛事仅录2000及2002起完整赛季，排除早期地区顶级及未完赛季', () => {
  for (const [editions, start] of [
    [federation, 2000],
    [srpska, 2002]
  ] as const) {
    assert.equal(editions.length, 2026 - start);
    assert.deepEqual(
      editions.map((e) => e.season),
      Array.from(
        { length: 2026 - start },
        (_, i) => `${start + i}-${String(start + i + 1).slice(-2)}`
      )
    );
    assert.equal(new Set(editions.map((e) => e.name)).size, editions.length);
    assert.ok(
      editions.every((e) => e.standingMode === 'LEAGUE_TOP_THREE' && e.includeInStats === true)
    );
  }
  assert.notEqual(federation[0].competitionCode, srpska[0].competitionCode);
  const registered = COMPETITION_SEEDS.filter((r) => r.key === 'bosnia-second-leagues');
  assert.equal(registered.length, 1);
  assert.equal(registered[0].dataFiles.length, 2);
});

test('平行冠军跨赛事共用同季分摊组，早期仅联邦甲不折半', () => {
  for (const e of federation.slice(0, 2)) {
    assert.equal(e.championShare, null);
    assert.equal(e.championGroupKey, null);
  }
  for (const e of srpska) {
    const other = federation.find((r) => r.season === e.season)!;
    assert.equal(e.championShare, 2);
    assert.equal(other.championShare, 2);
    assert.equal(e.championGroupKey, other.championGroupKey);
    assert.equal(e.championGroupKey, `BOSNIA_SECOND_LEVEL:${e.season}`);
  }
});

test('维列兹五条荣誉各归其赛季，只折冠军分且不造库外球队', () => {
  const rows = federation.flatMap((edition) =>
    edition.standings
      .filter((row) => row.clubName === '莫斯塔尔维列兹')
      .map((row) => ({ ...row, edition }))
  );
  const seasons = (placement: string) =>
    rows.filter((r) => r.placement === placement).map((r) => r.edition.season);
  assert.deepEqual(seasons('CHAMPION'), ['2005-06', '2018-19']);
  assert.deepEqual(seasons('RUNNER_UP'), ['2003-04', '2004-05']);
  assert.deepEqual(seasons('THIRD_PLACE'), ['2017-18']);
  assert.equal(clubs.length, 7);
  assert.equal(clubs[0].uid, '1300163');
  assert.ok(rows.every((r) => r.clubName === '莫斯塔尔维列兹'));
  const score = rows.reduce(
    (sum, row) =>
      sum +
      (row.placement === 'CHAMPION'
        ? 1 / row.edition.championShare!
        : row.placement === 'RUNNER_UP'
          ? 0.4
          : 0.25),
    0
  );
  assert.equal(Math.round(score * 100) / 100, 2.05);
  assert.equal(srpska.flatMap((e) => e.standings).length, 21);
  assert.equal(
    (federationPodiums.length + srpskaPodiums.length) * 3 -
      [...federation, ...srpska].flatMap((e) => e.standings).length,
    108
  );
});

test('争冠组最终排名优先于常规赛，巴尼亚卢卡铁路工人不误绑同名队', () => {
  const top = (season: string) => srpskaPodiums.find((row) => row[0] === season)!;
  assert.match(top('2016-17')[2], /Podrinje/);
  assert.match(top('2016-17')[3], /Drina/);
  assert.match(top('2018-19')[3], /Željezničar ST.*Banja Luka/);
  assert.match(top('2025-26')[1], /BSK/);
  assert.match(top('2025-26')[2], /Laktaši/);
  assert.deepEqual(
    srpska.find((e) => e.season === '2018-19')!.standings.map((r) => r.clubName),
    ['巴尼亚卢卡战士']
  );
});

test('中止后正式终榜有效，准入未升级不把冠军转给升级队', () => {
  assert.match(federationPodiums.find((r) => r[0] === '2019-20')![1], /Olimpic/);
  assert.match(srpskaPodiums.find((r) => r[0] === '2019-20')![1], /Krupa/);
  assert.match(srpskaPodiums.find((r) => r[0] === '2021-22')![1], /Krupa/);
  assert.match(srpskaPodiums.find((r) => r[0] === '2022-23')![1], /Krupa/);
  assert.match(federationPodiums.find((r) => r[0] === '2024-25')![1], /Stupčanica/);
  assert.match(srpskaPodiums.find((r) => r[0] === '2024-25')![1], /Laktaši/);
  assert.match(srpska.find((r) => r.season === '2024-25')!.remark!, /Rudar季军.*不改变终榜/);
});
