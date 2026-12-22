import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const ALGERIA_LIGUE_1_CODE = 'ALGERIA_LIGUE_1';
export const ALGERIA_LIGUE_1_URL = 'https://en.wikipedia.org/wiki/Algerian_Ligue_Professionnelle_1';
export const ALGERIA_LIGUE_1_METADATA: CompetitionDataMetadata = {
  competitionCode: ALGERIA_LIGUE_1_CODE,
  name: '阿尔及利亚足球甲级联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '联赛沿革及2010年职业化更名', url: ALGERIA_LIGUE_1_URL },
    {
      label: '历届全国冠亚季及单季链接，冲突名次另核',
      url: 'https://en.wikipedia.org/wiki/List_of_Algerian_football_champions'
    },
    {
      label: 'RSSSF：独立后历届冠军及球队历史名称',
      url: 'https://www.rsssf.org/tablesa/algchamp.html'
    },
    {
      label: 'RSSSF：1964-65至2022-23最终积分榜，保留与维基的名次分歧',
      url: 'https://www.rsssf.org/tablesa/alghist.html'
    },
    {
      label: '1962-63全国决赛及季军赛',
      url: 'https://en.wikipedia.org/wiki/1962%E2%80%9363_Algerian_Championnat_National'
    },
    {
      label: '1963-64全国决赛及季军赛',
      url: 'https://en.wikipedia.org/wiki/1963%E2%80%9364_Algerian_Championnat_National'
    },
    {
      label: '1979-80：RSSSF列MP Oran季军，保留与本项目采用的维基口径分歧',
      url: 'https://www.rsssf.org/tablesa/alg80.html'
    },
    {
      label: '1979-80：按用户确认暂采用英文维基MA Hussein Dey季军',
      url: 'https://en.wikipedia.org/wiki/1979%E2%80%9380_Algerian_Championnat_National'
    },
    {
      label: '1992-93：RSSSF列JS Kabylie季军，与维基分歧，暂不录季军',
      url: 'https://www.rsssf.org/tablesa/alg93.html'
    },
    {
      label: '1992-93：维基列US Chaouia季军，与RSSSF分歧',
      url: 'https://en.wikipedia.org/wiki/1992%E2%80%9393_Algerian_Championnat_National'
    },
    { label: '1997-98决赛及未举行的季军附加赛', url: 'https://www.rsssf.org/tablesa/alg98.html' },
    { label: '1998-99决赛及第三名附加赛点球结果', url: 'https://www.rsssf.org/tablesa/alg99.html' },
    {
      label: '1999-00同分按相互战绩，MO Constantine第二、MC Oran第三',
      url: 'https://fr.wikipedia.org/wiki/Championnat_d%27Alg%C3%A9rie_de_football_1999-2000'
    },
    {
      label: '2019-20停赛后按场均积分排名，MC Alger第二、ES Sétif第三',
      url: 'https://en.wikipedia.org/wiki/2019%E2%80%9320_Algerian_Ligue_Professionnelle_1'
    },
    { label: 'RSSSF：2023-24最终积分榜', url: 'https://www.rsssf.org/tablesa/alg2024.html' },
    { label: 'RSSSF：2024-25最终积分榜', url: 'https://www.rsssf.org/tablesa/alg2025.html' },
    { label: 'RSSSF：2025-26最终积分榜', url: 'https://www.rsssf.org/tablesa/alg2026.html' }
  ],
  notes: [
    '1962-63至2025-26共64个完赛赛季，关联库内七队55冠43亚36季共134条；56个已知库外名次留空并保留原名，1992-93季军资料冲突及1997-98未举行的季军附加赛继续留空。1979-80按用户确认暂采用英文维基，补入侯赛因德尔胜利竞技季军。2026-27未完赛不录。',
    '独立后的Championnat National与2010年职业化后的Ligue Professionnelle 1合并；独立前殖民时期联赛、地区赛及北非锦标赛独立，不并入。',
    '只取全国最终排名，1962-63、1963-64以全国决赛为准；1997-98只录明确冠亚军，1998-99计决赛冠亚军及第三名附加赛胜者。分区第一不另授冠。',
    '1979-80季军按用户确认暂采用英文维基MA Hussein Dey（30场12胜10平8负、64分），关联侯赛因德尔胜利竞技；RSSSF列MP Oran季军的来源分歧保留，不给两队重复计季军。1992-93季军：维基列US Chaouia，RSSSF及卡比利亚逐季表列JS Kabylie，仍暂留空。',
    '1999-00同积38分按相互战绩，MO Constantine以2-0、0-0列第二，MC Oran第三；不直接照抄RSSSF按总净胜球排列的行序。2019-20疫情停赛后采用最终场均积分排名，保留MC Alger亚军、ES Sétif季军。',
    '统一关联已核实的历史队名：MP Alger归MC Alger，CR/CM Belcourt归CR Belouizdad，EP Sétif归ES Sétif，MP Oran归MC Oran，MA Hussein Dey归NA Hussein Dey；1963-64旧USM Annaba为Hamra Annaba，不归1984年成立的现USM Annaba。',
    '沿用国内一级联赛规则，基础冠亚季8/3.2/2乘默认国家质量系数0.5，实际4/1.6/1分，共324.8分；每季单冠，无频率、规模或冠军分摊；不新增球队、不自动关联球员奖杯，参赛总数未逐届核准留空。'
  ]
};

export const ALGERIA_LIGUE_1_CLUBS: SeedClub[] = [
  { uid: '9000000005', name: '卡比利亚' },
  { uid: '9000000006', name: '阿尔及尔穆卢迪亚' },
  { uid: '9000000007', name: '贝鲁扎达' },
  { uid: '9000000008', name: '塞蒂夫' },
  { uid: '9000000009', name: 'USM阿尔及尔' },
  { uid: '9000000010', name: '奥兰穆卢迪亚' },
  { uid: '5360150', name: '侯赛因德尔胜利竞技' }
];

export const ALGERIA_LIGUE_1_EXPECTED = { editions: 64, standings: 134 };
export const ALGERIA_LIGUE_1_EXPECTED_COUNTS: Record<string, [number, number, number]> = {
  卡比利亚: [14, 13, 6],
  阿尔及尔穆卢迪亚: [10, 5, 5],
  贝鲁扎达: [10, 4, 5],
  塞蒂夫: [8, 4, 7],
  USM阿尔及尔: [8, 4, 3],
  奥兰穆卢迪亚: [4, 8, 4],
  侯赛因德尔胜利竞技: [1, 5, 6]
};

const CLUB_NAMES: Record<string, string> = {
  'JS Kabylie': '卡比利亚',
  'MC Alger': '阿尔及尔穆卢迪亚',
  'MP Alger': '阿尔及尔穆卢迪亚',
  "Mouloudia d'Alger": '阿尔及尔穆卢迪亚',
  'CR Belcourt': '贝鲁扎达',
  'CM Belcourt': '贝鲁扎达',
  'CR Belouizdad': '贝鲁扎达',
  'ES Setif': '塞蒂夫',
  'ES Sétif': '塞蒂夫',
  'EP Setif': '塞蒂夫',
  'EP Sétif': '塞蒂夫',
  'USM Alger': 'USM阿尔及尔',
  'MC Oran': '奥兰穆卢迪亚',
  'MP Oran': '奥兰穆卢迪亚',
  "Mouloudia d'Oran": '奥兰穆卢迪亚',
  'NA Hussein Dey': '侯赛因德尔胜利竞技',
  'MA Hussein Dey': '侯赛因德尔胜利竞技',
  'MA Hussein-Dey': '侯赛因德尔胜利竞技'
};

const PODIUM_ROWS: Array<[string, string, string, string | null]> = [
  ['1962-63', 'USM Alger', 'MC Alger', 'Hamra Annaba'],
  ['1963-64', 'USM Annaba', 'NA Hussein Dey', 'ASM Oran'],
  ['1964-65', 'CR Belcourt', 'MSP Batna', 'ES Guelma'],
  ['1965-66', 'CR Belcourt', 'ES Guelma', 'SCM Oran'],
  ['1966-67', 'NA Hussein Dey', 'RC Kouba', 'CR Belcourt'],
  ['1967-68', 'ES Setif', 'MC Oran', 'CR Belcourt'],
  ['1968-69', 'CR Belcourt', 'MC Oran', 'USM Bel-Abbès'],
  ['1969-70', 'CR Belcourt', 'MC Alger', 'CCS Kouba'],
  ['1970-71', 'MC Oran', 'CS Constantine', 'MC Alger'],
  ['1971-72', 'MC Alger', 'CR Belcourt', 'MO Constantine'],
  ['1972-73', 'JS Kabylie', 'NA Hussein Dey', 'MC Alger'],
  ['1973-74', 'JS Kabylie', 'MO Constantine', 'NA Hussein Dey'],
  ['1974-75', 'MC Alger', 'RC Kouba', 'MC Oran'],
  ['1975-76', 'MC Alger', 'NA Hussein Dey', 'JS Kabylie'],
  ['1976-77', 'JS Kabylie', 'CR Belcourt', 'NA Hussein Dey'],
  ['1977-78', 'MP Alger', 'JS Kabylie', 'EP Sétif'],
  ['1978-79', 'MP Alger', 'JS Kabylie', 'MP Oran'],
  ['1979-80', 'JS Kabylie', 'CM Belcourt', 'MA Hussein Dey'],
  ['1980-81', 'RS Kouba', 'JS Kabylie', 'EP Setif'],
  ['1981-82', 'JS Kabylie', 'MA Hussein-Dey', 'EP Setif'],
  ['1982-83', 'JS Kabylie', 'EP Setif', 'ESM Bel-Abbès'],
  ['1983-84', 'GCR Mascara', 'USM El Harrach', 'JS Kabylie'],
  ['1984-85', 'JS Kabylie', 'MP Oran', 'WKF Collo'],
  ['1985-86', 'JS Kabylie', 'EP Setif', 'Chlef SO'],
  ['1986-87', 'EP Setif', 'MP Oran', 'Chlef SO'],
  ['1987-88', "Mouloudia d'Oran", 'JS Kabylie', 'Jeunesse de Bordj Ménaïel'],
  ['1988-89', 'JS Kabylie', "Mouloudia d'Alger", 'Rapid de Relizane'],
  ['1989-90', 'JS Kabylie', 'MC Oran', 'MC Alger'],
  ['1990-91', 'MO Constantine', 'ASM Oran', "AS Aïn M'lila"],
  ['1991-92', 'MC Oran', 'USM El Harrach', 'WA Tlemcen'],
  ['1992-93', 'MC Oran', 'NA Hussein Dey', null],
  ['1993-94', 'US Chaouia', 'JS Bordj Ménaïel', 'JS Kabylie'],
  ['1994-95', 'JS Kabylie', 'MC Oran', 'USM Blida'],
  ['1995-96', 'USM Alger', 'MC Oran', 'USM Aïn Beïda'],
  ['1996-97', 'CS Constantine', 'MC Oran', 'USM Alger'],
  ['1997-98', 'USM El Harrach', 'USM Alger', null],
  ['1998-99', 'MC Alger', 'JS Kabylie', 'CR Belouizdad'],
  ['1999-00', 'CR Belouizdad', 'MO Constantine', 'MC Oran'],
  ['2000-01', 'CR Belouizdad', 'USM Alger', 'JS Kabylie'],
  ['2001-02', 'USM Alger', 'JS Kabylie', 'WA Tlemcen'],
  ['2002-03', 'USM Alger', 'USM Blida', 'NA Hussein Dey'],
  ['2003-04', 'JS Kabylie', 'USM Alger', 'NA Hussein Dey'],
  ['2004-05', 'USM Alger', 'JS Kabylie', 'MC Alger'],
  ['2005-06', 'JS Kabylie', 'USM Alger', 'ASO Chlef'],
  ['2006-07', 'ES Sétif', 'JS Kabylie', 'JSM Béjaïa'],
  ['2007-08', 'JS Kabylie', 'ASO Chlef', 'ES Sétif'],
  ['2008-09', 'ES Sétif', 'JS Kabylie', 'JSM Béjaïa'],
  ['2009-10', 'MC Alger', 'ES Sétif', 'JS Kabylie'],
  ['2010-11', 'ASO Chlef', 'JSM Béjaïa', 'ES Sétif'],
  ['2011-12', 'ES Sétif', 'JSM Béjaïa', 'USM Alger'],
  ['2012-13', 'ES Sétif', 'USM El Harrach', 'CS Constantine'],
  ['2013-14', 'USM Alger', 'JS Kabylie', 'ES Sétif'],
  ['2014-15', 'ES Sétif', 'MO Béjaïa', 'MC Oran'],
  ['2015-16', 'USM Alger', 'JS Saoura', 'JS Kabylie'],
  ['2016-17', 'ES Sétif', 'MC Alger', 'USM Alger'],
  ['2017-18', 'CS Constantine', 'JS Saoura', 'NA Hussein Dey'],
  ['2018-19', 'USM Alger', 'JS Kabylie', 'Paradou AC'],
  ['2019-20', 'CR Belouizdad', 'MC Alger', 'ES Setif'],
  ['2020-21', 'CR Belouizdad', 'ES Setif', 'JS Saoura'],
  ['2021-22', 'CR Belouizdad', 'JS Kabylie', 'JS Saoura'],
  ['2022-23', 'CR Belouizdad', 'CS Constantine', 'MC Alger'],
  ['2023-24', 'MC Alger', 'CR Belouizdad', 'CS Constantine'],
  ['2024-25', 'MC Alger', 'JS Kabylie', 'CR Belouizdad'],
  ['2025-26', 'MC Alger', 'JS Saoura', 'CR Belouizdad']
];

const SPECIAL_NOTES: Record<string, string> = {
  '1962-63':
    '全国决赛USM Alger 3-0 MC Alger；USM Annaba（今Hamra Annaba）季军赛4-1 SCM Oran，地区及小组名次不录。',
  '1963-64':
    '全国决赛旧USM Annaba（今Hamra Annaba）1-0 NA Hussein Dey；ASM Oran季军赛1-0 MSP Batna。冠军不是1984年成立的现USM Annaba。',
  '1979-80':
    '按用户确认暂采用英文维基单季积分榜：MA Hussein Dey第三，30场12胜10平8负、进45失27、64分，MP Oran第六；RSSSF单季及历史总表列MP Oran第三，保留来源分歧，项目仅给侯赛因德尔胜利竞技计季军。',
  '1992-93':
    '季军资料冲突：维基单季列US Chaouia，RSSSF单季及卡比利亚逐季表列JS Kabylie；本次季军留空，不给任何一队计分。',
  '1997-98':
    '两组首名决赛USM El Harrach 3-2 USM Alger。CS Constantine与JS Kabylie的季军附加赛因双方均未到场未举行，不推定季军，不把任一小组名次当全国名次。',
  '1998-99':
    '决赛MC Alger加时1-0 JS Kabylie；两组第二名附加赛CR Belouizdad 0-0 USM Annaba，点球4-2，记CR Belouizdad全国第三。小组第一不另授冠。',
  '1999-00':
    'MO Constantine与MC Oran同积38分，以相互战绩2-0、0-0排第二、第三；RSSSF行序与此不同，采用法文单季明确的相互战绩排序。',
  '2019-20':
    '疫情导致赛季提前结束，按最终场均积分排名；CR Belouizdad冠军、MC Alger亚军、ES Sétif季军。RSSSF部分积分商及行序不一致，不据此交换亚季军。'
};
const labels = ['冠军', '亚军', '季军'];
const placements = [
  CompetitionStandingPlacement.CHAMPION,
  CompetitionStandingPlacement.RUNNER_UP,
  CompetitionStandingPlacement.THIRD_PLACE
];

export const ALGERIA_LIGUE_1_PATCHES: SeedCompetitionPatch[] = PODIUM_ROWS.map(
  ([season, champion, runnerUp, thirdPlace]) => {
    const sourceNames = [champion, runnerUp, thirdPlace];
    const missing = sourceNames.flatMap((name, index) =>
      name && !CLUB_NAMES[name] ? [`${labels[index]}${name}`] : []
    );
    const start = Number(season.slice(0, 4));
    const pageSeason =
      season === '1999-00' ? '1999%E2%80%932000' : season.replace('-', '%E2%80%93');
    const pageName =
      start < 2010 ? 'Algerian_Championnat_National' : 'Algerian_Ligue_Professionnelle_1';
    return {
      competitionCode: ALGERIA_LIGUE_1_CODE,
      name: season,
      season,
      year: start + 1,
      quantity: null,
      host: '阿尔及利亚',
      externalUrl: `https://en.wikipedia.org/wiki/${pageSeason}_${pageName}`,
      standingMode:
        season === '1997-98'
          ? CompetitionEditionStandingMode.FINAL_ONLY
          : CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
      championGroupKey: null,
      championShare: null,
      remark: [
        sourceNames.map((name, index) => `${labels[index]}${name ?? '未录入'}`).join('，') + '。',
        SPECIAL_NOTES[season],
        missing.length ? `库外名次留空：${missing.join('、')}。` : null
      ]
        .filter(Boolean)
        .join(' '),
      standings: sourceNames.flatMap((name, index) =>
        name && CLUB_NAMES[name]
          ? [
              {
                placement: placements[index],
                clubName: CLUB_NAMES[name],
                remark: `来源名：${name}。`
              }
            ]
          : []
      )
    };
  }
);
