import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const ASIAN_CUP_WINNERS_CUP_CODE = 'AFC_CUP_WINNERS_CUP';
export const ASIAN_CUP_WINNERS_CUP_URL = 'https://en.wikipedia.org/wiki/Asian_Cup_Winners%27_Cup';

export const ASIAN_CUP_WINNERS_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: ASIAN_CUP_WINNERS_CUP_CODE,
  name: '亚洲优胜者杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'confederation',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '赛事沿革、参赛资格及历届冠军', url: ASIAN_CUP_WINNERS_CUP_URL },
    { label: 'RSSSF历届决赛与各届比赛档案入口', url: 'https://www.rsssf.org/tablesa/as2.html' },
    {
      label: '历届冠亚军及前四届两回合决赛',
      url: 'https://en.wikipedia.org/wiki/List_of_Asian_Cup_Winners%27_Cup_finals'
    },
    {
      label: '1994-95季军赛：吉达联合点球胜泰国电话机构',
      url: 'https://en.wikipedia.org/wiki/1994%E2%80%9395_Asian_Cup_Winners%27_Cup'
    },
    {
      label: '1995-96决赛实际于1995年12月27日举行，未举办季军赛',
      url: 'https://en.wikipedia.org/wiki/1995_Asian_Cup_Winners%27_Cup'
    },
    {
      label: '1996-97决赛实际于1996年11月26日举行',
      url: 'https://www.rsssf.org/tablesa/ascup97.html#cwc'
    }
  ],
  notes: [
    '1990-91至2001-02共12届，关联当前库内12队10冠3亚4季共17条；已补水原三星蓝翼1997-98亚军、利雅得青年2000-01冠军。冠亚军计分、四条明确季军仅展示；库外名次在届次备注保留，不自动关联球员奖杯。',
    '亚足联主办、以各会员协会国内杯赛冠军为主要参赛对象的洲际赛事；2002年后并入亚洲冠军联赛，历史荣誉独立保存。与亚洲俱乐部锦标赛、亚洲超级杯及亚足联杯分开。',
    '采用项目俱乐部洲际二级杯赛CLUB_CONTINENTAL_LEVEL_2_CUP，与欧洲优胜者杯同档，但使用亚足联系数0.6。基础冠亚军8/4，实际4.8/2.4分；不作频率、规模或冠军分摊，季殿军不计分。二级为项目权重，并非赛事官方等级。',
    '日产Nissan与Yokohama Marinos两冠归横滨水手；1994-95横滨飞翼冠军属于独立历史球队，不并入水手。Bellmare Hiratsuka归湘南比马，Nagoya Grampus Eight归名古屋鲸鱼。',
    '前四届采用两回合决赛，只各计一届。1995-96保留赛季名，year为实际决赛年1995；1996-97的year为1996。前者与1994-95虽同在1995年决赛，仍是两个独立赛季，不合并或折半。',
    '1990-91至1993-94无季军赛，不推定季殿军；1995-96因一侧退出未举办季军赛，亦只录冠亚军。其余七届有明确季军赛，保留完整原始前三四名，实际只关联库内四条季军。',
    '各届外链指向RSSSF相应赛季Cup Winners Cup段落；参赛队数本批未逐届核实，暂留空。库外冠军、亚军、季军、殿军均在备注保留，完整性暂标否。'
  ]
};

export const ASIAN_CUP_WINNERS_CUP_CLUBS: SeedClub[] = [
  { uid: '1198', name: '横滨水手', countryName: '日本' },
  { uid: '1184', name: '湘南比马', countryName: '日本' },
  { uid: '102852', name: '利雅得新月', countryName: '沙特阿拉伯' },
  { uid: '102862', name: '利雅得胜利', countryName: '沙特阿拉伯' },
  { uid: '106063', name: '吉达联合', countryName: '沙特阿拉伯' },
  { uid: '1194', name: '清水心跳', countryName: '日本' },
  { uid: '1191', name: '名古屋鲸鱼', countryName: '日本' },
  { uid: '1189', name: '鹿岛鹿角', countryName: '日本' },
  { uid: '102853', name: '萨德', countryName: '卡塔尔' },
  { uid: '1197', name: '横滨飞翼', countryName: '日本' },
  { uid: '106813', name: '水原三星蓝翼', countryName: '韩国' },
  { uid: '1535', name: '利雅得青年', countryName: '沙特阿拉伯' }
];

export const ASIAN_CUP_WINNERS_CUP_EXPECTED_COUNTS: Record<string, [number, number, number]> = {
  横滨水手: [2, 0, 0],
  湘南比马: [1, 0, 0],
  利雅得新月: [2, 0, 0],
  利雅得胜利: [1, 1, 0],
  吉达联合: [1, 0, 1],
  清水心跳: [1, 0, 1],
  名古屋鲸鱼: [0, 1, 0],
  鹿岛鹿角: [0, 0, 1],
  萨德: [0, 0, 1],
  横滨飞翼: [1, 0, 0],
  水原三星蓝翼: [0, 1, 0],
  利雅得青年: [1, 0, 0]
};

type FinalRow = {
  season: string;
  year: number;
  sourceYear: number;
  champion: string;
  runnerUp: string;
  finalScore: string;
  thirdPlace?: string;
  fourthPlace?: string;
  thirdPlaceScore?: string;
  note?: string;
};

// 保存未入库球队的原始名称，避免按同城、同名或后续合并关系转移荣誉。
const FINAL_ROWS: FinalRow[] = [
  {
    season: '1990-91',
    year: 1991,
    sourceYear: 1991,
    champion: 'Persepolis',
    runnerUp: 'Al-Muharraq',
    finalScore: '两回合总比分1-0'
  },
  {
    season: '1991-92',
    year: 1992,
    sourceYear: 1992,
    champion: 'Nissan FC',
    runnerUp: 'Al-Nassr',
    finalScore: '两回合总比分6-1'
  },
  {
    season: '1992-93',
    year: 1993,
    sourceYear: 1993,
    champion: 'Yokohama Marinos',
    runnerUp: 'Persepolis',
    finalScore: '两回合总比分2-1'
  },
  {
    season: '1993-94',
    year: 1994,
    sourceYear: 1994,
    champion: 'Al-Qadsiah',
    runnerUp: 'South China',
    finalScore: '两回合总比分6-2',
    note: '日产在半决赛前退出，不据此推定横滨水手季军或殿军。'
  },
  {
    season: '1994-95',
    year: 1995,
    sourceYear: 1995,
    champion: 'Yokohama Flügels',
    runnerUp: 'Al-Shaab',
    finalScore: '加时2-1',
    thirdPlace: 'Al-Ittihad',
    fourthPlace: 'Telephone Organization of Thailand',
    thirdPlaceScore: '1-1，点球4-2',
    note: '决赛及季军赛于1995年1月22日举行；横滨飞翼冠军不归横滨水手。'
  },
  {
    season: '1995-96',
    year: 1995,
    sourceYear: 1996,
    champion: 'Bellmare Hiratsuka',
    runnerUp: 'Al-Talaba',
    finalScore: '2-1',
    note: '决赛实际于1995年12月27日举行，部分资料称1995届，仍保留1995-96赛季。另一侧退出，未举办季军赛，不推定季殿军。'
  },
  {
    season: '1996-97',
    year: 1996,
    sourceYear: 1997,
    champion: 'Al-Hilal',
    runnerUp: 'Nagoya Grampus Eight',
    finalScore: '3-1',
    thirdPlace: 'Ulsan Hyundai Horang-i',
    fourthPlace: 'Esteghlal',
    thirdPlaceScore: '1-0',
    note: '决赛及季军赛实际于1996年11月26日举行，保留1996-97赛季，year记录实际决赛年1996。'
  },
  {
    season: '1997-98',
    year: 1998,
    sourceYear: 1998,
    champion: 'Al-Nassr',
    runnerUp: 'Suwon Samsung Bluewings',
    finalScore: '1-0',
    thirdPlace: 'Beijing Guoan',
    fourthPlace: 'Kopetdag Ashgabat',
    thirdPlaceScore: '4-1'
  },
  {
    season: '1998-99',
    year: 1999,
    sourceYear: 1999,
    champion: 'Al-Ittihad',
    runnerUp: 'Jeonnam Dragons',
    finalScore: '加时3-2',
    thirdPlace: 'Kashima Antlers',
    fourthPlace: 'Al-Talaba',
    thirdPlaceScore: '1-0'
  },
  {
    season: '1999-2000',
    year: 2000,
    sourceYear: 2000,
    champion: 'Shimizu S-Pulse',
    runnerUp: 'Al-Zawraa',
    finalScore: '1-0',
    thirdPlace: 'Bangkok Bank',
    fourthPlace: 'Navbahor Namangan',
    thirdPlaceScore: '3-1'
  },
  {
    season: '2000-01',
    year: 2001,
    sourceYear: 2001,
    champion: 'Al-Shabab (Riyadh)',
    runnerUp: 'Dalian Shide',
    finalScore: '4-2',
    thirdPlace: 'Shimizu S-Pulse',
    fourthPlace: 'Esteghlal',
    thirdPlaceScore: '3-1'
  },
  {
    season: '2001-02',
    year: 2002,
    sourceYear: 2002,
    champion: 'Al-Hilal',
    runnerUp: 'Jeonbuk Hyundai Motors',
    finalScore: '加时2-1',
    thirdPlace: 'Al-Sadd',
    fourthPlace: 'Chongqing Longxin',
    thirdPlaceScore: '0-0，点球7-6'
  }
];

const existingAliases: Record<string, string> = {
  'Nissan FC': '横滨水手',
  'Yokohama Marinos': '横滨水手',
  'Bellmare Hiratsuka': '湘南比马',
  'Al-Hilal': '利雅得新月',
  'Al-Nassr': '利雅得胜利',
  'Al-Ittihad': '吉达联合',
  'Shimizu S-Pulse': '清水心跳',
  'Nagoya Grampus Eight': '名古屋鲸鱼',
  'Kashima Antlers': '鹿岛鹿角',
  'Al-Sadd': '萨德',
  'Yokohama Flügels': '横滨飞翼',
  'Suwon Samsung Bluewings': '水原三星蓝翼',
  'Al-Shabab (Riyadh)': '利雅得青年'
};

export const ASIAN_CUP_WINNERS_CUP_PATCHES: SeedCompetitionPatch[] = FINAL_ROWS.map((row) => {
  const hasThirdPlaceMatch = Boolean(row.thirdPlace && row.fourthPlace);
  const names = [
    row.champion,
    row.runnerUp,
    ...(hasThirdPlaceMatch ? [row.thirdPlace!, row.fourthPlace!] : [])
  ];
  const labels = ['冠军', '亚军', '季军', '殿军'];
  const placements = [
    CompetitionStandingPlacement.CHAMPION,
    CompetitionStandingPlacement.RUNNER_UP,
    CompetitionStandingPlacement.THIRD_PLACE,
    CompetitionStandingPlacement.FOURTH_PLACE
  ];
  const missing = names.flatMap((name, index) =>
    existingAliases[name] ? [] : [`${labels[index]}${name}`]
  );
  return {
    competitionCode: ASIAN_CUP_WINNERS_CUP_CODE,
    name: row.season,
    season: row.season,
    year: row.year,
    host: null,
    quantity: null,
    championGroupKey: null,
    championShare: null,
    standingMode: hasThirdPlaceMatch
      ? CompetitionEditionStandingMode.THIRD_PLACE_MATCH
      : CompetitionEditionStandingMode.FINAL_ONLY,
    externalUrl: `https://www.rsssf.org/tablesa/ascup${String(row.sourceYear).slice(-2)}.html#cwc`,
    remark: [
      names
        .map(
          (name, index) =>
            `${labels[index]}${existingAliases[name] ? `${existingAliases[name]}（${name}）` : name}`
        )
        .join('，') + '。',
      `决赛${row.finalScore}。`,
      row.thirdPlaceScore
        ? `季军赛${row.thirdPlaceScore}；季殿军仅展示、不计分。`
        : '本届无季军赛，不推定季殿军。',
      missing.length ? `库外名次留空：${missing.join('、')}。` : null,
      row.note,
      '洲际二级杯赛，亚足联系数0.6，冠亚军4.8/2.4分，无冠军分摊；参赛队数未逐届核实，暂留空。'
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
              remark: `当届名称：${name}；${index < 2 ? `决赛${row.finalScore}` : `季军赛${row.thirdPlaceScore}，仅展示、不计分`}。`
            }
          ]
        : [];
    })
  };
});
