import assert from 'node:assert/strict';
import { PlayerCareerType } from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbr00aoknm10vle8q6z';
const verifyOnly = process.argv.includes('--verify-only');
const source = 'https://kids.kiddle.co/Cristian_Chivu';
const seeds = [
  {
    uid: '57131211',
    name: '雷希察',
    startYear: 1997,
    endYear: 1998,
    startSeason: '1996-97',
    endSeason: '1997-98',
    appearances: 25,
    goals: 2,
    assists: null
  },
  {
    uid: '57170797',
    name: '克拉约瓦大学1948',
    startYear: 1998,
    endYear: 2000,
    startSeason: '1998-99',
    endSeason: '1999-00',
    appearances: 34,
    goals: 3,
    assists: null
  },
  {
    uid: '992',
    name: '阿贾克斯',
    startYear: 1999,
    endYear: 2003,
    startSeason: '1999-00',
    endSeason: '2002-03',
    appearances: 142,
    goals: 13,
    assists: 7
  },
  {
    uid: '1100',
    name: '罗马',
    startYear: 2003,
    endYear: 2007,
    startSeason: '2003-04',
    endSeason: '2006-07',
    appearances: 124,
    goals: 6,
    assists: 4
  },
  {
    uid: '1135',
    name: '国际米兰',
    startYear: 2007,
    endYear: 2014,
    startSeason: '2007-08',
    endSeason: '2013-14',
    appearances: 169,
    goals: 3,
    assists: 8
  }
];

async function main() {
  await prisma.$transaction(async (tx) => {
    const before = await tx.player.findUniqueOrThrow({
      where: { id: playerId },
      include: { careers: true }
    });
    assert.equal(before.uid, '7200103');
    assert.equal(before.englishName, 'Cristian Chivu');
    const clubs = await tx.club.findMany({ where: { uid: { in: seeds.map((row) => row.uid) } } });
    const country = await tx.country.findUniqueOrThrow({ where: { id: before.countryId! } });
    assert.equal(country.name, '罗马尼亚');
    const rows = seeds.map(({ uid, name, ...data }, index) => {
      const matches = clubs.filter((club) => club.uid === uid && club.name === name);
      assert.equal(matches.length, 1, `${name}实体必须唯一`);
      return {
        ...data,
        careerType: PlayerCareerType.CLUB,
        clubId: matches[0].id,
        countryId: null,
        isLegend: ['992', '1100', '1135'].includes(uid),
        isRepresentative: uid === '1135',
        sortOrder: index + 1,
        remark: `按用户截图录入各项赛事统计，助攻按用户值保存，未独立核实。展示赛季参照逐季资料：${source}。雷希察起始年份按截图1997，1996-97赛季1次出场保留；克拉约瓦效力年份1998-2000为用户指定，包含1999-00赛季6场。罗马124场、国米169场按用户确认保存，转载表有差异，继续核实；国米2013-14保留在队经历，不代表该季有正式出场。`
      };
    });
    const data = [
      ...rows,
      {
        careerType: PlayerCareerType.COUNTRY,
        clubId: null,
        countryId: country.id,
        startYear: 1999,
        endYear: 2011,
        startSeason: '1999',
        endSeason: '2011',
        appearances: 75,
        goals: 3,
        assists: 0,
        isLegend: false,
        isRepresentative: false,
        sortOrder: 6,
        remark: `按用户截图录入成年国家队75场3球0助攻；0助攻为用户值，未独立核实。2011为宣布退出国家队年份，逐年出场表止于2010。来源：${source}`
      }
    ].map((row) => ({
      ...row,
      nationalTeamLevel: 'SENIOR' as const,
      position: before.primaryRole,
      showInProfile: true,
      showInClubProfile: true,
      isLoan: false
    }));
    assert.equal(
      before.careers.length,
      verifyOnly ? 6 : 0,
      '仅支持首次录入或回读，防止覆盖其他经历'
    );
    for (const row of data) {
      if (verifyOnly) {
        const existing = before.careers.find(
          (career) => career.clubId === row.clubId && career.countryId === row.countryId
        );
        assert.ok(existing);
        for (const [key, value] of Object.entries(row))
          assert.equal(existing[key as keyof typeof existing], value, key);
      } else await tx.playerCareer.create({ data: { playerId, ...row } });
    }
    const representative = clubs.find((club) => club.uid === '1135')!;
    const playerData = {
      clubId: representative.id,
      clubUid: representative.uid,
      primaryClub: representative.name
    };
    if (!verifyOnly) await tx.player.update({ where: { id: playerId }, data: playerData });
    const after = await tx.player.findUniqueOrThrow({
      where: { id: playerId },
      include: { careers: true }
    });
    assert.equal(after.careers.length, 6);
    assert.deepEqual(
      { ...after, careers: before.careers, updatedAt: before.updatedAt },
      { ...before, ...playerData },
      '其他球员字段保持不变'
    );
  });
  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.careers.length, 6);
  assert.equal(detail.representativeClubCareer?.club?.uid, '1135');
  assert.deepEqual(
    detail.careers
      .filter((row) => row.isLegend)
      .map((row) => row.club?.uid)
      .sort(),
    ['1100', '1135', '992'].sort()
  );
  console.log(
    JSON.stringify({ name: detail.chineseName, careers: detail.careers, pa: detail.pa }, null, 2)
  );
}

void runSeed(prisma, main);
