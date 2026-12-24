import assert from 'node:assert/strict';
import test from 'node:test';
import { MANUAL_CLUB_SEEDS } from '../src/scripts/data/manual-club-seeds.js';
import {
  QATAR_BALKAN_CLUB_SEEDS as clubs,
  QATAR_BALKAN_UID_UPDATES as updates
} from '../src/scripts/data/qatar-balkan-club-seeds.js';
import { QATAR_BALKAN_CLUB_HONORS as honors } from '../src/scripts/data/qatar-balkan-club-honors.js';

const rows = (name: string, code?: string) =>
  honors.filter((row) => row[3] === name && (!code || row[0] === code));
const podiums = (name: string, code: string) => rows(name, code).map((row) => [row[1], row[2]]);

test('20个实体唯一，六队正式UID替换临时值且保留实体导入键', () => {
  assert.equal(clubs.length, 20);
  assert.equal(new Set(clubs.map((row) => row.uid)).size, 20);
  assert.equal(new Set(clubs.map((row) => row.name)).size, 20);
  for (const definition of [...clubs, ...updates]) {
    const matches = MANUAL_CLUB_SEEDS.filter(
      (row) => row.name === definition.name || row.uid === definition.uid
    );
    assert.equal(matches.length, 1);
    assert.equal(matches[0].uid, definition.uid);
    assert.equal(matches[0].countryName, definition.countryName);
    assert.equal(matches[0].visibleInCatalog, false);
  }
  assert.equal(
    MANUAL_CLUB_SEEDS.find((row) => row.name === '里耶卡')!.importKey,
    'manual-club:hnk-rijeka'
  );
  assert.equal(clubs.find((row) => row.name === '伊斯特拉1961')!.shortName, '伊斯特拉');
  for (const [name, alias] of [
    ['多哈国民', '阿赫利体育'],
    ['阿尔沙马尔', '北部区体育'],
    ['沙哈尼亚', '沙赫尼亚'],
    ['多哈阿拉伯人', '阿尔阿拉比'],
    ['施巴利亚', '希巴利亚'],
    ['NK瓦拉日丁', '瓦尔特克斯']
  ])
    assert.ok(clubs.find((row) => row.name === name)!.alias?.includes(alias));
});

test('历史瓦拉日丁、HNK与ND戈里察分别归属，不继承新队或同城队奖杯', () => {
  assert.equal(clubs.find((row) => row.uid === '447')!.exists, false);
  assert.equal(rows('NK瓦拉日丁').length, 10);
  assert.deepEqual(podiums('NK瓦拉日丁', 'CROATIAN_FIRST_FOOTBALL_LEAGUE'), [
    ['1995-96', 'THIRD_PLACE'],
    ['2002-03', 'THIRD_PLACE'],
    ['2005-06', 'THIRD_PLACE']
  ]);
  assert.equal(rows('NK瓦拉日丁', 'CROATIAN_SECOND_FOOTBALL_LEAGUE').length, 0);
  assert.equal(clubs.find((row) => row.uid === '1627')!.countryName, '斯洛文尼亚');
  assert.equal(clubs.find((row) => row.uid === '24013516')!.countryName, '克罗地亚');
  assert.equal(rows('戈里察').length, 0);
  assert.deepEqual(podiums('HNK戈里察', 'CROATIAN_SECOND_FOOTBALL_LEAGUE'), [
    ['2010-11', 'CHAMPION'],
    ['2014-15', 'THIRD_PLACE'],
    ['2016-17', 'RUNNER_UP'],
    ['2017-18', 'CHAMPION']
  ]);
  assert.equal(
    podiums('伊斯特拉1961', 'CROATIAN_SECOND_FOOTBALL_LEAGUE').find(
      ([season]) => season === '2001-02 南区'
    )?.[1],
    'RUNNER_UP'
  );
  assert.ok(
    !rows('伊斯特拉1961').some((row) => row[1].startsWith('1997') || row[1].startsWith('1998'))
  );
});

test('卡塔尔只取最终排名，不把升级资格或阶段榜当成冠军，亚冠按1994-95归档', () => {
  const secondary = (name: string, season: string) =>
    podiums(name, 'QATAR_SECOND_DIVISION').find(([s]) => s === season)?.[1];
  assert.equal(secondary('库拉提尔特', '2007-08'), 'RUNNER_UP');
  assert.equal(secondary('多哈国民', '2007-08'), 'THIRD_PLACE');
  assert.equal(secondary('多哈国民', '2008-09'), 'RUNNER_UP');
  assert.equal(secondary('阿尔沙马尔', '2008-09'), 'THIRD_PLACE');
  assert.equal(secondary('乌姆沙拉尔', '1999-00'), 'CHAMPION');
  assert.equal(secondary('沙哈尼亚', '1984-85'), undefined);
  assert.deepEqual(podiums('多哈阿拉伯人', 'AFC_CHAMPIONS_LEAGUE_ELITE'), [
    ['1994-95', 'RUNNER_UP']
  ]);
  assert.equal(
    podiums('加拉法', 'QATAR_EMIR_CUP').find(([season]) => season === '2025-26')?.[1],
    'CHAMPION'
  );
});

test('240个补录名次均有明确来源和名单内实体，杯赛不凭半决赛授季军', () => {
  assert.equal(honors.length, 240);
  assert.equal(
    new Set(honors.map(([code, season, placement]) => `${code}/${season}/${placement}`)).size,
    honors.length
  );
  assert.equal(new Set(honors.map(([code]) => code)).size, 12);
  for (const [code, season, placement, name, sourceName, url] of honors) {
    assert.ok(clubs.some((row) => row.name === name));
    assert.ok(sourceName.length > 0);
    assert.ok(url.startsWith('https://'));
    assert.ok(!season.startsWith('2026-27'));
    if (code.includes('CUP')) assert.notEqual(placement, 'THIRD_PLACE');
  }
  assert.deepEqual(podiums('波德戈里察未来', 'YUGOSLAV_CUP'), [
    ['1964-65', 'RUNNER_UP'],
    ['1976-77', 'RUNNER_UP']
  ]);
});
