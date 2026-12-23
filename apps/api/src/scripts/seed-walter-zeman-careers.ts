import assert from 'node:assert/strict';
import { NationalTeamLevel, PlayerCareerType } from '@prisma/client';
import { ClubsService } from '../clubs/clubs.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import { CountriesService } from '../countries/countries.service.js';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbp00amknm1l3lgxvhy';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));

const rapidSource = 'https://rapidarchiv.at/player-detail.php?id=1491';
const wikiSource = 'https://en.wikipedia.org/wiki/Walter_Zeman';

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
  const before = await prisma.player.findUniqueOrThrow({
    where: { id: playerId },
    include: snapshotInclude
  });
  assert.equal(before.uid, '41010515');
  assert.equal(before.chineseName, '沃尔特·泽曼');
  assert.equal(before.englishName, 'Walter Zeman');
  assert.equal(before.primaryRole, 'GK');

  const club = await prisma.club.findFirstOrThrow({ where: { uid: '155', name: '维也纳快速' } });
  const country = await prisma.country.findFirstOrThrow({ where: { uid: '755', name: '奥地利' } });
  assert.equal(club.countryId, country.id);

  const seeds = [
    {
      careerType: PlayerCareerType.CLUB,
      clubId: club.id,
      countryId: null,
      startYear: 1945,
      endYear: 1961,
      startSeason: '1945-46',
      endSeason: '1960-61',
      appearances: 259,
      goals: 0,
      isLegend: true,
      isRepresentative: true,
      sortOrder: 1,
      remark: `按用户确认录入维也纳快速259场0球；官方档案逐季统计为联赛235场、其他正式比赛24场，合计259场。首场为1945-09-02，末场为1960-09-28，分别对应1945-46至1960-61赛季。失球和零封暂无可靠统计，留空。来源：${rapidSource}；${wikiSource}`
    },
    {
      careerType: PlayerCareerType.COUNTRY,
      clubId: null,
      countryId: country.id,
      startYear: 1945,
      endYear: 1960,
      startSeason: '1945',
      endSeason: '1960',
      appearances: 41,
      goals: 0,
      isLegend: false,
      isRepresentative: false,
      sortOrder: 2,
      remark: `按用户确认录入奥地利成年国家队1945-1960年41场0球。使用自然年，不混入青年队或其他代表队；失球和零封暂无可靠统计，留空。来源：${rapidSource}；${wikiSource}`
    }
  ].map((row) => ({
    ...row,
    nationalTeamLevel: NationalTeamLevel.SENIOR,
    assists: null,
    cleanSheets: null,
    goalsConceded: null,
    position: 'GK',
    positionGroup: null,
    showInProfile: true,
    showInClubProfile: true,
    isLoan: false
  }));

  const playerData = {
    clubId: club.id,
    clubUid: club.uid,
    primaryClub: club.name,
    initialClubId: club.id,
    initialClub: club.name
  };

  const created = await prisma.$transaction(async (tx) => {
    assert.deepEqual(
      await tx.player.findUniqueOrThrow({ where: { id: playerId }, include: snapshotInclude }),
      before,
      '数据已变化，停止以免覆盖人工维护'
    );
    const prepared = seeds.map((data) => {
      const matches = before.careers.filter(
        (row) =>
          row.careerType === data.careerType &&
          row.clubId === data.clubId &&
          row.countryId === data.countryId
      );
      assert.ok(matches.length <= 1, '同一效力段不得重复');
      const existing = matches[0];
      if (existing)
        for (const [key, value] of Object.entries(data))
          assert.equal(existing[key as keyof typeof existing], value, `不覆盖人工经历：${key}`);
      if (verifyOnly) assert.ok(existing, '经历尚未录入');
      return { data, existing };
    });
    assert.equal(before.careers.length, prepared.filter((row) => row.existing).length);
    let count = 0;
    if (!validateOnly && !verifyOnly)
      for (const { data, existing } of prepared)
        if (!existing) {
          await tx.playerCareer.create({ data: { playerId, ...data } });
          count += 1;
        }
    const differs = Object.entries(playerData).some(
      ([key, value]) => before[key as keyof typeof before] !== value
    );
    if (verifyOnly) assert.ok(!differs, '球队关联不一致');
    else if (!validateOnly && differs)
      await tx.player.update({ where: { id: playerId }, data: playerData });
    const after = await tx.player.findUniqueOrThrow({
      where: { id: playerId },
      include: snapshotInclude
    });
    assert.equal(after.careers.length, before.careers.length + count);
    for (const row of before.careers)
      assert.deepEqual(
        after.careers.find((item) => item.id === row.id),
        row
      );
    assert.deepEqual(
      { ...after, careers: before.careers, updatedAt: before.updatedAt },
      { ...before, ...(!validateOnly ? playerData : {}) },
      '只增加经历及球队关联，不改基础资料、国籍、荣誉或PA'
    );
    return count;
  });

  if (!validateOnly) {
    const service = new PlayersService(prisma);
    const detail = await service.findOne(playerId);
    assert.equal(detail.careers.length, 2);
    assert.equal(detail.representativeClubCareer?.club?.uid, '155');
    assert.equal(detail.initialClubRef?.uid, '155');
    assert.deepEqual(detail.profileClubNames, ['维也纳快速']);
    assert.equal(detail.pa, before.pa);

    const stats = new CatalogStatsService(prisma);
    const clubDetail = await new ClubsService(prisma, stats).findOne(club.uid);
    const clubLines = clubDetail.careerTimeline
      .flatMap((group) => group.items)
      .filter((row) => row.player.id === playerId);
    assert.equal(clubLines.length, 1);
    assert.deepEqual(clubLines[0].careerPeriods, [
      { startYear: 1945, endYear: 1961, startSeason: '1945-46', endSeason: '1960-61' }
    ]);
    assert.equal(clubLines[0].appearances, 259);
    assert.equal(clubLines[0].goals, 0);

    const countryDetail = await new CountriesService(prisma, stats).findOne(country.uid);
    const countryLines = countryDetail.careerTimeline
      .flatMap((group) => group.items)
      .filter((row) => row.player.id === playerId);
    assert.equal(countryLines.length, 1);
    assert.deepEqual(countryLines[0].careerPeriods, [
      { startYear: 1945, endYear: 1960, startSeason: '1945', endSeason: '1960' }
    ]);
    assert.equal(countryLines[0].appearances, 41);
    assert.equal(countryLines[0].goals, 0);
    console.log('维也纳快速时间线回读通过：1945-46至1960-61，259场0球，传奇及代表。');
    console.log('奥地利国家队时间线回读通过：1945至1960，41场0球。');
  }
  console.log(
    `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：1段俱乐部、1段国家队，新增${created}条。`
  );
}

void runSeed(prisma, main);
