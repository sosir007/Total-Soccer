import assert from 'node:assert/strict';
import { PlayerCareerType, PrismaClient } from '@prisma/client';
import { findInitialClubCareer } from '../players/initial-club.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaClient();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const wiki = 'https://it.wikipedia.org/wiki/Antonio_Cabrini#Statistiche';
const personal = 'https://www.antoniocabrini.it/la-storia-di-antonio-cabrini/';
const rsssf = 'https://www.rsssf.org/miscellaneous/cabrini-intl.html';

const clubSeeds = [
  {
    uid: '1125',
    name: '克雷莫纳',
    startYear: 1973,
    endYear: 1975,
    startSeason: '1973-74',
    endSeason: '1974-75',
    appearances: 29,
    goals: 2,
    assists: null,
    note: '29场2球为可确认的联赛统计，低级别杯赛统计不完整，不标作已核实的全部正式比赛合计；助攻未提供留空。'
  },
  {
    uid: '1106',
    name: '亚特兰大',
    startYear: 1975,
    endYear: 1976,
    startSeason: '1975-76',
    endSeason: '1975-76',
    appearances: 39,
    goals: 1,
    assists: 0,
    note: '39场1球包含联赛35场1球、意大利杯4场0球；0助攻按用户原始资料保留，尚未独立核实。'
  },
  {
    uid: '1139',
    name: '尤文图斯',
    startYear: 1976,
    endYear: 1989,
    startSeason: '1976-77',
    endSeason: '1988-89',
    appearances: 440,
    goals: 53,
    assists: 23,
    note: `代表和传奇球队。440场53球采用用户确认资料及本人网站口径；尤文官方名人堂列440场51球、意语维基列52球，来源分歧保留，不将53球或23助攻标为已独立核实。本人网站：${personal}`
  },
  {
    uid: '1111',
    name: '博洛尼亚',
    startYear: 1989,
    endYear: 1991,
    startSeason: '1989-90',
    endSeason: '1990-91',
    appearances: 66,
    goals: 3,
    assists: 0,
    note: '66场3球包含联赛55场2球、意大利杯6场0球、联盟杯5场1球；0助攻按用户原始资料保留，尚未独立核实。'
  }
];

async function main() {
  await prisma.$transaction(async (tx) => {
    const players = await tx.player.findMany({ where: { uid: '2008509' } });
    assert.equal(players.length, 1, '卡布里尼UID必须唯一');
    const player = players[0];
    assert.equal(player.chineseName, '安东尼奥·卡布里尼');
    assert.equal(player.englishName, 'Antonio Cabrini');
    const countries = await tx.country.findMany({ where: { uid: '776', name: '意大利' } });
    assert.equal(countries.length, 1, '意大利UID/名称必须唯一');
    const country = countries[0];
    assert.equal(player.countryId, country.id);
    const clubs = await tx.club.findMany({
      where: { uid: { in: clubSeeds.map((seed) => seed.uid) } }
    });
    const clubCareers = clubSeeds.map((seed, index) => {
      const matches = clubs.filter((club) => club.uid === seed.uid);
      assert.equal(matches.length, 1, `${seed.name}UID必须唯一`);
      const club = matches[0];
      assert.equal(club.name, seed.name);
      assert.equal(club.countryId, country.id);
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
        isRepresentative: seed.uid === '1139',
        isLegend: seed.uid === '1139',
        sortOrder: index + 1,
        remark: `按用户2026-12-08确认原样录入所提供的生涯数据。${seed.note}首末赛季已按逐季经历核实为${seed.startSeason}至${seed.endSeason}，赛季核实与统计数字核验分别记录。来源：${wiki}`
      };
    });
    const seeds = [
      ...clubCareers,
      {
        careerType: PlayerCareerType.COUNTRY,
        clubId: null,
        countryId: country.id,
        startYear: 1978,
        endYear: 1987,
        startSeason: '1978',
        endSeason: '1987',
        appearances: 73,
        goals: 9,
        assists: null,
        isRepresentative: false,
        isLegend: false,
        sortOrder: 5,
        remark: `意大利成年国家队73场9球，首秀1978-06-02对法国，最后出场1987-10-17对瑞士；不混入青年队等其他级别，助攻未提供留空。来源：${rsssf}`
      }
    ].map((seed) => ({
      ...seed,
      position: 'DL',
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
    assert.equal(initial?.clubId, clubs.find((club) => club.uid === '1125')?.id);
    const representative = clubs.find((club) => club.uid === '1139');
    assert.ok(representative, '尤文图斯关联必须存在');
    assert.equal(clubCareers.find((career) => career.isRepresentative)?.clubId, representative.id);
    const playerData = {
      initialClubId: initial!.clubId,
      initialClub: '克雷莫纳',
      clubId: representative.id,
      clubUid: representative.uid,
      primaryClub: representative.name
    };
    if (verifyOnly) {
      assert.equal(player.initialClubId, playerData.initialClubId);
      assert.equal(player.initialClub, playerData.initialClub);
      assert.equal(player.clubId, playerData.clubId);
      assert.equal(player.clubUid, playerData.clubUid);
      assert.equal(player.primaryClub, playerData.primaryClub);
    } else if (
      !validateOnly &&
      (player.initialClubId !== playerData.initialClubId ||
        player.initialClub !== playerData.initialClub ||
        player.clubId !== playerData.clubId ||
        player.clubUid !== playerData.clubUid ||
        player.primaryClub !== playerData.primaryClub)
    ) {
      await tx.player.update({ where: { id: player.id }, data: playerData });
    }
    if (!validateOnly) {
      const after = await tx.playerCareer.findMany({ where: { playerId: player.id } });
      assert.equal(after.length, 5);
      for (const data of seeds) {
        assert.ok(
          after.some((row) =>
            Object.entries(data).every(([key, value]) => row[key as keyof typeof row] === value)
          ),
          '保存后的经历与预期不一致'
        );
      }
      assert.equal(after.filter((row) => row.isLegend).length, 1);
      assert.equal(after.filter((row) => row.isRepresentative).length, 1);
      const savedPlayer = await tx.player.findUniqueOrThrow({ where: { id: player.id } });
      assert.deepEqual(savedPlayer, { ...player, ...playerData, updatedAt: savedPlayer.updatedAt });
    }
    assert.deepEqual(
      await tx.playerTeamHonor.findMany({ where: { playerId: player.id }, orderBy: { id: 'asc' } }),
      honorsBefore,
      '录入经历不得改变荣誉关联'
    );
    console.log(
      `${verifyOnly ? '回读通过' : validateOnly ? '预检通过' : '录入完成'}：卡布里尼四段俱乐部经历和意大利73场9球；代表/传奇尤文图斯，初始克雷莫纳，四队首末赛季已核实。`
    );
  });
}

void runSeed(prisma, main);
