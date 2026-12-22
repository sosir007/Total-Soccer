import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const ALGERIA_CUP_CODE = 'ALGERIA_CUP';
export const ALGERIA_CUP_URL = 'https://en.wikipedia.org/wiki/Algerian_Cup';
export const ALGERIA_CUP_RSSSF_URL = 'https://www.rsssf.org/tablesa/algcuphist.html';
export const ALGERIA_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: ALGERIA_CUP_CODE,
  name: '阿尔及利亚杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '阿尔及利亚杯沿革、全国杯赛性质及球队冠军次数', url: ALGERIA_CUP_URL },
    { label: 'RSSSF：独立后历届决赛、重赛、历史队名及冠军亚军累计', url: ALGERIA_CUP_RSSSF_URL },
    {
      label: '历届决赛与停办赛季交叉核对',
      url: 'https://en.wikipedia.org/wiki/List_of_Algerian_Cup_finals'
    },
    {
      label: '1988-89届延期至1990年举行决赛',
      url: 'https://en.wikipedia.org/wiki/1988%E2%80%9389_Algerian_Cup'
    },
    {
      label: '2019-20疫情中止，无冠亚军',
      url: 'https://en.wikipedia.org/wiki/2019%E2%80%9320_Algerian_Cup'
    },
    {
      label: '2024-25决赛USM Alger 2-0 CR Belouizdad',
      url: 'https://en.wikipedia.org/wiki/2024%E2%80%9325_Algerian_Cup'
    },
    {
      label: '2025-26决赛USM Alger 2-1 CR Belouizdad',
      url: 'https://en.wikipedia.org/wiki/2026_Algerian_Cup_final'
    }
  ],
  notes: [
    '1962-63至2025-26共59届决出冠军的全国杯赛；1989-90、1992-93、2020-21、2021-22未举办，2019-20中止未产生冠亚军，均不建荣誉届次。2026-27未完赛不预录。',
    '只关联库内七队45冠30亚共75条、90分；其余14冠29亚共43个库外名次留空，逐届保留来源球队原名、决赛结果和外链，不新增俱乐部、不自动关联球员奖杯。',
    '1988-89届决赛实际于1990-07-05举行，塞蒂夫夺冠，按所属届次归档；不另建1989-90届或重复计入1990冠军。1962-63、1968-69及1969-70重赛只计一届；点球及加时不额外产生荣誉。',
    '历史队名沿用同一俱乐部实体：USK Alger归USM Alger，CR/CM Belcourt归CR Belouizdad，MP Alger归MC Alger，JS Kawkabi及JE Tizi Ouzou归JS Kabylie，MP Oran归MC Oran，MA Hussein-Dey归NA Hussein Dey。USM Sétif不误并ES Sétif，ASM/ASC Oran不误并MC Oran，MB Batna与CA Batna分别保留。',
    '独立前的殖民时期阿尔及利亚杯、北非杯、Forconi杯及地区杯不并入；2020-21联赛杯作为独立赛事，不替代阿尔及利亚杯。',
    '国内一级杯赛，FINAL_ONLY仅录冠亚军；基础3/1.5乘默认国家质量系数0.5，实际1.5/0.75分，无频率、规模或冠军分摊。参赛总数未逐届核实留空，不以64支全国正赛队或决赛两队代替全国参赛总数。'
  ]
};

export const ALGERIA_CUP_CLUBS: SeedClub[] = [
  { uid: '9000000005', name: '卡比利亚' },
  { uid: '9000000006', name: '阿尔及尔穆卢迪亚' },
  { uid: '9000000007', name: '贝鲁扎达' },
  { uid: '9000000008', name: '塞蒂夫' },
  { uid: '9000000009', name: 'USM阿尔及尔' },
  { uid: '9000000010', name: '奥兰穆卢迪亚' },
  { uid: '5360150', name: '侯赛因德尔胜利竞技' }
];

export const ALGERIA_CUP_EXPECTED = { editions: 59, standings: 75 };
export const ALGERIA_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  卡比利亚: [5, 6],
  阿尔及尔穆卢迪亚: [8, 2],
  贝鲁扎达: [9, 6],
  塞蒂夫: [8, 1],
  USM阿尔及尔: [10, 9],
  奥兰穆卢迪亚: [4, 2],
  侯赛因德尔胜利竞技: [1, 4]
};

const SOURCE_CLUBS: Record<string, string> = {
  'JS Kabylie': '卡比利亚',
  'JS Kawkabi': '卡比利亚',
  'JE Tizi-Ouzou': '卡比利亚',
  'JE Tizi Ouzou': '卡比利亚',
  'MC Alger': '阿尔及尔穆卢迪亚',
  'MP Alger': '阿尔及尔穆卢迪亚',
  'CR Belcourt': '贝鲁扎达',
  'CM Belcourt': '贝鲁扎达',
  'CR Belouizdad': '贝鲁扎达',
  'ES Sétif': '塞蒂夫',
  'USM Alger': 'USM阿尔及尔',
  'USK Alger': 'USM阿尔及尔',
  'MC Oran': '奥兰穆卢迪亚',
  'MP Oran': '奥兰穆卢迪亚',
  'NA Hussein Dey': '侯赛因德尔胜利竞技',
  'NA Hussein-Dey': '侯赛因德尔胜利竞技',
  'MA Hussein-Dey': '侯赛因德尔胜利竞技'
};

// 按RSSSF决赛逐届核对，先保留来源队名，再只关联库内七队。
const FINAL_ROWS: Array<[string, string, string, string]> = [
  [
    '1962-63',
    'ES Sétif',
    'ES Mostaganem',
    '决赛1963-04-28为1-1；1963-05-12重赛ES Sétif 2-0 ES Mostaganem，只计一届冠军。'
  ],
  ['1963-64', 'ES Sétif', 'MO Constantine', '决赛1964-04-17，2-1。'],
  ['1964-65', 'MC Saida', 'ES Mostaganem', '决赛1965-05-09，2-1。'],
  ['1965-66', 'CR Belcourt', 'RC Kouba', '决赛1966-04-24，3-1。'],
  ['1966-67', 'ES Sétif', 'JSM Skikda', '决赛1967-06-18，1-0。'],
  ['1967-68', 'ES Sétif', 'NA Hussein Dey', '决赛1968-05-19，3-2。'],
  [
    '1968-69',
    'CR Belcourt',
    'USM Alger',
    '决赛1969-06-08为1-1；1969-09-12重赛CR Belcourt 5-3 USM Alger，只计一届冠军。'
  ],
  [
    '1969-70',
    'CR Belcourt',
    'USM Alger',
    '决赛1970-06-20为1-1；1970-06-26重赛CR Belcourt 4-1 USM Alger，只计一届冠军。'
  ],
  ['1970-71', 'MC Alger', 'USM Alger', '决赛1971-06-13，2-0。'],
  ['1971-72', 'HAMR Annaba', 'USM Alger', '决赛1972-06-25，2-0（加时）。'],
  ['1972-73', 'MC Alger', 'USM Alger', '决赛1973-06-25，4-2（加时）。'],
  ['1973-74', 'USMMC', 'WA Tlemcen', '决赛1974-06-19，1-0。'],
  ['1974-75', 'MC Oran', 'MO Constantine', '决赛1975-06-19，2-0。'],
  ['1975-76', 'MC Alger', 'MO Constantine', '决赛1976-06-19，2-0。'],
  ['1976-77', 'JS Kawkabi', 'NA Hussein-Dey', '决赛1977-06-19，2-1。'],
  ['1977-78', 'CM Belcourt', 'USK Alger', '决赛1978-05-11，0-0（加时），点球2-0。'],
  ['1978-79', 'MA Hussein-Dey', 'JE Tizi-Ouzou', '决赛1979-06-19，2-1。'],
  ['1979-80', 'ES Sétif', 'USK Alger', '决赛1980-06-19，1-0。'],
  ['1980-81', 'USK Alger', 'ASM Oran', '决赛1981-06-19，2-1。'],
  ['1981-82', 'DNC Alger', 'MA Hussein-Dey', '决赛1982-06-18，2-1。'],
  ['1982-83', 'MP Alger', 'ASC Oran', '决赛1983-05-20，4-3。'],
  ['1983-84', 'MP Oran', 'JHD Alger', '决赛1984-05-25，2-1。'],
  ['1984-85', 'MP Oran', 'CRE Constantine', '决赛1985-06-21，2-0。'],
  ['1985-86', 'JE Tizi Ouzou', 'WKF Collo', '决赛1986-05-03，1-0（加时）。'],
  ['1986-87', 'USM Harrach', 'JSM Bordj Menaïel', '决赛1987-06-26，1-0。'],
  ['1987-88', 'USK Alger', 'CM Belcourt', '决赛1988-06-23，0-0（加时），点球6-5。'],
  [
    '1988-89',
    'ES Sétif',
    'MB Batna',
    '1988-89届决赛延期至1990-07-05，ES Sétif 1-0 MB Batna；仍归1988-89届，不另建1989-90或1990年冠军。'
  ],
  ['1990-91', 'USM Bel-Abbès', 'JS Kabylie', '决赛1991-05-02，2-0。'],
  ['1991-92', 'JS Kabylie', 'ASO Chlef', '决赛1992-06-25，1-0。'],
  ['1993-94', 'JS Kabylie', "AS Aïn M'lila", '决赛1994-06-23，1-0。'],
  ['1994-95', 'CR Belouizdad', 'OM Médéa', '决赛1995-07-05，2-1。'],
  ['1995-96', 'MC Oran', 'USM Blida', '决赛1996-07-05，1-0（加时）。'],
  ['1996-97', 'USM Alger', 'CA Batna', '决赛1997-07-05，1-0。'],
  ['1997-98', 'WA Tlemcen', 'MC Oran', '决赛1998-07-05，1-0。'],
  ['1998-99', 'USM Alger', 'JS Kabylie', '决赛1999-07-01，2-0。'],
  ['1999-00', 'CR Béni-Thour', 'WA Tlemcen', '决赛2000-11-01，2-1。'],
  ['2000-01', 'USM Alger', 'CR Méchria', '决赛2001-07-10，1-0。'],
  ['2001-02', 'WA Tlemcen', 'MC Oran', '决赛2002-07-05，1-0。'],
  ['2002-03', 'USM Alger', 'CR Belouizdad', '决赛2003-06-12，2-1（加时）。'],
  ['2003-04', 'USM Alger', 'JS Kabylie', '决赛2004-06-25，0-0（加时），点球5-4。'],
  ['2004-05', 'ASO Chlef', 'USM Sétif', '决赛2005-06-21，1-0（加时）。'],
  ['2005-06', 'MC Alger', 'USM Alger', '决赛2006-06-15，2-1。'],
  ['2006-07', 'MC Alger', 'USM Alger', '决赛2007-06-28，1-0。'],
  ['2007-08', 'JSM Béjaïa', 'WA Tlemcen', '决赛2008-06-16，1-1（加时），点球3-1。'],
  ['2008-09', 'CR Belouizdad', 'CA Bordj Bou Arréridj', '决赛2009-05-21，0-0（加时），点球2-1。'],
  ['2009-10', 'ES Sétif', 'CA Batna', '决赛2010-05-01，3-0。'],
  ['2010-11', 'JS Kabylie', 'USM Harrach', '决赛2011-05-01，1-0。'],
  ['2011-12', 'ES Sétif', 'CR Belouizdad', '决赛2012-05-01，2-1（加时）。'],
  ['2012-13', 'USM Alger', 'MC Alger', '决赛2013-05-01，1-0。'],
  ['2013-14', 'MC Alger', 'JS Kabylie', '决赛2014-05-01，1-1（加时），点球5-4。'],
  ['2014-15', 'MO Béjaïa', 'RC Arbaâ', '决赛2015-05-02，1-0。'],
  ['2015-16', 'MC Alger', 'NA Hussein-Dey', '决赛2016-05-01，1-0。'],
  ['2016-17', 'CR Belouizdad', 'ES Sétif', '决赛2017-07-05，1-0（加时）。'],
  ['2017-18', 'USM Bel-Abbès', 'JS Kabylie', '决赛2018-05-01，2-1。'],
  ['2018-19', 'CR Belouizdad', 'JSM Béjaïa', '决赛2019-06-08，2-0。'],
  ['2022-23', 'ASO Chlef', 'CR Belouizdad', '决赛2023-06-22，2-1（加时）。'],
  ['2023-24', 'CR Belouizdad', 'MC Alger', '决赛2024-07-05，1-0。'],
  ['2024-25', 'USM Alger', 'CR Belouizdad', '决赛2025-07-05，2-0。'],
  ['2025-26', 'USM Alger', 'CR Belouizdad', '决赛2026-04-30，2-1。']
];
const placements = [CompetitionStandingPlacement.CHAMPION, CompetitionStandingPlacement.RUNNER_UP];
const labels = ['冠军', '亚军'];

export const ALGERIA_CUP_PATCHES: SeedCompetitionPatch[] = FINAL_ROWS.map(
  ([season, champion, runnerUp, result]) => {
    const names = [champion, runnerUp];
    const missing = names.flatMap((name, index) =>
      SOURCE_CLUBS[name] ? [] : [`${labels[index]}${name}`]
    );
    const pageSeason =
      season === '1999-00' ? '1999%E2%80%932000' : season.replace('-', '%E2%80%93');
    return {
      competitionCode: ALGERIA_CUP_CODE,
      name: season,
      season,
      year: Number(season.slice(0, 4)) + 1,
      quantity: null,
      host: '阿尔及利亚，全国杯赛',
      externalUrl: `https://en.wikipedia.org/wiki/${pageSeason}_Algerian_Cup`,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championGroupKey: null,
      championShare: null,
      remark: [
        `冠军${champion}，亚军${runnerUp}。`,
        result,
        missing.length ? `库外名次留空：${missing.join('、')}。` : null,
        season === '1971-72'
          ? 'HAMR Annaba即Hamra Annaba，不与1984年成立的现USM Annaba混同。'
          : null,
        season === '2004-05' ? 'USM Sétif为独立俱乐部，不归ES Sétif（塞蒂夫），亚军留空。' : null,
        `来源：${ALGERIA_CUP_RSSSF_URL}`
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
