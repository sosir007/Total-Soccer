import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const YUGOSLAV_SECOND_LEAGUE_CODE = 'YUGOSLAV_SECOND_LEAGUE';
export const YUGOSLAV_SECOND_LEAGUE_URL = 'https://en.wikipedia.org/wiki/Yugoslav_Second_League';
export const YUGOSLAV_SECOND_LEAGUE_METADATA: CompetitionDataMetadata = {
  competitionCode: YUGOSLAV_SECOND_LEAGUE_CODE,
  name: '南斯拉夫足球乙级联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '用户确认的历届全国、共和国及分区前三表', url: YUGOSLAV_SECOND_LEAGUE_URL },
    {
      label: 'RSSSF历史第二级别统计，与1992后南联盟／塞黑分开',
      url: 'https://www.rsssf.org/tablesj/joeg2alltime.html#yug'
    },
    { label: '1952六共和国冠军与后续升级赛', url: 'https://www.rsssf.org/tablesj/joeg52.html' },
    {
      label: '1953共和国冠军及升级赛；与维基跨共和国分组口径差异保留',
      url: 'https://www.rsssf.org/tablesj/joeg53.html'
    },
    {
      label: '1955-56五组、Ⅱ区资格赛和全国升级赛',
      url: 'https://www.rsssf.org/tablesj/joeg56.html'
    },
    {
      label: '1956-57各组终榜，Ⅱ区资格赛与全国升级赛',
      url: 'https://www.rsssf.org/tablesj/joeg57.html'
    },
    { label: '1957-58各组终榜及Ⅱ区资格赛', url: 'https://www.rsssf.org/tablesj/joeg58.html' },
    {
      label: '1952-53克罗地亚—斯洛文尼亚联赛最终榜',
      url: 'https://en.wikipedia.org/wiki/1952%E2%80%9353_Croatian-Slovenian_League'
    },
    {
      label: 'NK Zagreb自身六冠及1952与Borac合并，1950不自动承继',
      url: 'https://en.wikipedia.org/wiki/NK_Zagreb'
    }
  ],
  notes: [
    '1947-48至1991-92共45季，按用户确认的历届表将全国、共和国和分区分别建档106届。只关联库内19队54冠34亚25季共113条，逐条折算后43.11分；库外名次保留原名，不新建球队、不自动关联球员。',
    '归历史国家南斯拉夫UID586和欧足联，国内二级联赛；实际冠亚季1/0.4/0.25分。独立分组冠军按该季完整来源表组数分摊，包含库外冠军，次数及亚季分不折减，单一全国联赛不分摊。',
    '1952六共和国、1952-53按维基主表五个共和国／跨共和国路径保留地区标识，冠军分别按1/6和1/5分摊。RSSSF1953以六共和国冠军组织升级赛，与维基跨共和国联赛表述不完全相同；记录所引地区联赛终榜，不额外录升级赛前三。',
    '1955-56至1957-58按已确认主表保留Ⅰ、ⅡA、ⅡB、Ⅲ、Ⅳ五个联赛组；ⅡA/ⅡB之后有第二区资格赛，之后再参加全国升级赛，均仅备注、不额外授冠或改写组内名次。五个分组冠军各按1/5计分，保留其并非全国总冠军的说明。',
    '1946-47为统一联邦乙级成立前共和国联赛及升级赛，不纳入；1952波黑、塞尔维亚季军栏有斜杠多队，归属未明确不授予名次，不据斜杠推定并列。',
    'Borac Zagreb于1952并入NK Zagreb，但后者自身南乙荣誉栏仅列六冠，1950冠军保留Borac原名，不给萨格勒布重复继承。1951 NK Zagreb第13名因合并得到一级资格，不是乙级前三。',
    'Sloga Novi Sad归伏伊伏丁那，Budućnost Titograd归波德戈里察未来，Proleter Osijek归奥西耶克，Kvarner Rijeka归里耶卡，Dinamo Vinkovci归施巴利亚，NK Varteks归库内1931年旧NK瓦拉日丁；保留来源时名。',
    '冠军名次与升级资格分开，1969-70里耶卡西区第一却未升级，巴尼亚卢卡战士西区第二通过附加赛升级，仍各记第一、第二；1990-91萨格勒布冠军，瓦尔达尔亚军，退出南斯拉夫不改冠军。1992-93起南联盟／塞黑及各独立国家联赛不并入。',
    '参赛数未逐届核准留空，历史地区赛资料及1952季军存在缺口，dataComplete=false，仅登记停办赛事维护。'
  ]
};

export const YUGOSLAV_SECOND_LEAGUE_CLUBS: SeedClub[] = [
  { uid: '440', name: '奥西耶克', countryName: '克罗地亚' },
  { uid: '129859', name: '萨格勒布火车头', countryName: '克罗地亚' },
  { uid: '441', name: '里耶卡', countryName: '克罗地亚' },
  { uid: '126424', name: '斯普利特', countryName: '克罗地亚' },
  { uid: '430', name: '施巴利亚', countryName: '克罗地亚' },
  { uid: '442', name: '希贝尼克', countryName: '克罗地亚' },
  { uid: '447', name: 'NK瓦拉日丁', countryName: '克罗地亚' },
  { uid: '8401073', name: '巴尼亚卢卡战士', countryName: '波斯尼亚和黑塞哥维那' },
  { uid: '1300143', name: '泽尼察钢铁', countryName: '波斯尼亚和黑塞哥维那' },
  { uid: '5747925', name: '莱奥塔尔', countryName: '波斯尼亚和黑塞哥维那' },
  { uid: '5749011', name: '波斯纳维索科', countryName: '波斯尼亚和黑塞哥维那' },
  { uid: '1300147', name: '图兹拉自由', countryName: '波斯尼亚和黑塞哥维那' },
  { uid: '1102443', name: '波德戈里察未来', countryName: '黑山' },
  { uid: '1239', name: '瓦尔达尔', countryName: '北马其顿' },
  { uid: '444', name: '萨格勒布', countryName: '克罗地亚' },
  { uid: '1957', name: '伏伊伏丁那', countryName: '塞尔维亚' },
  { uid: '1300153', name: '萨拉热窝', countryName: '波斯尼亚和黑塞哥维那' },
  { uid: '1300156', name: '萨拉热窝铁路工人', countryName: '波斯尼亚和黑塞哥维那' },
  { uid: '1300163', name: '莫斯塔尔维列兹', countryName: '波斯尼亚和黑塞哥维那' }
];

export const YUGOSLAV_SECOND_LEAGUE_EXPECTED = { editions: 106, standings: 113 };
export const YUGOSLAV_SECOND_LEAGUE_EXPECTED_COUNTS: Record<string, [number, number, number]> = {
  波德戈里察未来: [8, 4, 2],
  伏伊伏丁那: [1, 1, 1],
  萨拉热窝: [2, 0, 0],
  瓦尔达尔: [6, 2, 1],
  莫斯塔尔维列兹: [2, 0, 1],
  图兹拉自由: [2, 6, 1],
  奥西耶克: [6, 5, 3],
  里耶卡: [5, 0, 2],
  巴尼亚卢卡战士: [3, 4, 3],
  萨拉热窝铁路工人: [3, 3, 0],
  希贝尼克: [0, 3, 1],
  萨格勒布: [6, 1, 2],
  萨格勒布火车头: [1, 2, 0],
  泽尼察钢铁: [6, 2, 2],
  斯普利特: [2, 0, 1],
  NK瓦拉日丁: [0, 0, 1],
  波斯纳维索科: [0, 0, 1],
  施巴利亚: [1, 1, 2],
  莱奥塔尔: [0, 0, 1]
};
export const YUGOSLAV_SECOND_LEAGUE_EXPECTED_SCORES: Record<string, number> = {
  波德戈里察未来: 5.22,
  伏伊伏丁那: 1.15,
  萨拉热窝: 1.2,
  瓦尔达尔: 4.0,
  莫斯塔尔维列兹: 1.42,
  图兹拉自由: 3.4,
  奥西耶克: 4.62,
  里耶卡: 1.95,
  巴尼亚卢卡战士: 3.55,
  萨拉热窝铁路工人: 2.4,
  希贝尼克: 1.45,
  萨格勒布: 4.65,
  萨格勒布火车头: 1.0,
  泽尼察钢铁: 4.0,
  斯普利特: 0.95,
  NK瓦拉日丁: 0.25,
  波斯纳维索科: 0.25,
  施巴利亚: 1.4,
  莱奥塔尔: 0.25
};

// 所引历届表的最终联赛组名次。升级资格赛与阶段排名不另外生成届次。
export const YUGOSLAV_SECOND_LEAGUE_ROWS: Array<
  [season: string, group: string | null, champion: string, runnerUp: string, third: string]
> = [
  ['1947-48', null, 'Budućnost Titograd', 'Sloga Novi Sad', 'Naša Krila Zemun'],
  ['1948-49', null, 'FK Sarajevo', 'Mornar Split', 'Spartak Subotica'],
  ['1950', null, 'Borac Zagreb', 'Napredak Kruševac', 'Sloga Novi Sad'],
  ['1951', null, 'Vardar', 'Rabotnički', 'Budućnost Titograd'],
  ['1952', '波黑共和国', 'Velež Mostar', 'Sloboda Tuzla', 'Borac Banja Luka/Bosna Sarajevo'],
  ['1952', '克罗地亚共和国', 'Proleter Osijek', 'Metalac Zagreb', 'Kvarner Rijeka'],
  ['1952', '马其顿共和国', 'Pobeda', 'Napredok', 'Tikveš'],
  ['1952', '黑山共和国', 'Budućnost Titograd', 'Sutjeska Nikšić', 'Lovćen'],
  [
    '1952',
    '塞尔维亚共和国',
    'Spartak Subotica',
    'Dinamo Pančevo',
    'Napredak Kruševac/Radnički Beograd'
  ],
  ['1952', '斯洛文尼亚共和国', 'Odred Ljubljana', 'Branik Maribor', 'Rudar Trbovlje'],
  ['1952-53', '波黑共和国', 'Borac Banja Luka', 'Željezničar Sarajevo', 'Jedinstvo Brčko'],
  ['1952-53', '克罗地亚—斯洛文尼亚', 'Proleter Osijek', 'Odred Ljubljana', 'Šibenik'],
  ['1952-53', '马其顿共和国', 'Rabotnički', 'Rabotnik', 'Bregalnica Štip'],
  ['1952-53', '黑山共和国', 'Budućnost Titograd', 'Lovćen', 'Radnički Ivangrad'],
  ['1952-53', '塞尔维亚共和国', 'Radnički Beograd', 'Mačva Šabac', 'Napredak Kruševac'],
  ['1953-54', null, 'NK Zagreb', 'Željezničar Sarajevo', 'Velež Mostar'],
  ['1954-55', null, 'Velež Mostar', 'Budućnost Titograd', 'Metalac Zagreb'],
  ['1955-56', 'Ⅰ区', 'Lokomotiva Zagreb', 'Šibenik', 'Odred Ljubljana'],
  ['1955-56', 'ⅡA组', 'Čelik Zenica', 'Borac Banja Luka', 'Mladost Prijedor'],
  ['1955-56', 'ⅡB组', 'Lovćen', 'Radnički Nikšić', 'Arsenal Tivat'],
  ['1955-56', 'Ⅲ区', 'Borovo', 'Budućnost Valjevo', 'Smederevo'],
  ['1955-56', 'Ⅳ区', 'Vardar', 'Radnički Kragujevac', 'Sloga Kraljevo'],
  ['1956-57', 'Ⅰ区', 'RNK Split', 'Šibenik', 'Rijeka'],
  ['1956-57', 'ⅡA组', 'Željezničar Sarajevo', 'Čelik Zenica', 'Borac Banja Luka'],
  ['1956-57', 'ⅡB组', 'Lovćen', 'Nikšić', 'Dubrovnik'],
  ['1956-57', 'Ⅲ区', 'Borovo', 'Proleter Zrenjanin', 'Proleter Osijek'],
  ['1956-57', 'Ⅳ区', 'Radnički Kragujevac', 'Radnički Niš', 'Sloga Kraljevo'],
  ['1957-58', 'Ⅰ区', 'Rijeka', 'Lokomotiva Zagreb', 'Trešnjevka'],
  ['1957-58', 'ⅡA组', 'FK Sarajevo', 'Sloboda Tuzla', 'Čelik Zenica'],
  ['1957-58', 'ⅡB组', 'Nikšić', 'Lovćen', 'Arsenal Tivat'],
  ['1957-58', 'Ⅲ区', 'Proleter Zrenjanin', 'Proleter Osijek', 'Radnički Sombor'],
  ['1957-58', 'Ⅳ区', 'Napredak Kruševac', 'Rabotnički', 'Radnički Niš'],
  ['1958-59', '东区', 'OFK Beograd', 'Spartak Subotica', 'Radnički Sombor'],
  ['1958-59', '西区', 'Sloboda Tuzla', 'Lokomotiva Zagreb', 'RNK Split'],
  ['1959-60', '东区', 'Vardar', 'FK Novi Sad', 'Sutjeska Nikšić'],
  ['1959-60', '西区', 'RNK Split', 'Trešnjevka', 'Borac Banja Luka'],
  ['1960-61', '东区', 'FK Novi Sad', 'Budućnost Titograd', 'Radnički Sombor'],
  ['1960-61', '西区', 'Borac Banja Luka', 'Željezničar Sarajevo', 'Trešnjevka'],
  ['1961-62', '东区', 'Budućnost Titograd', 'Radnički Niš', 'Radnički Beograd'],
  ['1961-62', '西区', 'Željezničar Sarajevo', 'Sloboda Tuzla', 'Trešnjevka'],
  ['1962-63', '东区', 'Vardar', 'Radnički Beograd', 'Trepča'],
  ['1962-63', '西区', 'Trešnjevka', 'Čelik Zenica', 'Maribor'],
  ['1963-64', '东区', 'Sutjeska Nikšić', 'Bor', 'Radnički Beograd'],
  ['1963-64', '西区', 'NK Zagreb', 'Maribor', 'Borac Banja Luka'],
  ['1964-65', '东区', 'Radnički Beograd', 'Proleter Zrenjanin', 'Budućnost Titograd'],
  ['1964-65', '西区', 'Olimpija Ljubljana', 'Sloboda Tuzla', 'Maribor'],
  ['1965-66', '东区', 'Sutjeska Nikšić', 'Proleter Zrenjanin', 'Pobeda'],
  ['1965-66', '西区', 'Čelik Zenica', 'Sloboda Tuzla', 'Borovo'],
  ['1966-67', '东区', 'Proleter Zrenjanin', 'Priština', 'Radnički Sombor'],
  ['1966-67', '西区', 'Maribor', 'Osijek', 'Sloboda Tuzla'],
  ['1967-68', '东区', 'Bor', 'Trepča', 'Sloga Kraljevo'],
  ['1967-68', '西区', 'Čelik Zenica', 'Sloboda Tuzla', 'Osijek'],
  ['1968-69', '东区', 'Radnički Kragujevac', 'Trepča', 'Sloboda Užice'],
  ['1968-69', '南区', 'Budućnost Titograd', 'Sutjeska Nikšić', 'Bosna Sarajevo'],
  ['1968-69', '北区', 'Sloboda Tuzla', 'Crvenka', 'Osijek'],
  ['1968-69', '西区', 'Orijent Rijeka', 'Borac Banja Luka', 'NK Varteks'],
  ['1969-70', '东区', 'Sloga Kraljevo', 'Borac Čačak', 'Priština'],
  ['1969-70', '南区', 'Sutjeska Nikšić', 'Budućnost Titograd', 'Pofalićki'],
  ['1969-70', '北区', 'Osijek', 'Crvenka', 'Proleter Zrenjanin'],
  ['1969-70', '西区', 'Rijeka', 'Borac Banja Luka', 'Rudar Ljubija'],
  ['1970-71', '东区', 'Vardar', 'Borac Čačak', 'Pobeda'],
  ['1970-71', '南区', 'Sutjeska Nikšić', 'Budućnost Titograd', 'Bosna Visoko'],
  ['1970-71', '北区', 'Proleter Zrenjanin', 'Osijek', 'Spartak Subotica'],
  ['1970-71', '西区', 'Rijeka', 'Rudar Ljubija', 'NK Zagreb'],
  ['1971-72', '东区', 'Bor', 'Priština', 'Napredak Kruševac'],
  ['1971-72', '南区', 'Budućnost Titograd', 'Rudar Kakanj', 'GOŠK'],
  ['1971-72', '北区', 'Spartak Subotica', 'Crvenka', 'RFK Novi Sad'],
  ['1971-72', '西区', 'Rijeka', 'Rudar Ljubija', 'NK Zagreb'],
  ['1972-73', '东区', 'Borac Čačak', 'Priština', 'Šumadija Aranđelovac'],
  ['1972-73', '南区', 'Budućnost Titograd', 'Famos Hrasnica', 'Igman Ilidža'],
  ['1972-73', '北区', 'Osijek', 'Proleter Zrenjanin', 'RFK Novi Sad'],
  ['1972-73', '西区', 'NK Zagreb', 'Maribor', 'Karlovac'],
  ['1973-74', '东区', 'Radnički Kragujevac', 'Borac Čačak', 'Priština'],
  ['1973-74', '西区', 'Rijeka', 'Osijek', 'Kozara B. Gradiška'],
  ['1974-75', '东区', 'Budućnost Titograd', 'Sutjeska Nikšić', 'Napredak Kruševac'],
  ['1974-75', '西区', 'Borac Banja Luka', 'NK Zagreb', 'RFK Novi Sad'],
  ['1975-76', '东区', 'Napredak Kruševac', 'Rad', 'Radnički Pirot'],
  ['1975-76', '西区', 'NK Zagreb', 'Osijek', 'RFK Novi Sad'],
  ['1976-77', '东区', 'Trepča', 'Vardar', 'Radnički Pirot'],
  ['1976-77', '西区', 'Osijek', 'RFK Novi Sad', 'OFK Kikinda'],
  ['1977-78', '东区', 'Napredak Kruševac', 'Teteks', 'Vardar'],
  ['1977-78', '西区', 'Željezničar Sarajevo', 'Proleter Zrenjanin', 'OFK Kikinda'],
  ['1978-79', '东区', 'Vardar', 'Trepča', 'Radnički Kragujevac'],
  ['1978-79', '西区', 'Čelik Zenica', 'Maribor', 'RFK Novi Sad'],
  ['1979-80', '东区', 'OFK Beograd', 'Radnički Kragujevac', 'Bor'],
  ['1979-80', '西区', 'NK Zagreb', 'Dinamo Vinkovci', 'Spartak Subotica'],
  ['1980-81', '东区', 'Teteks', 'Galenika Zemun', 'Rad'],
  ['1980-81', '西区', 'Osijek', 'Iskra Bugojno', 'Dinamo Vinkovci'],
  ['1981-82', '东区', 'Galenika Zemun', 'Trepča', 'Timok'],
  ['1981-82', '西区', 'Dinamo Vinkovci', 'Spartak Subotica', 'Čelik Zenica'],
  ['1982-83', '东区', 'Priština', 'Sutjeska Nikšić', 'Teteks'],
  ['1982-83', '西区', 'Čelik Zenica', 'Iskra Bugojno', 'Jedinstvo Brčko'],
  ['1983-84', '东区', 'Sutjeska Nikšić', 'OFK Beograd', 'Pelister'],
  ['1983-84', '西区', 'Iskra Bugojno', 'Spartak Subotica', 'Proleter Zrenjanin'],
  ['1984-85', '东区', 'OFK Beograd', 'Novi Pazar', 'Pelister'],
  ['1984-85', '西区', 'Čelik Zenica', 'Šibenik', 'Spartak Subotica'],
  ['1985-86', '东区', 'Radnički Niš', 'Rad', 'Radnički Kragujevac'],
  ['1985-86', '西区', 'Spartak Subotica', 'Iskra Bugojno', 'Leotar'],
  ['1986-87', '东区', 'Rad', 'OFK Beograd', 'Novi Pazar'],
  ['1986-87', '西区', 'Vojvodina', 'RFK Novi Sad', 'OFK Kikinda'],
  ['1987-88', '东区', 'Napredak Kruševac', 'OFK Beograd', 'Pelister'],
  ['1987-88', '西区', 'Spartak Subotica', 'GOŠK-Jug', 'Dinamo Vinkovci'],
  ['1988-89', null, 'Olimpija Ljubljana', 'Borac Banja Luka', 'Proleter Zrenjanin'],
  ['1989-90', null, 'Zemun', 'Proleter Zrenjanin', 'Sutjeska Nikšić'],
  ['1990-91', null, 'NK Zagreb', 'Vardar', 'OFK Beograd'],
  ['1991-92', null, 'Bečej', 'Hajduk Kula', 'Radnički Beograd']
];

const SOURCE_CLUBS: Record<string, string> = {
  'Budućnost Titograd': '波德戈里察未来',
  'Sloga Novi Sad': '伏伊伏丁那',
  Vojvodina: '伏伊伏丁那',
  'FK Sarajevo': '萨拉热窝',
  Vardar: '瓦尔达尔',
  'Velež Mostar': '莫斯塔尔维列兹',
  'Proleter Osijek': '奥西耶克',
  Osijek: '奥西耶克',
  'Sloboda Tuzla': '图兹拉自由',
  'Borac Banja Luka': '巴尼亚卢卡战士',
  'Kvarner Rijeka': '里耶卡',
  Rijeka: '里耶卡',
  'Željezničar Sarajevo': '萨拉热窝铁路工人',
  Šibenik: '希贝尼克',
  'NK Zagreb': '萨格勒布',
  'Lokomotiva Zagreb': '萨格勒布火车头',
  'Čelik Zenica': '泽尼察钢铁',
  'RNK Split': '斯普利特',
  'NK Varteks': 'NK瓦拉日丁',
  'Bosna Visoko': '波斯纳维索科',
  'Dinamo Vinkovci': '施巴利亚',
  Leotar: '莱奥塔尔'
};
const placements = [
  CompetitionStandingPlacement.CHAMPION,
  CompetitionStandingPlacement.RUNNER_UP,
  CompetitionStandingPlacement.THIRD_PLACE
];
const labels = ['冠军', '亚军', '季军'];

export const YUGOSLAV_SECOND_LEAGUE_PATCHES: SeedCompetitionPatch[] =
  YUGOSLAV_SECOND_LEAGUE_ROWS.map(([season, group, champion, runnerUp, third]) => {
    const sources = [champion, runnerUp, third];
    const share = YUGOSLAV_SECOND_LEAGUE_ROWS.filter((row) => row[0] === season).length;
    const start = Number(season.slice(0, 4));
    const year = season.length === 4 ? start : start + 1;
    const stage = group ?? '全国';
    const earlyRegional = season === '1952' || season === '1952-53';
    const zonal = start >= 1955 && start <= 1957;
    return {
      competitionCode: YUGOSLAV_SECOND_LEAGUE_CODE,
      name: group ? `${season} ${group}` : season,
      season,
      year,
      quantity: null,
      includeInStats: true,
      host: `南斯拉夫，${stage}第二级别联赛`,
      externalUrl:
        season === '1952-53' && group === '克罗地亚—斯洛文尼亚'
          ? 'https://en.wikipedia.org/wiki/1952%E2%80%9353_Croatian-Slovenian_League'
          : YUGOSLAV_SECOND_LEAGUE_URL,
      standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
      championShare: group ? share : null,
      championGroupKey: group ? `${YUGOSLAV_SECOND_LEAGUE_CODE}:${season}` : null,
      remark: [
        `${stage}最终联赛名次：` +
          sources
            .map((name, i) => `${labels[i]}${name}（${SOURCE_CLUBS[name] ?? '库外或归属未明'}）`)
            .join('，') +
          '。',
        group
          ? `本届为${stage}名次，非全国统一名次；按同季来源表${share}组冠军分摊1/${share}，冠军次数及亚季分不折减。`
          : '采用全国单一联赛最终名次。',
        earlyRegional
          ? '当季无统一全国乙级，按第二级别共和国／跨共和国联赛归档，后续升级组不重复授予本赛事名次。'
          : null,
        season === '1952-53'
          ? 'RSSSF升级赛资料以六共和国冠军组织，与维基五组口径不同；本届使用所引历届表的地区联赛最终名次，不混入升级组。'
          : null,
        sources.some((name) => name.includes('/'))
          ? '季军来源以斜杠列出多队，未明确最终归属，不推定并列、不授予季军。'
          : null,
        zonal
          ? `ⅡA/ⅡB之后另有第二区资格赛，再进入全国升级赛；本批保留五组联赛名次，后续资格赛和升级赛只说明、不额外授冠。逐季来源：https://www.rsssf.org/tablesj/joeg${String(year).slice(-2)}.html`
          : null,
        season === '1950'
          ? '冠军Borac Zagreb后并入NK Zagreb，但NK Zagreb当前荣誉栏不含此冠；不自动继承1950冠军。'
          : null,
        season === '1951' ? 'NK Zagreb最终第13，后因并入Borac得到一级资格，不记本届前三。' : null,
        season === '1969-70'
          ? '联赛组冠军与升级分开：里耶卡西区冠军但未升级；巴尼亚卢卡战士西区第二经附加赛升级，不改授冠军。'
          : null,
        season === '1990-91'
          ? '萨格勒布为全国冠军，随后退出参加克罗地亚联赛；瓦尔达尔为亚军，扩大升级名额不改名次。'
          : null,
        season === '1991-92' ? '最后一届，1992-93起南联盟／塞黑第二级别独立维护。' : null,
        '未入库球队仅保留来源，不自动建队；参赛总数未核准留空，不自动关联球员。'
      ]
        .filter(Boolean)
        .join(' '),
      standings: sources.flatMap((source, i) =>
        SOURCE_CLUBS[source]
          ? [
              {
                placement: placements[i],
                clubName: SOURCE_CLUBS[source],
                remark: `${stage}最终${labels[i]}；来源时名${source}。${group ? '分区／地区名次，非全国统一名次。' : ''}`
              }
            ]
          : []
      )
    };
  });
