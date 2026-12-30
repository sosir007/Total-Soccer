import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { ClubsService } from '../clubs/clubs.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf2gjsp00jbknqc9ys8u6lj';
const verifyOnly = process.argv.includes('--verify-only');
const spells = [
  ['935', '普鲁士明斯特', 1999, 2000, '1999-00', '1999-00', 32, 4, 0, false],
  ['907', '多特蒙德', 2000, 2007, '2000-01', '2006-07', 158, 2, 7, false],
  ['1736', '皇家马德里', 2007, 2010, '2007-08', '2009-10', 31, 0, 1, false],
  ['920', '沙尔克04', 2010, 2013, '2010-11', '2012-13', 74, 2, 3, false]
] as const;
// 用户确认截图统计；不录哈尔滕及青年队。
const include = {
  careers: { orderBy: { sortOrder: 'asc' as const } },
  teamHonors: true,
  awardRecipients: true,
  honors: true,
  paEvaluation: true,
  paAdjustmentEntries: true
};

async function main() {
  await prisma.$transaction(
    async (tx) => {
      const before = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.equal(before.uid, '9000000010');
      assert.equal(before.englishName, 'Christoph Metzelder');
      assert.ok(before.careers.length === 0 || before.careers.length === 5);
      const clubs = await tx.club.findMany({ where: { uid: { in: spells.map((s) => s[0]) } } });
      const common = {
        playerId,
        position: 'DC',
        nationalTeamLevel: 'SENIOR' as const,
        cleanSheets: null,
        goalsConceded: null,
        assists: null,
        showInProfile: true,
        showInClubProfile: true,
        isLoan: false
      };
      const rows = spells.map(
        (
          [
            uid,
            name,
            startYear,
            endYear,
            startSeason,
            endSeason,
            appearances,
            goals,
            assists,
            isLoan
          ],
          index
        ) => {
          const matches = clubs.filter((c) => c.uid === uid && c.name === name);
          assert.equal(matches.length, 1, name);
          return {
            ...common,
            careerType: 'CLUB' as const,
            clubId: matches[0].id,
            countryId: null,
            startYear,
            endYear,
            startSeason,
            endSeason,
            appearances,
            goals,
            assists,
            isLoan,
            isLegend: uid === '907',
            isRepresentative: uid === '907',
            sortOrder: index + 1,
            remark:
              '按用户截图录入。多特158/2、皇马31/0、沙尔克74/2为逐季正式比赛统计；明斯特32/4仅确认联赛。俱乐部助攻按用户提供值，不声称独立完整核实。起止赛季已核对，多特2003-04伤缺整季不拆断经历。https://en.wikipedia.org/wiki/Christoph_Metzelder#Career_statistics'
          };
        }
      );
      const country = await tx.country.findFirstOrThrow({
        where: { uid: '771', name: '德国' }
      });
      const national = {
        ...common,
        careerType: 'COUNTRY' as const,
        clubId: null,
        countryId: country.id,
        startYear: 2001,
        endYear: 2008,
        startSeason: '2001',
        endSeason: '2008',
        appearances: 47,
        goals: 0,
        assists: 1,
        cleanSheets: null,
        goalsConceded: null,
        isLegend: false,
        isRepresentative: false,
        sortOrder: 5,
        remark:
          '德国成年队2001–2008共47场0球1助攻，不混入青年队。https://www.national-football-teams.com/player/2568/Christoph_Metzelder.html'
      };
      for (const data of [...rows, national]) {
        const existing = before.careers.find((c) => c.sortOrder === data.sortOrder);
        if (existing)
          for (const [key, value] of Object.entries(data))
            assert.deepEqual(existing[key as keyof typeof existing], value);
        else {
          assert.ok(!verifyOnly);
          await tx.playerCareer.create({ data });
        }
      }
      const representative = clubs.find((c) => c.uid === '907')!;
      const initial = clubs.find((c) => c.uid === '935')!;
      const patch = {
        clubId: representative.id,
        clubUid: representative.uid,
        primaryClub: representative.name,
        initialClubId: initial.id,
        initialClub: initial.name,
        clubs: '普鲁士明斯特、多特蒙德、皇家马德里、沙尔克04'
      };
      if (!verifyOnly) await tx.player.update({ where: { id: playerId }, data: patch });
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.equal(after.careers.length, 5);
      assert.deepEqual(
        { ...after, careers: before.careers, updatedAt: before.updatedAt },
        { ...before, ...patch }
      );
    },
    { timeout: 30000 }
  );
  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.representativeClubCareer?.club?.uid, '907');
  assert.equal(detail.careers.filter((c) => c.isLegend).length, 1);
  assert.equal(detail.careers.filter((c) => c.isRepresentative).length, 1);
  const service = new ClubsService(prisma, new CatalogStatsService(prisma));
  for (const career of detail.careers.filter((c) => c.clubId)) {
    const club = await service.findOne(career.clubId!);
    const periods = club.careerTimeline
      .flatMap((g) => g.items)
      .filter((i) => i.player.id === playerId)
      .flatMap((i) => i.careerPeriods ?? []);
    const expected = detail.careers.filter((c) => c.clubId === career.clubId);
    assert.equal(periods.length, expected.length);
    for (const row of expected)
      assert.ok(
        periods.some(
          (period) => period.startSeason === row.startSeason && period.endSeason === row.endSeason
        )
      );
  }
  console.log(
    JSON.stringify(
      {
        mode: verifyOnly ? '回读' : '录入',
        careers: detail.careers.map((c) => ({
          team: c.club?.name ?? c.country?.name,
          seasons: [c.startSeason, c.endSeason],
          appearances: c.appearances,
          goals: c.goals,
          assists: c.assists,
          legend: c.isLegend,
          representative: c.isRepresentative
        })),
        verifiedClubTimelines: true,
        pa: detail.pa
      },
      null,
      2
    )
  );
}
void runSeed(prisma, main);
