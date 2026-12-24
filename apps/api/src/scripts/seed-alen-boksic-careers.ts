import assert from 'node:assert/strict';
import { NationalTeamLevel, PlayerCareerType } from '@prisma/client';
import { ClubsService } from '../clubs/clubs.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const uid = '8075';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));

const sources = {
  wiki: 'https://en.wikipedia.org/wiki/Alen_Bok%C5%A1i%C4%87#Career_statistics',
  seasons: 'https://kids.kiddle.co/Alen_Bok%C5%A1i%C4%87',
  lazio: 'https://www.laziowiki.org/wiki/Boksic_Alen',
  country: 'https://www.rsssf.org/miscellaneous/kroa-recintlp.html'
};

const clubSeeds = [
  ['433', '哈伊杜克斯普利特', 1987, 1991, '1987-88', '1990-91', 110, 30, null],
  ['825', '戛纳', 1991, 1992, '1991-92', '1991-92', 1, 0, null],
  ['866', '马赛', 1992, 1993, '1992-93', '1993-94', 66, 38, 3],
  ['1140', '拉齐奥', 1993, 1996, '1993-94', '1995-96', 78, 24, 12],
  ['1139', '尤文图斯', 1996, 1997, '1996-97', '1996-97', 41, 11, 8],
  ['1140', '拉齐奥', 1997, 2000, '1997-98', '1999-00', 78, 19, 6],
  ['685', '米德尔斯堡', 2000, 2003, '2000-01', '2002-03', 77, 22, 4]
] as const;
const legendUids = new Set<string>(['433', '866', '1140']);
const notes = [
  '110场30球为各项赛事合计，联赛95场27球为不同范围；未提供助攻，留空。',
  '补充此前遗漏的1991-92赛季，1场0球。保留球员详情展示，关闭球队展示。现有来源未明确租借属性，沿用默认未标记租借；助攻未知留空。',
  '采用用户确认的66场38球3助攻，百科转载逐季表58场32球为未消除的来源差异，不覆盖用户数字。1993-94赛季仍有马赛出场，1993年11月转会拉齐奥。',
  '用户本轮明确第一段为78场24球12助攻；百科转载逐季表第一段78场19球，与第二段的进球分配不同，保留用户本轮确认值。助攻未独立核实。',
  '采用用户确认的41场11球8助攻。百科转载逐季表总计及分项本身有差异，不作为覆盖依据。实际效力赛季为1996-97。',
  '用户本轮明确第二段为78场19球6助攻；百科转载逐季表第二段78场24球，保留用户本轮确认值。两段合计156场43球18助攻，取代截图旧合计17助攻；助攻未独立核实。',
  '采用用户确认的77场22球4助攻，百科转载逐季表73场22球为未消除的出场范围差异。2002-03赛季仍有出场，不能将末赛季误填为2001-02。'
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
    const players = await tx.player.findMany({ where: { uid }, include: snapshotInclude });
    assert.equal(players.length, 1, '球员UID必须唯一');
    const player = players[0];
    assert.ok(['阿伦·博克西奇', '阿伦·博克希奇'].includes(player.chineseName));
    assert.equal(player.englishName, 'Alen Bokšić');
    const clubs = await tx.club.findMany({
      where: { uid: { in: [...new Set(clubSeeds.map(([clubUid]) => clubUid))] } }
    });
    const countries = await tx.country.findMany({ where: { uid: '761', name: '克罗地亚' } });
    assert.equal(countries.length, 1);
    const country = countries[0];
    assert.equal(player.countryId, country.id);
    const expected = clubSeeds.map(
      (
        [clubUid, name, startYear, endYear, startSeason, endSeason, appearances, goals, assists],
        index
      ) => {
        const matches = clubs.filter((club) => club.uid === clubUid);
        assert.equal(matches.length, 1, `${name}UID必须唯一`);
        assert.equal(matches[0].name, name);
        return {
          careerType: PlayerCareerType.CLUB,
          nationalTeamLevel: NationalTeamLevel.SENIOR,
          clubId: matches[0].id,
          countryId: null as string | null,
          startYear,
          endYear,
          startSeason: startSeason as string,
          endSeason: endSeason as string,
          appearances,
          goals,
          assists: assists as number | null,
          position: player.primaryRole,
          positionGroup: null,
          cleanSheets: null,
          goalsConceded: null,
          showInProfile: true,
          showInClubProfile: clubUid !== '825',
          isLoan: false,
          isRepresentative: clubUid === '1140' && startYear === 1993,
          isLegend: legendUids.has(clubUid),
          sortOrder: index + 1,
          remark: `按用户确认统计录入；首末赛季按逐季出场表核对，不以效力年份推算。${notes[index]}赛季来源：${sources.seasons}；拉齐奥履历交叉来源：${sources.lazio}；原始资料入口：${sources.wiki}`
        };
      }
    );
    const careers = [
      ...expected,
      {
        careerType: PlayerCareerType.COUNTRY,
        nationalTeamLevel: NationalTeamLevel.SENIOR,
        clubId: null,
        countryId: country.id,
        startYear: 1993,
        endYear: 2002,
        startSeason: '1993',
        endSeason: '2002',
        appearances: 40,
        goals: 10,
        assists: null,
        position: player.primaryRole,
        positionGroup: null,
        cleanSheets: null,
        goalsConceded: null,
        showInProfile: true,
        showInClubProfile: true,
        isLoan: false,
        isRepresentative: false,
        isLegend: false,
        sortOrder: 8,
        remark: `克罗地亚成年国家队1993-2002，按用户资料录入40场10球，RSSSF汇总一致；未提供助攻留空。只录成年队，不补青年队、未出场的南斯拉夫成年队及执教经历。来源：${sources.country}；${sources.seasons}`
      }
    ];
    const initial = clubs.find((club) => club.uid === '433')!;
    const representative = clubs.find((club) => club.uid === '1140')!;
    const profileData = {
      chineseName: '阿伦·博克希奇',
      initialClubId: initial.id,
      initialClub: initial.name,
      clubId: representative.id,
      clubUid: representative.uid,
      primaryClub: representative.name,
      clubs: [
        ...new Set(clubSeeds.filter(([clubUid]) => clubUid !== '825').map(([, name]) => name))
      ].join('、')
    };
    const matchedIds = new Set<string>();
    let created = 0;
    for (const data of careers) {
      const matches = player.careers.filter(
        (career) =>
          career.careerType === data.careerType &&
          career.clubId === data.clubId &&
          career.countryId === data.countryId &&
          career.startYear === data.startYear &&
          career.endYear === data.endYear
      );
      assert.ok(matches.length <= 1, '同一球队同一效力段不得重复');
      const existing = matches[0];
      if (existing) {
        matchedIds.add(existing.id);
        for (const key of Object.keys(data) as Array<keyof typeof data>)
          assert.equal(existing[key], data[key], `已有经历字段冲突：${data.startYear} ${key}`);
      } else if (verifyOnly) {
        assert.fail(`尚未录入经历：${data.startYear}-${data.endYear}`);
      } else if (!validateOnly) {
        await tx.playerCareer.create({ data: { playerId: player.id, ...data } });
        created += 1;
      }
    }
    assert.ok(
      player.careers.every((career) => matchedIds.has(career.id)),
      '发现清单外已有经历'
    );
    if (verifyOnly) {
      for (const key of Object.keys(profileData) as Array<keyof typeof profileData>)
        assert.equal(player[key], profileData[key]);
    } else if (
      !validateOnly &&
      Object.entries(profileData).some(
        ([key, value]) => player[key as keyof typeof player] !== value
      )
    ) {
      await tx.player.update({ where: { id: player.id }, data: profileData });
    }
    const after = await tx.player.findUniqueOrThrow({
      where: { id: player.id },
      include: snapshotInclude
    });
    assert.equal(after.careers.length, player.careers.length + created);
    assert.deepEqual(
      { ...after, careers: player.careers, updatedAt: player.updatedAt },
      { ...player, ...(!validateOnly ? profileData : {}) },
      '只修改指定中文名、球队关联及经历，PA、评定、荣誉及其他资料不变'
    );
    console.log(
      `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：新增${created}段经历，目标为7段俱乐部及1段成年国家队经历。`
    );
    return player.id;
  });
  if (validateOnly) return;

  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.chineseName, '阿伦·博克希奇');
  assert.equal(detail.careers.length, 8);
  assert.equal(detail.profileClubCareers.length, 7);
  assert.equal(detail.countryCareers.length, 1);
  assert.equal(detail.representativeClubCareer?.club?.uid, '1140');
  assert.equal(detail.initialClubRef?.uid, '433');
  assert.deepEqual(detail.profileClubNames, [
    '哈伊杜克斯普利特',
    '马赛',
    '拉齐奥',
    '尤文图斯',
    '米德尔斯堡'
  ]);
  assert.equal(detail.careers.filter((career) => career.isRepresentative).length, 1);
  assert.equal(detail.careers.filter((career) => career.isLegend).length, 4);

  const clubsService = new ClubsService(prisma, new CatalogStatsService(prisma));
  for (const clubUid of new Set(clubSeeds.map(([clubUid]) => clubUid))) {
    const club = await clubsService.findOne(clubUid);
    const rows = club.careerTimeline
      .flatMap((group) => group.items)
      .filter((row) => row.player.id === playerId);
    assert.equal(rows.length, clubUid === '825' ? 0 : 1, '球队展示开关未生效');
    if (clubUid === '825') continue;
    const periods = clubSeeds.filter(([seedUid]) => seedUid === clubUid);
    assert.deepEqual(
      rows[0].careerPeriods,
      periods.map(([, , startYear, endYear, startSeason, endSeason]) => ({
        startYear,
        endYear,
        startSeason,
        endSeason
      }))
    );
    assert.equal(rows[0].isLegend, legendUids.has(clubUid));
    console.log(
      `${club.name}球队时间线核对通过：${periods.map(([, , , , startSeason, endSeason]) => `${startSeason}至${endSeason}`).join('、')}。`
    );
  }
  console.log('球员详情及球队服务回读通过，戛纳不进入球队时间线，拉齐奥保留两段赛季范围。');
}

void runSeed(prisma, main);
