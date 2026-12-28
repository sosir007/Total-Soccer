import assert from 'node:assert/strict';
import test from 'node:test';
import {
  TURKEY_SUPER_CUP_CLUBS as clubs,
  TURKEY_SUPER_CUP_PATCHES as editions
} from '../src/scripts/data/competition-results/club/domestic/turkey-super-cup.js';

const byYear = (year: number) => editions.find((edition) => edition.year === year)!;
const placements = ['CHAMPION', 'RUNNER_UP'];
const names = (year: number) =>
  placements.map(
    (placement) =>
      byYear(year).standings.find((row) => row.placement === placement)?.clubName ?? null
  );

test('土超杯52届库内52冠51亚共103条，逐队次数与来源完整', () => {
  assert.equal(editions.length, 52);
  assert.equal(new Set(editions.map((edition) => edition.name)).size, 52);
  assert.equal(clubs.length, 28);
  const rows = editions.flatMap((edition) => edition.standings);
  assert.equal(rows.length, 103);
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [52, 51]
  );
  for (const [name, counts] of [
    ['加拉塔萨雷', [17, 11]],
    ['贝西克塔斯', [10, 12]],
    ['费内巴切', [10, 10]],
    ['特拉布宗体育', [10, 3]],
    ['伊斯坦布尔巴萨克赛尔', [0, 1]]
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
    assert.equal(edition.standingMode, 'FINAL_ONLY');
    assert.equal(edition.championShare, null);
    assert.equal(edition.championGroupKey, null);
    assert.equal(edition.quantity, edition.year === 1968 ? null : edition.year === 2025 ? 4 : 2);
    assert.ok(edition.externalUrl?.startsWith('https://www.tff.org/'));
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

test('直接授冠只有冠军，停办及独立阿塔图尔克杯不生成荣誉', () => {
  assert.deepEqual(names(1968), ['费内巴切', null]);
  assert.equal(byYear(1968).standings.length, 1);
  assert.ok(byYear(1968).remark?.includes('无比赛直接获颁冠军'));
  for (let year = 1999; year <= 2005; year++) assert.equal(byYear(year), undefined);
  assert.equal(byYear(2011), undefined);
  assert.equal(byYear(2026), undefined);
  assert.ok(byYear(1981).remark?.includes('国家元首杯'));
  assert.ok(byYear(1982).remark?.includes('国家元首杯'));
  assert.ok(byYear(1998).remark?.includes('总统杯'));
  assert.deepEqual(names(1970), ['哥兹塔比', '费内巴切']);
  assert.ok(byYear(1970).remark?.includes('冠军哥兹塔比'));
});

test('延期仍按官方届次归档，退赛判罚及四队制不推定季殿军', () => {
  for (const [year, date] of [
    [2020, '2021年1月27日'],
    [2021, '2022年1月5日'],
    [2023, '2024年4月7日'],
    [2025, '2026年1月10日']
  ] as const) {
    assert.equal(byYear(year).name, String(year));
    assert.ok(byYear(year).remark?.includes(date));
  }
  assert.deepEqual(names(2020), ['特拉布宗体育', '伊斯坦布尔巴萨克赛尔']);
  assert.deepEqual(names(2023), ['加拉塔萨雷', '费内巴切']);
  assert.ok(byYear(2023).remark?.includes('判加拉塔萨雷3-0胜'));
  assert.ok(byYear(2023).externalUrl?.endsWith('macID=262506'));
  assert.deepEqual(names(2024), ['贝西克塔斯', '加拉塔萨雷']);
  assert.deepEqual(names(2025), ['费内巴切', '加拉塔萨雷']);
  assert.equal(byYear(2025).standings.length, 2);
  assert.ok(byYear(2025).externalUrl?.endsWith('macID=315426'));
  assert.ok(byYear(2025).remark?.includes('特拉布宗体育、萨姆松体育'));
});
