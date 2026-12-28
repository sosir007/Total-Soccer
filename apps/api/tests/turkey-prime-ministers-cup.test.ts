import assert from 'node:assert/strict';
import test from 'node:test';
import {
  TURKEY_PRIME_MINISTERS_CUP_CLUBS as clubs,
  TURKEY_PRIME_MINISTERS_CUP_PATCHES as editions
} from '../src/scripts/data/competition-results/club/domestic/turkey-prime-ministers-cup.js';

const byYear = (year: number) => editions.find((edition) => edition.year === year)!;
const placements = ['CHAMPION', 'RUNNER_UP'];
const names = (year: number) =>
  placements.map(
    (placement) =>
      byYear(year).standings.find((row) => row.placement === placement)?.clubName ?? null
  );

test('总理杯35届库内34冠28亚共62条，逐队统计及来源完整', () => {
  assert.equal(editions.length, 35);
  assert.equal(new Set(editions.map((edition) => edition.name)).size, 35);
  assert.equal(clubs.length, 27);
  const rows = editions.flatMap((edition) => edition.standings);
  assert.equal(rows.length, 62);
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [34, 28]
  );
  for (const [name, counts] of [
    ['费内巴切', [8, 7]],
    ['贝西克塔斯', [6, 2]],
    ['特拉布宗体育', [5, 6]],
    ['加拉塔萨雷', [5, 2]]
  ] as const) {
    assert.deepEqual(
      placements.map(
        (placement) =>
          rows.filter((row) => row.clubName === name && row.placement === placement).length
      ),
      counts,
      name
    );
  }
  for (const edition of editions) {
    assert.equal(edition.name, String(edition.year));
    assert.equal(edition.season, String(edition.year));
    assert.equal(edition.quantity, 2);
    assert.equal(edition.standingMode, 'FINAL_ONLY');
    assert.equal(edition.championShare, null);
    assert.equal(edition.championGroupKey, null);
    assert.ok(edition.externalUrl?.startsWith('https://www.rsssf.org/tablest/'));
    assert.equal(
      new Set(edition.standings.map((row) => row.placement)).size,
      edition.standings.length
    );
    for (const row of edition.standings) {
      assert.ok(placements.includes(row.placement));
      assert.ok(clubs.some((club) => club.name === row.clubName));
    }
  }
});

test('三阶段统一，停办届次和独立阿塔图尔克杯不混入', () => {
  assert.deepEqual(
    editions.map((edition) => edition.year),
    [
      1944,
      1945,
      1946,
      1947,
      1950,
      ...Array.from({ length: 16 }, (_, index) => 1966 + index),
      ...Array.from({ length: 14 }, (_, index) => 1985 + index)
    ]
  );
  assert.ok(byYear(1944).remark?.includes('Millî Küme'));
  assert.ok(byYear(1966).remark?.includes('第二级别联赛'));
  assert.ok(byYear(1971).remark?.includes('存在递补及资格例外'));
  assert.equal(byYear(2000), undefined);
  assert.deepEqual(names(1998), ['费内巴切', '特拉布宗体育']);
  assert.ok(byYear(1944).externalUrl?.endsWith('tur44.html#pmc'));
});

test('库外球队不错误映射，争议点球比分不影响最终冠亚军', () => {
  assert.deepEqual(names(1966), ['埃斯基谢希尔体育', null]);
  assert.ok(byYear(1966).remark?.includes('Trabzon İdman Ocağı'));
  assert.ok(byYear(1966).remark?.includes('不自动映射'));
  assert.deepEqual(names(1969), ['MKE安卡拉力量', null]);
  assert.ok(byYear(1969).remark?.includes('3-0（弃赛判胜）'));
  assert.ok(byYear(1978).remark?.includes('亚军阿达纳德米尔体育'));
  assert.ok(byYear(1981).remark?.includes('亚军阿达纳体育'));
  assert.deepEqual(names(1976), ['特拉布宗体育', '费内巴切']);
  assert.deepEqual(names(1987), ['埃斯基谢希尔体育', '贝西克塔斯']);
  assert.deepEqual(names(1995), ['加拉塔萨雷', '费内巴切']);
  for (const year of [1976, 1987, 1995]) {
    assert.ok(byYear(year).remark?.includes('点球获胜'));
    assert.ok(byYear(year).remark?.includes('暂不写死点球比分'));
  }
  assert.ok(!clubs.some((club) => club.uid === '130343'));
});
