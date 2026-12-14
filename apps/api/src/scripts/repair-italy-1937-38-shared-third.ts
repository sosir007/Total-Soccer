import assert from 'node:assert/strict';
import { Prisma } from '@prisma/client';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import { ClubsService } from '../clubs/clubs.service.js';
import { PrismaService } from '../database/prisma.service.js';
import { ITALY_SERIE_A_PATCHES } from './data/competition-patches/club/domestic/italy-serie-a.js';
import { runSeed } from './helpers/competition-seed.js';

// 定向迁移旧 standingOrder=0 的米兰季军，保留原ID及球员荣誉关联。
const prisma = new PrismaService();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const patch = ITALY_SERIE_A_PATCHES.find((row) => row.season === '1937-38')!;

async function main() {
  assert.equal(patch.standingMode, 'DOUBLE_THIRD_PLACE');
  const service = new ClubsService(prisma, new CatalogStatsService(prisma));
  const result = await prisma.$transaction(
    async (tx) => {
      const competition = await tx.competition.findUniqueOrThrow({
        where: { code: 'ITALY_SERIE_A' }
      });
      assert.equal(competition.targetType, 'CLUB');
      assert.equal(competition.category, '国内');
      assert.equal(competition.format, '联赛');
      const clubs = await tx.club.findMany({ where: { uid: { in: ['1099', '1132'] } } });
      assert.equal(clubs.length, 2, '两个俱乐部UID必须唯一');
      const milan = clubs.find((club) => club.uid === '1099')!;
      const genoa = clubs.find((club) => club.uid === '1132')!;
      assert.equal(milan.name, 'AC米兰');
      assert.equal(genoa.name, '热那亚');
      const readEditions = () =>
        tx.competitionEdition.findMany({
          where: { competitionId: competition.id },
          include: {
            standings: {
              include: { playerTeamHonors: { orderBy: { id: 'asc' } }, club: true },
              orderBy: { id: 'asc' }
            }
          },
          orderBy: { id: 'asc' }
        });
      const before = await readEditions();
      const matches = before.filter((row) => row.season === patch.season);
      assert.equal(matches.length, 1, '仅匹配1937-38届次');
      const edition = matches[0];
      assert.equal(edition.name, patch.name);
      assert.equal(edition.year, patch.year);
      const wasShared = edition.standingMode === 'DOUBLE_THIRD_PLACE';
      assert.ok(wasShared || edition.standingMode === 'LEAGUE_TOP_THREE');
      const thirds = edition.standings.filter((row) => row.placement === 'THIRD_PLACE');
      const oldMilan = thirds.find((row) => row.clubId === milan.id)!;
      assert.ok(oldMilan, '必须保留米兰原有季军记录');
      assert.equal(oldMilan.standingOrder, wasShared ? 1 : 0);
      assert.equal(thirds.length, wasShared ? 2 : 1);
      assert.equal(edition.standings.length, wasShared ? 4 : 3);
      if (wasShared) {
        assert.equal(thirds.find((row) => row.clubId === genoa.id)?.standingOrder, 2);
      }
      for (const placement of ['CHAMPION', 'RUNNER_UP'] as const) {
        const row = edition.standings.filter((standing) => standing.placement === placement);
        assert.equal(row.length, 1);
        assert.equal(row[0].club?.name, placement === 'CHAMPION' ? '国际米兰' : '尤文图斯');
      }
      if (validateOnly) return { mode: 'validate', wasShared, editionId: edition.id };

      if (!verifyOnly) {
        if (
          edition.standingMode !== patch.standingMode ||
          edition.remark !== patch.remark ||
          edition.externalUrl !== patch.externalUrl
        ) {
          await tx.competitionEdition.update({
            where: { id: edition.id },
            data: {
              standingMode: patch.standingMode,
              remark: patch.remark,
              externalUrl: patch.externalUrl
            }
          });
        }
        for (const [club, standingOrder] of [
          [milan, 1],
          [genoa, 2]
        ] as const) {
          const expected = patch.standings.find((row) => row.clubName === club.name)!;
          const existing = thirds.find((row) => row.clubId === club.id);
          if (!existing) {
            await tx.competitionStanding.create({
              data: {
                editionId: edition.id,
                placement: 'THIRD_PLACE',
                standingOrder,
                clubId: club.id,
                remark: expected.remark
              }
            });
          } else if (
            existing.standingOrder !== standingOrder ||
            existing.remark !== expected.remark
          ) {
            await tx.competitionStanding.update({
              where: { id: existing.id },
              data: { standingOrder, remark: expected.remark }
            });
          }
        }
      }

      const after = await readEditions();
      const updated = after.find((row) => row.id === edition.id)!;
      assert.equal(updated.standingMode, patch.standingMode);
      assert.equal(updated.remark, patch.remark);
      assert.equal(updated.externalUrl, patch.externalUrl);
      assert.equal(updated.standings.length, 4);
      assert.deepEqual(
        after.filter((row) => row.id !== edition.id),
        before.filter((row) => row.id !== edition.id),
        '其他意甲届次和全部既有球员关联保持不变'
      );
      const { standings: originalStandings, ...originalEdition } = edition;
      const { standings: updatedStandings, ...updatedEdition } = updated;
      assert.deepEqual(
        {
          ...updatedEdition,
          standingMode: edition.standingMode,
          remark: edition.remark,
          externalUrl: edition.externalUrl,
          updatedAt: edition.updatedAt
        },
        originalEdition
      );
      for (const original of originalStandings) {
        const current = updatedStandings.find((row) => row.id === original.id)!;
        assert.ok(current, '不得删除或重建已有名次');
        if (original.id === oldMilan.id) {
          assert.deepEqual(
            {
              ...current,
              standingOrder: original.standingOrder,
              remark: original.remark,
              updatedAt: original.updatedAt
            },
            original
          );
        } else {
          assert.deepEqual(current, original);
        }
      }
      for (const [club, order] of [
        [milan, 1],
        [genoa, 2]
      ] as const) {
        const row = updatedStandings.filter((standing) => standing.clubId === club.id);
        assert.equal(row.length, 1);
        assert.equal(row[0].placement, 'THIRD_PLACE');
        assert.equal(row[0].standingOrder, order);
      }
      return {
        mode: verifyOnly ? 'verify' : 'repair',
        wasShared,
        editionId: edition.id,
        competitionId: competition.id,
        milanId: milan.id,
        genoaId: genoa.id
      };
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable, timeout: 30000 }
  );

  if ('competitionId' in result) {
    for (const clubId of [result.milanId!, result.genoaId!]) {
      const summary = await service.findHonorSummary({
        competitionId: result.competitionId,
        clubId
      });
      assert.equal(summary.items.length, 1);
      const row = summary.items[0];
      const counts = row.competitionStats[result.competitionId!];
      const target = counts.details.THIRD_PLACE.filter((entry) => entry.season === patch.season);
      assert.equal(target.length, 1);
      assert.equal(target[0].score, 1, '使用实际荣誉汇总服务核对各得1分');
      if (clubId === result.genoaId) {
        assert.deepEqual(
          [counts.championCount, counts.runnerUpCount, counts.thirdPlaceCount],
          [9, 4, 3]
        );
      }
      console.log(
        JSON.stringify({
          name: row.name,
          champion: counts.championCount,
          runnerUp: counts.runnerUpCount,
          third: counts.thirdPlaceCount,
          score1938: target[0].score
        })
      );
    }
  }
  console.log(JSON.stringify(result));
}

void runSeed(prisma, main);
