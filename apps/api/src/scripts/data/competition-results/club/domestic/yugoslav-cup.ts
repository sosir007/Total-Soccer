import {
  BOSNIA_EXPANSION_CLUB_SEEDS,
  BOSNIA_EXPANSION_SOURCE_NAMES
} from '../../../chile-bosnia-club-seeds.js';
import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const YUGOSLAV_CUP_CODE = 'YUGOSLAV_CUP';
export const YUGOSLAV_CUP_URL = 'https://en.wikipedia.org/wiki/Yugoslav_Cup';
export const YUGOSLAV_CUP_RSSSF_URL = 'https://www.rsssf.org/tablesj/joegcuphist.html';
export const YUGOSLAV_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: YUGOSLAV_CUP_CODE,
  name: '南斯拉夫杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: 'RSSSF：历届杯赛决赛、冠军和亚军汇总', url: YUGOSLAV_CUP_RSSSF_URL },
    {
      label: 'RSSSF：1947-2000完整决赛记录，核对重赛和自然年届次',
      url: 'https://www.rsssf.org/tablesj/joegcuphistfull.html'
    },
    {
      label: 'RSSSF：1980-1999详细赛果，1991-92参赛队退出及末届结果',
      url: 'https://www.rsssf.org/tablesj/joegcupdetail.html'
    }
  ],
  notes: [
    '用户本批补齐指定球队后，本赛事关联74条荣誉，40冠34亚；球队实体使用用户正式UID，保留既有记录ID及原计分规则。此前批次范围说明为历史记录，以本条及结构化数据为准。',
    '按用户确认口径，1947至1991-92共44届，1991-92过渡届次归本赛事：游击冠军、红星亚军；后续塞黑杯从1992-93起，不重复录入。RSSSF汇总以1990-91为旧南斯拉夫43届终点，将1991-92列入后继阶段，本项目明确保留此归档差异。',
    '只关联库内10队39冠32亚共71条82.5分；17条库外名次留空并保留原始结果和来源，不新增球队、不自动关联球员奖杯。',
    '战前杯赛、地区及城市代表队赛事独立；保留1947-1955及1973、1974等原始自然年届次，其他采用来源跨年赛季，不按年份连续性补造1956或1975。1950重赛及各届两回合、加时、点球均只计一届。',
    'BSK/OFK Beograd四冠属库外OFK贝尔格莱德，不归游击或红星；Budućnost Titograd不归其他Budućnost球队，库外历史实体保留原名。',
    '直接关联既有历史国家南斯拉夫586及欧足联，国内一级杯赛、已停办。采用FINAL_ONLY，基础冠亚3/1.5乘默认质量系数0.5后为实际1.5/0.75分，无季殿军、频率或规模换算、冠军分摊；全国参赛总数未逐届核实留空，不用决赛两队代替。'
  ]
};

export const YUGOSLAV_CUP_CLUBS: SeedClub[] = [
  { uid: '441', name: '里耶卡', countryName: '克罗地亚' },
  { uid: '1955', name: '贝尔格莱德红星', countryName: '塞尔维亚' },
  { uid: '433', name: '哈伊杜克斯普利特', countryName: '克罗地亚' },
  { uid: '432', name: '萨格勒布迪纳摩', countryName: '克罗地亚' },
  { uid: '1952', name: '贝尔格莱德游击', countryName: '塞尔维亚' },
  { uid: '1300163', name: '莫斯塔尔维列兹', countryName: '波斯尼亚和黑塞哥维那' },
  { uid: '1239', name: '瓦尔达尔', countryName: '北马其顿' },
  { uid: '1300153', name: '萨拉热窝', countryName: '波斯尼亚和黑塞哥维那' },
  { uid: '1957', name: '伏伊伏丁那', countryName: '塞尔维亚' },
  { uid: '1300156', name: '萨拉热窝铁路工人', countryName: '波斯尼亚和黑塞哥维那' },
  ...BOSNIA_EXPANSION_CLUB_SEEDS.filter((club) =>
    ['巴尼亚卢卡战士', '图兹拉自由'].includes(club.name)
  )
];
export const YUGOSLAV_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  里耶卡: [2, 1],
  贝尔格莱德红星: [12, 8],
  哈伊杜克斯普利特: [9, 5],
  萨格勒布迪纳摩: [7, 8],
  贝尔格莱德游击: [6, 4],
  莫斯塔尔维列兹: [2, 2],
  瓦尔达尔: [1, 0],
  萨拉热窝: [0, 2],
  伏伊伏丁那: [0, 1],
  萨拉热窝铁路工人: [0, 1],
  图兹拉自由: [0, 1],
  巴尼亚卢卡战士: [1, 1]
};

// 每届仅一行，1950重赛与两回合决赛均不拆分为独立荣誉。
const FINAL_ROWS: Array<[string, string, string, string]> = [
  ['1947', 'Partizan Beograd', 'Naša krila Zemun', '2-0'],
  ['1948', 'Crvena zvezda Beograd', 'Partizan Beograd', '3-0'],
  ['1949', 'Crvena zvezda Beograd', 'Naša krila Zemun', '3-2'],
  ['1950', 'Crvena zvezda Beograd', 'Dinamo Zagreb', '1-1 3-0'],
  ['1951', 'Dinamo Zagreb', 'Vojvodina Novi Sad', '2-0 2-0'],
  ['1952', 'Partizan Beograd', 'Crvena zvezda Beograd', '6-0'],
  ['1953', 'BSK Beograd', 'Hajduk Split', '2-0'],
  ['1954', 'Partizan Beograd', 'Crvena zvezda Beograd', '4-1'],
  ['1955', 'BSK Beograd', 'Hajduk Split', '2-0'],
  ['1956-57', 'Partizan Beograd', 'Radnički Beograd', '5-3'],
  ['1957-58', 'Crvena zvezda Beograd', 'Velež Mostar', '4-0'],
  ['1958-59', 'Crvena zvezda Beograd', 'Partizan Beograd', '3-1'],
  ['1959-60', 'Dinamo Zagreb', 'Partizan Beograd', '3-2'],
  ['1960-61', 'Vardar Skopje', 'Varteks Varaždin', '2-1'],
  ['1961-62', 'OFK Beograd', 'Spartak Subotica', '4-1'],
  ['1962-63', 'Dinamo Zagreb', 'Hajduk Split', '4-1'],
  ['1963-64', 'Crvena zvezda Beograd', 'Dinamo Zagreb', '3-0'],
  ['1964-65', 'Dinamo Zagreb', 'Budućnost Titograd', '2-1'],
  ['1965-66', 'OFK Beograd', 'Dinamo Zagreb', '6-2'],
  ['1966-67', 'Hajduk Split', 'FK Sarajevo', '2-1'],
  ['1967-68', 'Crvena zvezda Beograd', 'FK Bor', '7-0'],
  ['1968-69', 'Dinamo Zagreb', 'Hajduk Split', '3-3 3-0 [1st match aet]'],
  ['1969-70', 'Crvena zvezda Beograd', 'Olimpija Ljubljana', '2-2 1-0 [aet]'],
  ['1970-71', 'Crvena zvezda Beograd', 'Sloboda Tuzla', '4-0 2-0'],
  ['1971-72', 'Hajduk Split', 'Dinamo Zagreb', '2-1'],
  ['1973', 'Hajduk Split', 'Crvena zvezda Beograd', '1-1 2-1'],
  ['1974', 'Hajduk Split', 'Borac Banja Luka', '1-0'],
  ['1975-76', 'Hajduk Split', 'Dinamo Zagreb', '1-0 [aet]'],
  ['1976-77', 'Hajduk Split', 'Budućnost Titograd', '2-0 [aet]'],
  ['1977-78', 'NK Rijeka', 'Trepča Kos. Mitrovica', '1-0 [aet]'],
  ['1978-79', 'NK Rijeka', 'Partizan Beograd', '2-1 0-0'],
  ['1979-80', 'Dinamo Zagreb', 'Crvena zvezda Beograd', '1-0 1-1'],
  ['1980-81', 'Velež Mostar', 'Željezničar Sarajevo', '3-2'],
  ['1981-82', 'Crvena zvezda Beograd', 'Dinamo Zagreb', '2-2 4-2'],
  ['1982-83', 'Dinamo Zagreb', 'FK Sarajevo', '3-2'],
  ['1983-84', 'Hajduk Split', 'Crvena zvezda Beograd', '2-1 0-0'],
  ['1984-85', 'Crvena zvezda Beograd', 'Dinamo Zagreb', '2-1 1-1'],
  ['1985-86', 'Velež Mostar', 'Dinamo Zagreb', '3-1'],
  ['1986-87', 'Hajduk Split', 'NK Rijeka', '1-1 [aet, 9-8 pen]'],
  ['1987-88', 'Borac Banja Luka', 'Crvena zvezda Beograd', '1-0'],
  ['1988-89', 'Partizan Beograd', 'Velež Mostar', '6-1'],
  ['1989-90', 'Crvena zvezda Beograd', 'Hajduk Split', '1-0'],
  ['1990-91', 'Hajduk Split', 'Crvena zvezda Beograd', '1-0'],
  ['1991-92', 'Partizan Beograd', 'Crvena zvezda Beograd', '1-0、2-2，总比分3-2']
];
const SOURCE_CLUBS: Record<string, string> = {
  ...BOSNIA_EXPANSION_SOURCE_NAMES,
  'NK Rijeka': '里耶卡',
  'Crvena zvezda Beograd': '贝尔格莱德红星',
  'Hajduk Split': '哈伊杜克斯普利特',
  'Dinamo Zagreb': '萨格勒布迪纳摩',
  'Partizan Beograd': '贝尔格莱德游击',
  'Velež Mostar': '莫斯塔尔维列兹',
  'Vardar Skopje': '瓦尔达尔',
  'FK Sarajevo': '萨拉热窝',
  'Vojvodina Novi Sad': '伏伊伏丁那',
  'Željezničar Sarajevo': '萨拉热窝铁路工人'
};
const placements = [CompetitionStandingPlacement.CHAMPION, CompetitionStandingPlacement.RUNNER_UP];
const labels = ['冠军', '亚军'];

export const YUGOSLAV_CUP_PATCHES: SeedCompetitionPatch[] = FINAL_ROWS.map(
  ([season, champion, runnerUp, score]) => {
    const names = [champion, runnerUp];
    const missing = names.flatMap((name, index) =>
      SOURCE_CLUBS[name] ? [] : [`${labels[index]}${name}`]
    );
    const year = season.length === 4 ? Number(season) : Number(season.slice(0, 4)) + 1;
    return {
      competitionCode: YUGOSLAV_CUP_CODE,
      name: season,
      season,
      year,
      quantity: null,
      host: '南斯拉夫，全国杯赛',
      externalUrl: YUGOSLAV_CUP_RSSSF_URL,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championGroupKey: null,
      championShare: null,
      remark: [
        names
          .map((name, index) => `${labels[index]}${SOURCE_CLUBS[name] ?? name}（来源名${name}）`)
          .join('，') + '。',
        `决赛赛果（按来源中冠军视角）：${score}。`,
        missing.length ? `库外名次留空：${missing.join('、')}。` : null,
        season === '1950' ? '首场加时1-1，重赛红星3-0胜，只计一届；不是两回合总比分。' : null,
        season === '1951' ? '两回合迪纳摩均2-0胜，总比分4-0，只计一届。' : null,
        season === '1973' || season === '1974'
          ? '保留RSSSF自然年届次，不擅自改写跨年赛季；1975未举办不补建。'
          : null,
        season === '1991-92'
          ? '按用户确认归本赛事末届，游击总比分3-2胜红星；RSSSF汇总将此届列入后继阶段，本项目后继塞黑杯从1992-93起，避免重复。'
          : null,
        `来源：${YUGOSLAV_CUP_RSSSF_URL}`
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, index) =>
        SOURCE_CLUBS[name]
          ? [
              {
                placement: placements[index],
                clubName: SOURCE_CLUBS[name],
                remark: `全国杯赛${labels[index]}；来源名${name}。`
              }
            ]
          : []
      )
    };
  }
);
