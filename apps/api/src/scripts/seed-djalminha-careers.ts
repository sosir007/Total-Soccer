import assert from 'node:assert/strict';
import { PlayerCareerType } from '@prisma/client';
import { ClubsService } from '../clubs/clubs.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import { CountriesService } from '../countries/countries.service.js';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerUid = '7749188';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
const nft = 'https://www.national-football-teams.com/player/12698/Djalminha.html';
const supercup = 'https://en.wikipedia.org/wiki/2002_Supercopa_de_Espa%C3%B1a';
const screenshot = 'codex-clipboard-cd1eec5e-b073-461e-baeb-99ad46b545e3.jpg';

const clubSeeds = [
  {
    uid: '322',
    name: '弗拉门戈',
    startYear: 1989,
    endYear: 1993,
    startSeason: '1989',
    endSeason: '1993',
    appearances: 32,
    goals: 4,
    assists: 5,
    showInClubProfile: true,
    isLegend: false,
    isRepresentative: false,
    note: '懂球帝日期为1989.01.01至1993.08.01。'
  },
  {
    uid: '325',
    name: '瓜拉尼',
    startYear: 1993,
    endYear: 1994,
    startSeason: '1993',
    endSeason: '1994',
    appearances: 22,
    goals: 9,
    assists: 11,
    showInClubProfile: true,
    isLegend: false,
    isRepresentative: false,
    note: '第一段，懂球帝日期为1993.08.01至1994.09.01。'
  },
  {
    uid: '1194',
    name: '清水心跳',
    isLoan: true,
    startYear: 1994,
    endYear: 1995,
    startSeason: '1994',
    endSeason: '1994',
    appearances: 11,
    goals: 4,
    assists: 0,
    showInClubProfile: false,
    isLegend: false,
    isRepresentative: false,
    note: '懂球帝日期为1994.09.01至1995.01.01；按日本自然年赛季核实为1994赛季，球队详情不展示。'
  },
  {
    uid: '325',
    name: '瓜拉尼',
    startYear: 1995,
    endYear: 1996,
    startSeason: '1995',
    endSeason: '1995',
    appearances: 13,
    goals: 6,
    assists: 3,
    showInClubProfile: true,
    isLegend: false,
    isRepresentative: false,
    note: '第二段，懂球帝日期为1995.01.01至1996.01.01。'
  },
  {
    uid: '329',
    name: '帕尔梅拉斯',
    startYear: 1996,
    endYear: 1997,
    startSeason: '1996',
    endSeason: '1997',
    appearances: 23,
    goals: 13,
    assists: 5,
    showInClubProfile: true,
    isLegend: false,
    isRepresentative: false,
    note: '懂球帝日期为1996.01.01至1997.07.01。'
  },
  {
    uid: '1705',
    name: '拉科鲁尼亚',
    startYear: 1997,
    endYear: 2002,
    startSeason: '1997-98',
    endSeason: '2002-03',
    appearances: 167,
    goals: 47,
    assists: 17,
    showInClubProfile: true,
    isLegend: true,
    isRepresentative: true,
    note: '第一段，懂球帝日期为1997.07.01至2002.08.31；2002年8月西班牙超级杯首回合曾替补出场，因此赛季边界核实到2002-03。'
  },
  {
    uid: '152',
    name: '奥地利维也纳',
    startYear: 2002,
    endYear: 2003,
    startSeason: '2002-03',
    endSeason: '2002-03',
    appearances: 12,
    goals: 3,
    assists: 4,
    showInClubProfile: true,
    isLegend: false,
    isRepresentative: false,
    isLoan: true,
    note: '懂球帝日期为2002.08.31至2003.06.30，租借，覆盖2002-03赛季。'
  },
  {
    uid: '1705',
    name: '拉科鲁尼亚',
    startYear: 2003,
    endYear: 2004,
    startSeason: '2003-04',
    endSeason: '2003-04',
    appearances: 15,
    goals: 2,
    assists: 0,
    showInClubProfile: true,
    isLegend: true,
    isRepresentative: false,
    note: '第二段，懂球帝日期为2003.06.30至2004.07.01，覆盖2003-04赛季。'
  },
  {
    uid: '1253',
    name: '墨西哥美洲',
    startYear: 2004,
    endYear: 2004,
    startSeason: '2004-05',
    endSeason: '2004-05',
    appearances: 5,
    goals: 1,
    assists: 0,
    showInClubProfile: false,
    isLegend: false,
    isRepresentative: false,
    note: '懂球帝日期为2004.07.01至2004.10.20，按墨西哥Apertura 2004归入2004-05赛季，球队详情不展示。'
  }
];

const nationalSeed = {
  startYear: 1996,
  endYear: 2002,
  startSeason: '1996',
  endSeason: '2002',
  appearances: 14,
  goals: 5,
  assists: null,
  remark:
    '按用户确认的懂球帝/公开资料口径录入巴西国家队1996-2002年14场5球；懂球帝截图未展示国家队助攻，留空。'
};

async function main() {
  const players = await prisma.player.findMany({
    where: { uid: playerUid },
    include: {
      careers: { orderBy: { id: 'asc' } },
      teamHonors: { orderBy: { id: 'asc' } },
      awardRecipients: { orderBy: { id: 'asc' } },
      honors: { orderBy: { id: 'asc' } },
      nationalities: { orderBy: { countryId: 'asc' } },
      paEvaluation: true
    }
  });
  assert.equal(players.length, 1, '球员UID必须唯一匹配');
  const player = players[0];
  assert.equal(player.chineseName, '德贾明哈（Djalminha）');
  assert.ok(player.countryId);
  const country = await prisma.country.findUniqueOrThrow({ where: { id: player.countryId } });
  assert.equal(country.name, '巴西');

  const clubs = await prisma.club.findMany({
    where: { uid: { in: clubSeeds.map((seed) => seed.uid) } }
  });
  assert.equal(clubs.length, new Set(clubSeeds.map((seed) => seed.uid)).size);
  for (const seed of clubSeeds) {
    const club = clubs.find((row) => row.uid === seed.uid);
    assert.ok(club, `${seed.name}未找到`);
    assert.equal(club.name, seed.name);
  }

  const expected = [
    ...clubSeeds.map((seed, index) => {
      const club = clubs.find((row) => row.uid === seed.uid)!;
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
        position: player.primaryRole,
        showInProfile: true,
        showInClubProfile: seed.showInClubProfile,
        isLoan: seed.isLoan ?? false,
        isLegend: seed.isLegend,
        isRepresentative: seed.isRepresentative,
        sortOrder: index + 1,
        remark: `按用户确认的懂球帝截图${screenshot}录入出场/进球/助攻${seed.appearances}/${seed.goals}/${seed.assists}，不宣称覆盖所有历史正式比赛；0助攻仅指来源记录。${seed.note}起止赛季${seed.startSeason}至${seed.endSeason}与统计数值分开核实。逐季资料：${nft}；2002年拉科超级杯参赛：${supercup}`
      };
    }),
    {
      careerType: PlayerCareerType.COUNTRY,
      clubId: null,
      countryId: player.countryId,
      startYear: nationalSeed.startYear,
      endYear: nationalSeed.endYear,
      startSeason: nationalSeed.startSeason,
      endSeason: nationalSeed.endSeason,
      appearances: nationalSeed.appearances,
      goals: nationalSeed.goals,
      assists: nationalSeed.assists,
      position: player.primaryRole,
      showInProfile: true,
      showInClubProfile: true,
      isLoan: false,
      isLegend: false,
      isRepresentative: false,
      sortOrder: clubSeeds.length + 1,
      remark: nationalSeed.remark
    }
  ];

  assert.ok(
    player.careers.every((row) =>
      expected.some(
        (item) =>
          item.careerType === row.careerType &&
          item.clubId === row.clubId &&
          item.countryId === row.countryId &&
          item.startYear === row.startYear &&
          item.endYear === row.endYear
      )
    ),
    '发现清单外已有经历，停止写入'
  );

  const playerData = {
    initialClubId: clubs.find((club) => club.uid === '322')!.id,
    initialClub: '弗拉门戈',
    clubId: clubs.find((club) => club.uid === '1705')!.id,
    clubUid: '1705',
    primaryClub: '拉科鲁尼亚',
    clubs: '弗拉门戈、瓜拉尼、帕尔梅拉斯、拉科鲁尼亚、奥地利维也纳'
  };
  await prisma.$transaction(
    async (tx) => {
      const current = await tx.player.findUniqueOrThrow({
        where: { id: player.id },
        include: { careers: { orderBy: { id: 'asc' } } }
      });
      assert.deepEqual(current.careers, player.careers, '经历被并发修改，停止写入');
      assert.equal(current.updatedAt.getTime(), player.updatedAt.getTime());
      for (const item of expected) {
        const existing = player.careers.find(
          (row) =>
            row.careerType === item.careerType &&
            row.clubId === item.clubId &&
            row.countryId === item.countryId &&
            row.startYear === item.startYear &&
            row.endYear === item.endYear
        );
        if (existing) {
          for (const [key, value] of Object.entries(item))
            assert.equal(
              existing[key as keyof typeof existing],
              value,
              `已有经历字段不一致：${key}`
            );
          continue;
        }
        if (verifyOnly) throw new Error('存在尚未录入的经历');
        if (!validateOnly) await tx.playerCareer.create({ data: { playerId: player.id, ...item } });
      }

      for (const [key, value] of Object.entries(playerData)) {
        if (verifyOnly)
          assert.equal(player[key as keyof typeof player], value, `球队关联不一致：${key}`);
      }
      if (!validateOnly && !verifyOnly)
        await tx.player.update({ where: { id: player.id }, data: playerData });
    },
    { timeout: 30000 }
  );

  if (validateOnly) {
    console.log('预检通过：9段俱乐部及1段国家队，未写入。');
    return;
  }

  const after = await prisma.player.findUniqueOrThrow({
    where: { id: player.id },
    include: { careers: { include: { club: true, country: true }, orderBy: { sortOrder: 'asc' } } }
  });
  assert.equal(after.careers.length, expected.length);
  for (const item of expected) {
    assert.ok(
      after.careers.some((row) =>
        Object.entries(item).every(([key, value]) => row[key as keyof typeof row] === value)
      ),
      `回读缺少${item.careerType}:${item.startYear}-${item.endYear}`
    );
  }
  assert.equal(after.careers.filter((row) => row.isLegend).length, 2);
  assert.equal(after.careers.filter((row) => row.isRepresentative).length, 1);
  assert.equal(
    after.careers.filter((row) => row.club?.uid === '1194')[0]?.showInClubProfile,
    false
  );
  assert.equal(
    after.careers.filter((row) => row.club?.uid === '1253')[0]?.showInClubProfile,
    false
  );
  const protectedAfter = await prisma.player.findUniqueOrThrow({
    where: { id: player.id },
    include: {
      careers: { orderBy: { id: 'asc' } },
      teamHonors: { orderBy: { id: 'asc' } },
      awardRecipients: { orderBy: { id: 'asc' } },
      honors: { orderBy: { id: 'asc' } },
      nationalities: { orderBy: { countryId: 'asc' } },
      paEvaluation: true
    }
  });
  assert.deepEqual(
    { ...protectedAfter, careers: player.careers, updatedAt: player.updatedAt },
    { ...player, ...playerData },
    '不得修改其他基础资料、PA、国籍或荣誉'
  );

  const detail = await new PlayersService(prisma).findOne(player.id);
  assert.equal(detail.careers.length, 10);
  assert.equal(detail.representativeClubCareer?.club?.uid, '1705');
  assert.equal(detail.initialClubRef?.uid, '322');
  assert.deepEqual(detail.profileClubNames, playerData.clubs.split('、'));
  assert.ok(detail.careers.every((row) => row.showInProfile));
  const clubsService = new ClubsService(prisma, new CatalogStatsService(prisma));
  for (const uid of new Set(clubSeeds.map((row) => row.uid))) {
    const seeds = clubSeeds.filter((row) => row.uid === uid);
    const club = await clubsService.findOne(uid);
    const lines = club.careerTimeline
      .flatMap((group) => group.items)
      .filter((row) => row.player.id === player.id);
    assert.equal(lines.length, seeds[0].showInClubProfile ? 1 : 0);
    if (lines[0]) {
      assert.deepEqual(
        lines[0].careerPeriods,
        seeds.map((seed) => ({
          startYear: seed.startYear,
          endYear: seed.endYear,
          startSeason: seed.startSeason,
          endSeason: seed.endSeason
        }))
      );
      for (const key of ['appearances', 'goals', 'assists'] as const)
        assert.equal(
          lines[0][key],
          seeds.reduce((sum, seed) => sum + seed[key], 0)
        );
      assert.equal(lines[0].isLegend, uid === '1705');
    }
    console.log(
      `${seeds[0].name}：${seeds.map((seed) => `${seed.startSeason}至${seed.endSeason}`).join('、')}，球队时间线回读通过。`
    );
  }
  const brazil = await new CountriesService(prisma, new CatalogStatsService(prisma)).findOne(
    country.id
  );
  const nationalLines = brazil.careerTimeline
    .flatMap((group) => group.items)
    .filter((row) => row.player.id === player.id);
  assert.equal(nationalLines.length, 1);
  assert.equal(nationalLines[0].appearances, 14);
  assert.equal(nationalLines[0].goals, 5);
  assert.equal(nationalLines[0].assists, null);
  console.log(`${verifyOnly ? '回读' : '录入'}通过：德贾明哈10段经历，赛季字段和展示开关已核验。`);
}

runSeed(prisma, main);
