import assert from 'node:assert/strict';
import test from 'node:test';
import { JAPAN_JSL_DIVISION_1_PATCHES as jsl1 } from '../src/scripts/data/competition-results/club/domestic/japan-jsl-division-1.js';
import { JAPAN_JSL_DIVISION_2_PATCHES as jsl2 } from '../src/scripts/data/competition-results/club/domestic/japan-jsl-division-2.js';
import { JAPAN_OLD_JFL_PATCHES as jfl } from '../src/scripts/data/competition-results/club/domestic/japan-old-jfl.js';
import { JAPAN_JSL_CUP_PATCHES as cup } from '../src/scripts/data/competition-results/club/domestic/japan-jsl-cup.js';
import { JAPAN_HISTORICAL_CLUBS as clubs } from '../src/scripts/data/competition-results/club/domestic/japan-historical-shared.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const groups = [jsl1, jsl2, jfl, cup];
const edition = (rows: typeof jsl1, name: string) => rows.find((row) => row.name === name)!;
const podium = (rows: typeof jsl1, name: string) =>
  edition(rows, name).standings.map((row) => row.clubName);
const seasonsFor = (rows: typeof jsl1, name: string, placement: string) =>
  rows
    .filter((row) =>
      row.standings.some(
        (standing) => standing.clubName === name && standing.placement === placement
      )
    )
    .map((row) => row.name);

test('四项历史赛事70届169条只关联库内20队，不混入现代赛事或1973特别杯', () => {
  assert.deepEqual(
    groups.map((rows) => [rows.length, rows.flatMap((row) => row.standings).length]),
    [
      [27, 72],
      [20, 50],
      [7, 19],
      [16, 28]
    ]
  );
  const all = groups.flat();
  assert.equal(new Set(all.map((row) => `${row.competitionCode}:${row.name}`)).size, 70);
  assert.equal(new Set(all.flatMap((row) => row.standings.map((r) => r.clubName))).size, 20);
  for (const row of all) {
    assert.ok(row.externalUrl && row.remark);
    assert.equal(row.championGroupKey, null);
    for (const standing of row.standings)
      assert.ok(clubs.some((club) => club.name === standing.clubName));
  }
  assert.equal(edition(cup, '1973'), undefined);
  assert.equal(edition(cup, '1992'), undefined);
  assert.equal(edition(jfl, '1999'), undefined);
});

test('柏太阳神13条：五季联赛第三、两项次级亚军及1980杯赛亚军', () => {
  assert.deepEqual(seasonsFor(jsl1, '柏太阳神', 'CHAMPION'), ['1972']);
  assert.deepEqual(seasonsFor(jsl1, '柏太阳神', 'RUNNER_UP'), ['1973']);
  assert.deepEqual(seasonsFor(jsl1, '柏太阳神', 'THIRD_PLACE'), [
    '1970',
    '1974',
    '1975',
    '1977',
    '1979'
  ]);
  assert.deepEqual(seasonsFor(jsl2, '柏太阳神', 'CHAMPION'), ['1990-91']);
  assert.deepEqual(seasonsFor(jsl2, '柏太阳神', 'RUNNER_UP'), ['1988-89']);
  assert.deepEqual(seasonsFor(jfl, '柏太阳神', 'RUNNER_UP'), ['1992', '1994']);
  assert.deepEqual(seasonsFor(cup, '柏太阳神', 'CHAMPION'), ['1976']);
  assert.deepEqual(seasonsFor(cup, '柏太阳神', 'RUNNER_UP'), ['1980']);
  assert.equal(
    groups
      .flat()
      .flatMap((row) => row.standings)
      .filter((row) => row.clubName === '柏太阳神').length,
    13
  );
});

test('1982旧JSL汇总错位不能误把日立记亚军，古河季军不可漏记', () => {
  assert.deepEqual(podium(jsl1, '1982'), ['浦和红钻', '大阪樱花', '千叶市原']);
  assert.deepEqual(podium(jsl1, '1988-89'), ['横滨水手', '横滨飞翼', '磐田喜悦']);
  assert.equal(
    edition(jsl1, '1989-90').standings.find((row) => row.placement === 'THIRD_PLACE')?.clubName,
    '横滨飞翼'
  );
});

test('两级跨年时间不同，后期上位联赛而非前期分区榜决定最终前三', () => {
  assert.equal(edition(jsl1, '1985-86').year, 1986);
  assert.equal(edition(jsl1, '1985'), undefined);
  assert.equal(edition(jsl2, '1985').year, 1985);
  assert.equal(edition(jsl2, '1985-86'), undefined);
  assert.deepEqual(podium(jsl2, '1985'), ['大阪钢巴', '广岛三箭', '北海道札幌冈萨多']);
  assert.deepEqual(podium(jsl2, '1986-87'), ['鹿岛鹿角', '名古屋鲸鱼']);
  assert.deepEqual(podium(jsl2, '1987-88'), ['横滨飞翼', '大阪钢巴', '北海道札幌冈萨多']);
  assert.deepEqual(podium(jsl2, '1988-89'), ['北海道札幌冈萨多', '柏太阳神']);
  assert.deepEqual(podium(jsl2, '1991-92'), ['湘南比马', '鹿岛鹿角', '大阪樱花']);
});

test('1981并列冠军不造亚军；冠军次数各一次，冠军分折半', () => {
  const shared = edition(cup, '1981');
  assert.equal(shared.championShare, 2);
  assert.equal(shared.standingMode, 'FINAL_ONLY');
  assert.deepEqual(
    shared.standings.map((row) => [row.placement, row.clubName, row.standingOrder]),
    [
      ['CHAMPION', '浦和红钻', 1],
      ['CHAMPION', '北海道札幌冈萨多', 2]
    ]
  );
  assert.equal(
    cup.flatMap((row) => row.standings).some((row) => row.placement === 'THIRD_PLACE'),
    false
  );
  assert.deepEqual(seasonsFor(cup, '大阪樱花', 'CHAMPION'), ['1983', '1984']);
  assert.deepEqual(seasonsFor(cup, '湘南比马', 'CHAMPION'), []);
});

test('旧JFL只取全国第二级，球队升级不能替换冠军，库外季军保留备注', () => {
  assert.deepEqual(podium(jfl, '1992'), ['磐田喜悦', '柏太阳神', '湘南比马']);
  assert.deepEqual(podium(jfl, '1993'), ['湘南比马', '磐田喜悦', '北海道札幌冈萨多']);
  assert.deepEqual(podium(jfl, '1994'), ['大阪樱花', '柏太阳神', '福冈黄蜂']);
  assert.deepEqual(podium(jfl, '1996'), ['神户胜利船', 'FC东京']);
  assert.equal(
    edition(jfl, '1996').standings.some((row) => row.placement === 'CHAMPION'),
    false
  );
  assert.deepEqual(podium(jfl, '1998'), ['FC东京', '川崎前锋']);
  assert.match(edition(jfl, '1998').remark!, /库外名次留空：季军Montedio Yamagata/);
});

test('四项赛事均有独立种子入口，前身实体UID不相互混淆', () => {
  for (const key of [
    'japan-jsl-division-1',
    'japan-jsl-division-2',
    'japan-old-jfl',
    'japan-jsl-cup'
  ])
    assert.equal(COMPETITION_SEEDS.filter((seed) => seed.key === key).length, 1);
  assert.equal(clubs.find((club) => club.name === '东京绿茵')?.uid, '1196');
  assert.equal(clubs.find((club) => club.name === '川崎前锋')?.uid, '117296');
  assert.equal(clubs.find((club) => club.name === '横滨飞翼')?.uid, '1197');
  assert.equal(clubs.find((club) => club.name === '横滨水手')?.uid, '1198');
  assert.deepEqual(podium(jsl2, '1972'), ['名古屋鲸鱼', '甲府风林']);
  assert.equal(new Set(clubs.map((club) => club.uid)).size, clubs.length);
});
