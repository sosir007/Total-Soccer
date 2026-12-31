import assert from 'node:assert/strict';
import test from 'node:test';
import { AFRICA_ASIA_SCOTLAND_CLUB_SEEDS as seeds } from '../src/scripts/data/africa-asia-scotland-club-seeds.js';
import { AFRICA_ASIA_SCOTLAND_HONOR_BATCHES as batches } from '../src/scripts/data/africa-asia-scotland-honor-batches.js';
import { expansionAliases } from '../src/scripts/data/club-expansion-sources.js';
import { MANUAL_CLUB_SEEDS } from '../src/scripts/data/manual-club-seeds.js';

const names = new Set(seeds.map((row) => row.name));
const standings = batches.flatMap((batch) =>
  batch.patches.flatMap((edition) =>
    edition.standings
      .filter((row) => names.has(row.clubName!))
      .map((row) => ({ ...row, edition, code: batch.code }))
  )
);

test('39队UID唯一，临时UID仅原位替换蒙特贝卢纳，费斯使用用户补充UID', () => {
  assert.equal(seeds.length, 39);
  assert.equal(new Set(seeds.map((row) => row.uid)).size, 39);
  assert.equal(names.size, 39);
  assert.equal(seeds.find((row) => row.name === '马格里布费斯')?.uid, '5380013');
  assert.deepEqual(
    seeds.filter((row) => row.oldUid).map((row) => [row.name, row.oldUid, row.uid]),
    [['蒙特贝卢纳', '9000000101', '1401311']]
  );
  for (const seed of seeds) {
    assert.equal(MANUAL_CLUB_SEEDS.filter((row) => row.uid === seed.uid).length, 1);
    assert.ok(seed.countryName && seed.confederationCode && seed.externalUrl);
  }
  assert.deepEqual(
    seeds
      .filter((row) => row.exists === false)
      .map((row) => row.name)
      .sort(),
    ['德黑兰帕斯', '拉希德', '第三拉纳克'].sort()
  );
});

test('别名按洲和国家精确映射，避免近名队和继承队误领荣誉', () => {
  const caf = expansionAliases('CAF');
  const afc = expansionAliases('AFC');
  assert.equal(caf['Al-Hilal'], '恩图曼新月');
  assert.equal(afc['Al-Hilal'], undefined);
  assert.equal(caf['Kénitra AC'], '盖尼特拉竞技');
  assert.equal(caf['RS Kénitra'], undefined);
  assert.equal(caf['MAS Fès'], '马格里布费斯');
  assert.equal(caf['WAF Fès'], undefined);
  assert.equal(caf['HUS Agadir'], '阿加迪尔哈萨尼亚');
  assert.equal(caf['Enugu Rangers'], '埃努古流浪者');
  assert.equal(caf['Enyimba'], '安耶巴国际');
  assert.equal(afc['Daewoo Royals'], '釜山IPark');
  assert.equal(afc['PAS Tehran'], '德黑兰帕斯');
  assert.equal(afc['PAS Hamedan'], undefined);
});

test('17项已有赛事合计359条目标名次，各赛事增量和名次位置固定', () => {
  assert.deepEqual(
    batches.map((batch) => [
      batch.code,
      batch.patches.reduce(
        (sum, e) => sum + e.standings.filter((s) => names.has(s.clubName!)).length,
        0
      )
    ]),
    [
      ['CAF_CHAMPIONS_LEAGUE', 53],
      ['CAF_CUP_WINNERS_CUP', 12],
      ['CAF_SUPER_CUP', 23],
      ['AFC_CHAMPIONS_LEAGUE_ELITE', 8],
      ['AFRO_ASIAN_CLUB_CHAMPIONSHIP', 6],
      ['ARAB_CLUB_CHAMPIONS_CUP', 21],
      ['ARAB_CUP_WINNERS_CUP', 2],
      ['ARAB_SUPER_CUP', 2],
      ['MOROCCO_BOTOLA_PRO', 85],
      ['MOROCCO_THRONE_CUP', 61],
      ['SCOTLAND_PREMIERSHIP', 10],
      ['SCOTLAND_CUP', 20],
      ['SCOTLAND_LEAGUE_CUP', 8],
      ['SCOTLAND_CHAMPIONSHIP', 35],
      ['SCOTLAND_CHALLENGE_CUP', 6],
      ['MOROCCO_SUPER_CUP', 6],
      ['MOROCCO_ELITE_CUP', 1]
    ]
  );
  assert.equal(standings.length, 359);
  assert.equal(standings.filter((row) => row.edition.includeInStats === false).length, 1);
  assert.equal(standings.filter((row) => row.clubName === '蒙特贝卢纳').length, 0);
  for (const batch of batches)
    for (const edition of batch.patches) {
      const slots = edition.standings.map((row) => row.placement + ':' + (row.standingOrder ?? 0));
      assert.equal(new Set(slots).size, slots.length, batch.code + ':' + edition.name);
    }
});

test('邓巴顿共享冠军保留流浪者原名次位置，历史精英杯亚军保持0分', () => {
  const shared = batches
    .find((row) => row.code === 'SCOTLAND_PREMIERSHIP')!
    .patches.find((row) => row.name === '1890-91')!;
  assert.equal(shared.championShare, 2);
  assert.deepEqual(
    shared.standings
      .filter((row) => row.placement === 'CHAMPION')
      .map((row) => [row.clubName, row.standingOrder]),
    [
      ['邓巴顿', 1],
      ['格拉斯哥流浪者', 0]
    ]
  );
  const display = standings.filter((row) => row.edition.includeInStats === false);
  assert.deepEqual(
    display.map((row) => [row.code, row.edition.name, row.clubName, row.placement]),
    [['MOROCCO_ELITE_CUP', '1955-56', '拉巴特联盟', 'RUNNER_UP']]
  );
  const fes = standings.filter(
    (row) => row.code === 'CAF_SUPER_CUP' && row.clubName === '马格里布费斯'
  );
  assert.deepEqual(
    fes.map((row) => [row.edition.name, row.placement]),
    [['2012', 'CHAMPION']]
  );
});
