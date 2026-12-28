import assert from 'node:assert/strict';
import { PlayerCareerType } from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const apply = process.argv.includes('--apply');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(apply && verifyOnly));
const playerId = 'cmqf03hbw00auknm1ki0zu4wv';
// 统计采用用户最终确认值。国民两段数据继续核实，不用不完整的TM覆盖。
// 赛季：早期乌拉圭联赛按自然年；2010回归对应2009-10赛季下半段。
// AUF https://www.auf.org.uy/alvaro-recoba/
// TM https://www.transfermarkt.com/alvaro-recoba/detaillierteleistungsdaten/spieler/5796
// 国米 https://www.inter.it/en/archivio_giocatore/G0535
// 录入后补核：EcuRed正文明确支持国民第二段101场18球，但引用TM，
// 不视为独立原始记录：https://www.ecured.cu/%C3%81lvaro_Recoba
// 英文维基逐季表支持第一段47/26；第二段表为97/18，与用户101/18存在4场差异。
// TM国民总计111/21为已收录比赛，不作为两段完整生涯总数覆盖依据。
const seeds = [
  {
    uid: '1918',
    name: '多瑙河',
    startYear: 1994,
    endYear: 1995,
    startSeason: '1994',
    endSeason: '1995',
    appearances: 34,
    goals: 11,
    assists: null,
    isLoan: false
  },
  {
    uid: '1921',
    name: '乌拉圭国民',
    startYear: 1996,
    endYear: 1997,
    startSeason: '1996',
    endSeason: '1997',
    appearances: 47,
    goals: 26,
    assists: null,
    isLoan: false
  },
  {
    uid: '1135',
    name: '国际米兰',
    startYear: 1997,
    endYear: 2008,
    startSeason: '1997-98',
    endSeason: '2006-07',
    appearances: 261,
    goals: 72,
    assists: 66,
    isLoan: false
  },
  {
    uid: '1179',
    name: '威尼斯',
    startYear: 1999,
    endYear: 1999,
    startSeason: '1998-99',
    endSeason: '1998-99',
    appearances: 19,
    goals: 10,
    assists: 10,
    isLoan: true
  },
  {
    uid: '1174',
    name: '都灵',
    startYear: 2007,
    endYear: 2008,
    startSeason: '2007-08',
    endSeason: '2007-08',
    appearances: 24,
    goals: 3,
    assists: 3,
    isLoan: true
  },
  {
    uid: '984',
    name: '帕尼奥尼奥斯',
    startYear: 2008,
    endYear: 2009,
    startSeason: '2008-09',
    endSeason: '2009-10',
    appearances: 22,
    goals: 5,
    assists: 6,
    isLoan: false
  },
  {
    uid: '1918',
    name: '多瑙河',
    startYear: 2010,
    endYear: 2011,
    startSeason: '2009-10',
    endSeason: '2010-11',
    appearances: 31,
    goals: 10,
    assists: 4,
    isLoan: false
  },
  {
    uid: '1921',
    name: '乌拉圭国民',
    startYear: 2011,
    endYear: 2015,
    startSeason: '2011-12',
    endSeason: '2014-15',
    appearances: 101,
    goals: 18,
    assists: 22,
    isLoan: false
  }
];

async function main() {
  await prisma.$transaction(async (tx) => {
    const before = await tx.player.findUniqueOrThrow({
      where: { id: playerId },
      include: { careers: true }
    });
    assert.equal(before.uid, '707710');
    assert.equal(before.englishName, 'Álvaro Recoba');
    const clubs = await tx.club.findMany({ where: { uid: { in: seeds.map((s) => s.uid) } } });
    const country = await tx.country.findUniqueOrThrow({ where: { id: before.countryId! } });
    assert.equal(country.name, '乌拉圭');
    const common = {
      nationalTeamLevel: 'SENIOR' as const,
      position: before.primaryRole,
      showInProfile: true,
      showInClubProfile: true
    };
    const rows = seeds.map(({ uid, name, ...data }, index) => {
      const matches = clubs.filter((c) => c.uid === uid && c.name === name);
      assert.equal(matches.length, 1, name);
      return {
        ...common,
        ...data,
        careerType: PlayerCareerType.CLUB,
        clubId: matches[0].id,
        countryId: null,
        isLegend: ['1921', '1135'].includes(uid),
        isRepresentative: uid === '1135',
        sortOrder: index + 1,
        remark: `按用户确认录入各项正式赛事统计。国民1996-1997为47/26，2011-2015为101/18/22，待继续核实；未提供的助攻留空。赛季参照逐季履历与AUF：https://www.auf.org.uy/alvaro-recoba/ 。国米所属年份至2008，实际出场季至2006-07，中间1999及2007-08外租；帕尼奥尼奥斯2009年12月离队，对应2009-10赛季。`
      };
    });
    const data = [
      ...rows,
      {
        ...common,
        careerType: PlayerCareerType.COUNTRY,
        clubId: null,
        countryId: country.id,
        startYear: 1995,
        endYear: 2007,
        startSeason: '1995',
        endSeason: '2007',
        appearances: 68,
        goals: 10,
        assists: 5,
        isLoan: false,
        isLegend: false,
        isRepresentative: false,
        sortOrder: 9,
        remark:
          '成年国家队68场10球由AUF确认：https://www.auf.org.uy/alvaro-recoba/ 。5助攻按用户确认值保存，未独立核实。旧版69/11包含2000-02-17对匈牙利非A级代表队比赛，不采用。'
      }
    ];
    assert.equal(
      before.careers.length,
      verifyOnly ? 9 : 0,
      '仅允许首次录入或回读，避免覆盖现有经历'
    );
    if (!apply && !verifyOnly) {
      console.log(JSON.stringify({ mode: 'validate-only', rows: data }, null, 2));
      return;
    }
    for (const row of data) {
      if (verifyOnly) {
        const existing = before.careers.find((c) => c.sortOrder === row.sortOrder);
        assert.ok(existing);
        for (const [key, value] of Object.entries(row))
          assert.equal(existing[key as keyof typeof existing], value, key);
      } else await tx.playerCareer.create({ data: { playerId, ...row } });
    }
    const inter = clubs.find((c) => c.uid === '1135')!;
    const playerData = { clubId: inter.id, clubUid: inter.uid, primaryClub: inter.name };
    if (apply) await tx.player.update({ where: { id: playerId }, data: playerData });
    const after = await tx.player.findUniqueOrThrow({
      where: { id: playerId },
      include: { careers: true }
    });
    assert.equal(after.careers.length, 9);
    assert.deepEqual(
      { ...after, careers: before.careers, updatedAt: before.updatedAt },
      { ...before, ...playerData }
    );
  });
  if (!apply && !verifyOnly) return;
  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.careers.length, 9);
  assert.equal(detail.profileClubCareers.length, 8);
  assert.equal(detail.representativeClubCareer?.club?.uid, '1135');
  assert.deepEqual(
    [...new Set(detail.careers.filter((c) => c.isLegend).map((c) => c.club?.uid))].sort(),
    ['1135', '1921']
  );
  console.log(
    JSON.stringify(
      {
        mode: verifyOnly ? 'verify-only' : 'applied',
        name: detail.chineseName,
        careers: detail.careers.map((c) => ({
          club: c.club?.name,
          country: c.country?.name,
          startYear: c.startYear,
          endYear: c.endYear,
          startSeason: c.startSeason,
          endSeason: c.endSeason,
          appearances: c.appearances,
          goals: c.goals,
          assists: c.assists,
          isLegend: c.isLegend,
          isRepresentative: c.isRepresentative,
          isLoan: c.isLoan
        }))
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
