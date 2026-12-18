import assert from 'node:assert/strict';
import { NationalTeamLevel, PlayerCareerType } from '@prisma/client';
import { ClubsService } from '../clubs/clubs.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbd00aaknm1egfx9eik';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
const nft = 'https://www.national-football-teams.com/player/7816/Angelo_Peruzzi.html';
const roma = 'https://www.almanaccogiallorosso.it';
const hellastory = 'https://www.hellastory.net/verona/almanacco/s';
const clubSeeds = [
  {
    uid: '1100',
    name: '罗马',
    startYear: 1987,
    endYear: 1989,
    startSeason: '1987-88',
    endSeason: '1988-89',
    appearances: 21,
    goalsConceded: 30,
    cleanSheets: 6,
    isLoan: false,
    note: `按本人实际在场表现逐场拆算：1987-88为1场1失球0零封；1988-89联赛12场16失球5零封、意大利杯7场11失球1零封、联盟杯1场2失球0零封，后者替补席列名不计出场。1987-12-13对米兰半场替补，83分钟被点球破门；赛后判罗马2-0胜不覆盖门将实际失球，不据判罚造零封。来源：${roma}/1987-1988/Campionato/11Giornata/Milan-Roma.html ；${roma}/1988-1989/Stagione8889.html`
  },
  {
    uid: '2201',
    name: '维罗纳',
    startYear: 1989,
    endYear: 1990,
    startSeason: '1989-90',
    endSeason: '1989-90',
    appearances: 30,
    goalsConceded: 39,
    cleanSheets: 9,
    isLoan: true,
    note: `从罗马租借，联赛29场38失球，意大利杯1场1失球；零封采用个人在场期间未失球口径：8次完整比赛零封及1989-09-24对拉齐奥49分钟离场前0失球，55分钟球队丢球不计本人。首末均1989-90，不将29场联赛数当全部正式比赛。来源：${hellastory}/stagione/1989-90/serie_a/ ；${hellastory}/stagione/1989-90/coppa_italia/ ；${hellastory}/presenze/L556I/angelo_peruzzi/1989-90/serie_a/ ；${hellastory}/tabellino/24-09-1989/verona_hellas_lazio`
  },
  {
    uid: '1100',
    name: '罗马',
    startYear: 1990,
    endYear: 1991,
    startSeason: '1990-91',
    endSeason: '1990-91',
    appearances: 5,
    goalsConceded: 3,
    cleanSheets: 3,
    isLoan: false,
    note: `租借回归后独立一段。逐场核对：联赛对巴里1-0、国际米兰1-2、都灵0-1，共3场3失球1零封；联盟杯对本菲卡两回合均1-0，2场0失球2零封；两场早期意大利杯均未出场。后因停赛未继续出场，不把队友参赛或替补席列名计入本人。来源：${roma}/1990-1991/Stagione9091.html ；${roma}/1990-1991/Campionato/3Giornata/Roma-Bari.html ；${roma}/1990-1991/Campionato/4Giornata/Inter-Roma.html ；${roma}/1990-1991/Campionato/5Giornata/Torino-Roma.html ；${roma}/1990-1991/CoppaUefa/Trentaduesimi-Andata/Roma-Benfica.html ；${roma}/1990-1991/CoppaUefa/Trentaduesimi-Ritorno/Benfica-Roma.html`
  },
  {
    uid: '1139',
    name: '尤文图斯',
    startYear: 1991,
    endYear: 1999,
    startSeason: '1991-92',
    endSeason: '1998-99',
    appearances: 301,
    goalsConceded: 268,
    cleanSheets: 123,
    isLoan: false,
    note: '按MyJuve的301场正式出场逐场汇总，不含友谊赛及点球大战失球。分赛事出场/失球/个人零封：意甲208/192/82、意大利杯24/21/10、意超3/2/2、欧冠38/36/15、联盟杯25/15/13、欧洲超级杯2/2/0、洲际杯1/0/1。零封沿用个人在场期间未失球口径，共123次，含14次未踢满全场；完整比赛零封为109次。换下或罚下后失球不归本人。来源：https://www.myjuve.it/giocatori-juventus/angelo-peruzzi-partite-disputate-totale-30-Tot.aspx ；https://www.myjuve.it/statistiche-giocatori-juventus/angelo-peruzzi-statistiche-totale-30-Tot.aspx 。'
  },
  {
    uid: '1135',
    name: '国际米兰',
    startYear: 1999,
    endYear: 2000,
    startSeason: '1999-00',
    endSeason: '1999-00',
    appearances: 38,
    goalsConceded: 37,
    cleanSheets: 12,
    isLoan: false,
    note: '三项采用用户截图并经用户确认的38/37/12，本轮未独立逐场核实全部赛事总数；NFT联赛33场仅用于赛季归属核实，不替换本组统计，也不据此证明全部总数正确。'
  },
  {
    uid: '1140',
    name: '拉齐奥',
    startYear: 2000,
    endYear: 2007,
    startSeason: '2000-01',
    endSeason: '2006-07',
    appearances: 226,
    goalsConceded: 242,
    cleanSheets: 75,
    isLoan: false,
    note: '三项采用用户截图并经用户确认的226/242/75，本轮未独立逐场核实全部赛事总数；NFT联赛192场及逐季记录确认首末赛季。资料链接已单独补入球队，不将赛季资料维护或俱乐部荣誉自动视为本人参赛证明。'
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
    const before = await tx.player.findUniqueOrThrow({
      where: { id: playerId },
      include: snapshotInclude
    });
    assert.equal(before.uid, '41043784');
    assert.equal(before.chineseName, '安吉洛·佩鲁济');
    assert.equal(before.englishName, 'Angelo Peruzzi');
    assert.equal(before.primaryRole, 'GK');
    const countries = await tx.country.findMany({ where: { uid: '776' } });
    assert.equal(countries.length, 1);
    const country = countries[0];
    assert.equal(country.name, '意大利');
    assert.equal(before.countryId, country.id);
    const clubs = await tx.club.findMany({
      where: { uid: { in: clubSeeds.map((seed) => seed.uid) } },
      include: { countryRef: true }
    });
    const seeds = [
      ...clubSeeds.map((seed, index) => {
        const matches = clubs.filter((club) => club.uid === seed.uid);
        assert.equal(matches.length, 1, `${seed.name}UID必须唯一`);
        const club = matches[0];
        assert.equal(club.name, seed.name);
        assert.equal(club.countryRef?.name, '意大利');
        return {
          careerType: PlayerCareerType.CLUB,
          clubId: club.id,
          countryId: null,
          startYear: seed.startYear,
          endYear: seed.endYear,
          startSeason: seed.startSeason,
          endSeason: seed.endSeason,
          appearances: seed.appearances,
          goalsConceded: seed.goalsConceded,
          cleanSheets: seed.cleanSheets,
          isLoan: seed.isLoan,
          isLegend: ['1139', '1140'].includes(seed.uid),
          isRepresentative: seed.uid === '1139',
          sortOrder: index + 1,
          remark: `2026-12-18按用户确认录入出场/失球/零封${seed.appearances}/${seed.goalsConceded}/${seed.cleanSheets}。${seed.note}首末赛季${seed.startSeason}至${seed.endSeason}。赛季参考：${nft}`
        };
      }),
      {
        careerType: PlayerCareerType.COUNTRY,
        clubId: null,
        countryId: country.id,
        startYear: 1995,
        endYear: 2006,
        startSeason: '1995',
        endSeason: '2006',
        appearances: 31,
        goalsConceded: 17,
        cleanSheets: 19,
        isLoan: false,
        isLegend: false,
        isRepresentative: false,
        sortOrder: 7,
        remark: `2026-12-18按用户确认录入意大利成年国家队31/17/19，零封按个人在场期间未失球口径。首秀1995-03-25对爱沙尼亚，末次实际出场2005-10-08对斯洛文尼亚；结束年2006指随队世界杯的国家队生涯范围，不表示2006有出场。31场含1998-12-16对FIFA世界联队纪念赛，NFT只列30场，不把两种范围混用。RSSSF31场球队比分共丢18球；1998-04-22对巴拉圭半场离场，第61分钟球队失球不记本人；其余换人与个人失球核验并不等于完整原始逐场统计已全部独立核实，17/19采用用户确认。来源：https://www.rsssf.org/miscellaneous/peruzzi-intl.html ；https://www.rsssf.org/tablesi/ital-intres1990.html ；https://www.national-football-teams.com/matches/report/24996/Italy_Paraguay.html ；${nft}`
      }
    ].map((seed) => ({
      ...seed,
      nationalTeamLevel: NationalTeamLevel.SENIOR,
      goals: null,
      assists: null,
      position: 'GK',
      positionGroup: null,
      showInProfile: true,
      showInClubProfile: true
    }));
    const prepared = seeds.map((data) => {
      const matches = before.careers.filter(
        (row) =>
          row.careerType === data.careerType &&
          row.clubId === data.clubId &&
          row.countryId === data.countryId &&
          row.startYear === data.startYear &&
          row.endYear === data.endYear
      );
      assert.ok(matches.length <= 1, '同一效力段不得重复');
      const existing = matches[0];
      if (existing)
        for (const [key, value] of Object.entries(data))
          assert.equal(existing[key as keyof typeof existing], value, `不覆盖人工经历：${key}`);
      return { data, existing };
    });
    const matchedIds = new Set(prepared.flatMap(({ existing }) => (existing ? [existing.id] : [])));
    assert.ok(
      before.careers.every((row) => matchedIds.has(row.id)),
      '发现清单外经历，停止'
    );
    const initial = clubs.find((club) => club.uid === '1100')!;
    const representative = clubs.find((club) => club.uid === '1139')!;
    const playerData = {
      initialClubId: initial.id,
      initialClub: initial.name,
      clubId: representative.id,
      clubUid: representative.uid,
      primaryClub: representative.name
    };
    for (const { data, existing } of prepared) {
      if (verifyOnly) assert.ok(existing, '经历尚未录入');
      else if (!validateOnly && !existing)
        await tx.playerCareer.create({ data: { playerId, ...data } });
    }
    const differs = Object.entries(playerData).some(
      ([key, value]) => before[key as keyof typeof before] !== value
    );
    if (verifyOnly) assert.ok(!differs, '球队关联回读不一致');
    else if (!validateOnly && differs)
      await tx.player.update({ where: { id: playerId }, data: playerData });
    const after = await tx.player.findUniqueOrThrow({
      where: { id: playerId },
      include: snapshotInclude
    });
    if (!validateOnly) {
      assert.equal(after.careers.length, 7);
      for (const data of seeds)
        assert.ok(
          after.careers.some((row) =>
            Object.entries(data).every(([key, value]) => row[key as keyof typeof row] === value)
          )
        );
      assert.equal(after.careers.filter((row) => row.isRepresentative).length, 1);
      assert.equal(after.careers.filter((row) => row.isLegend).length, 2);
    }
    assert.deepEqual(
      { ...after, careers: before.careers, updatedAt: before.updatedAt },
      { ...before, ...(!validateOnly ? playerData : {}) },
      '仅录入经历及指定球队关联，不改PA、基本资料、荣誉或原始评分'
    );
    console.log(
      `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：6段俱乐部和1段国家队。`
    );
  });
  if (validateOnly) return;
  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.careers.length, 7);
  assert.equal(detail.representativeClubCareer?.club?.uid, '1139');
  assert.equal(detail.initialClubRef?.uid, '1100');
  assert.deepEqual(detail.profileClubNames, ['罗马', '维罗纳', '尤文图斯', '国际米兰', '拉齐奥']);
  assert.deepEqual(
    detail.careers.filter((row) => row.isLegend).map((row) => row.club?.uid),
    ['1139', '1140']
  );
  const service = new ClubsService(prisma, new CatalogStatsService(prisma));
  for (const uid of [...new Set(clubSeeds.map((seed) => seed.uid))]) {
    const club = await service.findOne(uid);
    const lines = club.careerTimeline
      .flatMap((group) => group.items)
      .filter((row) => row.player.id === playerId);
    assert.equal(lines.length, 1);
    const expected = clubSeeds.filter((seed) => seed.uid === uid);
    assert.deepEqual(
      lines[0].careerPeriods,
      expected.map(({ startYear, endYear, startSeason, endSeason }) => ({
        startYear,
        endYear,
        startSeason,
        endSeason
      }))
    );
    assert.equal(
      lines[0].appearances,
      expected.reduce((sum, row) => sum + row.appearances, 0)
    );
    assert.equal(
      lines[0].goalsConceded,
      expected.reduce((sum, row) => sum + row.goalsConceded, 0)
    );
    assert.equal(
      lines[0].cleanSheets,
      expected.reduce((sum, row) => sum + row.cleanSheets, 0)
    );
    assert.equal(lines[0].isLegend, ['1139', '1140'].includes(uid));
    console.log(`${club.name}时间线回读通过：${JSON.stringify(lines[0].careerPeriods)}`);
  }
}

void runSeed(prisma, main);
