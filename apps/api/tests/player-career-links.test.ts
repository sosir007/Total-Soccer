import assert from 'node:assert/strict';
import test from 'node:test';
import { PlayersService } from '../src/players/players.service.js';
import { CountriesService } from '../src/countries/countries.service.js';
import type { PrismaService } from '../src/database/prisma.service.js';
import type { CatalogStatsService } from '../src/common/catalog-stats.service.js';

function fixture() {
  const rows = ['first', 'second'].map((id, index) => ({
    id,
    playerId: 'player',
    careerType: 'CLUB',
    clubId: 'club',
    countryId: null,
    nationalTeamLevel: 'SENIOR',
    startYear: 2000 + index * 10,
    endYear: 2005 + index * 10,
    startSeason: null,
    endSeason: null,
    _count: { teamHonors: 1 }
  }));
  const writes: unknown[] = [];
  const tx = {
    playerCareer: {
      findMany: async ({ include }: { include?: { _count?: unknown } }) =>
        include?._count ? rows : [],
      update: async (args: unknown) => {
        writes.push(args);
      },
      createMany: async (args: unknown) => {
        writes.push(args);
      },
      deleteMany: async (args: unknown) => {
        writes.push(args);
      }
    }
  };
  const service = new PlayersService({
    player: { findUnique: async () => ({ id: 'player' }) },
    club: { findUnique: async () => ({ id: 'club' }) },
    country: { findUnique: async () => ({ id: 'country' }) },
    $transaction: async (run: (client: typeof tx) => Promise<void>) => run(tx)
  } as unknown as PrismaService);
  service.findOne = async () => ({}) as Awaited<ReturnType<PlayersService['findOne']>>;
  return { rows, writes, service };
}

test('编辑、排序及新增经历保留已有编号，不删除已绑定荣誉的经历', async () => {
  const { rows, writes, service } = fixture();
  await service.saveCareers('player', {
    careers: [
      {
        ...rows[1],
        careerType: 'CLUB',
        nationalTeamLevel: 'SENIOR',
        appearances: 99,
        sortOrder: 0
      },
      { ...rows[0], careerType: 'CLUB', nationalTeamLevel: 'SENIOR', sortOrder: 1 },
      {
        careerType: 'COUNTRY',
        countryId: 'country',
        nationalTeamLevel: 'OLYMPIC',
        showInProfile: false,
        startYear: 1996,
        endYear: 1996
      }
    ]
  });
  const updates = writes.slice(0, 2) as Array<{
    where: { id: string };
    data: { appearances: number };
  }>;
  assert.deepEqual(
    updates.map((row) => row.where.id),
    ['second', 'first']
  );
  assert.equal(updates[0].data.appearances, 99);
  assert.equal(writes.length, 3);
});

test('旧客户端无编号可按同队不同年份精确匹配；模糊匹配被拒绝', async () => {
  const { rows, writes, service } = fixture();
  await service.saveCareers('player', {
    careers: rows.map((row) => ({
      ...row,
      id: undefined,
      careerType: 'CLUB',
      nationalTeamLevel: 'SENIOR'
    }))
  });
  assert.deepEqual(
    (writes as Array<{ where: { id: string } }>).map((row) => row.where.id),
    ['first', 'second']
  );
  writes.length = 0;
  await assert.rejects(
    service.saveCareers('player', { careers: [{ careerType: 'CLUB', clubId: 'club' }] }),
    /多段经历/
  );
  assert.deepEqual(writes, []);
});

test('切换俱乐部展示保留经历编号及已关联荣誉，旧请求未提供时不覆盖开关', async () => {
  const { rows, writes, service } = fixture();
  await service.saveCareers('player', {
    careers: rows.map((row, index) => ({
      ...row,
      careerType: 'CLUB',
      nationalTeamLevel: 'SENIOR',
      showInProfile: true,
      ...(index === 0 ? { showInClubProfile: false } : {})
    }))
  });
  const updates = writes as Array<{
    where: { id: string };
    data: { showInProfile: boolean; showInClubProfile?: boolean };
  }>;
  assert.equal(updates.length, 2);
  assert.equal(updates[0].where.id, 'first');
  assert.equal(updates[0].data.showInProfile, true);
  assert.equal(updates[0].data.showInClubProfile, false);
  assert.equal(updates[1].where.id, 'second');
  assert.equal(updates[1].data.showInClubProfile, undefined);
});

test('拒绝外来编号、重复编号、删除已关联经历和更换其球队', async () => {
  const { rows, writes, service } = fixture();
  const first = { ...rows[0], careerType: 'CLUB', nationalTeamLevel: 'SENIOR' } as const;
  for (const careers of [
    [{ ...first, id: 'foreign' }],
    [first, first],
    [],
    [{ ...first, clubId: 'other' }]
  ])
    await assert.rejects(service.saveCareers('player', { careers }));
  assert.deepEqual(writes, []);
});

test('未绑定荣誉的经历允许删除；国家队层级非法值被拒绝', async () => {
  const { rows, writes, service } = fixture();
  rows.forEach((row) => {
    row._count.teamHonors = 0;
  });
  await service.saveCareers('player', { careers: [] });
  assert.deepEqual(writes, [{ where: { playerId: 'player', id: { in: ['first', 'second'] } } }]);
  await assert.rejects(
    service.saveCareers('player', {
      careers: [{ careerType: 'COUNTRY', nationalTeamLevel: 'INVALID' as 'SENIOR' }]
    }),
    /层级/
  );
});

test('隐藏国家队经历保留维护原始记录，不进入详情国家队经历和国家时间线', async () => {
  const service = new PlayersService({} as PrismaService);
  const raw = [
    { id: 'senior', careerType: 'COUNTRY', showInProfile: true, nationalTeamLevel: 'SENIOR' },
    { id: 'olympic', careerType: 'COUNTRY', showInProfile: false, nationalTeamLevel: 'OLYMPIC' }
  ];
  const result = service['attachCareerSummaries']({ careers: raw } as never);
  assert.deepEqual(
    result.countryCareers.map((row) => row.id),
    ['senior']
  );
  assert.equal(result.careers?.length, 2);
  let where: unknown;
  const countries = new CountriesService(
    {
      countrySuccessor: { findMany: async () => [] },
      playerCareer: {
        findMany: async (args: { where: unknown }) => {
          where = args.where;
          return [];
        }
      },
      player: { findMany: async () => [] }
    } as unknown as PrismaService,
    {} as CatalogStatsService
  );
  await countries['getCountryCareerProfile']('country');
  assert.deepEqual(where, {
    OR: [{ countryId: 'country' }],
    careerType: 'COUNTRY',
    showInProfile: true,
    nationalTeamLevel: 'SENIOR'
  });
});
