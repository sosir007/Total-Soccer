import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const JAPAN_J2_LEAGUE_CODE = 'JAPAN_J2_LEAGUE';
export const JAPAN_J2_LEAGUE_URL = 'https://en.wikipedia.org/wiki/J2_League';
const HISTORY_URL = `${JAPAN_J2_LEAGUE_URL}#Champions_and_promotion_history`;

export const JAPAN_J2_LEAGUE_METADATA: CompetitionDataMetadata = {
  competitionCode: JAPAN_J2_LEAGUE_CODE,
  name: '日本职业足球乙级联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-16',
  sources: [
    { label: 'J2沿革、逐年冠军、亚军、季军及升级附加赛结果', url: HISTORY_URL },
    {
      label: 'RSSSF：2003年广岛三箭亚军、川崎前锋季军，升级资格不替代排名',
      url: 'https://www.rsssf.org/tablesj/jap03.html'
    }
  ],
  notes: [
    '1999-2025共27届，关联当前库内22队22冠18亚20季共60条；其余21个库外名次留空并在届次备注保留，不自动关联球员奖杯。',
    '1999年创办，J.League Division 2、J2 League及明治安田商业冠名统一建档；此前JSL第二级及1992-1998旧JFL为独立赛事，不并入。',
    '只按常规联赛最终积分榜前三录入。2012大分三神第六、2016大阪樱花第四虽通过附加赛升级，均不得记季军；2023东京绿茵联赛第三正常记季军。2018磐田、2019湘南、2022京都以J1身份赢得保级附加赛，不录当年J2名次。',
    '2015及2023磐田喜悦均为亚军，不采用维基俱乐部汇总表中与逐年表矛盾的次数；以逐年名次为准。札幌冈萨多历次名称对应北海道札幌冈萨多，Tokyo Verdy 1969对应东京绿茵，不归川崎前锋。',
    '沿用CLUB_DOMESTIC_LEVEL_2_LEAGUE：基础2/0.8/0.5乘日本默认国家系数0.5后为1/0.4/0.25分，无频率、规模或冠军分摊。',
    '2026上半年J2/J3百年构想过渡赛事单独处理，不作为普通J2冠军；2026-27常规赛未完赛，不预录最终名次。未来跨年赛季保留官方赛季名。每届附已核逐年结果表外链，参赛队数本批未逐届核实，暂留空。'
  ]
};

export const JAPAN_J2_LEAGUE_CLUBS: SeedClub[] = [
  { uid: '107285', name: '北海道札幌冈萨多' },
  { uid: '117296', name: '川崎前锋' },
  { uid: '1190', name: '柏太阳神' },
  { uid: '1184', name: '湘南比马' },
  { uid: '107313', name: 'FC东京' },
  { uid: '107303', name: '大分三神' },
  { uid: '1193', name: '广岛三箭' },
  { uid: '1186', name: '大阪钢巴' },
  { uid: '1188', name: '磐田喜悦' },
  { uid: '1194', name: '清水心跳' },
  { uid: '1185', name: '大阪樱花' },
  { uid: '106844', name: '神户胜利船' },
  { uid: '1195', name: '浦和红钻' },
  { uid: '1196', name: '东京绿茵' },
  { uid: '1191', name: '名古屋鲸鱼' },
  { uid: '1192', name: '京都不死鸟' },
  { uid: '788837', name: '町田泽维亚' },
  { uid: '107283', name: '仙台七夕' },
  { uid: '1187', name: '千叶市原' },
  { uid: '1183', name: '福冈黄蜂' },
  { uid: '107280', name: '新泻天鹅' },
  { uid: '107314', name: '甲府风林' }
];

export const JAPAN_J2_LEAGUE_EXPECTED_COUNTS: Record<string, [number, number, number]> = {
  北海道札幌冈萨多: [3, 0, 1],
  川崎前锋: [2, 0, 1],
  柏太阳神: [2, 1, 0],
  湘南比马: [2, 1, 1],
  FC东京: [1, 1, 0],
  大分三神: [1, 1, 2],
  广岛三箭: [1, 1, 0],
  大阪钢巴: [1, 0, 0],
  磐田喜悦: [1, 2, 0],
  清水心跳: [1, 1, 0],
  大阪樱花: [0, 2, 0],
  神户胜利船: [0, 1, 1],
  浦和红钻: [0, 1, 0],
  东京绿茵: [0, 1, 1],
  名古屋鲸鱼: [0, 0, 1],
  京都不死鸟: [2, 1, 3],
  町田泽维亚: [1, 0, 0],
  仙台七夕: [1, 1, 1],
  千叶市原: [0, 0, 2],
  福冈黄蜂: [0, 2, 3],
  新泻天鹅: [2, 0, 1],
  甲府风林: [1, 1, 2]
};

// 保留来源表的历史名称。附加赛胜者另列说明，绝不替代第三列的联赛季军。
const FINAL_ROWS: Array<[number, string, string, string]> = [
  [1999, 'Kawasaki Frontale', 'FC Tokyo', 'Oita Trinita'],
  [2000, 'Consadole Sapporo', 'Urawa Red Diamonds', 'Oita Trinita'],
  [2001, 'Kyoto Purple Sanga', 'Vegalta Sendai', 'Montedio Yamagata'],
  [2002, 'Oita Trinita', 'Cerezo Osaka', 'Albirex Niigata'],
  [2003, 'Albirex Niigata', 'Sanfrecce Hiroshima', 'Kawasaki Frontale'],
  [2004, 'Kawasaki Frontale', 'Omiya Ardija', 'Avispa Fukuoka'],
  [2005, 'Kyoto Purple Sanga', 'Avispa Fukuoka', 'Ventforet Kofu'],
  [2006, 'Yokohama FC', 'Kashiwa Reysol', 'Vissel Kobe'],
  [2007, 'Consadole Sapporo', 'Tokyo Verdy 1969', 'Kyoto Sanga'],
  [2008, 'Sanfrecce Hiroshima', 'Montedio Yamagata', 'Vegalta Sendai'],
  [2009, 'Vegalta Sendai', 'Cerezo Osaka', 'Shonan Bellmare'],
  [2010, 'Kashiwa Reysol', 'Ventforet Kofu', 'Avispa Fukuoka'],
  [2011, 'FC Tokyo', 'Sagan Tosu', 'Consadole Sapporo'],
  [2012, 'Ventforet Kofu', 'Shonan Bellmare', 'Kyoto Sanga'],
  [2013, 'Gamba Osaka', 'Vissel Kobe', 'Kyoto Sanga'],
  [2014, 'Shonan Bellmare', 'Matsumoto Yamaga', 'JEF United Chiba'],
  [2015, 'Omiya Ardija', 'Júbilo Iwata', 'Avispa Fukuoka'],
  [2016, 'Consadole Sapporo', 'Shimizu S-Pulse', 'Matsumoto Yamaga'],
  [2017, 'Shonan Bellmare', 'V-Varen Nagasaki', 'Nagoya Grampus'],
  [2018, 'Matsumoto Yamaga', 'Oita Trinita', 'Yokohama FC'],
  [2019, 'Kashiwa Reysol', 'Yokohama FC', 'Omiya Ardija'],
  [2020, 'Tokushima Vortis', 'Avispa Fukuoka', 'V-Varen Nagasaki'],
  [2021, 'Júbilo Iwata', 'Kyoto Sanga', 'Ventforet Kofu'],
  [2022, 'Albirex Niigata', 'Yokohama FC', 'Fagiano Okayama'],
  [2023, 'Machida Zelvia', 'Júbilo Iwata', 'Tokyo Verdy'],
  [2024, 'Shimizu S-Pulse', 'Yokohama FC', 'V-Varen Nagasaki'],
  [2025, 'Mito HollyHock', 'V-Varen Nagasaki', 'JEF United Chiba']
];

const existingAliases: Record<string, string> = {
  'Consadole Sapporo': '北海道札幌冈萨多',
  'Kawasaki Frontale': '川崎前锋',
  'Kashiwa Reysol': '柏太阳神',
  'Shonan Bellmare': '湘南比马',
  'FC Tokyo': 'FC东京',
  'Oita Trinita': '大分三神',
  'Sanfrecce Hiroshima': '广岛三箭',
  'Gamba Osaka': '大阪钢巴',
  'Júbilo Iwata': '磐田喜悦',
  'Shimizu S-Pulse': '清水心跳',
  'Cerezo Osaka': '大阪樱花',
  'Vissel Kobe': '神户胜利船',
  'Urawa Red Diamonds': '浦和红钻',
  'Tokyo Verdy 1969': '东京绿茵',
  'Tokyo Verdy': '东京绿茵',
  'Nagoya Grampus': '名古屋鲸鱼',
  'Kyoto Purple Sanga': '京都不死鸟',
  'Kyoto Sanga': '京都不死鸟',
  'Machida Zelvia': '町田泽维亚',
  'Vegalta Sendai': '仙台七夕',
  'JEF United Chiba': '千叶市原',
  'Avispa Fukuoka': '福冈黄蜂',
  'Albirex Niigata': '新泻天鹅',
  'Ventforet Kofu': '甲府风林'
};

const playoffNotes: Record<number, string> = {
  2012: '大分三神联赛第六，赢得升级附加赛不记为季军。',
  2016: '大阪樱花联赛第四，赢得升级附加赛不记为季军。',
  2018: '磐田喜悦以J1球队身份赢得保级附加赛，不录为J2季军。',
  2019: '湘南比马以J1球队身份赢得保级附加赛，不录为J2季军。',
  2022: '京都不死鸟以J1球队身份保级，不替代J2联赛前三。',
  2023: '东京绿茵联赛第三，同时通过升级附加赛升级，只记一次联赛季军。',
  2024: '冈山绿雉联赛第五，赢得升级附加赛不记为季军。'
};

export const JAPAN_J2_LEAGUE_PATCHES: SeedCompetitionPatch[] = FINAL_ROWS.map(
  ([year, champion, runnerUp, thirdPlace]) => {
    const names = [champion, runnerUp, thirdPlace];
    const labels = ['冠军', '亚军', '季军'];
    const placements = [
      CompetitionStandingPlacement.CHAMPION,
      CompetitionStandingPlacement.RUNNER_UP,
      CompetitionStandingPlacement.THIRD_PLACE
    ];
    const missing = names.flatMap((name, index) =>
      existingAliases[name] ? [] : [`${labels[index]}${name}`]
    );
    return {
      competitionCode: JAPAN_J2_LEAGUE_CODE,
      name: String(year),
      season: String(year),
      year,
      host: '日本，主客场联赛',
      quantity: null,
      externalUrl: HISTORY_URL,
      standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
      championGroupKey: null,
      championShare: null,
      remark: [
        names
          .map((name, index) => `${labels[index]}${existingAliases[name] ?? name}（${name}）`)
          .join('，') + '。',
        missing.length ? `库外名次留空：${missing.join('、')}。` : null,
        playoffNotes[year],
        '按常规联赛最终积分榜前三记录，升级附加赛不改变名次；总参赛队数未逐届核实，暂留空。'
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, index) => {
        const clubName = existingAliases[name];
        return clubName
          ? [
              {
                placement: placements[index],
                clubName,
                remark: `联赛最终${labels[index]}；当届名称：${name}。`
              }
            ]
          : [];
      })
    };
  }
);
