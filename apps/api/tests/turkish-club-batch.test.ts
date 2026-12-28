import assert from 'node:assert/strict';
import test from 'node:test';
import {
  TURKISH_ADDITIONAL_CLUB_SEEDS as clubs,
  resolveTurkishClubName as resolve
} from '../src/scripts/data/turkish-club-seeds.js';
import { TURKEY_FIRST_LEAGUE_PATCHES as current } from '../src/scripts/data/competition-results/club/domestic/turkey-first-league.js';
import { TURKEY_SECOND_DIVISION_PATCHES as old } from '../src/scripts/data/competition-results/club/domestic/turkey-second-division.js';
import { TURKEY_PRIME_MINISTERS_CUP_PATCHES as prime } from '../src/scripts/data/competition-results/club/domestic/turkey-prime-ministers-cup.js';
import { BALKANS_CUP_PATCHES as balkans } from '../src/scripts/data/competition-results/club/confederation/balkans-cup.js';

const find = (rows: typeof old, season: string, placement: string, group?: string) =>
  rows
    .find((row) => row.season === season && (!group || row.name?.endsWith(group)))!
    .standings.find((row) => row.placement === placement)?.clubName;

test('23家指定俱乐部的UID、别名和简称保持用户清单，近名球队独立', () => {
  assert.equal(clubs.length, 23);
  assert.equal(new Set(clubs.map((club) => club.uid)).size, 23);
  for (const [uid, name, alias, shortName] of [
    ['1878', '萨姆松体育', undefined, undefined],
    ['130338', '哥兹塔比', '哥兹泰佩', undefined],
    ['450295', '宗古尔达克体育', '祖古尔达克', '宗古尔达克'],
    ['1864', 'MKE安卡拉力量', '安卡拉古库', undefined],
    ['450573', '阿达纳代米尔体育', '阿达纳德米尔体育', '代米尔'],
    ['130345', '梅尔辛伊德曼尤尔杜', undefined, '梅尔辛'],
    ['8481880', '阿辛耶斯堡', '开塞利埃尔吉耶斯体育', undefined]
  ]) {
    const club = clubs.find((row) => row.uid === uid)!;
    assert.ok(club);
    assert.deepEqual([club.name, club.alias, club.shortName], [name, alias, shortName]);
    assert.equal(club.countryName, '土耳其');
    assert.equal(club.confederationCode, 'UEFA');
  }
  for (const name of [
    'Bursaspor B',
    'Gençlerbirliği Oftaşspor',
    'Yeni Malatyaspor',
    'Gaziantep BB',
    '1461 Trabzon'
  ]) {
    assert.ok(!clubs.some((club) => club.name === resolve(name, 2007)));
  }
});

test('开塞利2004年换名按实体沿革，早期二级荣誉和总理杯保留原始名称', () => {
  assert.equal(resolve('Kayserispor', 2004), '阿辛耶斯堡');
  assert.equal(resolve('Erciyesspor', 2004), '开塞利体育');
  assert.equal(resolve('Kayserispor', 2005), '开塞利体育');
  assert.equal(resolve('Kayseri Erciyesspor', 2005), '阿辛耶斯堡');
  assert.equal(find(old, '1972-73', 'CHAMPION', '红组'), '阿辛耶斯堡');
  assert.equal(find(current, '2003-04', 'RUNNER_UP'), '开塞利体育');
  assert.equal(find(current, '2004-05', 'THIRD_PLACE'), '阿辛耶斯堡');
  assert.equal(find(current, '2012-13', 'CHAMPION'), '阿辛耶斯堡');
  assert.equal(find(current, '2014-15', 'CHAMPION'), '开塞利体育');
  assert.equal(find(prime, '1985', 'RUNNER_UP'), '阿辛耶斯堡');
  assert.match(prime.find((row) => row.season === '1985')!.standings[1].remark!, /开塞利体育/);
});

test('季军取常规终榜，升级附加赛、初始分组和母子球队成绩不混淆', () => {
  assert.equal(find(current, '2006-07', 'CHAMPION'), undefined);
  assert.equal(find(current, '2006-07', 'THIRD_PLACE'), '马拉蒂亚体育');
  assert.equal(find(current, '2007-08', 'THIRD_PLACE'), '萨卡里亚体育');
  assert.equal(find(current, '2008-09', 'THIRD_PLACE'), '博卢体育');
  assert.equal(find(current, '2012-13', 'THIRD_PLACE'), undefined);
  assert.equal(find(current, '2016-17', 'RUNNER_UP'), undefined);
  assert.equal(find(current, '2010-11', 'THIRD_PLACE'), undefined);
  assert.equal(find(current, '2020-21', 'THIRD_PLACE'), '萨姆松体育');
  assert.equal(find(old, '1965-66', 'CHAMPION'), '埃斯基谢希尔体育');
  assert.equal(find(old, '1965-66', 'THIRD_PLACE'), '布尔萨体育');
  assert.equal(find(old, '1988-89', 'CHAMPION', 'B组'), undefined);
  assert.equal(find(balkans, '1975', 'RUNNER_UP'), '埃斯基谢希尔体育');
  assert.equal(find(balkans, '1993-94', 'CHAMPION'), '萨姆松体育');
});
