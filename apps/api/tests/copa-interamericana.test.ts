import assert from 'node:assert/strict';
import test from 'node:test';
import { CompetitionStandingPlacement } from '@prisma/client';
import {
  buildCopaInteramericanaStandings,
  COPA_INTERAMERICANA_REQUIRED_CLUBS,
  COPA_INTERAMERICANA_RESULTS,
  planCopaInteramericanaEditionMigration
} from '../src/scripts/data/competition-results/club/global/copa-interamericana.js';

function edition(year: number) {
  const row = COPA_INTERAMERICANA_RESULTS.find((result) => result.year === year);
  assert.ok(row, String(year));
  return row;
}

function oldEditions() {
  const rows: Array<[number, string | null, string | null]> = [
    [1969, '85', null],
    [1971, '1921', '1254'],
    [1973, '89', null],
    [1974, '89', null],
    [1976, '89', null],
    [1978, '1253', '82'],
    [1979, '102924', null],
    [1981, null, '1921'],
    [1986, '78', null],
    [1987, '94', '1200885'],
    [1989, '1921', null],
    [1990, '427', null],
    [1991, '1253', '102924'],
    [1992, '399', '136007'],
    [1994, '403', '102367'],
    [1996, '98', null],
    [1997, '427', '102367'],
    [1998, '1913', '339']
  ];
  return rows.map(([year, champion, runner]) => ({
    id: `edition-${year}`,
    name: `${year}年`,
    standings: [
      ...(champion
        ? [
            {
              placement: CompetitionStandingPlacement.CHAMPION,
              standingOrder: 0,
              club: { uid: champion }
            }
          ]
        : []),
      ...(runner
        ? [
            {
              placement: CompetitionStandingPlacement.RUNNER_UP,
              standingOrder: 0,
              club: { uid: runner }
            }
          ]
        : [])
    ]
  }));
}

test('18届按所属年份归档，实际举办年份独立保留，只有冠亚军', () => {
  assert.deepEqual(
    COPA_INTERAMERICANA_RESULTS.map((row) => [row.year, row.playedYear]),
    [
      [1968, 1969],
      [1971, 1972],
      [1972, 1973],
      [1974, 1974],
      [1975, 1976],
      [1977, 1978],
      [1979, 1980],
      [1980, 1981],
      [1985, 1986],
      [1986, 1987],
      [1988, 1989],
      [1989, 1990],
      [1990, 1991],
      [1991, 1992],
      [1993, 1994],
      [1994, 1996],
      [1995, 1997],
      [1998, 1998]
    ]
  );
  const standings = COPA_INTERAMERICANA_RESULTS.flatMap(buildCopaInteramericanaStandings);
  assert.equal(standings.length, 32);
  assert.equal(standings.filter((s) => s.placement === 'CHAMPION').length, 18);
  assert.equal(standings.filter((s) => s.placement === 'RUNNER_UP').length, 14);
  assert.equal(new Set(standings.map((s) => s.clubName)).size, 22);
  assert.equal(COPA_INTERAMERICANA_REQUIRED_CLUBS.length, 22);
  assert.ok(
    COPA_INTERAMERICANA_RESULTS.every(
      (row) =>
        row.name === `${row.year}年` &&
        row.season === String(row.year) &&
        row.standingMode === 'FINAL_ONLY' &&
        row.quantity === 2 &&
        !row.championShare &&
        row.remark?.includes(`实际于${row.playedYear}年`)
    )
  );
});

test('补齐已入库四队6条荣誉，奥林匹亚实体及西班牙竞技历史映射准确', () => {
  for (const [year, placement, name] of [
    [1968, 'RUNNER_UP', '托卢卡体育'],
    [1972, 'RUNNER_UP', '奥林匹亚体育'],
    [1975, 'RUNNER_UP', '内卡萨'],
    [1980, 'CHAMPION', '墨西哥美洲狮'],
    [1988, 'RUNNER_UP', '奥林匹亚体育'],
    [1989, 'RUNNER_UP', '墨西哥美洲狮']
  ] as const) {
    assert.ok(
      buildCopaInteramericanaStandings(edition(year)).some(
        (row) => row.placement === placement && row.clubName === name
      )
    );
  }
  assert.equal(edition(1979).champion, '亚松森奥林匹亚');
  assert.ok(edition(1975).remark?.includes('西班牙竞技（Atlético Español）'));
  assert.equal(buildCopaInteramericanaStandings(edition(1975))[1].remark, 'Atletico Espanol');
});

test('四家库外亚军留空、替补夺冠有效，非官方系列赛不混入', () => {
  assert.deepEqual(
    COPA_INTERAMERICANA_RESULTS.filter((row) => !row.runnerUp).map((row) => [
      row.year,
      row.rawRunnerUp
    ]),
    [
      [1974, 'Municipal'],
      [1979, 'FAS'],
      [1985, 'Defence Force'],
      [1994, 'Cartagines']
    ]
  );
  assert.ok(edition(1993).remark?.includes('天主教大学替补'));
  assert.ok(edition(1995).remark?.includes('国民竞技替补'));
  assert.ok(edition(1979).externalUrl?.endsWith('#off'));
});

test('按参赛队UID分辨互相占用年份的届次，迁移保持全部18个ID', () => {
  const plans = planCopaInteramericanaEditionMigration(oldEditions());
  assert.equal(plans.length, 18);
  assert.equal(plans.filter((row) => row.fromName !== row.toName).length, 14);
  for (const [oldYear, officialYear] of [
    [1986, 1985],
    [1987, 1986],
    [1989, 1988],
    [1990, 1989],
    [1991, 1990],
    [1992, 1991],
    [1994, 1993],
    [1996, 1994]
  ]) {
    assert.equal(plans.find((row) => row.id === `edition-${oldYear}`)?.toName, `${officialYear}年`);
  }
  const canonical = oldEditions().map((row) => ({
    ...row,
    name: plans.find((plan) => plan.id === row.id)!.toName
  }));
  assert.ok(
    planCopaInteramericanaEditionMigration(canonical).every((row) => row.fromName === row.toName)
  );
});

test('重复届次、错误球队身份或未知记录阻止迁移，不猜测覆盖', () => {
  const rows = oldEditions();
  assert.throws(() =>
    planCopaInteramericanaEditionMigration([...rows, { ...rows[0], id: 'duplicate' }])
  );
  const wrongClub = structuredClone(rows);
  wrongClub[0].standings[0].club.uid = '102369';
  assert.throws(() => planCopaInteramericanaEditionMigration(wrongClub));
  assert.throws(() =>
    planCopaInteramericanaEditionMigration([
      ...rows,
      { id: 'unknown', name: '2000年', standings: [] }
    ])
  );
  assert.deepEqual(planCopaInteramericanaEditionMigration([]), []);
});
