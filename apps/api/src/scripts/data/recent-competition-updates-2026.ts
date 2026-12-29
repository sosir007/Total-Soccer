import type { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';

// 本批为2026-12-18审核后用户确认的17项，库外球队只在来源备注保留。
// 独立于历史全量种子执行；不会创建俱乐部或自动给球员关联奖杯。
export const RECENT_UPDATES_REVIEWED_AT = '2026-12-18';

export type RecentUpdateEdition = {
  name: string;
  year: number;
  season: string | null;
  standingMode: CompetitionEditionStandingMode;
  includeInStats: boolean;
  quantity?: number;
  championGroupKey?: string;
  championShare?: number;
  externalUrl: string;
  remark: string;
  metadataOnly?: boolean;
  standings: Array<{ placement: CompetitionStandingPlacement; clubUid: string }>;
};

export type RecentCompetitionUpdate = {
  code: string;
  name: string;
  expectedNewStandings: number;
  note: string;
  hasMissingClubs: boolean;
  editions: RecentUpdateEdition[];
};

export const RECENT_UPDATE_CLUBS = [
  {
    uid: '868',
    name: '巴黎圣日耳曼',
    country: '法国'
  },
  {
    uid: '107238',
    name: '维拉诺瓦',
    country: '巴西'
  },
  {
    uid: '1741',
    name: '皇家奥维耶多',
    country: '西班牙'
  },
  {
    uid: '1904',
    name: '哥伦布机员',
    country: '美国'
  },
  {
    uid: '1728',
    name: '桑坦德竞技',
    country: '西班牙'
  },
  {
    uid: '321',
    name: '克鲁塞罗',
    country: '巴西'
  },
  {
    uid: '1255',
    name: '瓜达拉哈拉',
    country: '墨西哥'
  },
  {
    uid: '95',
    name: '罗萨里奥中央',
    country: '阿根廷'
  },
  {
    uid: '322',
    name: '弗拉门戈',
    country: '巴西'
  },
  {
    uid: '1909',
    name: '新英格兰革命',
    country: '美国'
  },
  {
    uid: '82',
    name: '博卡青年',
    country: '阿根廷'
  },
  {
    uid: '1705',
    name: '拉科鲁尼亚',
    country: '西班牙'
  },
  {
    uid: '1254',
    name: '蓝十字',
    country: '墨西哥'
  },
  {
    uid: '1707',
    name: '埃尔切',
    country: '西班牙'
  },
  {
    uid: '1575',
    name: '希伯尼安',
    country: '苏格兰'
  },
  {
    uid: '1570',
    name: '格拉斯哥流浪者',
    country: '苏格兰'
  },
  {
    uid: '4400014',
    name: '温哥华白浪',
    country: '加拿大'
  },
  {
    uid: '94',
    name: '河床竞技',
    country: '阿根廷'
  },
  {
    uid: '72052048',
    name: '迈阿密国际',
    country: '美国'
  },
  {
    uid: '78',
    name: '阿根廷青年人',
    country: '阿根廷'
  },
  {
    uid: '324',
    name: '格雷米奥',
    country: '巴西'
  },
  {
    uid: '329',
    name: '帕尔梅拉斯',
    country: '巴西'
  },
  {
    uid: '20046403',
    name: '纳什维尔SC',
    country: '美国'
  },
  {
    uid: '85',
    name: '拉普拉塔大学生',
    country: '阿根廷'
  }
];

export const RECENT_COMPETITION_UPDATES: RecentCompetitionUpdate[] = [
  {
    code: 'FIFA_INTERCONTINENTAL_CUP',
    name: '国际足联洲际杯',
    expectedNewStandings: 1,
    note: '补2026冠军巴黎圣日耳曼；亚军马梅洛迪日落未入库。',
    hasMissingClubs: true,
    editions: [
      {
        name: '2026年',
        year: 2026,
        season: null,
        standings: [
          {
            placement: 'CHAMPION',
            clubUid: '868'
          }
        ],
        remark:
          '2026-12-16决赛巴黎圣日耳曼2-0马梅洛迪日落。亚军马梅洛迪日落未入库，只保留赛果，不创建俱乐部。',
        quantity: 6,
        standingMode: 'FINAL_ONLY',
        externalUrl: 'https://www.bbc.com/sport/football/live/crz9d77wkvyxt',
        includeInStats: true
      }
    ]
  },
  {
    code: 'CONMEBOL_LIBERTADORES',
    name: '南美解放者杯',
    expectedNewStandings: 2,
    note: '补2026帕尔梅拉斯冠军、拉普拉塔大学生亚军。',
    hasMissingClubs: false,
    editions: [
      {
        name: '2026年',
        year: 2026,
        season: null,
        standings: [
          {
            placement: 'CHAMPION',
            clubUid: '329'
          },
          {
            placement: 'RUNNER_UP',
            clubUid: '85'
          }
        ],
        remark: '2026-11-28决赛帕尔梅拉斯1-0拉普拉塔大学生；只录最终冠亚军。',
        standingMode: 'FINAL_ONLY',
        externalUrl: 'https://en.wikipedia.org/wiki/2026_Copa_Libertadores_final',
        includeInStats: true
      }
    ]
  },
  {
    code: 'CAMPEONES_CUP',
    name: '冠军杯',
    expectedNewStandings: 2,
    note: '补2026迈阿密国际冠军、蓝十字亚军。',
    hasMissingClubs: false,
    editions: [
      {
        name: '2026年',
        year: 2026,
        season: null,
        standings: [
          {
            placement: 'CHAMPION',
            clubUid: '72052048'
          },
          {
            placement: 'RUNNER_UP',
            clubUid: '1254'
          }
        ],
        remark: '2026-09-16迈阿密国际2-0蓝十字。',
        quantity: 2,
        standingMode: 'FINAL_ONLY',
        externalUrl:
          'https://www.mlssoccer.com/news/champions-inter-miami-win-2026-campeones-cup-over-cruz-azul',
        includeInStats: true
      }
    ]
  },
  {
    code: 'BRAZIL_SERIE_A',
    name: '巴西甲级联赛',
    expectedNewStandings: 3,
    note: '补2026最终联赛前三。',
    hasMissingClubs: false,
    editions: [
      {
        name: '2026',
        year: 2026,
        season: '2026',
        standings: [
          {
            placement: 'CHAMPION',
            clubUid: '322'
          },
          {
            placement: 'RUNNER_UP',
            clubUid: '329'
          },
          {
            placement: 'THIRD_PLACE',
            clubUid: '321'
          }
        ],
        remark: '2026-12-02赛季结束，按38轮最终积分榜录前三，不以杯赛资格或阶段榜替代。',
        quantity: 20,
        standingMode: 'LEAGUE_TOP_THREE',
        externalUrl: 'https://en.wikipedia.org/wiki/2026_Campeonato_Brasileiro_S%C3%A9rie_A',
        includeInStats: true
      }
    ]
  },
  {
    code: 'BRAZIL_SERIE_B',
    name: '巴西乙级联赛',
    expectedNewStandings: 1,
    note: '补2026维拉诺瓦季军；诺瓦里桑蒂诺、尤文图德未入库。',
    hasMissingClubs: true,
    editions: [
      {
        name: '2026',
        year: 2026,
        season: '2026',
        standings: [
          {
            placement: 'THIRD_PLACE',
            clubUid: '107238'
          }
        ],
        remark:
          '2026-11-28赛季结束，诺瓦里桑蒂诺冠军、尤文图德亚军、维拉诺瓦第三；前两队未入库，不自动建队。升级附加赛不改变常规联赛名次。',
        quantity: 20,
        standingMode: 'LEAGUE_TOP_THREE',
        externalUrl: 'https://en.wikipedia.org/wiki/2026_Campeonato_Brasileiro_S%C3%A9rie_B',
        includeInStats: true
      }
    ]
  },
  {
    code: 'BRAZIL_CUP',
    name: '巴西杯',
    expectedNewStandings: 2,
    note: '补2026帕尔梅拉斯冠军、格雷米奥亚军。',
    hasMissingClubs: false,
    editions: [
      {
        name: '2026',
        year: 2026,
        season: '2026',
        standings: [
          {
            placement: 'CHAMPION',
            clubUid: '329'
          },
          {
            placement: 'RUNNER_UP',
            clubUid: '324'
          }
        ],
        remark: '2026-12-06决赛帕尔梅拉斯2-1格雷米奥。',
        standingMode: 'FINAL_ONLY',
        externalUrl: 'https://en.wikipedia.org/wiki/2026_Copa_do_Brasil',
        includeInStats: true
      }
    ]
  },
  {
    code: 'ARGENTINE_CUP',
    name: '阿根廷杯',
    expectedNewStandings: 1,
    note: '补2026博卡青年冠军；普拉滕斯未入库。',
    hasMissingClubs: true,
    editions: [
      {
        name: '2026',
        year: 2026,
        season: '2026',
        standings: [
          {
            placement: 'CHAMPION',
            clubUid: '82'
          }
        ],
        remark: '2026-12-02决赛博卡青年3-0普拉滕斯；普拉滕斯未入库，只保留亚军来源。',
        standingMode: 'FINAL_ONLY',
        externalUrl:
          'https://www.copaargentina.org/es/news/12012_Boca-campeon-de-la-Copa-Argentina-despues-de-cinco-anos.html',
        includeInStats: true
      }
    ]
  },
  {
    code: 'ARGENTINE_SUPER_CUP',
    name: '阿根廷超级杯',
    expectedNewStandings: 1,
    note: '补2025届（实际2026-11-12）拉普拉塔大学生冠军；门多萨独立未入库。',
    hasMissingClubs: true,
    editions: [
      {
        name: '2025',
        year: 2025,
        season: '2025',
        standings: [
          {
            placement: 'CHAMPION',
            clubUid: '85'
          }
        ],
        remark:
          '所属2025届，实际于2026-11-12举行；拉普拉塔大学生加时3-2门多萨独立。亚军未入库，不另建2026重复届次。',
        quantity: 2,
        standingMode: 'FINAL_ONLY',
        externalUrl:
          'https://www.copaargentina.org/es/supercopa/333_Estudiantes-de-La-Plata-nuevo-campeon-de-la-Supercopa-Argentina.html',
        includeInStats: true
      }
    ]
  },
  {
    code: 'ARGENTINE_INTERNATIONAL_SUPER_CUP',
    name: '阿根廷国际超级杯',
    expectedNewStandings: 2,
    note: '补2025资格周期、实际2026-09-26比赛的冠亚军，官方称2026，只记一届。',
    hasMissingClubs: false,
    editions: [
      {
        name: '2025',
        year: 2025,
        season: '2025',
        standings: [
          {
            placement: 'CHAMPION',
            clubUid: '95'
          },
          {
            placement: 'RUNNER_UP',
            clubUid: '85'
          }
        ],
        remark:
          '按既有资格周期归入2025届；官方比赛页面称2026，实际2026-09-26举行，罗萨里奥中央3-1拉普拉塔大学生。2025资格年和2026比赛年只记一届。',
        quantity: 2,
        standingMode: 'FINAL_ONLY',
        externalUrl:
          'https://www.ligaprofesional.ar/notas/supercopa-internacional/2026/09/26/hoy-se-juega-la-final-de-la-supercopa-internacional/',
        includeInStats: true
      }
    ]
  },
  {
    code: 'ARGENTINE_PRIMERA_DIVISION',
    name: '阿根廷足球甲级联赛',
    expectedNewStandings: 5,
    note: '补2026闭幕赛冠亚军、年度榜前三；三项冠军共享2026周期，各按1/3计分；原开幕赛亚军不重复录入。',
    hasMissingClubs: true,
    editions: [
      {
        name: 'Torneo MercadoLibre Apertura 2026',
        year: 2026,
        season: '2026 Apertura',
        standings: [
          {
            placement: 'RUNNER_UP',
            clubUid: '94'
          }
        ],
        remark:
          '保留已录开幕赛名次及其来源，只将同年三冠军周期补齐为2026、championShare=3。冠军贝尔格拉诺未入库，不创建冠军名次。',
        championGroupKey: '2026',
        championShare: 3,
        metadataOnly: true,
        standingMode: 'LEAGUE_TOP_THREE',
        externalUrl: 'https://en.wikipedia.org/wiki/2026_Argentine_Primera_Divisi%C3%B3n',
        includeInStats: true
      },
      {
        name: 'Torneo MercadoLibre Clausura 2026',
        year: 2026,
        season: '2026 Clausura',
        standings: [
          {
            placement: 'CHAMPION',
            clubUid: '94'
          },
          {
            placement: 'RUNNER_UP',
            clubUid: '95'
          }
        ],
        remark:
          '2026-12-12决赛0-0，河床点球4-2胜罗萨里奥中央。无明确全国季军不从四强推定；与同年开幕赛、年度冠军按三冠军分摊。',
        championGroupKey: '2026',
        championShare: 3,
        standingMode: 'LEAGUE_TOP_THREE',
        externalUrl: 'https://en.wikipedia.org/wiki/2026_Argentine_Primera_Divisi%C3%B3n',
        includeInStats: true
      },
      {
        name: 'Liga Profesional Campeón Tabla Anual 2026',
        year: 2026,
        season: '2026 Liga',
        standings: [
          {
            placement: 'CHAMPION',
            clubUid: '82'
          },
          {
            placement: 'RUNNER_UP',
            clubUid: '95'
          },
          {
            placement: 'THIRD_PLACE',
            clubUid: '78'
          }
        ],
        remark:
          '沿用库内年度榜口径：博卡青年、罗萨里奥中央、阿根廷青年人依次前三；与2026开幕赛、闭幕赛的三个官方冠军分摊冠军分。',
        championGroupKey: '2026',
        championShare: 3,
        standingMode: 'LEAGUE_TOP_THREE',
        externalUrl: 'https://en.wikipedia.org/wiki/2026_Argentine_Primera_Divisi%C3%B3n',
        includeInStats: true
      }
    ]
  },
  {
    code: 'MEXICO_LIGA_MX',
    name: '墨西哥超级联赛',
    expectedNewStandings: 2,
    note: '补2026 Apertura最终冠亚军；2026-27周期按两短赛冠军分摊，不提前建2027 Clausura。',
    hasMissingClubs: false,
    editions: [
      {
        name: '2026 Apertura',
        year: 2026,
        season: '2026 Apertura',
        standings: [
          {
            placement: 'CHAMPION',
            clubUid: '1254'
          },
          {
            placement: 'RUNNER_UP',
            clubUid: '1255'
          }
        ],
        remark:
          '2026-12-13两回合总比分3-3，蓝十字点球5-4胜瓜达拉哈拉；以最终决赛冠亚军为准。按2026-27短赛周期与下一闭幕赛分摊冠军分，不提前录下一届。',
        championGroupKey: 'MEXICO_LIGA_MX:2026-27',
        championShare: 2,
        standingMode: 'FINAL_ONLY',
        externalUrl: 'https://en.wikipedia.org/wiki/2026%E2%80%9327_Liga_MX_season',
        includeInStats: true
      }
    ]
  },
  {
    code: 'MLS_SUPPORTERS_SHIELD',
    name: '美国大联盟支持者盾',
    expectedNewStandings: 3,
    note: '补2026常规赛总榜前三，沿用既有排名口径。',
    hasMissingClubs: false,
    editions: [
      {
        name: '2026年',
        year: 2026,
        season: '2026',
        standings: [
          {
            placement: 'CHAMPION',
            clubUid: '20046403'
          },
          {
            placement: 'RUNNER_UP',
            clubUid: '4400014'
          },
          {
            placement: 'THIRD_PLACE',
            clubUid: '72052048'
          }
        ],
        remark:
          '2026常规赛最终总榜前三：纳什维尔SC77分、温哥华白浪64分、迈阿密国际60分；沿用本赛事前三名口径，不混入分区季后赛。',
        quantity: 30,
        standingMode: 'LEAGUE_TOP_THREE',
        externalUrl: 'https://en.wikipedia.org/wiki/2026_Major_League_Soccer_season',
        includeInStats: true
      }
    ]
  },
  {
    code: 'MLS_EASTERN_CONFERENCE_PLAYOFFS',
    name: '美国职业足球大联盟东区季后赛',
    expectedNewStandings: 1,
    note: '补2026冠军新英格兰革命；夏洛特FC未入库。',
    hasMissingClubs: true,
    editions: [
      {
        name: '2026年',
        year: 2026,
        season: '2026',
        standings: [
          {
            placement: 'CHAMPION',
            clubUid: '1909'
          }
        ],
        remark:
          '2026东区季后赛最终冠军新英格兰革命、亚军夏洛特FC。夏洛特FC未入库，仅保留来源；不是东区常规赛排名。',
        quantity: 2,
        standingMode: 'FINAL_ONLY',
        externalUrl: 'https://en.wikipedia.org/wiki/Eastern_Conference_(MLS)',
        includeInStats: true
      }
    ]
  },
  {
    code: 'MLS_WESTERN_CONFERENCE_PLAYOFFS',
    name: '美国职业足球大联盟西区季后赛',
    expectedNewStandings: 1,
    note: '补2026冠军温哥华白浪；圣路易斯城未入库。',
    hasMissingClubs: true,
    editions: [
      {
        name: '2026年',
        year: 2026,
        season: '2026',
        standings: [
          {
            placement: 'CHAMPION',
            clubUid: '4400014'
          }
        ],
        remark:
          '2026西区季后赛最终冠军温哥华白浪、亚军圣路易斯城。圣路易斯城未入库，仅保留来源；不是西区常规赛排名。',
        quantity: 2,
        standingMode: 'FINAL_ONLY',
        externalUrl: 'https://en.wikipedia.org/wiki/Western_Conference_(MLS)',
        includeInStats: true
      }
    ]
  },
  {
    code: 'US_OPEN_CUP',
    name: '美国公开杯',
    expectedNewStandings: 1,
    note: '补2026哥伦布机员亚军；冠军圣路易斯城未入库。',
    hasMissingClubs: true,
    editions: [
      {
        name: '2026年',
        year: 2026,
        season: '2026',
        standings: [
          {
            placement: 'RUNNER_UP',
            clubUid: '1904'
          }
        ],
        remark:
          '2026-10-21决赛0-0，圣路易斯城点球5-3胜哥伦布机员；冠军未入库，仅关联哥伦布机员亚军。',
        quantity: 2,
        standingMode: 'FINAL_ONLY',
        externalUrl: 'https://en.wikipedia.org/wiki/2026_U.S._Open_Cup_final',
        includeInStats: true
      }
    ]
  },
  {
    code: 'SCOTLAND_LEAGUE_CUP',
    name: '苏格兰联赛杯',
    expectedNewStandings: 2,
    note: '补已于2026-12-13完赛的2026-27届冠亚军，year=2027。',
    hasMissingClubs: false,
    editions: [
      {
        name: '2026-27',
        year: 2027,
        season: '2026-27',
        standings: [
          {
            placement: 'CHAMPION',
            clubUid: '1570'
          },
          {
            placement: 'RUNNER_UP',
            clubUid: '1575'
          }
        ],
        remark:
          '所属2026-27赛季，实际决赛2026-12-13举行，格拉斯哥流浪者3-1希伯尼安；year沿用赛季结束年2027，不因跨年排除已完赛的本届。',
        standingMode: 'FINAL_ONLY',
        externalUrl: 'https://www.bbc.co.uk/sport/football/live/cv2d92n5j2z7t',
        includeInStats: true
      }
    ]
  },
  {
    code: 'SPAIN_SEGUNDA_DIVISION',
    name: '西班牙足球乙级联赛',
    expectedNewStandings: 4,
    note: '补2024-25、2025-26最终联赛前三中的库内四条；莱万特、阿尔梅里亚未入库，不将升级队直接当季军。',
    hasMissingClubs: true,
    editions: [
      {
        name: '2024-25',
        year: 2025,
        season: '2024-25',
        standings: [
          {
            placement: 'RUNNER_UP',
            clubUid: '1707'
          },
          {
            placement: 'THIRD_PLACE',
            clubUid: '1741'
          }
        ],
        remark:
          '最终联赛前三：莱万特、埃尔切、皇家奥维耶多；冠军莱万特未入库，仅保留来源；不以升级附加赛结果替换名次。',
        quantity: 22,
        standingMode: 'LEAGUE_TOP_THREE',
        externalUrl: 'https://en.wikipedia.org/wiki/2024%E2%80%9325_Segunda_Divisi%C3%B3n',
        includeInStats: true
      },
      {
        name: '2025-26',
        year: 2026,
        season: '2025-26',
        standings: [
          {
            placement: 'CHAMPION',
            clubUid: '1728'
          },
          {
            placement: 'RUNNER_UP',
            clubUid: '1705'
          }
        ],
        remark:
          '最终42轮前三为桑坦德竞技、拉科鲁尼亚、阿尔梅里亚；阿尔梅里亚未入库，只保留季军来源。马拉加第四后附加赛升级，不授予联赛季军。',
        quantity: 22,
        standingMode: 'LEAGUE_TOP_THREE',
        externalUrl: 'https://en.wikipedia.org/wiki/2025%E2%80%9326_Segunda_Divisi%C3%B3n',
        includeInStats: true
      }
    ]
  }
];
