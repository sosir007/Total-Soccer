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
  lastVerifiedAt: '2026-12-09',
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
    '仅录1994-95至2019-20现代法国联赛杯26届，法国职业足球联盟LFP主办，已停办；关联库内17队24冠23亚共47条，2026-12-10补入甘冈UID840的2018-19亚军，不新增球队、不自动关联球员。',
    '1953-1965德拉戈杯、1960年代同名杯赛及1982-1994夏季杯/旧联赛杯分别处理，不并入现代26届；斯特拉斯堡三冠、朗斯一冠、梅斯一冠均按现代赛事统计。与法国杯、法国超级杯独立。',
    '五个库外名次留空并在届次备注保留原始结果：1999-2000冠军Gueugnon、2001-02亚军Lorient、2004-05亚军Caen、2005-06冠军Nancy、2008-09亚军Vannes。',
    '2019-20决赛因疫情延期至2020年7月31日，巴黎圣日耳曼与里昂加时后0-0，巴黎点球6-5夺冠，仍归原赛季，不取消、不折半；2020-21起不建届次。',
    '沿用CLUB_DOMESTIC_LEVEL_2_CUP，国内二级为项目计分档位，仅录最终冠亚军FINAL_ONLY；基础2/1乘法国国家系数0.85后为1.7/0.85分，无频率、规模或冠军分摊，不推定季殿军。',
    '各届总参赛数未逐届核实，暂留空；逐届外链采用RSSSF决赛总表实际提供的赛季详情。'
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
  { uid: '858', name: '里尔' }
];

// 冠/亚，独立于逐届数据保留已核次数，供预检和回读。
export const FRANCE_LEAGUE_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  甘冈: [0, 1],
  巴黎圣日耳曼: [9, 1],
  波尔多: [3, 3],
  马赛: [3, 0],
  斯特拉斯堡: [3, 0],
  里昂: [1, 5],
  摩纳哥: [1, 3],
  朗斯: [1, 1],
  梅斯: [1, 1],
  索肖: [1, 1],
  圣埃蒂安: [1, 0],
  巴斯蒂亚: [0, 2],
  南特: [0, 1],
  尼斯: [0, 1],
  蒙彼利埃: [0, 1],
  雷恩: [0, 1],
  里尔: [0, 1]
};

// 库外名称保留来源写法，避免映射到不同历史实体。
export const FRANCE_LEAGUE_CUP_MISSING_CLUBS = [
  { sourceName: 'Gueugnon', names: ['格尼翁', '格尼翁足球俱乐部', 'Gueugnon', 'FC Gueugnon'] },
  { sourceName: 'Lorient', names: ['洛里昂', '罗连安特', 'Lorient', 'FC Lorient'] },
  { sourceName: 'Caen', names: ['卡昂', '卡昂足球俱乐部', 'Caen', 'SM Caen'] },
  { sourceName: 'Nancy', names: ['南锡', '南锡洛林', 'Nancy', 'AS Nancy', 'AS Nancy Lorraine'] },
  { sourceName: 'Vannes', names: ['瓦讷', '瓦讷足球俱乐部', 'Vannes', 'Vannes OC'] }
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

export const FRANCE_LEAGUE_CUP_PATCHES: SeedCompetitionPatch[] = FINAL_ROWS.map(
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
