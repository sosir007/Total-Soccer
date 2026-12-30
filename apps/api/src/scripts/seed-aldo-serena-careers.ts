import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { ClubsService } from '../clubs/clubs.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf2gjsj00j5knqc8yzpbsv4';
const verifyOnly = process.argv.includes('--verify-only');
const spells = [
  ['9000000101', '蒙特贝卢纳', 1977, 1978, '1977-78', '1977-78', 29, 9, null, false],
  ['1135', '国际米兰', 1978, 1979, '1978-79', '1978-79', 4, 1, 0, false],
  ['1123', '科莫', 1979, 1980, '1979-80', '1979-80', 18, 2, 0, true],
  ['1110', '巴里', 1980, 1981, '1980-81', '1980-81', 39, 12, null, true],
  ['1135', '国际米兰', 1981, 1982, '1981-82', '1981-82', 30, 5, null, false],
  ['1099', 'AC米兰', 1982, 1983, '1982-83', '1982-83', 29, 14, 4, true],
  ['1135', '国际米兰', 1983, 1984, '1983-84', '1983-84', 37, 11, null, false],
  ['1174', '都灵', 1984, 1985, '1984-85', '1984-85', 35, 9, 1, true],
  ['1139', '尤文图斯', 1985, 1987, '1985-86', '1986-87', 71, 36, null, false],
  ['1135', '国际米兰', 1987, 1991, '1987-88', '1990-91', 153, 62, 20, false],
  ['1099', 'AC米兰', 1991, 1993, '1991-92', '1992-93', 17, 0, null, false]
] as const;
// 用户确认统计；蒙特贝卢纳29/9为联赛，其余为正式比赛。未知助攻留空。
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
      assert.equal(before.uid, '9000000009');
      assert.equal(before.englishName, 'Aldo Serena');
      assert.ok(before.careers.length === 0 || before.careers.length === 12);
      const clubs = await tx.club.findMany({ where: { uid: { in: spells.map((s) => s[0]) } } });
      const common = {
        playerId,
        position: 'ST',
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
            isLegend: uid === '1135',
            isRepresentative: uid === '1135' && startYear === 1987,
            sortOrder: index + 1,
            remark:
              '按用户确认录入。出场进球采用逐季正式比赛数据，蒙特贝卢纳29/9仅确认联赛；助攻仅录用户指定数值，其余留空。国米末段含1989超级杯1场1球，四段共224/79。赛季按逐季出场记录。https://it.wikipedia.org/wiki/Aldo_Serena https://www.inter.it/en/archivio_giocatore/G0598/aldo-serena https://www.magliarossonera.it/protagonisti/Gioc-Serena.html'
          };
        }
      );
      const country = await tx.country.findFirstOrThrow({
        where: { uid: '776', name: '意大利' }
      });
      const national = {
        ...common,
        careerType: 'COUNTRY' as const,
        clubId: null,
        countryId: country.id,
        startYear: 1984,
        endYear: 1990,
        startSeason: '1984',
        endSeason: '1990',
        appearances: 24,
        goals: 5,
        cleanSheets: null,
        goalsConceded: null,
        isLegend: false,
        isRepresentative: false,
        sortOrder: 12,
        remark:
          '意大利成年队1984–1990共24场5球，不混入奥运代表队。https://en.wikipedia.org/wiki/Aldo_Serena'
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
      const representative = clubs.find((c) => c.uid === '1135')!;
      const initial = clubs.find((c) => c.uid === '9000000101')!;
      const patch = {
        clubId: representative.id,
        clubUid: representative.uid,
        primaryClub: representative.name,
        initialClubId: initial.id,
        initialClub: initial.name,
        clubs: '蒙特贝卢纳、国际米兰、科莫、巴里、AC米兰、都灵、尤文图斯'
      };
      if (!verifyOnly) await tx.player.update({ where: { id: playerId }, data: patch });
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.equal(after.careers.length, 12);
      assert.deepEqual(
        { ...after, careers: before.careers, updatedAt: before.updatedAt },
        { ...before, ...patch }
      );
    },
    { timeout: 30000 }
  );
  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.representativeClubCareer?.club?.uid, '1135');
  assert.equal(detail.careers.filter((c) => c.isLegend).length, 4);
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
