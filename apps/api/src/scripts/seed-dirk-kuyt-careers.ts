import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { ClubsService } from '../clubs/clubs.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const verifyOnly = process.argv.includes('--verify-only');
const spells = [
  ['9000000102', '快客男孩', 1998, 1998, '1997-98', '1997-98', 6, 3, null],
  ['1010', '乌德勒支', 1998, 2003, '1998-99', '2002-03', 184, 66, null],
  ['1013', '费耶诺德', 2003, 2006, '2003-04', '2005-06', 122, 83, 46],
  ['676', '利物浦', 2006, 2012, '2006-07', '2011-12', 285, 71, 40],
  ['1870', '费内巴切', 2012, 2015, '2012-13', '2014-15', 130, 37, 28],
  ['1013', '费耶诺德', 2015, 2017, '2015-16', '2016-17', 77, 38, 11],
  ['9000000102', '快客男孩', 2018, 2018, '2017-18', '2017-18', 3, 0, null]
] as const;
const include = {
  careers: { orderBy: { sortOrder: 'asc' as const } },
  teamHonors: true,
  awardRecipients: true,
  honors: true,
  paEvaluation: true
};
async function main() {
  await prisma.$transaction(
    async (tx) => {
      const before = await tx.player.findFirstOrThrow({ where: { uid: '3700138' }, include });
      assert.equal(before.englishName, 'Dirk Kuyt');
      const country = await tx.country.findFirstOrThrow({ where: { uid: '784', name: '荷兰' } });
      const federation = await tx.confederation.findFirstOrThrow({ where: { code: 'UEFA' } });
      let quick = await tx.club.findFirst({ where: { uid: '9000000102' } });
      if (!quick) {
        assert.ok(!verifyOnly);
        assert.equal(
          await tx.club.count({
            where: { OR: [{ name: '快客男孩' }, { englishName: 'Quick Boys' }] }
          }),
          0
        );
        quick = await tx.club.create({
          data: {
            uid: '9000000102',
            importKey: 'manual-club:quick-boys',
            name: '快客男孩',
            englishName: 'Quick Boys',
            alias: '快男队、快速男孩、KVV Quick Boys',
            countryId: country.id,
            countryUid: country.uid,
            country: country.name,
            federationId: federation.id,
            federation: federation.name,
            visibleInCatalog: false,
            externalUrl: 'https://en.wikipedia.org/wiki/Quick_Boys',
            remark:
              '用户授权临时UID，非FM UID；库内荷兰赛事无可关联冠亚季军。业余全国冠军、周六组冠军和业余杯均未建赛事，不映射荷甲、荷乙或荷兰杯。'
          }
        });
      }
      assert.equal(quick.name, '快客男孩');
      const clubs = await tx.club.findMany({ where: { uid: { in: spells.map((s) => s[0]) } } });
      const expected = spells.map(
        (
          [uid, name, startYear, endYear, startSeason, endSeason, appearances, goals, assists],
          index
        ) => {
          const found = clubs.filter((c) => c.uid === uid && c.name === name);
          assert.equal(found.length, 1);
          return {
            playerId: before.id,
            careerType: 'CLUB' as const,
            clubId: found[0].id,
            countryId: null,
            nationalTeamLevel: 'SENIOR' as const,
            startYear,
            endYear,
            startSeason,
            endSeason,
            appearances,
            goals,
            assists,
            position: uid === '9000000102' ? 'ST' : 'AMR',
            isLoan: false,
            isLegend: uid !== '9000000102',
            isRepresentative: uid === '676',
            showInProfile: true,
            showInClubProfile: uid !== '9000000102',
            sortOrder: index + 1,
            remark:
              '用户确认成年队全赛事统计；助攻使用用户指定值，乌德勒支及快客男孩完整助攻未知留空。赛季按逐季生涯表核对，费耶诺德第一段含2005-06附加赛。https://en.wikipedia.org/wiki/Dirk_Kuyt#Career_statistics'
          };
        }
      );
      const national = {
        playerId: before.id,
        careerType: 'COUNTRY' as const,
        clubId: null,
        countryId: country.id,
        nationalTeamLevel: 'SENIOR' as const,
        startYear: 2004,
        endYear: 2014,
        startSeason: '2004',
        endSeason: '2014',
        appearances: 104,
        goals: 24,
        assists: 20,
        position: 'AMR',
        isLoan: false,
        isLegend: false,
        isRepresentative: false,
        showInProfile: true,
        showInClubProfile: true,
        sortOrder: 8,
        remark:
          '荷兰成年队104场24球；助攻20为用户确认。青年队不并入。https://en.wikipedia.org/wiki/Dirk_Kuyt#International'
      };
      const rows = [...expected, national];
      assert.ok(before.careers.length === 0 || before.careers.length === 8);
      for (const data of rows) {
        const old = before.careers.find((c) => c.sortOrder === data.sortOrder);
        if (old) {
          for (const [key, value] of Object.entries(data))
            assert.deepEqual(old[key as keyof typeof old], value);
        } else {
          assert.ok(!verifyOnly);
          await tx.playerCareer.create({ data });
        }
      }
      const representative = clubs.find((c) => c.uid === '676')!;
      const patch = {
        clubId: representative.id,
        clubUid: '676',
        primaryClub: '利物浦',
        initialClubId: quick.id,
        initialClub: '快客男孩',
        clubs: '快客男孩、乌德勒支、费耶诺德、利物浦、费内巴切'
      };
      if (!verifyOnly) await tx.player.update({ where: { id: before.id }, data: patch });
      const after = await tx.player.findUniqueOrThrow({ where: { id: before.id }, include });
      assert.equal(after.careers.length, 8);
      assert.deepEqual(
        { ...after, careers: before.careers, updatedAt: before.updatedAt },
        { ...before, ...patch }
      );
    },
    { timeout: 30000 }
  );
  const player = await prisma.player.findFirstOrThrow({ where: { uid: '3700138' } });
  const detail = await new PlayersService(prisma).findOne(player.id);
  assert.equal(detail.representativeClubCareer?.club?.uid, '676');
  assert.equal(detail.careers.filter((c) => c.isLegend).length, 5);
  const service = new ClubsService(prisma, new CatalogStatsService(prisma));
  for (const uid of [...new Set(spells.map((s) => s[0]))]) {
    const club = await prisma.club.findFirstOrThrow({ where: { uid } });
    const timeline = (await service.findOne(club.id)).careerTimeline
      .flatMap((g) => g.items)
      .filter((i) => i.player.id === player.id)
      .flatMap((i) => i.careerPeriods ?? []);
    const expected = spells.filter((s) => s[0] === uid && uid !== '9000000102');
    assert.deepEqual(
      timeline.map((t) => [t.startSeason, t.endSeason]).sort(),
      expected.map((s) => [s[4], s[5]]).sort()
    );
  }
  console.log(
    JSON.stringify(
      {
        mode: verifyOnly ? '回读' : '录入',
        careers: detail.careers.map((c) => ({
          team: c.club?.name ?? c.country?.name,
          season: [c.startSeason, c.endSeason],
          stats: [c.appearances, c.goals, c.assists],
          legend: c.isLegend,
          representative: c.isRepresentative,
          visible: c.showInProfile
        })),
        pa: detail.pa,
        verifiedTimelines: true
      },
      null,
      2
    )
  );
}
void runSeed(prisma, main);
