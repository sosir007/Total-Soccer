import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CZECHOSLOVAK_CUP_PATCHES as editions,
  CZECHOSLOVAK_CUP_EXPECTED_COUNTS as counts
} from '../src/scripts/data/competition-results/club/domestic/czechoslovak-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (season: string) => editions.find((row) => row.name === season)!;
const seasons = (clubName: string, placement: string) =>
  editions
    .filter((row) =>
      row.standings.some(
        (standing) => standing.clubName === clubName && standing.placement === placement
      )
    )
    .map((row) => row.name);

test('正式全国杯33届独立建档，不含非正式前身及地区杯，末届斯巴达为全国亚军', () => {
  assert.equal(editions.length, 33);
  assert.equal(new Set(editions.map((row) => row.name)).size, 33);
  assert.equal(editions[0].name, '1960-61');
  assert.equal(editions.at(-1)?.name, '1992-93');
  for (const season of ['1950-51', '1951-52', '1955', '1959-60', '1993-94', '2017']) {
    assert.equal(edition(season), undefined);
  }
  assert.deepEqual(
    edition('1992-93').standings.map((row) => [row.placement, row.clubName]),
    [['RUNNER_UP', '布拉格斯巴达']]
  );
  assert.deepEqual(
    edition('1970-71').standings.map((row) => [row.placement, row.clubName]),
    [['RUNNER_UP', '比尔森胜利']]
  );
  assert.match(edition('1970-71').remark!, /地区杯冠军不等于全国杯冠军/);
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'czechoslovak-cup').length, 1);
});

test('老杜克拉8冠2亚只归普日布拉姆，Dynamo为斯拉维亚，Inter不归Slovan', () => {
  assert.deepEqual(seasons('普日布拉姆', 'CHAMPION'), [
    '1960-61',
    '1964-65',
    '1965-66',
    '1968-69',
    '1980-81',
    '1982-83',
    '1984-85',
    '1989-90'
  ]);
  assert.deepEqual(seasons('普日布拉姆', 'RUNNER_UP'), ['1961-62', '1967-68']);
  assert.ok(
    !editions.flatMap((row) => row.standings).some((row) => row.clubName === '布拉格杜克拉')
  );
  assert.ok(
    editions
      .flatMap((row) => row.standings)
      .filter((row) => row.clubName === '普日布拉姆')
      .every((row) => row.remark?.includes('老杜克拉'))
  );
  assert.deepEqual(seasons('布拉格斯拉维亚', 'RUNNER_UP'), ['1962-63', '1973-74']);
  assert.match(edition('1962-63').standings[1].remark!, /Dynamo Prague/);
  assert.deepEqual(seasons('布拉迪斯拉发', 'RUNNER_UP'), [
    '1964-65',
    '1969-70',
    '1971-72',
    '1975-76',
    '1982-83',
    '1988-89'
  ]);
  for (const season of ['1983-84', '1987-88', '1989-90']) {
    assert.match(edition(season).remark!, /库外名次留空：亚军Inter Bratislava/);
    assert.ok(!edition(season).standings.some((row) => row.clubName === '布拉迪斯拉发'));
  }
});

test('重赛延后仍归原赛季，两回合和点球只计一次冠军并保留比分差异', () => {
  const delayed = edition('1961-62');
  assert.equal(delayed.year, 1962);
  assert.match(delayed.remark!, /1962-12-02、1963-07-17.*重赛.*不作两回合总比分/);
  assert.equal(delayed.standings.filter((row) => row.placement === 'CHAMPION').length, 1);
  assert.ok(!edition('1966-67').standings.some((row) => row.placement === 'CHAMPION'));
  assert.match(edition('1966-67').remark!, /总比分4-4，点球5-4/);
  assert.match(edition('1980-81').remark!, /RSSSF.*杜克拉4-1.*维基记.*0-0.*4-2.*来源差异/);
  assert.match(edition('1981-82').remark!, /RSSSF.*0-0.*点球4-2.*维基记4-1.*来源差异/);
});

test('库内42条24冠18亚及49.5分符合确认清单，来源完整，不生成季殿军', () => {
  const rows = editions.flatMap((row) => row.standings);
  const placements = ['CHAMPION', 'RUNNER_UP'];
  assert.equal(rows.length, 42);
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [24, 18]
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
    49.5
  );
  for (const row of editions) {
    assert.equal(row.standingMode, 'FINAL_ONLY');
    assert.equal(row.year, Number(row.name!.slice(0, 4)) + 1);
    assert.equal(row.quantity, null);
    assert.equal(row.championGroupKey, null);
    assert.equal(row.championShare, null);
    assert.match(row.externalUrl!, /^https:\/\/en\.wikipedia\.org\/wiki\/Czechoslovak_Cup#Finals$/);
    assert.ok(row.standings.every((standing) => placements.includes(standing.placement)));
    assert.equal(
      new Set(row.standings.map((standing) => standing.placement)).size,
      row.standings.length
    );
    assert.match(row.remark!, /决赛日期：\d{4}-\d{2}-\d{2}/);
    assert.ok(row.host);
  }
});
