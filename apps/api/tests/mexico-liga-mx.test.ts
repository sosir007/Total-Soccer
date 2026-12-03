import assert from 'node:assert/strict';
import test from 'node:test';
import { CompetitionStandingPlacement } from '@prisma/client';
import {
  MEXICO_LIGA_MX_CLUBS,
  MEXICO_LIGA_MX_PATCHES
} from '../src/scripts/data/competition-results/club/domestic/mexico-liga-mx.js';

function edition(name: string) {
  const result = MEXICO_LIGA_MX_PATCHES.find((item) => item.name === name);
  assert.ok(result, name);
  return result;
}

test('墨超职业时代114届仅关联库内18队的104冠、101亚', () => {
  assert.equal(MEXICO_LIGA_MX_PATCHES.length, 114);
  assert.equal(new Set(MEXICO_LIGA_MX_PATCHES.map((item) => item.name)).size, 114);
  const standings = MEXICO_LIGA_MX_PATCHES.flatMap((item) => item.standings);
  assert.equal(standings.length, 205);
  assert.equal(standings.filter((s) => s.placement === 'CHAMPION').length, 104);
  assert.equal(standings.filter((s) => s.placement === 'RUNNER_UP').length, 101);
  const names = new Set(MEXICO_LIGA_MX_CLUBS.map((club) => club.name));
  assert.equal(names.size, 18);
  assert.ok(standings.every((standing) => names.has(standing.clubName!)));
  assert.ok(standings.every((standing) => ['CHAMPION', 'RUNNER_UP'].includes(standing.placement)));
});

test('历史球队按已确认实体映射并保留时名', () => {
  for (const [season, clubName, historicalName] of [
    ['1995-96', '塞拉亚', '塞拉亚竞技'],
    ['1973-74', '内卡萨', '西班牙竞技']
  ]) {
    const runner = edition(season).standings.find((s) => s.placement === 'RUNNER_UP');
    assert.equal(runner?.clubName, clubName);
    assert.ok(runner?.remark?.includes(`时名${historicalName}`));
  }
});

test('蒂华纳2012开幕赛冠军录入，未入库球队名次不替代', () => {
  assert.equal(edition('2012 Apertura').standings[0].clubName, '蒂华纳');
  assert.equal(edition('1943-44').standings.length, 0);
  assert.ok(edition('1943-44').remark?.includes('阿斯图里亚斯'));
  const partial = edition('1993-94');
  assert.equal(partial.standings.length, 1);
  assert.equal(partial.standings[0].placement, CompetitionStandingPlacement.RUNNER_UP);
  assert.equal(partial.standings[0].clubName, '桑托斯拉古纳');
});

test('两个短赛按跨年周期分摊，不按相同自然年误分组', () => {
  for (const [first, second] of [
    ['1969-70', '1970 México'],
    ['1985 Prode', '1986 México'],
    ['1996 Invierno', '1997 Verano'],
    ['2020 Guard1anes', '2021 Guard1anes'],
    ['2025 Apertura', '2026 Clausura']
  ]) {
    assert.equal(edition(first).championShare, 2);
    assert.equal(edition(second).championShare, 2);
    assert.equal(edition(first).championGroupKey, edition(second).championGroupKey);
  }
  assert.notEqual(
    edition('2024 Clausura').championGroupKey,
    edition('2024 Apertura').championGroupKey
  );
  assert.equal(edition('1995-96').championShare, null);
});

test('取消或未完赛不生成荣誉，年度周期分摊不依赖缺失俱乐部', () => {
  assert.ok(!MEXICO_LIGA_MX_PATCHES.some((item) => item.name === '2020 Clausura'));
  assert.ok(!MEXICO_LIGA_MX_PATCHES.some((item) => item.name === '2026 Apertura'));
  assert.equal(edition('2019 Apertura').championShare, null);
  const groups = new Map<string, number>();
  for (const item of MEXICO_LIGA_MX_PATCHES) {
    if (item.championGroupKey) {
      groups.set(item.championGroupKey, (groups.get(item.championGroupKey) ?? 0) + 1);
    }
  }
  for (const item of MEXICO_LIGA_MX_PATCHES) {
    if (item.championGroupKey) assert.equal(item.championShare, groups.get(item.championGroupKey));
  }
});

test('每届保留与展示名称一致的赛季外链', () => {
  assert.ok(MEXICO_LIGA_MX_PATCHES.every((item) => item.season === item.name && item.externalUrl));
  assert.ok(edition('1985 Prode').externalUrl?.endsWith('#Torneo_Prode_1985'));
  assert.ok(edition('1986 México').externalUrl?.endsWith('#Torneo_M%C3%A9xico_1986'));
  assert.ok(edition('2012 Apertura').externalUrl?.includes('2012%E2%80%9313_Liga_MX_season'));
  assert.ok(edition('2021 Guard1anes').externalUrl?.endsWith('#Torneo_Guard1anes_2021'));
});
