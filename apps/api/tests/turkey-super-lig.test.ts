import assert from 'node:assert/strict';
import test from 'node:test';
import {
  TURKEY_SUPER_LIG_CLUBS as clubs,
  TURKEY_SUPER_LIG_PATCHES as editions
} from '../src/scripts/data/competition-results/club/domestic/turkey-super-lig.js';
import { MANUAL_CLUB_SEEDS } from '../src/scripts/data/manual-club-seeds.js';

const bySeason = (season: string) => editions.find((edition) => edition.season === season)!;
const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];
const names = (season: string) =>
  placements.map(
    (placement) =>
      bySeason(season).standings.find((row) => row.placement === placement)?.clubName ?? null
  );

test('土超68届，库内68冠68亚67季共203条，逐队统计及外链完整', () => {
  assert.equal(editions.length, 68);
  assert.equal(new Set(editions.map((edition) => edition.name)).size, 68);
  assert.equal(clubs.length, 28);
  const rows = editions.flatMap((edition) => edition.standings);
  assert.equal(rows.length, 203);
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [68, 68, 67]
  );
  for (const [name, counts] of [
    ['加拉塔萨雷', [26, 11, 16]],
    ['费内巴切', [19, 27, 8]],
    ['贝西克塔斯', [14, 14, 14]],
    ['特拉布宗体育', [7, 9, 10]],
    ['伊斯坦布尔巴萨克赛尔', [1, 2, 1]]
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
    assert.equal(edition.year, 1959 + index);
    assert.equal(edition.name, edition.season);
    assert.equal(edition.championShare, null);
    assert.equal(edition.championGroupKey, null);
    assert.equal(edition.standingMode, index ? 'LEAGUE_TOP_THREE' : 'FINAL_ONLY');
    assert.ok(edition.externalUrl?.startsWith('https://en.wikipedia.org/wiki/'));
    assert.equal(
      new Set(edition.standings.map((row) => row.placement)).size,
      edition.standings.length
    );
    for (const row of edition.standings)
      assert.ok(clubs.some((club) => club.name === row.clubName));
  });
});

test('首届无全国季军，早期联合会杯不混入；各阶段名称对应赛季外链', () => {
  assert.deepEqual(names('1959'), ['费内巴切', '加拉塔萨雷', null]);
  assert.equal(bySeason('1957-58'), undefined);
  assert.equal(bySeason('2026-27'), undefined);
  assert.equal(bySeason('1962-63').quantity, 22);
  assert.equal(bySeason('2011-12').quantity, 18);
  assert.equal(bySeason('2020-21').quantity, 21);
  assert.ok(bySeason('1962-63').externalUrl?.endsWith('_Turkish_National_League'));
  assert.ok(bySeason('1963-64').externalUrl?.endsWith('_1.Lig'));
  assert.ok(bySeason('2000-01').externalUrl?.endsWith('_1.Lig'));
  assert.ok(bySeason('2001-02').externalUrl?.endsWith('_S%C3%BCper_Lig'));
  assert.ok(bySeason('1999-2000').externalUrl?.includes('1999%E2%80%932000'));
});

test('最终名次不重复阶段荣誉，库外名次留空并保留原名', () => {
  assert.deepEqual(names('2009-10'), ['布尔萨体育', '费内巴切', '加拉塔萨雷']);
  assert.ok(bySeason('2009-10').remark?.includes('冠军布尔萨体育'));
  assert.deepEqual(names('2010-11'), ['费内巴切', '特拉布宗体育', '布尔萨体育']);
  assert.deepEqual(names('2011-12'), ['加拉塔萨雷', '费内巴切', '特拉布宗体育']);
  assert.deepEqual(names('2025-26'), ['加拉塔萨雷', '费内巴切', '特拉布宗体育']);
  assert.ok(bySeason('2025-26').remark?.includes('77'));
  const besiktas = MANUAL_CLUB_SEEDS.find((club) => club.uid === '1866');
  assert.equal(besiktas?.name, '贝西克塔斯');
  assert.equal(besiktas?.englishName, 'Beşiktaş JK');
  assert.equal(besiktas?.countryName, '土耳其');
  assert.equal(besiktas?.visibleInCatalog, false);
});
