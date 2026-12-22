import assert from 'node:assert/strict';
import test from 'node:test';
import {
  SWISS_CHALLENGE_LEAGUE_CLUBS as clubs,
  SWISS_CHALLENGE_LEAGUE_PATCHES as editions,
  SWISS_CHALLENGE_LEAGUE_EXPECTED_COUNTS as counts
} from '../src/scripts/data/competition-results/club/domestic/swiss-challenge-league.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (name: string) => editions.find((row) => row.name === name)!;
const podium = (name: string) =>
  edition(name).standings.map((row) => [row.placement, row.clubName]);

test('128个赛季135个档案跨世纪年份正确，1930-31未决赛不造冠军', () => {
  assert.equal(editions.length, 135);
  assert.equal(new Set(editions.map((row) => row.name)).size, 135);
  assert.equal(new Set(editions.map((row) => row.season)).size, 128);
  assert.equal(editions[0].name, '1898-99');
  assert.equal(editions.at(-1)?.name, '2025-26');
  assert.equal(edition('2026-27'), undefined);
  assert.equal(edition('1999-00').year, 2000);
  assert.equal(edition('1899-00').year, 1900);
  assert.deepEqual(podium('1930-31'), []);
  assert.match(edition('1930-31').remark!, /没有最终决赛/);
  for (const row of editions) {
    assert.equal(row.year, Number(row.season!.slice(0, 4)) + 1);
    assert.equal(row.quantity, null);
  }
});

test('七个分组赛季分开建届，分摊冠军分，不把西区第一误记亚军', () => {
  const grouped = editions.filter((row) => row.championShare === 2);
  assert.equal(grouped.length, 14);
  for (const season of new Set(grouped.map((row) => row.season))) {
    const groups = grouped.filter((row) => row.season === season);
    assert.equal(groups.length, 2);
    assert.ok(groups.every((row) => row.championGroupKey === `SWISS_CHALLENGE_LEAGUE:${season}`));
    assert.ok(
      groups.every((row) => row.standings.every((standing) => standing.placement === 'CHAMPION'))
    );
  }
  assert.deepEqual(podium('1987-88 东区'), [['CHAMPION', '卢加诺']]);
  assert.deepEqual(podium('1988-89 东区'), [['CHAMPION', '巴塞尔']]);
  assert.deepEqual(podium('1991-92 西区'), [['CHAMPION', '巴塞尔']]);
  assert.deepEqual(podium('1992-93 东区'), [['CHAMPION', '卢塞恩']]);
});

test('早期全国决赛优先于地区榜，保留战时冠军且不合并二队或同城前身', () => {
  assert.deepEqual(podium('1936-37'), [
    ['CHAMPION', '格伦兴'],
    ['RUNNER_UP', '苏黎世']
  ]);
  assert.deepEqual(podium('1937-38'), [
    ['CHAMPION', '拉夏德芳'],
    ['RUNNER_UP', '圣加仑']
  ]);
  assert.deepEqual(podium('1939-40'), [['CHAMPION', '巴塞尔']]);
  for (const name of ['1898-99', '1901-02', '1902-03', '1903-04', '1907-08', '1926-27', '1949-50'])
    assert.ok(edition(name).standings.every((row) => row.placement !== 'CHAMPION'));
  assert.deepEqual(podium('1969-70'), [
    ['CHAMPION', '锡永'],
    ['RUNNER_UP', '卢塞恩'],
    ['THIRD_PLACE', '格伦兴']
  ]);
});

test('混合升降级时期只按冠军索引，不把附加赛或保级组第一另计冠军', () => {
  assert.deepEqual(podium('1997-98'), [['CHAMPION', '伯尔尼年轻人']]);
  assert.deepEqual(podium('1999-00'), [['CHAMPION', '贝林佐纳']]);
  assert.deepEqual(podium('2000-01'), [['CHAMPION', '伯尔尼年轻人']]);
  assert.match(edition('1999-00').remark!, /资格赛第一/);
  for (const row of editions.filter((item) => item.year! >= 1988 && item.year! <= 2003))
    assert.ok(row.standings.every((standing) => standing.placement === 'CHAMPION'));
});

test('现代时期按最终积分榜，2022同积分不并列、2023第三升级不改亚军', () => {
  assert.deepEqual(podium('2015-16'), [
    ['CHAMPION', '洛桑体育'],
    ['RUNNER_UP', '纳沙泰尔萨马克斯']
  ]);
  assert.deepEqual(podium('2021-22'), [
    ['CHAMPION', '温特图尔'],
    ['THIRD_PLACE', '阿劳']
  ]);
  assert.deepEqual(podium('2022-23'), [['RUNNER_UP', '洛桑体育']]);
  assert.match(edition('2022-23').remark!, /FC Stade Lausanne-Ouchy/);
  assert.deepEqual(podium('2025-26'), [['RUNNER_UP', '阿劳']]);
  assert.match(edition('2025-26').remark!, /FC Vaduz/);
});

test('库内19队150条统计与独立汇总一致，冠军分摊后93.1分且注册唯一', () => {
  const rows = editions.flatMap((row) => row.standings);
  const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];
  assert.equal(clubs.length, 19);
  assert.equal(rows.length, 150);
  assert.deepEqual(
    placements.map((p) => rows.filter((row) => row.placement === p).length),
    [68, 44, 38]
  );
  assert.deepEqual(
    Object.fromEntries(
      clubs.map((club) => [
        club.name,
        placements.map(
          (p) => rows.filter((row) => row.clubName === club.name && row.placement === p).length
        )
      ])
    ),
    counts
  );
  const score = editions.reduce(
    (sum, row) =>
      sum +
      row.standings.reduce(
        (subtotal, standing) =>
          subtotal +
          (standing.placement === 'CHAMPION'
            ? 1 / (row.championShare ?? 1)
            : standing.placement === 'RUNNER_UP'
              ? 0.4
              : 0.25),
        0
      ),
    0
  );
  assert.equal(Number(score.toFixed(2)), 93.1);
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'swiss-challenge-league').length, 1);
});
