import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ALGERIA_LIGUE_1_CLUBS as clubs,
  ALGERIA_LIGUE_1_PATCHES as editions,
  ALGERIA_LIGUE_1_EXPECTED_COUNTS as counts
} from '../src/scripts/data/competition-results/club/domestic/algeria-ligue-1.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (season: string) => editions.find((row) => row.name === season)!;
const podium = (season: string) =>
  edition(season).standings.map((row) => [row.placement, row.clubName]);

test('独立后64个全国赛季连续，2010年职业化不拆赛事，未完赛季不录', () => {
  assert.equal(editions.length, 64);
  assert.deepEqual(
    editions.map((row) => row.year),
    Array.from({ length: 64 }, (_, index) => 1963 + index)
  );
  assert.equal(edition('1961-62'), undefined);
  assert.equal(edition('2026-27'), undefined);
  assert.match(edition('2009-10').externalUrl!, /Algerian_Championnat_National$/);
  assert.match(edition('2010-11').externalUrl!, /Algerian_Ligue_Professionnelle_1$/);
  assert.match(edition('1999-00').externalUrl!, /1999%E2%80%932000/);
});

test('早期决赛仅取全国名次，旧USM Annaba不并入库内其他球队', () => {
  assert.deepEqual(podium('1962-63'), [
    ['CHAMPION', 'USM阿尔及尔'],
    ['RUNNER_UP', '阿尔及尔穆卢迪亚']
  ]);
  assert.deepEqual(podium('1963-64'), [['RUNNER_UP', '侯赛因德尔胜利竞技']]);
  assert.match(edition('1963-64').remark!, /不是1984年成立/);
  assert.match(edition('1963-64').remark!, /季军赛1-0/);
});

test('1979-80按用户确认采用英文维基，仅给侯赛因德尔季军并保留来源分歧', () => {
  assert.deepEqual(podium('1979-80'), [
    ['CHAMPION', '卡比利亚'],
    ['RUNNER_UP', '贝鲁扎达'],
    ['THIRD_PLACE', '侯赛因德尔胜利竞技']
  ]);
  assert.match(edition('1979-80').remark!, /按用户确认暂采用英文维基/);
  assert.match(edition('1979-80').remark!, /12胜10平8负.*64分/);
  assert.match(edition('1979-80').remark!, /RSSSF.*MP Oran第三.*保留来源分歧/);
  assert.equal(
    edition('1979-80').standings.some((row) => row.clubName === '奥兰穆卢迪亚'),
    false
  );
  assert.deepEqual(
    editions
      .filter((row) =>
        row.standings.some(
          (standing) =>
            standing.clubName === '侯赛因德尔胜利竞技' && standing.placement === 'THIRD_PLACE'
        )
      )
      .map((row) => row.name),
    ['1973-74', '1976-77', '1979-80', '2002-03', '2003-04', '2017-18']
  );
});

test('1992-93来源冲突仍留空，不随1979-80的用户选择变更', () => {
  assert.equal(
    edition('1992-93').standings.some((row) => row.placement === 'THIRD_PLACE'),
    false
  );
  assert.match(edition('1992-93').remark!, /季军资料冲突/);
  assert.match(edition('1992-93').remark!, /本次季军留空/);
  assert.match(edition('1992-93').remark!, /US Chaouia.*JS Kabylie/);
});

test('分区赛只计决赛结果，未举行的季军赛不造名次，实际点球胜者正常计入', () => {
  assert.equal(edition('1997-98').standingMode, 'FINAL_ONLY');
  assert.deepEqual(podium('1997-98'), [['RUNNER_UP', 'USM阿尔及尔']]);
  assert.match(edition('1997-98').remark!, /双方均未到场未举行/);
  assert.deepEqual(podium('1998-99'), [
    ['CHAMPION', '阿尔及尔穆卢迪亚'],
    ['RUNNER_UP', '卡比利亚'],
    ['THIRD_PLACE', '贝鲁扎达']
  ]);
  assert.match(edition('1998-99').remark!, /点球4-2/);
});

test('同分按相互战绩和疫情按场均积分，不按RSSSF有分歧的行序颠倒亚季军', () => {
  assert.deepEqual(podium('1999-00'), [
    ['CHAMPION', '贝鲁扎达'],
    ['THIRD_PLACE', '奥兰穆卢迪亚']
  ]);
  assert.match(edition('1999-00').remark!, /相互战绩2-0、0-0/);
  assert.deepEqual(podium('2019-20'), [
    ['CHAMPION', '贝鲁扎达'],
    ['RUNNER_UP', '阿尔及尔穆卢迪亚'],
    ['THIRD_PLACE', '塞蒂夫']
  ]);
  assert.match(edition('2019-20').remark!, /最终场均积分/);
});

test('历史改名关联同一实体，七队134条名次和冠军次数交叉核对', () => {
  assert.deepEqual(podium('1977-78'), [
    ['CHAMPION', '阿尔及尔穆卢迪亚'],
    ['RUNNER_UP', '卡比利亚'],
    ['THIRD_PLACE', '塞蒂夫']
  ]);
  assert.deepEqual(podium('1981-82'), [
    ['CHAMPION', '卡比利亚'],
    ['RUNNER_UP', '侯赛因德尔胜利竞技'],
    ['THIRD_PLACE', '塞蒂夫']
  ]);
  assert.deepEqual(podium('2025-26'), [
    ['CHAMPION', '阿尔及尔穆卢迪亚'],
    ['THIRD_PLACE', '贝鲁扎达']
  ]);
  const rows = editions.flatMap((row) => row.standings);
  const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];
  assert.equal(rows.length, 134);
  assert.deepEqual(
    placements.map((p) => rows.filter((row) => row.placement === p).length),
    [55, 43, 36]
  );
  assert.deepEqual(
    Object.fromEntries(
      clubs.map((club) => [
        club.name,
        placements.map(
          (p) => rows.filter((row) => row.clubName === club.name && row.placement === p).length
        )
      ])
    ),
    counts
  );
  assert.deepEqual(
    Object.values(counts).map((row) => row[0]),
    [14, 10, 10, 8, 8, 4, 1]
  );
  assert.equal(
    Math.round(
      rows.reduce(
        (score, row) =>
          score + ({ CHAMPION: 4, RUNNER_UP: 1.6, THIRD_PLACE: 1 }[row.placement] ?? 0),
        0
      ) * 10
    ),
    3248
  );
  for (const row of editions) {
    assert.equal(row.quantity, null);
    assert.equal(row.championShare, null);
    assert.equal(
      new Set(row.standings.map((standing) => standing.placement)).size,
      row.standings.length
    );
    assert.ok(
      row.standings.every((standing) => clubs.some((club) => club.name === standing.clubName))
    );
  }
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'algeria-ligue-1').length, 1);
});
