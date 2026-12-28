import assert from 'node:assert/strict';
import test from 'node:test';
import {
  TURKEY_CUP_CLUBS as clubs,
  TURKEY_CUP_PATCHES as editions
} from '../src/scripts/data/competition-results/club/domestic/turkey-cup.js';

const bySeason = (season: string) => editions.find((edition) => edition.season === season)!;
const placements = ['CHAMPION', 'RUNNER_UP'];
const names = (season: string) =>
  placements.map(
    (placement) =>
      bySeason(season).standings.find((row) => row.placement === placement)?.clubName ?? null
  );

test('土耳其杯64届库内64冠64亚共128条，逐队次数完整', () => {
  assert.equal(editions.length, 64);
  assert.equal(new Set(editions.map((edition) => edition.name)).size, 64);
  assert.equal(clubs.length, 28);
  const rows = editions.flatMap((edition) => edition.standings);
  assert.equal(rows.length, 128);
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [64, 64]
  );
  for (const [name, counts] of [
    ['加拉塔萨雷', [19, 5]],
    ['贝西克塔斯', [11, 6]],
    ['特拉布宗体育', [10, 8]],
    ['费内巴切', [7, 11]],
    ['伊斯坦布尔巴萨克赛尔', [0, 3]]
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
  editions.forEach((edition, index) => {
    assert.equal(edition.year, 1963 + index);
    assert.equal(edition.name, edition.season);
    assert.equal(edition.quantity, null);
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
  });
  assert.equal(bySeason('1957-58'), undefined);
  assert.equal(bySeason('2026-27'), undefined);
});

test('早期维基错位说明不转移冠军，新增球队关联且保留历史结果', () => {
  assert.deepEqual(names('1962-63'), ['加拉塔萨雷', '费内巴切']);
  assert.deepEqual(names('1963-64'), ['加拉塔萨雷', '阿尔泰']);
  assert.ok(bySeason('1963-64').remark?.includes('未参加次回合'));
  assert.deepEqual(names('1965-66'), ['加拉塔萨雷', '贝西克塔斯']);
  assert.deepEqual(names('1966-67'), ['阿尔泰', '哥兹塔比']);
  assert.ok(bySeason('1966-67').remark?.includes('冠军阿尔泰，亚军哥兹塔比'));
  assert.ok(bySeason('1966-67').remark?.includes('2-2'));
  assert.ok(bySeason('1966-67').remark?.includes('掷硬币'));
  assert.equal(bySeason('1999-2000').year, 2000);
  assert.ok(bySeason('1962-63').externalUrl?.endsWith('turkcuphistfull.html#63'));
  assert.ok(bySeason('1987-88').externalUrl?.endsWith('tur88.html'));
  assert.ok(bySeason('1996-97').externalUrl?.endsWith('turkcup97.html'));
  assert.ok(bySeason('2008-09').externalUrl?.endsWith('turkcup09.html'));
  assert.ok(bySeason('2009-10').externalUrl?.endsWith('tur2010.html#kupasi'));
});

test('市政体育沿用现有巴萨克赛尔，最近赛季采用最终决赛结果', () => {
  const runners = editions.filter((edition) =>
    edition.standings.some((row) => row.clubName === '伊斯坦布尔巴萨克赛尔')
  );
  assert.deepEqual(
    runners.map((edition) => edition.season),
    ['2010-11', '2016-17', '2022-23']
  );
  assert.deepEqual(names('2010-11'), ['贝西克塔斯', '伊斯坦布尔巴萨克赛尔']);
  assert.ok(bySeason('2010-11').standings[1].remark?.includes('İstanbul BB SK'));
  assert.ok(bySeason('2010-11').standings[1].remark?.includes('130343'));
  assert.deepEqual(names('2023-24'), ['贝西克塔斯', '特拉布宗体育']);
  assert.deepEqual(names('2024-25'), ['加拉塔萨雷', '特拉布宗体育']);
  assert.deepEqual(names('2025-26'), ['特拉布宗体育', '科尼亚体育']);
  assert.ok(bySeason('2025-26').remark?.includes('2-1科尼亚体育'));
});
