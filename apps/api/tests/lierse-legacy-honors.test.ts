import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BELGIUM_PRO_LEAGUE_PATCHES,
  LIERSE_LEGACY_CLUB,
  LIERSE_LEGACY_IDENTITY_REMARK
} from '../src/scripts/data/competition-results/club/domestic/belgium-pro-league.js';
import { BELGIUM_CUP_PATCHES } from '../src/scripts/data/competition-results/club/domestic/belgium-cup.js';
import { BELGIUM_SUPER_CUP_PATCHES } from '../src/scripts/data/competition-results/club/domestic/belgium-super-cup.js';
import { BELGIUM_SECOND_DIVISION_PATCHES } from '../src/scripts/data/competition-results/club/domestic/belgium-second-division.js';
import { BELGIUM_CHALLENGER_PRO_LEAGUE_PATCHES } from '../src/scripts/data/competition-results/club/domestic/belgium-challenger-pro-league.js';

test('利尔斯保留库内1906年旧队身份，四项赛事恢复准确的22条荣誉', () => {
  assert.equal(LIERSE_LEGACY_CLUB.uid, '18008817');
  assert.equal(LIERSE_LEGACY_CLUB.externalUrl, 'https://en.wikipedia.org/wiki/Lierse_SK_(1906)');
  assert.equal(LIERSE_LEGACY_CLUB.remark, LIERSE_LEGACY_IDENTITY_REMARK);
  assert.ok(LIERSE_LEGACY_IDENTITY_REMARK.includes('1906-2018'));
  const cases = [
    [
      BELGIUM_PRO_LEAGUE_PATCHES,
      [
        ['1931-32', 'CHAMPION'],
        ['1934-35', 'RUNNER_UP'],
        ['1938-39', 'RUNNER_UP'],
        ['1941-42', 'CHAMPION'],
        ['1942-43', 'THIRD_PLACE'],
        ['1959-60', 'CHAMPION'],
        ['1968-69', 'THIRD_PLACE'],
        ['1996-97', 'CHAMPION']
      ]
    ],
    [
      BELGIUM_CUP_PATCHES,
      [
        ['1968-69', 'CHAMPION'],
        ['1975-76', 'RUNNER_UP'],
        ['1998-99', 'CHAMPION']
      ]
    ],
    [
      BELGIUM_SUPER_CUP_PATCHES,
      [
        ['1997', 'CHAMPION'],
        ['1999', 'CHAMPION']
      ]
    ],
    [
      BELGIUM_SECOND_DIVISION_PATCHES,
      [
        ['1923-24 A组', 'THIRD_PLACE'],
        ['1924-25 B组', 'RUNNER_UP'],
        ['1925-26 B组', 'THIRD_PLACE'],
        ['1926-27', 'CHAMPION'],
        ['1948-49 B组', 'RUNNER_UP'],
        ['1949-50 B组', 'RUNNER_UP'],
        ['1952-53', 'RUNNER_UP'],
        ['2008-09', 'RUNNER_UP'],
        ['2009-10', 'CHAMPION']
      ]
    ]
  ] as const;
  let count = 0;
  for (const [editions, expected] of cases) {
    const rows = editions.flatMap((e) =>
      e.standings.filter((s) => s.clubName === '利尔斯').map((s) => ({ edition: e, standing: s }))
    );
    assert.deepEqual(
      rows.map((r) => [r.edition.name, r.standing.placement]),
      expected
    );
    for (const row of rows) {
      assert.ok(row.standing.remark?.includes(LIERSE_LEGACY_IDENTITY_REMARK));
      assert.ok(row.edition.remark?.includes(LIERSE_LEGACY_IDENTITY_REMARK));
      assert.ok(!row.edition.remark?.includes('与库内UID18008817不同'));
    }
    count += rows.length;
  }
  assert.equal(count, 22);
  assert.ok(
    !BELGIUM_CHALLENGER_PRO_LEAGUE_PATCHES.some((e) =>
      e.standings.some((s) => s.clubName === '利尔斯')
    )
  );
});
