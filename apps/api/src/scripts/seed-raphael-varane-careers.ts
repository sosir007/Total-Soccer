import assert from 'node:assert/strict';
import { PlayerCareerType } from '@prisma/client';
import { ClubsService } from '../clubs/clubs.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const uid = '85075627';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const source = 'https://en.wikipedia.org/wiki/Rapha%C3%ABl_Varane#Career_statistics';
const nationalSource = 'https://www.fff.fr/equipe-nationale/joueur/8493-varane-raphael/fiche.html';
const clubSeeds = [
  {
    uid: '871',
    name: '朗斯',
    country: '法国',
    startYear: 2010,
    endYear: 2011,
    startSeason: '2010-11',
    endSeason: '2010-11',
    appearances: 24,
    goals: 2,
    assists: 0,
    isLegend: false,
    note: '24场2球为一线队全部正式比赛，区别于联赛23场2球；0助攻按用户清单保留，未独立核实。不包含朗斯B队9场。'
  },
  {
    uid: '1736',
    name: '皇家马德里',
    country: '西班牙',
    startYear: 2011,
    endYear: 2021,
    startSeason: '2011-12',
    endSeason: '2020-21',
    appearances: 360,
    goals: 17,
    assists: 7,
    isLegend: true,
    note: '360场17球获皇马官方确认，7助攻按用户清单保留，未独立核实。官方来源：https://www.realmadrid.com/en-US/the-club/history/football-legends/raphael-varane'
  },
  {
    uid: '680',
    name: '曼彻斯特联',
    country: '英格兰',
    startYear: 2021,
    endYear: 2024,
    startSeason: '2021-22',
    endSeason: '2023-24',
    appearances: 95,
    goals: 2,
    assists: 1,
    isLegend: true,
    note: '95场2球为全部正式比赛，区别于英超68场2球；1助攻按用户清单保留，英超记录支持1次，但全赛事助攻未独立核实。'
  }
];
const include = {
  careers: { orderBy: { id: 'asc' as const } },
  nationalities: { orderBy: { countryId: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  const players = await prisma.player.findMany({ where: { uid }, include });
  assert.equal(players.length, 1, '瓦拉内UID必须唯一');
  const before = players[0];
  assert.equal(before.chineseName, '拉斐尔·瓦拉内');
  assert.equal(before.englishName, 'Raphaël Varane');
  const countries = await prisma.country.findMany({ where: { uid: { in: ['769', '796'] } } });
  const france = countries.find((c) => c.uid === '769');
  const spain = countries.find((c) => c.uid === '796');
  assert.ok(france && spain);
  assert.equal(france.name, '法国');
  assert.equal(spain.name, '西班牙');
  assert.ok([france.id, spain.id].includes(before.countryId!));
  assert.ok(before.nationalities.every((n) => [france.id, spain.id].includes(n.countryId)));
  const clubs = await prisma.club.findMany({
    where: { uid: { in: clubSeeds.map((s) => s.uid) } },
    include: { countryRef: true }
  });
  const seeds = [
    ...clubSeeds.map((seed, index) => {
      const matches = clubs.filter((c) => c.uid === seed.uid);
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
        isLegend: seed.isLegend,
        isRepresentative: seed.uid === '1736',
        sortOrder: index + 1,
        remark: `2026-12-14按用户清单录入。${seed.note}首末赛季已核实，赛季来源：${source}。用户明确不录科莫，青年及预备队不扩录。`
      };
    }),
    {
      careerType: PlayerCareerType.COUNTRY,
      clubId: null,
      countryId: france.id,
      startYear: 2013,
      endYear: 2022,
      startSeason: '2013',
      endSeason: '2022',
      appearances: 93,
      goals: 5,
      assists: 1,
      isLegend: false,
      isRepresentative: false,
      sortOrder: 4,
      remark: `2026-12-14按用户清单录入法国成年国家队93场5球1助攻。法国足协确认首秀2013-03-22对格鲁吉亚、末次出场2022-12-18世界杯决赛；2023年宣布退出国家队不延长实际出场年份。1助攻采用NFT口径。来源：${nationalSource}；https://www.national-football-teams.com/player/51736/Raphael_Varane.html`
    }
  ].map((seed) => ({
    ...seed,
    cleanSheets: null,
    goalsConceded: null,
    position: before.primaryRole,
    positionGroup: null,
    showInProfile: true,
    isLoan: false
  }));
  const prepared = seeds.map((data) => {
    const matches = before.careers.filter(
      (c) =>
        c.careerType === data.careerType &&
        c.clubId === data.clubId &&
        c.countryId === data.countryId
    );
    assert.ok(matches.length <= 1, '同一球队经历不得重复');
    const existing = matches[0];
    if (existing)
      for (const [key, value] of Object.entries(data))
        assert.equal(existing[key as keyof typeof existing], value, '不覆盖已有不同经历');
    return { data, existing };
  });
  assert.equal(
    before.careers.length,
    prepared.filter((p) => p.existing).length,
    '存在清单外经历，停止'
  );
  const madrid = clubs.find((c) => c.uid === '1736')!;
  const lens = clubs.find((c) => c.uid === '871')!;
  const playerData = {
    initialClubId: lens.id,
    initialClub: lens.name,
    clubId: madrid.id,
    clubUid: madrid.uid,
    primaryClub: madrid.name,
    countryId: france.id,
    countryUid: france.uid,
    representedCountry: france.name,
    nationality: france.name
  };
  if (validateOnly) {
    console.log('预检通过：三段俱乐部、一段法国国家队；科莫不录，皇马和曼联为传奇，皇马为代表。');
    return;
  }
  await prisma.$transaction(async (tx) => {
    for (const { data, existing } of prepared) {
      if (verifyOnly) assert.ok(existing, '经历尚未录入');
      else if (!existing) await tx.playerCareer.create({ data: { playerId: before.id, ...data } });
    }
    if (verifyOnly) {
      for (const [key, value] of Object.entries(playerData))
        assert.equal(before[key as keyof typeof before], value);
      assert.equal(before.nationalities.length, 1);
      assert.equal(before.nationalities[0].countryId, france.id);
    } else {
      if (
        Object.entries(playerData).some(
          ([key, value]) => before[key as keyof typeof before] !== value
        )
      )
        await tx.player.update({ where: { id: before.id }, data: playerData });
      await tx.playerNationality.deleteMany({
        where: { playerId: before.id, countryId: spain.id }
      });
      await tx.playerNationality.upsert({
        where: { playerId_countryId: { playerId: before.id, countryId: france.id } },
        create: { playerId: before.id, countryId: france.id },
        update: {}
      });
    }
    const after = await tx.player.findUniqueOrThrow({ where: { id: before.id }, include });
    assert.equal(after.careers.length, 4);
    assert.deepEqual(
      {
        ...after,
        careers: before.careers,
        nationalities: before.nationalities,
        updatedAt: before.updatedAt
      },
      { ...before, ...playerData },
      '仅修改指定经历和国家/球队关联，保留PA、荣誉、球队摘要及其他资料'
    );
  });
  const detail = await new PlayersService(prisma).findOne(before.id);
  assert.equal(detail.representativeClubCareer?.club?.uid, '1736');
  assert.deepEqual(
    detail.profileClubNames,
    clubSeeds.map((s) => s.name)
  );
  assert.deepEqual(
    detail.careers
      .filter((c) => c.isLegend)
      .map((c) => c.club?.uid)
      .sort(),
    ['1736', '680']
  );
  for (const { data } of prepared) {
    const actual = detail.careers.find(
      (c) =>
        c.careerType === data.careerType &&
        c.clubId === data.clubId &&
        c.countryId === data.countryId
    );
    assert.ok(actual);
    for (const [key, value] of Object.entries(data))
      assert.equal(actual[key as keyof typeof actual], value);
  }
  const service = new ClubsService(prisma, new CatalogStatsService(prisma));
  for (const seed of clubSeeds) {
    const club = await service.findOne(seed.uid);
    const rows = club.careerTimeline
      .flatMap((g) => g.items)
      .filter((r) => r.player.id === before.id);
    assert.equal(rows.length, 1);
    assert.deepEqual(rows[0].careerPeriods, [
      {
        startYear: seed.startYear,
        endYear: seed.endYear,
        startSeason: seed.startSeason,
        endSeason: seed.endSeason
      }
    ]);
    assert.equal(rows[0].appearances, seed.appearances);
    assert.equal(rows[0].goals, seed.goals);
    assert.equal(rows[0].isLegend, seed.isLegend);
    console.log(
      `${seed.name}时间线已核实：${seed.startSeason}至${seed.endSeason}，${seed.appearances}/${seed.goals}/${seed.assists}`
    );
  }
  console.log(
    `回读通过：法国2013-2022，93/5/1；初始朗斯、代表皇马、传奇皇马和曼联，PA仍为${detail.pa}。`
  );
}

void runSeed(prisma, main);
