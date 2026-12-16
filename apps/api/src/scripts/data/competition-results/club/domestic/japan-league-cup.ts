import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const JAPAN_LEAGUE_CUP_CODE = 'JAPAN_LEAGUE_CUP';
export const JAPAN_LEAGUE_CUP_URL = 'https://en.wikipedia.org/wiki/J.League_Cup';
export const JAPAN_LEAGUE_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: JAPAN_LEAGUE_CUP_CODE,
  name: '日本联赛杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-16',
  sources: [
    {
      label: 'RSSSF历届联赛杯决赛；现代赛事自1992起，旧JSL杯不混入',
      url: 'https://www.rsssf.org/tablesj/japleagcuphist.html'
    },
    { label: 'J联赛官方联赛杯，当前2026-27未完赛', url: 'https://www.jleague.jp/leaguecup/' },
    {
      label: '赛事百科资料入口，本次读取超时，赛果依据RSSSF',
      url: JAPAN_LEAGUE_CUP_URL
    }
  ],
  notes: [
    '1992-2025现代J联赛杯共33届，1995未举办，不建届次；旧JSL杯及1973特别杯独立，不与天皇杯、超级杯、骏河银行杯混合。2026-27未完赛不预录。',
    '关联库内19队33冠33亚共66条；本次补齐千叶市原1998亚军、2005及2006冠军，福冈黄蜂2023冠军、新泻天鹅2024亚军。',
    '川崎绿茵映射东京绿茵1196，不是川崎前锋；名古屋Grampus Eight映射名古屋鲸鱼1191，札幌Consadole映射北海道札幌冈萨多107285；千叶与市原沿革关联同一实体1187。',
    '项目分类为国内二级杯赛，CLUB_DOMESTIC_LEVEL_2_CUP、FINAL_ONLY，仅冠亚军。基础2/1乘日本默认国家系数0.5后为1/0.5分，无频率、规模或冠军分摊，不推定季殿军。',
    '1997两回合决赛只算一届；2020决赛实际于2021-01-04举行，仍归2020。各届总参赛队数未逐年核全，暂留空；每届附RSSSF赛季详情链接。',
    '1992-2016前期纳比斯克冠名与2016起Levain冠名沿用同一赛事；不将Levain Cup误作骏河银行杯，也不使用骏河屋杯作为其别名。不自动关联球员奖杯。'
  ]
};

export const JAPAN_LEAGUE_CUP_CLUBS: SeedClub[] = [
  { uid: '1189', name: '鹿岛鹿角' },
  { uid: '1196', name: '东京绿茵' },
  { uid: '107313', name: 'FC东京' },
  { uid: '1195', name: '浦和红钻' },
  { uid: '1186', name: '大阪钢巴' },
  { uid: '1188', name: '磐田喜悦' },
  { uid: '1190', name: '柏太阳神' },
  { uid: '1193', name: '广岛三箭' },
  { uid: '1191', name: '名古屋鲸鱼' },
  { uid: '117296', name: '川崎前锋' },
  { uid: '1194', name: '清水心跳' },
  { uid: '1185', name: '大阪樱花' },
  { uid: '1198', name: '横滨水手' },
  { uid: '107303', name: '大分三神' },
  { uid: '1184', name: '湘南比马' },
  { uid: '107285', name: '北海道札幌冈萨多' },
  { uid: '1187', name: '千叶市原' },
  { uid: '1183', name: '福冈黄蜂' },
  { uid: '107280', name: '新泻天鹅' }
];

export const JAPAN_LEAGUE_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  鹿岛鹿角: [6, 3],
  东京绿茵: [3, 1],
  FC东京: [3, 0],
  浦和红钻: [2, 5],
  大阪钢巴: [2, 3],
  磐田喜悦: [2, 3],
  柏太阳神: [2, 2],
  广岛三箭: [2, 2],
  名古屋鲸鱼: [2, 0],
  川崎前锋: [1, 4],
  清水心跳: [1, 4],
  大阪樱花: [1, 2],
  横滨水手: [1, 1],
  大分三神: [1, 0],
  湘南比马: [1, 0],
  北海道札幌冈萨多: [0, 1],
  千叶市原: [2, 1],
  福冈黄蜂: [1, 0],
  新泻天鹅: [0, 1]
};

export const JAPAN_LEAGUE_CUP_ROWS: Array<[number, string, string]> = [
  [1992, '东京绿茵', '清水心跳'],
  [1993, '东京绿茵', '清水心跳'],
  [1994, '东京绿茵', '磐田喜悦'],
  [1996, '清水心跳', '东京绿茵'],
  [1997, '鹿岛鹿角', '磐田喜悦'],
  [1998, '磐田喜悦', '千叶市原'],
  [1999, '柏太阳神', '鹿岛鹿角'],
  [2000, '鹿岛鹿角', '川崎前锋'],
  [2001, '横滨水手', '磐田喜悦'],
  [2002, '鹿岛鹿角', '浦和红钻'],
  [2003, '浦和红钻', '鹿岛鹿角'],
  [2004, 'FC东京', '浦和红钻'],
  [2005, '千叶市原', '大阪钢巴'],
  [2006, '千叶市原', '鹿岛鹿角'],
  [2007, '大阪钢巴', '川崎前锋'],
  [2008, '大分三神', '清水心跳'],
  [2009, 'FC东京', '川崎前锋'],
  [2010, '磐田喜悦', '广岛三箭'],
  [2011, '鹿岛鹿角', '浦和红钻'],
  [2012, '鹿岛鹿角', '清水心跳'],
  [2013, '柏太阳神', '浦和红钻'],
  [2014, '大阪钢巴', '广岛三箭'],
  [2015, '鹿岛鹿角', '大阪钢巴'],
  [2016, '浦和红钻', '大阪钢巴'],
  [2017, '大阪樱花', '川崎前锋'],
  [2018, '湘南比马', '横滨水手'],
  [2019, '川崎前锋', '北海道札幌冈萨多'],
  [2020, 'FC东京', '柏太阳神'],
  [2021, '名古屋鲸鱼', '大阪樱花'],
  [2022, '广岛三箭', '大阪樱花'],
  [2023, '福冈黄蜂', '浦和红钻'],
  [2024, '名古屋鲸鱼', '新泻天鹅'],
  [2025, '广岛三箭', '柏太阳神']
];

const existingNames = new Set(JAPAN_LEAGUE_CUP_CLUBS.map((club) => club.name));
const missingEnglish: Record<string, string> = {
  千叶市原: 'JEF United Ichihara Chiba',
  福冈黄蜂: 'Avispa Fukuoka',
  新泻天鹅: 'Albirex Niigata'
};

function sourceFor(year: number) {
  const suffix = String(year).slice(-2);
  const file = year <= 2004 ? `jap${suffix}` : year <= 2009 ? `jpn${suffix}` : `jpn${year}`;
  return `https://www.rsssf.org/tablesj/${file}.html${year >= 2010 ? '#jlcup' : ''}`;
}

export const JAPAN_LEAGUE_CUP_PATCHES: SeedCompetitionPatch[] = JAPAN_LEAGUE_CUP_ROWS.map(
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
      competitionCode: JAPAN_LEAGUE_CUP_CODE,
      name: String(year),
      season: String(year),
      year,
      host: '日本',
      quantity: null,
      externalUrl: sourceFor(year),
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championGroupKey: null,
      championShare: null,
      remark: [
        `冠军${champion}，亚军${runnerUp}。`,
        missing.length ? `库外名次留空：${missing.join('、')}；不新增球队。` : null,
        year === 1997 ? '两回合决赛，鹿岛总比分7-2夺冠，仅记一届。' : null,
        year === 2020 ? '决赛因疫情延期至2021-01-04，FC东京2-1柏太阳神，仍归2020届。' : null,
        year <= 1994 ? '来源时名Verdy Kawasaki映射东京绿茵，不是川崎前锋。' : null,
        '现代J联赛杯，只录最终冠亚军，不推定季殿军；总参赛队数未逐届核全，暂留空。'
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
