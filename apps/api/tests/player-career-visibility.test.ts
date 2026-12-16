import assert from 'node:assert/strict';
import test from 'node:test';
import { PlayersService } from '../src/players/players.service.js';
import { ClubsService } from '../src/clubs/clubs.service.js';
import type { PrismaService } from '../src/database/prisma.service.js';
import type { CatalogStatsService } from '../src/common/catalog-stats.service.js';

test('两种展示开关独立保存，完整经历表与球队名称汇总分别控制', async () => {
  const service = new PlayersService({} as PrismaService);
  for (const showInProfile of [true, false]) {
    for (const showInClubProfile of [true, false]) {
      const [row] = await service['buildCareerData']([
        { careerType: 'CLUB', showInProfile, showInClubProfile }
      ]);
      assert.equal(row.showInProfile, showInProfile);
      assert.equal(row.showInClubProfile, showInClubProfile);
      const result = service['attachCareerSummaries']({
        careers: [{ ...row, id: 'short-spell', club: { id: 'club', name: '短期球队' } }]
      } as never);
      assert.equal(result.careers?.length, 1);
      assert.equal(result.profileClubCareers.length, showInProfile ? 1 : 0);
      assert.deepEqual(result.profileClubNames, showInClubProfile ? ['短期球队'] : []);
    }
  }
  const [legacy] = await service['buildCareerData']([{ careerType: 'CLUB' }]);
  assert.equal(legacy.showInClubProfile, undefined);
  const [string] = await service['buildCareerData']([
    { careerType: 'CLUB', showInClubProfile: 'false' }
  ]);
  assert.equal(string.showInClubProfile, false);
  await assert.rejects(
    service['buildCareerData']([{ careerType: 'CLUB', showInClubProfile: 'invalid' }]),
    /布尔字段/
  );
});

test('俱乐部阵容、时间线和默认球队筛选按俱乐部展示过滤', async () => {
  let where: unknown;
  const service = new ClubsService(
    {
      playerCareer: {
        findMany: async (args: { where: unknown }) => {
          where = args.where;
          return [];
        }
      }
    } as unknown as PrismaService,
    {} as CatalogStatsService
  );
  const result = await service['getClubCareerProfile']('club');
  assert.deepEqual(where, {
    clubId: 'club',
    careerType: 'CLUB',
    showInClubProfile: true
  });
  assert.equal(result.careerTimeline.length, 0);
  assert.ok(result.lineupByPosition.every((group) => group.items.length === 0));
  assert.ok(result.representativeLineupByPosition.every((group) => group.items.length === 0));
  assert.deepEqual(service['buildWhere']({}).playerCareers, {
    some: { careerType: 'CLUB', showInClubProfile: true }
  });
  assert.equal(service['buildWhere']({ includeHidden: 'true' }).playerCareers, undefined);
});
