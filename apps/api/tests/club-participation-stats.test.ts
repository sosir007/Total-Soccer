import assert from 'node:assert/strict';
import test from 'node:test';
import { PlayerCareerType } from '@prisma/client';
import { CatalogStatsService } from '../src/common/catalog-stats.service.js';
import type { PrismaService } from '../src/database/prisma.service.js';

type Career = {
  clubId: string | null;
  playerId: string;
  careerType: PlayerCareerType;
  showInProfile: boolean;
  showInClubProfile: boolean;
  isLegend: boolean;
  isRepresentative: boolean;
  player: { pa: number | null };
};

function career(
  clubId: string,
  playerId: string,
  pa: number | null,
  overrides: Partial<Career> = {}
): Career {
  return {
    clubId,
    playerId,
    careerType: PlayerCareerType.CLUB,
    showInProfile: true,
    showInClubProfile: true,
    isLegend: true,
    isRepresentative: false,
    player: { pa },
    ...overrides
  };
}

function fixture(careers: Career[]) {
  let queries = 0;
  const prisma = {
    player: {
      groupBy: async () => {
        throw new Error('俱乐部代表统计不得读取球员基础关联球队');
      }
    },
    playerCareer: {
      findMany: async ({
        where
      }: NonNullable<Parameters<PrismaService['playerCareer']['findMany']>[0]>) => {
        queries += 1;
        const clubFilter = where?.clubId as { in?: string[]; not?: null };
        return careers.filter(
          (row) =>
            (clubFilter.in ? clubFilter.in.includes(row.clubId ?? '') : row.clubId !== null) &&
            row.careerType === where?.careerType &&
            row.showInClubProfile === where?.showInClubProfile &&
            (where?.isLegend === undefined || row.isLegend === where.isLegend)
        );
      }
    }
  } as unknown as PrismaService;
  return { service: new CatalogStatsService(prisma), queryCount: () => queries };
}

test('俱乐部代表按传奇经历去重，国际米兰两名传奇的代表总 PA 与阵容一致', async () => {
  const { service } = fixture([
    career('inter', 'facchetti', 184, { isRepresentative: true }),
    career('inter', 'brehme', 182),
    career('inter', 'brehme', 182),
    career('inter', 'hidden', 199, { showInClubProfile: false }),
    career('inter', 'national', 190, { careerType: PlayerCareerType.COUNTRY }),
    career('juventus', 'cabrini', 178),
    career('juventus', 'van-der-sar', 181, { isLegend: false })
  ]);
  const representatives = await service.getClubParticipationStats(['inter', 'juventus']);
  const lineup = await service.getClubLineupParticipationStats(['inter', 'juventus']);
  assert.deepEqual(representatives.get('inter'), {
    playerCount: 2,
    totalPa: 366,
    averagePa: 183
  });
  assert.deepEqual(lineup.get('inter'), representatives.get('inter'));
  assert.deepEqual(representatives.get('juventus'), {
    playerCount: 1,
    totalPa: 178,
    averagePa: 178
  });
  assert.deepEqual(lineup.get('juventus'), {
    playerCount: 2,
    totalPa: 359,
    averagePa: 179.5
  });
});

test('仅代表标记不计入传奇统计，没有传奇时不回退基础关联', async () => {
  const { service } = fixture([
    career('ordinary', 'player', 180, { isLegend: false, isRepresentative: true })
  ]);
  const representatives = await service.getClubParticipationStats(['ordinary', 'legacy-only']);
  assert.equal(representatives.has('ordinary'), false);
  assert.equal(representatives.has('legacy-only'), false);
  assert.equal(
    (await service.getClubLineupParticipationStats(['ordinary'])).get('ordinary')?.totalPa,
    180
  );
});

test('多队传奇分别计入各队，缺失 PA 不参与平均值，零值 PA 保留', async () => {
  const { service } = fixture([
    career('first', 'shared', 180),
    career('second', 'shared', 180),
    career('first', 'unknown', null),
    career('zero', 'zero-player', 0),
    career('unknown', 'unknown-player', null)
  ]);
  const stats = await service.getClubParticipationStats();
  assert.deepEqual(stats.get('first'), { playerCount: 2, totalPa: 180, averagePa: 180 });
  assert.deepEqual(stats.get('second'), { playerCount: 1, totalPa: 180, averagePa: 180 });
  assert.deepEqual(stats.get('zero'), { playerCount: 1, totalPa: 0, averagePa: 0 });
  assert.deepEqual(stats.get('unknown'), { playerCount: 1, totalPa: null, averagePa: null });
});

test('空俱乐部范围不查询全部球队', async () => {
  const { service, queryCount } = fixture([career('club', 'player', 180)]);
  assert.equal((await service.getClubParticipationStats([])).size, 0);
  assert.equal((await service.getClubLineupParticipationStats([])).size, 0);
  assert.equal(queryCount(), 0);
});

test('球员详情展示和俱乐部展示独立控制，隐藏俱乐部经历不参与阵容与传奇统计', async () => {
  const { service } = fixture([
    career('club', 'player-only', 190, { showInProfile: true, showInClubProfile: false }),
    career('club', 'club-only', 180, { showInProfile: false, showInClubProfile: true }),
    career('club', 'both', 170),
    career('hidden-club', 'neither', 200, { showInProfile: false, showInClubProfile: false })
  ]);
  for (const stats of [
    await service.getClubParticipationStats(['club', 'hidden-club']),
    await service.getClubLineupParticipationStats(['club', 'hidden-club'])
  ]) {
    assert.deepEqual(stats.get('club'), { playerCount: 2, totalPa: 350, averagePa: 175 });
    assert.equal(stats.has('hidden-club'), false);
  }
});
