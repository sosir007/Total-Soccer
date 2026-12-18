import assert from 'node:assert/strict';
import test from 'node:test';
import { ClubsService } from '../src/clubs/clubs.service.js';
import type { PrismaService } from '../src/database/prisma.service.js';
import type { CatalogStatsService } from '../src/common/catalog-stats.service.js';

test('俱乐部详情保留仅展示赛事，荣誉汇总仍排除这些记录', async () => {
  const rows = [true, false].map((includeInStats) => ({
    id: includeInStats ? 'cup-standing' : 'super-cup-standing',
    clubId: 'club',
    placement: 'CHAMPION',
    edition: {
      name: '1969',
      season: '1969',
      year: 1969,
      host: '南斯拉夫',
      externalUrl: null,
      competition: {
        id: includeInStats ? 'cup' : 'super-cup',
        code: includeInStats ? 'YUGOSLAV_CUP' : 'YUGOSLAV_SUPER_CUP',
        name: includeInStats ? '南斯拉夫杯' : '南斯拉夫超级杯',
        targetType: 'CLUB',
        category: '国内',
        level: includeInStats ? '一级' : '三级',
        format: '杯赛',
        sortOrder: 5860,
        includeInStats
      }
    }
  }));
  const prisma = {
    competitionStanding: {
      findMany: async (query: {
        where: { edition: { competition: { includeInStats?: boolean } } };
      }) =>
        rows.filter(
          (row) =>
            query.where.edition.competition.includeInStats === undefined ||
            row.edition.competition.includeInStats ===
              query.where.edition.competition.includeInStats
        )
    }
  } as unknown as PrismaService;
  const service = new ClubsService(prisma, {} as CatalogStatsService);
  const groups = await service['getClubHonorGroups']('club');
  assert.deepEqual(
    groups.map((group) => group.competition.code),
    ['YUGOSLAV_CUP', 'YUGOSLAV_SUPER_CUP']
  );
  assert.equal(groups[1].competition.includeInStats, false);
  assert.equal(groups[1].placements.CHAMPION[0].season, '1969');
  const scoringRows = await service['getClubHonorSummaryRecords']({}, ['club']);
  assert.deepEqual(
    scoringRows.map((row) => row.id),
    ['cup-standing']
  );
});
