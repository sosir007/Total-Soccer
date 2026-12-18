import assert from 'node:assert/strict';
import test from 'node:test';
import {
  SERBIA_MONTENEGRO_CUP_PATCHES as editions,
  SERBIA_MONTENEGRO_CUP_EXPECTED_COUNTS as counts
} from '../src/scripts/data/competition-results/club/domestic/serbia-montenegro-cup.js';
import { YUGOSLAV_CUP_PATCHES } from '../src/scripts/data/competition-results/club/domestic/yugoslav-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (season: string) => editions.find((row) => row.name === season)!;
const seasons = (club: string, placement: string) =>
  editions
    .filter((row) =>
      row.standings.some(
        (standing) => standing.clubName === club && standing.placement === placement
      )
    )
    .map((row) => row.name);

test('塞黑杯连续14届，不与南斯拉夫杯末届和现代两国杯赛重复', () => {
  assert.equal(editions.length, 14);
  assert.equal(new Set(editions.map((row) => row.name)).size, 14);
  assert.equal(editions[0].name, '1992-93');
  assert.equal(editions.at(-1)?.name, '2005-06');
  assert.equal(edition('1991-92'), undefined);
  assert.equal(edition('2006-07'), undefined);
  assert.ok(
    !editions.some((row) =>
      YUGOSLAV_CUP_PATCHES.some((predecessor) => predecessor.name === row.name)
    )
  );
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'serbia-montenegro-cup').length, 1);
});

test('源表首队不等于冠军，两回合及点球判定正确', () => {
  assert.equal(edition('1992-93').standings[0].clubName, '贝尔格莱德红星');
  assert.match(edition('1992-93').remark!, /红星点球5-4胜/);
  assert.equal(edition('1993-94').standings[0].clubName, '贝尔格莱德游击');
  assert.match(edition('1993-94').remark!, /总比分9-3胜/);
  assert.deepEqual(
    edition('1996-97').standings.map((row) => row.clubName),
    ['贝尔格莱德红星', '伏伊伏丁那']
  );
  assert.deepEqual(
    edition('1997-98').standings.map((row) => row.clubName),
    ['贝尔格莱德游击', '奥比利奇']
  );
});

test('红星九冠三亚、游击三冠三亚及另外两队亚军年份逐项准确', () => {
  assert.deepEqual(seasons('贝尔格莱德红星', 'CHAMPION'), [
    '1992-93',
    '1994-95',
    '1995-96',
    '1996-97',
    '1998-99',
    '1999-00',
    '2001-02',
    '2003-04',
    '2005-06'
  ]);
  assert.deepEqual(seasons('贝尔格莱德红星', 'RUNNER_UP'), ['2000-01', '2002-03', '2004-05']);
  assert.deepEqual(seasons('贝尔格莱德游击', 'CHAMPION'), ['1993-94', '1997-98', '2000-01']);
  assert.deepEqual(seasons('贝尔格莱德游击', 'RUNNER_UP'), ['1992-93', '1995-96', '1998-99']);
  assert.deepEqual(seasons('奥比利奇', 'RUNNER_UP'), ['1994-95', '1997-98']);
  assert.deepEqual(seasons('伏伊伏丁那', 'RUNNER_UP'), ['1996-97']);
});

test('六家库外球队七个名次留空，国名变更不拆出重复赛季', () => {
  const rows = editions.flatMap((row) => row.standings);
  assert.equal(28 - rows.length, 7);
  for (const season of ['2002-03', '2004-05'])
    assert.ok(!edition(season).standings.some((row) => row.placement === 'CHAMPION'));
  assert.match(edition('2002-03').remark!, /冠军斯梅代雷沃（Sartid）/);
  assert.match(edition('2004-05').remark!, /冠军热莱兹尼克/);
  assert.match(edition('1993-94').remark!, /亚军苏博蒂察斯巴达克/);
  assert.match(edition('2002-03').remark!, /2003年2月国家更名.*不另建重复届次/);
  assert.equal(edition('2002-03').year, 2003);
  assert.match(edition('1998-99').remark!, /决赛红星4-2/);
});

test('四队21条、12冠9亚合计24.75分，不推定季殿军或分摊', () => {
  const rows = editions.flatMap((row) => row.standings);
  assert.equal(rows.length, 21);
  assert.deepEqual(
    ['CHAMPION', 'RUNNER_UP'].map(
      (placement) => rows.filter((row) => row.placement === placement).length
    ),
    [12, 9]
  );
  assert.deepEqual(
    Object.fromEntries(
      Object.keys(counts).map((club) => [
        club,
        ['CHAMPION', 'RUNNER_UP'].map(
          (placement) =>
            rows.filter((row) => row.clubName === club && row.placement === placement).length
        )
      ])
    ),
    counts
  );
  assert.equal(
    rows.reduce((sum, row) => sum + (row.placement === 'CHAMPION' ? 1.5 : 0.75), 0),
    24.75
  );
  for (const row of editions) {
    assert.equal(row.year, Number(row.name.slice(0, 4)) + 1);
    assert.equal(row.standingMode, 'FINAL_ONLY');
    assert.equal(row.quantity, null);
    assert.equal(row.championGroupKey, null);
    assert.equal(row.championShare, null);
    assert.ok(row.externalUrl);
  }
});
