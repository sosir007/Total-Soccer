import 'reflect-metadata';
import assert from 'node:assert/strict';
import test from 'node:test';
import { CountriesService } from '../src/countries/countries.service.js';
import { CatalogStatsService } from '../src/common/catalog-stats.service.js';
import type { PrismaService } from '../src/database/prisma.service.js';

const britain = { id: 'britain', uid: '-', name: '英国' };
const southVietnam = { id: 'south-vietnam', uid: '-', name: '南越' };

test('没有外部UID的国家在列表中按各自ID保留，真实重复UID仍合并', () => {
  const service = new CountriesService({} as PrismaService, {} as CatalogStatsService);
  const preferred = { id: 'england-2', uid: '765', shortName: '英格兰' };
  const result = service['dedupeCountriesByUid']([
    britain,
    southVietnam,
    { id: 'blank', uid: '' },
    { id: 'blank-2', uid: '' },
    { id: 'england-1', uid: '765' },
    preferred
  ]);
  assert.deepEqual(
    result.map((row) => row.id),
    ['britain', 'south-vietnam', 'blank', 'blank-2', 'england-2']
  );
});

test('英国、南越的占位UID不触发实体替换，也不查询其他占位国家', async () => {
  const prisma = {
    country: { findMany: () => assert.fail('占位UID不应查询相同UID国家') }
  } as unknown as PrismaService;
  const service = new CountriesService(prisma, {} as CatalogStatsService);
  assert.equal(await service['resolveCanonicalCountry'](britain), britain);
  assert.equal(await service['resolveCanonicalCountry'](southVietnam), southVietnam);
});

test('有真实UID的重复国家仍使用原有首选记录规则', async () => {
  const original = { id: 'england-1', uid: '765' };
  const preferred = { id: 'england-2', uid: '765', shortName: '英格兰' };
  const prisma = {
    country: {
      findMany: async (query: { where: { uid: string } }) => {
        assert.equal(query.where.uid, '765');
        return [original, preferred];
      }
    }
  } as unknown as PrismaService;
  const service = new CountriesService(prisma, {} as CatalogStatsService);
  assert.equal(await service['resolveCanonicalCountry'](original), preferred);
});

test('不能用占位UID直接打开随机国家详情', async () => {
  const prisma = {
    country: {
      findFirst: async (query: { where: { OR: unknown[] } }) => {
        assert.deepEqual(query.where.OR, [{ id: '-' }]);
        return null;
      }
    }
  } as unknown as PrismaService;
  const service = new CountriesService(prisma, {} as CatalogStatsService);
  await assert.rejects(service.findOne('-'), /国家不存在/);
});
