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
const playerId = 'cmqf2gjrj00htknqc9pg5iias';
const wiki = 'https://it.wikipedia.org/wiki/Virginio_Rosetta';
const clubSeeds = [
  {
    uid: '2218',
    name: '普罗韦尔切利',
    startYear: 1919,
    endYear: 1923,
    startSeason: '1919-20',
    endSeason: '1922-23',
    appearances: 85,
    goals: 11,
    isRepresentative: false,
    isLegend: false,
    note: `85场11球按用户资料录入，可核实为联赛口径，尚未确认全部正式比赛总数。成年队首季1919-20、末季1922-23；1923年开始为尤文效力，注册争议至1924年解决，不据此将普罗韦尔切利出场赛季延至1923-24。来源：${wiki}`
  },
  {
    uid: '1139',
    name: '尤文图斯',
    startYear: 1923,
    endYear: 1936,
    startSeason: '1923-24',
    endSeason: '1935-36',
    appearances: 366,
    goals: 19,
    isRepresentative: true,
    isLegend: true,
    note: `366场19球采用用户资料及尤文官方名人堂总统计，不混用联赛338场15球。首末效力赛季1923-24至1935-36已核实。来源：https://halloffame.juventus.com/en/hall-of-fame/virginio-rosetta ；${wiki}`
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
    // His UID is still "-"; use the inspected entity ID with name/country guards.
    const player = await tx.player.findUniqueOrThrow({
      where: { id: playerId },
      include: snapshotInclude
    });
    assert.equal(player.chineseName, '维尔吉尼奥·罗塞塔');
    assert.equal(player.englishName, 'Virginio Rosetta');
    assert.equal(player.primaryRole, 'DR');
    const countries = await tx.country.findMany({ where: { uid: '776', name: '意大利' } });
    assert.equal(countries.length, 1);
    const country = countries[0];
    assert.equal(player.countryId, country.id);
    const clubs = await tx.club.findMany({
      where: { uid: { in: clubSeeds.map((seed) => seed.uid) } }
    });
    const clubCareers = clubSeeds.map((seed, index) => {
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
        isRepresentative: seed.isRepresentative,
        isLegend: seed.isLegend,
        sortOrder: index + 1,
        remark: `2026-12-10按用户确认录入球员经历；助攻未提供留空。${seed.note}`
      };
    });
    const seeds = [
      ...clubCareers,
      {
        careerType: PlayerCareerType.COUNTRY,
        clubId: null,
        countryId: country.id,
        startYear: 1920,
        endYear: 1934,
        startSeason: '1920',
        endSeason: '1934',
        appearances: 52,
        goals: 0,
        isRepresentative: false,
        isLegend: false,
        sortOrder: 3,
        remark:
          '2026-12-10按用户确认录入意大利成年国家队52场0球；首秀1920-08-31对挪威，末场1934-05-27对美国。奥运成年国家队出场包含在内，不另建国奥经历，不重复累计；助攻未提供留空。来源：https://www.rsssf.org/miscellaneous/rosetta-intl.html'
      }
    ].map((seed) => ({
      ...seed,
      assists: null,
      goalsConceded: null,
      cleanSheets: null,
      position: player.primaryRole,
      positionGroup: null,
      showInProfile: true,
      isLoan: false
    }));
    const expected = seeds.map((data) => {
      const matches = player.careers.filter(
        (row) =>
          row.careerType === data.careerType &&
          row.clubId === data.clubId &&
          row.countryId === data.countryId &&
          row.startYear === data.startYear &&
          row.endYear === data.endYear
      );
      assert.ok(matches.length <= 1, '同一效力段不得重复');
      return { data, existing: matches[0] };
    });
    const matchedIds = new Set(expected.flatMap(({ existing }) => (existing ? [existing.id] : [])));
    assert.ok(
      player.careers.every((row) => matchedIds.has(row.id)),
      '发现清单外经历，停止'
    );
    for (const { data, existing } of expected) {
      const differs =
        !existing ||
        Object.entries(data).some(
          ([key, value]) => existing[key as keyof typeof existing] !== value
        );
      if (verifyOnly) assert.ok(!differs, '经历回读不一致');
      else if (!validateOnly && differs) {
        if (existing) await tx.playerCareer.update({ where: { id: existing.id }, data });
        else await tx.playerCareer.create({ data: { playerId, ...data } });
      }
    }
    const initial = clubs.find((club) => club.uid === '2218');
    const representative = clubs.find((club) => club.uid === '1139');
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
    if (verifyOnly) assert.ok(!differs, '球员球队关联回读不一致');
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
    }
    assert.deepEqual(
      { ...after, careers: player.careers, updatedAt: player.updatedAt },
      { ...player, ...(!validateOnly ? playerData : {}) },
      '经历与指定球队关联之外的资料、PA和荣誉不得改变'
    );
    console.log(
      `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：罗塞塔两段俱乐部经历及意大利52场0球。`
    );
  });
  if (validateOnly) return;
  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.careers.length, 3);
  assert.equal(detail.careers.filter((career) => career.isLegend).length, 1);
  assert.equal(detail.careers.filter((career) => career.isRepresentative).length, 1);
  assert.equal(detail.representativeClubCareer?.club?.uid, '1139');
  const clubsService = new ClubsService(prisma, new CatalogStatsService(prisma));
  for (const seed of clubSeeds) {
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
