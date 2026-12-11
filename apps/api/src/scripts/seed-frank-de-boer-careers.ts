import assert from 'node:assert/strict';
import { PlayerCareerType } from '@prisma/client';
import { ClubsService } from '../clubs/clubs.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hb500a2knm1nz989evk';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const source = 'https://www.national-football-teams.com/player/4643/Frank_De_Boer.html';
const clubSeeds = [
  {
    uid: '992',
    name: '阿贾克斯',
    country: '荷兰',
    startYear: 1988,
    endYear: 1999,
    startSeason: '1988-89',
    endSeason: '1998-99',
    appearances: 434,
    goals: 44,
    assists: 20,
    isLegend: true,
    note: '首末赛季由AFC-Ajax.info逐季表与NFT交叉确认；此前1986-87猜测已撤回。总数及20次助攻采用用户确认，不称已独立核实。逐季来源：https://www.afc-ajax.info/nl/voetballer/frank-de-boer/statistieken'
  },
  {
    uid: '1708',
    name: '巴塞罗那',
    country: '西班牙',
    startYear: 1999,
    endYear: 2003,
    startSeason: '1998-99',
    endSeason: '2002-03',
    appearances: 255,
    goals: 17,
    assists: 13,
    isLegend: true,
    note: '用户明确保留255场17球13助攻；该总数可能含非正式比赛，与常见正式比赛统计口径有差异，本轮不改为214场14球，不称255场全部为正式比赛。1999年加盟处于1998-99赛季，NFT逐季表确认首末赛季。'
  },
  {
    uid: '1871',
    name: '加拉塔萨雷',
    country: '土耳其',
    startYear: 2003,
    endYear: 2004,
    startSeason: '2003-04',
    endSeason: '2003-04',
    appearances: 23,
    goals: 1,
    assists: 2,
    isLegend: false,
    note: '用户确认23场1球2助攻，NFT联赛统计15场1球是不同口径，不直接替换用户总数；2003-04赛季有本人出场。'
  },
  {
    uid: '1570',
    name: '格拉斯哥流浪者',
    country: '苏格兰',
    startYear: 2004,
    endYear: 2004,
    startSeason: '2003-04',
    endSeason: '2003-04',
    appearances: 17,
    goals: 2,
    assists: 0,
    isLegend: false,
    note: '用户确认17场2球0助攻；0助攻为用户指定而非空值。NFT逐季表列2003-04联赛15场2球，仅用于确认赛季，不用来替换全赛事出场17。'
  },
  {
    uid: '3400801',
    name: '赖扬',
    country: '卡塔尔',
    startYear: 2004,
    endYear: 2005,
    startSeason: '2004-05',
    endSeason: '2004-05',
    appearances: 16,
    goals: 5,
    assists: null,
    isLegend: false,
    note: '用户确认16场5球，NFT逐季表亦列2004-05赛季16场5球；助攻未提供留空，不填0。不将2005-06沙马尔的另一段经历并入赖扬，本次未获授权新增该队。'
  }
];
const include = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  await prisma.$transaction(async (tx) => {
    const before = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
    assert.equal(before.uid, '354');
    assert.equal(before.chineseName, '弗兰克·德波尔');
    assert.equal(before.englishName, 'Frank de Boer');
    const country = await tx.country.findUniqueOrThrow({ where: { id: before.countryId! } });
    assert.equal(country.uid, '784');
    assert.equal(country.name, '荷兰');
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
          isLegend: seed.isLegend,
          isRepresentative: seed.uid === '992',
          sortOrder: index + 1,
          remark: `2026-12-11按用户清单录入，出场/进球/助攻${seed.appearances}/${seed.goals}/${seed.assists ?? '未提供'}。赛季边界核实与总数来源分开记录。${seed.note}赛季来源：${source}`
        };
      }),
      {
        careerType: PlayerCareerType.COUNTRY,
        clubId: null,
        countryId: country.id,
        startYear: 1990,
        endYear: 2004,
        startSeason: '1990',
        endSeason: '2004',
        appearances: 112,
        goals: 13,
        assists: 6,
        isLegend: false,
        isRepresentative: false,
        sortOrder: 6,
        remark: `2026-12-11按用户确认录入荷兰成年国家队112场13球6助攻。RSSSF确认首秀1990-09-26对意大利，末次出场2004-06-26对瑞典，112场13球；6助攻采用用户清单，NFT当前仅列3助攻，覆盖口径有差异，不称6助攻已独立核实。国家队使用自然年。来源：https://www.rsssf.org/miscellaneous/fdeboer-intl.html ；${source}`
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
          row.countryId === data.countryId &&
          row.startYear === data.startYear &&
          row.endYear === data.endYear
      );
      assert.ok(matches.length <= 1, '同一效力段不得重复');
      const existing = matches[0];
      if (existing)
        for (const [key, value] of Object.entries(data))
          assert.equal(existing[key as keyof typeof existing], value, '不覆盖人工经历');
      return { data, existing };
    });
    const matchedIds = new Set(prepared.flatMap(({ existing }) => (existing ? [existing.id] : [])));
    assert.ok(
      before.careers.every((row) => matchedIds.has(row.id)),
      '发现清单外经历，停止'
    );
    for (const { data, existing } of prepared) {
      if (verifyOnly) assert.ok(existing, '经历尚未录入');
      else if (!validateOnly && !existing)
        await tx.playerCareer.create({ data: { playerId, ...data } });
    }
    const ajax = clubs.find((club) => club.uid === '992')!;
    const playerData = {
      initialClubId: ajax.id,
      initialClub: ajax.name,
      clubId: ajax.id,
      clubUid: ajax.uid,
      primaryClub: ajax.name
    };
    const differs = Object.entries(playerData).some(
      ([key, value]) => before[key as keyof typeof before] !== value
    );
    if (verifyOnly) assert.ok(!differs, '球队关联不一致');
    else if (!validateOnly && differs)
      await tx.player.update({ where: { id: playerId }, data: playerData });
    const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
    if (!validateOnly) assert.equal(after.careers.length, 6);
    assert.deepEqual(
      { ...after, careers: before.careers, updatedAt: before.updatedAt },
      { ...before, ...(!validateOnly ? playerData : {}) },
      '仅修改经历与指定球队关联，不改基本资料、球队摘要、PA或荣誉'
    );
    console.log(
      `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：5段俱乐部及1段国家队经历。`
    );
  });
  if (validateOnly) return;
  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.careers.length, 6);
  assert.equal(detail.representativeClubCareer?.club?.uid, '992');
  assert.deepEqual(
    detail.profileClubNames,
    clubSeeds.map((seed) => seed.name)
  );
  assert.deepEqual(
    detail.careers
      .filter((row) => row.isLegend)
      .map((row) => row.club?.uid)
      .sort(),
    ['1708', '992']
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
    assert.equal(rows[0].isLegend, seed.isLegend);
    const career = detail.careers.find((row) => row.club?.uid === seed.uid)!;
    assert.equal(career.assists, seed.assists);
    console.log(
      `${seed.name}球队时间线回读通过：${seed.startSeason}至${seed.endSeason}，${seed.appearances}/${seed.goals}/${seed.assists ?? '空'}。`
    );
  }
  const national = detail.careers.find((row) => row.careerType === 'COUNTRY')!;
  assert.equal(national.appearances, 112);
  assert.equal(national.goals, 13);
  assert.equal(national.assists, 6);
  assert.equal(national.startSeason, '1990');
  assert.equal(national.endSeason, '2004');
}

void runSeed(prisma, main);
