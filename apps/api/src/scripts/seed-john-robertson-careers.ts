import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { ClubsService } from '../clubs/clubs.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hc400b2knm13mjdti6p';
const verifyOnly = process.argv.includes('--verify-only');
const spells = [
  ['692', '诺丁汉森林', 1970, 1983, '1970-71', '1982-83', 502, 95],
  ['645', '德比郡', 1983, 1985, '1983-84', '1984-85', 85, 4],
  ['692', '诺丁汉森林', 1985, 1986, '1985-86', '1985-86', 12, 0]
] as const;
// 后期科尔比镇、斯坦福和格兰瑟姆镇有文字经历依据，但完整年份与统计未明，
// 本轮按用户确认范围仅录下列三段职业俱乐部经历及成年国家队，不填造0场。
const include = {
  careers: { orderBy: { sortOrder: 'asc' as const } },
  teamHonors: true,
  awardRecipients: true,
  honors: true,
  paEvaluation: true,
  paAdjustmentEntries: true
};

async function main() {
  await prisma.$transaction(
    async (tx) => {
      const before = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.equal(before.uid, '41060410');
      assert.equal(before.englishName, 'John Robertson');
      assert.ok(before.careers.length === 0 || before.careers.length === 4);
      const clubs = await tx.club.findMany({ where: { uid: { in: spells.map((s) => s[0]) } } });
      const common = {
        playerId,
        position: 'AML',
        nationalTeamLevel: 'SENIOR' as const,
        cleanSheets: null,
        goalsConceded: null,
        assists: null,
        showInProfile: true,
        showInClubProfile: true,
        isLoan: false
      };
      const rows = spells.map(
        ([uid, name, startYear, endYear, startSeason, endSeason, appearances, goals], index) => {
          const matches = clubs.filter((c) => c.uid === uid && c.name === name);
          assert.equal(matches.length, 1, name);
          return {
            ...common,
            careerType: 'CLUB' as const,
            clubId: matches[0].id,
            countryId: null,
            startYear,
            endYear,
            startSeason,
            endSeason,
            appearances,
            goals,
            isLegend: uid === '692',
            isRepresentative: uid === '692' && index === 0,
            sortOrder: index + 1,
            remark:
              uid === '692'
                ? '用户确认采用全部正式比赛口径：第一段502场95球，第二段12场0球，合计514场95球；联赛分别386/61及11/0。维基分季表列此数据，The City Ground另列合计513/95和联赛398/61，存在统计差异，未断言差异来自某一场作废比赛。https://en.wikipedia.org/wiki/John_Robertson_(footballer,_born_1953)#Career_statistics https://www.thecityground.com/player.php?player_name=John%20Robertson 起止赛季按分季出场记录。'
                : '全部正式比赛85场4球：1983-84为37/2，1984-85为48/2；联赛72场3球。用户确认采用该口径，非72/0。https://en.wikipedia.org/wiki/John_Robertson_(footballer,_born_1953)#Career_statistics 助攻资料缺失留空。'
          };
        }
      );
      const country = await tx.country.findFirstOrThrow({
        where: { uid: '793', name: '苏格兰' }
      });
      const national = {
        ...common,
        careerType: 'COUNTRY' as const,
        clubId: null,
        countryId: country.id,
        startYear: 1978,
        endYear: 1983,
        startSeason: '1978',
        endSeason: '1983',
        appearances: 28,
        goals: 8,
        cleanSheets: null,
        goalsConceded: null,
        isLegend: false,
        isRepresentative: false,
        sortOrder: 4,
        remark:
          '苏格兰成年队1978–1983共28场8球；苏格兰足协确认总数及1978-05-13首秀，维基逐年表为1978 4/0、1979 5/2、1980 3/0、1981 7/4、1982 7/1、1983 2/1。不混入青年队。https://www.scottishfa.co.uk/en/teams/mens-team/john-n-robertson'
      };
      for (const data of [...rows, national]) {
        const existing = before.careers.find((c) => c.sortOrder === data.sortOrder);
        if (existing && existing.sortOrder === 3 && existing.isRepresentative && !verifyOnly) {
          assert.equal(existing.clubId, data.clubId);
          await tx.playerCareer.update({
            where: { id: existing.id },
            data: { isRepresentative: false }
          });
          existing.isRepresentative = false;
        }
        if (existing)
          for (const [key, value] of Object.entries(data))
            assert.deepEqual(existing[key as keyof typeof existing], value);
        else {
          assert.ok(!verifyOnly);
          await tx.playerCareer.create({ data });
        }
      }
      const representative = clubs.find((c) => c.uid === '692')!;
      const initial = clubs.find((c) => c.uid === '692')!;
      const patch = {
        clubId: representative.id,
        clubUid: representative.uid,
        primaryClub: representative.name,
        initialClubId: initial.id,
        initialClub: initial.name,
        clubs: '诺丁汉森林、德比郡'
      };
      if (!verifyOnly) await tx.player.update({ where: { id: playerId }, data: patch });
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.equal(after.careers.length, 4);
      assert.deepEqual(
        { ...after, careers: before.careers, updatedAt: before.updatedAt },
        { ...before, ...patch }
      );
    },
    { timeout: 30000 }
  );
  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.representativeClubCareer?.club?.uid, '692');
  assert.equal(detail.careers.filter((c) => c.isLegend).length, 2);
  assert.equal(detail.careers.filter((c) => c.isRepresentative).length, 1);
  const service = new ClubsService(prisma, new CatalogStatsService(prisma));
  for (const career of detail.careers.filter((c) => c.clubId)) {
    const club = await service.findOne(career.clubId!);
    const periods = club.careerTimeline
      .flatMap((g) => g.items)
      .filter((i) => i.player.id === playerId)
      .flatMap((i) => i.careerPeriods ?? []);
    const expected = detail.careers.filter((c) => c.clubId === career.clubId);
    assert.equal(periods.length, expected.length);
    for (const row of expected)
      assert.ok(
        periods.some(
          (period) => period.startSeason === row.startSeason && period.endSeason === row.endSeason
        )
      );
  }
  console.log(
    JSON.stringify(
      {
        mode: verifyOnly ? '回读' : '录入',
        careers: detail.careers.map((c) => ({
          team: c.club?.name ?? c.country?.name,
          seasons: [c.startSeason, c.endSeason],
          appearances: c.appearances,
          goals: c.goals,
          legend: c.isLegend,
          representative: c.isRepresentative
        })),
        verifiedClubTimelines: true,
        pa: detail.pa
      },
      null,
      2
    )
  );
}
void runSeed(prisma, main);
