import assert from 'node:assert/strict';
import test from 'node:test';
import { Prisma } from '@prisma/client';
import { ClubsService } from '../src/clubs/clubs.service.js';
import { CountriesService } from '../src/countries/countries.service.js';
import type { PrismaService } from '../src/database/prisma.service.js';
import type { CatalogStatsService } from '../src/common/catalog-stats.service.js';

test('赛季资料自动按结束年归档，支持增删改并拒绝越权和重复赛季', async () => {
  let saved = { id: 'link', clubId: 'club', season: '1993-94', year: 1994 };
  const tx = {
    club: { findUnique: async () => ({ id: 'club' }) },
    clubSeasonLink: {
      findUnique: async () => saved,
      create: async ({ data }: { data: typeof saved }) => {
        saved = { ...data, id: 'link' };
        return saved;
      },
      update: async ({ data }: { data: typeof saved }) => {
        saved = { ...saved, ...data };
        return saved;
      },
      deleteMany: async ({ where }: { where: { id: string; clubId: string } }) => ({
        count: where.id === saved.id && where.clubId === saved.clubId ? 1 : 0
      })
    }
  };
  const service = new ClubsService(
    {
      ...tx,
      $transaction: async (fn: (client: typeof tx) => Promise<unknown>) => fn(tx)
    } as unknown as PrismaService,
    {} as CatalogStatsService
  );
  const created = await service.saveSeasonLink('club', {
    season: '1993-1994',
    externalUrl: 'https://example.com/season'
  });
  assert.equal(created.season, '1993-94');
  assert.equal(created.year, 1994);
  const updated = await service.saveSeasonLink(
    'club',
    { season: '1994-95', externalUrl: null },
    'link'
  );
  assert.equal(updated.year, 1995);
  assert.equal(updated.externalUrl, null);
  await assert.rejects(
    service.saveSeasonLink('other', { season: '1995' }, 'link'),
    /赛季资料不存在/
  );
  await assert.rejects(service.removeSeasonLink('other', 'link'), /赛季资料不存在/);
  assert.deepEqual(await service.removeSeasonLink('club', 'link'), { id: 'link' });
  tx.clubSeasonLink.create = async () => {
    throw new Prisma.PrismaClientKnownRequestError('duplicate', {
      code: 'P2002',
      clientVersion: 'test'
    });
  };
  await assert.rejects(service.saveSeasonLink('club', { season: '1994' }), /已存在/);
});

test('赛季资料拒绝错误赛季和非法链接，不触及数据库', async () => {
  const service = new ClubsService({} as PrismaService, {} as CatalogStatsService);
  for (const season of ['', '1994-1997', '1799', '2200-01', 'abc'])
    await assert.rejects(service.saveSeasonLink('club', { season }), /赛季/);
  for (const externalUrl of ['javascript:alert(1)', 'file:///tmp/a', 'not-url'])
    await assert.rejects(service.saveSeasonLink('club', { season: '1994', externalUrl }), /链接/);
});

test('1979-80至1988-89归1980-89，1989-90归1990-99，忽略旧归档和排序', async () => {
  const service = new ClubsService(
    {
      clubSeasonLink: {
        findMany: async () => [
          { id: 'a', season: '1986-87', year: 2000, sortOrder: 99 },
          { id: 'b', season: '1989-90', year: 1990, sortOrder: 0 },
          { id: 'c', season: '1990-91', year: 1991, sortOrder: 0 },
          { id: 'd', season: '1979-80', year: 1979, sortOrder: 99 },
          { id: 'e', season: '1988-89', year: 1988, sortOrder: 0 },
          { id: 'f', season: '1980', year: 1999, sortOrder: 0 }
        ]
      }
    } as unknown as PrismaService,
    {} as CatalogStatsService
  );
  const groups = await service['getClubSeasonLinkGroups']('club');
  assert.deepEqual(
    groups.map((group) => group.decade),
    ['1980-89', '1990-99']
  );
  assert.deepEqual(
    groups[0].items.map((row) => row.season),
    ['1979-80', '1980', '1986-87', '1988-89']
  );
  assert.deepEqual(
    groups[1].items.map((row) => row.season),
    ['1989-90', '1990-91']
  );
  assert.equal(groups[0].items[0].year, 1980);
});

function historyService() {
  let state = {
    countries: ['a', 'b', 'c'].map((id) => ({
      id,
      uid: id,
      name: id,
      isHistorical: id === 'a',
      detailRedirectCountryId: null as string | null
    })),
    links: [{ historicalCountryId: 'a', successorCountryId: 'b' }]
  };
  const tx = {
    country: {
      findMany: async () => state.countries,
      findUnique: async ({ where }: { where: { id: string } }) => {
        const row = state.countries.find((row) => row.id === where.id);
        return row
          ? {
              ...row,
              historicalSuccessors: state.links
                .filter((link) => link.historicalCountryId === row.id)
                .map((link) => ({
                  successorCountry: state.countries.find(
                    (row) => row.id === link.successorCountryId
                  )
                })),
              inheritedFromCountries: state.links
                .filter((link) => link.successorCountryId === row.id)
                .map((link) => ({
                  historicalCountry: state.countries.find(
                    (row) => row.id === link.historicalCountryId
                  )
                }))
            }
          : null;
      },
      update: async ({ where, data }: { where: { id: string }; data: Record<string, unknown> }) => {
        Object.assign(state.countries.find((row) => row.id === where.id)!, data);
      }
    },
    countrySuccessor: {
      findMany: async () => state.links,
      deleteMany: async ({
        where
      }: {
        where: { historicalCountryId: string; successorCountryId: { notIn: string[] } };
      }) => {
        state.links = state.links.filter(
          (link) =>
            link.historicalCountryId !== where.historicalCountryId ||
            where.successorCountryId.notIn.includes(link.successorCountryId)
        );
      },
      upsert: async ({ create }: { create: (typeof state.links)[number] }) => {
        if (
          !state.links.some(
            (row) =>
              row.historicalCountryId === create.historicalCountryId &&
              row.successorCountryId === create.successorCountryId
          )
        )
          state.links.push(create);
      }
    }
  };
  const prisma = {
    ...tx,
    $transaction: async (fn: (client: typeof tx) => Promise<unknown>) => {
      const before = structuredClone(state);
      try {
        return await fn(tx);
      } catch (error) {
        state = before;
        throw error;
      }
    }
  } as unknown as PrismaService;
  return new CountriesService(prisma, {} as CatalogStatsService);
}

test('历史关系精确读取原国家，事务更新多个继承对象和跳转，支持清空', async () => {
  const service = historyService();
  const saved = await service.saveHistory('a', {
    isHistorical: true,
    successorCountryIds: ['b', 'c', 'b'],
    detailRedirectCountryId: 'c'
  });
  assert.equal(saved.id, 'a');
  assert.equal(saved.detailRedirectCountryId, 'c');
  assert.deepEqual(
    saved.successorCountries.map((row) => row.id),
    ['b', 'c']
  );
  assert.deepEqual(
    (await service.findHistory('b')).inheritedFromCountries.map((row) => row.id),
    ['a']
  );
  const cleared = await service.saveHistory('a', {
    isHistorical: false,
    successorCountryIds: [],
    detailRedirectCountryId: null
  });
  assert.equal(cleared.isHistorical, false);
  assert.equal(cleared.detailRedirectCountryId, null);
  assert.equal(cleared.successorCountries.length, 0);
});

test('拒绝自指、无效国家及继承和跳转循环，失败不改变原关系', async () => {
  const service = historyService();
  const before = await service.findHistory('a');
  await assert.rejects(
    service.saveHistory('a', { isHistorical: true, successorCountryIds: ['a'] }),
    /自身/
  );
  await assert.rejects(
    service.saveHistory('a', { isHistorical: true, successorCountryIds: ['missing'] }),
    /不存在/
  );
  await assert.rejects(
    service.saveHistory('a', { isHistorical: false, successorCountryIds: ['b'] }),
    /清空/
  );
  await assert.rejects(
    service.saveHistory('b', { isHistorical: true, successorCountryIds: ['a'] }),
    /循环/
  );
  assert.deepEqual(await service.findHistory('a'), before);
  await service.saveHistory('a', {
    isHistorical: true,
    successorCountryIds: ['b'],
    detailRedirectCountryId: 'b'
  });
  await assert.rejects(
    service.saveHistory('b', {
      isHistorical: true,
      successorCountryIds: [],
      detailRedirectCountryId: 'a'
    }),
    /循环/
  );
  assert.equal((await service.findHistory('b')).isHistorical, false);
});
