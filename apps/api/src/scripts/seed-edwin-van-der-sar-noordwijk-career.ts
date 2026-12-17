import assert from 'node:assert/strict';
import { PlayerCareerType } from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const verifyOnly = process.argv.includes('--verify-only');

async function main() {
  const clubs = await prisma.club.findMany({ where: { uid: '1026', name: '诺德韦克' } });
  assert.equal(clubs.length, 1, '诺德韦克必须唯一匹配');
  const club = clubs[0];
  const players = await prisma.player.findMany({
    where: { englishName: 'Edwin van der Sar' },
    include: { careers: { orderBy: { id: 'asc' } } }
  });
  assert.equal(players.length, 1, '范德萨必须唯一匹配');
  const before = players[0];
  const existing = before.careers.filter((row) => row.clubId === club.id);
  assert.ok(existing.length <= 1, '出现其他诺德韦克经历，不自动覆盖');
  const data = {
    careerType: PlayerCareerType.CLUB,
    clubId: club.id,
    countryId: null,
    startYear: 2016,
    endYear: 2016,
    startSeason: '2015-16',
    endSeason: '2015-16',
    appearances: 1,
    cleanSheets: 0,
    goalsConceded: 1,
    goals: null,
    assists: null,
    position: 'GK',
    showInProfile: true,
    showInClubProfile: false,
    isLegend: false,
    isRepresentative: false,
    isLoan: false,
    sortOrder: 5,
    remark:
      '2016年3月12日因诺德韦克门将伤缺临时复出，仅出战这场2015-16赛季Hoofdklasse联赛，1比1战平Jodan Boys并扑出一次点球；出场1、失球1、零封0。不包含1985-1990早期青训，不是连续效力或纪念赛。来源：https://www.theguardian.com/football/2016/mar/12/edwin-van-der-sar-saves-penalty-on-comeback-to-help-vv-noordwijk-secure-draw'
  };
  if (existing[0]) {
    for (const [key, value] of Object.entries(data)) {
      assert.equal(existing[0][key as keyof (typeof existing)[0]], value, '不覆盖已修改经历');
    }
  } else {
    assert.ok(!verifyOnly, '临时复出经历尚未录入');
    await prisma.playerCareer.create({ data: { playerId: before.id, ...data } });
  }
  const after = await prisma.player.findUniqueOrThrow({
    where: { id: before.id },
    include: { careers: { orderBy: { id: 'asc' } } }
  });
  assert.deepEqual(
    { ...after, careers: after.careers.filter((row) => row.clubId !== club.id) },
    { ...before, careers: before.careers.filter((row) => row.clubId !== club.id) },
    '原经历、代表传奇、退役状态与基础资料不变'
  );
  const added = after.careers.filter((row) => row.clubId === club.id);
  assert.equal(added.length, 1);
  for (const [key, value] of Object.entries(data)) {
    assert.equal(added[0][key as keyof (typeof added)[0]], value);
  }
  const detail = await new PlayersService(prisma).findOne(before.id);
  assert.ok(detail.profileClubCareers.some((row) => row.clubId === club.id));
  assert.ok(!detail.profileClubNames.includes(club.name));
  console.log(
    '范德萨诺德韦克2016经历已核对：2015-16，1场/失球1/零封0，经历展示、球队不展示；其他资料不变。'
  );
}

void runSeed(prisma, main);
