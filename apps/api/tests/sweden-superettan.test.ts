import assert from 'node:assert/strict';
import test from 'node:test';
import {
  SWEDEN_SUPERETTAN_PATCHES as editions,
  SWEDEN_SUPERETTAN_EXPECTED_COUNTS as expected
} from '../src/scripts/data/competition-results/club/domestic/sweden-superettan.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (year: number) => editions.find((row) => row.year === year)!;

test('现代瑞典超甲仅从2000起，保留27个完赛自然年赛季，不混入历史分组赛事', () => {
  assert.deepEqual(
    editions.map((row) => row.year),
    Array.from({ length: 27 }, (_, i) => 2000 + i)
  );
  for (const row of editions) {
    assert.equal(row.name, String(row.year));
    assert.equal(row.season, row.name);
    assert.equal(row.quantity, 16);
    assert.equal(row.standingMode, 'LEAGUE_TOP_THREE');
    assert.equal(row.championShare, null);
    assert.equal(row.championGroupKey, null);
    assert.equal(row.externalUrl, `https://en.wikipedia.org/wiki/${row.year}_Superettan`);
    assert.ok(
      row.standings.every((s) => ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'].includes(s.placement))
    );
    assert.equal(new Set(row.standings.map((s) => s.placement)).size, row.standings.length);
  }
  assert.equal(edition(1999), undefined);
  assert.equal(edition(2027), undefined);
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'sweden-superettan').length, 1);
});

test('库内18队18冠13亚11季共42条，未入库球队的39个名次仅保留来源', () => {
  const rows = editions.flatMap((row) => row.standings);
  const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];
  assert.deepEqual(
    placements.map((p) => rows.filter((row) => row.placement === p).length),
    [18, 13, 11]
  );
  assert.equal(rows.length, 42);
  assert.equal(editions.length * 3 - rows.length, 39);
  assert.deepEqual(
    Object.fromEntries(
      Object.keys(expected).map((name) => [
        name,
        placements.map(
          (p) => rows.filter((row) => row.clubName === name && row.placement === p).length
        )
      ])
    ),
    expected
  );
  assert.deepEqual(
    editions.flatMap((row) =>
      row.standings
        .filter((s) => ['马尔默', 'AIK索尔纳', '哈马比', '赫尔辛堡'].includes(s.clubName!))
        .map((s) => [row.year, s.clubName, s.placement])
    ),
    [
      [2000, '马尔默', 'RUNNER_UP'],
      [2005, 'AIK索尔纳', 'CHAMPION'],
      [2014, '哈马比', 'CHAMPION'],
      [2018, '赫尔辛堡', 'CHAMPION'],
      [2021, '赫尔辛堡', 'THIRD_PLACE']
    ]
  );
  assert.deepEqual(
    edition(2001).standings.map((row) => row.clubName),
    ['卡尔马', '兰斯克鲁纳', '米亚尔比']
  );
  assert.ok(!edition(2001).remark!.includes('库外名次留空'));
  assert.deepEqual(
    edition(2024).standings.map((row) => row.clubName),
    ['代格福什', '奥斯达', '兰斯克鲁纳']
  );
});

test('同分与升级附加赛不造并列冠军，2026季军取单季最终榜而非未更新总表', () => {
  assert.deepEqual(
    edition(2014).standings.map((row) => row.placement),
    ['CHAMPION']
  );
  assert.match(edition(2014).remark!, /同积61分.*净胜球优势单独夺冠/);
  assert.deepEqual(
    edition(2021).standings.map((row) => row.placement),
    ['THIRD_PLACE']
  );
  assert.match(edition(2021).remark!, /虽通过升级附加赛升级.*季军/);
  assert.equal(edition(2026).standings.length, 1);
  assert.equal(edition(2026).standings[0].clubName, '北雪平');
  assert.match(edition(2026).remark!, /冠军北雪平.*亚军Falkenbergs FF.*季军Varbergs BoIS/);
  assert.match(edition(2026).remark!, /单季最终积分榜及RSSSF/);
});
