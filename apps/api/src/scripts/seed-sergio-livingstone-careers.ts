import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { ClubsService } from '../clubs/clubs.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hc000ayknm12mm49rk7';
const verifyOnly = process.argv.includes('--verify-only');
const source = 'https://www.national-football-teams.com/player/21555/Sergio_Livingstone.html';
const spells = [
  ['403', '天主教大学', 1938, 1942, null, null],
  ['93', '竞赛', 1943, 1943, 30, 0],
  ['403', '天主教大学', 1944, 1956, null, null],
  ['399', '科洛科洛', 1957, 1957, 17, 0],
  ['403', '天主教大学', 1958, 1959, null, null]
] as const;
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
      assert.equal(before.uid, '41006304');
      assert.equal(before.englishName, 'Sergio Livingstone');
      const clubs = await tx.club.findMany({ where: { uid: { in: ['403', '93', '399'] } } });
      const university = clubs.find((c) => c.uid === '403' && c.name === '天主教大学');
      assert.ok(university);
      const common = {
        playerId,
        position: 'GK',
        nationalTeamLevel: 'SENIOR' as const,
        showInProfile: true,
        showInClubProfile: true,
        assists: null,
        cleanSheets: null,
        goalsConceded: null
      };
      const rows = spells.map(([uid, name, startYear, endYear, appearances, goals], index) => {
        const matches = clubs.filter((c) => c.uid === uid && c.name === name);
        assert.equal(matches.length, 1, name);
        return {
          ...common,
          careerType: 'CLUB' as const,
          clubId: matches[0].id,
          countryId: null,
          startYear,
          endYear,
          startSeason: String(startYear),
          endSeason: String(endYear),
          appearances,
          goals,
          isLoan: uid === '399',
          isLegend: uid === '403',
          isRepresentative: uid === '403' && index === 0,
          sortOrder: index + 1,
          remark: `${source} 智利及阿根廷均按自然年赛季；1938为天主教大学第二级经历，仍保留。用户确认天主教大学三段完整统计未知，出场及进球留空；1949年22/0与1954年27/0仅为已收录局部，不将49场当作整段或生涯总数。竞赛按1943联赛30/0，部分百科所属年份延至1944，不增加未核赛季。科洛科洛1957联赛17/0，短期租借经历；未知助攻、零封、失球留空。`
        };
      });
      assert.ok(before.countryId);
      const national = {
        ...common,
        careerType: 'COUNTRY' as const,
        clubId: null,
        countryId: before.countryId,
        startYear: 1941,
        endYear: 1954,
        startSeason: '1941',
        endSeason: '1954',
        appearances: 52,
        goals: 0,
        isLoan: false,
        isLegend: false,
        isRepresentative: false,
        sortOrder: 6,
        remark:
          '采用用户确认RSSSF成年国家队52场0球口径。https://www.rsssf.org/miscellaneous/chil-recintlp.html NFT目前仅收录45场，来源范围差异未逐场统一，不以45覆盖52；助攻、零封及失球未知留空。'
      };
      assert.ok(before.careers.length === 0 || before.careers.length === 6, '不覆盖其他经历');
      for (const data of [...rows, national]) {
        const existing = before.careers.find((c) => c.sortOrder === data.sortOrder);
        if (existing)
          for (const [key, value] of Object.entries(data))
            assert.deepEqual(
              existing[key as keyof typeof existing],
              value,
              `不覆盖人工修改：${key}`
            );
        else {
          assert.ok(!verifyOnly);
          await tx.playerCareer.create({ data });
        }
      }
      const patch = {
        clubId: university.id,
        clubUid: university.uid,
        primaryClub: university.name,
        initialClubId: university.id,
        initialClub: university.name,
        clubs: '天主教大学、竞赛、科洛科洛'
      };
      if (!verifyOnly) await tx.player.update({ where: { id: playerId }, data: patch });
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.equal(after.careers.length, 6);
      assert.deepEqual(
        { ...after, careers: before.careers, updatedAt: before.updatedAt },
        { ...before, ...patch }
      );
    },
    { timeout: 30000 }
  );
  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.representativeClubCareer?.club?.uid, '403');
  assert.equal(detail.careers.filter((c) => c.isLegend).length, 3);
  const clubService = new ClubsService(prisma, new CatalogStatsService(prisma));
  for (const clubId of new Set(detail.careers.filter((c) => c.clubId).map((c) => c.clubId!))) {
    const club = await clubService.findOne(clubId);
    const periods = club.careerTimeline
      .flatMap((g) => g.items)
      .filter((i) => i.player.id === playerId)
      .flatMap((i) => i.careerPeriods ?? []);
    const expected = detail.careers.filter((c) => c.clubId === clubId && c.showInClubProfile);
    assert.equal(periods.length, expected.length);
    for (const c of expected)
      assert.ok(
        periods.some((p) => p.startSeason === c.startSeason && p.endSeason === c.endSeason)
      );
  }
  console.log(
    JSON.stringify(
      {
        mode: verifyOnly ? '回读' : '录入',
        representative: detail.representativeClubCareer?.club?.name,
        careers: detail.careers.map((c) => ({
          team: c.club?.name ?? c.country?.name,
          seasons: [c.startSeason, c.endSeason],
          appearances: c.appearances,
          goals: c.goals,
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
