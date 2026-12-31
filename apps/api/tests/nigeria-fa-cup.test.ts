import assert from 'node:assert/strict';
import test from 'node:test';
import {
  NIGERIA_FA_CUP_CODE as code,
  NIGERIA_FA_CUP_FINALS as finals,
  NIGERIA_FA_CUP_PATCHES as patches,
  NIGERIA_FA_CUP_PROFILE as profile,
  NIGERIA_FA_CUP_EXPECTED_COUNTS as counts,
  NIGERIA_FA_CUP_EXPECTED_SCORES as scores
} from '../src/scripts/data/competition-results/club/domestic/nigeria-fa-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (year: number) => patches.find((row) => row.year === year)!;
const years = (clubName: string, placement: string) =>
  patches
    .filter((row) =>
      row.standings.some(
        (standing) => standing.clubName === clubName && standing.placement === placement
      )
    )
    .map((row) => row.year);

test('1945全国杯赛起79届，地区前身、停办中止及未来赛季不混入', () => {
  const expectedYears = Array.from({ length: 82 }, (_, i) => 1945 + i).filter(
    (year) => ![1973, 2020, 2022].includes(year)
  );
  assert.deepEqual(
    finals.map((row) => row[0]),
    expectedYears
  );
  assert.deepEqual(
    patches.map((row) => row.year),
    expectedYears
  );
  assert.equal(new Set(patches.map((row) => row.name)).size, 79);
  for (const year of [1942, 1943, 1944, 1973, 2020, 2022, 2027])
    assert.equal(edition(year), undefined);
  assert.equal(patches.filter((row) => row.year === 1945).length, 1);
  assert.equal(finals[0][1], 'Marine');
  assert.match(edition(1945).remark!, /Governor’s Cup.*不合并/);
  assert.deepEqual(
    [
      profile.targetType,
      profile.scopeType,
      profile.category,
      profile.level,
      profile.format,
      profile.lifecycleStatus
    ],
    ['CLUB', 'COUNTRY', '国内', '一级', '杯赛', 'CURRENT']
  );
  assert.ok(
    patches.every(
      (row) =>
        row.competitionCode === code &&
        row.standingMode === 'FINAL_ONLY' &&
        row.includeInStats &&
        row.championShare === null &&
        row.championGroupKey === null
    )
  );
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'nigeria-fa-cup').length, 1);
});

test('依逐年决赛记录流浪者6冠8亚、安耶巴4冠2亚、布里奇2冠1亚', () => {
  assert.deepEqual(years('埃努古流浪者', 'CHAMPION'), [1974, 1975, 1976, 1981, 1983, 2018]);
  assert.deepEqual(
    years('埃努古流浪者', 'RUNNER_UP'),
    [1971, 1978, 1987, 1990, 2000, 2004, 2007, 2023]
  );
  assert.deepEqual(years('安耶巴国际', 'CHAMPION'), [2005, 2009, 2013, 2014]);
  assert.deepEqual(years('安耶巴国际', 'RUNNER_UP'), [2010, 2011]);
  assert.deepEqual(years('布里奇', 'CHAMPION'), [1996, 2002]);
  assert.deepEqual(years('布里奇', 'RUNNER_UP'), [1994]);
  assert.match(edition(2023).remark!, /第八次.*汇总仍列七亚/);
  assert.match(edition(1996).standings[0].remark!, /Julius Berger.*同一实体/);
});

test('仅关联库内三队12冠11亚23条26.25分，库外名次保留来源', () => {
  const rows = patches.flatMap((row) => row.standings);
  assert.equal(rows.length, 23);
  assert.equal(new Set(rows.map((row) => row.clubName)).size, 3);
  assert.equal(finals.length * 2 - rows.length, 135);
  assert.deepEqual(
    ['CHAMPION', 'RUNNER_UP'].map((p) => rows.filter((row) => row.placement === p).length),
    [12, 11]
  );
  for (const club of Object.keys(counts)) {
    const actual = ['CHAMPION', 'RUNNER_UP'].map(
      (p) => rows.filter((row) => row.clubName === club && row.placement === p).length
    );
    assert.deepEqual(actual, counts[club]);
    assert.equal(actual[0] * 1.5 + actual[1] * 0.75, scores[club]);
  }
  assert.equal(
    Object.values(scores).reduce((a, b) => a + b, 0),
    26.25
  );
  assert.equal(edition(2026).standings.length, 0);
  assert.match(edition(2026).remark!, /El-Kanemi Warriors.*Ikorodu City.*1-0/);
  assert.equal(edition(2026).quantity, 70);
  assert.ok(patches.filter((row) => row.year !== 2026).every((row) => row.quantity === null));
});

test('重赛、判胜及点球只记最终胜者，保留来源比分分歧', () => {
  assert.match(edition(1972).remark!, /首场2-2.*重赛3-2.*只计一次/);
  assert.match(edition(1977).remark!, /判定2-0.*退场/);
  assert.match(edition(2018).remark!, /点球4-2.*主表写4-3/);
  assert.equal(edition(2018).standings.length, 1);
  assert.equal(edition(2018).standings[0].placement, 'CHAMPION');
  assert.match(edition(1963).remark!, /归属存在分歧/);
  assert.ok(
    patches.every((row) => row.standings.every((standing) => standing.standingOrder === 0))
  );
});
