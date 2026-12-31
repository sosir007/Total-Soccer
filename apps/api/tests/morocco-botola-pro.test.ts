import assert from 'node:assert/strict';
import test from 'node:test';
import {
  MOROCCO_BOTOLA_PRO_PATCHES as editions,
  MOROCCO_BOTOLA_PRO_HISTORICAL_EDITIONS as historicalEditions,
  MOROCCO_BOTOLA_PRO_PODIUMS as podiums,
  MOROCCO_BOTOLA_PRO_EXPECTED_COUNTS as counts,
  MOROCCO_BOTOLA_PRO_EXPECTED_SCORES as scores
} from '../src/scripts/data/competition-results/club/domestic/morocco-botola-pro.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (name: string) => editions.find((row) => row.name === name)!;
const has = (season: string, club: string, placement: string) =>
  edition(season).standings.some((row) => row.clubName === club && row.placement === placement);

test('独立后70季连续，另补维达德历史九季；职业化不拆分，未完赛不录', () => {
  assert.equal(editions.length, 79);
  assert.equal(new Set(editions.map((row) => row.name)).size, 79);
  const modern = editions.filter((row) => row.year! >= 1957);
  assert.equal(modern.length, 70);
  for (let i = 0; i < modern.length; i++) {
    const start = 1956 + i;
    assert.equal(modern[i].name, `${start}-${String(start + 1).slice(-2)}`);
    assert.equal(modern[i].year, start + 1);
    assert.equal(modern[i].competitionCode, 'MOROCCO_BOTOLA_PRO');
    assert.equal(modern[i].championShare, null);
  }
  assert.deepEqual(
    historicalEditions.map((row) => [row.name, row.standings[0].placement]),
    [
      ['1939-40', 'RUNNER_UP'],
      ['1942-43', 'RUNNER_UP'],
      ['1945-46', 'RUNNER_UP'],
      ['1947-48', 'CHAMPION'],
      ['1948-49', 'CHAMPION'],
      ['1949-50', 'CHAMPION'],
      ['1950-51', 'CHAMPION'],
      ['1951-52', 'RUNNER_UP'],
      ['1954-55', 'CHAMPION']
    ]
  );
  assert.ok(historicalEditions.every((row) => row.standings.length === 1));
  assert.match(edition('1942-43').remark!, /联赛中止/);
  assert.equal(edition('2026-27'), undefined);
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'morocco-botola-pro').length, 1);
});

test('1959-60依附加赛后最终排名，拉贾常规第一不计冠军', () => {
  assert.deepEqual(podiums.find((row) => row[0] === '1959-60')!.slice(1), [
    'Kénitra AC',
    'AS FAR',
    'Raja CA'
  ]);
  assert.ok(has('1959-60', '卡萨布兰卡拉贾', 'THIRD_PLACE'));
  assert.ok(!has('1959-60', '卡萨布兰卡拉贾', 'CHAMPION'));
  assert.match(edition('1959-60').remark!, /拒绝.*附加赛/);
});

test('总索引错误不覆盖逐季最终榜，1986-87不把预赛第三当全国季军', () => {
  assert.ok(has('1973-74', '卡萨布兰卡拉贾', 'RUNNER_UP'));
  assert.deepEqual(podiums.find((row) => row[0] === '1972-73')!.slice(1), [
    'Kénitra AC',
    'MAS Fès',
    'Raja CA'
  ]);
  assert.match(edition('1973-74').remark!, /FUS第十/);
  assert.deepEqual(
    edition('1986-87').standings.map((r) => [r.placement, r.clubName]),
    [
      ['CHAMPION', '拉巴特皇家武装'],
      ['RUNNER_UP', '马拉克奇'],
      ['THIRD_PLACE', '拉巴特联盟']
    ]
  );
  assert.match(edition('1986-87').remark!, /拉贾第五、维达德第六/);
  assert.ok(has('2017-18', '卡萨布兰卡维达德', 'RUNNER_UP'));
});

test('库内10队173条，独立后库外46条保留来源；冠亚季计分及年份准确', () => {
  const standings = editions.flatMap((row) => row.standings);
  assert.equal(standings.length, 173);
  assert.equal(podiums.length * 3 - (standings.length - historicalEditions.length), 46);
  assert.deepEqual(
    [...new Set(standings.map((row) => row.clubName))].sort(),
    [
      '卡萨布兰卡拉贾',
      '卡萨布兰卡维达德',
      '拉巴特皇家武装',
      '马格里布费斯',
      '盖尼特拉竞技',
      '马拉克奇',
      '阿加迪尔哈萨尼亚',
      '马格里布得土安',
      '拉巴特联盟',
      '贝尔卡内复兴'
    ].sort()
  );
  for (const club of Object.keys(counts)) {
    const actual = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'].map(
      (placement) =>
        standings.filter((row) => row.clubName === club && row.placement === placement).length
    );
    assert.deepEqual(actual, counts[club]);
    assert.equal(
      Number(actual.reduce((sum, n, i) => sum + n * [4, 1.6, 1][i], 0).toFixed(2)),
      scores[club]
    );
  }
  assert.ok(has('2025-26', '卡萨布兰卡拉贾', 'THIRD_PLACE'));
  assert.equal(edition('2025-26').standings.length, 3);
  assert.match(edition('2025-26').remark!, /MAS/);
});
