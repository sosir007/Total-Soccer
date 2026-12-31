import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const NIGERIA_PREMIER_LEAGUE_CODE = 'NIGERIA_PREMIER_LEAGUE';
export const NIGERIA_PREMIER_LEAGUE_URL = 'https://en.wikipedia.org/wiki/Nigerian_Premier_League';
const championsUrl = 'https://www.rsssf.org/tablesn/nigchamp.html';
const annualUrl = (year: number) =>
  `https://www.rsssf.org/tablesn/nig${year < 2010 ? String(year).slice(-2) : year}.html`;
const seasonEnd = (season: string) =>
  season.includes('-') ? Number(season.slice(0, 2) + season.slice(-2)) : Number(season);
const adjudicated2021Url =
  'https://en.wikipedia.org/wiki/2020%E2%80%9321_Nigeria_Professional_Football_League';

export const NIGERIA_PREMIER_LEAGUE_METADATA: CompetitionDataMetadata = {
  competitionCode: NIGERIA_PREMIER_LEAGUE_CODE,
  name: '尼日利亚足球超级联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '赛事沿革及历届冠军', url: NIGERIA_PREMIER_LEAGUE_URL },
    { label: 'RSSSF正式冠军索引：1972全国联赛，1971为独立Amachree Gold Cup', url: championsUrl },
    { label: '1970年代赛史、1972及1977最终名次', url: annualUrl(1972) },
    ...[1983, 1984, 1985, 1986, 1988, 1989, ...Array.from({ length: 37 }, (_, i) => 1990 + i)].map(
      (year) => ({ label: `${year}赛制及最终结果（中途榜不取）`, url: annualUrl(year) })
    ),
    {
      label: '2020–21判罚后的最终榜及足协裁决来源：河流联第二、安耶巴第三',
      url: adjudicated2021Url
    },
    {
      label: '2025–26收官报道：流浪者第九冠，河流联及射击之星分列二三',
      url: 'https://punchng.com/enugu-rangers-win-ninth-npfl-title-remo-relegated/'
    },
    { label: '现行联赛官网', url: 'https://npfl.com.ng/' }
  ],
  notes: [
    '1972全国联赛至2025-26共53个授冠届次；1990职业化、1993及后续更名连续统计。1971 Amachree Gold Cup为独立临时淘汰杯赛，不并入联赛。',
    '2018及2019-20取消且未授冠军，不建荣誉届次；Lobi Stars的2018非冠参赛资格及2019-20积分/场均榜不等于联赛奖牌。',
    '仅关联库内安耶巴国际5340749、埃努古流浪者5340761及本次获准新建的布里奇9000000005；37条为20冠9亚8季，共102.4分。其他球队只保留原名、来源和赛果，不新建。',
    '国内一级联赛沿用现有规则4/1.6/1分，无冠军分摊；分组、常规赛、附加赛只取最终全国结果，不额外增加奖杯。',
    '1999、2000、2001、2006、2007、2019、2022-23按最终争冠组；2000布里奇常规第三但最终冠军，2001流浪者常规第一但最终第四，均不重复授荣誉。2010独立Super Four杯不并入联赛。',
    '2020-21采用判罚后的终榜：吉加瓦违规使用球员被判0-3负，河流联与安耶巴同66分但净胜球在前，因此安耶巴为季军。RSSSF该季未计判罚而列安耶巴第二，保留差异不采用旧榜。',
    '早期14届亚军及16届季军未核实，保留空位；1988只有中途榜，1995表未收官，不能据此给流浪者或其他队季军。已核库外名次也不关联，dataComplete=false。',
    '布里奇为Julius Berger于2010更名后的同一实体，1991、2000冠军及2003亚军连续统计，保留当时来源名。',
    '已完赛至2025-26；按跨年联赛7月更新，未完赛2026-27不预录。不自动关联球员荣誉。'
  ]
};

// 仅作唯一实体预检；不传给通用seed创建或修改俱乐部。
export const NIGERIA_PREMIER_LEAGUE_CLUBS: Array<SeedClub & { uid: string }> = [
  { uid: '5340749', name: '安耶巴国际', countryName: '尼日利亚', confederationCode: 'CAF' },
  { uid: '5340761', name: '埃努古流浪者', countryName: '尼日利亚', confederationCode: 'CAF' },
  { uid: '9000000005', name: '布里奇', countryName: '尼日利亚', confederationCode: 'CAF' }
];
export const NIGERIA_PREMIER_LEAGUE_EXPECTED = { editions: 53, standings: 37 };
export const NIGERIA_PREMIER_LEAGUE_EXPECTED_COUNTS: Record<string, [number, number, number]> = {
  安耶巴国际: [9, 3, 5],
  埃努古流浪者: [9, 5, 3],
  布里奇: [2, 1, 0]
};
export const NIGERIA_PREMIER_LEAGUE_EXPECTED_SCORES: Record<string, number> = {
  安耶巴国际: 45.8,
  埃努古流浪者: 47,
  布里奇: 9.6
};

// [所属赛季，全国冠军，已核全国亚军，已核全国第三]，null不推定。
export const NIGERIA_PREMIER_LEAGUE_PODIUMS: Array<[string, string, string | null, string | null]> =
  [
    ['1972', 'Mighty Jets', 'Enugu Rangers', 'Bendel Insurance'],
    ['1973', 'Bendel Insurance', null, null],
    ['1974', 'Enugu Rangers', null, null],
    ['1975', 'Enugu Rangers', null, null],
    ['1976', 'Shooting Stars', null, null],
    ['1977', 'Enugu Rangers', 'Stationery Stores', null],
    ['1978', 'Racca Rovers', null, null],
    ['1979', 'Bendel Insurance', null, null],
    ['1980', 'Shooting Stars', null, null],
    ['1981', 'Enugu Rangers', null, null],
    ['1982', 'Enugu Rangers', null, null],
    ['1983', 'Shooting Stars', null, null],
    ['1984', 'Enugu Rangers', 'New Nigeria Bank', 'Shooting Stars'],
    ['1985', 'New Nigeria Bank', null, null],
    ['1986', 'Leventis United', 'Enugu Rangers', 'Iwuanyanwu Nationale'],
    ['1987', 'Iwuanyanwu Nationale', null, null],
    ['1988', 'Iwuanyanwu Nationale', null, null],
    ['1989', 'Iwuanyanwu Nationale', 'JIB Rock Strikers', 'Bendel United'],
    ['1990', 'Iwuanyanwu Nationale', null, null],
    ['1991', 'Julius Berger', 'Shooting Stars', 'Plateau United'],
    ['1992', 'Stationery Stores', 'Shooting Stars', 'Iwuanyanwu Nationale'],
    ['1993', 'Iwuanyanwu Nationale', 'Bendel Insurance', 'Concord'],
    ['1994', 'BCC Lions', 'Shooting Stars', 'Enyimba'],
    ['1995', 'Shooting Stars', 'Gombe United', null],
    ['1996', 'Udoji United', 'Jasper United', 'Sharks'],
    ['1997', 'Eagle Cement', 'Jasper United', 'Shooting Stars'],
    ['1998', 'Shooting Stars', 'Kwara United', 'Enugu Rangers'],
    ['1999', 'Lobi Stars', 'Iwuanyanwu Nationale', 'Plateau United'],
    ['2000', 'Julius Berger', 'Katsina United', 'Lobi Stars'],
    ['2001', 'Enyimba', 'NPA', 'Gombe United'],
    ['2002', 'Enyimba', 'Enugu Rangers', 'Kano Pillars'],
    ['2003', 'Enyimba', 'Julius Berger', 'Enugu Rangers'],
    ['2004', 'Dolphin', 'Enyimba', 'Bendel Insurance'],
    ['2005', 'Enyimba', 'Enugu Rangers', 'Iwuanyanwu Nationale'],
    ['2006', 'Ocean Boys', 'Nasarawa United', 'Kwara United'],
    ['2007', 'Enyimba', 'Gombe United', 'Wikki Tourists'],
    ['2007-08', 'Kano Pillars', 'Heartland', 'Bayelsa United'],
    ['2008-09', 'Bayelsa United', 'Heartland', 'Enyimba'],
    ['2009-10', 'Enyimba', 'Kano Pillars', 'Sunshine Stars'],
    ['2010-11', 'Dolphin', 'Sunshine Stars', 'Warri Wolves'],
    ['2011-12', 'Kano Pillars', 'Enugu Rangers', 'Lobi Stars'],
    ['2013', 'Kano Pillars', 'Enyimba', 'Bayelsa United'],
    ['2014', 'Kano Pillars', 'Enyimba', 'Warri Wolves'],
    ['2015', 'Enyimba', 'Warri Wolves', 'Nasarawa United'],
    ['2016', 'Enugu Rangers', 'Rivers United', 'Wikki Tourists'],
    ['2017', 'Plateau United', 'MFM', 'Enyimba'],
    ['2019', 'Enyimba', 'Kano Pillars', 'Enugu Rangers'],
    ['2020-21', 'Akwa United', 'Rivers United', 'Enyimba'],
    ['2021-22', 'Rivers United', 'Plateau United', 'Remo Stars'],
    ['2022-23', 'Enyimba', 'Remo Stars', 'Rivers United'],
    ['2023-24', 'Enugu Rangers', 'Remo Stars', 'Enyimba'],
    ['2024-25', 'Remo Stars', 'Rivers United', 'Abia Warriors'],
    ['2025-26', 'Enugu Rangers', 'Rivers United', 'Shooting Stars']
  ];

const sourceNames: Record<string, string> = {
  Enyimba: '安耶巴国际',
  'Enugu Rangers': '埃努古流浪者',
  'Julius Berger': '布里奇'
};
const specialNotes: Record<string, string> = {
  '1977': '流浪者与Stationery Stores同分、同净胜球和进球数，抽签决定流浪者冠军，不记并冠。',
  '1988': 'RSSSF只有中途积分榜；冠军按正式冠军索引，亚季军未核实，不将流浪者中途第三授为季军。',
  '1995': 'Shooting Stars冠军、Gombe United亚军有明确文字；所列积分榜未收官，最终季军留空。',
  '2000':
    '最终四队争冠组布里奇7分第一、Katsina6分第二、Lobi3分第三；不能按常规阶段布里奇第三记荣誉。',
  '2001': '最终四队争冠组安耶巴第一、NPA第二、Gombe第三、流浪者第四；常规阶段流浪者第一不计冠军。',
  '2007': '按当届最终四队争冠组；与2007-08赛季分别为两个完整联赛周期，不是同周期双冠军。',
  '2009-10': '只取38轮最终积分榜，不将赛季独立Super Four杯并入联赛。',
  '2019': '最终六队争冠组安耶巴冠军、Kano亚军、流浪者第三；流浪者小组第一不计全国冠军。',
  '2020-21':
    '最终判罚榜Akwa71、Rivers66、Enyimba66；Rivers净胜球16领先Enyimba8。吉加瓦违规球员判负更正了RSSSF未更新榜，安耶巴记季军。',
  '2022-23': '最终六队争冠组安耶巴、Remo、Rivers同9分按净胜球及进球区分，依次冠亚季，不记并冠。',
  '2025-26': '最终流浪者68分、河流联67分、射击之星60分，流浪者第九次联赛冠军。'
};
const labels = ['冠军', '亚军', '季军'];
const placements = [
  CompetitionStandingPlacement.CHAMPION,
  CompetitionStandingPlacement.RUNNER_UP,
  CompetitionStandingPlacement.THIRD_PLACE
];
export const NIGERIA_PREMIER_LEAGUE_PATCHES: SeedCompetitionPatch[] =
  NIGERIA_PREMIER_LEAGUE_PODIUMS.map(([season, ...ranked]) => {
    const year = seasonEnd(season);
    const missing = ranked.flatMap((name, i) =>
      name && !sourceNames[name] ? [`${labels[i]}${name}`] : []
    );
    return {
      competitionCode: NIGERIA_PREMIER_LEAGUE_CODE,
      name: season,
      season,
      year,
      quantity: null,
      host: '尼日利亚',
      externalUrl:
        year === 2021
          ? adjudicated2021Url
          : year <= 1979
            ? annualUrl(1972)
            : [1980, 1981, 1982, 1987].includes(year)
              ? championsUrl
              : annualUrl(year),
      standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
      includeInStats: true,
      championShare: null,
      championGroupKey: null,
      remark: [
        ranked
          .map((name, i) =>
            name ? `全国${labels[i]}：${sourceNames[name] ?? name}` : `全国${labels[i]}未核实，留空`
          )
          .join('；') + '。',
        missing.length ? `库外已核名次留空：${missing.join('、')}。` : null,
        specialNotes[season],
        ['1999', '2006'].includes(season) ? '采用最终争冠组全国排名，不按前阶段榜单授冠。' : null
      ]
        .filter(Boolean)
        .join(' '),
      standings: ranked.flatMap((sourceName, i) =>
        sourceName && sourceNames[sourceName]
          ? [
              {
                placement: placements[i],
                clubName: sourceNames[sourceName],
                standingOrder: 0,
                remark: `来源队名${sourceName}；${season}全国最终${labels[i]}。${sourceName === 'Julius Berger' ? 'Julius Berger于2010年更名布里奇，历史连续。' : ''}`
              }
            ]
          : []
      )
    };
  });
