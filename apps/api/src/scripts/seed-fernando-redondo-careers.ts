import assert from 'node:assert/strict';
import { PlayerCareerType, PrismaClient } from '@prisma/client';
import { findInitialClubCareer } from '../players/initial-club.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaClient();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const wiki = 'https://en.wikipedia.org/wiki/Fernando_Redondo#Career_statistics';
const madrid =
  'https://www.realmadrid.com/en-US/the-club/history/football-legends/fernando-carlos-redondo-neri';
const national = 'https://www.national-football-teams.com/player/15198/Fernando_Redondo.html';

const clubSeeds = [
  {
    uid: '78',
    name: '阿根廷青年人',
    country: '阿根廷',
    startYear: 1985,
    endYear: 1990,
    startSeason: '1985-86',
    endSeason: '1989-90',
    appearances: 65,
    goals: 1,
    assists: null,
    note: '65场1球为联赛口径，不标为全部正式比赛合计；助攻未提供留空。'
  },
  {
    uid: '1680',
    name: '特内里费',
    country: '西班牙',
    startYear: 1990,
    endYear: 1994,
    startSeason: '1990-91',
    endSeason: '1993-94',
    appearances: 112,
    goals: 8,
    assists: 8,
    note: '传奇球队。112场8球8助攻按用户资料保留，未独立核实为完整的全部正式比赛统计；公开联赛口径为103场8球，不以联赛数覆盖用户确认数值。'
  },
  {
    uid: '1736',
    name: '皇家马德里',
    country: '西班牙',
    startYear: 1994,
    endYear: 2000,
    startSeason: '1994-95',
    endSeason: '1999-00',
    appearances: 228,
    goals: 5,
    assists: 15,
    note: `代表及传奇球队。全部正式比赛228场5球与皇马官网一致，15助攻按用户资料保留，未逐场独立核实。皇马官方：${madrid}`
  },
  {
    uid: '1099',
    name: 'AC米兰',
    country: '意大利',
    startYear: 2000,
    endYear: 2004,
    startSeason: '2002-03',
    endSeason: '2003-04',
    appearances: 33,
    goals: 0,
    assists: 4,
    note: '33场0球4助攻按用户资料保留，33场为跨赛事合计，助攻未逐场核实。2000年加盟，2000-01和2001-02因伤未正式出场；实际出场首末赛季为2002-03至2003-04，展示效力年份仍保留2000-2004，不将前两个赛季标为已出场。'
  }
];

async function main() {
  await prisma.$transaction(async (tx) => {
    const players = await tx.player.findMany({ where: { uid: '41011442' } });
    assert.equal(players.length, 1, '雷东多UID必须唯一');
    const player = players[0];
    assert.equal(player.chineseName, '费尔南多·雷东多');
    assert.equal(player.englishName, 'Fernando Redondo');
    const countries = await tx.country.findMany({ where: { uid: '1649', name: '阿根廷' } });
    assert.equal(countries.length, 1, '阿根廷UID/名称必须唯一');
    const country = countries[0];
    assert.equal(player.countryId, country.id);
    const clubs = await tx.club.findMany({
      where: { uid: { in: clubSeeds.map((seed) => seed.uid) } },
      include: { countryRef: true }
    });
    const clubCareers = clubSeeds.map((seed, index) => {
      const matches = clubs.filter((club) => club.uid === seed.uid);
      assert.equal(matches.length, 1, `${seed.name}UID必须唯一`);
      const club = matches[0];
      assert.equal(club.name, seed.name);
      assert.equal(club.countryRef?.name, seed.country);
      return {
        careerType: PlayerCareerType.CLUB,
        clubId: club.id,
        countryId: null,
        startYear: seed.startYear,
        endYear: seed.endYear,
        startSeason: seed.startSeason,
        endSeason: seed.endSeason,
        appearances: seed.appearances,
        goals: seed.goals,
        assists: seed.assists,
        isRepresentative: seed.uid === '1736',
        isLegend: seed.uid === '1680' || seed.uid === '1736',
        sortOrder: index + 1,
        remark: `按用户2026-12-09确认原样录入生涯数据。${seed.note}首末出场赛季已按逐季经历核实，赛季核实与统计数字核验分别记录。来源：${wiki}`
      };
    });
    const seeds = [
      ...clubCareers,
      {
        careerType: PlayerCareerType.COUNTRY,
        clubId: null,
        countryId: country.id,
        startYear: 1992,
        endYear: 1999,
        startSeason: '1992',
        endSeason: '1999',
        appearances: 29,
        goals: 1,
        assists: 2,
        isRepresentative: false,
        isLegend: false,
        sortOrder: 5,
        remark: `阿根廷成年国家队，按用户2026-12-09确认录入29场1球2助攻。29场1球已核实；2助攻按用户资料保留，National Football Teams列1次，历史助攻口径存在分歧，不标为已完整核实。首秀1992-06-18对澳大利亚，末场1999-09-07对巴西；1995-1998年无成年国家队出场，合并展示1992-1999，不混入青年队。来源：${national} ；${wiki}`
      }
    ].map((seed) => ({
      ...seed,
      position: 'DMC',
      positionGroup: null,
      goalsConceded: null,
      cleanSheets: null,
      showInProfile: true,
      isLoan: false
    }));
    const before = await tx.playerCareer.findMany({ where: { playerId: player.id } });
    const honorsBefore = await tx.playerTeamHonor.findMany({
      where: { playerId: player.id },
      orderBy: { id: 'asc' }
    });
    const expected = seeds.map((data) => {
      const matches = before.filter(
        (career) =>
          career.careerType === data.careerType &&
          career.clubId === data.clubId &&
          career.countryId === data.countryId &&
          career.startYear === data.startYear &&
          career.endYear === data.endYear
      );
      assert.ok(matches.length <= 1, '同一效力段不得重复');
      return { data, existing: matches[0] };
    });
    const matchedIds = new Set(expected.flatMap((row) => (row.existing ? [row.existing.id] : [])));
    assert.ok(
      before.every((row) => matchedIds.has(row.id)),
      '发现清单外经历，停止以免覆盖人工数据'
    );
    for (const { data, existing } of expected) {
      const differs =
        !existing ||
        Object.entries(data).some(
          ([key, value]) => existing[key as keyof typeof existing] !== value
        );
      if (verifyOnly) assert.ok(!differs, '经历回读不一致');
      else if (!validateOnly && differs) {
        if (existing) await tx.playerCareer.update({ where: { id: existing.id }, data });
        else await tx.playerCareer.create({ data: { playerId: player.id, ...data } });
      }
    }
    const initial = findInitialClubCareer(clubCareers);
    assert.ok(initial);
    assert.equal(initial.clubId, clubs.find((club) => club.uid === '78')?.id);
    const representative = clubs.find((club) => club.uid === '1736');
    assert.ok(representative);
    const playerData = {
      initialClubId: initial.clubId,
      initialClub: '阿根廷青年人',
      clubId: representative.id,
      clubUid: representative.uid,
      primaryClub: representative.name
    };
    if (verifyOnly) {
      for (const [key, value] of Object.entries(playerData))
        assert.equal(player[key as keyof typeof player], value);
    } else if (
      !validateOnly &&
      Object.entries(playerData).some(
        ([key, value]) => player[key as keyof typeof player] !== value
      )
    ) {
      await tx.player.update({ where: { id: player.id }, data: playerData });
    }
    if (!validateOnly) {
      const after = await tx.playerCareer.findMany({ where: { playerId: player.id } });
      assert.equal(after.length, 5);
      for (const data of seeds)
        assert.ok(
          after.some((row) =>
            Object.entries(data).every(([key, value]) => row[key as keyof typeof row] === value)
          ),
          '保存后的经历与预期不一致'
        );
      assert.equal(after.filter((row) => row.isLegend).length, 2);
      assert.equal(after.filter((row) => row.isRepresentative).length, 1);
      const savedPlayer = await tx.player.findUniqueOrThrow({ where: { id: player.id } });
      assert.deepEqual(savedPlayer, { ...player, ...playerData, updatedAt: savedPlayer.updatedAt });
    }
    assert.deepEqual(
      await tx.playerTeamHonor.findMany({ where: { playerId: player.id }, orderBy: { id: 'asc' } }),
      honorsBefore,
      '经历录入不得改变荣誉关联'
    );
    console.log(
      `${verifyOnly ? '回读通过' : validateOnly ? '预检通过' : '录入完成'}：雷东多四段俱乐部经历和阿根廷29场1球2助攻；传奇特内里费/皇马，代表皇马，初始阿根廷青年人；首末出场赛季已核实。`
    );
  });
}

void runSeed(prisma, main);
