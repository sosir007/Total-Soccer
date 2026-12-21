import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ASIAN_SUPER_CUP_CLUBS as clubs,
  ASIAN_SUPER_CUP_EXPECTED_COUNTS as counts,
  ASIAN_SUPER_CUP_PATCHES as editions
} from '../src/scripts/data/competition-results/club/confederation/asian-super-cup.js';
import { AFC_CHAMPIONS_LEAGUE_ELITE_PATCHES as championsLeague } from '../src/scripts/data/competition-results/club/confederation/afc-champions-league-elite.js';
import { ASIAN_CUP_WINNERS_CUP_PATCHES as cupWinnersCup } from '../src/scripts/data/competition-results/club/confederation/asian-cup-winners-cup.js';
import { MANUAL_CLUB_SEEDS } from '../src/scripts/data/manual-club-seeds.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

test('亚洲超级杯1995至2002八届决赛与RSSSF记录一致，冠军不能由参赛栏位置推定', () => {
  assert.deepEqual(
    editions.map((edition) => [edition.year, ...edition.standings.map((row) => row.clubName)]),
    [
      [1995, '横滨飞翼', '泰国农民银行'],
      [1996, '城南FC', '湘南比马'],
      [1997, '利雅得新月', '浦项制铁'],
      [1998, '利雅得胜利', '浦项制铁'],
      [1999, '磐田喜悦', '吉达联合'],
      [2000, '利雅得新月', '清水心跳'],
      [2001, '水原三星蓝翼', '利雅得青年'],
      [2002, '水原三星蓝翼', '利雅得新月']
    ]
  );
  for (const edition of editions) {
    assert.equal(edition.quantity, 2);
    assert.equal(edition.standingMode, 'FINAL_ONLY');
    assert.equal(edition.championShare, null);
    assert.deepEqual(
      edition.standings.map((row) => row.placement),
      ['CHAMPION', 'RUNNER_UP']
    );
    assert.ok(edition.externalUrl?.endsWith(`${String(edition.year).slice(-2)}.html#sc`));
  }
  assert.match(
    editions.find((edition) => edition.year === 1998)!.remark!,
    /总比分1-1，凭客场进球夺冠/
  );
  assert.match(
    editions.find((edition) => edition.year === 1999)!.remark!,
    /总比分2-2，凭客场进球夺冠/
  );
  assert.match(editions.find((edition) => edition.year === 2002)!.remark!, /总比分1-1，点球4-2/);
  assert.equal(COMPETITION_SEEDS.filter((seed) => seed.key === 'asian-super-cup').length, 1);
  assert.deepEqual(
    Object.fromEntries(
      clubs.map((club) => [
        club.name,
        ['CHAMPION', 'RUNNER_UP'].map(
          (placement) =>
            editions
              .flatMap((edition) => edition.standings)
              .filter((row) => row.clubName === club.name && row.placement === placement).length
        )
      ])
    ),
    counts
  );
});

test('新增三队补齐原赛事名次，不混淆利雅得青年与迪拜青年或农民银行与曼谷银行', () => {
  const expected = [
    {
      uid: '106813',
      name: '水原三星蓝翼',
      champions: [
        ['1999-2000', 'FOURTH_PLACE'],
        ['2000-01', 'CHAMPION'],
        ['2001-02', 'CHAMPION']
      ],
      cup: [['1997-98', 'RUNNER_UP']],
      super: [
        ['2001', 'CHAMPION'],
        ['2002', 'CHAMPION']
      ]
    },
    {
      uid: '1535',
      name: '利雅得青年',
      champions: [['1992-93', 'RUNNER_UP']],
      cup: [['2000-01', 'CHAMPION']],
      super: [['2001', 'RUNNER_UP']]
    },
    {
      uid: '9000000005',
      name: '泰国农民银行',
      champions: [
        ['1993-94', 'CHAMPION'],
        ['1994-95', 'CHAMPION'],
        ['1995', 'THIRD_PLACE']
      ],
      cup: [],
      super: [['1995', 'RUNNER_UP']]
    }
  ];
  for (const club of expected) {
    const profile = MANUAL_CLUB_SEEDS.find((row) => row.uid === club.uid)!;
    assert.equal(profile.name, club.name);
    for (const [data, results] of [
      [championsLeague, club.champions],
      [cupWinnersCup, club.cup],
      [editions, club.super]
    ] as const) {
      assert.deepEqual(
        data.flatMap((edition) =>
          edition.standings
            .filter((row) => row.clubName === club.name)
            .map((row) => [edition.name, row.placement])
        ),
        results
      );
    }
  }
  assert.equal(MANUAL_CLUB_SEEDS.find((row) => row.uid === '106813')!.shortName, '水原三星');
  assert.equal(MANUAL_CLUB_SEEDS.find((row) => row.uid === '9000000005')!.exists, false);
});
