import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const CZECH_CUP_CODE = 'CZECH_CUP';
export const CZECH_CUP_URL = 'https://en.wikipedia.org/wiki/Czech_Cup';

export const CZECH_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: CZECH_CUP_CODE,
  name: '捷克杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-17',
  sources: [
    { label: '捷克杯逐届决赛、日期、球场、赛季外链及冠名沿革', url: CZECH_CUP_URL },
    {
      label: 'RSSSF：捷克历届杯赛决赛，早期及捷克斯洛伐克时期分别统计',
      url: 'https://www.rsssf.org/tablest/tsjecuphist.html'
    }
  ],
  notes: [
    '1993-94至2025-26共33届现代全国杯赛。当前库内12队29冠29亚共58条；8条库外名次留空并保留来源，不自动关联球员奖杯。',
    '1993年前通向捷克斯洛伐克杯决赛的捷克地区杯赛、捷克斯洛伐克杯本身、早期慈善杯、中波希米亚杯和解放杯分别处理，不并入现代捷克杯次数。历次商业冠名统一建档。',
    '采用国内一级杯赛及FINAL_ONLY，基础冠亚军3/1.5乘默认质量系数0.5，实际为1.5/0.75分；不推定季殿军或并列季军，不作频率、规模或冠军分摊。',
    '2019-20决赛延期至2020-07-01，仍归原赛季且正常计分。2025-26卡尔维纳3-1亚布洛内茨，冠军卡尔维纳未入库、亚军已关联；2026-27进行中不录。',
    '1996-97亚军维基按Příbram实体展示，RSSSF保留FK Dukla Praha时名；按用户确认的FM截图口径，仅该过渡赛季亚军归布拉格杜克拉5640780，不归普日布拉姆131288，不作全局同名映射。每届保留赛季外链及决赛场地；历届总参赛数未逐届核实，留空，不统一套用概览135队。'
  ]
};

export const CZECH_CUP_CLUBS: SeedClub[] = [
  { uid: '476', name: '布拉格斯巴达' },
  { uid: '474', name: '布拉格斯拉维亚' },
  { uid: '475', name: '利贝雷茨' },
  { uid: '477', name: '比尔森胜利' },
  { uid: '25054603', name: '拉科夫尼克' },
  { uid: '5640780', name: '布拉格杜克拉' },
  { uid: '131288', name: '普日布拉姆' },
  { uid: '1300301', name: '俄斯特拉发矿工' },
  { uid: '468', name: '亚布洛内茨' },
  { uid: '136156', name: '博莱斯拉夫' },
  { uid: '1300309', name: '特普利采' },
  { uid: '465', name: '布尔诺' },
  { uid: '473', name: '奥洛莫茨' },
  { uid: '466', name: '德诺维茨' },
  { uid: '478', name: '日兹科夫胜利' }
];

export const CZECH_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  布拉格斯巴达: [8, 7],
  布拉格斯拉维亚: [7, 0],
  利贝雷茨: [2, 3],
  比尔森胜利: [1, 3],
  拉科夫尼克: [0, 0],
  布拉格杜克拉: [0, 1],
  普日布拉姆: [0, 0],
  俄斯特拉发矿工: [1, 3],
  亚布洛内茨: [2, 7],
  博莱斯拉夫: [2, 1],
  特普利采: [2, 0],
  布尔诺: [0, 0],
  奥洛莫茨: [2, 1],
  德诺维茨: [0, 2],
  日兹科夫胜利: [2, 1]
};

// 赛季、来源冠军/亚军、决赛日期、比分、场地。1999-2000显示统一为1999-00。
const FINAL_ROWS: Array<[string, string, string, string, string, string]> = [
  [
    '1993-94',
    'Viktoria Žižkov',
    'Sparta Prague',
    '1994-06-13',
    '2-2，加时后点球6-5',
    'Stadion Evžena Rošického, Prague'
  ],
  [
    '1994-95',
    'Hradec Králové',
    'Viktoria Žižkov',
    '1995-06-14',
    '0-0，加时后点球3-1',
    'Stadion Evžena Rošického, Prague'
  ],
  ['1995-96', 'Sparta Prague', 'Drnovice', '1996-05-22', '4-0', 'Stadion Evžena Rošického, Prague'],
  [
    '1996-97',
    'Slavia Prague',
    'Příbram',
    '1997-06-15',
    '加时1-0',
    'Stadion Evžena Rošického, Prague'
  ],
  ['1997-98', 'Jablonec', 'Drnovice', '1998-06-09', '金球2-1', 'Stadion Evžena Rošického, Prague'],
  [
    '1998-99',
    'Slavia Prague',
    'Slovan Liberec',
    '1999-05-25',
    '金球1-0',
    'Stadion Evžena Rošického, Prague'
  ],
  [
    '1999-00',
    'Slovan Liberec',
    'Baník Ratíškovice',
    '2000-05-10',
    '2-1',
    'Stadion Evžena Rošického, Prague'
  ],
  [
    '2000-01',
    'Viktoria Žižkov',
    'Sparta Prague',
    '2001-05-28',
    '金球2-1',
    'Stadion Evžena Rošického, Prague'
  ],
  [
    '2001-02',
    'Slavia Prague',
    'Sparta Prague',
    '2002-05-13',
    '2-1',
    'Stadion Evžena Rošického, Prague'
  ],
  ['2002-03', 'Teplice', 'Jablonec', '2003-05-27', '1-0', 'Stadion Evžena Rošického, Prague'],
  [
    '2003-04',
    'Sparta Prague',
    'Baník Ostrava',
    '2004-05-18',
    '2-1',
    'Stadion Evžena Rošického, Prague'
  ],
  ['2004-05', 'Baník Ostrava', 'Slovácko', '2005-05-31', '2-1', 'Andrův stadion, Olomouc'],
  [
    '2005-06',
    'Sparta Prague',
    'Baník Ostrava',
    '2006-05-19',
    '0-0，点球4-2',
    'Stadion u Nisy, Liberec'
  ],
  ['2006-07', 'Sparta Prague', 'Jablonec', '2007-05-24', '2-1', 'Stadion Evžena Rošického, Prague'],
  [
    '2007-08',
    'Sparta Prague',
    'Slovan Liberec',
    '2008-05-13',
    '0-0，点球4-3',
    'Stadion Evžena Rošického, Prague'
  ],
  ['2008-09', 'Teplice', 'Slovácko', '2009-05-27', '1-0', 'Stadion Evžena Rošického, Prague'],
  ['2009-10', 'Viktoria Plzeň', 'Jablonec', '2010-05-18', '2-1', 'Stadion Letná, Prague'],
  [
    '2010-11',
    'Mladá Boleslav',
    'Sigma Olomouc',
    '2011-05-25',
    '1-1，点球4-3',
    'Stadion v Jiráskově ulici, Jihlava'
  ],
  ['2011-12', 'Sigma Olomouc', 'Sparta Prague', '2012-05-02', '1-0', 'Stadion města Plzně, Plzeň'],
  [
    '2012-13',
    'Jablonec',
    'Mladá Boleslav',
    '2013-05-17',
    '2-2，点球5-4',
    'Letní stadion, Chomutov'
  ],
  [
    '2013-14',
    'Sparta Prague',
    'Viktoria Plzeň',
    '2014-05-17',
    '1-1，点球8-7',
    'Eden Arena, Prague'
  ],
  [
    '2014-15',
    'Slovan Liberec',
    'Jablonec',
    '2015-05-27',
    '1-1，点球3-1',
    'Městský stadion, Mladá Boleslav'
  ],
  ['2015-16', 'Mladá Boleslav', 'Jablonec', '2016-05-18', '2-0', 'Na Stínadlech, Teplice'],
  ['2016-17', 'Zlín', 'Opava', '2017-05-17', '1-0', 'Andrův stadion, Olomouc'],
  ['2017-18', 'Slavia Prague', 'Jablonec', '2018-05-09', '3-1', 'Městský stadion, Mladá Boleslav'],
  ['2018-19', 'Slavia Prague', 'Baník Ostrava', '2019-05-22', '2-0', 'Andrův stadion, Olomouc'],
  ['2019-20', 'Sparta Prague', 'Slovan Liberec', '2020-07-01', '2-1', 'Stadion u Nisy, Liberec'],
  ['2020-21', 'Slavia Prague', 'Viktoria Plzeň', '2021-05-20', '1-0', 'Doosan Arena, Plzeň'],
  [
    '2021-22',
    'Slovácko',
    'Sparta Prague',
    '2022-05-19',
    '3-1',
    'Městský fotbalový stadion Miroslava Valenty, Uherské Hradiště'
  ],
  ['2022-23', 'Slavia Prague', 'Sparta Prague', '2023-05-03', '2-0', 'Stadion Letná, Prague'],
  ['2023-24', 'Sparta Prague', 'Viktoria Plzeň', '2024-05-22', '2-1', 'Doosan Arena, Plzeň'],
  ['2024-25', 'Sigma Olomouc', 'Sparta Prague', '2025-05-14', '3-1', 'Andrův stadion, Olomouc'],
  ['2025-26', 'Karviná', 'Jablonec', '2026-05-20', '3-1', 'Malšovická aréna, Hradec Králové']
];

const existingAliases: Record<string, string> = {
  'Baník Ostrava': '俄斯特拉发矿工',
  Jablonec: '亚布洛内茨',
  'Mladá Boleslav': '博莱斯拉夫',
  Teplice: '特普利采',
  'Sigma Olomouc': '奥洛莫茨',
  Drnovice: '德诺维茨',
  'Viktoria Žižkov': '日兹科夫胜利',

  'Sparta Prague': '布拉格斯巴达',
  'Slavia Prague': '布拉格斯拉维亚',
  'Slovan Liberec': '利贝雷茨',
  'Viktoria Plzeň': '比尔森胜利'
};

export const CZECH_CUP_PATCHES: SeedCompetitionPatch[] = FINAL_ROWS.map(
  ([season, champion, runnerUp, date, score, venue]) => {
    const names = [champion, runnerUp];
    // 只覆盖1996-97过渡赛季，不把Příbram全局映射为现杜克拉。
    const clubNames = names.map((name) =>
      season === '1996-97' && name === 'Příbram' ? '布拉格杜克拉' : existingAliases[name]
    );
    const labels = ['冠军', '亚军'];
    const placements = [
      CompetitionStandingPlacement.CHAMPION,
      CompetitionStandingPlacement.RUNNER_UP
    ];
    const missing = names.flatMap((name, index) =>
      clubNames[index] ? [] : [`${labels[index]}${name}`]
    );
    const pageSeason =
      season === '1999-00' ? '1999%E2%80%932000' : season.replace('-', '%E2%80%93');
    return {
      competitionCode: CZECH_CUP_CODE,
      name: season,
      season,
      year: Number(season.slice(0, 4)) + 1,
      host: venue,
      quantity: null,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championGroupKey: null,
      championShare: null,
      externalUrl: `https://en.wikipedia.org/wiki/${pageSeason}_Czech_Cup`,
      remark: [
        names
          .map((name, index) => `${labels[index]}${clubNames[index] ?? name}（来源名${name}）`)
          .join('，') + '。',
        `决赛${date}，${score}。`,
        missing.length ? `库外名次留空：${missing.join('、')}。` : null,
        season === '1996-97'
          ? '亚军维基按Příbram实体展示，RSSSF保留FK Dukla Praha时名；按用户确认的FM截图口径，该过渡赛季亚军归布拉格杜克拉5640780，不重复归普日布拉姆。'
          : null,
        season === '2019-20' ? '决赛延期至2020-07-01，仍归2019-20赛季，正常计分。' : null,
        '仅冠亚军，不推定季殿军；总参赛数未逐届核实，留空。'
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, index) =>
        clubNames[index]
          ? [
              {
                placement: placements[index],
                clubName: clubNames[index],
                remark:
                  season === '1996-97' && index === 1
                    ? '决赛亚军；当时名FK Dukla Praha，维基按Příbram展示；按用户确认的FM截图口径归现布拉格杜克拉，不重复计入普日布拉姆。'
                    : `决赛${labels[index]}；来源名${name}。`
              }
            ]
          : []
      )
    };
  }
);
