import assert from 'node:assert/strict';
import test from 'node:test';
import type { PrismaService } from '../src/database/prisma.service.js';
import { PlayersService } from '../src/players/players.service.js';

const player = { uid: '-', chineseName: '测试球员' };

test('填写退役日期时后端强制退役；空日期保留手动状态', async () => {
  const service = new PlayersService({} as PrismaService);
  for (const date of ['2024-09-25', Date.UTC(2024, 8, 25)]) {
    const { data } = await service['buildPlayerData']({
      ...player,
      retirementDate: date,
      retired: false
    });
    assert.equal(data.retirementDate, Date.UTC(2024, 8, 25));
    assert.equal(data.retirementYear, null);
    assert.equal(data.retired, true);
  }
  for (const retired of [true, false]) {
    const { data } = await service['buildPlayerData']({ ...player, retirementDate: null, retired });
    assert.equal(data.retirementDate, null);
    assert.equal(data.retired, retired);
  }
  for (const retirementDate of ['invalid', '2024-02-30', '2024-13-01', Number.MAX_VALUE]) {
    await assert.rejects(service['buildPlayerData']({ ...player, retirementDate }), /退役日期/);
  }
});

test('只有退役年份时不补造日期，并强制退役；拒绝双重精度及非法年份', async () => {
  const service = new PlayersService({} as PrismaService);
  for (const year of [1977, '1977']) {
    const { data } = await service['buildPlayerData']({
      ...player,
      retirementYear: year,
      retired: false
    });
    assert.equal(data.retirementYear, 1977);
    assert.equal(data.retirementDate, null);
    assert.equal(data.retired, true);
  }
  for (const retirementYear of [1799, 2201, 1977.5, '1977-01-01', 'invalid', NaN]) {
    await assert.rejects(service['buildPlayerData']({ ...player, retirementYear }), /退役年份/);
  }
  await assert.rejects(
    service['buildPlayerData']({
      ...player,
      retirementDate: '1977-10-01',
      retirementYear: 1977
    }),
    /只能填写年份或完整日期中的一种/
  );
});

test('编辑其他资料保留年份，切换精度清除旧值，清空时间保留退役状态', async () => {
  let saved = {
    id: 'year-player',
    retirementDate: null as number | null,
    retirementYear: 1977 as number | null,
    retired: true
  };
  const tx = {
    player: {
      update: async ({ data }: { data: Partial<typeof saved> }) => {
        saved = { ...saved, ...data };
      }
    }
  };
  const service = new PlayersService({
    player: { findUnique: async () => saved },
    $transaction: async (fn: (transaction: typeof tx) => Promise<void>) => fn(tx)
  } as unknown as PrismaService);
  service['replaceNationalities'] = async () => {};
  service['syncInitialClub'] = async () => {};
  service.findOne = async () => saved as Awaited<ReturnType<PlayersService['findOne']>>;

  await service.update(saved.id, player);
  assert.equal(saved.retirementYear, 1977);
  assert.equal(saved.retirementDate, null);
  assert.equal(saved.retired, true);

  await service.update(saved.id, { ...player, retirementDate: '1977-10-01' });
  assert.equal(saved.retirementYear, null);
  assert.equal(saved.retirementDate, Date.UTC(1977, 9, 1));

  await service.update(saved.id, { ...player, retirementYear: 1977 });
  assert.equal(saved.retirementYear, 1977);
  assert.equal(saved.retirementDate, null);

  await service.update(saved.id, { ...player, retirementYear: null });
  assert.equal(saved.retirementYear, null);
  assert.equal(saved.retirementDate, null);
  assert.equal(saved.retired, true);

  await service.update(saved.id, { ...player, retired: false });
  assert.equal(saved.retired, false);
});

test('更新未传退役日期时保留旧值；显式清空后可以切换为现役', async () => {
  const date = Date.UTC(2024, 8, 25);
  let saved: Record<string, unknown> = {};
  const tx = {
    player: {
      update: async ({ data }: { data: typeof saved }) => {
        saved = data;
      }
    }
  };
  const service = new PlayersService({
    player: { findUnique: async () => ({ id: 'test-player', retirementDate: date }) },
    $transaction: async (fn: (transaction: typeof tx) => Promise<void>) => fn(tx)
  } as unknown as PrismaService);
  service['replaceNationalities'] = async () => {};
  service['syncInitialClub'] = async () => {};
  service.findOne = async () =>
    ({ id: 'test-player', ...saved }) as Awaited<ReturnType<PlayersService['findOne']>>;
  await service.update('test-player', { ...player, retired: false });
  assert.equal(saved.retirementDate, date);
  assert.equal(saved.retired, true);
  await service.update('test-player', { ...player, retirementDate: null, retired: false });
  assert.equal(saved.retirementDate, null);
  assert.equal(saved.retired, false);
});

test('手动录入的起止赛季保存为时间线可识别的格式，未知仍可留空', async () => {
  const service = new PlayersService({} as PrismaService);
  const [career] = await service['buildCareerData']([
    {
      careerType: 'CLUB',
      startYear: 1994,
      endYear: 2000,
      startSeason: '1994-1995',
      endSeason: '1999-2000'
    }
  ]);
  assert.equal(career.startSeason, '1994-95');
  assert.equal(career.endSeason, '1999-00');
  const [natural] = await service['buildCareerData']([
    { careerType: 'COUNTRY', startSeason: '1985', endSeason: '1989' }
  ]);
  assert.equal(natural.startSeason, '1985');
  const [unknown] = await service['buildCareerData']([{ careerType: 'CLUB' }]);
  assert.equal(unknown.startSeason, null);
  for (const [startSeason, endSeason] of [
    ['1985-1989', '1989'],
    ['2001-02', '1999-00'],
    ['abcd', '2000']
  ]) {
    await assert.rejects(
      service['buildCareerData']([{ careerType: 'CLUB', startSeason, endSeason }]),
      /赛季/
    );
  }
});
