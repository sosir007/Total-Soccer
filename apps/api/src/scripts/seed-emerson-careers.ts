import assert from 'node:assert/strict';
import { NationalTeamLevel, PlayerCareerType } from '@prisma/client';
import { ClubsService } from '../clubs/clubs.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import { CountriesService } from '../countries/countries.service.js';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03he200cuknm1t0sfrd39';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
const wiki = 'https://en.wikipedia.org/wiki/Emerson_(footballer,_born_1976)';
const nft = 'https://www.national-football-teams.com/player/1015/Emerson_1.html';
const clubSeeds = [
  {
    uid: '324',
    name: '格雷米奥',
    country: '巴西',
    startYear: 1994,
    endYear: 1997,
    startSeason: '1994',
    endSeason: '1997',
    appearances: 91,
    goals: 10,
    note: '采用用户确认的英文维基所列赛事累计91场10球，不称包含州联赛的完整全赛事总数。分项巴甲54/8、巴西杯19/0、洲际比赛17/2、其他1/0；1997虽无巴甲出场，杯赛仍有出场，结束赛季为1997。'
  },
  {
    uid: '901',
    name: '勒沃库森',
    country: '德国',
    startYear: 1997,
    endYear: 2000,
    startSeason: '1997-98',
    endSeason: '1999-00',
    appearances: 108,
    goals: 15,
    note: '逐季38/5、33/5、37/5，合计108/15。原截图121/19多出的13/4恰为欧冠正赛重复统计，本次不重复相加。'
  },
  {
    uid: '1100',
    name: '罗马',
    country: '意大利',
    startYear: 2000,
    endYear: 2004,
    startSeason: '2000-01',
    endSeason: '2003-04',
    appearances: 145,
    goals: 21,
    note: '逐季14/3、41/7、48/6、42/5，合计145/21。原截图167/24多出的22/3为欧冠正赛重复量。2000年加盟，虽联赛首秀在2001年，起始赛季仍为2000-01。'
  },
  {
    uid: '1139',
    name: '尤文图斯',
    country: '意大利',
    startYear: 2004,
    endYear: 2006,
    startSeason: '2004-05',
    endSeason: '2005-06',
    appearances: 91,
    goals: 6,
    note: '逐季44/3、47/3；意甲67/4、意大利杯3/0、欧冠含资格赛20/2、意超1/0。原截图109/7多出的18/1为欧冠正赛重复量。MyJuve个人正式赛表：https://www.myjuve.it/giocatori-juventus/emerson-da_rosa-754.aspx'
  },
  {
    uid: '1736',
    name: '皇家马德里',
    country: '西班牙',
    startYear: 2006,
    endYear: 2007,
    startSeason: '2006-07',
    endSeason: '2006-07',
    appearances: 34,
    goals: 1,
    note: '西甲28/1、欧冠6/0，正式赛合计34/1；原截图40/1重复加了欧冠6场。'
  },
  {
    uid: '1099',
    name: 'AC米兰',
    country: '意大利',
    startYear: 2007,
    endYear: 2009,
    startSeason: '2007-08',
    endSeason: '2008-09',
    appearances: 40,
    goals: 0,
    note: '逐季22/0、18/0，合计40/0，包含2007欧洲超级杯及世俱杯各1场；原截图43/0重复加了欧冠3场。'
  },
  {
    uid: '335',
    name: '桑托斯',
    country: '巴西',
    startYear: 2009,
    endYear: 2009,
    startSeason: '2009',
    endSeason: '2009',
    appearances: 6,
    goals: 0,
    note: '2009-07加盟、2009-10解约，巴甲6场0球；保留球员资料展示，按用户要求关闭球队展示，不影响桑托斯其他球员或全局俱乐部状态。'
  },
  {
    uid: '20040260',
    name: '迈阿密戴德',
    country: '美国',
    startYear: 2015,
    endYear: 2020,
    startSeason: '2015',
    endSeason: '2020',
    appearances: 17,
    goals: 4,
    note: '按用户确认采用2015-2020、17场4球。自然年边界对应采用的效力范围，不宣称已独立逐季核实全部正式出场；资料正文2015为宣布加盟，首次出场记为2017-05-07，不能推定每季参赛。与迈阿密国际无关。'
  }
];
const legends = ['324', '901', '1100', '1139'];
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
      assert.equal(before.uid, '41039859');
      assert.equal(before.chineseName, '埃默森（Émerson）');
      assert.equal(before.englishName, 'Émerson Ferreira da Rosa');
      assert.equal(before.primaryRole, 'DMC');
      const brazil = await tx.country.findUniqueOrThrow({ where: { id: before.countryId! } });
      assert.equal(brazil.name, '巴西');
      const clubs = await tx.club.findMany({
        where: { uid: { in: clubSeeds.map((seed) => seed.uid) } }
      });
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
            assists: null,
            isLegend: legends.includes(seed.uid),
            isRepresentative: seed.uid === '1100',
            showInClubProfile: seed.uid !== '335',
            sortOrder: index + 1,
            remark: `2026-12-18用户确认录入，俱乐部助攻全部留空，不记0。起止赛季${seed.startSeason}至${seed.endSeason}。${seed.note}来源：${wiki}`
          };
        }),
        {
          careerType: PlayerCareerType.COUNTRY,
          clubId: null,
          countryId: brazil.id,
          startYear: 1997,
          endYear: 2006,
          startSeason: '1997',
          endSeason: '2006',
          appearances: 73,
          goals: 6,
          assists: 3,
          isLegend: false,
          isRepresentative: false,
          showInClubProfile: true,
          sortOrder: 9,
          remark: `2026-12-18用户确认巴西成年国家队1997-2006、73场6球3助攻。73场采用包含1场非FIFA比赛的生涯口径，NFT拆为72场FIFA比赛加1场非FIFA比赛，不与72场口径混用。3助攻采用用户整理值，本轮未独立核全。首秀1997-09-10对厄瓜多尔，最后出场2006-06-27对加纳，使用自然年。来源：${nft}；${wiki}`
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
      const initial = clubs.find((row) => row.uid === '324')!;
      const representative = clubs.find((row) => row.uid === '1100')!;
      const playerData = {
        initialClubId: initial.id,
        initialClub: initial.name,
        clubId: representative.id,
        clubUid: representative.uid,
        primaryClub: representative.name,
        clubs: clubSeeds
          .filter((row) => row.uid !== '335')
          .map((row) => row.name)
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
        assert.equal(after.careers.length, 9);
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
        '仅新增经历及指定球队关联，不修改基础资料、位置数值、PA或荣誉'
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
  assert.equal(detail.careers.length, 9);
  assert.equal(detail.representativeClubCareer?.club?.uid, '1100');
  assert.equal(detail.initialClubRef?.uid, '324');
  assert.deepEqual(
    detail.profileClubNames,
    clubSeeds.filter((row) => row.uid !== '335').map((row) => row.name)
  );
  assert.ok(detail.careers.every((row) => row.showInProfile));
  const countries = new CountriesService(prisma, new CatalogStatsService(prisma));
  const brazil = await countries.findOne(detail.countryId!);
  const nationalLines = brazil.careerTimeline
    .flatMap((group) => group.items)
    .filter((row) => row.player.id === playerId);
  assert.equal(nationalLines.length, 1);
  assert.equal(nationalLines[0].appearances, 73);
  assert.equal(nationalLines[0].goals, 6);
  assert.equal(nationalLines[0].assists, 3);
  const service = new ClubsService(prisma, new CatalogStatsService(prisma));
  for (const seed of clubSeeds) {
    const club = await service.findOne(seed.uid);
    const rows = club.careerTimeline
      .flatMap((group) => group.items)
      .filter((row) => row.player.id === playerId);
    assert.equal(rows.length, seed.uid === '335' ? 0 : 1);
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
      assert.equal(rows[0].assists, null);
      assert.equal(rows[0].isLegend, legends.includes(seed.uid));
    }
    const career = detail.careers.find((row) => row.club?.uid === seed.uid)!;
    assert.ok(career);
    assert.equal(career.showInClubProfile, seed.uid !== '335');
    console.log(
      `${seed.name}：${seed.startSeason}至${seed.endSeason}，${seed.appearances}/${seed.goals}，球队展示=${career.showInClubProfile}，时间线回读通过。`
    );
  }
}

void runSeed(prisma, main);
