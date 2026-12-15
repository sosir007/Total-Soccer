import assert from 'node:assert/strict';
import test from 'node:test';
import { PlayersService } from '../src/players/players.service.js';
import type { PrismaService } from '../src/database/prisma.service.js';

test('过世日期强制开启过世状态；日期未知时允许独立设置', async () => {
  const service = new PlayersService({} as PrismaService);
  const base = { uid: '-', chineseName: '测试' };
  const dated = await service['buildPlayerData']({
    ...base,
    deathDate: '2020-01-01',
    deceased: false
  });
  assert.equal(dated.data.deceased, true);
  for (const deceased of [true, false]) {
    const result = await service['buildPlayerData']({ ...base, deathDate: null, deceased });
    assert.equal(result.data.deceased, deceased);
    assert.equal(result.data.deathDate, null);
  }
});

test('成就名称和完整时期独立存储，原标题不做年份拆分', () => {
  const service = new PlayersService({} as PrismaService);
  const row = service['buildPlayerHonorData']({
    name: '700次以上出场',
    season: '1998-2015',
    isScoring: false
  });
  assert.equal(row.name, '700次以上出场');
  assert.equal(row.season, '1998-2015');
  assert.equal(
    service['buildPlayerHonorData']({ name: '1999候选名单', season: '' }).name,
    '1999候选名单'
  );
});

test('未绑定经历的荣誉可修改计分与备注，不强制绑定成年队', async () => {
  const service = new PlayersService({} as PrismaService);
  const row = await service['buildTeamHonorData']('player', {
    careerId: null,
    isScoring: false,
    remark: '待核'
  });
  assert.equal(row.careerId, null);
  assert.equal(row.isScoring, false);
  assert.equal(row.remark, '待核');
});
