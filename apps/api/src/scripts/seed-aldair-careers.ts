import assert from 'node:assert/strict';
import { PlayerCareerType } from '@prisma/client';
import { ClubsService } from '../clubs/clubs.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const uid = '23038737';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const source = 'https://en.wikipedia.org/wiki/Aldair#Career_statistics';
const nationalSource = 'https://www.rsssf.org/miscellaneous/aldair-intl.html';
const clubSeeds = [
  {
    uid: '322',
    name: '弗拉门戈',
    country: '巴西',
    startYear: 1985,
    endYear: 1989,
    startSeason: '1985',
    endSeason: '1989',
    appearances: 54,
    goals: 3,
    assists: null,
    note: '54场3球采用用户清单，为巴甲联赛统计，不称全部正式比赛总数。1985-1989为成年队效力年份，1985年无巴甲出场数据不等于未效力；按巴西自然年记录。185场等其他口径未核清，不替换用户数据。'
  },
  {
    uid: '1487',
    name: '本菲卡',
    country: '葡萄牙',
    startYear: 1989,
    endYear: 1990,
    startSeason: '1989-90',
    endSeason: '1989-90',
    appearances: 33,
    goals: 6,
    assists: null,
    note: '33场6球为现有逐项正式比赛合计，联赛22场5球、葡萄牙杯2场0球、欧冠8场1球、葡超杯1场0球；首末赛季1989-90已核实。'
  },
  {
    uid: '1100',
    name: '罗马',
    country: '意大利',
    startYear: 1990,
    endYear: 2003,
    startSeason: '1990-91',
    endSeason: '2002-03',
    appearances: 436,
    goals: 20,
    assists: 11,
    note: '罗马官方确认436场20球：意甲330场14球、意大利杯41场2球、欧战64场4球、意大利超级杯1场0球；11助攻按用户清单保留，未独立核实。首末赛季已核实。官方来源：https://www.asroma.com/it/club/storia/hall-of-fame/15264/aldair'
  },
  {
    uid: '1132',
    name: '热那亚',
    country: '意大利',
    startYear: 2003,
    endYear: 2004,
    startSeason: '2003-04',
    endSeason: '2003-04',
    appearances: 17,
    goals: 1,
    assists: 0,
    note: '17场1球采用用户清单，与现有意乙及总计统计一致；0助攻为用户指定而非未知值推定，未独立核实。首末赛季2003-04已核实。'
  },
  {
    uid: '1301133',
    name: '穆拉塔',
    country: '圣马力诺',
    startYear: 2007,
    endYear: 2009,
    startSeason: '2007-08',
    endSeason: '2008-09',
    appearances: 12,
    goals: 0,
    assists: null,
    note: '12场0球采用用户清单及现有统计，联赛10场、欧冠资格赛2场；不称所有国内杯赛覆盖完整。2007-08及2008-09均有欧冠资格赛记录，首末赛季已核实，不将2008-09联赛缺数解读为未效力。'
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
  const playerId = await prisma.$transaction(async (tx) => {
    const players = await tx.player.findMany({ where: { uid }, include });
    assert.equal(players.length, 1, '阿尔代尔UID必须唯一');
    const before = players[0];
    assert.equal(before.chineseName, '阿尔代尔（Aldair）');
    assert.equal(before.englishName, 'Aldair Nascimento dos Santos');
    const countries = await tx.country.findMany({ where: { uid: '1651' } });
    assert.equal(countries.length, 1);
    const brazil = countries[0];
    assert.equal(brazil.name, '巴西');
    assert.equal(before.countryId, brazil.id);
    const clubs = await tx.club.findMany({
      where: { uid: { in: clubSeeds.map((seed) => seed.uid) } },
      include: { countryRef: true }
    });
    const seeds = [
      ...clubSeeds.map((seed, index) => {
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
          isLegend: seed.uid === '1100',
          isRepresentative: seed.uid === '1100',
          sortOrder: index + 1,
          remark: `2026-12-14按用户确认清单录入。${seed.note}赛季来源：${source}；https://www.national-football-teams.com/player/13641/Aldair.html。里奥布兰科按用户要求不录，未提供助攻的留空，不填0。`
        };
      }),
      {
        careerType: PlayerCareerType.COUNTRY,
        clubId: null,
        countryId: brazil.id,
        startYear: 1989,
        endYear: 2000,
        startSeason: '1989',
        endSeason: '2000',
        appearances: 81,
        goals: 3,
        assists: 0,
        isLegend: false,
        isRepresentative: false,
        sortOrder: 6,
        remark: `2026-12-14按用户确认由83场改为81场3球，0助攻沿用用户清单，未独立核实。采用RSSSF逐场口径，首秀1989-03-15对厄瓜多尔，末战2000-06-28对乌拉圭；NFT当前为80场FIFA比赛加1场非FIFA比赛，保留来源口径差异，不混入1996国奥6场，本次不新增国奥经历。来源：${nationalSource}；https://www.national-football-teams.com/player/13641/Aldair.html`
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
        (row) =>
          row.careerType === data.careerType &&
          row.clubId === data.clubId &&
          row.countryId === data.countryId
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
      prepared.filter((row) => row.existing).length,
      '发现清单外经历，停止'
    );
    const roma = clubs.find((club) => club.uid === '1100')!;
    const flamengo = clubs.find((club) => club.uid === '322')!;
    const playerData = {
      initialClubId: flamengo.id,
      initialClub: flamengo.name,
      clubId: roma.id,
      clubUid: roma.uid,
      primaryClub: roma.name
    };
    if (!validateOnly) {
      for (const { data, existing } of prepared) {
        if (verifyOnly) assert.ok(existing, '经历尚未录入');
        else if (!existing)
          await tx.playerCareer.create({ data: { playerId: before.id, ...data } });
      }
      const differs = Object.entries(playerData).some(
        ([key, value]) => before[key as keyof typeof before] !== value
      );
      if (verifyOnly) assert.ok(!differs, '球队关联不一致');
      else if (differs) await tx.player.update({ where: { id: before.id }, data: playerData });
    }
    const after = await tx.player.findUniqueOrThrow({ where: { id: before.id }, include });
    if (!validateOnly) assert.equal(after.careers.length, 6);
    assert.deepEqual(
      { ...after, careers: before.careers, updatedAt: before.updatedAt },
      { ...before, ...(!validateOnly ? playerData : {}) },
      '仅修改指定经历和球队关联，保留PA、荣誉、基本资料、国籍及球队摘要'
    );
    console.log(
      `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：五段俱乐部和巴西国家队经历，传奇及代表罗马，里奥布兰科不录。`
    );
    return before.id;
  });
  if (validateOnly) return;
  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.careers.length, 6);
  assert.equal(detail.representativeClubCareer?.club?.uid, '1100');
  assert.deepEqual(
    detail.profileClubNames,
    clubSeeds.map((seed) => seed.name)
  );
  assert.deepEqual(
    detail.careers.filter((row) => row.isLegend).map((row) => row.club?.uid),
    ['1100']
  );
  const service = new ClubsService(prisma, new CatalogStatsService(prisma));
  for (const seed of clubSeeds) {
    const club = await service.findOne(seed.uid);
    const rows = club.careerTimeline
      .flatMap((group) => group.items)
      .filter((row) => row.player.id === playerId);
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
    assert.equal(rows[0].isLegend, seed.uid === '1100');
    const career = detail.careers.find((row) => row.club?.uid === seed.uid)!;
    assert.equal(career.assists, seed.assists);
    console.log(
      `${seed.name}球队时间线已核实：${seed.startSeason}至${seed.endSeason}，${seed.appearances}/${seed.goals}/${seed.assists ?? '空'}。`
    );
  }
  const national = detail.careers.find((row) => row.careerType === PlayerCareerType.COUNTRY)!;
  assert.equal(national.appearances, 81);
  assert.equal(national.goals, 3);
  assert.equal(national.assists, 0);
  assert.equal(national.startSeason, '1989');
  assert.equal(national.endSeason, '2000');
  console.log('巴西1989-2000，81/3/0，回读通过；未录入奖杯、奖项及成就。');
}

void runSeed(prisma, main);
