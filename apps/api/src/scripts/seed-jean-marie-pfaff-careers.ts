import assert from 'node:assert/strict';
import { PlayerCareerType, PrismaClient } from '@prisma/client';
import { findInitialClubCareer } from '../players/initial-club.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaClient();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const wiki = 'https://en.wikipedia.org/wiki/Jean-Marie_Pfaff#Career_statistics';
const rbfa = 'https://static.rbfa.be/project/publiek/jrinteren/speler_PH_446.htm';
const nft = 'https://www.national-football-teams.com/player/18269/Jean_Marie_Pfaff.html';

const clubSeeds = [
  {
    uid: '539089',
    name: '贝弗伦',
    country: '比利时',
    startYear: 1972,
    endYear: 1982,
    startSeason: '1971-72',
    endSeason: '1981-82',
    appearances: 328,
    goalsConceded: 296,
    cleanSheets: 145,
    isLegend: true,
    isRepresentative: false,
    note: '对应历史KSK Beveren，按项目既有用户确认的贝弗伦合并队史口径关联现有UID539089。1972年在1971-72赛季末已有一线队出场，展示年份保留1972-1982。'
  },
  {
    uid: '915',
    name: '拜仁慕尼黑',
    country: '德国',
    startYear: 1982,
    endYear: 1988,
    startSeason: '1982-83',
    endSeason: '1987-88',
    appearances: 215,
    goalsConceded: 228,
    cleanSheets: 77,
    isLegend: true,
    isRepresentative: true,
    note: '代表俱乐部，传奇球队；215场不是德甲联赛156场口径。'
  },
  {
    uid: '18008817',
    name: '利尔斯',
    country: '比利时',
    startYear: 1988,
    endYear: 1989,
    startSeason: '1988-89',
    endSeason: '1988-89',
    appearances: 23,
    goalsConceded: 28,
    cleanSheets: 6,
    isLegend: false,
    isRepresentative: false,
    note: '对应库内原有外链Lierse SK（1906），不关联现代同名新俱乐部；23场可见于联赛统计，仍按用户确认保留本组三项数据。'
  },
  {
    uid: '1879',
    name: '特拉布宗体育',
    country: '土耳其',
    startYear: 1989,
    endYear: 1990,
    startSeason: '1989-90',
    endSeason: '1989-90',
    appearances: 29,
    goalsConceded: 30,
    cleanSheets: 7,
    isLegend: false,
    isRepresentative: false,
    note: '公开来源联赛出场与跨赛事汇总存在差异，按用户确认保留29场，不改为22或其他来源数字。'
  }
];

async function main() {
  await prisma.$transaction(async (tx) => {
    const players = await tx.player.findMany({ where: { uid: '40002101' } });
    assert.equal(players.length, 1, '普法夫UID必须唯一');
    const player = players[0];
    assert.equal(player.chineseName, '让-马里·普法夫');
    assert.equal(player.englishName, 'Jean-Marie Pfaff');
    const countries = await tx.country.findMany({ where: { uid: '757', name: '比利时' } });
    assert.equal(countries.length, 1, '比利时UID/名称必须唯一');
    const country = countries[0];
    assert.equal(player.countryId, country.id);
    const clubs = await tx.club.findMany({
      where: { uid: { in: clubSeeds.map((seed) => seed.uid) } },
      include: { countryRef: true }
    });
    const seeds = clubSeeds.map((seed, index) => {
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
        goalsConceded: seed.goalsConceded,
        cleanSheets: seed.cleanSheets,
        goals: null,
        assists: null,
        position: 'GK',
        positionGroup: null,
        showInProfile: true,
        isLoan: false,
        isLegend: seed.isLegend,
        isRepresentative: seed.isRepresentative,
        sortOrder: index + 1,
        remark: `按用户2026-12-08确认，原样采用所提供的出场/失球/零封${seed.appearances}/${seed.goalsConceded}/${seed.cleanSheets}，不将其标为已独立核实的全部正式比赛统计；进球、助攻未提供留空。${seed.note}起止赛季按球员本人逐季经历核实为${seed.startSeason}至${seed.endSeason}，与统计数据核验分别记录。来源：${wiki} ；${nft}`
      };
    });
    const data = [
      ...seeds,
      {
        careerType: PlayerCareerType.COUNTRY,
        clubId: null,
        countryId: country.id,
        startYear: 1976,
        endYear: 1987,
        startSeason: '1976',
        endSeason: '1987',
        appearances: 64,
        goalsConceded: null,
        cleanSheets: null,
        goals: null,
        assists: null,
        position: 'GK',
        positionGroup: null,
        showInProfile: true,
        isLoan: false,
        isLegend: false,
        isRepresentative: false,
        sortOrder: 5,
        remark: `按用户要求只录比利时成年国家队64次出场，失球、零封、进球和助攻均留空，不以0替代未知。足协记64场、84次入选，入选不当作出场；首秀1976-05-22对荷兰，末场1987-09-23对保加利亚。来源：${rbfa} ；${nft}`
      }
    ];
    const before = await tx.playerCareer.findMany({ where: { playerId: player.id } });
    const honorsBefore = await tx.playerTeamHonor.findMany({
      where: { playerId: player.id },
      orderBy: { id: 'asc' }
    });
    const expected = data.map((row) => {
      const matches = before.filter(
        (career) =>
          career.careerType === row.careerType &&
          career.clubId === row.clubId &&
          career.countryId === row.countryId &&
          career.startYear === row.startYear &&
          career.endYear === row.endYear
      );
      assert.ok(matches.length <= 1, '同一效力段不得重复');
      return { data: row, existing: matches[0] };
    });
    const matchedIds = new Set(expected.flatMap((row) => (row.existing ? [row.existing.id] : [])));
    assert.ok(
      before.every((row) => matchedIds.has(row.id)),
      '发现清单外经历，停止以免覆盖人工数据'
    );
    for (const { data: row, existing } of expected) {
      const differs =
        !existing ||
        Object.entries(row).some(
          ([key, value]) => existing[key as keyof typeof existing] !== value
        );
      if (verifyOnly) assert.ok(!differs, '经历回读不一致');
      else if (!validateOnly && differs) {
        if (existing) await tx.playerCareer.update({ where: { id: existing.id }, data: row });
        else await tx.playerCareer.create({ data: { playerId: player.id, ...row } });
      }
    }
    const initial = findInitialClubCareer(seeds);
    assert.ok(initial);
    assert.equal(initial.clubId, clubs.find((club) => club.uid === '539089')?.id);
    const playerData = { initialClubId: initial.clubId, initialClub: '贝弗伦' };
    if (verifyOnly) {
      assert.equal(player.initialClubId, playerData.initialClubId);
      assert.equal(player.initialClub, playerData.initialClub);
    } else if (
      !validateOnly &&
      (player.initialClubId !== playerData.initialClubId ||
        player.initialClub !== playerData.initialClub)
    ) {
      await tx.player.update({ where: { id: player.id }, data: playerData });
    }
    if (!validateOnly) {
      const after = await tx.playerCareer.findMany({ where: { playerId: player.id } });
      assert.equal(after.length, 5);
      for (const row of data)
        assert.ok(
          after.some((career) =>
            Object.entries(row).every(
              ([key, value]) => career[key as keyof typeof career] === value
            )
          ),
          '保存经历不一致'
        );
      assert.equal(after.filter((row) => row.isRepresentative).length, 1);
      assert.equal(after.filter((row) => row.isLegend).length, 2);
    }
    assert.deepEqual(
      await tx.playerTeamHonor.findMany({ where: { playerId: player.id }, orderBy: { id: 'asc' } }),
      honorsBefore,
      '经历录入不得改变荣誉关联'
    );
    console.log(
      `${verifyOnly ? '回读通过' : validateOnly ? '预检通过' : '录入完成'}：普法夫四段俱乐部经历与比利时64场；传奇贝弗伦/拜仁，代表拜仁，初始贝弗伦，四队首末赛季已核实。`
    );
  });
}

void runSeed(prisma, main);
