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
assert.ok(!(validateOnly && verifyOnly));
const snapshotInclude = {
  careers: { orderBy: { id: 'asc' as const }, include: { club: true } },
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
      where: { uid: '41060321' },
      include: snapshotInclude
    });
    assert.equal(players.length, 1, '布雷默UID必须唯一');
    const before = players[0];
    assert.equal(before.chineseName, '安德烈亚斯·布雷默');
    assert.equal(before.englishName, 'Andreas Brehme');
    const clubs = await tx.club.findMany({
      where: { OR: [{ uid: '91200468' }, { name: '巴姆贝克' }] }
    });
    assert.equal(clubs.length, 1, '巴姆贝克UID和名称必须唯一匹配');
    const club = clubs[0];
    assert.equal(club.uid, '91200468');
    assert.equal(club.name, '巴姆贝克');
    assert.equal(club.country, '德国');
    assert.ok(await tx.position.findUnique({ where: { code: 'DC' } }));

    const matches = before.careers.filter((row) => row.clubId === club.id);
    assert.ok(matches.length <= 1, '巴姆贝克经历不得重复');
    const existing = matches[0];
    const data = {
      careerType: PlayerCareerType.CLUB,
      nationalTeamLevel: 'SENIOR' as const,
      clubId: club.id,
      countryId: null,
      startYear: 1978,
      endYear: 1980,
      startSeason: '1978-79',
      endSeason: '1979-80',
      appearances: 66,
      goals: 10,
      assists: null,
      cleanSheets: null,
      goalsConceded: null,
      position: 'DC',
      positionGroup: null,
      showInProfile: true,
      showInClubProfile: true,
      isLoan: false,
      isRepresentative: false,
      isLegend: false,
      sortOrder: 0,
      remark:
        '1978-1980年成年队经历，赛季1978-79至1979-80；66场10球为北部高级联赛（当时第三级别）口径，不标作全部正式赛事总数。1965-1978年为青训，不并入成年队统计；当时在父亲执教下踢自由人，位置按中后卫DC记录。助攻资料缺失，留空。来源：https://de.wikipedia.org/wiki/Andreas_Brehme；https://en.wikipedia.org/wiki/Andreas_Brehme；https://www.national-football-teams.com/player/14091/Andreas_Brehme.html'
    };
    if (existing) {
      for (const [key, value] of Object.entries(data)) {
        assert.equal(existing[key as keyof typeof existing], value, `不覆盖人工经历：${key}`);
      }
    }
    const otherCareers = before.careers.filter((row) => row.id !== existing?.id);
    assert.equal(otherCareers.length, 7, '原有七段经历必须保留');
    assert.equal(findInitialClubCareer(otherCareers)?.club?.name, '萨尔布吕肯');
    assert.equal(otherCareers.find((row) => row.isRepresentative)?.club?.name, '凯泽斯劳滕');
    const prospective = [...otherCareers, { ...data, club }];
    assert.equal(findInitialClubCareer(prospective)?.clubId, club.id);
    const historyNames = [
      ...new Set(
        prospective
          .filter((row) => row.careerType === 'CLUB' && row.showInClubProfile)
          .sort(
            (left, right) => left.startYear! - right.startYear! || left.sortOrder - right.sortOrder
          )
          .map((row) => row.club!.name)
      )
    ];
    const playerData = {
      initialClubId: club.id,
      initialClub: club.name,
      clubs: historyNames.join('、')
    };
    if (verifyOnly) {
      assert.ok(existing, '巴姆贝克经历尚未录入');
      for (const [key, value] of Object.entries(playerData)) {
        assert.equal(before[key as keyof typeof before], value, `球队关联不一致：${key}`);
      }
    } else if (!validateOnly) {
      if (!existing) {
        await tx.playerCareer.updateMany({
          where: { playerId: before.id },
          data: { sortOrder: { increment: 1 } }
        });
        await tx.playerCareer.create({ data: { playerId: before.id, ...data } });
      }
      if (
        Object.entries(playerData).some(
          ([key, value]) => before[key as keyof typeof before] !== value
        )
      ) {
        await tx.player.update({ where: { id: before.id }, data: playerData });
      }
    }
    const after = await tx.player.findUniqueOrThrow({
      where: { id: before.id },
      include: snapshotInclude
    });
    if (!validateOnly) {
      assert.equal(after.careers.length, 8);
      for (const previous of otherCareers) {
        const current = after.careers.find((row) => row.id === previous.id)!;
        assert.ok(current, '原经历ID必须保留');
        assert.equal(current.sortOrder, previous.sortOrder + (existing ? 0 : 1));
        assert.deepEqual(
          { ...current, sortOrder: previous.sortOrder, updatedAt: previous.updatedAt },
          previous,
          '原有经历只顺延排序，不更改统计、展示或标记'
        );
      }
    }
    assert.deepEqual(
      { ...after, careers: before.careers, updatedAt: before.updatedAt },
      { ...before, ...(!validateOnly ? playerData : {}) },
      '仅新增经历并同步初始球队和汇总，不修改其他资料、代表球队、荣誉或PA'
    );
    console.log(
      `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：巴姆贝克1978-1980，联赛66场10球，DC，助攻留空。`
    );
    return before.id;
  });
  if (validateOnly) return;
  const service = new PlayersService(prisma);
  const detail = await service.findOne(playerId);
  const list = await service.findAll({ keyword: '41060321' });
  const listed = list.items.find((row) => row.id === playerId);
  assert.ok(listed, '球员列表必须包含布雷默');
  assert.equal(detail.initialClubRef?.uid, '91200468');
  assert.equal(listed.initialClubRef?.uid, '91200468');
  assert.equal(detail.representativeClubCareer?.club?.uid, '945');
  assert.deepEqual(listed.profileClubNames, detail.profileClubNames);
  assert.equal(detail.profileClubNames[0], '巴姆贝克');
  assert.equal(detail.careers[0].club?.uid, '91200468');
  const club = await new ClubsService(prisma, new CatalogStatsService(prisma)).findOne('91200468');
  const timeline = club.careerTimeline
    .flatMap((group) => group.items)
    .filter((row) => row.player.id === playerId);
  assert.equal(timeline.length, 1);
  assert.equal(timeline[0].appearances, 66);
  assert.equal(timeline[0].goals, 10);
  assert.deepEqual(timeline[0].careerPeriods, [
    { startYear: 1978, endYear: 1980, startSeason: '1978-79', endSeason: '1979-80' }
  ]);
  console.log('球员列表、详情及巴姆贝克时间线回读通过；初始球队已同步，代表球队仍为凯泽斯劳滕。');
}

void runSeed(prisma, main);
