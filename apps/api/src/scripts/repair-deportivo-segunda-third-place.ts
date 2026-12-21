import assert from 'node:assert/strict';
import { PrismaClient } from '@prisma/client';
import { SPAIN_SEGUNDA_DIVISION_PATCHES } from './data/competition-patches/club/domestic/spain-segunda-division.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaClient();
const patch = SPAIN_SEGUNDA_DIVISION_PATCHES.find((row) => row.name === '1940-41')!;
const target = patch.standings.find((row) => row.placement === 'THIRD_PLACE')!;

async function main() {
  assert.equal(target.clubName, '拉科鲁尼亚');
  assert.equal(target.replacesClubName, '卡斯特利翁');
  await prisma.$transaction(
    async (tx) => {
      const clubs = await tx.club.findMany({ where: { uid: { in: ['1705', '1690'] } } });
      assert.equal(clubs.length, 2, '两家俱乐部的UID必须唯一');
      const deportivo = clubs.find((club) => club.uid === '1705')!;
      const castellon = clubs.find((club) => club.uid === '1690')!;
      assert.equal(deportivo.name, target.clubName);
      assert.equal(castellon.name, target.replacesClubName);
      const competition = await tx.competition.findUniqueOrThrow({
        where: { code: patch.competitionCode }
      });
      const edition = await tx.competitionEdition.findUniqueOrThrow({
        where: { competitionId_name: { competitionId: competition.id, name: patch.name! } },
        include: {
          standings: { include: { club: true, _count: { select: { playerTeamHonors: true } } } }
        }
      });
      assert.equal(edition.standingMode, patch.standingMode);
      assert.equal(edition.standings.length, 3);
      const thirds = edition.standings.filter((row) => row.placement === target.placement);
      assert.equal(thirds.length, 1, '只允许一条季军记录');
      const third = thirds[0];
      assert.equal(third.standingOrder, target.standingOrder);
      assert.equal(third.countryId, null);
      assert.ok([deportivo.id, castellon.id].includes(third.clubId!), '季军归属发生冲突');
      if (third.clubId === castellon.id)
        assert.equal(third._count.playerTeamHonors, 0, '旧季军有关联球员荣誉，不能直接转移');
      const expectedTopTwo = [
        ['CHAMPION', '格拉纳达'],
        ['RUNNER_UP', '皇家社会']
      ];
      for (const [placement, name] of expectedTopTwo) {
        const rows = edition.standings.filter((row) => row.placement === placement);
        assert.equal(rows.length, 1);
        assert.equal(rows[0].club?.name, name);
      }
      if (process.argv.includes('--validate-only')) {
        console.log(`预检通过：1940-41季军当前为${third.club?.name}，记录无冲突。`);
        return;
      }
      const otherStandings = await tx.competitionStanding.findMany({
        where: { id: { not: third.id } },
        orderBy: { id: 'asc' }
      });
      const playerHonors = await tx.playerTeamHonor.findMany({ orderBy: { id: 'asc' } });
      if (!process.argv.includes('--verify-only')) {
        if (third.clubId !== deportivo.id)
          await tx.competitionStanding.update({
            where: { id: third.id },
            data: { clubId: deportivo.id }
          });
        if (edition.remark !== patch.remark)
          await tx.competitionEdition.update({
            where: { id: edition.id },
            data: { remark: patch.remark }
          });
      }
      const current = await tx.competitionStanding.findUniqueOrThrow({ where: { id: third.id } });
      assert.equal(current.clubId, deportivo.id);
      assert.equal(current.editionId, edition.id);
      assert.equal(current.placement, 'THIRD_PLACE');
      assert.equal(current.standingOrder, third.standingOrder);
      assert.equal(
        (await tx.competitionEdition.findUniqueOrThrow({ where: { id: edition.id } })).remark,
        patch.remark
      );
      assert.deepEqual(
        await tx.competitionStanding.findMany({
          where: { id: { not: third.id } },
          orderBy: { id: 'asc' }
        }),
        otherStandings,
        '其他名次不得改动'
      );
      assert.deepEqual(
        await tx.playerTeamHonor.findMany({ orderBy: { id: 'asc' } }),
        playerHonors,
        '球员奖杯不得改动'
      );
      const honors = await tx.competitionStanding.findMany({
        where: { clubId: deportivo.id, edition: { competitionId: competition.id } },
        include: { edition: { select: { season: true } } }
      });
      assert.deepEqual(
        ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'].map(
          (placement) => honors.filter((row) => row.placement === placement).length
        ),
        [5, 5, 2]
      );
      assert.deepEqual(
        honors
          .filter((row) => row.placement === 'THIRD_PLACE')
          .map((row) => row.edition.season)
          .sort(),
        ['1940-41', '1970-71']
      );
      assert.equal(await tx.competitionStanding.count({ where: { editionId: edition.id } }), 3);
      console.log(
        '回读通过：拉科鲁尼亚西乙5冠5亚2季，季军1940-41、1970-71；原季军ID保留，其他名次与球员奖杯未变。'
      );
    },
    { timeout: 30000, isolationLevel: 'Serializable' }
  );
}

void runSeed(prisma, main);
