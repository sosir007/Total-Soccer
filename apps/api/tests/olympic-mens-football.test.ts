import assert from 'node:assert/strict';
import test from 'node:test';
import {
  OLYMPIC_RESULTS,
  REQUIRED_COUNTRIES,
  buildOlympicMensFootballStandings
} from '../src/scripts/data/competition-results/national-team/global/olympic-mens-football.js';

test('奥运男足覆盖1900起28届110条名次，早期两届仅三队，不造殿军或取消届次', () => {
  assert.equal(OLYMPIC_RESULTS.length, 28);
  assert.equal(new Set(OLYMPIC_RESULTS.map((edition) => edition.year)).size, 28);
  assert.equal(OLYMPIC_RESULTS.flatMap(buildOlympicMensFootballStandings).length, 110);
  assert.equal(
    OLYMPIC_RESULTS.some((edition) => [1896, 1906, 1916, 1932, 1940, 1944].includes(edition.year!)),
    false
  );
  for (const year of [1900, 1904]) {
    const edition = OLYMPIC_RESULTS.find((item) => item.year === year)!;
    assert.equal(edition.quantity, 3);
    assert.equal(edition.mode, 'LEAGUE_TOP_THREE');
    assert.deepEqual(
      buildOlympicMensFootballStandings(edition).map((row) => row.placement),
      ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE']
    );
  }
});

test('1900按现行奖牌国家归档，英国不并英格兰，比利时铜牌保留混合队沿革', () => {
  const edition = OLYMPIC_RESULTS.find((item) => item.year === 1900)!;
  const standings = buildOlympicMensFootballStandings(edition);
  assert.equal(edition.host, '法国');
  assert.deepEqual(
    standings.map((row) => row.countryName),
    ['英国', '法国', '比利时']
  );
  assert.ok(standings[0].remark?.includes('Upton Park FC'));
  assert.ok(standings[1].remark?.includes('Club Français'));
  assert.ok(standings[2].remark?.includes('混合队'));
  assert.ok(standings[2].remark?.includes('比利时'));
});

test('1904美国两支代表队各获银铜牌，国家相同也不合并或遗漏', () => {
  const edition = OLYMPIC_RESULTS.find((item) => item.year === 1904)!;
  const standings = buildOlympicMensFootballStandings(edition);
  assert.equal(edition.host, '美国');
  assert.deepEqual(
    standings.map((row) => [row.placement, row.countryName]),
    [
      ['CHAMPION', '加拿大'],
      ['RUNNER_UP', '美国'],
      ['THIRD_PLACE', '美国']
    ]
  );
  assert.ok(standings[0].remark?.includes('Galt FC'));
  assert.ok(standings[1].remark?.includes('Christian Brothers College'));
  assert.ok(standings[2].remark?.includes('St. Rose Parish'));
  assert.ok(
    REQUIRED_COUNTRIES.some((country) => country.uid === '364' && country.name === '加拿大')
  );
  for (const other of OLYMPIC_RESULTS.filter((item) => item.year !== 1904)) {
    const names = buildOlympicMensFootballStandings(other).map((row) => row.countryName);
    assert.equal(new Set(names).size, names.length);
  }
});

test('原有特殊结果保留：1920附加赛西班牙银牌、1972两铜无殿军、2020延期', () => {
  const result1920 = buildOlympicMensFootballStandings(
    OLYMPIC_RESULTS.find((item) => item.year === 1920)!
  );
  assert.equal(result1920.find((row) => row.placement === 'RUNNER_UP')?.countryName, '西班牙');
  const result1972 = buildOlympicMensFootballStandings(
    OLYMPIC_RESULTS.find((item) => item.year === 1972)!
  );
  assert.deepEqual(
    result1972.filter((row) => row.placement === 'THIRD_PLACE').map((row) => row.countryName),
    ['苏联', '东德']
  );
  assert.equal(
    result1972.some((row) => row.placement === 'FOURTH_PLACE'),
    false
  );
  assert.ok(OLYMPIC_RESULTS.find((item) => item.year === 2020)?.remark?.includes('2021'));
});
