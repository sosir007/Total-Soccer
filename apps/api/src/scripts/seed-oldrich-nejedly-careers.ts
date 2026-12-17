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
const source = 'https://en.wikipedia.org/wiki/Old%C5%99ich_Nejedl%C3%BD';
const clubSeeds = [
  {
    uid: '25054603',
    name: '拉科夫尼克',
    startYear: 1926,
    endYear: 1931,
    startSeason: '1926-27',
    endSeason: '1930-31',
    appearances: null,
    goals: null,
    isLegend: false,
    isRepresentative: false,
    note: '按用户确认采用1926-1931；英文维基1926加盟，捷克文维基1928加盟，起始年仍有来源分歧。赛季范围按本次采用年份整季登记为1926-27至1930-31，不声称各季出场均有独立证据；1931年6月已转会斯巴达。出场和进球未知留空。'
  },
  {
    uid: '476',
    name: '布拉格斯巴达',
    startYear: 1931,
    endYear: 1941,
    startSeason: '1931-32',
    endSeason: '1940-41',
    appearances: 187,
    goals: 162,
    isLegend: true,
    isRepresentative: true,
    note: '187场162球为顶级联赛口径，不是全部正式比赛。斯巴达官方415场388球包含更广比赛范围，本次不替换。首末联赛赛季1931-32至1940-41由NFT赛季列表确认；1931年6月8日首次身披斯巴达球衣是对拉科夫尼克的友谊赛，不将1930-31推为本次联赛开始赛季。官方来源：https://sparta.cz/cs/novinky/43849-pojmenoval-bych-ho-nejedlini；赛季来源：https://www.national-football-teams.com/player/20157/Oldrich_Nejedly.html'
  },
  {
    uid: '25054603',
    name: '拉科夫尼克',
    startYear: 1941,
    endYear: 1950,
    startSeason: '1941-42',
    endSeason: '1949-50',
    appearances: 38,
    goals: 18,
    isLegend: false,
    isRepresentative: false,
    note: '按用户确认采用1941-1950、38场18球。38/18仅为后期顶级联赛部分，不是两次效力合计或九年全部比赛。1941-42已有球队赛季记录；结束赛季1949-50按用户采用的1950结束年整季登记，未独立确认末次出场，且不代表捷克斯洛伐克当时顶级联赛仍是跨年赛制。保留范围口径，不拆造逐季数据。'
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
    const matches = await tx.player.findMany({
      where: { uid: '9000000003', englishName: 'Oldřich Nejedlý' },
      include: snapshotInclude
    });
    assert.equal(matches.length, 1, '球员必须唯一匹配');
    const before = matches[0];
    const clubs = await tx.club.findMany({
      where: { uid: { in: ['476', '25054603'] } }
    });
    for (const seed of clubSeeds) {
      const matchingClubs = clubs.filter((club) => club.uid === seed.uid);
      assert.equal(matchingClubs.length, 1, `${seed.name}必须唯一匹配`);
      assert.equal(matchingClubs[0].name, seed.name);
    }
    const countries = await tx.country.findMany({
      where: { uid: '585', name: '捷克斯洛伐克', isHistorical: true }
    });
    assert.equal(countries.length, 1, '捷克斯洛伐克必须唯一匹配');
    const seeds = [
      ...clubSeeds.map((seed, index) => ({
        careerType: PlayerCareerType.CLUB,
        clubId: clubs.find((club) => club.uid === seed.uid)!.id,
        countryId: null,
        startYear: seed.startYear,
        endYear: seed.endYear,
        startSeason: seed.startSeason,
        endSeason: seed.endSeason,
        appearances: seed.appearances,
        goals: seed.goals,
        isLegend: seed.isLegend,
        isRepresentative: seed.isRepresentative,
        sortOrder: index + 1,
        remark: `2026-12-16按用户确认清单录入。${seed.note}来源：${source}`
      })),
      {
        careerType: PlayerCareerType.COUNTRY,
        clubId: null,
        countryId: countries[0].id,
        startYear: 1931,
        endYear: 1939,
        startSeason: '1931',
        endSeason: '1939',
        appearances: 44,
        goals: 29,
        isLegend: false,
        isRepresentative: false,
        sortOrder: 4,
        remark:
          '2026-12-16按用户确认沿用1931-1939、44场29球，为捷克足协合并统计口径，包含1939年8月27日代表波希米亚和摩拉维亚7比3胜南斯拉夫的1场1球，不重复另建该场经历。首次代表国家队为1931年6月14日对波兰。来源：https://www.fotbal.cz/repre/hrac/hraci/29265；https://www.fotbal.cz/repre/zapasy/zapas/2299'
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
      showInClubProfile: true,
      isLoan: false
    }));
    const prepared = seeds.map((data) => {
      const existing = before.careers.filter(
        (row) =>
          row.careerType === data.careerType &&
          row.clubId === data.clubId &&
          row.countryId === data.countryId &&
          row.startYear === data.startYear &&
          row.endYear === data.endYear
      );
      assert.ok(existing.length <= 1, '同一效力时段不得重复');
      if (existing[0])
        for (const [key, value] of Object.entries(data))
          assert.equal(existing[0][key as keyof typeof data], value, '不覆盖已修改经历');
      return { data, existing: existing[0] };
    });
    assert.equal(before.careers.length, prepared.filter((row) => row.existing).length);
    const sparta = clubs.find((club) => club.uid === '476')!;
    const rakovnik = clubs.find((club) => club.uid === '25054603')!;
    const playerData = {
      clubId: sparta.id,
      clubUid: sparta.uid,
      primaryClub: sparta.name,
      initialClubId: rakovnik.id,
      initialClub: rakovnik.name
    };
    if (!validateOnly) {
      for (const { data, existing } of prepared) {
        if (verifyOnly) assert.ok(existing, '经历缺失');
        else if (!existing)
          await tx.playerCareer.create({ data: { playerId: before.id, ...data } });
      }
      const differs = Object.entries(playerData).some(
        ([key, value]) => before[key as keyof typeof playerData] !== value
      );
      if (verifyOnly) assert.ok(!differs, '球队关联不一致');
      else if (differs) await tx.player.update({ where: { id: before.id }, data: playerData });
    }
    const after = await tx.player.findUniqueOrThrow({
      where: { id: before.id },
      include: snapshotInclude
    });
    if (!validateOnly) assert.equal(after.careers.length, 4);
    assert.deepEqual(
      { ...after, careers: before.careers, updatedAt: before.updatedAt },
      { ...before, ...(!validateOnly ? playerData : {}) },
      '仅修改经历与球队关联，不修改基础资料、PA、国籍或荣誉'
    );
    console.log(
      `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：三段俱乐部、一段国家队。`
    );
    return before.id;
  });
  if (validateOnly) return;
  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.careers.length, 4);
  assert.equal(detail.representativeClubCareer?.club?.uid, '476');
  assert.equal(detail.initialClubRef?.uid, '25054603');
  assert.deepEqual(detail.profileClubNames, ['拉科夫尼克', '布拉格斯巴达']);
  assert.deepEqual(
    detail.careers.filter((row) => row.isLegend).map((row) => row.club?.uid),
    ['476']
  );
  const service = new ClubsService(prisma, new CatalogStatsService(prisma));
  for (const uid of ['476', '25054603']) {
    const club = await service.findOne(uid);
    const lines = club.careerTimeline
      .flatMap((group) => group.items)
      .filter((line) => line.player.id === playerId);
    assert.ok(lines.length > 0, '俱乐部时间线缺少球员');
    const periods = clubSeeds
      .filter((seed) => seed.uid === uid)
      .map(({ startYear, endYear, startSeason, endSeason }) => ({
        startYear,
        endYear,
        startSeason,
        endSeason
      }));
    for (const line of lines) assert.deepEqual(line.careerPeriods, periods);
    console.log(`${club.name}时间线回读通过：${JSON.stringify(periods)}`);
  }
}

void runSeed(prisma, main);
