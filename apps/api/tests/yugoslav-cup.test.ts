import assert from 'node:assert/strict';
import test from 'node:test';
import {
  YUGOSLAV_CUP_PATCHES as editions,
  YUGOSLAV_CUP_EXPECTED_COUNTS as counts
} from '../src/scripts/data/competition-results/club/domestic/yugoslav-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (name: string) => editions.find((row) => row.name === name)!;
const seasons = (club: string, placement: string) =>
  editions
    .filter((row) =>
      row.standings.some(
        (standing) => standing.clubName === club && standing.placement === placement
      )
    )
    .map((row) => row.name);

test('南斯拉夫杯44届包括确认的1991-92过渡届次，战前及塞黑后继独立', () => {
  assert.equal(editions.length, 44);
  assert.equal(new Set(editions.map((row) => row.name)).size, 44);
  assert.equal(editions[0].name, '1947');
  assert.equal(editions.at(-1)?.name, '1991-92');
  for (const name of ['1923', '1946', '1956', '1975', '1992-93'])
    assert.equal(edition(name), undefined);
  assert.deepEqual(
    edition('1991-92').standings.map((row) => [row.placement, row.clubName]),
    [
      ['CHAMPION', '贝尔格莱德游击'],
      ['RUNNER_UP', '贝尔格莱德红星']
    ]
  );
  assert.match(edition('1991-92').remark!, /后继塞黑杯从1992-93起，避免重复/);
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'yugoslav-cup').length, 1);
});

test('1950重赛不作两回合或两次冠军，1973和1974保留原始自然年', () => {
  assert.match(edition('1950').remark!, /重赛红星3-0胜，只计一届；不是两回合/);
  assert.equal(edition('1950').standings.filter((row) => row.placement === 'CHAMPION').length, 1);
  assert.equal(edition('1951').year, 1951);
  assert.match(edition('1951').remark!, /总比分4-0，只计一届/);
  for (const name of ['1973', '1974']) {
    assert.equal(edition(name).season, name);
    assert.equal(edition(name).year, Number(name));
    assert.equal(edition(name).standings[0].clubName, '哈伊杜克斯普利特');
  }
  assert.equal(edition('1974-75'), undefined);
  assert.equal(edition('1956-57').year, 1957);
});

test('游击六冠及波黑两家新增球队、伏伊伏丁那荣誉年份逐项准确', () => {
  assert.deepEqual(seasons('贝尔格莱德游击', 'CHAMPION'), [
    '1947',
    '1952',
    '1954',
    '1956-57',
    '1988-89',
    '1991-92'
  ]);
  assert.deepEqual(seasons('萨拉热窝', 'RUNNER_UP'), ['1966-67', '1982-83']);
  assert.deepEqual(seasons('萨拉热窝铁路工人', 'RUNNER_UP'), ['1980-81']);
  assert.deepEqual(seasons('莫斯塔尔维列兹', 'CHAMPION'), ['1980-81', '1985-86']);
  assert.deepEqual(seasons('伏伊伏丁那', 'RUNNER_UP'), ['1951']);
  assert.deepEqual(seasons('瓦尔达尔', 'CHAMPION'), ['1960-61']);
});

test('库外冠亚军留空，BSK不归游击或红星，不虚构季殿军', () => {
  for (const name of ['1953', '1955', '1961-62', '1965-66'])
    assert.ok(!edition(name).standings.some((row) => row.placement === 'CHAMPION'));
  assert.match(edition('1953').remark!, /库外名次留空：冠军BSK Beograd/);
  assert.match(edition('1977-78').remark!, /冠军NK Rijeka、亚军Trepča Kos. Mitrovica/);
  assert.equal(edition('1977-78').standings.length, 0);
  for (const row of editions) {
    assert.equal(row.standingMode, 'FINAL_ONLY');
    assert.equal(row.quantity, null);
    assert.equal(row.championShare, null);
    assert.equal(row.championGroupKey, null);
    assert.ok(
      row.standings.every((standing) => ['CHAMPION', 'RUNNER_UP'].includes(standing.placement))
    );
  }
});

test('九队37冠31亚68条合计78.75分，剩余20条保持未关联', () => {
  const rows = editions.flatMap((row) => row.standings);
  assert.equal(rows.length, 68);
  assert.equal(44 * 2 - rows.length, 20);
  assert.equal(new Set(rows.map((row) => row.clubName)).size, 9);
  const placements = ['CHAMPION', 'RUNNER_UP'];
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [37, 31]
  );
  assert.deepEqual(
    Object.fromEntries(
      Object.keys(counts).map((club) => [
        club,
        placements.map(
          (placement) =>
            rows.filter((row) => row.clubName === club && row.placement === placement).length
        )
      ])
    ),
    counts
  );
  assert.equal(
    rows.reduce((sum, row) => sum + (row.placement === 'CHAMPION' ? 1.5 : 0.75), 0),
    78.75
  );
});
