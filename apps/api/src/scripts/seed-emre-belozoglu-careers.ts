import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbv00asknm1wvzlduir';
const apply = process.argv.includes('--apply');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(apply && verifyOnly));
// 用户确认全赛事统计；助攻采用AllFootball口径，未逐场独立复算。
// https://www.allfootballapp.com/coach/2659
// https://www.aa.com.tr/tr/futbol/turk-futbolundan-emre-belozoglu-gecti/1942881
// https://www.inter.it/it/archivio_giocatore/G0721
const seeds = [
  ['1871', '加拉塔萨雷', 1996, 2001, '1996-97', '2000-01', 153, 19, 15],
  ['1135', '国际米兰', 2001, 2005, '2001-02', '2004-05', 115, 5, 12],
  ['688', '纽卡斯尔联', 2005, 2008, '2005-06', '2007-08', 80, 6, 11],
  ['1870', '费内巴切', 2008, 2012, '2008-09', '2011-12', 138, 16, 16],
  ['1687', '马德里竞技', 2012, 2013, '2012-13', '2012-13', 17, 1, 4],
  ['1870', '费内巴切', 2013, 2015, '2012-13', '2014-15', 63, 14, 7],
  ['130343', '伊斯坦布尔巴萨克赛尔', 2015, 2019, '2015-16', '2018-19', 128, 15, 20],
  ['1870', '费内巴切', 2019, 2020, '2019-20', '2019-20', 26, 3, 5]
] as const;
async function main() {
  const before = await prisma.player.findUniqueOrThrow({
    where: { id: playerId },
    include: { careers: true }
  });
  assert.equal(before.uid, '2018770');
  assert.equal(before.englishName, 'Emre Belözoğlu');
  assert.equal(before.careers.length, verifyOnly ? 9 : 0, '不覆盖已有经历');
  const clubs = await prisma.club.findMany({ where: { uid: { in: seeds.map((s) => s[0]) } } });
  const country = await prisma.country.findUniqueOrThrow({ where: { id: before.countryId! } });
  assert.equal(country.name, '土耳其');
  const common = {
    nationalTeamLevel: 'SENIOR' as const,
    position: before.primaryRole,
    showInProfile: true,
    showInClubProfile: true,
    isLoan: false
  };
  const rows = seeds.map(
    (
      [uid, name, startYear, endYear, startSeason, endSeason, appearances, goals, assists],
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
        isLegend: ['1871', '1135', '1870', '130343'].includes(uid),
        isRepresentative: index === 3,
        sortOrder: index + 1,
        remark:
          '用户确认全赛事统计，助攻采用AllFootball口径。赛季按逐季履历；马竞2012-13前半段，2013年2月回费内巴切为同季后半段，非租借。费内巴切三段合计227/33/28，四家传奇，代表费内巴切（代表标记置于第一段）。https://www.allfootballapp.com/coach/2659；https://en.wikipedia.org/wiki/Emre_Bel%C3%B6zo%C4%9Flu#Career_statistics'
      };
    }
  );
  const data = [
    ...rows,
    {
      ...common,
      careerType: 'COUNTRY' as const,
      clubId: null,
      countryId: country.id,
      startYear: 2000,
      endYear: 2019,
      startSeason: '2000',
      endSeason: '2019',
      appearances: 101,
      goals: 9,
      assists: 12,
      isLegend: false,
      isRepresentative: false,
      sortOrder: 9,
      remark:
        '成年国家队101/9，12助攻采用用户确认AllFootball口径。https://www.allfootballapp.com/coach/2659；https://www.aa.com.tr/tr/futbol/turk-futbolundan-emre-belozoglu-gecti/1942881'
    }
  ];
  if (!apply && !verifyOnly) {
    console.log(JSON.stringify(data, null, 2));
    return;
  }
  const representative = clubs.find((c) => c.uid === '1870')!;
  const profile = {
    clubId: representative.id,
    clubUid: representative.uid,
    primaryClub: representative.name
  };
  await prisma.$transaction(async (tx) => {
    assert.deepEqual(
      await tx.player.findUniqueOrThrow({ where: { id: playerId }, include: { careers: true } }),
      before
    );
    for (const row of data) {
      if (verifyOnly) {
        const saved = before.careers.find((c) => c.sortOrder === row.sortOrder);
        assert.ok(saved);
        for (const [key, value] of Object.entries(row))
          assert.equal(saved[key as keyof typeof saved], value, key);
      } else await tx.playerCareer.create({ data: { playerId, ...row } });
    }
    if (apply) await tx.player.update({ where: { id: playerId }, data: profile });
    const after = await tx.player.findUniqueOrThrow({
      where: { id: playerId },
      include: { careers: true }
    });
    assert.equal(after.careers.length, 9);
    assert.deepEqual(
      { ...after, careers: before.careers, updatedAt: before.updatedAt },
      { ...before, ...profile }
    );
  });
  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.profileClubCareers.length, 8);
  assert.equal(detail.representativeClubCareer?.club?.uid, '1870');
  assert.deepEqual(
    [...new Set(detail.careers.filter((c) => c.isLegend).map((c) => c.club?.uid))].sort(),
    ['1135', '130343', '1870', '1871']
  );
  console.log(
    JSON.stringify(
      {
        name: detail.chineseName,
        careers: detail.careers.map((c) => ({
          club: c.club?.name,
          country: c.country?.name,
          start: c.startSeason,
          end: c.endSeason,
          apps: c.appearances,
          goals: c.goals,
          assists: c.assists,
          legend: c.isLegend,
          representative: c.isRepresentative
        }))
      },
      null,
      2
    )
  );
}
void runSeed(prisma, main);
