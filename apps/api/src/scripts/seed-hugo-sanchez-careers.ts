import assert from 'node:assert/strict';
import { PlayerCareerType, PrismaClient } from '@prisma/client';
import { findInitialClubCareer } from '../players/initial-club.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaClient();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const countryOnly = process.argv.includes('--country-only');
const wiki = 'https://en.wikipedia.org/wiki/Hugo_S%C3%A1nchez#Career_statistics';
const bdf = 'https://www.bdfutbol.com/en/j/j1040.html';

type CareerSeed = {
  clubUid?: string;
  clubName: string;
  startYear: number;
  endYear: number;
  startSeason: string;
  endSeason: string;
  appearances: number;
  goals: number;
  assists?: number;
  isLoan?: boolean;
  isRepresentative?: boolean;
  isLegend?: boolean;
  remark: string;
};

const seeds: CareerSeed[] = [
  {
    clubUid: '1260',
    clubName: '墨西哥美洲狮',
    startYear: 1976,
    endYear: 1981,
    startSeason: '1976-77',
    endSeason: '1980-81',
    appearances: 187,
    goals: 97,
    isLegend: true,
    remark:
      '用户确认采用俱乐部官方187场97球（联赛及季后赛），不是全部正式赛事总数。官方另列全部正式赛事102球但未给总场次；不与联赛场次拼接。实际出场止于1980-81，合同/外租归属至1982不延长球队时间线。来源：https://pumas.mx/noticias/3728/cinco-d%C3%A9cadas-del-inicio-de-una-leyenda-hugo-s%C3%A1nchez'
  },
  {
    clubName: '圣迭戈袜队',
    startYear: 1979,
    endYear: 1980,
    startSeason: '1979',
    endSeason: '1980',
    appearances: 32,
    goals: 26,
    isLoan: true,
    remark:
      '1979、1980两个夏季由美洲狮租借参加室外NASL，非连续全年效力。按用户确认采用含季后赛的报道汇总32场26球；常规赛档案为19场13球，不能混用。助攻未核，不填0；不关联室内或室外荣誉。来源：https://soccernation.com/against-the-tide-the-story-of-hugo-sanchez-and-soccer-in-san-diego/ ；https://nasljerseys.com/Players/S/Sanchez.Hugo.htm'
  },
  {
    clubUid: '1687',
    clubName: '马德里竞技',
    startYear: 1981,
    endYear: 1982,
    startSeason: '1981-82',
    endSeason: '1981-82',
    appearances: 27,
    goals: 12,
    isLoan: true,
    isLegend: true,
    remark: `首季租借单列；全部正式比赛27场12球。与1982-85段合计162场82球（联赛111/54、国王杯19/13、欧战6/1、联赛杯26/14）。助攻未核，不填0。来源：${bdf} ；https://www.infoatleti.es/jugador/hugo-sanchez ；${wiki}`
  },
  {
    clubUid: '1687',
    clubName: '马德里竞技',
    startYear: 1982,
    endYear: 1985,
    startSeason: '1982-83',
    endSeason: '1984-85',
    appearances: 135,
    goals: 70,
    isLegend: true,
    remark: `转为正式转会后的三个赛季，全部正式比赛分别43/24、41/18、51/28，合计135场70球；加首季租借为用户确认的162场82球。助攻未核，不填0。来源：${bdf} ；https://www.infoatleti.es/jugador/hugo-sanchez`
  },
  {
    clubUid: '1736',
    clubName: '皇家马德里',
    startYear: 1985,
    endYear: 1992,
    startSeason: '1985-86',
    endSeason: '1991-92',
    appearances: 282,
    goals: 208,
    isRepresentative: true,
    isLegend: true,
    remark:
      '皇家马德里官网确认全部正式比赛282场208球。原资料47助攻未找到可靠完整来源，暂留空。1997年皇马告别赛不作为正式效力经历或计入本段统计。来源：https://www.realmadrid.com/en-US/the-club/history/football-legends/hugo-sanchez'
  },
  {
    clubUid: '1253',
    clubName: '墨西哥美洲',
    startYear: 1992,
    endYear: 1993,
    startSeason: '1992-93',
    endSeason: '1992-93',
    appearances: 35,
    goals: 18,
    remark: `按用户资料保留35场18球：二手逐季表列联赛29/11、洲际赛6/7。不同资料有分歧，尚未完成全正式赛事独立核验；助攻留空。来源：${wiki}`
  },
  {
    clubUid: '1729',
    clubName: '巴列卡诺',
    startYear: 1993,
    endYear: 1994,
    startSeason: '1993-94',
    endSeason: '1993-94',
    appearances: 33,
    goals: 17,
    remark: `按用户确认采用BDFutbol逐场33场17球：联赛29/16、国王杯1/1、保级附加赛3/0（含重赛）。未采用二手汇总35场；助攻未核，不填0。来源：${bdf} ；https://www.bdfutbol.com/en/p/j1040.html?temp=1993-94&equip=5&cat=1a-PR1-COP-CHA-UEF-SUP-CLI`
  },
  {
    clubUid: '102356',
    clubName: '亚特兰特',
    startYear: 1994,
    endYear: 1995,
    startSeason: '1994-95',
    endSeason: '1994-95',
    appearances: 31,
    goals: 13,
    remark: `按用户资料保留1994-95赛季31场13球。Infoatleti另列1995-96有出场，边界存在来源分歧，未据此扩展已确认赛季；1995-96仍需补证。助攻留空。来源：${wiki} ；https://www.infoatleti.es/jugador/hugo-sanchez`
  },
  {
    clubUid: '137962',
    clubName: '蓝白林茨',
    startYear: 1995,
    endYear: 1996,
    startSeason: '1995-96',
    endSeason: '1995-96',
    appearances: 19,
    goals: 6,
    remark: `实际效力历史FC林茨（FC Linz），按用户此前批准的合并展示口径映射蓝白林茨，不代表同一法律实体。保留用户资料19场6球（二手表18场联赛、1场杯赛）；不同来源场次有分歧，完整总数待核，助攻留空。来源：${wiki}`
  },
  {
    clubUid: '1905',
    clubName: '达拉斯FC',
    startYear: 1996,
    endYear: 1996,
    startSeason: '1996',
    endSeason: '1996',
    appearances: 25,
    goals: 7,
    assists: 5,
    remark:
      '实际队名Dallas Burn，使用库内现名达拉斯FC。按用户确认采用MLS官网常规赛23场6球3助攻、季后赛2场1球2助攻，合计25场7球5助攻。仅为MLS赛事合计，不宣称含美国公开杯的全部正式赛事总数。来源：https://www.mlssoccer.com/players/hugo-sanchez/stats/'
  },
  {
    clubUid: '51008732',
    clubName: '塞拉亚',
    startYear: 1997,
    endYear: 1997,
    startSeason: '1996-97',
    endSeason: '1996-97',
    appearances: 11,
    goals: 2,
    remark: `实际效力Atlético Celaya（塞拉亚竞技），按用户此前批准的历史球队映射使用库内塞拉亚，不代表同一法律实体。按用户确认采用联赛11场2球，1997夏季锦标赛（Verano 1997，跨年表归1996-97），不推定1997-98出场；杯赛及助攻未核，不填0。来源：${wiki}`
  }
];

async function main() {
  await prisma.$transaction(async (tx) => {
    const players = await tx.player.findMany({ where: { uid: '5660995' } });
    assert.equal(players.length, 1, '球员UID必须唯一');
    const player = players[0];
    assert.equal(player.chineseName, '乌戈·桑切斯');
    assert.equal(player.englishName, 'Hugo Sánchez');
    const before = await tx.playerCareer.findMany({ where: { playerId: player.id } });
    const honorCount = await tx.playerTeamHonor.count({ where: { playerId: player.id } });
    let created = 0;
    let updated = 0;
    let unchanged = 0;
    const expected = [];

    for (const [index, seed] of seeds.entries()) {
      const clubs = await tx.club.findMany({
        where: seed.clubUid ? { uid: seed.clubUid } : { name: seed.clubName }
      });
      assert.equal(clubs.length, 1, `${seed.clubName}必须唯一匹配`);
      const club = clubs[0];
      assert.equal(club.name, seed.clubName, 'UID与球队中文名必须同时匹配');
      if (!seed.clubUid) {
        assert.equal(club.englishName, 'San Diego Sockers');
        assert.equal(club.uid, '-');
      }
      const matches = before.filter(
        (career) =>
          career.careerType === PlayerCareerType.CLUB &&
          career.clubId === club.id &&
          career.startYear === seed.startYear &&
          career.endYear === seed.endYear
      );
      assert.ok(matches.length <= 1, `${seed.clubName}同一效力段不能重复`);
      const data = {
        careerType: PlayerCareerType.CLUB,
        clubId: club.id,
        countryId: null,
        startYear: seed.startYear,
        endYear: seed.endYear,
        startSeason: seed.startSeason,
        endSeason: seed.endSeason,
        appearances: seed.appearances,
        goals: seed.goals,
        assists: seed.assists ?? null,
        position: 'ST',
        showInProfile: true,
        isLoan: seed.isLoan ?? false,
        isRepresentative: seed.isRepresentative ?? false,
        isLegend: seed.isLegend ?? false,
        sortOrder: index + 1,
        remark: seed.remark
      };
      expected.push({ club, data, existing: matches[0] });
    }

    const matchedIds = new Set(expected.flatMap((row) => (row.existing ? [row.existing.id] : [])));
    assert.ok(
      before.every((row) => row.careerType !== PlayerCareerType.CLUB || matchedIds.has(row.id)),
      '发现清单外俱乐部经历，停止以免重复或覆盖人工录入'
    );
    assert.ok(
      !player.clubId ||
        expected.some((row) => row.club.id === player.clubId && row.data.isRepresentative) ||
        (await tx.club.findUnique({ where: { id: player.clubId } }))?.uid === '104360',
      '展示球队已被另行调整，请人工核对'
    );

    for (const { club, data, existing } of expected) {
      if (countryOnly) continue;
      const differs =
        !existing ||
        Object.entries(data).some(
          ([key, value]) => existing[key as keyof typeof existing] !== value
        );
      if (verifyOnly) {
        assert.ok(!differs, `${club.name}经历回读不一致`);
      } else if (!validateOnly && differs) {
        if (existing) {
          await tx.playerCareer.update({ where: { id: existing.id }, data });
        } else {
          await tx.playerCareer.create({ data: { playerId: player.id, ...data } });
        }
      }
      if (!differs) unchanged += 1;
      else if (existing) updated += 1;
      else created += 1;
      console.log(
        `${club.name} ${data.startYear}-${data.endYear} [${data.startSeason} / ${data.endSeason}] ${data.appearances}/${data.goals}/${data.assists ?? '待核'}`
      );
    }

    const countries = await tx.country.findMany({ where: { uid: '379' } });
    assert.equal(countries.length, 1, '墨西哥UID必须唯一匹配');
    const country = countries[0];
    assert.equal(country.name, '墨西哥');
    assert.equal(player.countryId, country.id, '国家队与球员代表国家必须一致');
    const countryCareers = before.filter(
      (career) => career.careerType === PlayerCareerType.COUNTRY
    );
    assert.ok(
      countryCareers.length <= 1 &&
        countryCareers.every((career) => career.countryId === country.id),
      '发现其他或重复国家队经历，停止以免覆盖人工录入'
    );
    const countryData = {
      careerType: PlayerCareerType.COUNTRY,
      clubId: null,
      countryId: country.id,
      startYear: 1977,
      endYear: 1998,
      startSeason: null,
      endSeason: null,
      appearances: 58,
      goals: 29,
      assists: null,
      position: 'ST',
      showInProfile: true,
      isLoan: false,
      isRepresentative: false,
      isLegend: false,
      sortOrder: seeds.length + 1,
      remark:
        '按用户整理的通行统计录入墨西哥成年国家队58场29球，助攻未核留空；不包含另列的青年队、奥运代表队经历或荣誉。首场1977-09-27对美国，最后一场为1998-03-18对巴拉圭的告别友谊赛。统计口径有差异：RSSSF列55场27球，明确排除对苏联B队及智利B队的两场两球，另1场差额尚未核清，不将58/29标作无争议的严格A级总数。来源：https://en.wikipedia.org/wiki/Hugo_S%C3%A1nchez#International ；https://www.rsssf.org/miscellaneous/hsanchez-intlg.html'
    };
    const existingCountry = countryCareers[0];
    const countryDiffers =
      !existingCountry ||
      Object.entries(countryData).some(
        ([key, value]) => existingCountry[key as keyof typeof existingCountry] !== value
      );
    if (verifyOnly) {
      assert.ok(!countryDiffers, '墨西哥国家队经历回读不一致');
    } else if (!validateOnly && countryDiffers) {
      if (existingCountry) {
        await tx.playerCareer.update({ where: { id: existingCountry.id }, data: countryData });
      } else {
        await tx.playerCareer.create({ data: { playerId: player.id, ...countryData } });
      }
    }
    if (!countryDiffers) unchanged += 1;
    else if (existingCountry) updated += 1;
    else created += 1;
    console.log('墨西哥 1977-1998 58/29/待核');

    const representative = expected.filter((row) => row.data.isRepresentative);
    assert.equal(representative.length, 1);
    const initial = findInitialClubCareer(
      expected.map((row) => ({ ...row.data, club: row.club }))
    )?.club;
    assert.equal(initial?.uid, '1260');
    const playerData = {
      clubId: representative[0].club.id,
      clubUid: representative[0].club.uid,
      primaryClub: representative[0].club.name,
      initialClubId: initial.id,
      initialClub: initial.name
    };
    const playerDiffers = Object.entries(playerData).some(
      ([key, value]) => player[key as keyof typeof player] !== value
    );
    if (!countryOnly) {
      if (verifyOnly) assert.ok(!playerDiffers, '展示/代表/初始球队回读不一致');
      else if (!validateOnly && playerDiffers) {
        await tx.player.update({ where: { id: player.id }, data: playerData });
      }
    } else {
      assert.deepEqual(
        await tx.playerCareer.findMany({
          where: { playerId: player.id, careerType: PlayerCareerType.CLUB },
          orderBy: { id: 'asc' }
        }),
        before
          .filter((career) => career.careerType === PlayerCareerType.CLUB)
          .sort((a, b) => a.id.localeCompare(b.id)),
        '仅补国家队时不得改变现有俱乐部经历'
      );
    }
    assert.equal(await tx.playerTeamHonor.count({ where: { playerId: player.id } }), honorCount);
    console.log(
      `${verifyOnly ? '回读通过' : validateOnly ? '预检通过' : '录入完成'}：新增${created}，更新${updated}，未变${unchanged}；${countryOnly ? '仅处理1段国家队经历，俱乐部经历保持不变' : '10家俱乐部11段经历、1段国家队经历'}，未录入或关联荣誉。`
    );
  });
}

void runSeed(prisma, main);
