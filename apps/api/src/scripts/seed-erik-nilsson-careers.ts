import assert from 'node:assert/strict';
import { PlayerCareerType } from '@prisma/client';
import { ClubsService } from '../clubs/clubs.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import { CountriesService } from '../countries/countries.service.js';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf2gjrw00ibknqcr5fyzoze';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
const source = 'https://en.wikipedia.org/wiki/Erik_Nilsson';
const seasonsSource = 'https://www.national-football-teams.com/player/18434/Erik_Nilsson.html';
const olympicSource = 'https://olympicteamsweden.se/idrottare/idrottare/e/erik-nilsson.html';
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
  const before = await prisma.player.findUniqueOrThrow({
    where: { id: playerId },
    include: snapshotInclude
  });
  assert.equal(before.uid, '9000000005');
  assert.equal(before.chineseName, '埃里克·尼尔森');
  assert.equal(before.englishName, 'Erik Nilsson');
  const clubs = await prisma.club.findMany({ where: { uid: '1816', name: '马尔默' } });
  const countries = await prisma.country.findMany({ where: { uid: '797', name: '瑞典' } });
  assert.equal(clubs.length, 1);
  assert.equal(countries.length, 1);
  const club = clubs[0];
  const country = countries[0];
  assert.equal(club.countryId, country.id);
  const seeds = [
    {
      careerType: PlayerCareerType.CLUB,
      clubId: club.id,
      countryId: null,
      startYear: 1934,
      endYear: 1953,
      startSeason: '1934-35',
      endSeason: '1952-53',
      appearances: 326,
      goals: 2,
      isRepresentative: true,
      isLegend: true,
      sortOrder: 1,
      remark:
        `2026-12-17按用户确认清单采用马尔默1934-1953、326场2球，英文人物页标注国内联赛口径，不称各项正式赛事总数。${source}；` +
        `瑞典奥委会记顶级联赛320场1球，差额未核清，不推定为乙级或杯赛。${olympicSource}；` +
        `赛季表从1934-35登记，但早期逐季出场缺失，起始赛季按该登记和用户采用的1934年填写，不能声称已核首秀日期。1952-53明确22场0球，1953-54列名但联赛0场，不扩为有联赛出场的赛季；末季采用1952-53，未声称已排除1953年夏秋杯赛出场。${seasonsSource}。助攻未知留空，不补0。`
    },
    {
      careerType: PlayerCareerType.COUNTRY,
      clubId: null,
      countryId: country.id,
      startYear: 1938,
      endYear: 1952,
      startSeason: '1938',
      endSeason: '1952',
      appearances: 57,
      goals: 0,
      isRepresentative: false,
      isLegend: false,
      sortOrder: 2,
      remark: `2026-12-17按用户确认采用瑞典成年国家队1938-1952、57场0球，瑞典奥委会及NFT口径一致。1938-06-19世界杯季军赛对巴西完成首秀；1948及1952奥运经历属于当时成年队，不重复拆建现代国奥经历。${olympicSource}；${seasonsSource}。助攻未知留空，不采用网站默认0。`
    }
  ].map((row) => ({
    ...row,
    nationalTeamLevel: 'SENIOR' as const,
    assists: null,
    cleanSheets: null,
    goalsConceded: null,
    position: 'DL',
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
      assert.ok(matches.length <= 1, '同队经历不得重复');
      const existing = matches[0];
      if (existing)
        for (const [key, value] of Object.entries(data))
          assert.equal(existing[key as keyof typeof existing], value, '不覆盖人工修改经历');
      if (verifyOnly) assert.ok(existing, '经历尚未录入');
      return { data, existing };
    });
    assert.equal(before.careers.length, prepared.filter((row) => row.existing).length);
    let count = 0;
    if (!validateOnly) {
      for (const { data, existing } of prepared)
        if (!existing && !verifyOnly) {
          await tx.playerCareer.create({ data: { playerId, ...data } });
          count += 1;
        }
      const differs = Object.entries(playerData).some(
        ([key, value]) => before[key as keyof typeof playerData] !== value
      );
      if (verifyOnly) assert.ok(!differs, '球队关联不一致');
      else if (differs) await tx.player.update({ where: { id: playerId }, data: playerData });
    }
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
      '只增加经历及所需球队关联，不改基础资料、国籍、荣誉、PA'
    );
    return count;
  });
  if (!validateOnly) {
    const detail = await new PlayersService(prisma).findOne(playerId);
    assert.equal(detail.careers.length, 2);
    assert.equal(detail.representativeClubCareer?.club?.uid, '1816');
    assert.equal(detail.initialClubRef?.uid, '1816');
    assert.deepEqual(
      detail.careers.filter((row) => row.isLegend).map((row) => row.clubId),
      [club.id]
    );
    assert.deepEqual(detail.profileClubNames, ['马尔默']);
    const stats = new CatalogStatsService(prisma);
    const team = await new ClubsService(prisma, stats).findOne(club.id);
    const nation = await new CountriesService(prisma, stats).findOne(country.uid);
    for (const [timeline, seed] of [
      [team.careerTimeline.flatMap((group) => group.items), seeds[0]],
      [nation.careerTimeline.flatMap((group) => group.items), seeds[1]]
    ] as const) {
      const rows = timeline.filter((row) => row.player.id === playerId);
      assert.equal(rows.length, 1, '球队时间线须唯一包含球员');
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
      if (seed.careerType === PlayerCareerType.CLUB) {
        assert.ok('isLegend' in rows[0]);
        assert.equal(rows[0].isLegend, seed.isLegend);
      }
    }
    assert.equal(detail.pa, before.pa);
  }
  console.log(
    JSON.stringify(
      {
        mode: validateOnly ? '预检' : verifyOnly ? '回读' : '录入',
        created,
        club: '马尔默1934-1953，326/2，赛季1934-35至1952-53，传奇及代表',
        country: '瑞典成年队1938-1952，57/0',
        pa: before.pa
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
