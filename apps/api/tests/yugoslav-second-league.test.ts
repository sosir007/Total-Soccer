import assert from 'node:assert/strict';
import test from 'node:test';
import {
  YUGOSLAV_SECOND_LEAGUE_CLUBS as clubs,
  YUGOSLAV_SECOND_LEAGUE_PATCHES as editions,
  YUGOSLAV_SECOND_LEAGUE_EXPECTED_COUNTS as counts,
  YUGOSLAV_SECOND_LEAGUE_EXPECTED_SCORES as scores,
  YUGOSLAV_SECOND_LEAGUE_METADATA as metadata
} from '../src/scripts/data/competition-results/club/domestic/yugoslav-second-league.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (name: string) => {
  const row = editions.find((e) => e.name === name);
  assert.ok(row, `缺少${name}`);
  return row;
};
const clubFor = (name: string, placement: string) =>
  edition(name).standings.find((r) => r.placement === placement)?.clubName;

test('45季106个全国及分组记录，排除成立前和1992后的独立赛事', () => {
  assert.equal(editions.length, 106);
  assert.equal(new Set(editions.map((e) => e.name)).size, 106);
  assert.equal(new Set(editions.map((e) => e.season)).size, 45);
  assert.equal(editions[0].name, '1947-48');
  assert.equal(editions.at(-1)?.name, '1991-92');
  for (const season of ['1946-47', '1949', '1992-93'])
    assert.ok(!editions.some((e) => e.season === season));
  assert.equal(edition('1950').year, 1950);
  assert.equal(edition('1951').year, 1951);
  assert.equal(COMPETITION_SEEDS.filter((r) => r.key === 'yugoslav-second-league').length, 1);
});

test('完整分组分母包含库外冠军，亚季军不折半；资格赛和升级赛不重复建届', () => {
  for (const [season, n] of [
    ['1952', 6],
    ['1952-53', 5],
    ['1955-56', 5],
    ['1956-57', 5],
    ['1957-58', 5],
    ['1958-59', 2],
    ['1968-69', 4],
    ['1973-74', 2],
    ['1988-89', 1]
  ] as const)
    assert.equal(editions.filter((e) => e.season === season).length, n);
  for (const e of editions) {
    const n = editions.filter((other) => other.season === e.season).length;
    assert.equal(e.championShare, n > 1 ? n : null);
    assert.equal(e.championGroupKey, n > 1 ? `YUGOSLAV_SECOND_LEAGUE:${e.season}` : null);
    assert.equal(e.quantity, null);
    assert.equal(e.includeInStats, true);
  }
  assert.match(edition('1956-57 ⅡA组').remark!, /第二区资格赛.*不额外授冠/);
  assert.equal(clubFor('1955-56 ⅡA组', 'CHAMPION'), '泽尼察钢铁');
  assert.match(edition('1952-53 克罗地亚—斯洛文尼亚').externalUrl!, /Croatian-Slovenian_League/);
});

test('历史队名映射、全国与分区名次及升级资格保持独立', () => {
  assert.equal(clubFor('1947-48', 'RUNNER_UP'), '伏伊伏丁那');
  assert.equal(clubFor('1950', 'THIRD_PLACE'), '伏伊伏丁那');
  assert.equal(clubFor('1952 克罗地亚共和国', 'CHAMPION'), '奥西耶克');
  assert.equal(clubFor('1952 克罗地亚共和国', 'THIRD_PLACE'), '里耶卡');
  assert.equal(clubFor('1981-82 西区', 'CHAMPION'), '施巴利亚');
  assert.equal(clubFor('1968-69 西区', 'THIRD_PLACE'), 'NK瓦拉日丁');
  assert.equal(clubFor('1969-70 西区', 'CHAMPION'), '里耶卡');
  assert.equal(clubFor('1969-70 西区', 'RUNNER_UP'), '巴尼亚卢卡战士');
  assert.equal(clubFor('1990-91', 'CHAMPION'), '萨格勒布');
  assert.equal(clubFor('1990-91', 'RUNNER_UP'), '瓦尔达尔');
  assert.equal(clubFor('1950', 'CHAMPION'), undefined);
  assert.match(edition('1950').remark!, /Borac Zagreb.*不自动继承/);
  assert.ok(!edition('1951').standings.some((r) => r.clubName === '萨格勒布'));
  assert.equal(clubFor('1952 波黑共和国', 'THIRD_PLACE'), undefined);
  assert.match(edition('1952 波黑共和国').remark!, /不推定并列/);
});

test('仅映射库内19队，54冠34亚25季113条；逐条折算43.11分', () => {
  const all = editions.flatMap((e) => e.standings);
  const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];
  assert.equal(clubs.length, 19);
  assert.equal(all.length, 113);
  assert.deepEqual(
    placements.map((p) => all.filter((r) => r.placement === p).length),
    [54, 34, 25]
  );
  assert.deepEqual(
    [...new Set(all.map((r) => r.clubName))].sort(),
    clubs.map((c) => c.name).sort()
  );
  for (const club of clubs) {
    assert.deepEqual(
      placements.map(
        (p) => all.filter((r) => r.clubName === club.name && r.placement === p).length
      ),
      counts[club.name]
    );
    const score = editions.reduce(
      (sum, e) =>
        sum +
        e.standings
          .filter((r) => r.clubName === club.name)
          .reduce(
            (s, r) =>
              s +
              Math.round(
                ([1, 0.4, 0.25][placements.indexOf(r.placement)] /
                  (r.placement === 'CHAMPION' ? (e.championShare ?? 1) : 1)) *
                  100
              ) /
                100,
            0
          ),
      0
    );
    assert.equal(Number(score.toFixed(2)), scores[club.name], club.name);
  }
  assert.equal(
    Number(
      Object.values(scores)
        .reduce((n, v) => n + v, 0)
        .toFixed(2)
    ),
    43.11
  );
  assert.ok(metadata.notes?.some((note) => note.includes('不新建球队')));
});
