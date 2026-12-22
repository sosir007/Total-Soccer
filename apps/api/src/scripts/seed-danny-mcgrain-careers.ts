import assert from 'node:assert/strict';
import { NationalTeamLevel, PlayerCareerType } from '@prisma/client';
import { ClubsService } from '../clubs/clubs.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import { CountriesService } from '../countries/countries.service.js';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf2gjs300ijknqccr7urjwa';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
const wiki = 'https://en.wikipedia.org/wiki/Danny_McGrain';
const sfa = 'https://www.scottishfa.co.uk/en/teams/mens-team/danny-mcgrain';
const clubSeeds = [
  {
    uid: '1569',
    name: '凯尔特人',
    startYear: 1970,
    endYear: 1987,
    startSeason: '1970-71',
    endSeason: '1986-87',
    appearances: 681,
    goals: 9,
    note: `采用用户确认的全部赛事681场9球，含格拉斯哥杯、德赖布鲁杯和英苏杯合计22场1球；其余联赛439/4、苏格兰杯60/1、联赛杯106/3、欧洲赛事54/0，共659场8球，不将两种统计范围混用。苏格兰足协也记载凯尔特人681场。1967年加盟属于青年队阶段，不向前延长一线队经历。首秀1970-08-26联赛杯对邓迪联，末场1987-05-09联赛对哈茨，对应1970-71至1986-87。来源：${wiki}；${sfa}；http://www.fitbastats.com/celtic/player.php?playerid=2692`
  },
  {
    uid: '1572',
    name: '汉密尔顿学院',
    startYear: 1987,
    endYear: 1988,
    startSeason: '1987-88',
    endSeason: '1987-88',
    appearances: 22,
    goals: 0,
    note: `采用用户确认的22场0球，联赛21场加联赛杯1场，不将联赛统计21场当全部比赛。1987年夏加盟，1987-88赛季结束后退役，对应唯一赛季1987-88。来源：${wiki}（逐季分赛事表及其1987-08-19联赛杯报道引用）`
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
  await prisma.$transaction(async (tx) => {
    const before = await tx.player.findUniqueOrThrow({
      where: { id: playerId },
      include: snapshotInclude
    });
    assert.equal(before.uid, '9000000006');
    assert.equal(before.chineseName, '丹尼·麦格雷恩');
    assert.equal(before.englishName, 'Danny McGrain');
    assert.equal(before.primaryRole, 'DR');
    const countries = await tx.country.findMany({ where: { uid: '793' } });
    assert.equal(countries.length, 1);
    const country = countries[0];
    assert.equal(country.name, '苏格兰');
    assert.equal(before.countryId, country.id);
    const clubs = await tx.club.findMany({
      where: { uid: { in: clubSeeds.map((seed) => seed.uid) } }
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
          isLegend: seed.uid === '1569',
          isRepresentative: seed.uid === '1569',
          sortOrder: index + 1,
          remark: `按用户确认录入，首末赛季已核实，助攻未核实留空。${seed.note}`
        };
      }),
      {
        careerType: PlayerCareerType.COUNTRY,
        clubId: null,
        countryId: country.id,
        startYear: 1973,
        endYear: 1982,
        startSeason: '1973',
        endSeason: '1982',
        appearances: 62,
        goals: 0,
        isLegend: false,
        isRepresentative: false,
        sortOrder: 3,
        remark: `按用户确认录入苏格兰成年国家队62场0球，助攻未核实留空。首秀1973-05-12对威尔士，末场1982-06-22世界杯对苏联；使用自然年1973至1982，不混入苏格兰U23的2场或苏格兰联赛代表队的1场。来源：${wiki}；${sfa}`
      }
    ].map((seed) => ({
      ...seed,
      nationalTeamLevel: NationalTeamLevel.SENIOR,
      assists: null,
      cleanSheets: null,
      goalsConceded: null,
      position: 'DR',
      positionGroup: null,
      showInProfile: true,
      showInClubProfile: true,
      isLoan: false
    }));
    const prepared = seeds.map((data) => {
      const matches = before.careers.filter(
        (row) =>
          row.careerType === data.careerType &&
          row.nationalTeamLevel === data.nationalTeamLevel &&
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
      before.careers.every((row) => matchedIds.has(row.id)),
      '发现清单外经历，停止'
    );
    const celtic = clubs.find((club) => club.uid === '1569')!;
    const playerData = {
      initialClubId: celtic.id,
      initialClub: celtic.name,
      clubId: celtic.id,
      clubUid: celtic.uid,
      primaryClub: celtic.name
    };
    for (const { data, existing } of prepared) {
      if (verifyOnly) assert.ok(existing, '经历尚未录入');
      else if (!validateOnly && !existing)
        await tx.playerCareer.create({ data: { playerId, ...data } });
    }
    const differs = Object.entries(playerData).some(
      ([key, value]) => before[key as keyof typeof before] !== value
    );
    if (verifyOnly) assert.ok(!differs, '球队关联回读不一致');
    else if (!validateOnly && differs)
      await tx.player.update({ where: { id: playerId }, data: playerData });
    const after = await tx.player.findUniqueOrThrow({
      where: { id: playerId },
      include: snapshotInclude
    });
    if (!validateOnly) {
      assert.equal(after.careers.length, 3);
      for (const data of seeds)
        assert.ok(
          after.careers.some((row) =>
            Object.entries(data).every(([key, value]) => row[key as keyof typeof row] === value)
          )
        );
      assert.equal(after.careers.filter((row) => row.isLegend).length, 1);
      assert.equal(after.careers.filter((row) => row.isRepresentative).length, 1);
    }
    assert.deepEqual(
      { ...after, careers: before.careers, updatedAt: before.updatedAt },
      { ...before, ...(!validateOnly ? playerData : {}) },
      '仅修改经历和指定球队关联，不改变基础资料、PA、国籍或荣誉'
    );
    console.log(
      `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：2段俱乐部、1段国家队。`
    );
  });
  if (validateOnly) return;
  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.careers.length, 3);
  assert.equal(detail.representativeClubCareer?.club?.uid, '1569');
  assert.equal(detail.initialClubRef?.uid, '1569');
  assert.deepEqual(detail.profileClubNames, ['凯尔特人', '汉密尔顿学院']);
  const stats = new CatalogStatsService(prisma);
  const clubService = new ClubsService(prisma, stats);
  for (const seed of clubSeeds) {
    const club = await clubService.findOne(seed.uid);
    const lines = club.careerTimeline
      .flatMap((group) => group.items)
      .filter((row) => row.player.id === playerId);
    assert.equal(lines.length, 1);
    assert.deepEqual(lines[0].careerPeriods, [
      {
        startYear: seed.startYear,
        endYear: seed.endYear,
        startSeason: seed.startSeason,
        endSeason: seed.endSeason
      }
    ]);
    assert.equal(lines[0].appearances, seed.appearances);
    assert.equal(lines[0].goals, seed.goals);
    assert.equal(lines[0].isLegend, seed.uid === '1569');
    console.log(`${seed.name}时间线回读通过：${seed.startSeason}至${seed.endSeason}。`);
  }
  const country = await new CountriesService(prisma, stats).findOne('793');
  const lines = country.careerTimeline
    .flatMap((group) => group.items)
    .filter((row) => row.player.id === playerId);
  assert.equal(lines.length, 1);
  assert.equal(lines[0].appearances, 62);
  assert.equal(lines[0].goals, 0);
  assert.deepEqual(lines[0].careerPeriods, [
    { startYear: 1973, endYear: 1982, startSeason: '1973', endSeason: '1982' }
  ]);
  console.log('苏格兰国家队时间线回读通过：1973至1982，62场0球。');
}

void runSeed(prisma, main);
