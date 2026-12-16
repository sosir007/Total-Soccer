import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const JAPAN_J1_LEAGUE_CODE = 'JAPAN_J1_LEAGUE';
export const JAPAN_J1_LEAGUE_URL = 'https://en.wikipedia.org/wiki/J1_League';
export const JAPAN_J1_LEAGUE_METADATA: CompetitionDataMetadata = {
  competitionCode: JAPAN_J1_LEAGUE_CODE,
  name: '日本职业足球甲级联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-16',
  sources: [
    { label: 'J1联赛资料入口；本次访问超时，逐季核对采用以下来源', url: JAPAN_J1_LEAGUE_URL },
    { label: 'RSSSF职业时代历届冠军', url: 'https://www.rsssf.org/tablesj/japchamp.html' },
    { label: 'RSSSF早期阶段榜及总决赛', url: 'https://www.rsssf.org/tablesj/japhist.html' },
    {
      label: 'J联赛官方1999年度表：柏太阳神第三，冠亚由总决赛决定',
      url: 'https://data.j-league.or.jp/SFRT03/?yearId=1999&competitionFrameId=1&competitionSectionId=0&search=search'
    },
    { label: 'RSSSF2025最终榜', url: 'https://www.rsssf.org/tablesj/jpn2025.html' }
  ],
  notes: [
    '1993-2025共33届，关联库内19队33冠33亚33季共99条；本次补齐横滨飞翼、千叶市原、仙台七夕、町田泽维亚、京都不死鸟的六个年度名次，不自动关联球员奖杯。',
    '1993-1998顶级J联赛与1999起J1连续建档，1965-1991/92旧JSL不混入。2026百年构想过渡赛事不直接计为普通J1冠军；2026-27未完赛不预录。',
    '两阶段时期只录年度最终前三，冠军和亚军按总决赛结果；1999、2000及2015、2016等不机械采用全年积分排序。2002磐田、2003横滨包揽两阶段仍每年仅计一次冠军，不折半。',
    '川崎绿茵、Verdy Kawasaki及Tokyo Verdy 1969映射现有东京绿茵1196，不是川崎前锋；Nagoya Grampus Eight映射名古屋鲸鱼1191；横滨Marinos与F. Marinos统一到1198，但不继承横滨飞翼名次。',
    '国内一级联赛基础8/3.2/2乘日本默认国家系数0.5，实际4/1.6/1分，无频率、规模或冠军分摊；每届附RSSSF赛季资料链接，只关联俱乐部，不自动给球员添加奖杯。'
  ]
};

export const JAPAN_J1_LEAGUE_CLUBS: SeedClub[] = [
  { uid: '1189', name: '鹿岛鹿角' },
  { uid: '1198', name: '横滨水手' },
  { uid: '117296', name: '川崎前锋' },
  { uid: '1188', name: '磐田喜悦' },
  { uid: '1193', name: '广岛三箭' },
  { uid: '1196', name: '东京绿茵' },
  { uid: '1186', name: '大阪钢巴' },
  { uid: '106844', name: '神户胜利船' },
  { uid: '1195', name: '浦和红钻' },
  { uid: '1191', name: '名古屋鲸鱼' },
  { uid: '1190', name: '柏太阳神' },
  { uid: '1194', name: '清水心跳' },
  { uid: '1185', name: '大阪樱花' },
  { uid: '107313', name: 'FC东京' },
  { uid: '1192', name: '京都不死鸟' },
  { uid: '1197', name: '横滨飞翼' },
  { uid: '788837', name: '町田泽维亚' },
  { uid: '107283', name: '仙台七夕' },
  { uid: '1187', name: '千叶市原' }
];

// 年度总冠/总亚/总季，阶段冠军不另录；库外名次保留在原始表和届次备注中。
export const JAPAN_J1_LEAGUE_ROWS: Array<[number, string, string, string]> = [
  [1993, '东京绿茵', '鹿岛鹿角', '清水心跳'],
  [1994, '东京绿茵', '广岛三箭', '鹿岛鹿角'],
  [1995, '横滨水手', '东京绿茵', '名古屋鲸鱼'],
  [1996, '鹿岛鹿角', '名古屋鲸鱼', '横滨飞翼'],
  [1997, '磐田喜悦', '鹿岛鹿角', '横滨水手'],
  [1998, '鹿岛鹿角', '磐田喜悦', '清水心跳'],
  [1999, '磐田喜悦', '清水心跳', '柏太阳神'],
  [2000, '鹿岛鹿角', '横滨水手', '柏太阳神'],
  [2001, '鹿岛鹿角', '磐田喜悦', '千叶市原'],
  [2002, '磐田喜悦', '横滨水手', '大阪钢巴'],
  [2003, '横滨水手', '磐田喜悦', '千叶市原'],
  [2004, '横滨水手', '浦和红钻', '大阪钢巴'],
  [2005, '大阪钢巴', '浦和红钻', '鹿岛鹿角'],
  [2006, '浦和红钻', '川崎前锋', '大阪钢巴'],
  [2007, '鹿岛鹿角', '浦和红钻', '大阪钢巴'],
  [2008, '鹿岛鹿角', '川崎前锋', '名古屋鲸鱼'],
  [2009, '鹿岛鹿角', '川崎前锋', '大阪钢巴'],
  [2010, '名古屋鲸鱼', '大阪钢巴', '大阪樱花'],
  [2011, '柏太阳神', '名古屋鲸鱼', '大阪钢巴'],
  [2012, '广岛三箭', '仙台七夕', '浦和红钻'],
  [2013, '广岛三箭', '横滨水手', '川崎前锋'],
  [2014, '大阪钢巴', '浦和红钻', '鹿岛鹿角'],
  [2015, '广岛三箭', '大阪钢巴', '浦和红钻'],
  [2016, '鹿岛鹿角', '浦和红钻', '川崎前锋'],
  [2017, '川崎前锋', '鹿岛鹿角', '大阪樱花'],
  [2018, '川崎前锋', '广岛三箭', '鹿岛鹿角'],
  [2019, '横滨水手', 'FC东京', '鹿岛鹿角'],
  [2020, '川崎前锋', '大阪钢巴', '名古屋鲸鱼'],
  [2021, '川崎前锋', '横滨水手', '神户胜利船'],
  [2022, '横滨水手', '川崎前锋', '广岛三箭'],
  [2023, '神户胜利船', '横滨水手', '广岛三箭'],
  [2024, '神户胜利船', '广岛三箭', '町田泽维亚'],
  [2025, '鹿岛鹿角', '柏太阳神', '京都不死鸟']
];

const missingEnglish: Record<string, string> = {
  横滨飞翼: 'Yokohama Flugels',
  千叶市原: 'JEF United Ichihara Chiba',
  仙台七夕: 'Vegalta Sendai',
  町田泽维亚: 'FC Machida Zelvia',
  京都不死鸟: 'Kyoto Sanga FC'
};
const existingNames = new Set(JAPAN_J1_LEAGUE_CLUBS.map((club) => club.name));

function quantityFor(year: number) {
  if (year <= 1996) return 10 + (year - 1993) * 2;
  if (year === 1997) return 17;
  if (year === 1998) return 18;
  if (year <= 2004) return 16;
  return year === 2021 || year >= 2024 ? 20 : 18;
}

function sourceFor(year: number) {
  const file =
    year <= 2004
      ? `jap${String(year).slice(2)}`
      : year <= 2009
        ? `jpn${String(year).slice(2)}`
        : `jpn${year}`;
  return `https://www.rsssf.org/tablesj/${file}.html`;
}

export const JAPAN_J1_LEAGUE_PATCHES: SeedCompetitionPatch[] = JAPAN_J1_LEAGUE_ROWS.map(
  ([year, champion, runnerUp, thirdPlace]) => {
    const names = [champion, runnerUp, thirdPlace];
    const labels = ['冠军', '亚军', '季军'];
    const placements = [
      CompetitionStandingPlacement.CHAMPION,
      CompetitionStandingPlacement.RUNNER_UP,
      CompetitionStandingPlacement.THIRD_PLACE
    ];
    const missing = names.flatMap((name, index) =>
      existingNames.has(name) ? [] : [`${labels[index]}${name}（${missingEnglish[name]}）`]
    );
    const staged = (year <= 2004 && year !== 1996) || year === 2015 || year === 2016;
    return {
      competitionCode: JAPAN_J1_LEAGUE_CODE,
      name: String(year),
      year,
      season: String(year),
      host: '日本，主客场联赛',
      quantity: quantityFor(year),
      externalUrl: sourceFor(year),
      standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
      championGroupKey: null,
      championShare: null,
      remark: [
        names.map((name, index) => `${labels[index]}${name}`).join('，') + '。',
        missing.length ? `库外名次留空：${missing.join('、')}。` : null,
        staged ? '仅记录年度最终名次，阶段冠军不另录；有总决赛时按决赛结果确定冠亚军。' : null,
        year === 2000 ? '柏太阳神全年积分第一，但年度最终第三；鹿岛夺总冠军、横滨亚军。' : null,
        year === 2015 ? '广岛总冠军、大阪钢巴亚军、浦和第三，不直接采用常规赛积分顺序。' : null,
        year === 2016 ? '鹿岛总冠军、浦和亚军、川崎第三，不直接采用全年积分顺序。' : null,
        year === 2002 || year === 2003 ? '同队包揽两阶段，年度只计一个冠军，不折半。' : null,
        year <= 1995 ? '川崎绿茵为现东京绿茵历史名称；不映射到川崎前锋。' : null,
        year === 1996 ? '横滨飞翼独立队史，季军不归横滨水手。' : null
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((clubName, index) =>
        existingNames.has(clubName)
          ? [{ placement: placements[index], clubName, remark: `年度最终${labels[index]}。` }]
          : []
      )
    };
  }
);
