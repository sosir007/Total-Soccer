import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const SWISS_SUPER_LEAGUE_CODE = 'SWISS_SUPER_LEAGUE';
export const SWISS_SUPER_LEAGUE_URL = 'https://en.wikipedia.org/wiki/Swiss_Super_League';
export const SWISS_SUPER_LEAGUE_METADATA: CompetitionDataMetadata = {
  competitionCode: SWISS_SUPER_LEAGUE_CODE,
  name: '瑞士足球超级联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '草蜢官网：27次瑞士联赛冠军统计口径', url: 'https://www.gcz.ch/' },
    { label: 'RSSSF：1897-98早期锦标赛及决赛', url: 'https://www.rsssf.org/tablesz/zwit1898.html' },
    { label: '瑞士顶级联赛历届冠军与赛制沿革', url: SWISS_SUPER_LEAGUE_URL },
    { label: 'RSSSF瑞士历届冠军', url: 'https://www.rsssf.org/tablesz/zwitchamp.html' },
    { label: 'RSSSF瑞士1930年后历届最终名次', url: 'https://www.rsssf.org/tablesz/zwithist.html' },
    { label: 'RSSSF瑞士早期分区及全国决赛', url: 'https://www.rsssf.org/tablesz/zwithist-reg.html' }
  ],
  notes: [
    '1897-98至2025-26共128个冠军赛季；按用户确认及草蜢官网27冠口径纳入1897-98首冠。该届由报纸La Suisse Sportive组织，RSSSF标为非正式赛事，历史背景保留在届次备注；1922-23未授予冠军，仍不录入。',
    '赛事名称沿革覆盖Serie A、Nationalliga、Nationalliga A与2003年起Swiss Super League，统一为一条瑞士顶级联赛历史。',
    '本批只关联当前库内瑞士俱乐部；库外球队的冠军、亚军、季军保留在赛季备注中，不临时创建球队；参赛队数未逐届核准，留空。',
    '早期只计全国决赛，不以地区分组名次替代全国名次；并列第二不推定季军。后期只计冠军组最终结果，冠军加赛优先于常规积分榜。',
    '国内一级联赛，基础冠亚季8/3.2/2乘默认质量系数0.5，实际4/1.6/1分；赛季单冠，不重复统计阶段排名。',
    '补录图恩UID514173的2004-05亚军、2025-26冠军，后者按RSSSF争冠组最终38轮75分确认；库内20队125冠116亚110季共351条、795.6分。'
  ]
};

export const SWISS_SUPER_LEAGUE_CLUBS: SeedClub[] = [
  { uid: '1847', name: '伯尔尼年轻人', englishName: 'Young Boys', countryName: '瑞士' },
  { uid: '1851', name: '卢塞恩', englishName: 'Lucerne', countryName: '瑞士' },
  { uid: '1858', name: '塞尔维特', englishName: 'Servette', countryName: '瑞士' },
  { uid: '1849', name: '巴塞尔', englishName: 'Basel', countryName: '瑞士' },
  { uid: '1856', name: '洛桑体育', englishName: 'Lausanne-Sport', countryName: '瑞士' },
  { uid: '1857', name: '纳沙泰尔萨马克斯', englishName: 'Neuchâtel Xamax', countryName: '瑞士' },
  { uid: '1855', name: '草蜢', englishName: 'Grasshoppers', countryName: '瑞士' },
  { uid: '1852', name: '锡永', englishName: 'FC Sion', countryName: '瑞士' },
  { uid: '1848', name: '阿劳', englishName: 'Aarau', countryName: '瑞士' },
  { uid: '1854', name: '苏黎世', englishName: 'FC Zürich', countryName: '瑞士' },
  { uid: '1853', name: '圣加仑', englishName: 'FC St. Gallen', countryName: '瑞士' },
  { uid: '1850', name: '卢加诺', englishName: 'FC Lugano', countryName: '瑞士' },
  { uid: '137909', name: '拉夏德芳', englishName: 'FC La Chaux-de-Fonds', countryName: '瑞士' },
  { uid: '1200101', name: '温特图尔', englishName: 'FC Winterthur', countryName: '瑞士' },
  { uid: '137924', name: '比尔', englishName: 'FC Biel-Bienne', countryName: '瑞士' },
  { uid: '1101431', name: '贝林佐纳', englishName: 'AC Bellinzona', countryName: '瑞士' },
  { uid: '5727277', name: '布吕尔', englishName: 'SC Brühl', countryName: '瑞士' },
  { uid: '5724406', name: '格伦兴', englishName: 'FC Grenchen', countryName: '瑞士' },
  { uid: '137936', name: '基亚索', englishName: 'FC Chiasso', countryName: '瑞士' },
  { uid: '514173', name: '图恩', englishName: 'FC Thun', countryName: '瑞士' }
];

export const SWISS_SUPER_LEAGUE_EXPECTED = { editions: 128, standings: 351 };
export const SWISS_SUPER_LEAGUE_EXPECTED_COUNTS: Record<string, [number, number, number]> = {
  伯尔尼年轻人: [17, 20, 13],
  卢塞恩: [1, 2, 3],
  塞尔维特: [17, 18, 14],
  巴塞尔: [21, 10, 6],
  洛桑体育: [7, 8, 8],
  纳沙泰尔萨马克斯: [2, 3, 7],
  草蜢: [27, 21, 13],
  锡永: [2, 2, 6],
  阿劳: [3, 1, 3],
  苏黎世: [13, 9, 8],
  圣加仑: [2, 2, 4],
  卢加诺: [3, 6, 13],
  拉夏德芳: [3, 3, 7],
  温特图尔: [3, 2, 1],
  比尔: [1, 3, 1],
  贝林佐纳: [1, 0, 0],
  布吕尔: [1, 0, 0],
  格伦兴: [0, 4, 1],
  基亚索: [0, 1, 2],
  图恩: [1, 1, 0]
};

export const SWISS_SUPER_LEAGUE_PATCHES: SeedCompetitionPatch[] = [
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1897-98',
    season: '1897-98',
    year: 1898,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit1898.html',
    remark:
      '草蜢决赛2-0战胜La Châtelaine（日内瓦）。本届由报纸La Suisse Sportive组织，RSSSF标为非正式早期锦标赛；按用户确认及草蜢官网27冠口径纳入瑞士顶级联赛历史并计分，不称瑞士足协主办。亚军球队未入库，名次留空；不推定季军。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '草蜢',
        remark: '1897-98早期非正式锦标赛冠军，按用户确认及草蜢官网27冠统计口径收录。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1898-99',
    season: '1898-99',
    year: 1899,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit1899.html',
    remark: '全国最终名次：1:Anglo-American Club，2:FC Old Boys Basel。',
    standings: []
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1899-00',
    season: '1899-00',
    year: 1900,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit1900.html',
    remark: '全国最终名次：1:Grasshopper Club，2:FC Bern。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1900-01',
    season: '1900-01',
    year: 1901,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit1901.html',
    remark: '全国最终名次：1:Grasshopper Club，2:FC Bern。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1901-02',
    season: '1901-02',
    year: 1902,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit1902.html',
    remark: '全国最终名次：1:FC Zürich，2:BSC Young Boys，3:FC Bern。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '苏黎世',
        remark: '来源名：FC Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1902-03',
    season: '1902-03',
    year: 1903,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit1903.html',
    remark:
      '全国最终名次：1:BSC Young Boys，2:FC Zürich。苏黎世与FC Neuchâtel同积0分且相互比赛未进行，按来源列苏黎世第二，不推定季军。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '苏黎世',
        remark: '来源名：FC Zürich。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1903-04',
    season: '1903-04',
    year: 1904,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit1904.html',
    remark: '全国最终名次：1:FC Sankt Gallen，2:FC Old Boys Basel，3:Servette FC。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '圣加仑',
        remark: '来源名：FC Sankt Gallen。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1904-05',
    season: '1904-05',
    year: 1905,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit1905.html',
    remark:
      '全国最终名次：冠军Grasshopper Club；并列亚军BSC Young Boys、FC La Chaux-de-Fonds。两队积分与进失球相同，按来源并列第二，不推定季军。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        standingOrder: 1,
        clubName: '拉夏德芳',
        remark: '来源名：FC La Chaux-de-Fonds；并列亚军。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1905-06',
    season: '1905-06',
    year: 1906,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit1906.html',
    remark: '全国最终名次：1:FC Winterthur，2:Servette FC，3:BSC Young Boys。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '温特图尔',
        remark: '来源名：FC Winterthur。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1906-07',
    season: '1906-07',
    year: 1907,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit1907.html',
    remark: '全国最终名次：1:Servette FC，2:Young Fellows Zürich，3:FC Basel。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1907-08',
    season: '1907-08',
    year: 1908,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit1908.html',
    remark: '全国最终名次：1:FC Winterthur，2:BSC Young Boys。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '温特图尔',
        remark: '来源名：FC Winterthur。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1908-09',
    season: '1908-09',
    year: 1909,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit1909.html',
    remark: '全国最终名次：1:BSC Young Boys，2:FC Winterthur。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '温特图尔',
        remark: '来源名：FC Winterthur。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1909-10',
    season: '1909-10',
    year: 1910,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit1910.html',
    remark: '全国最终名次：1:BSC Young Boys，2:Servette FC，3:FC Aarau。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '阿劳',
        remark: '来源名：FC Aarau。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1910-11',
    season: '1910-11',
    year: 1911,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit1911.html',
    remark: '全国最终名次：1:BSC Young Boys，2:FC Zürich，3:Servette FC。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '苏黎世',
        remark: '来源名：FC Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1911-12',
    season: '1911-12',
    year: 1912,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit1912.html',
    remark: '全国最终名次：1:FC Aarau，2:Etoile La Chaux-de-Fonds，3:Servette FC。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '阿劳',
        remark: '来源名：FC Aarau。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1912-13',
    season: '1912-13',
    year: 1913,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit1913.html',
    remark: '全国最终名次：1:Montriond Lausanne，2:FC Old Boys Basel，3:FC Aarau。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '洛桑体育',
        remark: '来源名：Montriond Lausanne。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '阿劳',
        remark: '来源名：FC Aarau。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1913-14',
    season: '1913-14',
    year: 1914,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit1914.html',
    remark: '全国最终名次：1:FC Aarau，2:BSC Young Boys，3:FC Cantonal Neuchâtel。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '阿劳',
        remark: '来源名：FC Aarau。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1914-15',
    season: '1914-15',
    year: 1915,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit1915.html',
    remark: '全国最终名次：1:Brühl Sankt Gallen，2:Servette FC。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '布吕尔',
        remark: '来源名：Brühl Sankt Gallen。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1915-16',
    season: '1915-16',
    year: 1916,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit1916.html',
    remark:
      '全国最终名次：1:FC Cantonal Neuchâtel，2:FC Winterthur-Veltheim，3:FC Old Boys Basel。',
    standings: [
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '温特图尔',
        remark: '来源名：FC Winterthur-Veltheim。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1916-17',
    season: '1916-17',
    year: 1917,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit1917.html',
    remark: '全国最终名次：1:FC Winterthur-Veltheim，2:FC La Chaux-de-Fonds，3:BSC Young Boys。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '温特图尔',
        remark: '来源名：FC Winterthur-Veltheim。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '拉夏德芳',
        remark: '来源名：FC La Chaux-de-Fonds。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1917-18',
    season: '1917-18',
    year: 1918,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit1918.html',
    remark: '全国最终名次：1:Servette FC，2:BSC Young Boys，3:FC St. Gallen。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '圣加仑',
        remark: '来源名：FC St. Gallen。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1918-19',
    season: '1918-19',
    year: 1919,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit1919.html',
    remark: '全国最终名次：1:Etoile La Chaux-de-Fonds，2:Servette FC，3:FC Winterthur-Veltheim。',
    standings: [
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '温特图尔',
        remark: '来源名：FC Winterthur-Veltheim。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1919-20',
    season: '1919-20',
    year: 1920,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit1920.html',
    remark: '全国最终名次：1:BSC Young Boys，2:Servette FC，3:Grasshopper Club。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1920-21',
    season: '1920-21',
    year: 1921,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit21.html',
    remark: '全国最终名次：1:Grasshopper Club，2:BSC Young Boys，3:Servette FC。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1921-22',
    season: '1921-22',
    year: 1922,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit22.html',
    remark: '全国最终名次：1:Servette FC，2:FC Luzern，3:Blue Stars Zürich。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '卢塞恩',
        remark: '来源名：FC Luzern。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1923-24',
    season: '1923-24',
    year: 1924,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit24.html',
    remark: '全国最终名次：1:FC Zürich，2:Nordstern Basel，3:Servette FC。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '苏黎世',
        remark: '来源名：FC Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1924-25',
    season: '1924-25',
    year: 1925,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit25.html',
    remark: '全国最终名次：1:Servette FC，2:FC Bern，3:Young Fellows Zürich。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1925-26',
    season: '1925-26',
    year: 1926,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit26.html',
    remark: '全国最终名次：1:Servette FC，2:Grasshopper Club，3:BSC Young Boys。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1926-27',
    season: '1926-27',
    year: 1927,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit27.html',
    remark: '全国最终名次：1:Grasshopper Club，2:Nordstern Basel，3:FC Biel-Bienne。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '比尔',
        remark: '来源名：FC Biel-Bienne。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1927-28',
    season: '1927-28',
    year: 1928,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit28.html',
    remark: '全国最终名次：1:Grasshopper Club，2:Nordstern Basel，3:Etoile Carouge。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1928-29',
    season: '1928-29',
    year: 1929,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit29.html',
    remark: '全国最终名次：1:BSC Young Boys，2:Grasshopper Club，3:Urania Genève-Sport。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1929-30',
    season: '1929-30',
    year: 1930,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit30.html',
    remark:
      '全国最终名次：冠军Servette FC；并列亚军Grasshopper Club、FC Biel-Bienne。按来源并列第二，不推定季军。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        standingOrder: 1,
        clubName: '比尔',
        remark: '来源名：FC Biel-Bienne；并列亚军。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1930-31',
    season: '1930-31',
    year: 1931,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit31.html',
    remark: '全国最终名次：1:Grasshoppers Zürich，2:Urania Genève，3:FC La Chaux-de-Fonds。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '草蜢',
        remark: '来源名：Grasshoppers Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '拉夏德芳',
        remark: '来源名：FC La Chaux-de-Fonds。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1931-32',
    season: '1931-32',
    year: 1932,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit32.html',
    remark:
      '全国最终名次：1:Lausanne Sports (D2)，2:FC Zürich，3:Grasshoppers Zürich。洛桑以次级联赛冠军身份参加全国决赛，加赛5-2胜苏黎世夺全国冠军。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '洛桑体育',
        remark: '来源名：Lausanne Sports (D2)。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '苏黎世',
        remark: '来源名：FC Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '草蜢',
        remark: '来源名：Grasshoppers Zürich。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1932-33',
    season: '1932-33',
    year: 1933,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit33.html',
    remark: '全国最终名次：1:Servette Genève，2:Grasshoppers Zürich，3:BSC Young Boys Bern。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '塞尔维特',
        remark: '来源名：Servette Genève。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '草蜢',
        remark: '来源名：Grasshoppers Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys Bern。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1933-34',
    season: '1933-34',
    year: 1934,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit34.html',
    remark: '全国最终名次：1:Servette Genève，2:Grasshoppers Zürich，3:FC Lugano。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '塞尔维特',
        remark: '来源名：Servette Genève。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '草蜢',
        remark: '来源名：Grasshoppers Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '卢加诺',
        remark: '来源名：FC Lugano。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1934-35',
    season: '1934-35',
    year: 1935,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit35.html',
    remark: '全国最终名次：1:Lausanne Sports，2:Servette Genève，3:FC Lugano。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '洛桑体育',
        remark: '来源名：Lausanne Sports。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '塞尔维特',
        remark: '来源名：Servette Genève。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '卢加诺',
        remark: '来源名：FC Lugano。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1935-36',
    season: '1935-36',
    year: 1936,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit36.html',
    remark: '全国最终名次：1:Lausanne Sports，2:Young Fellows Zürich，3:Grasshoppers Zürich。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '洛桑体育',
        remark: '来源名：Lausanne Sports。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '草蜢',
        remark: '来源名：Grasshoppers Zürich。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1936-37',
    season: '1936-37',
    year: 1937,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit37.html',
    remark: '全国最终名次：1:Grasshoppers Zürich，2:BSC Young Boys Bern，3:Young Fellows Zürich。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '草蜢',
        remark: '来源名：Grasshoppers Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys Bern。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1937-38',
    season: '1937-38',
    year: 1938,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit38.html',
    remark: '全国最终名次：1:FC Lugano，2:Grasshoppers Zürich，3:BSC Young Boys Bern。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '卢加诺',
        remark: '来源名：FC Lugano。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '草蜢',
        remark: '来源名：Grasshoppers Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys Bern。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1938-39',
    season: '1938-39',
    year: 1939,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit39.html',
    remark: '全国最终名次：1:Grasshoppers Zürich，2:FC Grenchen，3:FC Lugano。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '草蜢',
        remark: '来源名：Grasshoppers Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '格伦兴',
        remark: '来源名：FC Grenchen。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '卢加诺',
        remark: '来源名：FC Lugano。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1939-40',
    season: '1939-40',
    year: 1940,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit40.html',
    remark: '全国最终名次：1:Servette Genève，2:FC Grenchen，3:Grasshoppers Zürich。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '塞尔维特',
        remark: '来源名：Servette Genève。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '格伦兴',
        remark: '来源名：FC Grenchen。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '草蜢',
        remark: '来源名：Grasshoppers Zürich。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1940-41',
    season: '1940-41',
    year: 1941,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit41.html',
    remark: '全国最终名次：1:FC Lugano，2:BSC Young Boys Bern，3:Servette FC Genève。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '卢加诺',
        remark: '来源名：FC Lugano。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys Bern。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC Genève。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1941-42',
    season: '1941-42',
    year: 1942,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit42.html',
    remark: '全国最终名次：1:Grasshopper Club Zürich，2:FC Grenchen，3:Servette FC Genève。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '格伦兴',
        remark: '来源名：FC Grenchen。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC Genève。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1942-43',
    season: '1942-43',
    year: 1943,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit43.html',
    remark: '全国最终名次：1:Grasshopper Club Zürich，2:FC Lugano，3:Lausanne-Sports。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '卢加诺',
        remark: '来源名：FC Lugano。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '洛桑体育',
        remark: '来源名：Lausanne-Sports。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1943-44',
    season: '1943-44',
    year: 1944,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit44.html',
    remark: '全国最终名次：1:Lausanne-Sports，2:Servette FC Genève，3:FC Lugano。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '洛桑体育',
        remark: '来源名：Lausanne-Sports。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC Genève。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '卢加诺',
        remark: '来源名：FC Lugano。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1944-45',
    season: '1944-45',
    year: 1945,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit45.html',
    remark: '全国最终名次：1:Grasshopper Club Zürich，2:FC Lugano，3:BSC Young Boys Bern。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '卢加诺',
        remark: '来源名：FC Lugano。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys Bern。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1945-46',
    season: '1945-46',
    year: 1946,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit46.html',
    remark: '全国最终名次：1:Servette FC Genève，2:FC Lugano，3:Lausanne-Sports。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC Genève。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '卢加诺',
        remark: '来源名：FC Lugano。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '洛桑体育',
        remark: '来源名：Lausanne-Sports。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1946-47',
    season: '1946-47',
    year: 1947,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit47.html',
    remark: '全国最终名次：1:FC Biel-Bienne，2:Lausanne-Sports，3:FC Lugano。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '比尔',
        remark: '来源名：FC Biel-Bienne。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '洛桑体育',
        remark: '来源名：Lausanne-Sports。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '卢加诺',
        remark: '来源名：FC Lugano。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1947-48',
    season: '1947-48',
    year: 1948,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit48.html',
    remark: '全国最终名次：1:AC Bellinzona，2:FC Biel-Bienne，3:Lausanne-Sports。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '贝林佐纳',
        remark: '来源名：AC Bellinzona。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '比尔',
        remark: '来源名：FC Biel-Bienne。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '洛桑体育',
        remark: '来源名：Lausanne-Sports。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1948-49',
    season: '1948-49',
    year: 1949,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit49.html',
    remark: '全国最终名次：1:FC Lugano，2:FC Basel，3:FC La Chaux-de-Fonds。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '卢加诺',
        remark: '来源名：FC Lugano。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '拉夏德芳',
        remark: '来源名：FC La Chaux-de-Fonds。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1949-50',
    season: '1949-50',
    year: 1950,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit50.html',
    remark: '全国最终名次：1:Servette FC Genève，2:FC Basel，3:Lausanne-Sports。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC Genève。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '洛桑体育',
        remark: '来源名：Lausanne-Sports。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1950-51',
    season: '1950-51',
    year: 1951,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit51.html',
    remark: '全国最终名次：1:Lausanne-Sports，2:FC Chiasso，3:FC La Chaux-de-Fonds。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '洛桑体育',
        remark: '来源名：Lausanne-Sports。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '基亚索',
        remark: '来源名：FC Chiasso。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '拉夏德芳',
        remark: '来源名：FC La Chaux-de-Fonds。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1951-52',
    season: '1951-52',
    year: 1952,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit52.html',
    remark: '全国最终名次：1:Grasshopper Club Zürich，2:FC Zürich，3:FC Chiasso。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '苏黎世',
        remark: '来源名：FC Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '基亚索',
        remark: '来源名：FC Chiasso。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1952-53',
    season: '1952-53',
    year: 1953,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit53.html',
    remark: '全国最终名次：1:FC Basel，2:BSC Young Boys Bern，3:Grasshopper Club Zürich。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys Bern。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club Zürich。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1953-54',
    season: '1953-54',
    year: 1954,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit54.html',
    remark: '全国最终名次：1:FC La Chaux-de-Fonds，2:Grasshopper Club Zürich，3:Lausanne-Sports。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '拉夏德芳',
        remark: '来源名：FC La Chaux-de-Fonds。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '洛桑体育',
        remark: '来源名：Lausanne-Sports。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1954-55',
    season: '1954-55',
    year: 1955,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit55.html',
    remark: '全国最终名次：1:FC La Chaux-de-Fonds，2:Lausanne-Sports，3:Grasshopper Club Zürich。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '拉夏德芳',
        remark: '来源名：FC La Chaux-de-Fonds。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '洛桑体育',
        remark: '来源名：Lausanne-Sports。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club Zürich。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1955-56',
    season: '1955-56',
    year: 1956,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit56.html',
    remark:
      '全国最终名次：1:Grasshopper Club Zürich，2:FC La Chaux-de-Fonds，3:BSC Young Boys Bern。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '拉夏德芳',
        remark: '来源名：FC La Chaux-de-Fonds。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys Bern。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1956-57',
    season: '1956-57',
    year: 1957,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit57.html',
    remark:
      '全国最终名次：1:BSC Young Boys Bern，2:Grasshopper Club Zürich，3:FC La Chaux-de-Fonds。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys Bern。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '拉夏德芳',
        remark: '来源名：FC La Chaux-de-Fonds。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1957-58',
    season: '1957-58',
    year: 1958,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit58.html',
    remark: '全国最终名次：1:BSC Young Boys Bern，2:Grasshopper Club Zürich，3:FC Chiasso。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys Bern。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '基亚索',
        remark: '来源名：FC Chiasso。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1958-59',
    season: '1958-59',
    year: 1959,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit59.html',
    remark: '全国最终名次：1:BSC Young Boys Bern，2:FC Grenchen，3:FC Zürich。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys Bern。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '格伦兴',
        remark: '来源名：FC Grenchen。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '苏黎世',
        remark: '来源名：FC Zürich。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1959-60',
    season: '1959-60',
    year: 1960,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit60.html',
    remark: '全国最终名次：1:BSC Young Boys Bern，2:FC Biel-Bienne，3:FC La Chaux-de-Fonds。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys Bern。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '比尔',
        remark: '来源名：FC Biel-Bienne。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '拉夏德芳',
        remark: '来源名：FC La Chaux-de-Fonds。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1960-61',
    season: '1960-61',
    year: 1961,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit61.html',
    remark: '全国最终名次：1:Servette FC Genève，2:BSC Young Boys Bern，3:FC Zürich。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC Genève。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys Bern。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '苏黎世',
        remark: '来源名：FC Zürich。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1961-62',
    season: '1961-62',
    year: 1962,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit62.html',
    remark: '全国最终名次：1:Servette FC Genève，2:Lausanne-Sports，3:FC La Chaux-de-Fonds。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC Genève。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '洛桑体育',
        remark: '来源名：Lausanne-Sports。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '拉夏德芳',
        remark: '来源名：FC La Chaux-de-Fonds。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1962-63',
    season: '1962-63',
    year: 1963,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit63.html',
    remark: '全国最终名次：1:FC Zürich，2:Lausanne-Sports，3:FC La Chaux-de-Fonds。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '苏黎世',
        remark: '来源名：FC Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '洛桑体育',
        remark: '来源名：Lausanne-Sports。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '拉夏德芳',
        remark: '来源名：FC La Chaux-de-Fonds。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1963-64',
    season: '1963-64',
    year: 1964,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit64.html',
    remark: '全国最终名次：1:FC La Chaux-de-Fonds，2:FC Zürich，3:FC Grenchen。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '拉夏德芳',
        remark: '来源名：FC La Chaux-de-Fonds。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '苏黎世',
        remark: '来源名：FC Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '格伦兴',
        remark: '来源名：FC Grenchen。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1964-65',
    season: '1964-65',
    year: 1965,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit65.html',
    remark: '全国最终名次：1:Lausanne-Sports，2:BSC Young Boys Bern，3:Servette FC Genève。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '洛桑体育',
        remark: '来源名：Lausanne-Sports。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys Bern。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC Genève。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1965-66',
    season: '1965-66',
    year: 1966,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit66.html',
    remark: '全国最终名次：1:FC Zürich，2:Servette FC Genève，3:Lausanne-Sports。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '苏黎世',
        remark: '来源名：FC Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC Genève。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '洛桑体育',
        remark: '来源名：Lausanne-Sports。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1966-67',
    season: '1966-67',
    year: 1967,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit67.html',
    remark: '全国最终名次：1:FC Basel，2:FC Zürich，3:FC Lugano。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '苏黎世',
        remark: '来源名：FC Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '卢加诺',
        remark: '来源名：FC Lugano。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1967-68',
    season: '1967-68',
    year: 1968,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit68.html',
    remark: '全国最终名次：1:FC Zürich，2:Grasshopper Club Zürich，3:FC Lugano。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '苏黎世',
        remark: '来源名：FC Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '卢加诺',
        remark: '来源名：FC Lugano。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1968-69',
    season: '1968-69',
    year: 1969,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit69.html',
    remark: '全国最终名次：1:FC Basel，2:Lausanne-Sports，3:FC Zürich。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '洛桑体育',
        remark: '来源名：Lausanne-Sports。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '苏黎世',
        remark: '来源名：FC Zürich。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1969-70',
    season: '1969-70',
    year: 1970,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit70.html',
    remark: '全国最终名次：1:FC Basel，2:Lausanne-Sports，3:FC Zürich。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '洛桑体育',
        remark: '来源名：Lausanne-Sports。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '苏黎世',
        remark: '来源名：FC Zürich。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1970-71',
    season: '1970-71',
    year: 1971,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit71.html',
    remark:
      '全国最终名次：1:Grasshopper Club，2:FC Basel，3:FC Lugano。草蜢与巴塞尔同分，冠军加赛草蜢加时4-3胜出，按加赛结果录入。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '卢加诺',
        remark: '来源名：FC Lugano。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1971-72',
    season: '1971-72',
    year: 1972,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit72.html',
    remark: '全国最终名次：1:FC Basel，2:FC Zürich，3:Grasshopper Club Zürich。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '苏黎世',
        remark: '来源名：FC Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club Zürich。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1972-73',
    season: '1972-73',
    year: 1973,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit73.html',
    remark: '全国最终名次：1:FC Basel，2:Grasshopper Club Zürich，3:FC Sion。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '锡永',
        remark: '来源名：FC Sion。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1973-74',
    season: '1973-74',
    year: 1974,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit74.html',
    remark: '全国最终名次：1:FC Zürich，2:Grasshopper Club Zürich，3:Servette FC Genève。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '苏黎世',
        remark: '来源名：FC Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC Genève。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1974-75',
    season: '1974-75',
    year: 1975,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit75.html',
    remark: '全国最终名次：1:FC Zürich，2:BSC Young Boys Bern，3:Grasshopper Club Zürich。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '苏黎世',
        remark: '来源名：FC Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys Bern。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club Zürich。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1975-76',
    season: '1975-76',
    year: 1976,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit76.html',
    remark: '全国最终名次：1:FC Zürich，2:Servette FC Genève，3:FC Basel。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '苏黎世',
        remark: '来源名：FC Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC Genève。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1976-77',
    season: '1976-77',
    year: 1977,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit77.html',
    remark: '全国最终名次：1:FC Basel，2:Servette FC Genève，3:FC Zürich。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC Genève。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '苏黎世',
        remark: '来源名：FC Zürich。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1977-78',
    season: '1977-78',
    year: 1978,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit78.html',
    remark: '全国最终名次：1:Grasshopper Club Zürich，2:Servette FC Genève，3:FC Basel。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC Genève。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1978-79',
    season: '1978-79',
    year: 1979,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit79.html',
    remark: '全国最终名次：1:Servette FC Genève，2:FC Zürich，3:Grasshopper Club Zürich。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC Genève。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '苏黎世',
        remark: '来源名：FC Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club Zürich。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1979-80',
    season: '1979-80',
    year: 1980,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit80.html',
    remark: '全国最终名次：1:FC Basel，2:Grasshopper Club Zürich，3:Servette FC Genève。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC Genève。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1980-81',
    season: '1980-81',
    year: 1981,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit81.html',
    remark: '全国最终名次：1:FC Zürich，2:Grasshopper Club Zürich，3:Neuchâtel Xamax FC。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '苏黎世',
        remark: '来源名：FC Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '纳沙泰尔萨马克斯',
        remark: '来源名：Neuchâtel Xamax FC。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1981-82',
    season: '1981-82',
    year: 1982,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit82.html',
    remark: '全国最终名次：1:Grasshopper Club Zürich，2:Servette FC Genève，3:FC Zürich。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC Genève。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '苏黎世',
        remark: '来源名：FC Zürich。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1982-83',
    season: '1982-83',
    year: 1983,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit83.html',
    remark: '全国最终名次：1:Grasshopper Club Zürich，2:Servette FC Genève，3:FC St.-Gallen。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC Genève。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '圣加仑',
        remark: '来源名：FC St.-Gallen。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1983-84',
    season: '1983-84',
    year: 1984,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit84.html',
    remark: '全国最终名次：1:Grasshopper Club Zürich，2:Servette FC Genève，3:FC Sion。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC Genève。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '锡永',
        remark: '来源名：FC Sion。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1984-85',
    season: '1984-85',
    year: 1985,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit85.html',
    remark: '全国最终名次：1:Servette FC Genève，2:FC Aarau，3:Neuchâtel Xamax FC。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC Genève。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '阿劳',
        remark: '来源名：FC Aarau。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '纳沙泰尔萨马克斯',
        remark: '来源名：Neuchâtel Xamax FC。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1985-86',
    season: '1985-86',
    year: 1986,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit86.html',
    remark: '全国最终名次：1:BSC Young Boys Bern，2:Neuchâtel Xamax FC，3:FC Luzern。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys Bern。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '纳沙泰尔萨马克斯',
        remark: '来源名：Neuchâtel Xamax FC。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '卢塞恩',
        remark: '来源名：FC Luzern。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1986-87',
    season: '1986-87',
    year: 1987,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit87.html',
    remark: '全国最终名次：1:Neuchâtel Xamax FC，2:Grasshopper Club Zürich，3:FC Sion。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '纳沙泰尔萨马克斯',
        remark: '来源名：Neuchâtel Xamax FC。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '锡永',
        remark: '来源名：FC Sion。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1987-88',
    season: '1987-88',
    year: 1988,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit88.html',
    remark: '全国最终名次：1:Neuchâtel Xamax FC，2:Servette FC Genève，3:FC Aarau。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '纳沙泰尔萨马克斯',
        remark: '来源名：Neuchâtel Xamax FC。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC Genève。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '阿劳',
        remark: '来源名：FC Aarau。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1988-89',
    season: '1988-89',
    year: 1989,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit89.html',
    remark: '全国最终名次：1:FC Luzern，2:Grasshopper Club Zürich，3:FC Sion。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '卢塞恩',
        remark: '来源名：FC Luzern。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '锡永',
        remark: '来源名：FC Sion。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1989-90',
    season: '1989-90',
    year: 1990,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit90.html',
    remark: '全国最终名次：1:Grasshopper Club Zürich，2:Lausanne-Sports，3:Neuchâtel Xamax FC。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '洛桑体育',
        remark: '来源名：Lausanne-Sports。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '纳沙泰尔萨马克斯',
        remark: '来源名：Neuchâtel Xamax FC。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1990-91',
    season: '1990-91',
    year: 1991,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit91.html',
    remark: '全国最终名次：1:Grasshopper Club Zürich，2:FC Sion，3:Neuchâtel Xamax FC。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '锡永',
        remark: '来源名：FC Sion。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '纳沙泰尔萨马克斯',
        remark: '来源名：Neuchâtel Xamax FC。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1991-92',
    season: '1991-92',
    year: 1992,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit92.html',
    remark: '全国最终名次：1:FC Sion，2:Neuchâtel Xamax FC，3:Grasshopper Club Zürich。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '锡永',
        remark: '来源名：FC Sion。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '纳沙泰尔萨马克斯',
        remark: '来源名：Neuchâtel Xamax FC。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club Zürich。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1992-93',
    season: '1992-93',
    year: 1993,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit93.html',
    remark: '全国最终名次：1:FC Aarau，2:BSC Young Boys Bern，3:Servette FC Genève。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '阿劳',
        remark: '来源名：FC Aarau。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys Bern。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC Genève。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1993-94',
    season: '1993-94',
    year: 1994,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit94.html',
    remark: '全国最终名次：1:Servette FC Genève，2:Grasshopper Club Zürich，3:FC Sion。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC Genève。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '锡永',
        remark: '来源名：FC Sion。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1994-95',
    season: '1994-95',
    year: 1995,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit95.html',
    remark: '全国最终名次：1:Grasshopper Club Zürich，2:FC Lugano，3:Neuchâtel Xamax FC。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '卢加诺',
        remark: '来源名：FC Lugano。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '纳沙泰尔萨马克斯',
        remark: '来源名：Neuchâtel Xamax FC。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1995-96',
    season: '1995-96',
    year: 1996,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit96.html',
    remark: '全国最终名次：1:Grasshopper Club Zürich，2:FC Sion，3:Neuchâtel Xamax FC。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '锡永',
        remark: '来源名：FC Sion。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '纳沙泰尔萨马克斯',
        remark: '来源名：Neuchâtel Xamax FC。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1996-97',
    season: '1996-97',
    year: 1997,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit97.html',
    remark: '全国最终名次：1:FC Sion，2:Neuchâtel Xamax FC，3:Grasshopper Club Zürich。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '锡永',
        remark: '来源名：FC Sion。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '纳沙泰尔萨马克斯',
        remark: '来源名：Neuchâtel Xamax FC。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club Zürich。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1997-98',
    season: '1997-98',
    year: 1998,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit98.html',
    remark: '全国最终名次：1:Grasshopper Club Zürich，2:Servette FC Genève，3:Lausanne-Sports。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC Genève。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '洛桑体育',
        remark: '来源名：Lausanne-Sports。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1998-99',
    season: '1998-99',
    year: 1999,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit99.html',
    remark: '全国最终名次：1:Servette FC Genève，2:Grasshopper Club Zürich，3:Lausanne-Sports。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC Genève。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '洛桑体育',
        remark: '来源名：Lausanne-Sports。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '1999-00',
    season: '1999-00',
    year: 2000,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit00.html',
    remark: '全国最终名次：1:FC Sankt Gallen，2:Lausanne-Sports，3:FC Basel。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '圣加仑',
        remark: '来源名：FC Sankt Gallen。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '洛桑体育',
        remark: '来源名：Lausanne-Sports。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '2000-01',
    season: '2000-01',
    year: 2001,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit01.html',
    remark: '全国最终名次：1:Grasshopper Club Zürich，2:FC Lugano，3:FC Sankt Gallen。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '卢加诺',
        remark: '来源名：FC Lugano。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '圣加仑',
        remark: '来源名：FC Sankt Gallen。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '2001-02',
    season: '2001-02',
    year: 2002,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit02.html',
    remark: '全国最终名次：1:FC Basel，2:Grasshopper-Club Zürich，3:FC Lugano。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '草蜢',
        remark: '来源名：Grasshopper-Club Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '卢加诺',
        remark: '来源名：FC Lugano。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '2002-03',
    season: '2002-03',
    year: 2003,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit03.html',
    remark: '全国最终名次：1:Grasshopper Club，2:FC Basel，3:Neuchâtel Xamax FC。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '纳沙泰尔萨马克斯',
        remark: '来源名：Neuchâtel Xamax FC。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '2003-04',
    season: '2003-04',
    year: 2004,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit04.html',
    remark: '全国最终名次：1:FC Basel，2:BSC Young Boys，3:Servette FC Genéve。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC Genéve。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '2004-05',
    season: '2004-05',
    year: 2005,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit05.html',
    remark: '全国最终名次：1:FC Basel，2:FC Thun，3:Grasshopper-Club Zürich。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '图恩',
        remark: '来源名：FC Thun。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '草蜢',
        remark: '来源名：Grasshopper-Club Zürich。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '2005-06',
    season: '2005-06',
    year: 2006,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit06.html',
    remark: '全国最终名次：1:FC Zürich，2:FC Basel，3:BSC Young Boys。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '苏黎世',
        remark: '来源名：FC Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '2006-07',
    season: '2006-07',
    year: 2007,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit07.html',
    remark: '全国最终名次：1:FC Zürich，2:FC Basel，3:FC Sion。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '苏黎世',
        remark: '来源名：FC Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '锡永',
        remark: '来源名：FC Sion。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '2007-08',
    season: '2007-08',
    year: 2008,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit08.html',
    remark: '全国最终名次：1:FC Basel，2:BSC Young Boys Bern，3:FC Zürich。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys Bern。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '苏黎世',
        remark: '来源名：FC Zürich。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '2008-09',
    season: '2008-09',
    year: 2009,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit09.html',
    remark: '全国最终名次：1:FC Zürich，2:BSC Young Boys，3:FC Basel。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '苏黎世',
        remark: '来源名：FC Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '2009-10',
    season: '2009-10',
    year: 2010,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit2010.html',
    remark: '全国最终名次：1:FC Basel，2:BSC Young Boys Bern，3:Grasshopper-Club Zürich。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys Bern。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '草蜢',
        remark: '来源名：Grasshopper-Club Zürich。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '2010-11',
    season: '2010-11',
    year: 2011,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit2011.html',
    remark: '全国最终名次：1:FC Basel，2:FC Zürich，3:BSC Young Boys Bern。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '苏黎世',
        remark: '来源名：FC Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys Bern。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '2011-12',
    season: '2011-12',
    year: 2012,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit2012.html',
    remark: '全国最终名次：1:FC Basel，2:FC Luzern，3:BSC Young Boys Bern。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '卢塞恩',
        remark: '来源名：FC Luzern。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys Bern。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '2012-13',
    season: '2012-13',
    year: 2013,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit2013.html',
    remark: '全国最终名次：1:FC Basel，2:Grasshopper-Club Zürich，3:FC Sankt Gallen。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '草蜢',
        remark: '来源名：Grasshopper-Club Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '圣加仑',
        remark: '来源名：FC Sankt Gallen。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '2013-14',
    season: '2013-14',
    year: 2014,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit2014.html',
    remark: '全国最终名次：1:FC Basel，2:Grasshopper-Club Zürich，3:BSC Young Boys Bern。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '草蜢',
        remark: '来源名：Grasshopper-Club Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys Bern。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '2014-15',
    season: '2014-15',
    year: 2015,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit2015.html',
    remark: '全国最终名次：1:FC Basel，2:BSC Young Boys Bern，3:FC Zürich。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys Bern。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '苏黎世',
        remark: '来源名：FC Zürich。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '2015-16',
    season: '2015-16',
    year: 2016,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit2016.html',
    remark: '全国最终名次：1:FC Basel，2:BSC Young Boys Bern，3:FC Luzern。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys Bern。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '卢塞恩',
        remark: '来源名：FC Luzern。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '2016-17',
    season: '2016-17',
    year: 2017,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit2017.html',
    remark: '全国最终名次：1:FC Basel，2:BSC Young Boys Bern，3:FC Lugano。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys Bern。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '卢加诺',
        remark: '来源名：FC Lugano。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '2017-18',
    season: '2017-18',
    year: 2018,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit2018.html',
    remark: '全国最终名次：1:BSC Young Boys Bern，2:FC Basel，3:FC Luzern。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys Bern。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '卢塞恩',
        remark: '来源名：FC Luzern。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '2018-19',
    season: '2018-19',
    year: 2019,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit2019.html',
    remark: '全国最终名次：1:BSC Young Boys Bern，2:FC Basel，3:FC Lugano。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys Bern。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '卢加诺',
        remark: '来源名：FC Lugano。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '2019-20',
    season: '2019-20',
    year: 2020,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit2020.html',
    remark: '全国最终名次：1:BSC Young Boys Bern，2:FC Sankt Gallen，3:FC Basel。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys Bern。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '圣加仑',
        remark: '来源名：FC Sankt Gallen。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '2020-21',
    season: '2020-21',
    year: 2021,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit2021.html',
    remark: '全国最终名次：1:BSC Young Boys Bern，2:FC Basel，3:Servette FC (Genève)。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys Bern。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC (Genève)。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '2021-22',
    season: '2021-22',
    year: 2022,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit2022.html',
    remark: '全国最终名次：1:FC Zürich，2:FC Basel，3:BSC Young Boys Bern。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '苏黎世',
        remark: '来源名：FC Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys Bern。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '2022-23',
    season: '2022-23',
    year: 2023,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit2023.html',
    remark: '全国最终名次：1:BSC Young Boys Bern，2:Servette FC (Genève)，3:FC Lugano。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys Bern。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC (Genève)。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '卢加诺',
        remark: '来源名：FC Lugano。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '2023-24',
    season: '2023-24',
    year: 2024,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit2024.html',
    remark: '全国最终名次：1:BSC Young Boys Bern，2:FC Lugano，3:Servette FC (Genève)。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys Bern。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '卢加诺',
        remark: '来源名：FC Lugano。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC (Genève)。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '2024-25',
    season: '2024-25',
    year: 2025,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit2025.html',
    remark: '全国最终名次：1:FC Basel，2:Servette FC (Genève)，3:BSC Young Boys Bern。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC (Genève)。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys Bern。'
      }
    ]
  },
  {
    competitionCode: 'SWISS_SUPER_LEAGUE',
    name: '2025-26',
    season: '2025-26',
    year: 2026,
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    externalUrl: 'https://www.rsssf.org/tablesz/zwit2026.html',
    remark: '全国最终名次：1:FC Thun，2:FC St.Gallen，3:FC Lugano。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '图恩',
        remark: '来源名：FC Thun。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '圣加仑',
        remark: '来源名：FC St.Gallen。'
      },
      {
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        clubName: '卢加诺',
        remark: '来源名：FC Lugano。'
      }
    ]
  }
];
