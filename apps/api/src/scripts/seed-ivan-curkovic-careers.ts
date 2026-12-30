import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { ClubsService } from '../clubs/clubs.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbz00awknm1rutgqo3a';
const verifyOnly = process.argv.includes('--verify-only');
const spells = [
  ['1300163', '莫斯塔尔维列兹', 1960, 1964, '1960-61', '1963-64', 87, null, null],
  ['1952', '贝尔格莱德游击', 1964, 1972, '1964-65', '1971-72', 201, null, null],
  ['828', '圣埃蒂安', 1972, 1981, '1972-73', '1980-81', 383, 145, 414]
] as const;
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
      assert.equal(before.uid, '41008952');
      assert.equal(before.englishName, 'Ivan Ćurković');
      assert.ok(before.careers.length === 0 || before.careers.length === 4);
      const clubs = await tx.club.findMany({ where: { uid: { in: spells.map((s) => s[0]) } } });
      const common = {
        playerId,
        position: 'GK',
        nationalTeamLevel: 'SENIOR' as const,
        goals: 0,
        assists: null,
        showInProfile: true,
        showInClubProfile: true,
        isLoan: false
      };
      const rows = spells.map(
        (
          [
            uid,
            name,
            startYear,
            endYear,
            startSeason,
            endSeason,
            appearances,
            cleanSheets,
            goalsConceded
          ],
          index
        ) => {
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
            cleanSheets,
            goalsConceded,
            isLegend: uid === '1952' || uid === '828',
            isRepresentative: uid === '828',
            sortOrder: index + 1,
            remark:
              uid === '828'
                ? 'https://www.asse-stats.com/ivan-curkovic 正式比赛383场、失414球、145次零封；分项为法甲303、法国杯47、欧冠23、联盟杯8、优胜者杯2场。不采用范围未统一的398/431/152。1980-81法甲仍出场3次，展示赛季截至1980-81。'
                : 'https://www.national-football-teams.com/player/20006/Ivan_Curkovic.html 按用户确认联赛统计，维列兹87场、游击201场，均0进球；不冒称全部正式比赛。起止赛季依据逐季出场表；未知助攻、零封、失球留空。'
          };
        }
      );
      const country = await tx.country.findFirstOrThrow({
        where: { uid: '586', name: '南斯拉夫' }
      });
      const national = {
        ...common,
        careerType: 'COUNTRY' as const,
        clubId: null,
        countryId: country.id,
        startYear: 1963,
        endYear: 1970,
        startSeason: '1963',
        endSeason: '1970',
        appearances: 19,
        cleanSheets: null,
        goalsConceded: null,
        isLegend: false,
        isRepresentative: false,
        sortOrder: 4,
        remark:
          '用户确认成年南斯拉夫1963–1970共19场0球，ASSE Stats人物档案列19次出场。NFT目前仅列5场，未逐场统一全部历史比赛，不以不完整记录覆盖19场。1971地中海运动会未核层级和资格，不并入本段。https://www.asse-stats.com/ivan-curkovic'
      };
      for (const data of [...rows, national]) {
        const existing = before.careers.find((c) => c.sortOrder === data.sortOrder);
        if (existing)
          for (const [key, value] of Object.entries(data))
            assert.deepEqual(existing[key as keyof typeof existing], value);
        else {
          assert.ok(!verifyOnly);
          await tx.playerCareer.create({ data });
        }
      }
      const representative = clubs.find((c) => c.uid === '828')!;
      const initial = clubs.find((c) => c.uid === '1300163')!;
      const patch = {
        clubId: representative.id,
        clubUid: representative.uid,
        primaryClub: representative.name,
        initialClubId: initial.id,
        initialClub: initial.name,
        clubs: '莫斯塔尔维列兹、贝尔格莱德游击、圣埃蒂安'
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
  assert.equal(detail.representativeClubCareer?.club?.uid, '828');
  assert.equal(detail.careers.filter((c) => c.isLegend).length, 2);
  const service = new ClubsService(prisma, new CatalogStatsService(prisma));
  for (const career of detail.careers.filter((c) => c.clubId)) {
    const club = await service.findOne(career.clubId!);
    const periods = club.careerTimeline
      .flatMap((g) => g.items)
      .filter((i) => i.player.id === playerId)
      .flatMap((i) => i.careerPeriods ?? []);
    assert.equal(periods.length, 1);
    assert.equal(periods[0].startSeason, career.startSeason);
    assert.equal(periods[0].endSeason, career.endSeason);
  }
  console.log(
    JSON.stringify(
      {
        mode: verifyOnly ? '回读' : '录入',
        careers: detail.careers.map((c) => ({
          team: c.club?.name ?? c.country?.name,
          seasons: [c.startSeason, c.endSeason],
          appearances: c.appearances,
          cleanSheets: c.cleanSheets,
          goalsConceded: c.goalsConceded,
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
