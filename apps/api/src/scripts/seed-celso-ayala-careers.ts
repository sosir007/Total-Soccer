import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const verifyOnly = process.argv.includes('--verify-only');
const visibility = process.argv.find((arg) => arg.startsWith('--hide-clubs='));
// Require an explicit display choice: comma-separated UIDs, "all", or "none".
assert.ok(visibility, 'Specify --hide-clubs=none, all, or comma-separated club UIDs');
const hidden = visibility.split('=')[1].split(',');
const spells = [
  ['102924', '亚松森奥林匹亚', 1990, 1994, '1990', '1994', null, null],
  ['95', '罗萨里奥中央', 1994, 1994, '1994-95', '1994-95', 15, 0],
  ['94', '河床竞技', 1995, 1998, '1994-95', '1998-99', 140, 8],
  ['1733', '皇家贝蒂斯', 1998, 1999, '1998-99', '1998-99', 17, 1],
  ['1687', '马德里竞技', 1999, 2000, '1999-2000', '1999-2000', 19, 1],
  ['337', '圣保罗', 2000, 2000, '2000', '2000', 8, 0],
  ['94', '河床竞技', 2001, 2005, '2000-01', '2004-05', 60, 3],
  ['399', '科洛科洛', 2006, 2006, '2006', '2006', 6, 0]
] as const;

async function main() {
  await prisma.$transaction(async (tx) => {
    const player = await tx.player.findFirstOrThrow({
      where: { uid: '4200612' },
      include: { careers: true }
    });
    assert.equal(player.englishName, 'Celso Ayala');
    const country = await tx.country.findFirstOrThrow({ where: { name: '巴拉圭' } });
    const clubs = await tx.club.findMany({ where: { uid: { in: spells.map((s) => s[0]) } } });
    const rows = spells.map(
      ([uid, name, startYear, endYear, startSeason, endSeason, appearances, goals], index) => {
        const matches = clubs.filter((club) => club.uid === uid && club.name === name);
        assert.equal(matches.length, 1);
        return {
          playerId: player.id,
          careerType: 'CLUB' as const,
          clubId: matches[0].id,
          countryId: null,
          nationalTeamLevel: 'SENIOR' as const,
          startYear,
          endYear,
          startSeason,
          endSeason,
          appearances,
          goals,
          assists: null,
          position: 'DC',
          isLoan: false,
          isLegend: uid === '102924' || uid === '94',
          isRepresentative: uid === '94' && startYear === 1995,
          showInProfile: true,
          showInClubProfile: !hidden.includes('all') && !hidden.includes(uid),
          sortOrder: index + 1,
          remark:
            '年份、出场与进球按用户2026-12-25提供的维基截图录入，不声明为全赛事完整统计；马竞19/1按用户指定保留，其他来源联赛9/1存在口径差异。奥林匹亚统计和全部助攻未知留空。跨年联赛赛季与自然年展示分开保存。https://en.wikipedia.org/wiki/Celso_Ayala https://www.national-football-teams.com/player/10042/Celso_Ayala.html'
        };
      }
    );
    const national = [
      {
        nationalTeamLevel: 'OLYMPIC' as const,
        startYear: 1992,
        endYear: 1992,
        appearances: null,
        goals: null
      },
      {
        nationalTeamLevel: 'SENIOR' as const,
        startYear: 1993,
        endYear: 2003,
        appearances: 85,
        goals: 6
      }
    ].map((data, index) => ({
      ...data,
      playerId: player.id,
      careerType: 'COUNTRY' as const,
      clubId: null,
      countryId: country.id,
      startSeason: String(data.startYear),
      endSeason: String(data.endYear),
      assists: null,
      position: 'DC',
      isLoan: false,
      isLegend: false,
      isRepresentative: false,
      showInProfile: true,
      showInClubProfile: true,
      sortOrder: index + 9,
      remark: '按用户截图；U23统计未提供留空，不并入成年队85场6球。'
    }));
    const expected = [...rows, ...national];
    assert.ok(player.careers.length === 0 || player.careers.length === expected.length);
    for (const data of expected) {
      const old = player.careers.find((row) => row.sortOrder === data.sortOrder);
      if (verifyOnly) {
        assert.ok(old);
        for (const [key, value] of Object.entries(data))
          assert.deepEqual(old[key as keyof typeof old], value);
      } else if (old) await tx.playerCareer.update({ where: { id: old.id }, data });
      else await tx.playerCareer.create({ data });
    }
    const representative = clubs.find((club) => club.uid === '94')!;
    const initial = clubs.find((club) => club.uid === '102924')!;
    const patch = {
      clubId: representative.id,
      clubUid: '94',
      primaryClub: representative.name,
      initialClubId: initial.id,
      initialClub: initial.name,
      clubs: [...new Set(spells.map((s) => s[1]))].join('、')
    };
    if (!verifyOnly) await tx.player.update({ where: { id: player.id }, data: patch });
    const after = await tx.player.findUniqueOrThrow({
      where: { id: player.id },
      include: { careers: { orderBy: { sortOrder: 'asc' } } }
    });
    for (const [key, value] of Object.entries(patch))
      assert.deepEqual(after[key as keyof typeof after], value);
    console.log(
      JSON.stringify(
        {
          mode: verifyOnly ? 'verify' : 'write',
          player: after.englishName,
          careers: after.careers
        },
        null,
        2
      )
    );
  });
}
void runSeed(prisma, main);
