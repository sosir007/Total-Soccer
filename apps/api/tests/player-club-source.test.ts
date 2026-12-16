import assert from 'node:assert/strict';
import test from 'node:test';
import { PlayersService } from '../src/players/players.service.js';
import type { PrismaService } from '../src/database/prisma.service.js';

test('有俱乐部经历时代表、初始来自经历；无经历保留手动字段', () => {
  const service = new PlayersService({} as PrismaService);
  const input = {
    primaryClub: '手动代表',
    club: { id: 'manual' },
    careers: [
      {
        id: 'a',
        careerType: 'CLUB',
        clubId: 'first',
        club: { id: 'first', name: '初始', uid: '1' },
        startYear: null,
        startSeason: '1998-99',
        isRepresentative: false,
        showInProfile: true
      },
      {
        id: 'b',
        careerType: 'CLUB',
        clubId: 'rep',
        club: { id: 'rep', name: '代表', uid: '2' },
        startYear: 2000,
        isRepresentative: true,
        showInProfile: true
      }
    ]
  };
  const derived = service['attachCareerSummaries'](input as never);
  assert.equal(derived.initialClubId, 'first');
  assert.equal(derived.clubId, 'rep');
  assert.equal(derived.primaryClub, '代表');
  input.careers[1].isRepresentative = false;
  assert.equal(service['attachCareerSummaries'](input as never).clubId, null);
  assert.equal(
    service['attachCareerSummaries']({ primaryClub: '手动', careers: [] }).primaryClub,
    '手动'
  );
});

test('空年份可保存赛季，位置组未提供时不覆盖，明确提供时可修改', async () => {
  const service = new PlayersService({} as PrismaService);
  const [row] = await service['buildCareerData']([
    {
      careerType: 'CLUB',
      startYear: null,
      endYear: null,
      startSeason: '1998-99',
      endSeason: '1999-00'
    }
  ]);
  assert.equal(row.startYear, null);
  assert.equal(row.startSeason, '1998-99');
  assert.equal(Object.hasOwn(row, 'positionGroup'), false);
  const [changed] = await service['buildCareerData']([
    { careerType: 'CLUB', positionGroup: '后场' }
  ]);
  assert.equal(changed.positionGroup, '后场');
});

test('球队经历汇总按俱乐部展示筛选，按效力时间去重且不改变球员经历表', () => {
  const service = new PlayersService({} as PrismaService);
  const careers = [
    {
      id: 'return',
      careerType: 'CLUB',
      club: { id: 'a', name: '甲队' },
      startYear: 2005,
      showInProfile: true,
      showInClubProfile: true,
      sortOrder: 0
    },
    {
      id: 'short-spell',
      careerType: 'CLUB',
      club: { id: 'hidden', name: '短期球队' },
      startYear: 1990,
      showInProfile: true,
      showInClubProfile: false,
      sortOrder: 1
    },
    {
      id: 'b',
      careerType: 'CLUB',
      club: { id: 'b', name: '乙队' },
      startSeason: '2000-01',
      showInProfile: false,
      showInClubProfile: true,
      sortOrder: 2
    },
    {
      id: 'first',
      careerType: 'CLUB',
      club: { id: 'a', name: '甲队' },
      startYear: 1995,
      showInProfile: true,
      showInClubProfile: true,
      sortOrder: 3
    },
    {
      id: 'country',
      careerType: 'COUNTRY',
      showInProfile: true,
      showInClubProfile: true,
      sortOrder: 4
    }
  ];
  const before = structuredClone(careers);
  const result = service['attachCareerSummaries']({ clubs: '旧文本', careers } as never);

  assert.deepEqual(result.profileClubNames, ['甲队', '乙队']);
  assert.deepEqual(
    result.profileClubCareers.map((career) => career.id),
    ['return', 'short-spell', 'first']
  );
  assert.deepEqual(careers, before);
  assert.deepEqual(
    result.countryCareers.map((career) => career.id),
    ['country']
  );
});

test('有经历但全部关闭或仅有国家队经历时不回退旧球队文本；无经历保留旧值', () => {
  const service = new PlayersService({} as PrismaService);
  const summarize = (careers?: unknown[]) =>
    service['attachCareerSummaries']({ clubs: '旧球队文本', careers } as never).profileClubNames;

  assert.deepEqual(summarize(), ['旧球队文本']);
  assert.deepEqual(summarize([]), ['旧球队文本']);
  assert.deepEqual(
    summarize([
      {
        careerType: 'CLUB',
        club: { id: 'a', name: '甲队' },
        showInProfile: true,
        showInClubProfile: false
      }
    ]),
    []
  );
  assert.deepEqual(summarize([{ careerType: 'COUNTRY', showInProfile: true }]), []);
});
