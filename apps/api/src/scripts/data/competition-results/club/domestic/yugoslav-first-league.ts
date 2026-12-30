import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';
import {
  BOSNIA_EXPANSION_CLUB_SEEDS,
  BOSNIA_EXPANSION_SOURCE_NAMES
} from '../../../chile-bosnia-club-seeds.js';

export const YUGOSLAV_FIRST_LEAGUE_CODE = 'YUGOSLAV_FIRST_LEAGUE';
export const YUGOSLAV_FIRST_LEAGUE_URL = 'https://en.wikipedia.org/wiki/Yugoslav_First_League';
export const YUGOSLAV_FIRST_LEAGUE_RSSSF_URL = 'https://www.rsssf.org/tablesj/joeghist.html';

export const YUGOSLAV_FIRST_LEAGUE_METADATA: CompetitionDataMetadata = {
  competitionCode: YUGOSLAV_FIRST_LEAGUE_CODE,
  name: '南斯拉夫足球甲级联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '赛事沿革、历届冠亚军及战后前三', url: YUGOSLAV_FIRST_LEAGUE_URL },
    { label: 'RSSSF历届完整积分榜，补足战前联赛第三名', url: YUGOSLAV_FIRST_LEAGUE_RSSSF_URL },
    {
      label: 'RSSSF冠军口径、1945代表队赛事及1985-1987裁决',
      url: 'https://www.rsssf.org/tablesj/joegchamp.html'
    },
    { label: '1986-87撤销扣分后的最终榜', url: 'https://www.rsssf.org/tablesj/joeg87.html' },
    { label: '伏伊伏丁那俱乐部沿革及荣誉', url: 'https://en.wikipedia.org/wiki/FK_Vojvodina' }
  ],
  notes: [
    '本批补入东萨拉热窝斯拉维亚1936亚军、1939-40季军和图兹拉自由1976-77季军，合计11队140条314分；保留各队历史实体及原计分规则。此前批次数量以本条及结构化数据为准。',
    '1923至1939-40战前17届、1946-47至1991-92战后46届，共63届。1934未办、战时全国联赛停办不建正常荣誉；1945共和国及军队代表队锦标赛、1945-46塞尔维亚地区冠军及1992-93起南联盟联赛独立。',
    '只关联库内9家有荣誉球队，48冠49亚40季共137条、310.4分；46条已知库外名次留空并保留来源。已补萨拉热窝2冠2亚、萨拉热窝铁路工人1冠1亚2季；SAŠK Sarajevo及Slavija Sarajevo为其他历史球队，不归FK Sarajevo。六届早期淘汰赛不推定季军，参赛数未逐届核实留空，不自动关联球员奖杯。',
    '1985-86与1986-87按最终裁定均为游击冠军；1986-87最终前三游击、维列兹、红星，瓦尔达尔撤销扣分后第五。当时欧冠参赛及临时授冠不另造荣誉。',
    '战前Građanski Zagreb五冠保持历史实体独立，不归萨格勒布迪纳摩或NK Zagreb。1952按最终争冠组、1978-79按官方最终排名，不把阶段榜首或未获足协承认的争议冠军另行授冠。',
    '关联既有历史国家南斯拉夫586及欧足联，国内一级联赛；基础8/3.2/2乘默认质量系数0.5，实际冠亚季4/1.6/1分，无频率、规模或冠军分摊。'
  ]
};

export const YUGOSLAV_FIRST_LEAGUE_CLUBS: SeedClub[] = [
  { uid: '129859', name: '萨格勒布火车头', countryName: '克罗地亚' },
  { uid: '1300153', name: '萨拉热窝', countryName: '波斯尼亚和黑塞哥维那' },
  { uid: '1300156', name: '萨拉热窝铁路工人', countryName: '波斯尼亚和黑塞哥维那' },
  { uid: '1955', name: '贝尔格莱德红星', countryName: '塞尔维亚' },
  { uid: '1952', name: '贝尔格莱德游击', countryName: '塞尔维亚' },
  { uid: '433', name: '哈伊杜克斯普利特', countryName: '克罗地亚' },
  { uid: '432', name: '萨格勒布迪纳摩', countryName: '克罗地亚' },
  { uid: '1300163', name: '莫斯塔尔维列兹', countryName: '波斯尼亚和黑塞哥维那' },
  { uid: '1957', name: '伏伊伏丁那', countryName: '塞尔维亚' },
  { uid: '1239', name: '瓦尔达尔', countryName: '北马其顿' },
  { uid: '444', name: '萨格勒布', countryName: '克罗地亚' },
  { uid: '24024682', name: '马尔索尼亚', countryName: '克罗地亚' },
  ...BOSNIA_EXPANSION_CLUB_SEEDS.filter((club) =>
    ['东萨拉热窝斯拉维亚', '图兹拉自由'].includes(club.name)
  )
];

export const YUGOSLAV_FIRST_LEAGUE_EXPECTED_COUNTS: Record<string, [number, number, number]> = {
  萨格勒布火车头: [0, 0, 1],
  萨拉热窝: [2, 2, 0],
  萨拉热窝铁路工人: [1, 1, 2],
  贝尔格莱德红星: [19, 9, 7],
  贝尔格莱德游击: [11, 9, 8],
  哈伊杜克斯普利特: [9, 11, 9],
  萨格勒布迪纳摩: [4, 11, 7],
  莫斯塔尔维列兹: [0, 3, 4],
  伏伊伏丁那: [2, 3, 2],
  瓦尔达尔: [0, 0, 0],
  萨格勒布: [0, 0, 0],
  马尔索尼亚: [0, 0, 0],
  东萨拉热窝斯拉维亚: [0, 1, 1],
  图兹拉自由: [0, 0, 1]
};

// 保留来源队名；战前市民、BSK等不按城市或相似名称并入库内球队。
const PODIUM_ROWS: Array<[string, string, string, string | null]> = [
  ['1923', 'Građanski Zagreb', 'SAŠK Sarajevo', null],
  ['1924', 'SK Jugoslavija', 'Hajduk Split', null],
  ['1925', 'SK Jugoslavija', 'Građanski Zagreb', null],
  ['1926', 'Građanski Zagreb', 'SK Jugoslavija', null],
  ['1927', 'Hajduk Split', 'BSK', 'HAŠK Zagreb'],
  ['1928', 'Građanski Zagreb', 'Hajduk Split', 'BSK'],
  ['1929', 'Hajduk Split', 'BSK', 'SK Jugoslavija'],
  ['1930', 'Concordia Zagreb', 'SK Jugoslavija', 'Hajduk Split'],
  ['1931', 'BSK', 'Concordia Zagreb', 'Građanski Zagreb'],
  ['1932', 'Concordia Zagreb', 'Hajduk Split', null],
  ['1933', 'BSK', 'Hajduk Split', 'SK Jugoslavija'],
  ['1935', 'BSK', 'SK Jugoslavija', 'Građanski Zagreb'],
  ['1936', 'BSK', 'Slavija Sarajevo', null],
  ['1936-37', 'Građanski Zagreb', 'Hajduk Split', 'BSK'],
  ['1937-38', 'HAŠK Zagreb', 'BSK', 'Građanski Zagreb'],
  ['1938-39', 'BSK', 'Građanski Zagreb', 'SK Jugoslavija'],
  ['1939-40', 'Građanski Zagreb', 'BSK', 'Slavija Sarajevo'],
  ['1946-47', 'Partizan', 'Dinamo Zagreb', 'Red Star'],
  ['1947-48', 'Dinamo Zagreb', 'Hajduk Split', 'Partizan'],
  ['1948-49', 'Partizan', 'Red Star', 'Hajduk Split'],
  ['1950', 'Hajduk Split', 'Red Star', 'Partizan'],
  ['1951', 'Red Star', 'Dinamo Zagreb', 'Hajduk Split'],
  ['1952', 'Hajduk Split', 'Red Star', 'Lokomotiva'],
  ['1952-53', 'Red Star', 'Hajduk Split', 'Partizan'],
  ['1953-54', 'Dinamo Zagreb', 'Partizan', 'Red Star'],
  ['1954-55', 'Hajduk Split', 'BSK', 'Dinamo Zagreb'],
  ['1955-56', 'Red Star', 'Partizan', 'Radnički Belgrade'],
  ['1956-57', 'Red Star', 'Vojvodina', 'Hajduk Split'],
  ['1957-58', 'Dinamo Zagreb', 'Partizan', 'Radnički Belgrade'],
  ['1958-59', 'Red Star', 'Partizan', 'Vojvodina'],
  ['1959-60', 'Red Star', 'Dinamo Zagreb', 'Partizan'],
  ['1960-61', 'Partizan', 'Red Star', 'Hajduk Split'],
  ['1961-62', 'Partizan', 'Vojvodina', 'Dinamo Zagreb'],
  ['1962-63', 'Partizan', 'Dinamo Zagreb', 'Željezničar'],
  ['1963-64', 'Red Star', 'OFK Belgrade', 'Dinamo Zagreb'],
  ['1964-65', 'Partizan', 'FK Sarajevo', 'Red Star'],
  ['1965-66', 'Vojvodina', 'Dinamo Zagreb', 'Velež Mostar'],
  ['1966-67', 'FK Sarajevo', 'Dinamo Zagreb', 'Partizan'],
  ['1967-68', 'Red Star', 'Partizan', 'Dinamo Zagreb'],
  ['1968-69', 'Red Star', 'Dinamo Zagreb', 'Partizan'],
  ['1969-70', 'Red Star', 'Partizan', 'Velež Mostar'],
  ['1970-71', 'Hajduk Split', 'Željezničar', 'Dinamo Zagreb'],
  ['1971-72', 'Željezničar', 'Red Star', 'OFK Belgrade'],
  ['1972-73', 'Red Star', 'Velež Mostar', 'OFK Belgrade'],
  ['1973-74', 'Hajduk Split', 'Velež Mostar', 'Red Star'],
  ['1974-75', 'Hajduk Split', 'Vojvodina', 'Red Star'],
  ['1975-76', 'Partizan', 'Hajduk Split', 'Dinamo Zagreb'],
  ['1976-77', 'Red Star', 'Dinamo Zagreb', 'Sloboda Tuzla'],
  ['1977-78', 'Partizan', 'Red Star', 'Hajduk Split'],
  ['1978-79', 'Hajduk Split', 'Dinamo Zagreb', 'Red Star'],
  ['1979-80', 'Red Star', 'FK Sarajevo', 'Radnički Niš'],
  ['1980-81', 'Red Star', 'Hajduk Split', 'Radnički Niš'],
  ['1981-82', 'Dinamo Zagreb', 'Red Star', 'Hajduk Split'],
  ['1982-83', 'Partizan', 'Hajduk Split', 'Dinamo Zagreb'],
  ['1983-84', 'Red Star', 'Partizan', 'Željezničar'],
  ['1984-85', 'FK Sarajevo', 'Hajduk Split', 'Partizan'],
  ['1985-86', 'Partizan', 'Red Star', 'Velež Mostar'],
  ['1986-87', 'Partizan', 'Velež Mostar', 'Red Star'],
  ['1987-88', 'Red Star', 'Partizan', 'Velež Mostar'],
  ['1988-89', 'Vojvodina', 'Red Star', 'Hajduk Split'],
  ['1989-90', 'Red Star', 'Dinamo Zagreb', 'Hajduk Split'],
  ['1990-91', 'Red Star', 'Dinamo Zagreb', 'Partizan'],
  ['1991-92', 'Red Star', 'Partizan', 'Vojvodina']
];

const SOURCE_CLUBS: Record<string, string> = {
  ...BOSNIA_EXPANSION_SOURCE_NAMES,
  Lokomotiva: '萨格勒布火车头',
  'FK Sarajevo': '萨拉热窝',
  Željezničar: '萨拉热窝铁路工人',
  'Red Star': '贝尔格莱德红星',
  Partizan: '贝尔格莱德游击',
  'Hajduk Split': '哈伊杜克斯普利特',
  'Dinamo Zagreb': '萨格勒布迪纳摩',
  'Velež Mostar': '莫斯塔尔维列兹',
  Vojvodina: '伏伊伏丁那'
};
const placements = [
  CompetitionStandingPlacement.CHAMPION,
  CompetitionStandingPlacement.RUNNER_UP,
  CompetitionStandingPlacement.THIRD_PLACE
];
const labels = ['冠军', '亚军', '季军'];
const specialRemarks: Record<string, string> = {
  '1952': '采用最终争冠组前三哈伊杜克、红星、萨格勒布火车头，不重复记录预赛或中间阶段小组名次。',
  '1978-79':
    '哈伊杜克与迪纳摩同积50分，官方最终排名哈伊杜克冠军、迪纳摩亚军；未获足协承认的司法争议不另授并列冠军。',
  '1985-86':
    '按最终司法裁定恢复原末轮结果，游击冠军、红星亚军、维列兹季军；红星在重赛改判阶段取得欧冠资格不改变最终冠军。',
  '1986-87':
    '按撤销12队各扣6分后的最终榜：游击冠军、维列兹亚军、红星季军，瓦尔达尔第五。瓦尔达尔曾在扣分榜获冠并参加1987-88欧冠，只保留历史说明，不另录冠军或季军。',
  '1991-92': '本赛事最后一届；1992-93起南联盟、后续塞黑和塞尔维亚联赛独立。'
};

export const YUGOSLAV_FIRST_LEAGUE_PATCHES: SeedCompetitionPatch[] = PODIUM_ROWS.map(
  ([season, champion, runnerUp, thirdPlace]) => {
    const names = [champion, runnerUp, thirdPlace];
    const clubNames = names.map((name) => (name ? SOURCE_CLUBS[name] : undefined));
    const missing = names.flatMap((name, index) =>
      name && !clubNames[index] ? [`${labels[index]}${name}`] : []
    );
    const end = season.split('-').at(-1)!;
    const year = end.length === 4 ? Number(end) : Number(`${season.slice(0, 2)}${end}`);
    const prewar = year < 1941;
    return {
      competitionCode: YUGOSLAV_FIRST_LEAGUE_CODE,
      name: season,
      season,
      year,
      quantity: null,
      host: prewar ? '南斯拉夫，早期全国锦标赛' : '南斯拉夫，主客场联赛',
      externalUrl: `https://en.wikipedia.org/wiki/${season.replace('-', '%E2%80%93')}_Yugoslav_${prewar ? 'Football_Championship' : 'First_League'}`,
      standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
      championGroupKey: null,
      championShare: null,
      remark: [
        names
          .flatMap((name, index) =>
            name ? [`${labels[index]}${clubNames[index] ?? name}（来源名${name}）`] : []
          )
          .join('，') + '。',
        missing.length ? `库外名次留空：${missing.join('、')}。` : null,
        thirdPlace === null ? '本届采用淘汰赛，未确认季军，不从半决赛推定唯一或并列季军。' : null,
        names.includes('Građanski Zagreb')
          ? '战前萨格勒布市民为独立历史球队，本届荣誉不归萨格勒布迪纳摩或NK Zagreb。'
          : null,
        prewar ? `战前联赛名次核对来源：${YUGOSLAV_FIRST_LEAGUE_RSSSF_URL}` : null,
        specialRemarks[season]
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, index) =>
        clubNames[index]
          ? [
              {
                placement: placements[index],
                clubName: clubNames[index],
                remark: `赛季最终${labels[index]}；来源名${name}。`
              }
            ]
          : []
      )
    };
  }
);
