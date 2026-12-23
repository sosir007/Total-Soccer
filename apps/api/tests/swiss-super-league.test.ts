import assert from 'node:assert/strict';
import test from 'node:test';
import {
  SWISS_SUPER_LEAGUE_CLUBS as clubs,
  SWISS_SUPER_LEAGUE_PATCHES as editions,
  SWISS_SUPER_LEAGUE_EXPECTED_COUNTS as counts
} from '../src/scripts/data/competition-results/club/domestic/swiss-super-league.js';
import { MANUAL_CLUB_SEEDS } from '../src/scripts/data/manual-club-seeds.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (season: string) => editions.find((row) => row.name === season)!;
const seasons = (clubName: string, placement: string) =>
  editions
    .filter((row) =>
      row.standings.some(
        (standing) => standing.clubName === clubName && standing.placement === placement
      )
    )
    .map((row) => row.name);
const podium = (season: string) => edition(season).standings.map((row) => row.clubName);

test('瑞士顶级联赛128季含确认的1897-98首冠，未授冠及未完赛季不录', () => {
  assert.equal(editions.length, 128);
  assert.equal(new Set(editions.map((row) => row.name)).size, 128);
  assert.equal(editions[0].name, '1897-98');
  assert.equal(editions.at(-1)?.name, '2025-26');
  for (const season of ['1922-23', '2026-27']) assert.equal(edition(season), undefined);
  for (const row of editions) {
    assert.equal(row.year, Number(row.name!.slice(0, 4)) + 1);
    assert.equal(row.standingMode, row.name === '1897-98' ? 'FINAL_ONLY' : 'LEAGUE_TOP_THREE');
    assert.equal(row.quantity, null);
    assert.equal(row.championShare, null);
    assert.equal(
      new Set(
        row.standings.map((standing) => `${standing.placement}:${standing.standingOrder ?? 0}`)
      ).size,
      row.standings.length
    );
  }
});

test('1897-98按草蜢官网27冠口径收录，注明非足协主办且不造库外或季军名次', () => {
  const first = edition('1897-98');
  assert.deepEqual(
    first.standings.map((row) => [row.placement, row.clubName]),
    [['CHAMPION', '草蜢']]
  );
  assert.match(first.remark!, /La Suisse Sportive/);
  assert.match(first.remark!, /非正式/);
  assert.match(first.remark!, /2-0/);
  assert.match(first.remark!, /亚军球队未入库/);
  assert.equal(first.externalUrl, 'https://www.rsssf.org/tablesz/zwit1898.html');
  assert.equal(seasons('草蜢', 'CHAMPION').length, 27);
  assert.equal(seasons('草蜢', 'RUNNER_UP').length, 21);
  assert.equal(seasons('草蜢', 'THIRD_PLACE').length, 13);
});

test('全国决赛和冠军加赛优先，冠军组不重复计入预赛名次', () => {
  assert.deepEqual(podium('1931-32'), ['洛桑体育', '苏黎世', '草蜢']);
  assert.match(edition('1931-32').remark!, /加赛5-2/);
  assert.deepEqual(podium('1970-71'), ['草蜢', '巴塞尔', '卢加诺']);
  assert.match(edition('1970-71').remark!, /4-3/);
  assert.deepEqual(podium('2002-03'), ['草蜢', '巴塞尔', '纳沙泰尔萨马克斯']);
  assert.deepEqual(podium('2023-24'), ['伯尔尼年轻人', '卢加诺', '塞尔维特']);
  assert.deepEqual(
    edition('2025-26').standings.map((row) => [row.clubName, row.placement]),
    [
      ['图恩', 'CHAMPION'],
      ['圣加仑', 'RUNNER_UP'],
      ['卢加诺', 'THIRD_PLACE']
    ]
  );
});

test('不把同城市其他球队和前身自动并入现有球队，不推定并列名次', () => {
  assert.equal(edition('1898-99').standings.length, 0);
  assert.deepEqual(podium('1906-07'), ['塞尔维特', '巴塞尔']);
  assert.deepEqual(podium('1914-15'), ['布吕尔', '塞尔维特']);
  assert.deepEqual(podium('1915-16'), ['温特图尔']);
  assert.deepEqual(podium('1904-05'), ['草蜢', '伯尔尼年轻人', '拉夏德芳']);
  assert.deepEqual(podium('1929-30'), ['塞尔维特', '草蜢', '比尔']);
  assert.match(edition('1904-05').remark!, /并列第二/);
  assert.match(edition('1929-30').remark!, /并列第二/);
});

test('苏黎世13冠9亚8季与圣加仑2冠2亚4季逐年对应', () => {
  assert.deepEqual(seasons('苏黎世', 'CHAMPION'), [
    '1901-02',
    '1923-24',
    '1962-63',
    '1965-66',
    '1967-68',
    '1973-74',
    '1974-75',
    '1975-76',
    '1980-81',
    '2005-06',
    '2006-07',
    '2008-09',
    '2021-22'
  ]);
  assert.deepEqual(seasons('苏黎世', 'RUNNER_UP'), [
    '1902-03',
    '1910-11',
    '1931-32',
    '1951-52',
    '1963-64',
    '1966-67',
    '1971-72',
    '1978-79',
    '2010-11'
  ]);
  assert.deepEqual(seasons('苏黎世', 'THIRD_PLACE'), [
    '1958-59',
    '1960-61',
    '1968-69',
    '1969-70',
    '1976-77',
    '1981-82',
    '2007-08',
    '2014-15'
  ]);
  assert.deepEqual(seasons('圣加仑', 'CHAMPION'), ['1903-04', '1999-00']);
  assert.deepEqual(seasons('圣加仑', 'RUNNER_UP'), ['2019-20', '2025-26']);
  assert.deepEqual(seasons('圣加仑', 'THIRD_PLACE'), ['1917-18', '1982-83', '2000-01', '2012-13']);
});

test('库内20队351条名次与独立冠军统计一致，指定UID及赛事唯一注册', () => {
  const rows = editions.flatMap((row) => row.standings);
  const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];
  assert.equal(clubs.length, 20);
  assert.deepEqual(
    placements.map((p) => rows.filter((row) => row.placement === p).length),
    [125, 116, 110]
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
  assert.deepEqual(
    Object.fromEntries(clubs.map((club) => [club.name, seasons(club.name, 'CHAMPION').length])),
    {
      伯尔尼年轻人: 17,
      卢塞恩: 1,
      塞尔维特: 17,
      巴塞尔: 21,
      洛桑体育: 7,
      纳沙泰尔萨马克斯: 2,
      草蜢: 27,
      锡永: 2,
      阿劳: 3,
      苏黎世: 13,
      圣加仑: 2,
      卢加诺: 3,
      拉夏德芳: 3,
      温特图尔: 3,
      比尔: 1,
      贝林佐纳: 1,
      布吕尔: 1,
      格伦兴: 0,
      基亚索: 0,
      图恩: 1
    }
  );
  for (const [uid, name] of [
    ['1854', '苏黎世'],
    ['1853', '圣加仑'],
    ['1852', '锡永'],
    ['1850', '卢加诺'],
    ['137909', '拉夏德芳'],
    ['1200101', '温特图尔'],
    ['137924', '比尔'],
    ['1101431', '贝林佐纳'],
    ['5727277', '布吕尔'],
    ['5724406', '格伦兴'],
    ['137936', '基亚索']
  ]) {
    const matches = MANUAL_CLUB_SEEDS.filter((row) => row.uid === uid || row.name === name);
    assert.equal(matches.length, 1);
    assert.equal(matches[0].uid, uid);
    assert.equal(matches[0].name, name);
    assert.equal(matches[0].countryName, '瑞士');
    assert.equal(matches[0].confederationCode, 'UEFA');
  }
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'swiss-super-league').length, 1);
});

test('新八队的历史别名和并列亚军正确，旧球队名次未被替换', () => {
  assert.deepEqual(seasons('卢加诺', 'CHAMPION'), ['1937-38', '1940-41', '1948-49']);
  assert.deepEqual(seasons('拉夏德芳', 'CHAMPION'), ['1953-54', '1954-55', '1963-64']);
  assert.deepEqual(seasons('温特图尔', 'CHAMPION'), ['1905-06', '1907-08', '1916-17']);
  assert.deepEqual(seasons('比尔', 'CHAMPION'), ['1946-47']);
  assert.deepEqual(seasons('贝林佐纳', 'CHAMPION'), ['1947-48']);
  assert.deepEqual(seasons('布吕尔', 'CHAMPION'), ['1914-15']);
  assert.deepEqual(seasons('拉夏德芳', 'RUNNER_UP'), ['1904-05', '1916-17', '1955-56']);
  assert.deepEqual(seasons('比尔', 'RUNNER_UP'), ['1929-30', '1947-48', '1959-60']);
  assert.deepEqual(seasons('格伦兴', 'RUNNER_UP'), ['1938-39', '1939-40', '1941-42', '1958-59']);
  assert.deepEqual(seasons('基亚索', 'RUNNER_UP'), ['1950-51']);
  assert.deepEqual(seasons('基亚索', 'THIRD_PLACE'), ['1951-52', '1957-58']);
  for (const season of ['1904-05', '1929-30']) {
    assert.deepEqual(
      edition(season)
        .standings.filter((row) => row.placement === 'RUNNER_UP')
        .map((row) => row.standingOrder ?? 0),
      [0, 1]
    );
    assert.ok(!edition(season).standings.some((row) => row.placement === 'THIRD_PLACE'));
  }
  assert.ok(!seasons('拉夏德芳', 'CHAMPION').includes('1918-19'));
  assert.ok(!seasons('拉夏德芳', 'RUNNER_UP').includes('1911-12'));
  assert.ok(MANUAL_CLUB_SEEDS.find((row) => row.uid === '137909')!.alias?.includes('拉绍德封'));
});
