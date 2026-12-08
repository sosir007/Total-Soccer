import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BELGIUM_PRO_LEAGUE_CLUBS as clubs,
  BELGIUM_PRO_LEAGUE_PATCHES as editions
} from '../src/scripts/data/competition-results/club/domestic/belgium-pro-league.js';

const bySeason = (season: string) => editions.find((edition) => edition.season === season)!;
const clubFor = (season: string, placement: string) =>
  bySeason(season).standings.find((row) => row.placement === placement)?.clubName;

test('比甲统一123个正式届次，仅关联库内九队237条最终前三名，附赛季外链', () => {
  assert.equal(editions.length, 123);
  assert.equal(new Set(editions.map((edition) => edition.name)).size, 123);
  assert.equal(editions.flatMap((edition) => edition.standings).length, 237);
  const names = new Set(clubs.map((club) => club.name));
  assert.equal(names.size, 9);
  for (const [index, edition] of editions.entries()) {
    assert.equal(edition.standingMode, 'LEAGUE_TOP_THREE');
    assert.equal(edition.championShare, null);
    assert.equal(edition.championGroupKey, null);
    assert.equal(edition.year, Number(edition.season!.slice(0, 4)) + 1);
    assert.ok(edition.externalUrl?.startsWith('https://en.wikipedia.org/wiki/'));
    assert.ok(edition.externalUrl?.includes(edition.season!.replace('-', '%E2%80%93')));
    if (index) assert.ok(edition.year! > editions[index - 1].year!);
    for (const row of edition.standings) assert.ok(row.clubName && names.has(row.clubName));
    assert.equal(
      new Set(edition.standings.map((row) => row.placement)).size,
      edition.standings.length
    );
  }
  const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];
  const counts = Object.fromEntries(
    clubs.map((club) => [
      club.name,
      placements.map(
        (placement) =>
          editions.filter((edition) =>
            edition.standings.some(
              (row) => row.clubName === club.name && row.placement === placement
            )
          ).length
      )
    ])
  );
  assert.deepEqual(counts, {
    安德莱赫特: [34, 21, 12],
    布鲁日: [20, 24, 14],
    标准列日: [10, 13, 19],
    安特卫普: [5, 11, 8],
    梅赫伦: [4, 5, 3],
    亨克: [4, 4, 3],
    根特: [1, 3, 9],
    贝弗伦: [2, 0, 0],
    利尔斯: [4, 2, 2]
  });
});

test('早期小组第二不自动记全国第三，2004-05采用名次附加赛最终结果', () => {
  assert.equal(clubFor('1898-99', 'THIRD_PLACE'), undefined);
  assert.equal(clubFor('1899-1900', 'THIRD_PLACE'), undefined);
  assert.equal(bySeason('1898-99').quantity, null);
  assert.equal(clubFor('2004-05', 'THIRD_PLACE'), '亨克');
  assert.ok(bySeason('2004-05').remark?.includes('标准列日第四'));
  assert.equal(
    bySeason('2004-05').standings.some((row) => row.clubName === '标准列日'),
    false
  );
});

test('历史同名与合并前实体不自动归现代球队，停办及非正式届次不建荣誉', () => {
  assert.equal(
    clubs.some((club) => club.uid === '298'),
    false
  );
  assert.equal(clubFor('1959-60', 'THIRD_PLACE'), undefined);
  assert.ok(bySeason('1959-60').remark?.includes('沃特舍伊'));
  assert.ok(bySeason('1925-26').remark?.includes('布鲁塞尔大胆'));
  assert.ok(bySeason('1972-73').remark?.includes('皇家竞技白星'));
  for (const start of [1914, 1915, 1916, 1917, 1918, 1939, 1940, 1944, 2026]) {
    assert.equal(
      editions.some((edition) => edition.year === start + 1),
      false
    );
  }
  for (const season of ['1941-42', '1942-43', '1943-44']) assert.ok(bySeason(season));
});

test('贝弗伦按确认口径合并旧队两冠，保留旧队实体及来源说明', () => {
  assert.equal(clubs.find((club) => club.name === '贝弗伦')?.uid, '539089');
  const rows = editions.flatMap((edition) =>
    edition.standings
      .filter((row) => row.clubName === '贝弗伦')
      .map((row) => [edition.season, row.placement, row.remark])
  );
  assert.deepEqual(
    rows.map(([season, placement]) => [season, placement]),
    [
      ['1978-79', 'CHAMPION'],
      ['1983-84', 'CHAMPION']
    ]
  );
  for (const [season, , remark] of rows) {
    assert.ok(remark?.includes('来源时名：KSK Beveren'));
    assert.ok(remark?.includes('并非同一注册实体'));
    assert.ok(bySeason(season!).remark?.includes('合并统计旧KSK Beveren队史'));
    assert.ok(!bySeason(season!).remark?.includes('库外或未承继名次留空：冠军旧贝弗伦'));
  }
});

test('近年使用最终争冠名次，疫情正式授冠保留，不因附加赛积分减半而折算冠军', () => {
  assert.equal(clubFor('2019-20', 'CHAMPION'), '布鲁日');
  assert.equal(clubFor('2019-20', 'RUNNER_UP'), '根特');
  assert.equal(clubFor('2024-25', 'CHAMPION'), undefined);
  assert.equal(clubFor('2024-25', 'RUNNER_UP'), '布鲁日');
  assert.equal(clubFor('2024-25', 'THIRD_PLACE'), '亨克');
  assert.equal(clubFor('2025-26', 'CHAMPION'), '布鲁日');
});
