import assert from 'node:assert/strict';
import { PlayerCareerType } from '@prisma/client';
import { ClubsService } from '../clubs/clubs.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import { PrismaService } from '../database/prisma.service.js';
import { findInitialClubCareer } from '../players/initial-club.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const uid = '403445';
const fff = 'https://www.fff.fr/equipe-nationale/joueur/9778-giresse-alain/fiche.html';
const wiki = 'https://en.wikipedia.org/wiki/Alain_Giresse#Career_statistics';
const bordeaux =
  'https://www.girondins.com/fr/news/32341/alain-giresse-notre-joueur-historique-fete-ses-69-ans';
const clubSeeds = [
  {
    uid: '851',
    name: '波尔多',
    startYear: 1970,
    endYear: 1986,
    startSeason: '1970-71',
    endSeason: '1985-86',
    appearances: 592,
    goals: 182,
    isRepresentative: true,
    isLegend: true,
    note: `用户确认采用俱乐部官网592场182球，替代原整理594场180球。官网2021-08-02文章明确列出592场182球；英文维基逐季表合计592场180球，保留来源差异，不臆测差异原因。俱乐部跨赛事合计，不是联赛数据；助攻未提供，留空。来源：${bordeaux}`
  },
  {
    uid: '866',
    name: '马赛',
    startYear: 1986,
    endYear: 1988,
    startSeason: '1986-87',
    endSeason: '1987-88',
    appearances: 83,
    goals: 8,
    isRepresentative: false,
    isLegend: false,
    note: `用户确认83场8球，与波尔多官网回顾及英文维基逐季表一致。为跨赛事合计，不是联赛67场5球；助攻未提供，留空。来源：${bordeaux}`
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
  const playerId = await prisma.$transaction(async (tx) => {
    const players = await tx.player.findMany({ where: { uid }, include: snapshotInclude });
    assert.equal(players.length, 1, '吉雷瑟UID必须唯一');
    const player = players[0];
    assert.equal(player.chineseName, '阿兰·吉雷瑟');
    assert.equal(player.englishName, 'Alain Giresse');
    const countries = await tx.country.findMany({ where: { uid: '769', name: '法国' } });
    assert.equal(countries.length, 1);
    const country = countries[0];
    assert.equal(player.countryId, country.id);
    const clubs = await tx.club.findMany({ where: { uid: { in: clubSeeds.map((s) => s.uid) } } });
    const careers = clubSeeds.map((seed, index) => {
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
        assists: null,
        isRepresentative: seed.isRepresentative,
        isLegend: seed.isLegend,
        sortOrder: index + 1,
        remark: `2026-12-09按用户确认录入。${seed.note}法国足协列明效力月份，逐季表确认首末出场赛季；赛季边界与统计数字分别核验。来源：${fff} ；${wiki}`
      };
    });
    const seeds = [
      ...careers,
      {
        careerType: PlayerCareerType.COUNTRY,
        clubId: null,
        countryId: country.id,
        startYear: 1974,
        endYear: 1986,
        startSeason: '1974',
        endSeason: '1986',
        appearances: 47,
        goals: 6,
        assists: 8,
        isRepresentative: false,
        isLegend: false,
        sortOrder: 3,
        remark: `法国成年国家队，2026-12-09按用户确认录入47场6球8助攻。法国足协确认47场6球，首秀1974-09-07对波兰，末场1986-06-25对西德。8助攻为用户原始资料，未独立核实；National Football Teams目前仅列2次且逐场记录不完整，不用该数覆盖用户资料。只录成年队，不混入青年队或执教经历。来源：${fff} ；https://www.national-football-teams.com/player/17444/Alain_Giresse.html`
      }
    ].map((seed) => ({
      ...seed,
      position: player.primaryRole,
      positionGroup: null,
      goalsConceded: null,
      cleanSheets: null,
      showInProfile: true,
      isLoan: false
    }));
    const matchingIds = new Set<string>();
    let created = 0;
    for (const data of seeds) {
      const matches = player.careers.filter(
        (career) =>
          career.careerType === data.careerType &&
          career.clubId === data.clubId &&
          career.countryId === data.countryId &&
          career.startYear === data.startYear &&
          career.endYear === data.endYear
      );
      assert.ok(matches.length <= 1, '同一效力段不得重复');
      const existing = matches[0];
      if (existing) {
        matchingIds.add(existing.id);
        for (const key of Object.keys(data) as Array<keyof typeof data>) {
          assert.equal(existing[key], data[key], `已有经历字段冲突，保留人工记录：${key}`);
        }
      } else if (verifyOnly) assert.fail(`经历尚未录入：${data.startYear}-${data.endYear}`);
      else if (!validateOnly) {
        await tx.playerCareer.create({ data: { playerId: player.id, ...data } });
        created += 1;
      }
    }
    assert.ok(
      player.careers.every((career) => matchingIds.has(career.id)),
      '发现清单外经历，停止'
    );
    const initial = findInitialClubCareer(careers);
    assert.ok(initial);
    const representative = clubs.find((club) => club.uid === '851');
    assert.ok(representative);
    const playerData = {
      initialClubId: initial.clubId,
      initialClub: representative.name,
      clubId: representative.id,
      clubUid: representative.uid,
      primaryClub: representative.name
    };
    if (verifyOnly) {
      for (const key of Object.keys(playerData) as Array<keyof typeof playerData>)
        assert.equal(player[key], playerData[key]);
    } else if (
      !validateOnly &&
      Object.entries(playerData).some(
        ([key, value]) => player[key as keyof typeof player] !== value
      )
    ) {
      await tx.player.update({ where: { id: player.id }, data: playerData });
    }
    const after = await tx.player.findUniqueOrThrow({
      where: { id: player.id },
      include: snapshotInclude
    });
    assert.equal(after.careers.length, player.careers.length + created);
    assert.deepEqual(
      { ...after, careers: player.careers, updatedAt: player.updatedAt },
      { ...player, ...(!validateOnly ? playerData : {}) },
      '除指定球队关联与经历外，PA、奖杯、奖项、成就和其他资料不得改变'
    );
    console.log(
      `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：新增${created}段经历。`
    );
    return player.id;
  });
  if (validateOnly) return;
  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.careers.length, 3);
  assert.equal(detail.careers.filter((career) => career.isLegend).length, 1);
  assert.equal(detail.representativeClubCareer?.club?.uid, '851');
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
