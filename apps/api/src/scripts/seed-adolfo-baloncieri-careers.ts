import assert from 'node:assert/strict';
import { PlayerCareerType } from '@prisma/client';
import { ClubsService } from '../clubs/clubs.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf2gjuq00llknqcohr038tz';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const wiki = 'https://it.wikipedia.org/wiki/Adolfo_Baloncieri';
const clubSeeds = [
  {
    uid: '1102',
    name: '亚历山德里亚',
    startYear: 1914,
    endYear: 1915,
    startSeason: '1914-15',
    endSeason: '1914-15',
    appearances: 2,
    goals: 0,
    isLegend: true,
    note: '一线队首个出场赛季为1914-15，2场0球；不将1913年青训加盟时间作为成年队首季。1915年后赛事因战争中断，不扩展为连续效力赛季。'
  },
  {
    uid: '1102',
    name: '亚历山德里亚',
    startYear: 1919,
    endYear: 1925,
    startSeason: '1919-20',
    endSeason: '1924-25',
    appearances: 120,
    goals: 74,
    isLegend: true,
    note: '用户最终指定亚历山德里亚三段合计123场74球，本段采用120场74球，另两段为2场0球与1场0球。进球74沿用用户确认口径；意语逐季表全队经历合计为123场75球，早期历史统计存在差异，不称74球已经独立核实。1923年随热那亚参加南美巡回赛不另列正式效力经历。'
  },
  {
    uid: '1174',
    name: '都灵',
    startYear: 1925,
    endYear: 1932,
    startSeason: '1925-26',
    endSeason: '1931-32',
    appearances: 194,
    goals: 101,
    isLegend: true,
    note: '按用户确认采用意语逐季表各项正式赛事194场101球：联赛192场97球，加1926-27意大利杯2场4球；不使用原清单193场99球。首末出场赛季1925-26至1931-32已核实。'
  },
  {
    uid: '1123',
    name: '科莫',
    startYear: 1932,
    endYear: 1933,
    startSeason: '1932-33',
    endSeason: '1932-33',
    appearances: 3,
    goals: 0,
    isLegend: false,
    note: '当时队名Comense，关联现有科莫实体。1932-33赛季兼任教练并因球队伤停实际出场3次，0球；只录真实球员出场赛季，不将1933-34纯执教赛季加入球员时间线。'
  },
  {
    uid: '1102',
    name: '亚历山德里亚',
    startYear: 1943,
    endYear: 1944,
    startSeason: '1943-44',
    endSeason: '1943-44',
    appearances: 1,
    goals: 0,
    isLegend: true,
    note: '1944-04-23在战时北意大利锦标赛对都灵实际出场1次，0球，彼时已46岁。按1943-44赛季标记；仅记录该次球员出场，不将1942-45整段执教时间算作球员效力。'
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
  await prisma.$transaction(async (tx) => {
    const player = await tx.player.findUniqueOrThrow({
      where: { id: playerId },
      include: snapshotInclude
    });
    assert.equal(player.chineseName, '阿道夫·巴隆切里');
    assert.equal(player.englishName, 'Adolfo Baloncieri');
    const countries = await tx.country.findMany({ where: { uid: '776', name: '意大利' } });
    assert.equal(countries.length, 1);
    const country = countries[0];
    assert.equal(player.countryId, country.id);
    const clubs = await tx.club.findMany({
      where: { uid: { in: [...new Set(clubSeeds.map((seed) => seed.uid))] } }
    });
    const seeds = [
      ...clubSeeds.map((seed, index) => {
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
          isRepresentative: seed.uid === '1174',
          isLegend: seed.isLegend,
          sortOrder: index + 1,
          remark: `2026-12-10按用户确认录入，首末赛季已按逐季出场表核实；助攻未提供留空。${seed.note}来源：${wiki}`
        };
      }),
      {
        careerType: PlayerCareerType.COUNTRY,
        clubId: null,
        countryId: country.id,
        startYear: 1920,
        endYear: 1930,
        startSeason: '1920',
        endSeason: '1930',
        appearances: 47,
        goals: 25,
        isRepresentative: false,
        isLegend: false,
        sortOrder: 6,
        remark:
          '2026-12-10按用户资料录入意大利成年国家队1920-1930，47场25球，已交叉核实；首秀1920-05-13对荷兰。历史成年国家队参加的1920、1924、1928奥运会出场已包含在内，不另建国奥经历重复统计；助攻未提供留空。来源：https://www.national-football-teams.com/player/28010/Adolfo_Baloncieri.html ；https://en.wikipedia.org/wiki/Adolfo_Baloncieri'
      }
    ].map((seed) => ({
      ...seed,
      assists: null,
      cleanSheets: null,
      goalsConceded: null,
      position: player.primaryRole,
      positionGroup: null,
      showInProfile: true,
      isLoan: false
    }));
    const prepared = seeds.map((data) => {
      const matches = player.careers.filter(
        (row) =>
          row.careerType === data.careerType &&
          row.clubId === data.clubId &&
          row.countryId === data.countryId &&
          row.startYear === data.startYear &&
          row.endYear === data.endYear
      );
      assert.ok(matches.length <= 1, '同一效力段不得重复');
      const existing = matches[0];
      if (existing)
        for (const [key, value] of Object.entries(data))
          assert.equal(existing[key as keyof typeof existing], value, `保留人工经历：${key}`);
      return { data, existing };
    });
    const matchedIds = new Set(prepared.flatMap(({ existing }) => (existing ? [existing.id] : [])));
    assert.ok(
      player.careers.every((row) => matchedIds.has(row.id)),
      '发现清单外经历，停止'
    );
    for (const { data, existing } of prepared) {
      if (verifyOnly) assert.ok(existing, '经历尚未录入');
      else if (!validateOnly && !existing)
        await tx.playerCareer.create({ data: { playerId, ...data } });
    }
    const initial = clubs.find((club) => club.uid === '1102');
    const representative = clubs.find((club) => club.uid === '1174');
    assert.ok(initial && representative);
    const playerData = {
      initialClubId: initial.id,
      initialClub: initial.name,
      clubId: representative.id,
      clubUid: representative.uid,
      primaryClub: representative.name
    };
    const differs = Object.entries(playerData).some(
      ([key, value]) => player[key as keyof typeof player] !== value
    );
    if (verifyOnly) assert.ok(!differs, '球队关联回读不一致');
    else if (!validateOnly && differs)
      await tx.player.update({ where: { id: playerId }, data: playerData });
    const after = await tx.player.findUniqueOrThrow({
      where: { id: playerId },
      include: snapshotInclude
    });
    if (!validateOnly) assert.equal(after.careers.length, 6);
    assert.deepEqual(
      { ...after, careers: player.careers, updatedAt: player.updatedAt },
      { ...player, ...(!validateOnly ? playerData : {}) },
      '仅录入经历与指定球队关联，不更改基本资料、球队摘要、PA和荣誉'
    );
    console.log(
      `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：5段俱乐部及1段国家队经历。`
    );
  });
  if (validateOnly) return;
  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.careers.length, 6);
  assert.equal(detail.representativeClubCareer?.club?.uid, '1174');
  assert.deepEqual(detail.profileClubNames, ['亚历山德里亚', '都灵', '科莫']);
  assert.deepEqual(
    [...new Set(detail.careers.filter((row) => row.isLegend).map((row) => row.club?.uid))].sort(),
    ['1102', '1174']
  );
  const clubsService = new ClubsService(prisma, new CatalogStatsService(prisma));
  for (const uid of new Set(clubSeeds.map((seed) => seed.uid))) {
    const expected = clubSeeds.filter((seed) => seed.uid === uid);
    const club = await clubsService.findOne(uid);
    const rows = club.careerTimeline
      .flatMap((group) => group.items)
      .filter((row) => row.player.id === playerId);
    assert.equal(rows.length, 1, '同队多段经历应合并为一名球员');
    assert.deepEqual(
      rows[0].careerPeriods,
      expected.map(({ startYear, endYear, startSeason, endSeason }) => ({
        startYear,
        endYear,
        startSeason,
        endSeason
      }))
    );
    assert.equal(
      rows[0].appearances,
      expected.reduce((sum, seed) => sum + seed.appearances, 0)
    );
    assert.equal(
      rows[0].goals,
      expected.reduce((sum, seed) => sum + seed.goals, 0)
    );
    assert.equal(
      rows[0].isLegend,
      expected.some((seed) => seed.isLegend)
    );
    console.log(
      `${expected[0].name}球队时间线回读通过：${rows[0].appearances}场${rows[0].goals}球，首末赛季均已填。`
    );
  }
}

void runSeed(prisma, main);
