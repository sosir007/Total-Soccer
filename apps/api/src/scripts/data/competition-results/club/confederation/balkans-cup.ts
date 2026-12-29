import {
  GREECE_EXPANSION_CLUB_SEEDS,
  GREECE_EXPANSION_SOURCE_CLUBS
} from '../../../greece-libya-club-seeds.js';
import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const BALKANS_CUP_CODE = 'BALKANS_CUP';
export const BALKANS_CUP_URL = 'https://en.wikipedia.org/wiki/Balkans_Cup';
export const BALKANS_CUP_HISTORY_URL = 'https://www.rsssf.org/tablesb/balkan-club.html';

export const BALKANS_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: BALKANS_CUP_CODE,
  name: '巴尔干俱乐部杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'custom',
  lastVerifiedAt: '2026-12-29',
  sources: [
    {
      label: 'RSSSF Balkan Cup - 俱乐部历届冠军、决赛及小组赛名次',
      url: BALKANS_CUP_HISTORY_URL,
      remark: '按具体决赛表及28冠56个决赛名次的合计核实；概述仍写至少27届。'
    }
  ],
  notes: [
    '2026-12-29按用户UID补入球队并关联已核名次；当前19队12冠14亚共26条、19分，本批新增2条。已有名次ID及全部球员关联保留，仍不自动关联球员。',
    '1960-61至1993-94共28届，已停办；1962-63、1989-90未赛，不创建空届次。与国家队巴尔干杯BALKAN_CUP独立，不改其数据。',
    '阿尔巴尼亚、保加利亚、希腊、罗马尼亚、土耳其和南斯拉夫俱乐部参加的区域跨国赛事；CUSTOM/其他/二级/杯赛是项目计分口径，不表示欧足联官方赛事等级。',
    '复用CLUB_OTHER_LEVEL_2_CUP，冠军1分、亚军0.5分，质量系数1，不作频率、规模或冠军分摊；只录明确最终冠亚军，不推定季殿军。',
    '1960-61、1983-84采用小组最终前两名，RSSSF明确将小组第二计作亚军；1969和1970按退赛判罚后的最终授杯归属。',
    '届次沿用来源赛季，year为标签结束年；1964-66、1981-83保留多年跨度，两回合及附加赛不拆为多届。各届总参赛队数未逐一核实，quantity留空。',
    '历史名称Buducnost Titograd对应现波德戈里察未来；Farul Constanta沿用库内灯塔既有归属。南斯拉夫时代球队继续使用现有实体，不调整其国家。',
    '不将Spartak Sofia并入索菲亚列夫斯基，不将Partizani Tiranë误归贝尔格莱德游击，不将Inter Sibiu误归国际扎普雷希奇。',
    '本批核验来源为RSSSF；用户提供的英文维基访问超时，未作为已完成交叉核验的来源。'
  ]
};

// 只用于核对已有实体，不传入通用seed的clubs参数，不创建或更新俱乐部。
export const BALKANS_CUP_CLUBS: SeedClub[] = [
  ['349', '索菲亚列夫斯基', '保加利亚'],
  ['981', '奥林匹亚科斯', '希腊'],
  ['57171586', '布加勒斯特快速', '罗马尼亚'],
  ['2000104441', '康斯坦察灯塔', '罗马尼亚'],
  ['1870', '费内巴切', '土耳其'],
  ['984', '帕尼奥尼奥斯', '希腊'],
  ['1300163', '莫斯塔尔维列兹', '波斯尼亚和黑塞哥维那'],
  ['1239', '瓦尔达尔', '北马其顿'],
  ['432', '萨格勒布迪纳摩', '克罗地亚'],
  ['983', '帕纳辛奈科斯', '希腊'],
  ['441', '里耶卡', '克罗地亚'],
  ['1502', '阿尔杰什', '罗马尼亚'],
  ['1102443', '波德戈里察未来', '黑山'],
  ['57152989', '加拉茨钢铁', '罗马尼亚'],
  ['1301257', '埃斯基谢希尔体育', '土耳其'],
  ['1878', '萨姆松体育', '土耳其'],
  ['967', '雅典AEK', '希腊']
]
  .map(([uid, name, countryName]) => ({ uid, name, countryName }))
  .concat(GREECE_EXPANSION_CLUB_SEEDS.filter((club) => ['980', '976'].includes(club.uid)));

export const BALKANS_CUP_EXPECTED = { editions: 28, standings: 26 };
export const BALKANS_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  索菲亚列夫斯基: [0, 2],
  奥林匹亚科斯: [1, 0],
  布加勒斯特快速: [2, 0],
  康斯坦察灯塔: [0, 1],
  费内巴切: [1, 0],
  帕尼奥尼奥斯: [1, 1],
  莫斯塔尔维列兹: [1, 1],
  瓦尔达尔: [0, 1],
  萨格勒布迪纳摩: [1, 0],
  帕纳辛奈科斯: [1, 0],
  里耶卡: [1, 1],
  阿尔杰什: [0, 3],
  波德戈里察未来: [0, 1],
  加拉茨钢铁: [0, 1],
  埃斯基谢希尔体育: [0, 1],
  萨姆松体育: [1, 0],
  雅典AEK: [0, 1],
  OFI克里特: [1, 0],
  伊拉克里斯: [1, 0]
};
export const BALKANS_CUP_EXPECTED_SCORES: Record<string, number> = Object.fromEntries(
  Object.entries(BALKANS_CUP_EXPECTED_COUNTS).map(([name, [champions, runners]]) => [
    name,
    champions + runners * 0.5
  ])
);

// 已按最终授杯归属排列，不按RSSSF决赛表的左右顺序直接判断冠军。
export const BALKANS_CUP_FINALS: Array<[string, string, string]> = [
  ['1960-61', 'Steagul Rosu Brasov', 'Levski Sofia'],
  ['1961-62', 'Olympiakos', 'Levski Sofia'],
  ['1963-64', 'Rapid Bucuresti', 'Spartak Plovdiv'],
  ['1964-66', 'Rapid Bucuresti', 'Farul Constanta'],
  ['1966-67', 'Fenerbahçe', 'AEK Athinai'],
  ['1967-68', 'Beroe Stara Zagora', 'Spartak Sofia'],
  ['1969', 'Beroe Stara Zagora', 'Dinamo Tiranë'],
  ['1970', 'Partizani Tiranë', 'Beroe Stara Zagora'],
  ['1971', 'Panionios', 'Besa Kavajë'],
  ['1972', 'Trakia Plovdiv', 'Velez Mostar'],
  ['1973', 'Lokomotiv Sofia', 'ASA Tîrgu Mures'],
  ['1974', 'Akademik Sofia', 'Vardar Skopje'],
  ['1975', 'Radnicki Nis', 'Eskisehirspor'],
  ['1976-77', 'Dinamo Zagreb', 'Sportul studentesc Bucuresti'],
  ['1977-78', 'Panathinaikos', 'Slavia Sofia'],
  ['1978', 'NK Rijeka', 'Jiul Petrosani'],
  ['1979-80', 'Sportul studentesc Bucuresti', 'NK Rijeka'],
  ['1980-81', 'Velez Mostar', 'Trakia Plovdiv'],
  ['1981-83', 'Beroe Stara Zagora', '17 Nentori Tiranë'],
  ['1983-84', 'Beroe Stara Zagora', 'Arges Pitesti'],
  ['1984-85', 'Iraklis Thessaloniki', 'Arges Pitesti'],
  ['1986', 'Slavia Sofia', 'Panionios'],
  ['1987-88', 'Slavia Sofia', 'Arges Pitesti'],
  ['1988-89', 'OFI Iraklion', 'Radnicki Nis'],
  ['1990-91', 'Inter Sibiu', 'Buducnost Titograd'],
  ['1991-92', 'Sariyer', 'Otelul Galati'],
  ['1992-93', 'Edessaikos', 'Etar Veliko Târnovo'],
  ['1993-94', 'Samsunspor', 'Ioannina']
];

const SOURCE_CLUBS: Record<string, string> = {
  'Levski Sofia': '索菲亚列夫斯基',
  Olympiakos: '奥林匹亚科斯',
  'Rapid Bucuresti': '布加勒斯特快速',
  'Farul Constanta': '康斯坦察灯塔',
  Fenerbahçe: '费内巴切',
  Panionios: '帕尼奥尼奥斯',
  'Velez Mostar': '莫斯塔尔维列兹',
  'Vardar Skopje': '瓦尔达尔',
  'Dinamo Zagreb': '萨格勒布迪纳摩',
  Panathinaikos: '帕纳辛奈科斯',
  'NK Rijeka': '里耶卡',
  'Arges Pitesti': '阿尔杰什',
  'Buducnost Titograd': '波德戈里察未来',
  'Otelul Galati': '加拉茨钢铁',
  Eskisehirspor: '埃斯基谢希尔体育',
  Samsunspor: '萨姆松体育',
  'AEK Athinai': '雅典AEK',
  ...GREECE_EXPANSION_SOURCE_CLUBS
};

const SPECIAL_NOTES: Record<string, string> = {
  '1960-61': '小组赛最终第一、第二，RSSSF明确将Levski Sofia计作亚军。',
  '1961-62': '决赛两回合后加赛，Olympiakos最终夺冠，只计一届。',
  '1964-66': '来源届次跨度1964-1966，保留为一届；Farul沿用库内灯塔既有归属。',
  '1966-67': '决赛两回合后加赛，Fenerbahçe最终夺冠，只计一届。',
  '1969': 'Dinamo Tiranë首回合1-0，次回合因退赛判0-3，Beroe最终冠军。',
  '1970': '首回合1-1，Beroe次回合退赛判0-3，Partizani Tiranë最终冠军。',
  '1981-83': '来源届次跨度1981-1983，保留为一届。',
  '1983-84': '小组赛最终第一、第二，RSSSF明确将Arges Pitesti计作亚军。',
  '1990-91': 'Buducnost Titograd对应现波德戈里察未来；Inter Sibiu为另一家球队，不误关联。'
};

export const BALKANS_CUP_PATCHES: SeedCompetitionPatch[] = BALKANS_CUP_FINALS.map(
  ([season, champion, runnerUp]) => {
    const missing = [champion, runnerUp].filter((name) => !SOURCE_CLUBS[name]);
    return {
      competitionCode: BALKANS_CUP_CODE,
      name: season,
      season,
      year: Number(season.includes('-') ? `${season.slice(0, 2)}${season.slice(-2)}` : season),
      quantity: null,
      host: null,
      externalUrl: BALKANS_CUP_HISTORY_URL,
      championGroupKey: null,
      championShare: null,
      includeInStats: true,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      remark: [
        `来源最终名次：冠军${champion}；亚军${runnerUp}。`,
        SPECIAL_NOTES[season],
        missing.length ? `库外名次留空，未新建球队：${missing.join('、')}。` : null
      ]
        .filter(Boolean)
        .join(' '),
      standings: [
        { placement: CompetitionStandingPlacement.CHAMPION, sourceName: champion },
        { placement: CompetitionStandingPlacement.RUNNER_UP, sourceName: runnerUp }
      ]
        .filter((row) => SOURCE_CLUBS[row.sourceName])
        .map(({ placement, sourceName }) => ({
          placement,
          clubName: SOURCE_CLUBS[sourceName],
          standingOrder: 0,
          remark: `RSSSF来源队名：${sourceName}。`
        }))
    };
  }
);
