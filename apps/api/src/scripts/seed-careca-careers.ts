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
const source = 'https://en.wikipedia.org/wiki/Careca#Career_statistics';
const clubSeeds = [
  {
    uid: '325',
    name: '瓜拉尼',
    country: '巴西',
    startYear: 1978,
    endYear: 1982,
    startSeason: '1978',
    endSeason: '1982',
    appearances: 254,
    goals: 114,
    assists: null,
    isLegend: true,
    isRepresentative: false,
    showInClubProfile: true,
    note: '254场114球按用户清单保留，与英文维基分项汇总一致；其他来源有109球，不声称总数已独立核实。成年队1978-1982，按巴西自然年核实起止赛季。'
  },
  {
    uid: '337',
    name: '圣保罗',
    country: '巴西',
    startYear: 1983,
    endYear: 1987,
    startSeason: '1983',
    endSeason: '1987',
    appearances: 183,
    goals: 114,
    assists: null,
    isLegend: true,
    isRepresentative: false,
    showInClubProfile: true,
    note: '183场114球按用户清单保留；俱乐部官网另列全部比赛191场115球、正式赛事178场107球，本次不替换用户指定口径。1983-1987自然年效力边界已核实。官方口径：https://www.saopaulofc.net/enciclopedia-maiores-artilheiros-do-sao-paulo-2/'
  },
  {
    uid: '1150',
    name: '那不勒斯',
    country: '意大利',
    startYear: 1987,
    endYear: 1993,
    startSeason: '1987-88',
    endSeason: '1992-93',
    appearances: 221,
    goals: 96,
    assists: 19,
    isLegend: true,
    isRepresentative: true,
    showInClubProfile: true,
    note: '221场96球19助攻按用户清单；221场96球有媒体生涯汇总支持，英文维基分项表存在217场的差异，19助攻未独立核实。首末赛季1987-88至1992-93已核实。补充来源：https://www.goal.com/it/notizie/antonio-careca-sublime-centravanti-di-brasile-e-napoli-e-partner-preferito-di-maradona/ueu280mbo8001ia120yx6la3m'
  },
  {
    uid: '1190',
    name: '柏太阳神',
    country: '日本',
    startYear: 1993,
    endYear: 1996,
    startSeason: '1993',
    endSeason: '1996',
    appearances: 73,
    goals: 39,
    assists: null,
    isLegend: false,
    isRepresentative: false,
    showInClubProfile: true,
    note: '73场39球按用户清单，为J1的35场12球、旧JFL的25场19球及联赛杯13场8球之和，不声称天皇杯覆盖完整。1993年已有联赛杯出场，起止自然年1993-1996已核实。官方来源：https://data.j-league.or.jp/SFIX04/?player_id=1585'
  },
  {
    uid: '335',
    name: '桑托斯',
    country: '巴西',
    startYear: 1997,
    endYear: 1997,
    startSeason: '1997',
    endSeason: '1997',
    appearances: 9,
    goals: 2,
    assists: null,
    isLegend: false,
    isRepresentative: false,
    showInClubProfile: false,
    note: '9场2球按用户清单，为全国联赛口径，不声称全部赛事总数。保留球员履历，按用户要求关闭球队展示。'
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
    // UID is a placeholder, so identify the player by both recorded names.
    const players = await tx.player.findMany({
      where: { chineseName: '卡雷卡（Careca）', englishName: 'Antônio de Oliveira Filho' },
      include
    });
    assert.equal(players.length, 1, '卡雷卡姓名必须唯一匹配');
    const before = players[0];
    assert.equal(before.primaryRole, 'ST');
    const countries = await tx.country.findMany({ where: { uid: '1651', name: '巴西' } });
    assert.equal(countries.length, 1, '巴西必须唯一匹配');
    const brazil = countries[0];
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
          isLegend: seed.isLegend,
          isRepresentative: seed.isRepresentative,
          showInClubProfile: seed.showInClubProfile,
          sortOrder: index + 1,
          remark: `2026-12-16按用户确认清单录入。${seed.note}赛季来源：${source}。未提供助攻留空，不填0。`
        };
      }),
      {
        careerType: PlayerCareerType.COUNTRY,
        clubId: null,
        countryId: brazil.id,
        startYear: 1982,
        endYear: 1993,
        startSeason: '1982',
        endSeason: '1993',
        appearances: 64,
        goals: 30,
        assists: null,
        isLegend: false,
        isRepresentative: false,
        showInClubProfile: true,
        sortOrder: 6,
        remark:
          '2026-12-16按用户清单录入巴西成年队1982-1993、64场30球，包含非正式比赛；不替换为RSSSF正式A级赛60场29球或NFT的60场28球。首末国家队年份已核实，未提供助攻留空。来源：https://www.rsssf.org/miscellaneous/careca-intlg.html；https://www.rsssfbrasil.com/sel/brazil199293.htm'
      }
    ].map((seed) => ({
      ...seed,
      nationalTeamLevel: 'SENIOR' as const,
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
      assert.ok(matches.length <= 1, '同队经历重复，停止录入');
      const existing = matches[0];
      if (existing)
        for (const [key, value] of Object.entries(data)) {
          assert.equal(existing[key as keyof typeof existing], value, '不覆盖已有不同经历');
        }
      return { data, existing };
    });
    assert.equal(
      before.careers.length,
      prepared.filter((row) => row.existing).length,
      '存在清单外经历，停止'
    );
    const napoli = clubs.find((club) => club.uid === '1150')!;
    const guarani = clubs.find((club) => club.uid === '325')!;
    const playerData = {
      clubId: napoli.id,
      clubUid: napoli.uid,
      primaryClub: napoli.name,
      initialClubId: guarani.id,
      initialClub: guarani.name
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
      '仅修改经历和球队关联，PA、基础资料和所有荣誉保持不变'
    );
    console.log(
      `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：五段俱乐部及巴西成年国家队经历。`
    );
    return before.id;
  });
  if (validateOnly) return;
  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.careers.length, 6);
  assert.equal(detail.representativeClubCareer?.club?.uid, '1150');
  assert.deepEqual(
    detail.profileClubNames,
    clubSeeds.map((seed) => seed.name)
  );
  assert.deepEqual(
    detail.careers
      .filter((row) => row.isLegend)
      .map((row) => row.club?.uid)
      .sort(),
    clubSeeds
      .filter((seed) => seed.isLegend)
      .map((seed) => seed.uid)
      .sort()
  );
  const service = new ClubsService(prisma, new CatalogStatsService(prisma));
  for (const seed of clubSeeds) {
    const club = await service.findOne(seed.uid);
    const rows = club.careerTimeline
      .flatMap((group) => group.items)
      .filter((row) => row.player.id === playerId);
    assert.equal(rows.length, seed.showInClubProfile ? 1 : 0);
    if (seed.showInClubProfile) {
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
    } else {
      assert.ok(
        club.lineupByPosition.every((group) =>
          group.items.every((row) => row.player.id !== playerId)
        )
      );
    }
    const career = detail.careers.find((row) => row.club?.uid === seed.uid)!;
    assert.equal(career.showInProfile, true);
    assert.equal(career.showInClubProfile, seed.showInClubProfile);
    assert.equal(career.assists, seed.assists);
    console.log(
      `${seed.name}：${seed.startSeason}至${seed.endSeason}，${seed.appearances}/${seed.goals}，球队展示=${seed.showInClubProfile}，时间线回读通过。`
    );
  }
  const national = detail.careers.find((row) => row.careerType === PlayerCareerType.COUNTRY)!;
  assert.equal(national.appearances, 64);
  assert.equal(national.goals, 30);
  assert.equal(national.startYear, 1982);
  assert.equal(national.endYear, 1993);
  console.log('巴西1982-1993，64/30；未录入奖杯、奖项或成就，PA保持原值。');
}

void runSeed(prisma, main);
