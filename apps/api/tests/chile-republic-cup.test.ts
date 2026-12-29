import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CHILE_REPUBLIC_CUP_CODE as code,
  CHILE_REPUBLIC_CUP_CLUBS as clubs,
  CHILE_REPUBLIC_CUP_EXPECTED as expected,
  CHILE_REPUBLIC_CUP_PATCHES as editions,
  CHILE_REPUBLIC_CUP_EXPECTED_SCORES as scores,
  CHILE_REPUBLIC_CUP_METADATA as metadata
} from '../src/scripts/data/competition-results/club/domestic/chile-republic-cup.js';
import { CHILE_CUP_PATCHES } from '../src/scripts/data/competition-results/club/domestic/chile-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

test('唯一1983赛季独立建档，1984实际比赛日期不产生重复届次', () => {
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'chile-republic-cup').length, 1);
  assert.deepEqual(expected, { editions: 1, standings: 1 });
  assert.equal(editions.length, 1);
  const edition = editions[0];
  assert.equal(edition.competitionCode, code);
  assert.equal(edition.name, '1983');
  assert.equal(edition.season, '1983');
  assert.equal(edition.year, 1983);
  assert.equal(edition.quantity, 22);
  assert.match(edition.remark!, /1984-03-07.*1-0/);
  assert.equal(CHILE_CUP_PATCHES.find((row) => row.name === '1983')?.competitionCode, 'CHILE_CUP');
  assert.notEqual(code, 'CHILE_CUP');
});

test('只关联库内天主教大学冠军，用户确认纳瓦尔亚军暂留来源，不造季殿军', () => {
  assert.deepEqual(
    clubs.map((club) => [club.uid, club.name]),
    [['403', '天主教大学']]
  );
  const edition = editions[0];
  assert.equal(edition.standingMode, 'FINAL_ONLY');
  assert.equal(edition.includeInStats, true);
  assert.equal(edition.championShare, null);
  assert.equal(edition.championGroupKey, null);
  assert.deepEqual(
    edition.standings.map((row) => [row.placement, row.clubName]),
    [['CHAMPION', '天主教大学']]
  );
  assert.match(edition.remark!, /亚军纳瓦尔未入库.*不新建球队/);
  assert.match(edition.remark!, /不推定季殿军/);
});

test('冠军按独立二级杯赛计1分，联赛奖励积分及保级资格不另计荣誉', () => {
  assert.deepEqual(scores, { 天主教大学: 1 });
  assert.match(metadata.notes!.join(' '), /基础冠亚2\/1.*实际1\/0.5分/);
  assert.match(metadata.notes!.join(' '), /不另增平台荣誉或改写联赛名次/);
  assert.match(metadata.notes!.join(' '), /dataComplete=false/);
  assert.match(metadata.notes!.join(' '), /不自动关联球员/);
});
