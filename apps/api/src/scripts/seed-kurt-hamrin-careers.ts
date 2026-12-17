import assert from 'node:assert/strict';
import { PlayerCareerType } from '@prisma/client';
import { ClubsService } from '../clubs/clubs.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import { CountriesService } from '../countries/countries.service.js';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { MANUAL_CLUB_SEEDS } from './data/manual-club-seeds.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const source = 'https://it.wikipedia.org/wiki/Kurt_Hamrin#Statistiche';
const fifaSource = 'https://inside.fifa.com/organisation/news/a-tribute-to-kurt-hamrin-1934-2024';
const aikSource =
  'https://web.archive.org/web/20160314000519/http://www.aik.se/fotboll/historik/500aikare/kurthamr.html';
const clubSeeds = [
  {
    uid: '1780',
    name: 'AIK索尔纳',
    startYear: 1952,
    endYear: 1955,
    startSeason: '1951-52',
    endSeason: '1955-56',
    appearances: 63,
    goals: 54,
    note: `62场54球为顶级联赛口径，加1951-52第二级别联赛1场0球，采用63场54球。成年队首秀在1952年，末次联赛出场1955年11月6日，1956年前往意大利；效力年份沿用1952-1955，赛季范围为1951-52至1955-56，不将赛季结束年误作1956年仍有出场。AIK官方历史资料：${aikSource}`
  },
  {
    uid: '1139',
    name: '尤文图斯',
    startYear: 1956,
    endYear: 1957,
    startSeason: '1956-57',
    endSeason: '1956-57',
    appearances: 23,
    goals: 8,
    note: '1956-57赛季23场8球，首末赛季已核实。'
  },
  {
    uid: '1154',
    name: '帕多瓦',
    startYear: 1957,
    endYear: 1958,
    startSeason: '1957-58',
    endSeason: '1957-58',
    appearances: 32,
    goals: 20,
    note: '由尤文图斯租借；意甲30场20球，加1958意大利杯2场0球，共32场20球。夏季杯赛并入本段，不另造1958-59联赛效力。'
  },
  {
    uid: '1129',
    name: '佛罗伦萨',
    startYear: 1958,
    endYear: 1967,
    startSeason: '1958-59',
    endSeason: '1966-67',
    appearances: 358,
    goals: 203,
    note: `按用户确认采用358场203球，FIFA官方也记203球。逐季表更广范围362场208球包含意法友谊杯4场5球，本次不计该部分；不是联赛289场150球口径。首末联赛赛季1958-59至1966-67已核实。${fifaSource}`
  },
  {
    uid: '1099',
    name: 'AC米兰',
    startYear: 1967,
    endYear: 1969,
    startSeason: '1967-68',
    endSeason: '1968-69',
    appearances: 61,
    goals: 17,
    note: '各项赛事61场17球：联赛36场9球、意大利杯11场3球、欧战14场5球；首末赛季1967-68至1968-69已核实。'
  },
  {
    uid: '1150',
    name: '那不勒斯',
    startYear: 1969,
    endYear: 1971,
    startSeason: '1969-70',
    endSeason: '1970-71',
    appearances: 29,
    goals: 3,
    note: '按用户确认采用29场3球：联赛22场3球、意大利杯6场0球、博览会杯1场0球；不计英意杯5场2球，含该部分的更广合计为34场5球。首末赛季1969-70至1970-71已核实。'
  },
  {
    uid: '9000000005',
    name: 'IFK斯德哥尔摩',
    startYear: 1972,
    endYear: 1972,
    startSeason: '1972',
    endSeason: '1972',
    appearances: 10,
    goals: 5,
    note: `补入1972年生涯末段，瑞典第三级别联赛10场5球，采用自然年赛季。不是1971-1972普罗韦尔切利教练经历，不混入执教统计。年份来源：${aikSource}`
  }
];
const snapshotInclude = {
  careers: { orderBy: { sortOrder: 'asc' as const } },
  nationalities: { orderBy: { countryId: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  const playerId = await prisma.$transaction(async (tx) => {
    const players = await tx.player.findMany({
      where: { uid: '93026448' },
      include: snapshotInclude
    });
    assert.equal(players.length, 1, '哈姆林UID必须唯一');
    const before = players[0];
    assert.equal(before.chineseName, '库尔特·哈姆林');
    assert.equal(before.englishName, 'Kurt Hamrin');
    const countries = await tx.country.findMany({ where: { uid: '797', name: '瑞典' } });
    assert.equal(countries.length, 1);
    const sweden = countries[0];
    const federations = await tx.confederation.findMany({ where: { code: 'UEFA' } });
    assert.equal(federations.length, 1);
    const federation = federations[0];
    const clubs = await tx.club.findMany({
      where: {
        OR: [
          { uid: { in: clubSeeds.map((seed) => seed.uid) } },
          { name: 'IFK斯德哥尔摩' },
          { englishName: { equals: 'IFK Stockholm', mode: 'insensitive' } }
        ]
      }
    });
    const ifkSeed = MANUAL_CLUB_SEEDS.find((seed) => seed.name === 'IFK斯德哥尔摩');
    assert.ok(ifkSeed);
    const ifkMatches = clubs.filter(
      (club) => club.name === ifkSeed.name || club.englishName?.toLowerCase() === 'ifk stockholm'
    );
    assert.ok(ifkMatches.length <= 1, 'IFK斯德哥尔摩不能重复');
    assert.ok(
      clubs.every((club) => club.uid !== ifkSeed.uid || club.id === ifkMatches[0]?.id),
      'IFK斯德哥尔摩目标UID被其他俱乐部占用'
    );
    if (ifkMatches[0]) assert.equal(ifkMatches[0].uid, ifkSeed.uid);
    for (const seed of clubSeeds.filter((row) => row.name !== ifkSeed.name)) {
      const matches = clubs.filter((club) => club.uid === seed.uid);
      assert.equal(matches.length, 1, `${seed.name}必须唯一匹配`);
      assert.equal(matches[0].name, seed.name);
    }
    if (validateOnly && !ifkMatches.length) {
      assert.equal(before.careers.length, 0, '发现已有经历，须重新核对后录入');
      console.log(
        '预检通过：哈姆林无已有经历，六家俱乐部及瑞典已匹配；需补建自建UID的IFK斯德哥尔摩。'
      );
      return before.id;
    }
    if (!ifkMatches.length) {
      assert.ok(!verifyOnly, 'IFK斯德哥尔摩尚未录入');
      clubs.push(
        await tx.club.create({
          data: {
            importKey: `manual-club:${ifkSeed.name}`,
            uid: ifkSeed.uid,
            name: ifkSeed.name,
            englishName: ifkSeed.englishName,
            shortName: ifkSeed.shortName,
            alias: ifkSeed.alias,
            remark: ifkSeed.remark,
            visibleInCatalog: ifkSeed.visibleInCatalog,
            countryId: sweden.id,
            countryUid: sweden.uid,
            country: sweden.name,
            federationId: federation.id,
            federation: federation.name
          }
        })
      );
    }
    const ifk = clubs.find((club) => club.name === ifkSeed.name)!;
    const seeds = [
      ...clubSeeds.map((seed, index) => {
        const club = clubs.find((row) => row.name === seed.name);
        assert.ok(club, `${seed.name}关联缺失`);
        assert.equal(club.country, ['1780', ifkSeed.uid].includes(seed.uid) ? '瑞典' : '意大利');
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
          isLoan: seed.uid === '1154',
          isLegend: seed.uid === '1129',
          isRepresentative: seed.uid === '1129',
          sortOrder: index + 1,
          remark: `2026-12-17按用户确认清单录入。${seed.note}助攻资料不完整，留空而不记0。统计来源：${source}`
        };
      }),
      {
        careerType: PlayerCareerType.COUNTRY,
        clubId: null,
        countryId: sweden.id,
        startYear: 1953,
        endYear: 1965,
        startSeason: '1953',
        endSeason: '1965',
        appearances: 32,
        goals: 17,
        isLoan: false,
        isLegend: false,
        isRepresentative: false,
        sortOrder: 8,
        remark: `2026-12-17按用户确认采用瑞典成年国家队1953-1965、32场17球，以FIFA官方纪念文章口径为准，不采用部分页面的16球；助攻未知留空。来源：${fifaSource}`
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
      showInClubProfile: seed.clubId !== ifk.id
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
          assert.equal(existing[key as keyof typeof existing], value, '不覆盖已修改经历');
      return { data, existing };
    });
    assert.equal(
      before.careers.length,
      prepared.filter((row) => row.existing).length,
      '存在清单外经历，停止'
    );
    const fiorentina = clubs.find((club) => club.uid === '1129')!;
    const aik = clubs.find((club) => club.uid === '1780')!;
    const playerData = {
      clubId: fiorentina.id,
      clubUid: fiorentina.uid,
      primaryClub: fiorentina.name,
      initialClubId: aik.id,
      initialClub: aik.name
    };
    if (!validateOnly) {
      for (const { data, existing } of prepared) {
        if (verifyOnly) assert.ok(existing, '经历尚未录入');
        else if (!existing)
          await tx.playerCareer.create({ data: { playerId: before.id, ...data } });
      }
      const differs = Object.entries(playerData).some(
        ([key, value]) => before[key as keyof typeof playerData] !== value
      );
      if (verifyOnly) assert.ok(!differs, '展示或初始球队关联不一致');
      else if (differs) await tx.player.update({ where: { id: before.id }, data: playerData });
    }
    const after = await tx.player.findUniqueOrThrow({
      where: { id: before.id },
      include: snapshotInclude
    });
    if (!validateOnly) assert.equal(after.careers.length, 8);
    assert.deepEqual(
      { ...after, careers: before.careers, updatedAt: before.updatedAt },
      { ...before, ...(!validateOnly ? playerData : {}) },
      '仅修改经历及球队关联，不修改PA、国籍、基础资料和荣誉'
    );
    console.log(
      `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：七段俱乐部和一段国家队。`
    );
    return before.id;
  });
  if (validateOnly) return;
  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.careers.length, 8);
  assert.equal(detail.representativeClubCareer?.club?.uid, '1129');
  assert.equal(detail.initialClubRef?.uid, '1780');
  assert.deepEqual(
    detail.profileClubNames,
    clubSeeds.filter((seed) => seed.uid !== '9000000005').map((seed) => seed.name)
  );
  assert.deepEqual(
    detail.careers.filter((row) => row.isLegend).map((row) => row.club?.uid),
    ['1129']
  );
  const stats = new CatalogStatsService(prisma);
  const clubService = new ClubsService(prisma, stats);
  for (const seed of clubSeeds) {
    const career = detail.careers.find((row) => row.club?.name === seed.name)!;
    assert.ok(career);
    assert.equal(career.assists, null);
    assert.equal(career.isLoan, seed.uid === '1154');
    const club = await clubService.findOne(career.clubId!);
    const rows = club.careerTimeline
      .flatMap((group) => group.items)
      .filter((row) => row.player.id === playerId);
    if (seed.uid === '9000000005') {
      assert.equal(career.showInProfile, true);
      assert.equal(career.showInClubProfile, false);
      assert.equal(rows.length, 0, '球队不展示的经历不能出现在球队时间线');
      console.log('IFK斯德哥尔摩UID 9000000005：保留球员经历，球队不展示。');
      continue;
    }
    assert.equal(rows.length, 1, `${seed.name}时间线必须唯一包含哈姆林`);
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
    assert.equal(rows[0].isLegend, seed.uid === '1129');
    console.log(
      `${seed.name}时间线核实：${seed.startSeason}至${seed.endSeason}，${seed.appearances}/${seed.goals}。`
    );
  }
  const country = await new CountriesService(prisma, stats).findOne('797');
  const nationalRows = country.careerTimeline
    .flatMap((group) => group.items)
    .filter((row) => row.player.id === playerId);
  assert.equal(nationalRows.length, 1);
  assert.equal(nationalRows[0].appearances, 32);
  assert.equal(nationalRows[0].goals, 17);
  assert.deepEqual(nationalRows[0].careerPeriods, [
    { startYear: 1953, endYear: 1965, startSeason: '1953', endSeason: '1965' }
  ]);
  console.log('瑞典国家队时间线1953-1965，32/17，回读通过；未录入任何奖杯、奖项或成就。');
}

void runSeed(prisma, main);
