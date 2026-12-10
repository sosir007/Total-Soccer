import assert from 'node:assert/strict';
import test from 'node:test';
import {
  FRANCE_LIGUE_2_CLUBS as clubs,
  FRANCE_LIGUE_2_CONFIRMED_ROWS as confirmed,
  FRANCE_LIGUE_2_GROUP_ROWS as groups,
  FRANCE_LIGUE_2_NATIONAL_FINAL_ROWS as finals,
  FRANCE_LIGUE_2_PATCHES as editions
} from '../src/scripts/data/competition-results/club/domestic/france-ligue-2.js';

const season = (name: string) => editions.find((edition) => edition.name === name)!;

test('法乙87个非战时赛季、89份届次，库内30队156条荣誉', () => {
  assert.equal(editions.length, 89);
  assert.equal(confirmed.length, 62);
  assert.equal(finals.length, 23);
  assert.equal(groups.length, 4);
  assert.equal(new Set(editions.map((row) => row.name)).size, 89);
  assert.equal(new Set(editions.map((row) => row.season)).size, 87);
  const rows = editions.flatMap((row) => row.standings);
  assert.equal(rows.length, 156);
  assert.deepEqual(
    ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'].map(
      (placement) => rows.filter((row) => row.placement === placement).length
    ),
    [61, 54, 41]
  );
  assert.equal(new Set(rows.map((row) => row.clubName)).size, 30);
  for (const edition of editions) {
    assert.equal(edition.season, edition.name!.slice(0, 7));
    assert.equal(edition.year, Number(edition.name!.slice(0, 4)) + 1);
    assert.ok(edition.externalUrl?.startsWith('https://'));
    for (const row of edition.standings)
      assert.ok(clubs.some((club) => club.name === row.clubName));
  }
  for (const name of ['1939-40', '1944-45', '2026-27']) assert.equal(season(name), undefined);
});

test('全国决赛赛季只计最终冠亚军，不重复小组冠军，不推算全国季军', () => {
  for (const [name] of finals.slice(2)) {
    const edition = season(name);
    assert.equal(edition.standingMode, 'FINAL_ONLY');
    assert.ok(!edition.standings.some((row) => row.placement === 'THIRD_PLACE'));
    assert.equal(edition.championShare, null);
    assert.equal(edition.championGroupKey, null);
    assert.ok(edition.remark?.includes('未确认全国季军留空'));
  }
  assert.deepEqual(
    season('1991-92').standings.map((row) => [row.placement, row.clubName]),
    [
      ['CHAMPION', '波尔多'],
      ['RUNNER_UP', '瓦朗谢讷']
    ]
  );
  assert.ok(season('1991-92').remark?.includes('7-2'));
  assert.equal(season('1981-82').standings[0].clubName, '图卢兹');
  assert.equal(season('1979-80').standings[0].clubName, '欧塞尔');
  assert.ok(season('1979-80').remark?.includes('不录冲突比分'));
});

test('1970-71与1971-72按全国三队争冠组前三，巴黎不误归现代巴黎FC', () => {
  for (const [name, names] of [
    ['1970-71', ['巴黎圣日耳曼', '摩纳哥', '里尔']],
    ['1971-72', ['瓦朗谢讷', '斯特拉斯堡', '色当']]
  ] as const) {
    const edition = season(name);
    assert.equal(edition.standingMode, 'LEAGUE_TOP_THREE');
    assert.equal(edition.championShare, null);
    assert.deepEqual(
      edition.standings.map((row) => row.clubName),
      [...names]
    );
  }
  assert.equal(clubs.find((club) => club.name === '巴黎圣日耳曼')?.uid, '868');
  assert.ok(!season('1970-71').standings.some((row) => row.clubName === '巴黎FC'));
  assert.ok(season('1971-72').externalUrl?.includes('racingdatabase.eu'));
});

test('早期南北组分别归档，冠军分母包含库外球队，亚季军不跨组拼凑', () => {
  for (const name of ['1933-34', '1945-46']) {
    assert.equal(season(name), undefined);
    for (const group of ['北', '南']) {
      const edition = season(`${name} ${group}组`);
      assert.equal(edition.season, name);
      assert.equal(edition.championShare, 2);
      assert.equal(edition.championGroupKey, `FRANCE_LIGUE_2:${name}`);
      assert.equal(edition.standingMode, 'LEAGUE_TOP_THREE');
    }
  }
  assert.deepEqual(season('1933-34 北组').standings, []);
  assert.deepEqual(
    season('1933-34 南组').standings.map((row) => [row.placement, row.clubName]),
    [
      ['RUNNER_UP', '圣埃蒂安'],
      ['THIRD_PLACE', '摩纳哥']
    ]
  );
  assert.deepEqual(
    season('1945-46 南组').standings.map((row) => [row.placement, row.clubName]),
    [['CHAMPION', '蒙彼利埃']]
  );
  assert.deepEqual(
    season('1945-46 北组').standings.map((row) => [row.placement, row.clubName]),
    [['THIRD_PLACE', '昂热']]
  );
  const added = editions.filter((edition) => !confirmed.some(([name]) => name === edition.name));
  assert.equal(added.flatMap((edition) => edition.standings).length, 40);
  assert.equal(editions.filter((edition) => edition.championShare === 2).length, 4);
});

test('1937-38取最终升级组，1948-49不把萨尔布吕肯当冠军', () => {
  assert.deepEqual(
    season('1937-38').standings.map((row) => [row.placement, row.clubName]),
    [
      ['CHAMPION', '勒阿弗尔'],
      ['RUNNER_UP', '圣埃蒂安'],
      ['THIRD_PLACE', '雷恩']
    ]
  );
  assert.deepEqual(
    season('1948-49').standings.map((row) => [row.placement, row.clubName]),
    [
      ['CHAMPION', '朗斯'],
      ['RUNNER_UP', '波尔多']
    ]
  );
  assert.ok(season('1948-49').remark?.includes('hors concours'));
});

test('历史实体不误归现代球队，旧埃维昂不直接继承给重建队', () => {
  assert.ok(!season('1952-53').standings.some((row) => row.clubName === '图卢兹'));
  assert.ok(!season('2010-11').standings.some((row) => row.placement === 'CHAMPION'));
  assert.ok(season('2010-11').remark?.includes('暂不关联UID50077211'));
  assert.ok(!clubs.some((club) => club.uid === '50077211'));
  assert.ok(season('1966-67').remark?.includes('AC Ajaccio'));
});

test('升级附加赛不覆盖最终积分榜，2025-26季军圣埃蒂安可见', () => {
  assert.deepEqual(
    season('2025-26').standings.map((row) => [row.placement, row.clubName]),
    [['THIRD_PLACE', '圣埃蒂安']]
  );
  assert.deepEqual(
    season('2023-24').standings.map((row) => [row.placement, row.clubName]),
    [
      ['CHAMPION', '欧塞尔'],
      ['RUNNER_UP', '昂热'],
      ['THIRD_PLACE', '圣埃蒂安']
    ]
  );
  assert.ok(season('2019-20').remark?.includes('不视为取消赛季'));
});
