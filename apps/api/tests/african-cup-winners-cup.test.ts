import assert from 'node:assert/strict';
import test from 'node:test';
import {
  AFRICAN_CUP_WINNERS_CUP_CLUBS as clubs,
  AFRICAN_CUP_WINNERS_CUP_CODE as code,
  AFRICAN_CUP_WINNERS_CUP_EXPECTED_COUNTS as counts,
  AFRICAN_CUP_WINNERS_CUP_PATCHES as editions
} from '../src/scripts/data/competition-results/club/confederation/african-cup-winners-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (year: number) => editions.find((row) => row.year === year)!;
const podium = (year: number) =>
  edition(year).standings.map((row) => [row.placement, row.clubName]);
const years = (clubName: string, placement: string) =>
  editions
    .filter((row) =>
      row.standings.some(
        (standing) => standing.clubName === clubName && standing.placement === placement
      )
    )
    .map((row) => row.year);

test('1975至2003共29个独立自然年届次，不延伸到2004合并后的新赛事', () => {
  assert.equal(editions.length, 29);
  assert.deepEqual(
    editions.map((row) => row.year),
    Array.from({ length: 29 }, (_, i) => 1975 + i)
  );
  assert.equal(edition(1974), undefined);
  assert.equal(edition(2004), undefined);
  assert.equal(new Set(editions.map((row) => row.name)).size, 29);
  for (const row of editions) {
    assert.equal(row.competitionCode, code);
    assert.equal(row.name, String(row.year));
    assert.equal(row.season, String(row.year));
    assert.equal(row.standingMode, 'FINAL_ONLY');
    assert.equal(row.quantity, null);
    assert.equal(row.host, null);
    assert.equal(row.championShare, null);
    assert.equal(row.championGroupKey, null);
    assert.match(row.externalUrl!, new RegExp(`/${row.year}_African_Cup_Winners%27_Cup$`));
    assert.ok(
      row.standings.every((standing) => ['CHAMPION', 'RUNNER_UP'].includes(standing.placement))
    );
    assert.equal(
      new Set(row.standings.map((standing) => standing.placement)).size,
      row.standings.length
    );
  }
});

test('1978历史队名正确关联NA Hussein Dey，不能按库内英文名误归其他球队', () => {
  const club = clubs.find((row) => row.name === '侯赛因德尔胜利竞技')!;
  assert.equal(club.uid, '5360150');
  assert.equal(club.countryName, '阿尔及利亚');
  assert.deepEqual(podium(1978), [['RUNNER_UP', '侯赛因德尔胜利竞技']]);
  assert.match(edition(1978).remark!, /MA Hussein-Dey.*NA Hussein Dey/);
  assert.match(edition(1978).remark!, /总比分5-2/);
});

test('点球和客场进球只按最终冠军，末回合输球不颠倒2000及2002名次', () => {
  assert.deepEqual(podium(1984), [
    ['CHAMPION', '开罗国民'],
    ['RUNNER_UP', '雅温得加农炮']
  ]);
  assert.match(edition(1984).remark!, /总比分1-1.*点球4-2/);
  assert.deepEqual(podium(2000), [
    ['CHAMPION', '扎马雷克'],
    ['RUNNER_UP', '雅温得加农炮']
  ]);
  assert.match(edition(2000).remark!, /总比分4-3.*客场0-2/);
  assert.deepEqual(podium(2002), [
    ['CHAMPION', '卡萨布兰卡维达德'],
    ['RUNNER_UP', '阿散蒂科托科']
  ]);
  assert.match(edition(2002).remark!, /总比分2-2.*客场进球夺冠/);
  assert.match(edition(1987).remark!, /3-3.*客场进球/);
  assert.deepEqual(podium(2003), [
    ['CHAMPION', '沙希尔星'],
    ['RUNNER_UP', '布里奇']
  ]);
  assert.match(edition(2003).remark!, /客场0-2.*主场3-0/);
});

test('33个库外名次留空，全库外届次仍保留结果，来源差异不擅自造队', () => {
  assert.equal(29 * 2 - editions.flatMap((row) => row.standings).length, 33);
  assert.equal(editions.filter((row) => row.standings.length === 0).length, 11);
  assert.deepEqual(podium(1975), []);
  assert.match(edition(1975).remark!, /冠军Tonnerre Yaoundé，亚军Stella Club d’Adjamé/);
  assert.match(edition(1975).remark!, /总比分5-1/);
  assert.deepEqual(podium(1989), []);
  assert.match(edition(1989).remark!, /Bendel United.*Esan F.C./);
  assert.match(edition(1998).remark!, /冠军ES Tunis，亚军Primeiro de Agosto/);
  assert.equal(
    clubs.some((club) => club.name === 'ES Tunis'),
    false
  );
  for (const row of editions) {
    if (row.standings.length < 2) assert.match(row.remark!, /库外名次留空/);
    assert.ok(
      row.standings.every((standing) => clubs.some((club) => club.name === standing.clubName))
    );
  }
});

test('15队逐年核对14冠11亚25条93.6分，开罗三连冠各自独立计一次', () => {
  const expectedYears: Record<string, [number[], number[]]> = {
    布里奇: [[], [1995, 2003]],
    开罗国民: [[1984, 1985, 1986, 1993], []],
    沙希尔星: [[1997, 2003], []],
    马赞姆贝: [[1980], []],
    卡比利亚: [[1995], []],
    扎马雷克: [[2000], []],
    卡萨布兰卡维达德: [[2002], []],
    侯赛因德尔胜利竞技: [[], [1978]],
    埃努古流浪者: [[1977], []],
    雅温得加农炮: [[1979], [1977, 1984, 2000]],
    突尼斯希望: [[1998], [1987]],
    非洲人: [[], [1990, 1999]],
    拉巴特皇家武装: [[], [1997]],
    凯萨酋长: [[2001], []],
    阿散蒂科托科: [[], [2002]]
  };
  const placements = ['CHAMPION', 'RUNNER_UP'];
  const rows = editions.flatMap((row) => row.standings);
  assert.equal(clubs.length, 15);
  assert.equal(rows.length, 25);
  assert.deepEqual(
    placements.map((p) => rows.filter((row) => row.placement === p).length),
    [14, 11]
  );
  for (const club of clubs) {
    const actual = placements.map((p) => years(club.name, p));
    assert.deepEqual(actual, expectedYears[club.name], club.name);
    assert.deepEqual(
      actual.map((row) => row.length),
      counts[club.name]
    );
  }
  assert.equal(
    Math.round(
      rows.reduce((sum, row) => sum + (row.placement === 'CHAMPION' ? 4.8 : 2.4), 0) * 100
    ),
    9360
  );
});

test('唯一注册非洲优胜者杯为俱乐部足联赛事，与亚洲欧洲赛事独立', () => {
  assert.equal(code, 'CAF_CUP_WINNERS_CUP');
  const entries = COMPETITION_SEEDS.filter((row) => row.key === 'african-cup-winners-cup');
  assert.equal(entries.length, 1);
  assert.equal(entries[0].dataKind, 'competition-patches');
  assert.equal(entries[0].target, 'club');
  assert.equal(entries[0].scope, 'confederation');
  assert.deepEqual(entries[0].dataFiles, [
    'src/scripts/data/competition-results/club/confederation/african-cup-winners-cup.ts'
  ]);
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'asian-cup-winners-cup').length, 1);
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'uefa-cup-winners-cup').length, 1);
});
