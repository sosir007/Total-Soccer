import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const FRANCE_LEAGUE_CUP_CODE = 'FRANCE_LEAGUE_CUP';
export const FRANCE_LEAGUE_CUP_URL = 'https://en.wikipedia.org/wiki/Coupe_de_la_Ligue';
const HISTORY_URL = 'https://www.rsssf.org/tablesf/franleagcuphist.html';

export const FRANCE_LEAGUE_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: FRANCE_LEAGUE_CUP_CODE,
  name: '法国联赛杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-28',
  sources: [
    {
      label: 'RSSSF：法国历届联赛杯决赛与历史赛事边界',
      url: HISTORY_URL,
      remark: '逐届冠亚军及赛季外链已读取，现代赛事26届与早期同名赛事分别列出。'
    },
    {
      label: 'RSSSF：2019-20法国赛事，末届决赛于2020年7月31日完赛',
      url: 'https://www.rsssf.org/tablesf/fran2020.html#coupeligue'
    },
    {
      label: '法国联赛杯基本资料参考',
      url: FRANCE_LEAGUE_CUP_URL,
      remark: '录入方案整理时该页面加载超时，逐届结果采用已读取的RSSSF档案。'
    }
  ],
  notes: [
    '按用户确认的完整队史口径，将1963-64、1964-65早期联赛杯两届、1982至1994夏季杯/旧联赛杯六届与1994-95至2019-20现代26届统一累计，共34届，已停办；阶段差异逐届保留，不表示组织制度连续。',
    '关联库内20队30冠27亚57条；本批早期8届补入6冠4亚10条13.6分，不新增球队、不自动关联球员。梅斯2冠1亚、斯特拉斯堡4冠、朗斯2冠1亚，兰斯与朗斯为不同球队。',
    '1953-1965德拉戈杯保持独立，与法国杯、法国超级杯不混合。早期冠军不一律回填为上一赛季：梅斯1986决赛于12月9日举行，记1986；斯特拉斯堡首冠采用1963-64、结束年1964。',
    '11个库外名次保留来源：现代五项为Gueugnon冠军、Lorient/Caen/Vannes亚军、Nancy冠军；早期六项为Rouen及Toulon各一亚、Laval两冠、Nancy与Niort各一亚。Laval、Nancy等球队当前未入库，不误归相近名称实体。',
    '2019-20决赛因疫情延期至2020年7月31日，巴黎圣日耳曼与里昂加时后0-0，巴黎点球6-5夺冠，仍归原赛季，不取消、不折半；2020-21起不建届次。',
    '沿用CLUB_DOMESTIC_LEVEL_2_CUP，国内二级为项目计分档位，仅录最终冠亚军FINAL_ONLY；基础2/1乘法国国家系数0.85后为1.7/0.85分，无频率、规模或冠军分摊，不推定季殿军。',
    '各届总参赛数未逐届核实，暂留空；逐届外链采用RSSSF决赛总表实际提供的赛季详情。1991仅限二级球队参赛仍保留早期联赛杯身份，沿用用户确认的统一计分档位。'
  ]
};

export const FRANCE_LEAGUE_CUP_CLUBS: SeedClub[] = [
  { uid: '840', name: '甘冈' },
  { uid: '868', name: '巴黎圣日耳曼' },
  { uid: '851', name: '波尔多' },
  { uid: '866', name: '马赛' },
  { uid: '872', name: '斯特拉斯堡' },
  { uid: '865', name: '里昂' },
  { uid: '826', name: '摩纳哥' },
  { uid: '871', name: '朗斯' },
  { uid: '844', name: '梅斯' },
  { uid: '2009', name: '索肖' },
  { uid: '828', name: '圣埃蒂安' },
  { uid: '876', name: '巴斯蒂亚' },
  { uid: '846', name: '南特' },
  { uid: '862', name: '尼斯' },
  { uid: '859', name: '蒙彼利埃' },
  { uid: '884', name: '雷恩' },
  { uid: '858', name: '里尔' },
  { uid: '2047', name: '兰斯' },
  { uid: '825', name: '戛纳' },
  { uid: '875', name: '昂热' }
];

// 冠/亚，独立于逐届数据保留已核次数，供预检和回读。
export const FRANCE_LEAGUE_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  甘冈: [0, 1],
  巴黎圣日耳曼: [9, 1],
  波尔多: [3, 3],
  马赛: [3, 0],
  斯特拉斯堡: [4, 0],
  里昂: [1, 5],
  摩纳哥: [1, 4],
  朗斯: [2, 1],
  梅斯: [2, 1],
  索肖: [1, 1],
  圣埃蒂安: [1, 0],
  巴斯蒂亚: [0, 2],
  南特: [1, 1],
  尼斯: [0, 1],
  蒙彼利埃: [1, 2],
  雷恩: [0, 1],
  里尔: [0, 1],
  兰斯: [1, 0],
  戛纳: [0, 1],
  昂热: [0, 1]
};
export const FRANCE_LEAGUE_CUP_EXPECTED = { editions: 34, standings: 57 };

// 库外名称保留来源写法，避免映射到不同历史实体。
export const FRANCE_LEAGUE_CUP_MISSING_CLUBS = [
  { sourceName: 'Gueugnon', names: ['格尼翁', '格尼翁足球俱乐部', 'Gueugnon', 'FC Gueugnon'] },
  { sourceName: 'Lorient', names: ['洛里昂', '罗连安特', 'Lorient', 'FC Lorient'] },
  { sourceName: 'Caen', names: ['卡昂', '卡昂足球俱乐部', 'Caen', 'SM Caen'] },
  { sourceName: 'Nancy', names: ['南锡', '南锡洛林', 'Nancy', 'AS Nancy', 'AS Nancy Lorraine'] },
  { sourceName: 'Vannes', names: ['瓦讷', '瓦讷足球俱乐部', 'Vannes', 'Vannes OC'] },
  { sourceName: 'Rouen', names: ['鲁昂', '卢昂', 'Rouen', 'FC Rouen'] },
  { sourceName: 'Toulon', names: ['土伦', 'Toulon', 'SC Toulon'] },
  { sourceName: 'Laval', names: ['拉瓦尔', '拉瓦勒', 'Laval', 'Stade Lavallois'] },
  { sourceName: 'Niort', names: ['尼奥尔', 'Niort', 'Chamois Niortais'] }
];

const FINAL_ROWS: Array<[season: string, champion: string, runnerUp: string]> = [
  ['1994-95', '巴黎圣日耳曼', '巴斯蒂亚'],
  ['1995-96', '梅斯', '里昂'],
  ['1996-97', '斯特拉斯堡', '波尔多'],
  ['1997-98', '巴黎圣日耳曼', '波尔多'],
  ['1998-99', '朗斯', '梅斯'],
  ['1999-2000', 'Gueugnon', '巴黎圣日耳曼'],
  ['2000-01', '里昂', '摩纳哥'],
  ['2001-02', '波尔多', 'Lorient'],
  ['2002-03', '摩纳哥', '索肖'],
  ['2003-04', '索肖', '南特'],
  ['2004-05', '斯特拉斯堡', 'Caen'],
  ['2005-06', 'Nancy', '尼斯'],
  ['2006-07', '波尔多', '里昂'],
  ['2007-08', '巴黎圣日耳曼', '朗斯'],
  ['2008-09', '波尔多', 'Vannes'],
  ['2009-10', '马赛', '波尔多'],
  ['2010-11', '马赛', '蒙彼利埃'],
  ['2011-12', '马赛', '里昂'],
  ['2012-13', '圣埃蒂安', '雷恩'],
  ['2013-14', '巴黎圣日耳曼', '里昂'],
  ['2014-15', '巴黎圣日耳曼', '巴斯蒂亚'],
  ['2015-16', '巴黎圣日耳曼', '里尔'],
  ['2016-17', '巴黎圣日耳曼', '摩纳哥'],
  ['2017-18', '巴黎圣日耳曼', '摩纳哥'],
  ['2018-19', '斯特拉斯堡', '甘冈'],
  ['2019-20', '巴黎圣日耳曼', '里昂']
];

const existingNames = new Set(FRANCE_LEAGUE_CUP_CLUBS.map((club) => club.name));

// 路径模式来自已读取的RSSSF总表链接：1995-1997全年页、1998-2009专页、2010-2020全年页锚点。
function seasonUrl(year: number) {
  const suffix = String(year).slice(-2);
  if (year <= 1997) return `https://www.rsssf.org/tablesf/fran${suffix}.html`;
  if (year <= 2009) return `https://www.rsssf.org/tablesf/franleagcup${suffix}.html`;
  return `https://www.rsssf.org/tablesf/fran${year}.html#coupeligue`;
}

export const FRANCE_LEAGUE_CUP_MODERN_EDITIONS: SeedCompetitionPatch[] = FINAL_ROWS.map(
  ([season, champion, runnerUp]) => {
    const year = Number(season.slice(0, 4)) + 1;
    const names = [champion, runnerUp];
    const labels = ['冠军', '亚军'];
    const placements = [
      CompetitionStandingPlacement.CHAMPION,
      CompetitionStandingPlacement.RUNNER_UP
    ];
    const missing = names.flatMap((name, index) =>
      existingNames.has(name) ? [] : [`${labels[index]}${name}`]
    );
    return {
      competitionCode: FRANCE_LEAGUE_CUP_CODE,
      name: season,
      season,
      year,
      host: null,
      quantity: null,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championGroupKey: null,
      championShare: null,
      externalUrl: seasonUrl(year),
      remark: [
        `冠军${champion}，亚军${runnerUp}。`,
        missing.length ? `库外名次留空：${missing.join('、')}；不新增球队。` : null,
        year === 2020
          ? '决赛因疫情延期至2020年7月31日，巴黎圣日耳曼与里昂加时后0-0，巴黎点球6-5夺冠，仍归2019-20赛季，不折半。'
          : null,
        '现代法国联赛杯；只录最终冠亚军，不推定季殿军；总参赛队数未逐届核实，暂留空。'
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((clubName, index) =>
        existingNames.has(clubName)
          ? [{ placement: placements[index], clubName, remark: null }]
          : []
      )
    };
  }
);

const EARLY_FINALS: Array<[string, number, string, string, string, string]> = [
  [
    '1963-64',
    1964,
    '斯特拉斯堡',
    'Rouen',
    '64',
    '早期联赛杯；决赛1964-01-01，斯特拉斯堡2-0鲁昂。RSSSF总索引写1963，采用单届详情1963-64及实际结束年1964。'
  ],
  ['1964-65', 1965, '南特', 'Toulon', '65', '早期联赛杯；南特4-1土伦，保留1964-65届名。'],
  ['1982', 1982, 'Laval', 'Nancy', '82', '夏季杯Coupe d’Eté；拉瓦尔3-2南锡。'],
  ['1984', 1984, 'Laval', '摩纳哥', '84', '夏季杯/旧联赛杯；拉瓦尔3-1摩纳哥。'],
  [
    '1986',
    1986,
    '梅斯',
    '戛纳',
    '86',
    '旧联赛杯；决赛1986-12-09，梅斯加时2-1戛纳；不标为1985-86。'
  ],
  [
    '1991',
    1991,
    '兰斯',
    'Niort',
    '91',
    '旧联赛杯；本届仅二级球队参加，兰斯0-0尼奥尔，加时后点球4-3。'
  ],
  ['1992', 1992, '蒙彼利埃', '昂热', '92', '旧联赛杯；蒙彼利埃3-1昂热。'],
  [
    '1994',
    1994,
    '朗斯',
    '蒙彼利埃',
    '94',
    '旧联赛杯；朗斯3-2蒙彼利埃，与现代1994-95首届独立，不折半。'
  ]
];

export const FRANCE_LEAGUE_CUP_EARLY_EDITIONS: SeedCompetitionPatch[] = EARLY_FINALS.map(
  ([season, year, champion, runnerUp, suffix, note]) => {
    const names = [champion, runnerUp];
    const labels = ['冠军', '亚军'];
    return {
      competitionCode: FRANCE_LEAGUE_CUP_CODE,
      name: season,
      season,
      year,
      quantity: null,
      host: null,
      championGroupKey: null,
      championShare: null,
      includeInStats: true,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      externalUrl: `https://www.rsssf.org/tablesf/franleagcup${suffix}.html`,
      remark: [
        note,
        '按用户确认与现代联赛杯合并累计荣誉和计分；德拉戈杯独立。',
        ...names.flatMap((name, index) =>
          existingNames.has(name) ? [] : [`库外${labels[index]}${name}留空，未新建球队。`]
        )
      ].join(' '),
      standings: names.flatMap((clubName, index) =>
        existingNames.has(clubName)
          ? [
              {
                placement:
                  index === 0
                    ? CompetitionStandingPlacement.CHAMPION
                    : CompetitionStandingPlacement.RUNNER_UP,
                clubName,
                remark: note
              }
            ]
          : []
      )
    };
  }
);

export const FRANCE_LEAGUE_CUP_PATCHES = [
  ...FRANCE_LEAGUE_CUP_EARLY_EDITIONS,
  ...FRANCE_LEAGUE_CUP_MODERN_EDITIONS
];
