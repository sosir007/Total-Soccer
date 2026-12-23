import assert from 'node:assert/strict';
import { NationalTeamLevel, PlayerCareerType } from '@prisma/client';
import { ClubsService } from '../clubs/clubs.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import { CountriesService } from '../countries/countries.service.js';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbo00akknm1gyccxi3u';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
const wiki = 'https://en.wikipedia.org/wiki/Chris_Waddle#Career_statistics';
const nft = 'https://www.national-football-teams.com/player/13795/Chris_Waddle.html';
const clubSeeds = [
  {
    uid: '688',
    name: '纽卡斯尔联',
    country: '英格兰',
    startYear: 1980,
    endYear: 1985,
    startSeason: '1980-81',
    endSeason: '1984-85',
    appearances: 191,
    goals: 52,
    assists: 16,
    note: '出场、进球、助攻采用用户确认值。'
  },
  {
    uid: '728',
    name: '托特纳姆热刺',
    country: '英格兰',
    startYear: 1985,
    endYear: 1989,
    startSeason: '1985-86',
    endSeason: '1988-89',
    appearances: 173,
    goals: 42,
    assists: null,
    note: '正式赛173场42球，助攻未指定留空。俱乐部来源：https://www.tottenhamhotspur.com/news/1057649/chris-waddle'
  },
  {
    uid: '866',
    name: '马赛',
    country: '法国',
    startYear: 1989,
    endYear: 1992,
    startSeason: '1989-90',
    endSeason: '1991-92',
    appearances: 140,
    goals: 28,
    assists: 36,
    note: '140场28球与BBC专题一致，36助攻采用用户确认值，不宣称已独立逐季核实助攻。来源：https://www.bbc.com/sport/football/67426019'
  },
  {
    uid: '709',
    name: '谢菲尔德星期三',
    country: '英格兰',
    startYear: 1992,
    endYear: 1996,
    startSeason: '1992-93',
    endSeason: '1995-96',
    appearances: 138,
    goals: 15,
    assists: 19,
    note: '采用用户确认的138场15球19助攻，Transfermarkt球队历史表同值，不混入其他来源147场口径。1996年9月离队，但1996-97无出场，结束赛季为1995-96。来源：https://www.transfermarkt.com.br/sheffield-wednesday/rekordspieler/verein/1035/page/4'
  },
  {
    uid: '1563',
    name: '福尔柯克',
    country: '苏格兰',
    startYear: 1996,
    endYear: 1996,
    startSeason: '1996-97',
    endSeason: '1996-97',
    appearances: 4,
    goals: 1,
    assists: null,
    note: '1996年短期效力，按用户确认4场1球；仅关闭球队展示。'
  },
  {
    uid: '616',
    name: '布拉德福德城',
    country: '英格兰',
    startYear: 1996,
    endYear: 1997,
    startSeason: '1996-97',
    endSeason: '1996-97',
    appearances: 29,
    goals: 6,
    assists: null,
    note: '按用户确认29场6球，助攻留空。'
  },
  {
    uid: '722',
    name: '桑德兰',
    country: '英格兰',
    startYear: 1997,
    endYear: 1997,
    startSeason: '1996-97',
    endSeason: '1996-97',
    appearances: 7,
    goals: 1,
    assists: 2,
    note: '按用户指定7场1球2助攻，助攻与英超网站5次的口径有差异，本次保留用户确认值；仅关闭球队展示。'
  },
  {
    uid: '622',
    name: '伯恩利',
    country: '英格兰',
    startYear: 1997,
    endYear: 1998,
    startSeason: '1997-98',
    endSeason: '1997-98',
    appearances: 36,
    goals: 2,
    assists: null,
    note: '球员兼教练效力1997-98赛季，按用户确认36场2球，不沿用部分信息框1997-1999的错误年份。'
  },
  {
    uid: '727',
    name: '托基联',
    country: '英格兰',
    startYear: 1998,
    endYear: 1998,
    startSeason: '1998-99',
    endSeason: '1998-99',
    appearances: 7,
    goals: 0,
    assists: null,
    note: 'Soccerbase记录效力日期1998-09-24至1998-11-03，属于1998-99赛季；按用户确认7场0球，仅关闭球队展示。来源：https://www.soccerbase.com/players/player.sd?player_id=8207'
  },
  {
    uid: '5100066',
    name: '沃克索普镇',
    country: '英格兰',
    startYear: 2000,
    endYear: 2002,
    startSeason: '2000-01',
    endSeason: '2001-02',
    appearances: 60,
    goals: 3,
    assists: null,
    note: 'NFT逐季表核实2000-01和2001-02两季，60场3球按用户确认，与Sporting Heroes生涯表一致；不补造逐季统计。来源：https://www.sporting-heroes.net/football/chris-waddle-5560/league-appearances_a18799/'
  }
];
const legends = ['688', '728', '866', '709'];
const hidden = ['1563', '722', '727'];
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
  await prisma.$transaction(
    async (tx) => {
      const before = await tx.player.findUniqueOrThrow({
        where: { id: playerId },
        include: snapshotInclude
      });
      assert.equal(before.uid, '41048766');
      assert.equal(before.chineseName, '克里斯·瓦德尔');
      assert.equal(before.englishName, 'Chris Waddle');
      assert.equal(before.primaryRole, 'AMR');
      const england = await tx.country.findUniqueOrThrow({ where: { id: before.countryId! } });
      assert.equal(england.uid, '765');
      assert.equal(england.name, '英格兰');
      const clubs = await tx.club.findMany({ where: { uid: { in: clubSeeds.map((s) => s.uid) } } });
      const seeds = [
        ...clubSeeds.map((seed, index) => {
          const matches = clubs.filter((row) => row.uid === seed.uid);
          assert.equal(matches.length, 1, `${seed.name}UID须唯一匹配`);
          const club = matches[0];
          assert.equal(club.name, seed.name);
          assert.equal(club.country, seed.country);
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
            isLegend: legends.includes(seed.uid),
            isRepresentative: seed.uid === '866',
            showInClubProfile: !hidden.includes(seed.uid),
            sortOrder: index + 1,
            remark: `按用户确认数据录入；未指定助攻留空。起止赛季已核对${seed.startSeason}至${seed.endSeason}。${seed.note}赛季来源：${wiki}；${nft}`
          };
        }),
        {
          careerType: PlayerCareerType.COUNTRY,
          clubId: null,
          countryId: england.id,
          startYear: 1985,
          endYear: 1991,
          startSeason: '1985',
          endSeason: '1991',
          appearances: 62,
          goals: 6,
          assists: null,
          isLegend: false,
          isRepresentative: false,
          showInClubProfile: true,
          sortOrder: 11,
          remark: `按用户整理录入英格兰成年国家队62场6球，未指定助攻留空。首秀1985-03-26，最后出场1991-10-16，采用自然年赛季，不混入非FIFA比赛。来源：https://www.rsssf.org/miscellaneous/waddle-intl.html；${nft}`
        }
      ].map((seed) => ({
        ...seed,
        nationalTeamLevel: NationalTeamLevel.SENIOR,
        position: before.primaryRole,
        positionGroup: null,
        isLoan: false,
        showInProfile: true,
        cleanSheets: null,
        goalsConceded: null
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
            assert.equal(existing[key as keyof typeof existing], value, `不覆盖人工经历：${key}`);
        return { data, existing };
      });
      const ids = new Set(prepared.flatMap(({ existing }) => (existing ? [existing.id] : [])));
      assert.ok(
        before.careers.every((row) => ids.has(row.id)),
        '发现清单外经历，停止'
      );
      const initial = clubs.find((row) => row.uid === '688')!;
      const representative = clubs.find((row) => row.uid === '866')!;
      const playerData = {
        initialClubId: initial.id,
        initialClub: initial.name,
        clubId: representative.id,
        clubUid: representative.uid,
        primaryClub: representative.name,
        clubs: clubSeeds
          .filter((s) => !hidden.includes(s.uid))
          .map((s) => s.name)
          .join('、')
      };
      let created = 0;
      for (const { data, existing } of prepared) {
        if (verifyOnly) assert.ok(existing, '经历尚未录入');
        else if (!validateOnly && !existing) {
          await tx.playerCareer.create({ data: { playerId, ...data } });
          created += 1;
        }
      }
      const differs = Object.entries(playerData).some(
        ([key, value]) => before[key as keyof typeof before] !== value
      );
      if (verifyOnly) assert.ok(!differs, '代表球队关联回读不一致');
      else if (!validateOnly && differs)
        await tx.player.update({ where: { id: playerId }, data: playerData });
      const after = await tx.player.findUniqueOrThrow({
        where: { id: playerId },
        include: snapshotInclude
      });
      assert.equal(after.careers.length, before.careers.length + created);
      if (!validateOnly) {
        assert.equal(after.careers.length, 11);
        for (const { data } of prepared)
          assert.ok(
            after.careers.some((row) =>
              Object.entries(data).every(([key, value]) => row[key as keyof typeof row] === value)
            )
          );
        assert.equal(after.careers.filter((row) => row.isLegend).length, 4);
        assert.equal(after.careers.filter((row) => row.isRepresentative).length, 1);
      }
      for (const row of before.careers)
        assert.deepEqual(
          after.careers.find((item) => item.id === row.id),
          row
        );
      assert.deepEqual(
        { ...after, careers: before.careers, updatedAt: before.updatedAt },
        { ...before, ...(!validateOnly ? playerData : {}) },
        '仅新增经历及指定球队关联，不修改基础资料、位置、PA或荣誉'
      );
      for (const club of clubs)
        assert.deepEqual(await tx.club.findUniqueOrThrow({ where: { id: club.id } }), club);
      console.log(
        `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：新增${created}段经历。`
      );
    },
    { timeout: 30000 }
  );
  if (validateOnly) return;
  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.careers.length, 11);
  assert.equal(detail.representativeClubCareer?.club?.uid, '866');
  assert.equal(detail.initialClubRef?.uid, '688');
  assert.deepEqual(
    detail.profileClubNames,
    clubSeeds.filter((s) => !hidden.includes(s.uid)).map((s) => s.name)
  );
  assert.ok(detail.careers.every((row) => row.showInProfile));
  const countries = new CountriesService(prisma, new CatalogStatsService(prisma));
  const england = await countries.findOne(detail.countryId!);
  const nationalLines = england.careerTimeline
    .flatMap((group) => group.items)
    .filter((row) => row.player.id === playerId);
  assert.equal(nationalLines.length, 1);
  assert.equal(nationalLines[0].appearances, 62);
  assert.equal(nationalLines[0].goals, 6);
  assert.equal(nationalLines[0].assists, null);
  assert.deepEqual(nationalLines[0].careerPeriods, [
    { startYear: 1985, endYear: 1991, startSeason: '1985', endSeason: '1991' }
  ]);
  const service = new ClubsService(prisma, new CatalogStatsService(prisma));
  for (const seed of clubSeeds) {
    const club = await service.findOne(seed.uid);
    const rows = club.careerTimeline
      .flatMap((group) => group.items)
      .filter((row) => row.player.id === playerId);
    assert.equal(rows.length, hidden.includes(seed.uid) ? 0 : 1);
    if (rows[0]) {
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
      assert.equal(rows[0].assists, seed.assists);
      assert.equal(rows[0].isLegend, legends.includes(seed.uid));
    }
    const career = detail.careers.find((row) => row.club?.uid === seed.uid)!;
    assert.ok(career);
    assert.equal(career.showInClubProfile, !hidden.includes(seed.uid));
    console.log(
      `${seed.name}：${seed.startSeason}至${seed.endSeason}，${seed.appearances}/${seed.goals}/${seed.assists ?? '-'}，球队展示=${career.showInClubProfile}，时间线回读通过。`
    );
  }
  console.log('英格兰：1985至1991，62/6，国家时间线回读通过。');
}

void runSeed(prisma, main);
