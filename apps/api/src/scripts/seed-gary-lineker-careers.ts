import assert from 'node:assert/strict';
import { PlayerCareerType } from '@prisma/client';
import { ClubsService } from '../clubs/clubs.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const wiki = 'https://en.wikipedia.org/wiki/Gary_Lineker#Career_statistics';
const clubsToSeed = [
  {
    uid: '673',
    name: '莱斯特城',
    country: '英格兰',
    startYear: 1978,
    endYear: 1985,
    startSeason: '1978-79',
    endSeason: '1984-85',
    appearances: 216,
    goals: 103,
    isLegend: true,
    note: '1978年签职业合同，1979-01-01完成成年队正式首秀，首个出场赛季为1978-79。'
  },
  {
    uid: '650',
    name: '埃弗顿',
    country: '英格兰',
    startYear: 1985,
    endYear: 1986,
    startSeason: '1985-86',
    endSeason: '1985-86',
    appearances: 57,
    goals: 40,
    isLegend: false,
    note: ''
  },
  {
    uid: '1708',
    name: '巴塞罗那',
    country: '西班牙',
    startYear: 1986,
    endYear: 1989,
    startSeason: '1986-87',
    endSeason: '1988-89',
    appearances: 138,
    goals: 52,
    isLegend: true,
    note: ''
  },
  {
    uid: '728',
    name: '托特纳姆热刺',
    country: '英格兰',
    startYear: 1989,
    endYear: 1992,
    startSeason: '1989-90',
    endSeason: '1991-92',
    appearances: 138,
    goals: 80,
    isLegend: true,
    note: '热刺官网亦确认各项赛事138场80球。来源：https://www.tottenhamhotspur.com/the-club/history/legends/gary-lineker/ '
  },
  {
    uid: '1191',
    name: '名古屋鲸鱼',
    country: '日本',
    startYear: 1992,
    endYear: 1994,
    startSeason: '1993',
    endSeason: '1994',
    appearances: 24,
    goals: 8,
    isLegend: false,
    note: '1992年加盟，正式出场始于1993年；1993年12场5球、1994年12场3球。采用逐季分赛事统计合计24场8球，不采用部分旧资料的23场9球。'
  }
];
const snapshotInclude = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  const playerId = await prisma.$transaction(async (tx) => {
    const players = await tx.player.findMany({
      where: { uid: '41043757' },
      include: snapshotInclude
    });
    assert.equal(players.length, 1, '莱因克尔UID必须唯一');
    const player = players[0];
    assert.equal(player.chineseName, '加里·莱因克尔');
    assert.equal(player.englishName, 'Gary Lineker');
    const countries = await tx.country.findMany({ where: { uid: '765', name: '英格兰' } });
    assert.equal(countries.length, 1);
    const country = countries[0];
    assert.equal(player.countryId, country.id);
    const clubs = await tx.club.findMany({
      where: { uid: { in: clubsToSeed.map((seed) => seed.uid) } },
      include: { countryRef: true }
    });
    const clubCareers = clubsToSeed.map((seed, index) => {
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
        assists: null,
        isRepresentative: seed.uid === '673',
        isLegend: seed.isLegend,
        sortOrder: index + 1,
        remark: `2026-12-10按用户确认录入各项正式比赛合计，不是仅联赛统计；助攻未提供，留空。${seed.note}首末出场赛季已按逐季表核实。来源：${wiki}`
      };
    });
    const seeds = [
      ...clubCareers,
      {
        careerType: PlayerCareerType.COUNTRY,
        clubId: null,
        countryId: country.id,
        startYear: 1984,
        endYear: 1992,
        startSeason: '1984',
        endSeason: '1992',
        appearances: 80,
        goals: 48,
        assists: 4,
        isRepresentative: false,
        isLegend: false,
        sortOrder: 6,
        remark:
          '2026-12-10按用户确认录入英格兰成年国家队80场48球4助攻。80场48球已核实；4助攻保留用户资料，尚未独立核实。首秀1984-05-26对苏格兰，末场1992-06-17对瑞典；不混入英格兰B队1场0球。来源：https://www.rsssf.org/miscellaneous/lineker-intlg.html'
      }
    ].map((seed) => ({
      ...seed,
      position: player.primaryRole,
      positionGroup: null,
      goalsConceded: null,
      cleanSheets: null,
      showInProfile: true,
      isLoan: false
    }));
    const matchedIds = new Set<string>();
    let created = 0;
    for (const data of seeds) {
      const matches = player.careers.filter(
        (career) =>
          career.careerType === data.careerType &&
          career.clubId === data.clubId &&
          career.countryId === data.countryId &&
          career.startYear === data.startYear &&
          career.endYear === data.endYear
      );
      assert.ok(matches.length <= 1, '同一效力段不得重复');
      const existing = matches[0];
      if (existing) {
        matchedIds.add(existing.id);
        for (const key of Object.keys(data) as Array<keyof typeof data>)
          assert.equal(existing[key], data[key], `已有经历字段冲突，保留人工记录：${key}`);
      } else if (verifyOnly) assert.fail(`经历尚未录入：${data.startYear}-${data.endYear}`);
      else if (!validateOnly) {
        await tx.playerCareer.create({ data: { playerId: player.id, ...data } });
        created += 1;
      }
    }
    assert.ok(
      player.careers.every((career) => matchedIds.has(career.id)),
      '发现清单外经历，停止'
    );
    const initial = clubs.find((club) => club.uid === '673');
    assert.ok(initial);
    const playerData = {
      initialClubId: initial.id,
      initialClub: initial.name,
      clubId: initial.id,
      clubUid: initial.uid,
      primaryClub: initial.name
    };
    if (verifyOnly) {
      for (const key of Object.keys(playerData) as Array<keyof typeof playerData>)
        assert.equal(player[key], playerData[key]);
    } else if (
      !validateOnly &&
      Object.entries(playerData).some(
        ([key, value]) => player[key as keyof typeof player] !== value
      )
    )
      await tx.player.update({ where: { id: player.id }, data: playerData });
    const after = await tx.player.findUniqueOrThrow({
      where: { id: player.id },
      include: snapshotInclude
    });
    assert.equal(after.careers.length, player.careers.length + created);
    assert.deepEqual(
      { ...after, careers: player.careers, updatedAt: player.updatedAt },
      { ...player, ...(!validateOnly ? playerData : {}) },
      '除指定球队关联与经历外，PA、奖杯、奖项、成就和其他资料不得改变'
    );
    console.log(
      `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：新增${created}段经历。`
    );
    return player.id;
  });
  if (validateOnly) return;
  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.careers.length, 6);
  assert.equal(detail.careers.filter((career) => career.isLegend).length, 3);
  assert.equal(detail.careers.filter((career) => career.isRepresentative).length, 1);
  assert.equal(detail.representativeClubCareer?.club?.uid, '673');
  const clubsService = new ClubsService(prisma, new CatalogStatsService(prisma));
  for (const seed of clubsToSeed) {
    const club = await clubsService.findOne(seed.uid);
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
    assert.equal(rows[0].isLegend, seed.isLegend);
    console.log(`${seed.name}球队时间线回读通过：${seed.startSeason}至${seed.endSeason}。`);
  }
}

void runSeed(prisma, main);
