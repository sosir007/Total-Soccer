import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const JAPAN_SUPER_CUP_CODE = 'JAPAN_SUPER_CUP';
export const JAPAN_SUPER_CUP_URL = 'https://en.wikipedia.org/wiki/Japanese_Super_Cup';
const HISTORY_URL = 'https://www.jleague.jp/supercup/2025/outline/history.html';
const JSL_HISTORY_URL = `${JAPAN_SUPER_CUP_URL}#Super_Cup_in_JSL_era`;

export const JAPAN_SUPER_CUP_EXPECTED = { editions: 33, standings: 66 };
export const JAPAN_SUPER_CUP_DESCRIPTION =
  '日本超级杯历史荣誉，纳入已核实的1984年JSL时期超级杯及1994-2025现代32届。现代赛事由日本足协与J联赛主办，1994首届；通常由上一届联赛冠军与天皇杯冠军参加，双冠时替补按当届规则确定。1977-1983旧阶段未在本批扩展，完整性标否。按超级杯自身比赛年份归档，旧阶段与现代阶段逐届注明。1994-2021富士施乐冠名，2022起富士胶片冠名。';

export const JAPAN_SUPER_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: JAPAN_SUPER_CUP_CODE,
  name: '日本超级杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-28',
  sources: [
    { label: 'J联赛官方历届超级杯，1994首届及2022冠名变更', url: HISTORY_URL },
    {
      label: 'RSSSF历届超级杯决赛与逐队次数',
      url: 'https://www.rsssf.org/tablesj/japsupcuphist.html'
    },
    { label: '2025官方赛事资料及广岛第五次夺冠', url: 'https://www.jleague.jp/supercup/2025/' },
    { label: 'JSL时期超级杯历史，1984读卖2-0日产', url: JSL_HISTORY_URL }
  ],
  notes: [
    '已核实并录入1984旧超级杯及1994-2025现代32届，共33届，关联库内18队33冠33亚66条。1984-03-25读卖2-0日产，冠军归东京绿茵1196、亚军归横滨水手1198；沿用国内三级杯赛计分。',
    '1977-1983旧阶段不在本批补录范围，部分比赛兼作JSL开幕联赛，需逐届核实，不机械扩展或推定名次；dataComplete=false。',
    '国内三级杯赛CLUB_DOMESTIC_LEVEL_3_CUP、FINAL_ONLY，仅冠亚军；基础1/0.5乘日本默认国家系数0.5后为0.5/0.25分，无频率、规模或冠军分摊，不推定季殿军。',
    '按超级杯自身比赛年份归档，不按前一年参赛资格来源年份归档。联赛/天皇杯双冠时替补规则按当届核实，不从参赛资格反推其他奖杯；2025神户双冠，联赛亚军广岛参赛并夺杯。',
    '川崎绿茵及Tokyo Verdy 1969映射东京绿茵1196；平塚比马映射湘南比马1184；名古屋Grampus Eight映射名古屋鲸鱼1191；横滨飞翼不并入横滨水手。',
    'Fuji Xerox与2022起Fujifilm冠名沿用同一赛事，与天皇杯、日联杯及骏河银行杯独立。保留现行分类，不凭赞助变化认定停办；2026及后续举办安排尚未核实，本批不预录。',
    '每届两队，参赛数2；逐届外链优先采用RSSSF总表明确提供的资料页，部分页名为上一年但列次年超级杯，其余采用官方历史总表，2025采用当届官网。不自动关联球员奖杯。'
  ]
};

export const JAPAN_SUPER_CUP_CLUBS: SeedClub[] = [
  { uid: '1189', name: '鹿岛鹿角' },
  { uid: '1193', name: '广岛三箭' },
  { uid: '117296', name: '川崎前锋' },
  { uid: '1188', name: '磐田喜悦' },
  { uid: '1196', name: '东京绿茵' },
  { uid: '1186', name: '大阪钢巴' },
  { uid: '1195', name: '浦和红钻' },
  { uid: '1191', name: '名古屋鲸鱼' },
  { uid: '1194', name: '清水心跳' },
  { uid: '1198', name: '横滨水手' },
  { uid: '106844', name: '神户胜利船' },
  { uid: '1190', name: '柏太阳神' },
  { uid: '1185', name: '大阪樱花' },
  { uid: '1184', name: '湘南比马' },
  { uid: '107313', name: 'FC东京' },
  { uid: '1197', name: '横滨飞翼' },
  { uid: '1192', name: '京都不死鸟' },
  { uid: '107314', name: '甲府风林' }
];

export const JAPAN_SUPER_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  鹿岛鹿角: [6, 4],
  广岛三箭: [5, 0],
  川崎前锋: [3, 2],
  磐田喜悦: [3, 1],
  东京绿茵: [4, 1],
  大阪钢巴: [2, 5],
  浦和红钻: [2, 4],
  名古屋鲸鱼: [2, 1],
  清水心跳: [2, 1],
  横滨水手: [1, 6],
  神户胜利船: [1, 2],
  柏太阳神: [1, 1],
  大阪樱花: [1, 0],
  湘南比马: [0, 1],
  FC东京: [0, 1],
  横滨飞翼: [0, 1],
  京都不死鸟: [0, 1],
  甲府风林: [0, 1]
};

export const JAPAN_SUPER_CUP_ROWS: Array<[number, string, string]> = [
  [1984, '东京绿茵', '横滨水手'],
  [1994, '东京绿茵', '横滨飞翼'],
  [1995, '东京绿茵', '湘南比马'],
  [1996, '名古屋鲸鱼', '横滨水手'],
  [1997, '鹿岛鹿角', '东京绿茵'],
  [1998, '鹿岛鹿角', '磐田喜悦'],
  [1999, '鹿岛鹿角', '清水心跳'],
  [2000, '磐田喜悦', '名古屋鲸鱼'],
  [2001, '清水心跳', '鹿岛鹿角'],
  [2002, '清水心跳', '鹿岛鹿角'],
  [2003, '磐田喜悦', '京都不死鸟'],
  [2004, '磐田喜悦', '横滨水手'],
  [2005, '东京绿茵', '横滨水手'],
  [2006, '浦和红钻', '大阪钢巴'],
  [2007, '大阪钢巴', '浦和红钻'],
  [2008, '广岛三箭', '鹿岛鹿角'],
  [2009, '鹿岛鹿角', '大阪钢巴'],
  [2010, '鹿岛鹿角', '大阪钢巴'],
  [2011, '名古屋鲸鱼', '鹿岛鹿角'],
  [2012, '柏太阳神', 'FC东京'],
  [2013, '广岛三箭', '柏太阳神'],
  [2014, '广岛三箭', '横滨水手'],
  [2015, '大阪钢巴', '浦和红钻'],
  [2016, '广岛三箭', '大阪钢巴'],
  [2017, '鹿岛鹿角', '浦和红钻'],
  [2018, '大阪樱花', '川崎前锋'],
  [2019, '川崎前锋', '浦和红钻'],
  [2020, '神户胜利船', '横滨水手'],
  [2021, '川崎前锋', '大阪钢巴'],
  [2022, '浦和红钻', '川崎前锋'],
  [2023, '横滨水手', '甲府风林'],
  [2024, '川崎前锋', '神户胜利船'],
  [2025, '广岛三箭', '神户胜利船']
];

const existingNames = new Set(JAPAN_SUPER_CUP_CLUBS.map((c) => c.name));
const missingEnglish: Record<string, string> = {
  横滨飞翼: 'Yokohama Flugels',
  京都不死鸟: 'Kyoto Sanga FC',
  甲府风林: 'Ventforet Kofu'
};
// 使用RSSSF总表给出的实际路径，不把上一年资料页误作届次年份。
const sourceFiles: Record<number, string> = {
  1997: 'jap97',
  1999: 'jap98',
  2000: 'jap99',
  2001: 'jap00',
  2002: 'jap01',
  2003: 'jap02',
  2004: 'jap03',
  2005: 'jap04',
  2006: 'jpn05',
  2007: 'jpn06',
  2008: 'jpn07',
  2009: 'jpncup08'
};

export const JAPAN_SUPER_CUP_PATCHES: SeedCompetitionPatch[] = JAPAN_SUPER_CUP_ROWS.map(
  ([year, champion, runnerUp]) => {
    const names = [champion, runnerUp];
    const labels = ['冠军', '亚军'];
    const placements = [
      CompetitionStandingPlacement.CHAMPION,
      CompetitionStandingPlacement.RUNNER_UP
    ];
    const missing = names.flatMap((name, index) =>
      existingNames.has(name) ? [] : [`${labels[index]}${name}（${missingEnglish[name]}）`]
    );
    return {
      competitionCode: JAPAN_SUPER_CUP_CODE,
      name: String(year),
      year,
      season: String(year),
      host: '日本',
      quantity: 2,
      ...(year === 1984 ? { includeInStats: true } : {}),
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championGroupKey: null,
      championShare: null,
      externalUrl:
        year === 1984
          ? JSL_HISTORY_URL
          : year === 2025
            ? 'https://www.jleague.jp/supercup/2025/'
            : sourceFiles[year]
              ? `https://www.rsssf.org/tablesj/${sourceFiles[year]}.html`
              : HISTORY_URL,
      remark: [
        `冠军${champion}，亚军${runnerUp}。`,
        year === 1984
          ? 'JSL时期超级杯，1984-03-25读卖2-0日产；读卖归东京绿茵1196，日产归横滨水手1198。与1994起现代阶段分别注明，不与1984联赛或天皇杯混同。'
          : null,
        missing.length ? `库外名次留空：${missing.join('、')}；不新增球队。` : null,
        year === 1994 ? '横滨飞翼独立队史，亚军不归横滨水手。' : null,
        year === 1995 ? '来源时名Bellmare Hiratsuka映射湘南比马。' : null,
        [1994, 1995, 1997, 2005].includes(year)
          ? 'Verdy Kawasaki或Tokyo Verdy 1969对应东京绿茵，不是川崎前锋。'
          : null,
        year === 2025
          ? '神户包揽2024联赛和天皇杯，2024联赛亚军广岛参赛并于2025-02-08夺冠；不把本届记入2024。'
          : null,
        '按超级杯自身年份归档，只录冠亚军，不推定季殿军。'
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

export const JAPAN_SUPER_CUP_EARLY_EDITIONS = JAPAN_SUPER_CUP_PATCHES.filter(
  (edition) => edition.year === 1984
);
export const JAPAN_SUPER_CUP_MODERN_EDITIONS = JAPAN_SUPER_CUP_PATCHES.filter(
  (edition) => edition.year! >= 1994
);
