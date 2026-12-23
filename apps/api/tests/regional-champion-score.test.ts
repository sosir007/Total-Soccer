import assert from 'node:assert/strict';
import test from 'node:test';
import { CompetitionStandingPlacement as Placement } from '@prisma/client';
import { ClubsService } from '../src/clubs/clubs.service.js';
import { PlayersService } from '../src/players/players.service.js';
import { HonorRulesService } from '../src/honor-rules/honor-rules.service.js';
import { regionalChampionCoefficient } from '../src/honor-rules/regional-champion-coefficient.js';
import { AUSTRIA_FOOTBALL_CHAMPIONSHIP_PATCHES } from '../src/scripts/data/competition-results/club/domestic/austria-football-championship.js';

const competition = {
  id: 'austria',
  code: 'AUSTRIA_FOOTBALL_CHAMPIONSHIP',
  name: '奥地利足球锦标赛',
  targetType: 'CLUB',
  scopeType: 'COUNTRY',
  category: '国内',
  level: '一级',
  format: '联赛',
  countryId: 'austria',
  confederationId: null,
  includeInStats: true,
  scopeCountries: [],
  scopeConfederations: [],
  editions: []
} as const;
const rule = {
  ...competition,
  name: '国内一级联赛',
  sortOrder: 0,
  baseScore: 8,
  championScore: 8,
  runnerUpScore: 3.2,
  thirdPlaceScore: 2,
  qualityCoefficient: 0.5,
  placementScope: 'LEAGUE_TOP_THREE',
  conversionType: 'NONE',
  coefficients: []
};

test('仅奥地利历史赛事1941冠军去重，德国冠军、其他赛季和亚季军不变', () => {
  for (const [code, year, placement, expected] of [
    ['AUSTRIA_FOOTBALL_CHAMPIONSHIP', 1941, Placement.CHAMPION, 0],
    ['GERMAN_FOOTBALL_CHAMPIONSHIP', 1941, Placement.CHAMPION, 1],
    ['AUSTRIA_BUNDESLIGA', 1941, Placement.CHAMPION, 1],
    ['AUSTRIA_FOOTBALL_CHAMPIONSHIP', 1940, Placement.CHAMPION, 1],
    ['AUSTRIA_FOOTBALL_CHAMPIONSHIP', 1942, Placement.CHAMPION, 1],
    ['AUSTRIA_FOOTBALL_CHAMPIONSHIP', null, Placement.CHAMPION, 1],
    ['AUSTRIA_FOOTBALL_CHAMPIONSHIP', 1941, Placement.RUNNER_UP, 1],
    ['AUSTRIA_FOOTBALL_CHAMPIONSHIP', 1941, Placement.THIRD_PLACE, 1]
  ] as const) {
    assert.equal(regionalChampionCoefficient(code, year, placement), expected);
  }
});

test('俱乐部汇总、球员计分和重算入口使用一致的去重系数', () => {
  const clubs = new ClubsService({} as never, {} as never);
  const players = new PlayersService({} as never);
  const rules = new HonorRulesService({} as never, {} as never);
  for (const [code, year, placement, expected] of [
    ['AUSTRIA_FOOTBALL_CHAMPIONSHIP', 1941, Placement.CHAMPION, 0],
    ['AUSTRIA_FOOTBALL_CHAMPIONSHIP', 1940, Placement.CHAMPION, 4],
    ['AUSTRIA_FOOTBALL_CHAMPIONSHIP', 1942, Placement.CHAMPION, 4],
    ['GERMAN_FOOTBALL_CHAMPIONSHIP', 1941, Placement.CHAMPION, 4],
    ['AUSTRIA_FOOTBALL_CHAMPIONSHIP', 1941, Placement.RUNNER_UP, 1.6],
    ['AUSTRIA_FOOTBALL_CHAMPIONSHIP', 1941, Placement.THIRD_PLACE, 1]
  ] as const) {
    const event = { ...competition, code };
    const clubScore = clubs['resolveHonorSummaryScore'](
      [rule] as never,
      event as never,
      placement,
      year,
      null,
      null,
      'LEAGUE_TOP_THREE'
    );
    const playerScore = players['resolveCompetitionStandingScoreDetail'](
      [rule] as never,
      event as never,
      placement,
      year,
      null,
      null,
      'LEAGUE_TOP_THREE'
    );
    assert.equal(clubScore?.score, expected);
    assert.equal(playerScore?.score, expected);
    assert.equal(
      rules['resolveStandingScore'](
        rule as never,
        event as never,
        placement,
        year,
        null,
        null,
        'LEAGUE_TOP_THREE'
      ),
      expected
    );
    if (expected === 0) {
      assert.match(clubScore!.ruleName, /仅展示/);
      assert.match(playerScore!.ruleName, /仅展示/);
      assert.equal(clubScore!.conversionCoefficient, 0);
    }
  }
});

test('0分地区冠军仍保留俱乐部汇总及重算的冠军次数', () => {
  const clubs = new ClubsService({} as never, {} as never);
  const row = clubs['createClubHonorSummaryRow']({ id: 'rapid', name: '维也纳快速' } as never);
  const record = {
    id: 'regional',
    placement: Placement.CHAMPION,
    edition: { name: '1940-41', season: '1940-41', year: 1941, competition }
  };
  const score = clubs['resolveHonorSummaryScore'](
    [rule] as never,
    competition as never,
    Placement.CHAMPION,
    1941,
    null,
    null,
    'LEAGUE_TOP_THREE'
  )!;
  clubs['addHonorSummaryPlacement'](row, record as never, score);
  assert.equal(row.championCount, 1);
  assert.equal(row.totalCount, 1);
  assert.equal(row.honorScore, 0);
  assert.equal(row.competitionStats.austria.details.CHAMPION[0].label, '1940-41');
  const rules = new HonorRulesService({} as never, {} as never);
  const stats = new Map();
  rules['addStandingStats'](stats, 'rapid', Placement.CHAMPION, 0);
  assert.equal(stats.get('rapid').championCount, 1);
  assert.equal(stats.get('rapid').honorScore, 0);
});

test('可重放的赛事数据保留原冠军及赛季，仅为1940-41冠军补充不计分说明', () => {
  const edition = AUSTRIA_FOOTBALL_CHAMPIONSHIP_PATCHES.find((row) => row.season === '1940-41')!;
  const champion = edition.standings.find((row) => row.placement === Placement.CHAMPION)!;
  assert.equal(champion.clubName, '维也纳快速');
  assert.match(champion.remark!, /仅展示不计分/);
  assert.equal(edition.championShare, null);
  assert.ok(
    edition.standings
      .filter((row) => row.placement !== Placement.CHAMPION)
      .every((row) => !row.remark?.includes('仅展示不计分'))
  );
  assert.ok(
    AUSTRIA_FOOTBALL_CHAMPIONSHIP_PATCHES.filter((row) => row.season !== '1940-41')
      .flatMap((row) => row.standings)
      .every((row) => !row.remark?.includes('仅展示不计分'))
  );
});
