import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const CZECHOSLOVAK_CUP_CODE = 'CZECHOSLOVAK_CUP';
export const CZECHOSLOVAK_CUP_URL = 'https://en.wikipedia.org/wiki/Czechoslovak_Cup';
export const CZECHOSLOVAK_CUP_RSSSF_URL = 'https://www.rsssf.org/tablest/tsjslcuphist.html';

export const CZECHOSLOVAK_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: CZECHOSLOVAK_CUP_CODE,
  name: '捷克斯洛伐克杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-17',
  sources: [
    { label: '赛事沿革、历届全国决赛、日期及场地', url: CZECHOSLOVAK_CUP_URL },
    { label: 'RSSSF：正式杯赛决赛及非正式前身赛事边界', url: CZECHOSLOVAK_CUP_RSSSF_URL },
    {
      label: 'RSSSF：1980-1993逐季地区赛及全国决赛完整赛果',
      url: 'https://www.rsssf.org/tablest/tsjslcuphistfull.html'
    }
  ],
  notes: [
    '1960-61至1992-93正式33届全国杯赛。1950-51、1951-52、1955及1959-60为非正式前身，不合并；1993-94起现代捷克杯、斯洛伐克杯及2017起捷克—斯洛伐克超级杯独立。',
    '当前库内7队24冠18亚共42条、49.5分；24条库外冠亚军留空并保留来源，不自动关联球员奖杯。全国赛事参赛数未逐届核实留空，不因联邦决赛两队参赛就填2。',
    '按用户确认的项目口径，老杜克拉全部8冠2亚归普日布拉姆131288，保留Dukla Prague历史队名，不重复归现杜克拉5640780。Spartak Prague Sokolovo归斯巴达、Dynamo Prague归斯拉维亚、Škoda Plzeň归比尔森胜利；Inter Bratislava不归Slovan布拉迪斯拉发。',
    '国内一级杯赛，基础3/1.5乘默认质量系数0.5，实际冠军1.5、亚军0.75分，FINAL_ONLY，不推定季殿军或并列季军；两回合、重赛、加时及点球均只计一届，不作频率、规模或冠军分摊。',
    '1969-70起由捷克杯及斯洛伐克杯冠军争夺全国杯，本批仅记录全国决赛冠亚军，地区杯头衔不重复并入。1970-71比尔森虽获捷克地区杯冠军，全国杯为亚军。',
    '沿用所属跨年赛季、year取名义结束年，实际决赛日期保留备注。1961-62决赛先于1962-12-02踢成1-1，1963-07-17重赛布拉迪斯拉发4-1胜，不拆成两个赛季或两次冠军。',
    '1980-81、1981-82按RSSSF全国决赛分别记杜克拉4-1班斯卡比斯特里察杜克拉、布拉迪斯拉发0-0加时后点球4-2波希米亚人；英文维基分别记0-0点球4-2、4-1，两处比分差异逐届保留，冠亚军一致。1966-67两回合总比分4-4后特尔纳瓦点球5-4斯巴达，不按首回合胜者授冠。'
  ]
};

export const CZECHOSLOVAK_CUP_CLUBS: SeedClub[] = [
  { uid: '476', name: '布拉格斯巴达', countryName: '捷克' },
  { uid: '474', name: '布拉格斯拉维亚', countryName: '捷克' },
  { uid: '477', name: '比尔森胜利', countryName: '捷克' },
  { uid: '475', name: '利贝雷茨', countryName: '捷克' },
  { uid: '25054603', name: '拉科夫尼克', countryName: '捷克' },
  { uid: '5640780', name: '布拉格杜克拉', countryName: '捷克' },
  { uid: '131288', name: '普日布拉姆', countryName: '捷克' },
  { uid: '1622', name: '布拉迪斯拉发', countryName: '斯洛伐克' },
  { uid: '1300301', name: '俄斯特拉发矿工', countryName: '捷克' },
  { uid: '468', name: '亚布洛内茨', countryName: '捷克' },
  { uid: '136156', name: '博莱斯拉夫', countryName: '捷克' },
  { uid: '1300309', name: '特普利采', countryName: '捷克' },
  { uid: '465', name: '布尔诺', countryName: '捷克' },
  { uid: '473', name: '奥洛莫茨', countryName: '捷克' },
  { uid: '466', name: '德诺维茨', countryName: '捷克' },
  { uid: '478', name: '日兹科夫胜利', countryName: '捷克' }
];

export const CZECHOSLOVAK_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  布拉格斯巴达: [8, 5],
  布拉格斯拉维亚: [0, 2],
  比尔森胜利: [0, 1],
  利贝雷茨: [0, 0],
  拉科夫尼克: [0, 0],
  布拉格杜克拉: [0, 0],
  普日布拉姆: [8, 2],
  布拉迪斯拉发: [5, 6],
  俄斯特拉发矿工: [3, 1],
  亚布洛内茨: [0, 0],
  博莱斯拉夫: [0, 0],
  特普利采: [0, 1],
  布尔诺: [0, 0],
  奥洛莫茨: [0, 0],
  德诺维茨: [0, 0],
  日兹科夫胜利: [0, 0]
};

// 赛季、冠军来源名、亚军来源名、决赛日期、球场/城市、赛果说明。
// 两回合和重赛只占一行，逐场日期及比分保留；1981/1982比分以RSSSF为主并说明差异。
const FINAL_ROWS: Array<[string, string, string, string, string, string]> = [
  [
    '1960-61',
    'Dukla Prague',
    'Dynamo Žilina',
    '1961-12-03',
    'Stadion míru, Olomouc',
    '杜克拉3-0。'
  ],
  [
    '1961-62',
    'Slovan Bratislava',
    'Dukla Prague',
    '1962-12-02、1963-07-17',
    'Gottwaldov；Stadion Jana Švermy, Brno',
    '首场1-1，重赛布拉迪斯拉发4-1；延期不改变所属赛季，不作两回合总比分。'
  ],
  [
    '1962-63',
    'Slovan Bratislava',
    'Dynamo Prague',
    '1963-07-24、1963-07-31',
    'Stadion primátora Vacka, Prague；Tehelné Pole, Bratislava',
    '两回合0-0、布拉迪斯拉发9-0，总比分9-0。'
  ],
  [
    '1963-64',
    'Spartak Prague Sokolovo',
    'VSS Košice',
    '1964-05-20',
    'Stadion Jana Švermy, Brno',
    '斯巴达4-1。'
  ],
  [
    '1964-65',
    'Dukla Prague',
    'Slovan Bratislava',
    '1965-06-27',
    'Letná Stadium, Prague',
    '加时0-0，杜克拉点球5-3。'
  ],
  [
    '1965-66',
    'Dukla Prague',
    'Tatran Prešov',
    '1966-05-04、1966-06-01',
    'Prešov；Stadion Juliska, Prague',
    '杜克拉两回合2-1、4-0，总比分6-1。'
  ],
  [
    '1966-67',
    'Spartak Trnava',
    'Sparta Prague',
    '1967-06-21、1967-06-28',
    'Stadion primátora Vacka, Prague；Trnava',
    '特尔纳瓦两回合2-4、2-0，总比分4-4，点球5-4；不按首回合胜者授冠。'
  ],
  [
    '1967-68',
    'Slovan Bratislava',
    'Dukla Prague',
    '1968-06-05、1968-06-26',
    'Stadion Juliska, Prague；Tehelné Pole, Bratislava',
    '布拉迪斯拉发两回合0-1、2-0，总比分2-1。'
  ],
  [
    '1968-69',
    'Dukla Prague',
    'VCHZ Pardubice',
    '1969-06-18、1969-06-23',
    'Pardubice；Stadion Juliska, Prague',
    '杜克拉两回合1-1、1-0，总比分2-1。'
  ],
  [
    '1969-70',
    'TJ Gottwaldov',
    'Slovan Bratislava',
    '1970-07-29、1970-08-02',
    'Tehelné Pole, Bratislava；Gottwaldov',
    '两回合3-3、0-0，总比分3-3，Gottwaldov点球4-3。'
  ],
  [
    '1970-71',
    'Spartak Trnava',
    'Škoda Plzeň',
    '1971-06-27、1971-06-30',
    'Štruncovy sady, Plzeň；Trnava',
    '特尔纳瓦两回合2-1、5-1，总比分7-2；Škoda Plzeň为比尔森胜利，捷克地区杯冠军不等于全国杯冠军。'
  ],
  [
    '1971-72',
    'Sparta Prague',
    'Slovan Bratislava',
    '1972-08-01、1972-08-05',
    'Tehelné Pole, Bratislava；Letná Stadium, Prague',
    '斯巴达两回合0-1、加时4-3，总比分4-4，点球4-3。'
  ],
  [
    '1972-73',
    'Baník Ostrava',
    'VSS Košice',
    '1973-05-09、1973-05-30',
    'Košice；Bazaly, Ostrava',
    '俄斯特拉发两回合1-2、3-1，总比分4-3。'
  ],
  [
    '1973-74',
    'Slovan Bratislava',
    'Slavia Prague',
    '1974-06-21、1974-06-25',
    'Stadion primátora Vacka, Prague；Tehelné Pole, Bratislava',
    '布拉迪斯拉发两回合0-1、加时1-0，总比分1-1，点球4-3。'
  ],
  [
    '1974-75',
    'Spartak Trnava',
    'Sparta Prague',
    '1975-06-02、1975-06-18',
    'Trnava；Letná Stadium, Prague',
    '特尔纳瓦两回合3-1、1-0，总比分4-1。'
  ],
  [
    '1975-76',
    'Sparta Prague',
    'Slovan Bratislava',
    '1976-06-24、1976-06-27',
    'Letná Stadium, Prague；Tehelné Pole, Bratislava',
    '斯巴达两回合3-2、1-0，总比分4-2。'
  ],
  [
    '1976-77',
    'Lokomotíva Košice',
    'Sklo Union Teplice',
    '1977-05-09',
    'Letná Stadium, Prague',
    '科希策火车头2-1。'
  ],
  [
    '1977-78',
    'Baník Ostrava',
    'Jednota Trenčín',
    '1978-05-09',
    'Tehelné Pole, Bratislava',
    '俄斯特拉发1-0。'
  ],
  [
    '1978-79',
    'Lokomotíva Košice',
    'Baník Ostrava',
    '1979-05-09',
    'Letná Stadium, Prague',
    '科希策火车头2-1。'
  ],
  [
    '1979-80',
    'Sparta Prague',
    'ZŤS Košice',
    '1980-05-07',
    'Tehelné Pole, Bratislava',
    '斯巴达2-0。'
  ],
  [
    '1980-81',
    'Dukla Prague',
    'Dukla Banská Bystrica',
    '1981-05-06',
    'Letná Stadium, Prague',
    '采用RSSSF总表及逐季赛果：杜克拉4-1；英文维基记加时0-0、点球4-2，比分存在来源差异，双方及冠亚军一致。'
  ],
  [
    '1981-82',
    'Slovan Bratislava',
    'Bohemians Prague',
    '1982-05-08',
    'Tehelné Pole, Bratislava',
    '采用RSSSF总表及逐季赛果：加时0-0，布拉迪斯拉发点球4-2；英文维基记4-1，比分存在来源差异，双方及冠亚军一致。'
  ],
  [
    '1982-83',
    'Dukla Prague',
    'Slovan Bratislava',
    '1983-06-15',
    'Stadion Evžena Rošického, Prague',
    '杜克拉2-1。'
  ],
  [
    '1983-84',
    'Sparta Prague',
    'Inter Bratislava',
    '1984-05-24',
    'Tehelné Pole, Bratislava',
    '斯巴达4-2；Inter Bratislava与Slovan布拉迪斯拉发为不同俱乐部。'
  ],
  [
    '1984-85',
    'Dukla Prague',
    'Lokomotíva Košice',
    '1985-06-23',
    'Stadion Na Litavce, Příbram',
    '杜克拉3-2；比赛在普日布拉姆举行，保留当时参赛队名Dukla Prague。'
  ],
  [
    '1985-86',
    'Spartak Trnava',
    'Sparta Prague',
    '1986-06-22',
    'Jelšava',
    '加时1-1，特尔纳瓦点球4-3。'
  ],
  [
    '1986-87',
    'DAC Dunajská Streda',
    'Sparta Prague',
    '1987-06-21',
    'Kopřivnice',
    '加时0-0，DAC点球3-2。'
  ],
  [
    '1987-88',
    'Sparta Prague',
    'Inter Bratislava',
    '1988-06-19',
    'Ružomberok',
    '斯巴达2-0；Inter Bratislava不归Slovan布拉迪斯拉发。'
  ],
  [
    '1988-89',
    'Sparta Prague',
    'Slovan Bratislava',
    '1989-06-18',
    'Stadion Ostroj Opava, Opava',
    '斯巴达3-0。'
  ],
  [
    '1989-90',
    'Dukla Prague',
    'Inter Bratislava',
    '1990-05-13',
    'Prešov',
    '加时1-1，杜克拉点球5-4；Inter Bratislava不归Slovan布拉迪斯拉发。'
  ],
  ['1990-91', 'Baník Ostrava', 'Spartak Trnava', '1991-05-22', 'Frýdek-Místek', '俄斯特拉发6-1。'],
  ['1991-92', 'Sparta Prague', 'Tatran Prešov', '1992-06-07', 'Trebišov', '斯巴达2-1。'],
  [
    '1992-93',
    '1. FC Košice',
    'Sparta Prague',
    '1993-06-06',
    'Poštorná',
    '科希策5-1；末届联邦全国杯，1993-94起后继两国杯赛独立。'
  ]
];

const aliases: Record<string, string> = {
  'Baník Ostrava': '俄斯特拉发矿工',
  'Sklo Union Teplice': '特普利采',

  'Sparta Prague': '布拉格斯巴达',
  'Spartak Prague Sokolovo': '布拉格斯巴达',
  'Dukla Prague': '普日布拉姆',
  'Slovan Bratislava': '布拉迪斯拉发',
  'Slavia Prague': '布拉格斯拉维亚',
  'Dynamo Prague': '布拉格斯拉维亚',
  'Škoda Plzeň': '比尔森胜利'
};
const placements = [CompetitionStandingPlacement.CHAMPION, CompetitionStandingPlacement.RUNNER_UP];
const labels = ['冠军', '亚军'];

export const CZECHOSLOVAK_CUP_PATCHES: SeedCompetitionPatch[] = FINAL_ROWS.map(
  ([season, champion, runnerUp, dates, venue, score]) => {
    const names = [champion, runnerUp];
    const missing = names.flatMap((name, index) =>
      aliases[name] ? [] : [`${labels[index]}${name}`]
    );
    return {
      competitionCode: CZECHOSLOVAK_CUP_CODE,
      name: season,
      season,
      year: Number(season.slice(0, 4)) + 1,
      quantity: null,
      host: venue,
      externalUrl: `${CZECHOSLOVAK_CUP_URL}#Finals`,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championGroupKey: null,
      championShare: null,
      remark: [
        names
          .map((name, index) => `${labels[index]}${aliases[name] ?? name}（来源名${name}）`)
          .join('，') + '。',
        `决赛日期：${dates}。${score}`,
        missing.length ? `库外名次留空：${missing.join('、')}。` : null,
        champion === 'Dukla Prague' || runnerUp === 'Dukla Prague'
          ? '老杜克拉荣誉按用户确认口径归普日布拉姆131288，不重复归现杜克拉5640780。'
          : null,
        Number(season.slice(0, 4)) >= 1969
          ? '联邦全国决赛：由捷克及斯洛伐克地区杯冠军参加，只录全国冠亚军，不重复计入地区杯。'
          : null,
        `赛果核对来源：${CZECHOSLOVAK_CUP_RSSSF_URL}`
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, index) =>
        aliases[name]
          ? [
              {
                placement: placements[index],
                clubName: aliases[name],
                remark:
                  `全国杯赛${labels[index]}；来源名${name}。` +
                  (name === 'Dukla Prague'
                    ? '老杜克拉成绩，按用户确认口径归普日布拉姆，不重复归现杜克拉。'
                    : '')
              }
            ]
          : []
      )
    };
  }
);
