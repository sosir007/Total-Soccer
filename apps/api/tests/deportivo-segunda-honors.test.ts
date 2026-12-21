import assert from 'node:assert/strict';
import test from 'node:test';
import { SPAIN_SEGUNDA_DIVISION_PATCHES as patches } from '../src/scripts/data/competition-patches/club/domestic/spain-segunda-division.js';

test('拉科鲁尼亚西乙保持5冠5亚，1940-41季军按最终升级组归属，不混入西甲保级组', () => {
  const honors = patches.flatMap((patch) =>
    patch.standings
      .filter((row) => row.clubName === '拉科鲁尼亚')
      .map((row) => ({ season: patch.name, placement: row.placement }))
  );
  assert.deepEqual(
    ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'].map(
      (placement) => honors.filter((row) => row.placement === placement).length
    ),
    [5, 5, 2]
  );
  assert.deepEqual(
    honors.filter((row) => row.placement === 'THIRD_PLACE').map((row) => row.season),
    ['1940-41', '1970-71']
  );
  assert.ok(honors.some((row) => row.season === '1939-40' && row.placement === 'RUNNER_UP'));
  assert.ok(!honors.some((row) => row.season === '1952-53'));
  const edition = patches.find((row) => row.name === '1940-41')!;
  assert.deepEqual(
    edition.standings.map((row) => [row.placement, row.clubName]),
    [
      ['CHAMPION', '格拉纳达'],
      ['RUNNER_UP', '皇家社会'],
      ['THIRD_PLACE', '拉科鲁尼亚']
    ]
  );
  assert.equal(edition.standings[2].replacesClubName, '卡斯特利翁');
  assert.equal(edition.standings[2].standingOrder, 1);
});
