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
assert.ok(!(validateOnly && verifyOnly), '预检和回读模式不能同时使用');
const playerId = 'cmqf2gjs800irknqc6pvm7002';
const archive =
  'https://web.archive.org/web/20130818125757/http://www.enciclopediadelcalcio.it/Foni.html';
const nationalFootballTeams =
  'https://www.national-football-teams.com/player/21341/Alfredo_Foni.html';
const clubSeeds = [
  {
    uid: '1178',
    name: '乌迪内斯',
    country: '意大利',
    startYear: 1927,
    endYear: 1929,
    startSeason: '1927-28',
    endSeason: '1928-29',
    appearances: 43,
    goals: 1,
    showInClubProfile: true,
    note: `联赛口径，历史逐季档案1927-28为18场1球、1928-29为25场0球，合计43场1球；首末赛季已有逐季记录，不采用人物简表的不完整3场统计。来源：${archive}`
  },
  {
    uid: '1140',
    name: '拉齐奥',
    country: '意大利',
    startYear: 1929,
    endYear: 1931,
    startSeason: '1929-30',
    endSeason: '1930-31',
    appearances: 39,
    goals: 2,
    showInClubProfile: true,
    note: `39场2球按用户明确指定及LazioWiki录入，为联赛口径；其他逐季档案有38场3球，不将该分歧记为已消除。首末赛季1929-30至1930-31已核实。来源：https://www.laziowiki.org/wiki/Foni_Alfredo ；${archive}`
  },
  {
    uid: '1154',
    name: '帕多瓦',
    country: '意大利',
    startYear: 1931,
    endYear: 1934,
    startSeason: '1931-32',
    endSeason: '1933-34',
    appearances: 96,
    goals: 19,
    showInClubProfile: true,
    note: `联赛口径，1931-32意乙30场15球、1932-33意甲34场1球、1933-34意甲32场3球，合计96场19球；首末赛季已有逐季记录。其他数据库有94场20球，本次按用户确认的历史逐季档案录入。来源：${archive}`
  },
  {
    uid: '1139',
    name: '尤文图斯',
    country: '意大利',
    startYear: 1934,
    endYear: 1947,
    startSeason: '1934-35',
    endSeason: '1946-47',
    appearances: 304,
    goals: 8,
    showInClubProfile: true,
    note: `全部正式比赛304场8球按用户确认录入；尤文官网记304次出场，德转进球明细为国内联赛5球、意大利杯2球、中欧杯1球（1935-07-28对布拉格斯巴达点球）。不混用跨球队意甲总出场370场或仅国内赛事7球。首末赛季1934-35至1946-47已核实；战时停赛不等于离队，不据连续效力范围推断每季都有正式比赛。来源：https://www.juventus.com/it/news/articoli/black-white-stories-l-inter-sulla-strada-della-finale ；https://www.transfermarkt.co.in/foni/alletore/spieler/249438 ；${archive}`
  },
  {
    uid: '137936',
    name: '基亚索',
    country: '瑞士',
    startYear: 1948,
    endYear: 1949,
    startSeason: '1948-49',
    endSeason: '1948-49',
    appearances: 3,
    goals: 0,
    showInClubProfile: false,
    note: `联赛3场0球，对应1948-49赛季的球员出场；保留球员履历，关闭俱乐部展示。NFT另列1947-48但无出场资料，不据执教年份扩大已核实的球员出场范围。关联现有瑞士FC Chiasso（UID137936），不另建临时UID球队。来源：${nationalFootballTeams} ；https://it.wikipedia.org/wiki/Alfredo_Foni`
  }
];
const snapshotInclude = {
  careers: { orderBy: { id: 'asc' as const } },
  nationalities: { orderBy: { countryId: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  await prisma.$transaction(async (tx) => {
    const before = await tx.player.findUniqueOrThrow({
      where: { id: playerId },
      include: snapshotInclude
    });
    assert.equal(before.uid, '9000000007');
    assert.equal(before.chineseName, '阿尔弗雷多·福尼');
    assert.equal(before.englishName, 'Alfredo Foni');
    assert.equal(before.primaryRole, 'DR');
    const countries = await tx.country.findMany({ where: { uid: '776', name: '意大利' } });
    assert.equal(countries.length, 1, '意大利实体必须唯一匹配');
    const italy = countries[0];
    assert.equal(before.countryId, italy.id);
    const clubs = await tx.club.findMany({
      where: { uid: { in: clubSeeds.map((seed) => seed.uid) } },
      include: { countryRef: true }
    });
    const seeds = [
      ...clubSeeds.map((seed, index) => {
        const matches = clubs.filter((club) => club.uid === seed.uid);
        assert.equal(matches.length, 1, `${seed.name}UID必须唯一匹配`);
        const club = matches[0];
        assert.equal(club.name, seed.name);
        assert.equal(club.countryRef?.name, seed.country);
        if (seed.uid === '137936') assert.equal(club.englishName, 'FC Chiasso');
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
          showInClubProfile: seed.showInClubProfile,
          isRepresentative: seed.uid === '1139',
          isLegend: seed.uid === '1139',
          sortOrder: index + 1,
          remark: `按用户确认录入福尼球员经历；助攻未提供留空。${seed.note}`
        };
      }),
      {
        careerType: PlayerCareerType.COUNTRY,
        clubId: null,
        countryId: italy.id,
        startYear: 1936,
        endYear: 1942,
        startSeason: '1936',
        endSeason: '1942',
        appearances: 23,
        goals: 0,
        showInClubProfile: true,
        isRepresentative: false,
        isLegend: false,
        sortOrder: 6,
        remark: `按用户确认录入意大利成年国家队1936-1942、23场0球，已包含1936年奥运会4场，不另建国奥经历、不重复累计。首秀1936-08-03对美国，末战1942-04-19对西班牙；助攻未提供留空。来源：${archive} ；https://it.wikipedia.org/wiki/Alfredo_Foni ；${nationalFootballTeams}`
      }
    ].map((seed) => ({
      ...seed,
      nationalTeamLevel: 'SENIOR' as const,
      assists: null,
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
          row.nationalTeamLevel === data.nationalTeamLevel
      );
      assert.ok(matches.length <= 1, '同队存在多段经历，停止以免误改');
      const existing = matches[0];
      if (existing)
        for (const [key, value] of Object.entries(data))
          assert.equal(existing[key as keyof typeof existing], value, `已有经历字段冲突：${key}`);
      return { data, existing };
    });
    assert.equal(
      before.careers.length,
      prepared.filter((row) => row.existing).length,
      '存在清单外经历，停止录入'
    );
    const initial = clubs.find((club) => club.uid === '1178')!;
    const representative = clubs.find((club) => club.uid === '1139')!;
    const playerData = {
      initialClubId: initial.id,
      initialClub: initial.name,
      clubId: representative.id,
      clubUid: representative.uid,
      primaryClub: representative.name
    };
    if (!validateOnly) {
      for (const { data, existing } of prepared) {
        if (verifyOnly) assert.ok(existing, '经历尚未录入');
        else if (!existing) await tx.playerCareer.create({ data: { playerId, ...data } });
      }
      const differs = Object.entries(playerData).some(
        ([key, value]) => before[key as keyof typeof before] !== value
      );
      if (verifyOnly) assert.ok(!differs, '初始球队或代表球队关联不一致');
      else if (differs) await tx.player.update({ where: { id: playerId }, data: playerData });
    }
    const after = await tx.player.findUniqueOrThrow({
      where: { id: playerId },
      include: snapshotInclude
    });
    if (!validateOnly) assert.equal(after.careers.length, 6);
    assert.deepEqual(
      { ...after, careers: before.careers, updatedAt: before.updatedAt },
      { ...before, ...(!validateOnly ? playerData : {}) },
      '仅录入经历及球队关联，不改变其他基础资料、PA及荣誉'
    );
    console.log(
      `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：5段俱乐部经历及意大利成年国家队23场0球；复用基亚索UID137936。`
    );
  });
  if (validateOnly) return;

  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.careers.length, 6);
  assert.equal(detail.profileClubCareers.length, 5);
  assert.equal(detail.countryCareers.length, 1);
  assert.equal(detail.initialClubRef?.uid, '1178');
  assert.equal(detail.representativeClubCareer?.club?.uid, '1139');
  assert.equal(detail.careers.filter((career) => career.isRepresentative).length, 1);
  assert.deepEqual(
    detail.careers.filter((career) => career.isLegend).map((career) => career.club?.uid),
    ['1139']
  );
  assert.deepEqual(
    detail.profileClubNames,
    clubSeeds.filter((seed) => seed.showInClubProfile).map((seed) => seed.name)
  );
  const clubsService = new ClubsService(prisma, new CatalogStatsService(prisma));
  for (const seed of clubSeeds) {
    const career = detail.careers.find((row) => row.club?.uid === seed.uid)!;
    assert.equal(career.appearances, seed.appearances);
    assert.equal(career.goals, seed.goals);
    assert.equal(career.assists, null);
    assert.equal(career.showInProfile, true);
    assert.equal(career.showInClubProfile, seed.showInClubProfile);
    const club = await clubsService.findOne(seed.uid);
    const rows = club.careerTimeline
      .flatMap((group) => group.items)
      .filter((row) => row.player.id === playerId);
    assert.equal(rows.length, seed.showInClubProfile ? 1 : 0, '球队展示开关未生效');
    if (seed.showInClubProfile) {
      assert.deepEqual(rows[0].careerPeriods, [
        {
          startYear: seed.startYear,
          endYear: seed.endYear,
          startSeason: seed.startSeason,
          endSeason: seed.endSeason
        }
      ]);
      assert.equal(rows[0].isLegend, seed.uid === '1139');
    }
    console.log(
      `${seed.name}：${seed.startSeason}至${seed.endSeason}，${seed.appearances}/${seed.goals}，球队展示=${seed.showInClubProfile}，详情及时间线回读通过。`
    );
  }
}

void runSeed(prisma, main);
