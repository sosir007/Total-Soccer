import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CONCACAF_GIANTS_CUP_CLUBS,
  CONCACAF_GIANTS_CUP_CODE,
  CONCACAF_GIANTS_CUP_METADATA,
  CONCACAF_GIANTS_CUP_PATCHES,
  CONCACAF_GIANTS_CUP_URL
} from '../src/scripts/data/competition-results/club/confederation/concacaf-giants-cup.js';

test('巨人杯独立记录唯一2001届，12队且无冠军分摊', () => {
  assert.equal(CONCACAF_GIANTS_CUP_PATCHES.length, 1);
  const [edition] = CONCACAF_GIANTS_CUP_PATCHES;
  assert.equal(edition.competitionCode, 'CONCACAF_GIANTS_CUP');
  assert.equal(edition.year, 2001);
  assert.equal(edition.name, '2001');
  assert.equal(edition.season, '2001');
  assert.equal(edition.quantity, 12);
  assert.equal(edition.championShare, null);
  assert.equal(edition.championGroupKey, null);
  assert.equal(edition.externalUrl, CONCACAF_GIANTS_CUP_URL);
});

test('三家现有球队关联冠亚季军，不新增缺失的通讯队', () => {
  assert.deepEqual(
    CONCACAF_GIANTS_CUP_CLUBS.map((club) => [club.uid, club.name]),
    [
      ['1253', '墨西哥美洲'],
      ['1913', '华盛顿联'],
      ['102367', '萨普里萨']
    ]
  );
  assert.deepEqual(CONCACAF_GIANTS_CUP_PATCHES[0].standings, [
    { placement: 'CHAMPION', clubName: '墨西哥美洲' },
    { placement: 'RUNNER_UP', clubName: '华盛顿联' },
    { placement: 'THIRD_PLACE', clubName: '萨普里萨' }
  ]);
});

test('真实季军赛口径，不把两个四强推定为季殿军，缺项保留史实', () => {
  const [edition] = CONCACAF_GIANTS_CUP_PATCHES;
  assert.equal(edition.standingMode, 'THIRD_PLACE_MATCH');
  assert.ok(edition.remark?.includes('墨西哥美洲2-0华盛顿联'));
  assert.ok(edition.remark?.includes('萨普里萨3-1危地马拉通讯队'));
  assert.ok(edition.remark?.includes('通讯队尚未入库，殿军不关联'));
  assert.ok(edition.remark?.includes('季军、殿军只展示不计分'));
});

test('保留官方性质及季军赛出处，项目分级与官方级别区分', () => {
  assert.equal(CONCACAF_GIANTS_CUP_METADATA.competitionCode, CONCACAF_GIANTS_CUP_CODE);
  assert.equal(CONCACAF_GIANTS_CUP_METADATA.scope, 'confederation');
  assert.equal(CONCACAF_GIANTS_CUP_METADATA.dataKind, 'competition-patches');
  assert.ok(
    CONCACAF_GIANTS_CUP_METADATA.sources.some((source) => source.url.includes('concacaf.com/'))
  );
  assert.ok(
    CONCACAF_GIANTS_CUP_METADATA.sources.some((source) => source.url.endsWith('cacups01.html#gc'))
  );
  assert.ok(CONCACAF_GIANTS_CUP_METADATA.notes.some((note) => note.includes('非足联官方级别认定')));
});
