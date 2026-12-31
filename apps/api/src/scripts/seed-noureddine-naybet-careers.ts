import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { ClubsService } from '../clubs/clubs.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const verifyOnly = process.argv.includes('--verify-only');
const spells = [
  ['1201001', '卡萨布兰卡维达德', 1989, 1993, '1988-89', '1992-93', 85, 4],
  ['846', '南特', 1993, 1994, '1993-94', '1993-94', 41, 1],
  ['1489', '葡萄牙体育', 1994, 1996, '1994-95', '1995-96', 73, 6],
  ['1705', '拉科鲁尼亚', 1996, 2004, '1996-97', '2003-04', 284, 16],
  ['728', '托特纳姆热刺', 2004, 2006, '2004-05', '2005-06', 35, 1]
] as const;

async function main() {
  const include = {
    careers: { orderBy: { sortOrder: 'asc' as const } },
    teamHonors: true,
    awardRecipients: true,
    honors: true,
    paEvaluation: true
  };
  const player = await prisma.player.findFirstOrThrow({ where: { uid: '18057398' }, include });
  assert.equal(player.englishName, 'Noureddine Naybet');
  const clubs = await prisma.club.findMany({ where: { uid: { in: spells.map((s) => s[0]) } } });
  const common = {
    playerId: player.id,
    position: 'DC',
    nationalTeamLevel: 'SENIOR' as const,
    assists: null,
    cleanSheets: null,
    goalsConceded: null,
    isLoan: false,
    showInProfile: true,
    showInClubProfile: true
  };
  const rows = spells.map(
    ([uid, name, startYear, endYear, startSeason, endSeason, appearances, goals], index) => {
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
        isLegend: uid === '1201001' || uid === '1705',
        isRepresentative: uid === '1705',
        sortOrder: index + 1,
        remark:
          uid === '1201001'
            ? '用户确认85场4球，仅联赛统计，全赛事与助攻缺失。1989年成年队首秀归入1988-89赛季，至1992-93。https://www.wikisporting.com/index.php?title=Noureddine_Naybet https://www.fifa.com/en/articles/noureddine-naybet-interview-morocco-fifa-world-cup-qatar-2022-club-world-cup-wydad'
            : uid === '1489'
              ? '用户确认全赛事73场6球：1994-95为31/2，1995-96为42/4；联赛54/5、葡萄牙杯12/0、超级杯3/1、优胜者杯4/0。助攻留空。https://www.wikisporting.com/index.php?title=Noureddine_Naybet'
              : '用户确认全赛事统计；南特41/1、拉科284/16、热刺35/1，助攻缺少完整可靠来源留空。拉科282为首发次数。赛季边界单独核对。https://www.besoccer.com/player/noureddine-naybet https://www.fifa.com/es/tournaments/mens/worldcup/canadamexicousa2026/articles/naybet-entrevista-marruecos-mundial'
      };
    }
  );
  const country = await prisma.country.findFirstOrThrow({ where: { uid: '34', name: '摩洛哥' } });
  const national = {
    ...common,
    careerType: 'COUNTRY' as const,
    clubId: null,
    countryId: country.id,
    startYear: 1990,
    endYear: 2006,
    startSeason: '1990',
    endSeason: '2006',
    appearances: 115,
    goals: 4,
    isLegend: false,
    isRepresentative: false,
    sortOrder: 6,
    remark:
      '用户确认摩洛哥成年队115场4球，首场1990-08-09，末场2006-01-28，不混入奥运队；助攻留空。https://www.rsssf.org/miscellaneous/naybet-intl.html'
  };
  const expected = [...rows, national];
  assert.ok(player.careers.length === 0 || player.careers.length === 6, '存在清单外经历');
  const representative = clubs.find((c) => c.uid === '1705')!;
  const patch = {
    clubId: representative.id,
    clubUid: representative.uid,
    primaryClub: representative.name,
    initialClubId: rows[0].clubId,
    initialClub: spells[0][1],
    clubs: spells.map((s) => s[1]).join('、')
  };
  await prisma.$transaction(async (tx) => {
    const current = await tx.player.findUniqueOrThrow({ where: { id: player.id }, include });
    assert.deepEqual(current, player, '记录被并发修改');
    for (const data of expected) {
      const existing = player.careers.find((c) => c.sortOrder === data.sortOrder);
      if (existing) {
        for (const [key, value] of Object.entries(data))
          assert.deepEqual(existing[key as keyof typeof existing], value);
      } else {
        assert.ok(!verifyOnly, '经历尚未录入');
        await tx.playerCareer.create({ data });
      }
    }
    if (!verifyOnly) await tx.player.update({ where: { id: player.id }, data: patch });
    const after = await tx.player.findUniqueOrThrow({ where: { id: player.id }, include });
    assert.equal(after.careers.length, 6);
    assert.deepEqual(
      { ...after, careers: player.careers, updatedAt: player.updatedAt },
      { ...player, ...patch }
    );
  });
  const detail = await new PlayersService(prisma).findOne(player.id);
  assert.equal(detail.representativeClubCareer?.club?.uid, '1705');
  assert.equal(detail.careers.filter((c) => c.isLegend).length, 2);
  assert.equal(detail.careers.filter((c) => c.isRepresentative).length, 1);
  const service = new ClubsService(prisma, new CatalogStatsService(prisma));
  for (const row of rows) {
    const club = await service.findOne(row.clubId);
    const periods = club.careerTimeline
      .flatMap((g) => g.items)
      .filter((i) => i.player.id === player.id)
      .flatMap((i) => i.careerPeriods ?? []);
    assert.equal(periods.length, 1);
    assert.equal(periods[0].startSeason, row.startSeason);
    assert.equal(periods[0].endSeason, row.endSeason);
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
        verifiedClubTimelines: true
      },
      null,
      2
    )
  );
}
void runSeed(prisma, main);
