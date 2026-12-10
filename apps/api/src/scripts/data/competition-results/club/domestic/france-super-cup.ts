import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const FRANCE_SUPER_CUP_CODE = 'FRANCE_SUPER_CUP';
export const FRANCE_SUPER_CUP_URL = 'https://en.wikipedia.org/wiki/Troph%C3%A9e_des_Champions';
const HISTORY_URL = 'https://www.rsssf.org/tablesf/fransupcuphist.html';
const DETAILS_URL = 'https://www.rsssf.org/tablesf/fransupcup-det.html';

export const FRANCE_SUPER_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: FRANCE_SUPER_CUP_CODE,
  name: '法国超级杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-09',
  sources: [
    { label: '法国超级杯沿革、历届结果', url: FRANCE_SUPER_CUP_URL },
    { label: 'RSSSF历届赛果，更新至2026', url: HISTORY_URL },
    { label: 'RSSSF早期决赛名单和共享冠军说明', url: DETAILS_URL },
    {
      label: 'LFP：2026决赛朗斯1-0巴黎圣日耳曼',
      url: 'https://ligue1.com/en/match-sheet/l1_championship_match_2636517'
    }
  ],
  notes: [
    '1955-1973及1985-1986冠军挑战赛与1995起法国超级杯合并，正式完赛50届；1949非正式前身不计，1963、1964、1974-1984、1987-1994、1996未举办或取消，不生成荣誉。',
    '只关联库内22队51冠47亚共98条。2026-12-10补入甘冈UID840的2009、2014亚军；旧图卢兹1957亚军，洛里昂2002亚军留空，不创建球队、不自动关联球员。',
    '1971马赛、雷恩共享冠军，无亚军；冠军次数各1，championShare=2使冠军分各取一半。1961摩纳哥抽签夺冠，色当亚军，不是共享。',
    '使用官方届次年，不以实际开赛年覆盖：1986届1987-01-23，1995届1996-01-03，2020届2021-01-13，2023届2024-01-03，2024届2025-01-05，2025届2026-01-08。',
    '1962、1965、1973常规比分及1985点球比分与维基总表有差异，采用RSSSF逐场记录并备注，冠亚军归属一致。',
    '国内三级杯赛FINAL_ONLY，法国系数0.85，基础1/0.5换算为0.85/0.425；仅1971共享冠军折半，不作频率或规模折减。',
    '2026朗斯1-0巴黎圣日耳曼，LFP及RSSSF确认。LFP页面显示8月17日，RSSSF及维基比赛日期为8月16日，保留日期差异说明；不影响归属2026届。'
  ]
};

export const FRANCE_SUPER_CUP_CLUBS: SeedClub[] = [
  { uid: '840', name: '甘冈' },
  { uid: '868', name: '巴黎圣日耳曼' },
  { uid: '865', name: '里昂' },
  { uid: '828', name: '圣埃蒂安' },
  { uid: '2047', name: '兰斯' },
  { uid: '826', name: '摩纳哥' },
  { uid: '846', name: '南特' },
  { uid: '851', name: '波尔多' },
  { uid: '866', name: '马赛' },
  { uid: '862', name: '尼斯' },
  { uid: '884', name: '雷恩' },
  { uid: '858', name: '里尔' },
  { uid: '871', name: '朗斯' },
  { uid: '880', name: '色当' },
  { uid: '856', name: '勒阿弗尔' },
  { uid: '876', name: '巴斯蒂亚' },
  { uid: '824', name: '欧塞尔' },
  { uid: '860', name: '尼姆' },
  { uid: '872', name: '斯特拉斯堡' },
  { uid: '2009', name: '索肖' },
  { uid: '859', name: '蒙彼利埃' },
  { uid: '886', name: '图卢兹' }
];

export const FRANCE_SUPER_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  甘冈: [0, 2],
  巴黎圣日耳曼: [14, 6],
  里昂: [8, 4],
  圣埃蒂安: [5, 1],
  兰斯: [4, 1],
  摩纳哥: [4, 4],
  南特: [3, 5],
  波尔多: [3, 4],
  马赛: [3, 4],
  尼斯: [1, 3],
  雷恩: [1, 2],
  里尔: [1, 2],
  朗斯: [1, 1],
  色当: [1, 1],
  勒阿弗尔: [1, 0],
  巴斯蒂亚: [1, 0],
  欧塞尔: [0, 2],
  尼姆: [0, 1],
  斯特拉斯堡: [0, 1],
  索肖: [0, 1],
  蒙彼利埃: [0, 1],
  图卢兹: [0, 1]
};

const FINALS: Array<[number, string, string, string]> = [
  [1955, '兰斯', '里尔', '7-1'],
  [1956, '色当', '尼斯', '1-0'],
  [1957, '圣埃蒂安', '旧图卢兹', '2-1'],
  [1958, '兰斯', '尼姆', '2-1'],
  [1959, '勒阿弗尔', '尼斯', '2-0'],
  [1960, '兰斯', '摩纳哥', '6-2'],
  [1961, '摩纳哥', '色当', '1-1，摩纳哥抽签获胜'],
  [1962, '圣埃蒂安', '兰斯', '4-3'],
  [1965, '南特', '雷恩', '4-2'],
  [1966, '兰斯', '南特', '2-0'],
  [1967, '圣埃蒂安', '里昂', '3-0'],
  [1968, '圣埃蒂安', '波尔多', '5-3'],
  [1969, '圣埃蒂安', '马赛', '3-2'],
  [1970, '尼斯', '圣埃蒂安', '2-0'],
  [1971, '马赛', '雷恩', '2-2，两队共享冠军'],
  [1972, '巴斯蒂亚', '马赛', '5-2'],
  [1973, '里昂', '南特', '1-0'],
  [1985, '摩纳哥', '波尔多', '1-1，点球8-7'],
  [1986, '波尔多', '巴黎圣日耳曼', '1-0'],
  [1995, '巴黎圣日耳曼', '南特', '2-2，点球6-5'],
  [1997, '摩纳哥', '尼斯', '5-2'],
  [1998, '巴黎圣日耳曼', '朗斯', '1-0'],
  [1999, '南特', '波尔多', '1-0'],
  [2000, '摩纳哥', '南特', '0-0，点球6-5'],
  [2001, '南特', '斯特拉斯堡', '4-1'],
  [2002, '里昂', '洛里昂', '5-1'],
  [2003, '里昂', '欧塞尔', '2-1'],
  [2004, '里昂', '巴黎圣日耳曼', '1-1，点球7-6'],
  [2005, '里昂', '欧塞尔', '4-1'],
  [2006, '里昂', '巴黎圣日耳曼', '1-1，点球5-4'],
  [2007, '里昂', '索肖', '2-1'],
  [2008, '波尔多', '里昂', '0-0，点球5-4'],
  [2009, '波尔多', '甘冈', '2-0'],
  [2010, '马赛', '巴黎圣日耳曼', '0-0，点球5-4'],
  [2011, '马赛', '里尔', '5-4'],
  [2012, '里昂', '蒙彼利埃', '2-2，点球4-2'],
  [2013, '巴黎圣日耳曼', '波尔多', '2-1'],
  [2014, '巴黎圣日耳曼', '甘冈', '2-0'],
  [2015, '巴黎圣日耳曼', '里昂', '2-0'],
  [2016, '巴黎圣日耳曼', '里昂', '4-1'],
  [2017, '巴黎圣日耳曼', '摩纳哥', '2-1'],
  [2018, '巴黎圣日耳曼', '摩纳哥', '4-0'],
  [2019, '巴黎圣日耳曼', '雷恩', '2-1'],
  [2020, '巴黎圣日耳曼', '马赛', '2-1'],
  [2021, '里尔', '巴黎圣日耳曼', '1-0'],
  [2022, '巴黎圣日耳曼', '南特', '4-0'],
  [2023, '巴黎圣日耳曼', '图卢兹', '2-0'],
  [2024, '巴黎圣日耳曼', '摩纳哥', '1-0'],
  [2025, '巴黎圣日耳曼', '马赛', '2-2，点球4-1'],
  [2026, '朗斯', '巴黎圣日耳曼', '1-0']
];

const DELAYED_DATES: Record<number, string> = {
  1986: '1987-01-23',
  1995: '1996-01-03',
  2020: '2021-01-13',
  2023: '2024-01-03',
  2024: '2025-01-05',
  2025: '2026-01-08'
};

export const FRANCE_SUPER_CUP_PATCHES: SeedCompetitionPatch[] = FINALS.map(
  ([year, champion, otherTeam, result]) => {
    const shared = year === 1971;
    const podium = [
      { placement: CompetitionStandingPlacement.CHAMPION, label: '冠军', name: champion },
      {
        placement: shared
          ? CompetitionStandingPlacement.CHAMPION
          : CompetitionStandingPlacement.RUNNER_UP,
        label: shared ? '冠军' : '亚军',
        name: otherTeam
      }
    ];
    const missing = podium.filter(
      (row) => !FRANCE_SUPER_CUP_CLUBS.some((club) => club.name === row.name)
    );
    return {
      competitionCode: FRANCE_SUPER_CUP_CODE,
      name: String(year),
      year,
      season: String(year),
      quantity: 2,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championShare: shared ? 2 : null,
      championGroupKey: shared ? `${FRANCE_SUPER_CUP_CODE}:1971` : null,
      externalUrl:
        year >= 1995
          ? `https://en.wikipedia.org/wiki/${year}_Troph%C3%A9e_des_Champions`
          : DETAILS_URL,
      remark: [
        shared
          ? '马赛、雷恩2-2共享冠军，无亚军；次数各记1，冠军分各取1/2。'
          : `冠军${champion}，亚军${otherTeam}；决赛${result}。`,
        missing.length
          ? `库外名次不关联：${missing.map((row) => `${row.label}${row.name}`).join('、')}。`
          : null,
        year === 1957 ? '旧图卢兹为1937-1967历史俱乐部，不归现代图卢兹UID886。' : null,
        year === 1961 ? '平局后抽签决定冠军，不按并列冠军处理。' : null,
        year === 1966 ? '兰斯以法乙冠军资格递补，不能由参赛倒推其为法甲或法国杯冠军。' : null,
        year === 1970 ? '尼斯以法乙冠军资格参赛，圣埃蒂安获得双冠。' : null,
        [1962, 1965, 1973, 1985].includes(year)
          ? '比分采用RSSSF逐场记录；与维基总表存在比分差异，但冠亚军一致。'
          : null,
        DELAYED_DATES[year] ? `实际比赛日期${DELAYED_DATES[year]}，仍归${year}届。` : null,
        '只录最终冠亚军，不推定季殿军，不自动关联球员。'
      ]
        .filter(Boolean)
        .join(' '),
      standings: podium.flatMap((row, index) =>
        FRANCE_SUPER_CUP_CLUBS.some((club) => club.name === row.name)
          ? [
              {
                placement: row.placement,
                standingOrder: shared ? index + 1 : 0,
                clubName: row.name,
                remark: shared ? '1971共享冠军，冠军次数1次，冠军分按1/2计。' : null
              }
            ]
          : []
      )
    };
  }
);
