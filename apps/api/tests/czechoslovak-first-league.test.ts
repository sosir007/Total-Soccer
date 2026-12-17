import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CZECHOSLOVAK_FIRST_LEAGUE_PATCHES as editions,
  CZECHOSLOVAK_FIRST_LEAGUE_EXPECTED_COUNTS as counts
} from '../src/scripts/data/competition-results/club/domestic/czechoslovak-first-league.js';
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

test('67个授冠赛季独立于现代联赛，战时六届计入且不为未完成赛季造荣誉', () => {
  assert.equal(editions.length, 67);
  assert.equal(new Set(editions.map((row) => row.name)).size, 67);
  assert.equal(editions[0].name, '1925');
  assert.equal(editions.at(-1)?.name, '1992-93');
  for (const season of ['1922', '1944-45', '1948', '1957', '1958', '1993-94']) {
    assert.equal(edition(season), undefined);
  }
  const wartime = editions.filter(
    (row) => Number(row.name!.slice(0, 4)) >= 1938 && Number(row.name!.slice(0, 4)) <= 1943
  );
  assert.equal(wartime.length, 6);
  assert.equal(
    wartime.filter((row) =>
      row.standings.some(
        (standing) => standing.placement === 'CHAMPION' && standing.clubName === '布拉格斯巴达'
      )
    ).length,
    2
  );
  assert.equal(
    wartime.filter((row) =>
      row.standings.some(
        (standing) => standing.placement === 'CHAMPION' && standing.clubName === '布拉格斯拉维亚'
      )
    ).length,
    4
  );
  assert.ok(wartime.every((row) => row.remark?.includes('斯洛伐克战时联赛不混入')));
  assert.equal(
    COMPETITION_SEEDS.filter((row) => row.key === 'czechoslovak-first-league').length,
    1
  );
});

test('老杜克拉11冠7亚3季仅归普日布拉姆，Slovan不继承ČH或Inter的名次', () => {
  assert.deepEqual(seasons('普日布拉姆', 'CHAMPION'), [
    '1953',
    '1956',
    '1957-58',
    '1960-61',
    '1961-62',
    '1962-63',
    '1963-64',
    '1965-66',
    '1976-77',
    '1978-79',
    '1981-82'
  ]);
  assert.deepEqual(seasons('普日布拉姆', 'RUNNER_UP'), [
    '1955',
    '1958-59',
    '1973-74',
    '1977-78',
    '1980-81',
    '1983-84',
    '1987-88'
  ]);
  assert.deepEqual(seasons('普日布拉姆', 'THIRD_PLACE'), ['1959-60', '1971-72', '1985-86']);
  assert.ok(
    !editions.flatMap((row) => row.standings).some((row) => row.clubName === '布拉格杜克拉')
  );
  assert.match(edition('1953').standings[0].remark!, /ÚDA Prague.*老杜克拉/);
  assert.match(edition('1958-59').remark!, /库外名次留空：冠军ČH Bratislava/);
  assert.match(edition('1974-75').remark!, /亚军Inter Bratislava/);
  assert.deepEqual(seasons('布拉迪斯拉发', 'CHAMPION'), [
    '1949',
    '1950',
    '1951',
    '1955',
    '1969-70',
    '1973-74',
    '1974-75',
    '1991-92'
  ]);
});

test('SK Plzeň季军不关联比尔森胜利，分组赛不推定全国季军', () => {
  assert.deepEqual(seasons('比尔森胜利', 'THIRD_PLACE'), ['1932-33']);
  assert.match(edition('1941-42').remark!, /季军为SK Plzeň.*当季第11/);
  assert.ok(!edition('1941-42').standings.some((row) => row.clubName === '比尔森胜利'));
  assert.equal(edition('1945-46').standings.length, 2);
  assert.ok(!edition('1945-46').standings.some((row) => row.placement === 'THIRD_PLACE'));
  assert.match(edition('1945-46').remark!, /全国决赛.*9-2.*无明确全国季军/);
  assert.equal(edition('1925').year, 1925);
  assert.equal(edition('1957-58').year, 1958);
  assert.match(edition('1957-58').remark!, /只计一个冠军/);
});

test('143条荣誉及总分与已确认清单一致，来源和联赛名次模式完整', () => {
  const rows = editions.flatMap((row) => row.standings);
  const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];
  assert.equal(rows.length, 143);
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [58, 54, 31]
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
    Number(
      rows.reduce((sum, row) => sum + [4, 1.6, 1][placements.indexOf(row.placement)], 0).toFixed(2)
    ),
    349.4
  );
  for (const row of editions) {
    assert.equal(row.standingMode, 'LEAGUE_TOP_THREE');
    assert.equal(row.championShare, null);
    assert.equal(row.championGroupKey, null);
    assert.match(row.externalUrl!, /^https:\/\/en\.wikipedia\.org\/wiki\//);
    assert.equal(
      new Set(row.standings.map((standing) => standing.placement)).size,
      row.standings.length
    );
  }
});
