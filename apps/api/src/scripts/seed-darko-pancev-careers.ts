import assert from 'node:assert/strict';
import { PlayerCareerType, type Prisma } from '@prisma/client';
import { ClubsService } from '../clubs/clubs.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import { CountriesService } from '../countries/countries.service.js';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { MANUAL_CLUB_SEEDS } from './data/manual-club-seeds.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
const source = 'https://en.wikipedia.org/wiki/Darko_Pan%C4%8Dev';
const leagueSource = 'https://www.rsssf.org/players/pancevdata.html';
const internationalSource = 'https://www.rsssf.org/miscellaneous/dc-pancev-intl.html';
const screenshot = 'codex-clipboard-d97fd915-4e8d-4072-92ef-ecc7ceb9fd02.png';

const clubSeeds = [
  {
    uid: '1239',
    name: '瓦尔达尔',
    startYear: 1983,
    endYear: 1988,
    startSeason: '1982-83',
    endSeason: '1987-88',
    appearances: 156,
    goals: 86,
    assists: null,
    isLegend: true,
    isRepresentative: false,
    isLoan: false,
    showInClubProfile: true,
    note: '按用户截图采用156场86球；1983年开始成年队生涯，首季为1982-83。逐季表国内杯赛栏不完整，不将空白解释为0。'
  },
  {
    uid: '1955',
    name: '贝尔格莱德红星',
    startYear: 1988,
    endYear: 1992,
    startSeason: '1988-89',
    endSeason: '1991-92',
    appearances: 141,
    goals: 116,
    assists: null,
    isLegend: true,
    isRepresentative: true,
    isLoan: false,
    showInClubProfile: true,
    note: '按用户截图采用141场116球。1988年加盟，1988-89属合同期但因服兵役无出场，实际出场为1989-90至1991-92；赛季字段保留完整效力范围。1991-92联赛出场在不同来源中为27或28场，本次沿用用户确认的各项累计141场。'
  },
  {
    uid: '1135',
    name: '国际米兰',
    startYear: 1992,
    endYear: 1994,
    startSeason: '1992-93',
    endSeason: '1993-94',
    appearances: 16,
    goals: 6,
    assists: 0,
    isLegend: false,
    isRepresentative: false,
    isLoan: false,
    showInClubProfile: true,
    note: '租借前第一段：1992-93各项16场6球，1993-94在国米无正式出场，1994年1月租借莱比锡。按用户确认录入0助攻，不视为独立查证的完整助攻统计。'
  },
  {
    uid: '3600077',
    name: '莱比锡火车头',
    startYear: 1994,
    endYear: 1994,
    startSeason: '1993-94',
    endSeason: '1993-94',
    appearances: 10,
    goals: 2,
    assists: 4,
    isLegend: false,
    isRepresentative: false,
    isLoan: true,
    showInClubProfile: false,
    note: '1994年上半年由国米租借，时名VfB Leipzig，按用户指定关联莱比锡火车头，球队详情不展示。10场2球为德甲记录，4助攻按用户确认，不标为独立核实。'
  },
  {
    uid: '1135',
    name: '国际米兰',
    startYear: 1994,
    endYear: 1995,
    startSeason: '1994-95',
    endSeason: '1994-95',
    appearances: 13,
    goals: 4,
    assists: 0,
    isLegend: false,
    isRepresentative: false,
    isLoan: false,
    showInClubProfile: true,
    note: '租借回归后第二段，各项13场4球；两段合计29场10球。0助攻按用户确认，不标为独立核实。'
  },
  {
    uid: '921',
    name: '杜塞尔多夫',
    startYear: 1995,
    endYear: 1996,
    startSeason: '1995-96',
    endSeason: '1995-96',
    appearances: 17,
    goals: 3,
    assists: 0,
    isLegend: false,
    isRepresentative: false,
    isLoan: false,
    showInClubProfile: true,
    note: '按用户截图采用17场3球0助攻；联赛14场2球加德国杯3场1球。助攻为用户确认口径。'
  },
  {
    uid: '1852',
    name: '锡永',
    startYear: 1996,
    endYear: 1997,
    startSeason: '1996-97',
    endSeason: '1996-97',
    appearances: 6,
    goals: 1,
    assists: 0,
    isLegend: false,
    isRepresentative: false,
    isLoan: false,
    showInClubProfile: false,
    note: '生涯末段，联赛5场0球加欧战1场1球，按用户确认采用6场1球0助攻。来源国内杯赛栏空白，0助攻也非独立核实；球队详情不展示。'
  }
];

const nationalSeeds = [
  {
    name: '南斯拉夫',
    startYear: 1984,
    endYear: 1991,
    appearances: 27,
    goals: 17,
    assists: 1,
    note: 'RSSSF逐场名单为27场17球，包括1991-08-08对捷克斯洛伐克一场；NFT分类为26场FIFA赛事加1场非FIFA赛事。1助攻按用户确认。'
  },
  {
    name: '北马其顿',
    startYear: 1993,
    endYear: 1995,
    appearances: 6,
    goals: 1,
    assists: 0,
    note: '采用成年A级赛6场1球：首场1993-10-13对斯洛文尼亚，末场1995-06-07对比利时。不采用9场口径。0助攻按用户确认。'
  }
];

const lokHonors = [
  ['GERMAN_FOOTBALL_CHAMPIONSHIP', '1903', 'CHAMPION'],
  ['GERMAN_FOOTBALL_CHAMPIONSHIP', '1906', 'CHAMPION'],
  ['GERMAN_FOOTBALL_CHAMPIONSHIP', '1911', 'RUNNER_UP'],
  ['GERMAN_FOOTBALL_CHAMPIONSHIP', '1913', 'CHAMPION'],
  ['GERMAN_FOOTBALL_CHAMPIONSHIP', '1914', 'RUNNER_UP'],
  ['DFB_POKAL', '1935-36', 'CHAMPION'],
  ['UEFA_CUP_WINNERS_CUP', '1986-87', 'RUNNER_UP'],
  ['GERMANY_2_BUNDESLIGA', '1992-93', 'THIRD_PLACE']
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
  const playerId = await prisma.$transaction(
    async (tx) => {
      const players = await tx.player.findMany({
        where: { uid: '2010289' },
        include: snapshotInclude
      });
      assert.equal(players.length, 1, '潘采夫UID必须唯一');
      const before = players[0];
      assert.equal(before.chineseName, '达尔科·潘采夫');
      const countries = await tx.country.findMany({
        where: { name: { in: ['德国', '瑞士', ...nationalSeeds.map((row) => row.name)] } }
      });
      assert.equal(countries.length, 4);
      const clubs = await tx.club.findMany({
        where: {
          OR: [
            { uid: { in: clubSeeds.map((row) => row.uid) } },
            { name: '锡永' },
            { englishName: { equals: 'FC Sion', mode: 'insensitive' } }
          ]
        }
      });
      const sionSeed = MANUAL_CLUB_SEEDS.find((row) => row.name === '锡永');
      const lokSeed = MANUAL_CLUB_SEEDS.find((row) => row.uid === '3600077');
      assert.ok(sionSeed && lokSeed);
      const sionMatches = clubs.filter(
        (row) =>
          row.uid === sionSeed.uid ||
          row.name === sionSeed.name ||
          row.englishName === sionSeed.englishName
      );
      assert.ok(sionMatches.length <= 1, '锡永UID或名称存在冲突');
      if (sionMatches[0]) {
        assert.equal(sionMatches[0].name, sionSeed.name);
        assert.equal(sionMatches[0].uid, sionSeed.uid);
      }
      for (const seed of clubSeeds.filter((row) => row.name !== '锡永')) {
        const matches = clubs.filter((row) => row.uid === seed.uid);
        assert.equal(matches.length, 1, `${seed.name}必须唯一`);
        assert.equal(matches[0].name, seed.name);
      }
      const lok = clubs.find((row) => row.uid === lokSeed.uid)!;
      const honorSnapshot = await tx.competitionStanding.findMany({
        where: { clubId: { in: clubs.map((row) => row.id) } },
        orderBy: { id: 'asc' }
      });
      for (const [code, season, placement] of lokHonors) {
        const editions = await tx.competitionEdition.findMany({
          where: { competition: { code }, season },
          include: { standings: true }
        });
        assert.equal(editions.length, 1, `${code} ${season}赛事缺失`);
        const matching = editions[0].standings.filter(
          (row) => row.clubId === lok.id && row.placement === placement
        );
        assert.equal(matching.length, 1, `${code} ${season}已有荣誉需人工核对`);
      }
      // The existing competitions use final-only results; do not invent semi-final honors or new events.
      const swissEvents = await tx.competition.count({
        where: {
          code: {
            in: [
              'SWITZERLAND_SUPER_LEAGUE',
              'SWISS_SUPER_LEAGUE',
              'SWISS_CUP',
              'SWISS_CHALLENGE_LEAGUE'
            ]
          }
        }
      });
      assert.equal(swissEvents, 0, '瑞士赛事范围发生变化，请重新检查锡永荣誉');
      if (!sionMatches.length && validateOnly) {
        assert.equal(before.careers.length, 0);
        const uids = await tx.club.findMany({
          where: { uid: { startsWith: '90000000' } },
          select: { uid: true }
        });
        const max = Math.max(
          9000000000,
          ...uids.map((row) => Number(row.uid)).filter(Number.isSafeInteger)
        );
        assert.equal(String(max + 1), sionSeed.uid, '临时UID顺序已变化');
        console.log(
          '预检通过：需新建锡永1852；莱比锡8条已有荣誉完整；待录入7段俱乐部、2段国家队经历。'
        );
        return before.id;
      }
      let sion = sionMatches[0];
      if (!sion) {
        assert.ok(!verifyOnly, '锡永尚未录入');
        const uids = await tx.club.findMany({
          where: { uid: { startsWith: '90000000' } },
          select: { uid: true }
        });
        const max = Math.max(
          9000000000,
          ...uids.map((row) => Number(row.uid)).filter(Number.isSafeInteger)
        );
        assert.equal(String(max + 1), sionSeed.uid, '临时UID顺序已变化');
        const country = countries.find((row) => row.name === '瑞士')!;
        sion = await tx.club.create({
          data: {
            importKey: sionSeed.importKey!,
            uid: sionSeed.uid,
            name: sionSeed.name,
            englishName: sionSeed.englishName,
            shortName: sionSeed.shortName,
            alias: sionSeed.alias,
            externalUrl: sionSeed.externalUrl,
            remark: sionSeed.remark,
            exists: true,
            visibleInCatalog: false,
            countryId: country.id,
            countryUid: country.uid,
            country: country.name,
            federationId: country.federationId,
            federation: country.federation
          }
        });
        clubs.push(sion);
      }
      const lokData = {
        formerName: lokSeed.formerName,
        alias: lokSeed.alias,
        externalUrl: lokSeed.externalUrl,
        remark: lokSeed.remark
      };
      if (verifyOnly) {
        for (const [key, value] of Object.entries(lokData))
          assert.equal(lok[key as keyof typeof lok], value);
      } else if (!validateOnly) await tx.club.update({ where: { id: lok.id }, data: lokData });

      const expected: Prisma.PlayerCareerUncheckedCreateWithoutPlayerInput[] = [
        ...clubSeeds.map((seed, index) => ({
          careerType: PlayerCareerType.CLUB,
          nationalTeamLevel: 'SENIOR' as const,
          clubId: clubs.find((row) => row.uid === seed.uid)!.id,
          countryId: null,
          startYear: seed.startYear,
          endYear: seed.endYear,
          startSeason: seed.startSeason,
          endSeason: seed.endSeason,
          appearances: seed.appearances,
          goals: seed.goals,
          assists: seed.assists,
          cleanSheets: null,
          goalsConceded: null,
          position: before.primaryRole,
          positionGroup: null,
          showInProfile: true,
          showInClubProfile: seed.showInClubProfile,
          isLoan: seed.isLoan,
          isLegend: seed.isLegend,
          isRepresentative: seed.isRepresentative,
          sortOrder: index + 1,
          remark: `按用户确认录入，原始截图${screenshot}。${seed.note}赛季核对来源：${source}；${leagueSource}`
        })),
        ...nationalSeeds.map((seed, index) => ({
          careerType: PlayerCareerType.COUNTRY,
          nationalTeamLevel: 'SENIOR' as const,
          clubId: null,
          countryId: countries.find((row) => row.name === seed.name)!.id,
          startYear: seed.startYear,
          endYear: seed.endYear,
          startSeason: String(seed.startYear),
          endSeason: String(seed.endYear),
          appearances: seed.appearances,
          goals: seed.goals,
          assists: seed.assists,
          cleanSheets: null,
          goalsConceded: null,
          position: before.primaryRole,
          positionGroup: null,
          showInProfile: true,
          showInClubProfile: true,
          isLoan: false,
          isLegend: false,
          isRepresentative: false,
          sortOrder: index + 8,
          remark: `按用户确认录入成年国家队经历。${seed.note}来源：${internationalSource}`
        }))
      ];
      const matchedIds = new Set<string>();
      for (const data of expected) {
        const matches = before.careers.filter(
          (row) =>
            row.careerType === data.careerType &&
            row.clubId === data.clubId &&
            row.countryId === data.countryId &&
            row.startYear === data.startYear &&
            row.endYear === data.endYear
        );
        assert.ok(matches.length <= 1, '存在重复经历');
        const existing = matches[0];
        if (existing) {
          matchedIds.add(existing.id);
          for (const [key, value] of Object.entries(data))
            assert.equal(
              existing[key as keyof typeof existing],
              value,
              `已有经历${key}不一致，不覆盖`
            );
        } else {
          assert.ok(!verifyOnly, '经历尚未录入');
          if (!validateOnly)
            await tx.playerCareer.create({ data: { playerId: before.id, ...data } });
        }
      }
      assert.equal(before.careers.length, matchedIds.size, '存在清单外经历，停止');
      const redStar = clubs.find((row) => row.uid === '1955')!;
      const vardar = clubs.find((row) => row.uid === '1239')!;
      const playerData = {
        clubId: redStar.id,
        clubUid: redStar.uid,
        primaryClub: redStar.name,
        initialClubId: vardar.id,
        initialClub: vardar.name,
        clubs: [
          ...new Set(clubSeeds.filter((row) => row.showInClubProfile).map((row) => row.name))
        ].join('、')
      };
      if (verifyOnly) {
        for (const [key, value] of Object.entries(playerData))
          assert.equal(before[key as keyof typeof playerData], value);
      } else if (!validateOnly)
        await tx.player.update({ where: { id: before.id }, data: playerData });
      if (validateOnly) return before.id;
      const after = await tx.player.findUniqueOrThrow({
        where: { id: before.id },
        include: snapshotInclude
      });
      assert.equal(after.careers.length, 9);
      assert.deepEqual(
        { ...after, careers: before.careers, updatedAt: before.updatedAt },
        { ...before, ...playerData },
        '不得修改基础资料、PA、国籍及球员荣誉'
      );
      assert.deepEqual(
        await tx.competitionStanding.findMany({
          where: {
            clubId: {
              in: honorSnapshot.map((row) => row.clubId).filter((id): id is string => Boolean(id))
            }
          },
          orderBy: { id: 'asc' }
        }),
        honorSnapshot,
        '不得改动已有球队荣誉'
      );
      return before.id;
    },
    { timeout: 30000, isolationLevel: 'Serializable' }
  );
  if (validateOnly) return;

  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.careers.length, 9);
  assert.equal(detail.representativeClubCareer?.club?.uid, '1955');
  assert.deepEqual(detail.profileClubNames, [
    '瓦尔达尔',
    '贝尔格莱德红星',
    '国际米兰',
    '杜塞尔多夫'
  ]);
  assert.equal(detail.careers.filter((row) => row.isLegend).length, 2);
  assert.equal(detail.careers.filter((row) => row.isRepresentative).length, 1);
  const clubsService = new ClubsService(prisma, new CatalogStatsService(prisma));
  for (const uid of new Set(clubSeeds.map((row) => row.uid))) {
    const seeds = clubSeeds.filter((row) => row.uid === uid);
    const club = await clubsService.findOne(uid);
    const lines = club.careerTimeline
      .flatMap((group) => group.items)
      .filter((row) => row.player.id === playerId);
    assert.equal(lines.length, seeds[0].showInClubProfile ? 1 : 0);
    if (lines[0]) {
      assert.deepEqual(
        lines[0].careerPeriods,
        seeds.map((seed) => ({
          startYear: seed.startYear,
          endYear: seed.endYear,
          startSeason: seed.startSeason,
          endSeason: seed.endSeason
        }))
      );
      assert.equal(
        lines[0].appearances,
        seeds.reduce((sum, row) => sum + row.appearances, 0)
      );
      assert.equal(
        lines[0].goals,
        seeds.reduce((sum, row) => sum + row.goals, 0)
      );
      assert.equal(lines[0].isLegend, seeds[0].isLegend);
    }
    console.log(
      `${seeds[0].name}：${seeds.map((row) => `${row.startSeason}至${row.endSeason}`).join('、')}，${lines.length ? '时间线核对通过' : '球队详情已隐藏'}。`
    );
  }
  const countriesService = new CountriesService(prisma, new CatalogStatsService(prisma));
  for (const seed of nationalSeeds) {
    const country = await prisma.country.findFirstOrThrow({ where: { name: seed.name } });
    const detail = await countriesService.findOne(country.id);
    const lines = detail.careerTimeline
      .flatMap((group) => group.items)
      .filter((row) => row.player.id === playerId);
    const line = lines.find(
      (row) =>
        row.appearances === seed.appearances &&
        row.goals === seed.goals &&
        row.assists === seed.assists
    );
    assert.ok(line, `${seed.name}国家队时间线不匹配`);
  }
  console.log(
    `${verifyOnly ? '回读' : '录入'}通过：潘采夫7段俱乐部、2段国家队；莱比锡8条已有荣誉完整，锡永无可补录的现有赛事名次。`
  );
}

void runSeed(prisma, main);
