import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { ClubsService } from '../clubs/clubs.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import { runSeed } from './helpers/competition-seed.js';
import { MANUAL_CLUB_SEEDS } from './data/manual-club-seeds.js';
import { FRANCE_CUP_PATCHES } from './data/competition-results/club/domestic/france-cup.js';
import { FRANCE_LIGUE_2_PATCHES } from './data/competition-results/club/domestic/france-ligue-2.js';

const prisma = new PrismaService();
const apply = process.argv.includes('--apply');
const verify = process.argv.includes('--verify-only');
assert.ok(!(apply && verify));
// User-confirmed totals and assists. Unknown assists remain null.
// https://histoiredupsg.fr/patrick-mboma/
// https://data.j-league.or.jp/SFIX04/?player_id=2069
// https://it.wikipedia.org/wiki/Patrick_Mboma
const seeds = [
  ['855', '沙托鲁', 1992, 1994, '1992-93', '1993-94', 48, 22, null, true],
  ['868', '巴黎圣日耳曼', 1994, 1995, '1994-95', '1994-95', 13, 4, 2, false],
  ['844', '梅斯', 1995, 1996, '1995-96', '1995-96', 27, 6, 0, true],
  ['868', '巴黎圣日耳曼', 1996, 1997, '1996-97', '1996-97', 11, 2, 0, false],
  ['1186', '大阪钢巴', 1997, 1998, '1997', '1998', 40, 33, null, false],
  ['1114', '卡利亚里', 1998, 2000, '1998-99', '1999-2000', 46, 22, 5, false],
  ['1156', '帕尔马', 2000, 2002, '2000-01', '2001-02', 35, 7, 4, false],
  ['722', '桑德兰', 2002, 2002, '2001-02', '2001-02', 9, 1, 0, true],
  ['5341592', '的黎波里联合', 2002, 2003, '2002-03', '2002-03', 28, 12, null, false],
  ['1196', '东京绿茵', 2003, 2004, '2003', '2004', 46, 24, null, false],
  ['106844', '神户胜利船', 2004, 2005, '2004', '2005', 10, 2, 0, false]
] as const;

async function main() {
  const player = await prisma.player.findFirstOrThrow({
    where: { uid: '11103' },
    include: { careers: true }
  });
  assert.equal(player.englishName, 'Patrick Mboma');
  assert.equal(player.careers.length, verify ? 13 : 0, 'Do not overwrite existing careers');
  const patches = [...FRANCE_CUP_PATCHES, ...FRANCE_LIGUE_2_PATCHES].filter((p) =>
    p.standings.some((s) => s.clubName === '沙托鲁')
  );
  assert.equal(patches.length, 2);
  await prisma.$transaction(
    async (tx) => {
      for (const uid of ['855', '5341592']) {
        const seed = MANUAL_CLUB_SEEDS.find((s) => s.uid === uid)!;
        const matches = await tx.club.findMany({
          where: { OR: [{ uid }, { name: seed.name }, { englishName: seed.englishName }] }
        });
        assert.ok(matches.length <= 1);
        if (matches[0]) {
          assert.equal(matches[0].uid, uid);
          assert.equal(matches[0].name, seed.name);
        } else {
          assert.ok(!verify);
          const country = await tx.country.findFirstOrThrow({ where: { name: seed.countryName } });
          const federation = await tx.confederation.findFirstOrThrow({
            where: { code: seed.confederationCode }
          });
          if (apply)
            await tx.club.create({
              data: {
                importKey: `manual-club:${uid}`,
                uid,
                name: seed.name,
                englishName: seed.englishName,
                alias: seed.alias,
                externalUrl: seed.externalUrl,
                visibleInCatalog: true,
                countryId: country.id,
                country: country.name,
                countryUid: country.uid,
                federationId: federation.id,
                federation: federation.name
              }
            });
        }
      }
      const clubs = await tx.club.findMany({ where: { uid: { in: seeds.map((s) => s[0]) } } });
      if (!apply && !verify) {
        console.log(
          JSON.stringify({
            mode: 'preflight',
            seeds,
            honors: patches.map((p) => [p.competitionCode, p.name])
          })
        );
        return;
      }
      assert.equal(clubs.find((c) => c.uid === '5341592')?.alias, '的黎波里伊蒂哈德');
      const chateauroux = clubs.find((c) => c.uid === '855')!;
      for (const patch of patches) {
        const competition = await tx.competition.findUniqueOrThrow({
          where: { code: patch.competitionCode }
        });
        const edition = await tx.competitionEdition.findFirstOrThrow({
          where: { competitionId: competition.id, name: patch.name }
        });
        const standing = patch.standings.find((s) => s.clubName === '沙托鲁')!;
        const matches = await tx.competitionStanding.findMany({
          where: {
            editionId: edition.id,
            placement: standing.placement,
            standingOrder: standing.standingOrder ?? 0
          }
        });
        assert.ok(matches.length <= 1);
        if (matches[0]) assert.equal(matches[0].clubId, chateauroux.id);
        else {
          assert.ok(apply);
          await tx.competitionStanding.create({
            data: {
              editionId: edition.id,
              placement: standing.placement,
              standingOrder: standing.standingOrder ?? 0,
              clubId: chateauroux.id,
              remark: standing.remark
            }
          });
        }
        if (apply)
          await tx.competitionEdition.update({
            where: { id: edition.id },
            data: { remark: patch.remark }
          });
      }
      const common = {
        position: player.primaryRole,
        isLegend: false,
        showInProfile: true,
        showInClubProfile: true
      };
      const rows = seeds.map(
        (
          [
            uid,
            name,
            startYear,
            endYear,
            startSeason,
            endSeason,
            appearances,
            goals,
            assists,
            isLoan
          ],
          index
        ) => {
          const matches = clubs.filter((c) => c.uid === uid && c.name === name);
          assert.equal(matches.length, 1, name);
          return {
            ...common,
            careerType: 'CLUB' as const,
            nationalTeamLevel: 'SENIOR' as const,
            clubId: matches[0].id,
            countryId: null,
            startYear,
            endYear,
            startSeason,
            endSeason,
            appearances,
            goals,
            assists,
            isLoan,
            isRepresentative: uid === '1156',
            showInClubProfile: uid !== '722',
            sortOrder: index + 1,
            remark:
              '用户确认统计与助攻；未知助攻留空。沙托鲁48/22、的黎波里联合28/12仅确认联赛口径；其余为全赛事。日本按自然年，其余按跨年赛季；巴黎分两段，沙托鲁、梅斯、桑德兰为租借。https://it.wikipedia.org/wiki/Patrick_Mboma'
          };
        }
      );
      const nationalRows = [
        {
          ...common,
          careerType: 'COUNTRY' as const,
          nationalTeamLevel: 'SENIOR' as const,
          clubId: null,
          countryId: player.countryId,
          startYear: 1995,
          endYear: 2004,
          startSeason: '1995',
          endSeason: '2004',
          appearances: 55,
          goals: 33,
          assists: null,
          isLoan: false,
          isRepresentative: false,
          sortOrder: 12,
          remark:
            '采用RSSSF逐场记录55/33；英文维基57/33存在未解决差异。https://www.rsssf.org/miscellaneous/mboma-intlg.html'
        },
        {
          ...common,
          careerType: 'COUNTRY' as const,
          nationalTeamLevel: 'OLYMPIC' as const,
          clubId: null,
          countryId: player.countryId,
          startYear: 2000,
          endYear: 2000,
          startSeason: '2000',
          endSeason: '2000',
          appearances: 6,
          goals: 4,
          assists: null,
          isLoan: false,
          isRepresentative: false,
          sortOrder: 13,
          remark:
            '悉尼奥运会超龄球员，6场4球，与成年国家队分开。https://en.wikipedia.org/wiki/Patrick_Mboma'
        }
      ];
      for (const row of [...rows, ...nationalRows]) {
        if (verify) {
          const saved = player.careers.find((c) => c.sortOrder === row.sortOrder);
          assert.ok(saved);
          for (const [key, value] of Object.entries(row))
            assert.deepEqual(saved[key as keyof typeof saved], value, key);
        } else await tx.playerCareer.create({ data: { playerId: player.id, ...row } });
      }
      const parma = clubs.find((c) => c.uid === '1156')!;
      if (apply)
        await tx.player.update({
          where: { id: player.id },
          data: { clubId: parma.id, clubUid: parma.uid, primaryClub: parma.name }
        });
    },
    { timeout: 30000 }
  );
  if (apply || verify) {
    const detail = await new PlayersService(prisma).findOne(player.id);
    assert.equal(detail.careers.length, 13);
    assert.equal(detail.representativeClubCareer?.club?.uid, '1156');
    assert.equal(detail.careers.filter((c) => c.isLegend).length, 0);
    assert.equal(detail.careers.find((c) => c.club?.uid === '722')?.showInClubProfile, false);
    const clubService = new ClubsService(prisma, new CatalogStatsService(prisma));
    for (const clubId of new Set(detail.careers.filter((c) => c.clubId).map((c) => c.clubId!))) {
      const club = await clubService.findOne(clubId);
      const periods = club.careerTimeline
        .flatMap((g) => g.items)
        .filter((i) => i.player.id === player.id)
        .flatMap((i) => i.careerPeriods ?? []);
      const expected = detail.careers.filter((c) => c.clubId === clubId && c.showInClubProfile);
      assert.equal(periods.length, expected.length);
      for (const career of expected)
        assert.ok(
          periods.some(
            (p) => p.startSeason === career.startSeason && p.endSeason === career.endSeason
          )
        );
    }
    console.log(
      JSON.stringify(
        {
          name: detail.chineseName,
          careers: detail.careers.map((c) => ({
            team: c.club?.name ?? c.country?.name,
            level: c.nationalTeamLevel,
            seasons: [c.startSeason, c.endSeason],
            stats: [c.appearances, c.goals, c.assists],
            representative: c.isRepresentative,
            legend: c.isLegend,
            showInClubProfile: c.showInClubProfile
          })),
          verifiedClubTimelines: true
        },
        null,
        2
      )
    );
  }
}
void runSeed(prisma, main);
