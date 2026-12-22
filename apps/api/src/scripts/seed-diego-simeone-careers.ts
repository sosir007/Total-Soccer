import assert from 'node:assert/strict';
import { NationalTeamLevel, PlayerCareerType, type Prisma } from '@prisma/client';
import { ClubsService } from '../clubs/clubs.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import { CountriesService } from '../countries/countries.service.js';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
const wiki = 'https://en.wikipedia.org/wiki/Diego_Simeone';
const seasons = 'https://www.infoatleti.es/jugador/simeone';
const international = 'https://www.rsssf.org/miscellaneous/simeone-intl.html';
const screenshot = 'codex-clipboard-bb05b734-0205-4ba1-a91c-1ac4a776f707.png';

const clubSeeds = [
  {
    uid: '98',
    name: '萨斯菲尔德',
    startYear: 1987,
    endYear: 1990,
    startSeason: '1987-88',
    endSeason: '1989-90',
    appearances: 76,
    goals: 14,
    assists: null
  },
  {
    uid: '2215',
    name: '比萨',
    startYear: 1990,
    endYear: 1992,
    startSeason: '1990-91',
    endSeason: '1991-92',
    appearances: 62,
    goals: 6,
    assists: 1
  },
  {
    uid: '1759',
    name: '塞维利亚',
    startYear: 1992,
    endYear: 1994,
    startSeason: '1992-93',
    endSeason: '1993-94',
    appearances: 73,
    goals: 16,
    assists: 2
  },
  {
    uid: '1687',
    name: '马德里竞技',
    startYear: 1994,
    endYear: 1997,
    startSeason: '1994-95',
    endSeason: '1996-97',
    appearances: 125,
    goals: 27,
    assists: 3
  },
  {
    uid: '1135',
    name: '国际米兰',
    startYear: 1997,
    endYear: 1999,
    startSeason: '1997-98',
    endSeason: '1998-99',
    appearances: 85,
    goals: 14,
    assists: 15
  },
  {
    uid: '1140',
    name: '拉齐奥',
    startYear: 1999,
    endYear: 2003,
    startSeason: '1999-00',
    endSeason: '2002-03',
    appearances: 136,
    goals: 18,
    assists: 10
  },
  {
    uid: '1687',
    name: '马德里竞技',
    startYear: 2003,
    endYear: 2005,
    startSeason: '2003-04',
    endSeason: '2004-05',
    appearances: 47,
    goals: 3,
    assists: 2
  },
  {
    uid: '93',
    name: '竞赛',
    startYear: 2005,
    endYear: 2006,
    startSeason: '2004-05',
    endSeason: '2005-06',
    appearances: 38,
    goals: 3,
    assists: 1
  }
];

const snapshotInclude = {
  careers: { orderBy: { sortOrder: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  nationalities: { orderBy: { countryId: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  const players = await prisma.player.findMany({
    where: { uid: '707720' },
    include: snapshotInclude
  });
  assert.equal(players.length, 1, '西蒙尼UID必须唯一');
  const before = players[0];
  assert.equal(before.chineseName, '迭戈·西蒙尼');
  const countries = await prisma.country.findMany({ where: { name: '阿根廷' } });
  assert.equal(countries.length, 1);
  const country = countries[0];
  assert.equal(before.countryId, country.id);
  const clubs = await prisma.club.findMany({ where: { uid: { in: clubSeeds.map((s) => s.uid) } } });
  assert.equal(clubs.length, 7);
  for (const seed of clubSeeds) {
    const matches = clubs.filter((club) => club.uid === seed.uid);
    assert.equal(matches.length, 1);
    assert.equal(matches[0].name, seed.name);
  }
  const expected: Array<Omit<Prisma.PlayerCareerUncheckedCreateInput, 'playerId'>> = clubSeeds.map(
    (seed, index) => ({
      careerType: PlayerCareerType.CLUB,
      nationalTeamLevel: NationalTeamLevel.SENIOR,
      clubId: clubs.find((club) => club.uid === seed.uid)!.id,
      countryId: null,
      startYear: seed.startYear,
      endYear: seed.endYear,
      startSeason: seed.startSeason,
      endSeason: seed.endSeason,
      appearances: seed.appearances,
      goals: seed.goals,
      assists: seed.assists,
      position: before.primaryRole,
      showInProfile: true,
      showInClubProfile: true,
      isLoan: false,
      isLegend: ['1687', '1140'].includes(seed.uid),
      isRepresentative: seed.uid === '1687',
      sortOrder: index + 1,
      remark: `按用户确认及截图${screenshot}录入，出场/进球/助攻为${seed.appearances}/${seed.goals}/${seed.assists ?? '未提供'}。助攻为用户指定口径，不标为独立核实。起止赛季单独核实为${seed.startSeason}至${seed.endSeason}，来源：${wiki}；${seasons}。马竞第一段27球经用户再次确认，第二段含2004托托杯；竞赛38场按用户确认保留，不以其他来源37场覆盖。`
    })
  );
  expected.push(
    {
      careerType: PlayerCareerType.COUNTRY,
      nationalTeamLevel: NationalTeamLevel.SENIOR,
      clubId: null,
      countryId: country.id,
      startYear: 1988,
      endYear: 2002,
      startSeason: '1988',
      endSeason: '2002',
      appearances: 106,
      goals: 11,
      assists: 7,
      position: before.primaryRole,
      showInProfile: true,
      showInClubProfile: true,
      isLoan: false,
      isLegend: false,
      isRepresentative: false,
      sortOrder: 9,
      remark: `采用RSSSF成年队106场11球口径，首秀1988-07-14，末场2002-06-07。含对斯洛伐克联赛队及波兰B队的两场，RSSSF注明AFA和FIFA承认而对方不承认。不含奥运队；7助攻按用户指定，未独立核实。来源：${international}`
    },
    {
      careerType: PlayerCareerType.COUNTRY,
      nationalTeamLevel: NationalTeamLevel.OLYMPIC,
      clubId: null,
      countryId: country.id,
      startYear: 1996,
      endYear: 1996,
      startSeason: '1996',
      endSeason: '1996',
      appearances: 6,
      goals: 1,
      assists: null,
      position: before.primaryRole,
      showInProfile: false,
      showInClubProfile: false,
      isLoan: false,
      isLegend: false,
      isRepresentative: false,
      sortOrder: 10,
      remark: `仅记录1996亚特兰大奥运会超龄球员6场1球，不代表完整U23生涯，不并入成年队106场；隐藏经历保留供奥运荣誉关联。助攻未核实留空。来源：${wiki}`
    }
  );
  const matches = (row: (typeof before.careers)[number], item: (typeof expected)[number]) =>
    row.careerType === item.careerType &&
    row.nationalTeamLevel === item.nationalTeamLevel &&
    row.clubId === item.clubId &&
    row.countryId === item.countryId &&
    row.startYear === item.startYear &&
    row.endYear === item.endYear;
  assert.ok(
    before.careers.every((row) => expected.some((item) => matches(row, item))),
    '存在清单外经历，停止写入'
  );
  for (const item of expected) {
    const existing = before.careers.filter((row) => matches(row, item));
    assert.ok(existing.length <= 1, '存在重复经历');
    if (existing[0]) {
      for (const [key, value] of Object.entries(item))
        assert.equal(
          existing[0][key as keyof (typeof existing)[0]],
          value,
          `已有经历字段不一致：${key}`
        );
    } else if (verifyOnly) throw new Error('缺少应录入的经历');
  }
  const playerData = {
    initialClubId: clubs.find((club) => club.uid === '98')!.id,
    initialClub: '萨斯菲尔德',
    clubId: clubs.find((club) => club.uid === '1687')!.id,
    clubUid: '1687',
    primaryClub: '马德里竞技',
    clubs: '萨斯菲尔德、比萨、塞维利亚、马德里竞技、国际米兰、拉齐奥、竞赛'
  };
  if (validateOnly) {
    console.log('预检通过：8段俱乐部、1段成年国家队、1段隐藏奥运队，未写入。');
    return;
  }
  if (!verifyOnly)
    await prisma.$transaction(
      async (tx) => {
        const current = await tx.player.findUniqueOrThrow({
          where: { id: before.id },
          include: snapshotInclude
        });
        assert.deepEqual(current, before, '球员数据发生并发修改');
        for (const item of expected) {
          if (!before.careers.some((row) => matches(row, item)))
            await tx.playerCareer.create({ data: { playerId: before.id, ...item } });
        }
        await tx.player.update({ where: { id: before.id }, data: playerData });
      },
      { timeout: 30000 }
    );

  const after = await prisma.player.findUniqueOrThrow({
    where: { id: before.id },
    include: snapshotInclude
  });
  assert.equal(after.careers.length, expected.length);
  for (const item of expected) {
    const row = after.careers.find((career) => matches(career, item));
    assert.ok(row);
    for (const [key, value] of Object.entries(item))
      assert.equal(row[key as keyof typeof row], value, `回读不一致：${key}`);
  }
  assert.deepEqual(
    { ...after, careers: before.careers, updatedAt: before.updatedAt },
    { ...before, ...playerData },
    '不得改变其他基础资料、PA、国籍及荣誉'
  );
  const detail = await new PlayersService(prisma).findOne(before.id);
  assert.equal(detail.representativeClubCareer?.club?.uid, '1687');
  assert.equal(detail.initialClubRef?.uid, '98');
  assert.deepEqual(detail.profileClubNames, playerData.clubs.split('、'));
  const clubService = new ClubsService(prisma, new CatalogStatsService(prisma));
  for (const uid of new Set(clubSeeds.map((seed) => seed.uid))) {
    const seeds = clubSeeds.filter((seed) => seed.uid === uid);
    const club = await clubService.findOne(uid);
    const lines = club.careerTimeline
      .flatMap((group) => group.items)
      .filter((row) => row.player.id === before.id);
    assert.equal(lines.length, 1);
    assert.deepEqual(
      lines[0].careerPeriods,
      seeds.map((seed) => ({
        startYear: seed.startYear,
        endYear: seed.endYear,
        startSeason: seed.startSeason,
        endSeason: seed.endSeason
      }))
    );
    for (const key of ['appearances', 'goals', 'assists'] as const) {
      const values = seeds.map((seed) => seed[key]);
      assert.equal(
        lines[0][key],
        values.every((value) => value === null)
          ? null
          : values.reduce<number>((total, value) => total + (value ?? 0), 0)
      );
    }
    assert.equal(lines[0].isLegend, ['1687', '1140'].includes(uid));
    console.log(
      `${seeds[0].name}：${seeds.map((seed) => `${seed.startSeason}至${seed.endSeason}`).join('、')}，时间线回读通过。`
    );
  }
  const nation = await new CountriesService(prisma, new CatalogStatsService(prisma)).findOne(
    country.id
  );
  const lines = nation.careerTimeline
    .flatMap((group) => group.items)
    .filter((row) => row.player.id === before.id);
  assert.equal(lines.length, 1);
  assert.equal(lines[0].appearances, 106);
  assert.equal(lines[0].goals, 11);
  assert.equal(lines[0].assists, 7);
  console.log('回读通过：西蒙尼10段经历；马竞合计172/30/5；国家时间线106/11/7，不混入国奥。');
}

runSeed(prisma, main);
