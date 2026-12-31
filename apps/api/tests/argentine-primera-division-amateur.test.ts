import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ARGENTINE_AMATEUR_PATCHES as amateur,
  ARGENTINE_AMATEUR_RESULTS as raw,
  ARGENTINE_AMATEUR_CLUBS as clubs,
  ARGENTINE_AMATEUR_EXPECTED_COUNTS as counts
} from '../src/scripts/data/competition-patches/club/domestic/argentine-primera-division-amateur.js';
import {
  ARGENTINE_PRIMERA_DIVISION_PATCHES as all,
  ARGENTINE_PROFESSIONAL_PATCHES as professional
} from '../src/scripts/data/competition-patches/club/domestic/argentine-primera-division.js';

const edition = (name: string) => amateur.find((row) => row.name === name)!;
const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];
test('业余时代54届不含1892，1931至1934按AAF与LAF各自建档', () => {
  assert.equal(amateur.length, 54);
  assert.equal(new Set(amateur.map((row) => row.name)).size, 54);
  assert.equal(amateur.filter((row) => row.year! < 1931).length, 50);
  assert.equal(
    amateur.some((row) => row.year === 1892),
    false
  );
  assert.equal(
    raw.reduce((sum, row) => sum + row.champions.length, 0),
    55
  );
  for (const year of [1931, 1932, 1933, 1934]) {
    const a = edition(year + ' AAF');
    const p = professional.find((row) => row.season === year + ' LAF')!;
    assert.ok(a && p);
    assert.notEqual(a.name, p.name);
    assert.equal(a.championShare, 2);
    assert.equal(p.championShare, 2);
    assert.equal(a.championGroupKey, String(year));
    assert.equal(p.championGroupKey, String(year));
    assert.match(a.externalUrl!, new RegExp('arg' + String(year).slice(-2) + 'a.html$'));
  }
  assert.equal(new Set(all.map((row) => row.name)).size, all.length);
});
test('现有10队新增26冠20亚22季68条，逐队历史数量固定', () => {
  assert.equal(clubs.length, 10);
  assert.equal(new Set(clubs.map((row) => row.uid)).size, 10);
  const standings = amateur.flatMap((row) => row.standings);
  assert.equal(standings.length, 68);
  assert.deepEqual(
    placements.map((p) => standings.filter((row) => row.placement === p).length),
    [26, 20, 22]
  );
  for (const club of clubs)
    assert.deepEqual(
      placements.map(
        (p) => standings.filter((row) => row.clubName === club.name && row.placement === p).length
      ),
      counts[club.name],
      club.name
    );
  assert.deepEqual(counts['竞赛'], [9, 1, 1]);
  assert.deepEqual(counts['河床竞技'], [1, 5, 6]);
  assert.deepEqual(counts['拉普拉塔大学生'], [1, 3, 2]);
});
test('1920共享亚军保留库外Banfield来源，不把飓风再记季军', () => {
  const row = edition('1920 AAF');
  const source = raw.find((r) => r.name === row.name)!;
  assert.deepEqual(source.runners, ['Banfield', 'Huracán']);
  assert.deepEqual(source.thirds, []);
  assert.deepEqual(
    row.standings.map((s) => [s.clubName, s.placement]),
    [
      ['博卡青年', 'CHAMPION'],
      ['飓风', 'RUNNER_UP']
    ]
  );
  assert.match(row.remark!, /共享亚军/);
});
test('1891共享冠军保留差异，1906和1913非官方汇总季军暂缓', () => {
  const first = edition('1891');
  assert.equal(first.championShare, 2);
  assert.equal(first.standings.length, 0);
  assert.match(first.remark!, /AFA现行网页只列/);
  assert.deepEqual(raw.find((row) => row.name === '1891')?.thirds, [
    'Buenos Aires & Rosario Railway'
  ]);
  for (const year of ['1906', '1913 AAF']) {
    assert.equal(
      edition(year).standings.some((row) => row.placement === 'THIRD_PLACE'),
      false
    );
    assert.match(edition(year).remark!, /暂缓季军/);
  }
  assert.deepEqual(
    edition('1929').standings.map((row) => [row.clubName, row.placement]),
    [
      ['博卡青年', 'RUNNER_UP'],
      ['河床竞技', 'THIRD_PLACE']
    ]
  );
});
test('同名历史球队不误映射，1900旧名和现有拉努斯正确区分', () => {
  assert.equal(
    edition('1897').standings.some((row) => row.clubName === '拉努斯'),
    false
  );
  assert.deepEqual(
    edition('1927').standings.find((row) => row.clubName === '拉努斯')?.placement,
    'THIRD_PLACE'
  );
  assert.equal(
    edition('1905').standings.some((row) => row.clubName === '拉普拉塔大学生'),
    false
  );
  assert.deepEqual(
    edition('1913 FAF').standings.map((row) => row.clubName),
    ['拉普拉塔大学生']
  );
  assert.match(edition('1900').remark!, /English High School/);
  assert.equal(raw.find((row) => row.name === '1931 AAF')?.champions[0], 'Estudiantil Porteño');
});
test('并行年度两冠包含库外分母，新增名次180分及既有四冠减少12分', () => {
  assert.equal(edition('1913 AAF').championShare, 2);
  assert.equal(edition('1914 AAF').championShare, 2);
  assert.equal(edition('1915').championShare, null);
  const score = amateur.reduce(
    (sum, e) =>
      sum +
      e.standings.reduce(
        (n, s) =>
          n +
          (s.placement === 'CHAMPION'
            ? 6 / (e.championShare ?? 1)
            : s.placement === 'RUNNER_UP'
              ? 2.4
              : 1.5),
        0
      ),
    0
  );
  assert.equal(Number(score.toFixed(2)), 180);
  const early = professional.filter((row) => row.year! >= 1931 && row.year! <= 1934);
  assert.equal(early.length, 4);
  assert.equal(
    early.reduce((sum, e) => sum + 6 - 6 / (e.championShare ?? 1), 0),
    12
  );
  for (const e of all) {
    const keys = e.standings.map((s) => s.placement + ':' + (s.standingOrder ?? 0));
    assert.equal(new Set(keys).size, keys.length, e.name);
  }
});
