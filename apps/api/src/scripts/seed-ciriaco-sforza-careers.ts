import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { ClubsService } from '../clubs/clubs.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const verifyOnly = process.argv.includes('--verify-only');
const spells = [
  ['1855', '草蜢', 1986, 1989, '1986-87', '1988-89', 81, 5, null],
  ['1848', '阿劳', 1989, 1990, '1988-89', '1989-90', 54, 15, null],
  ['1855', '草蜢', 1990, 1993, '1990-91', '1992-93', 113, 9, null],
  ['945', '凯泽斯劳滕', 1993, 1995, '1993-94', '1994-95', 74, 17, 26],
  ['915', '拜仁慕尼黑', 1995, 1996, '1995-96', '1995-96', 44, 2, 8],
  ['1135', '国际米兰', 1996, 1997, '1996-97', '1996-97', 40, 4, 2],
  ['945', '凯泽斯劳滕', 1997, 2000, '1997-98', '1999-2000', 106, 5, 17],
  ['915', '拜仁慕尼黑', 2000, 2002, '2000-01', '2001-02', 57, 1, 9],
  ['945', '凯泽斯劳滕', 2002, 2006, '2002-03', '2005-06', 51, 1, 5]
] as const;
const include = {
  careers: { orderBy: { sortOrder: 'asc' as const } },
  teamHonors: true,
  awardRecipients: true,
  honors: true,
  paEvaluation: true
};
async function main() {
  await prisma.$transaction(
    async (tx) => {
      const before = await tx.player.findFirstOrThrow({ where: { uid: '7929' }, include });
      assert.equal(before.englishName, 'Ciriaco Sforza');
      const country = await tx.country.findFirstOrThrow({ where: { uid: '798', name: '瑞士' } });
      const clubs = await tx.club.findMany({ where: { uid: { in: spells.map((s) => s[0]) } } });
      const expected = spells.map(
        (
          [uid, name, startYear, endYear, startSeason, endSeason, appearances, goals, assists],
          index
        ) => {
          const found = clubs.filter((c) => c.uid === uid && c.name === name);
          assert.equal(found.length, 1);
          return {
            playerId: before.id,
            careerType: 'CLUB' as const,
            clubId: found[0].id,
            countryId: null,
            nationalTeamLevel: 'SENIOR' as const,
            startYear,
            endYear,
            startSeason,
            endSeason,
            appearances,
            goals,
            assists,
            position: 'MC',
            isLoan: false,
            isLegend: ['1855', '945', '915'].includes(uid),
            isRepresentative: uid === '945' && startYear === 1997,
            showInProfile: true,
            showInClubProfile: true,
            sortOrder: index + 1,
            remark:
              '用户确认成年一线队全赛事口径；瑞士时期助攻未知留空，其他助攻沿用用户懂球帝截图，未独立完整核实。草蜢首段81/5采用截图记录；1990超级杯1场并入回归后的1990-1993段113/9，不另建1989-1990草蜢。凯泽二队不混入一队统计，本轮仅录已确认一线队表，二队年份仅有截图未独立核定。https://www.kicker.de/ciriaco-sforza/laufbahn https://www.inter.it/en/archivio_giocatore/G0600 https://it.wikipedia.org/wiki/Ciriaco_Sforza'
          };
        }
      );
      const national = {
        playerId: before.id,
        careerType: 'COUNTRY' as const,
        clubId: null,
        countryId: country.id,
        nationalTeamLevel: 'SENIOR' as const,
        startYear: 1991,
        endYear: 2001,
        startSeason: '1991',
        endSeason: '2001',
        appearances: 79,
        goals: 6,
        assists: null,
        position: 'MC',
        isLoan: false,
        isLegend: false,
        isRepresentative: false,
        showInProfile: true,
        showInClubProfile: true,
        sortOrder: 10,
        remark:
          '瑞士成年队按RSSSF79场6球；NFT为78场A级赛6球加1场非FIFA比赛，保留口径差异，不用英文维基79/7；助攻未知。https://www.rsssf.org/miscellaneous/zwit-recintlp.html https://www.national-football-teams.com/player/10514/Ciriaco_Sforza.html'
      };
      const rows = [...expected, national];
      assert.ok(before.careers.length === 0 || before.careers.length === 10);
      for (const data of rows) {
        const old = before.careers.find((c) => c.sortOrder === data.sortOrder);
        if (old) {
          for (const [key, value] of Object.entries(data))
            assert.deepEqual(old[key as keyof typeof old], value);
        } else {
          assert.ok(!verifyOnly);
          await tx.playerCareer.create({ data });
        }
      }
      const representative = clubs.find((c) => c.uid === '945')!;
      const initial = clubs.find((c) => c.uid === '1855')!;
      const patch = {
        clubId: representative.id,
        clubUid: '945',
        primaryClub: '凯泽斯劳滕',
        initialClubId: initial.id,
        initialClub: '草蜢',
        clubs: '草蜢、阿劳、凯泽斯劳滕、拜仁慕尼黑、国际米兰'
      };
      if (!verifyOnly) await tx.player.update({ where: { id: before.id }, data: patch });
      const after = await tx.player.findUniqueOrThrow({ where: { id: before.id }, include });
      assert.equal(after.careers.length, 10);
      assert.deepEqual(
        { ...after, careers: before.careers, updatedAt: before.updatedAt },
        { ...before, ...patch }
      );
    },
    { timeout: 30000 }
  );
  const player = await prisma.player.findFirstOrThrow({ where: { uid: '7929' } });
  const detail = await new PlayersService(prisma).findOne(player.id);
  assert.equal(detail.representativeClubCareer?.club?.uid, '945');
  assert.equal(detail.careers.filter((c) => c.isLegend).length, 7);
  const service = new ClubsService(prisma, new CatalogStatsService(prisma));
  for (const uid of [...new Set(spells.map((s) => s[0]))]) {
    const club = await prisma.club.findFirstOrThrow({ where: { uid } });
    const timeline = (await service.findOne(club.id)).careerTimeline
      .flatMap((g) => g.items)
      .filter((i) => i.player.id === player.id)
      .flatMap((i) => i.careerPeriods ?? []);
    const expected = spells.filter((s) => s[0] === uid);
    assert.deepEqual(
      timeline.map((t) => [t.startSeason, t.endSeason]).sort(),
      expected.map((s) => [s[4], s[5]]).sort()
    );
  }
  console.log(
    JSON.stringify(
      {
        mode: verifyOnly ? '回读' : '录入',
        careers: detail.careers.map((c) => ({
          team: c.club?.name ?? c.country?.name,
          season: [c.startSeason, c.endSeason],
          stats: [c.appearances, c.goals, c.assists],
          legend: c.isLegend,
          representative: c.isRepresentative,
          visible: c.showInProfile
        })),
        pa: detail.pa,
        verifiedTimelines: true
      },
      null,
      2
    )
  );
}
void runSeed(prisma, main);
