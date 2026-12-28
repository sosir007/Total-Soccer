import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const FRANCE_CUP_CODE = 'FRANCE_CUP';
export const FRANCE_CUP_URL = 'https://en.wikipedia.org/wiki/Coupe_de_France';

export const FRANCE_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: FRANCE_CUP_CODE,
  name: '法国杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-09',
  sources: [
    { label: '法国杯沿革、名称与赛制', url: FRANCE_CUP_URL },
    {
      label: '历届决赛、球队实体及实际决赛详情链接',
      url: 'https://en.wikipedia.org/wiki/List_of_Coupe_de_France_finals'
    },
    {
      label: 'RSSSF：历届法国杯，含战时赛事及1992取消说明',
      url: 'https://www.rsssf.org/tablesf/francuphist.html'
    },
    {
      label: '2026决赛：朗斯3-1尼斯，2026年5月22日',
      url: 'https://en.wikipedia.org/wiki/2026_Coupe_de_France_final'
    },
    {
      label: '埃维昂2016破产及后续球队身份，2013亚军暂不关联',
      url: 'https://en.wikipedia.org/wiki/Thonon_Evian_Grand_Gen%C3%A8ve_FC'
    }
  ],
  notes: [
    '1917-18至2025-26，排除取消的1991-92，共108届授冠；只关联库内28队93冠84亚共177条，不新增俱乐部、不自动关联球员。2026-12-10补入甘冈UID840两冠一亚。库外或历史身份待核名次留空，届次备注保留原始结果。',
    '法国足协FFF主办的全国主要杯赛，Coupe Charles Simon等历史名称统一建档；职业化以前及战时已正式授冠届次保留，不与法国联赛杯、超级杯或法甲合并。2026-27进行中不预录。',
    '1991-92因富里亚尼惨案取消，未授冠亚军，不建正常荣誉；摩纳哥获优胜者杯资格不等于法国杯冠军。1943-44冠军ÉF Nancy-Lorraine、亚军ÉF Reims-Champagne为联邦地区队，不归南锡或兰斯。',
    '现代里尔六冠两亚，不承接Olympique Lillois的1939亚军或SC Fives的1941亚军；现代图卢兹仅2023一冠，不承接Toulouse FC (1937)的1957冠军。FC Lyon不归现代里昂；RC Roubaix与Excelsior AC分别保留，不混入其他鲁贝球队。',
    '蒙彼利埃1929冠军、1931亚军沿用Sports Olympiques Montpelliérains队史口径。埃维昂2013亚军暂不关联库内托农埃维昂大日内瓦UID50077211，待核2016破产及后续重建合并的历史承继。',
    '1925、1943、1959、1963、1965决赛重赛各只计当届一次冠亚军；2019-20决赛因疫情延期至2020年7月24日，仍归原赛季。',
    '沿用CLUB_DOMESTIC_LEVEL_1_CUP，仅冠亚军，基础3/1.5乘法国国家系数0.85后为2.55/1.275分，页面两位小数显示2.55/1.27；不作频率、规模或冠军分摊，不推定季殿军。',
    '各届总参赛数未逐届可靠核实，暂留空；每届使用已核的实际决赛详情链接，不拼接不存在的早期赛季页面。'
  ]
};

export const FRANCE_CUP_CLUBS: SeedClub[] = [
  { uid: '855', name: '沙托鲁' },
  { uid: '840', name: '甘冈' },
  { uid: '868', name: '巴黎圣日耳曼' },
  { uid: '866', name: '马赛' },
  { uid: '828', name: '圣埃蒂安' },
  { uid: '858', name: '里尔' },
  { uid: '826', name: '摩纳哥' },
  { uid: '865', name: '里昂' },
  { uid: '85036458', name: '法国竞技' },
  { uid: '851', name: '波尔多' },
  { uid: '846', name: '南特' },
  { uid: '824', name: '欧塞尔' },
  { uid: '884', name: '雷恩' },
  { uid: '872', name: '斯特拉斯堡' },
  { uid: '862', name: '尼斯' },
  { uid: '2000282946', name: '塞特' },
  { uid: '880', name: '色当' },
  { uid: '2009', name: '索肖' },
  { uid: '859', name: '蒙彼利埃' },
  { uid: '2047', name: '兰斯' },
  { uid: '844', name: '梅斯' },
  { uid: '871', name: '朗斯' },
  { uid: '876', name: '巴斯蒂亚' },
  { uid: '856', name: '勒阿弗尔' },
  { uid: '825', name: '戛纳' },
  { uid: '886', name: '图卢兹' },
  { uid: '860', name: '尼姆' },
  { uid: '875', name: '昂热' },
  { uid: '888', name: '瓦朗谢讷' }
];

// 冠/亚，独立保留已核次数供输入预检和数据库回读。
export const FRANCE_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  甘冈: [2, 1],
  巴黎圣日耳曼: [16, 5],
  马赛: [10, 9],
  圣埃蒂安: [6, 4],
  里尔: [6, 2],
  摩纳哥: [5, 5],
  里昂: [5, 4],
  法国竞技: [5, 3],
  波尔多: [4, 6],
  南特: [4, 6],
  欧塞尔: [4, 2],
  雷恩: [3, 4],
  斯特拉斯堡: [3, 3],
  尼斯: [3, 3],
  塞特: [2, 4],
  色当: [2, 3],
  索肖: [2, 3],
  蒙彼利埃: [2, 2],
  兰斯: [2, 2],
  梅斯: [2, 1],
  朗斯: [1, 3],
  巴斯蒂亚: [1, 2],
  勒阿弗尔: [1, 1],
  戛纳: [1, 0],
  图卢兹: [1, 0],
  尼姆: [0, 3],
  昂热: [0, 2],
  瓦朗谢讷: [0, 1]
};

// 结束年与来源时名；1939旧里尔、1957旧图卢兹依据决赛表的实体链接区分。
const FINAL_ROWS: Array<[year: number, champion: string, runnerUp: string]> = [
  [1918, 'Olympique de Pantin', 'FC Lyon'],
  [1919, 'CASG Paris', 'Olympique de Pantin'],
  [1920, 'CA Paris', 'Le Havre'],
  [1921, 'Red Star', 'Olympique de Pantin'],
  [1922, 'Red Star', 'Rennes'],
  [1923, 'Red Star', 'Sète'],
  [1924, 'Marseille', 'Sète'],
  [1925, 'CASG Paris', 'FC Rouen'],
  [1926, 'Marseille', 'AS Valentigney'],
  [1927, 'Marseille', 'US Quevilly'],
  [1928, 'Red Star', 'CA Paris'],
  [1929, 'Montpellier', 'Sète'],
  [1930, 'Sète', 'RC Paris'],
  [1931, 'Club Français', 'Montpellier'],
  [1932, 'Cannes', 'RC Roubaix'],
  [1933, 'Excelsior AC', 'RC Roubaix'],
  [1934, 'Sète', 'Marseille'],
  [1935, 'Marseille', 'Rennes'],
  [1936, 'RC Paris', 'FCO Charleville'],
  [1937, 'FC Sochaux', 'Strasbourg'],
  [1938, 'Marseille', 'Metz'],
  [1939, 'RC Paris', 'Olympique Lillois'],
  [1940, 'RC Paris', 'Marseille'],
  [1941, 'Girondins de Bordeaux', 'SC Fives'],
  [1942, 'Red Star', 'Sète'],
  [1943, 'Marseille', 'Bordeaux'],
  [1944, 'ÉF Nancy-Lorraine', 'ÉF Reims-Champagne'],
  [1945, 'RC Paris', 'Lille'],
  [1946, 'Lille', 'Red Star'],
  [1947, 'Lille', 'Strasbourg'],
  [1948, 'Lille', 'Lens'],
  [1949, 'RC Paris', 'Lille'],
  [1950, 'Reims', 'RC Paris'],
  [1951, 'Strasbourg', 'Valenciennes'],
  [1952, 'Nice', 'Bordeaux'],
  [1953, 'Lille', 'FC Nancy'],
  [1954, 'Nice', 'Marseille'],
  [1955, 'Lille', 'Bordeaux'],
  [1956, 'CS Sedan', 'AS Troyes-Savinienne'],
  [1957, 'Toulouse FC (1937)', 'Angers'],
  [1958, 'Reims', 'Nîmes'],
  [1959, 'Le Havre', 'Sochaux'],
  [1960, 'Monaco', 'Saint-Étienne'],
  [1961, 'CS Sedan', 'Nîmes'],
  [1962, 'Saint-Étienne', 'FC Nancy'],
  [1963, 'Monaco', 'Lyon'],
  [1964, 'Lyon', 'Bordeaux'],
  [1965, 'Rennes', 'CS Sedan'],
  [1966, 'Strasbourg', 'Nantes'],
  [1967, 'Lyon', 'Sochaux'],
  [1968, 'Saint-Étienne', 'Bordeaux'],
  [1969, 'Marseille', 'Bordeaux'],
  [1970, 'Saint-Étienne', 'Nantes'],
  [1971, 'Rennes', 'Lyon'],
  [1972, 'Marseille', 'Bastia'],
  [1973, 'Lyon', 'Nantes'],
  [1974, 'Saint-Étienne', 'Monaco'],
  [1975, 'Saint-Étienne', 'Lens'],
  [1976, 'Marseille', 'Lyon'],
  [1977, 'Saint-Étienne', 'Reims'],
  [1978, 'Nancy', 'Nice'],
  [1979, 'Nantes', 'Auxerre'],
  [1980, 'Monaco', 'Orléans'],
  [1981, 'Bastia', 'Saint-Étienne'],
  [1982, 'Paris Saint-Germain', 'Saint-Étienne'],
  [1983, 'Paris Saint-Germain', 'Nantes'],
  [1984, 'Metz', 'Monaco'],
  [1985, 'Monaco', 'Paris Saint-Germain'],
  [1986, 'Bordeaux', 'Marseille'],
  [1987, 'Bordeaux', 'Marseille'],
  [1988, 'Metz', 'Sochaux'],
  [1989, 'Marseille', 'Monaco'],
  [1990, 'Montpellier', 'RC Paris'],
  [1991, 'Monaco', 'Marseille'],
  [1993, 'Paris Saint-Germain', 'Nantes'],
  [1994, 'Auxerre', 'Montpellier'],
  [1995, 'Paris Saint-Germain', 'Strasbourg'],
  [1996, 'Auxerre', 'Nîmes'],
  [1997, 'Nice', 'Guingamp'],
  [1998, 'Paris Saint-Germain', 'Lens'],
  [1999, 'Nantes', 'Sedan'],
  [2000, 'Nantes', 'Calais RUFC'],
  [2001, 'Strasbourg', 'Amiens'],
  [2002, 'Lorient', 'Bastia'],
  [2003, 'Auxerre', 'Paris Saint-Germain'],
  [2004, 'Paris Saint-Germain', 'LB Châteauroux'],
  [2005, 'Auxerre', 'CS Sedan'],
  [2006, 'Paris Saint-Germain', 'Marseille'],
  [2007, 'Sochaux', 'Marseille'],
  [2008, 'Lyon', 'Paris Saint-Germain'],
  [2009, 'Guingamp', 'Rennes'],
  [2010, 'Paris Saint-Germain', 'Monaco'],
  [2011, 'Lille', 'Paris Saint-Germain'],
  [2012, 'Lyon', 'US Quevilly'],
  [2013, 'Bordeaux', 'Evian Thonon Gaillard'],
  [2014, 'Guingamp', 'Rennes'],
  [2015, 'Paris Saint-Germain', 'Auxerre'],
  [2016, 'Paris Saint-Germain', 'Marseille'],
  [2017, 'Paris Saint-Germain', 'Angers'],
  [2018, 'Paris Saint-Germain', 'Les Herbiers'],
  [2019, 'Rennes', 'Paris Saint-Germain'],
  [2020, 'Paris Saint-Germain', 'Saint-Étienne'],
  [2021, 'Paris Saint-Germain', 'Monaco'],
  [2022, 'Nantes', 'Nice'],
  [2023, 'Toulouse', 'Nantes'],
  [2024, 'Paris Saint-Germain', 'Lyon'],
  [2025, 'Paris Saint-Germain', 'Reims'],
  [2026, 'Lens', 'Nice']
];

const existingAliases: Record<string, string> = {
  'LB Châteauroux': '沙托鲁',
  Guingamp: '甘冈',
  'Paris Saint-Germain': '巴黎圣日耳曼',
  Marseille: '马赛',
  'Saint-Étienne': '圣埃蒂安',
  Lille: '里尔',
  Monaco: '摩纳哥',
  Lyon: '里昂',
  'RC Paris': '法国竞技',
  Bordeaux: '波尔多',
  'Girondins de Bordeaux': '波尔多',
  Nantes: '南特',
  Auxerre: '欧塞尔',
  Rennes: '雷恩',
  Strasbourg: '斯特拉斯堡',
  Nice: '尼斯',
  Sète: '塞特',
  'CS Sedan': '色当',
  Sedan: '色当',
  'FC Sochaux': '索肖',
  Sochaux: '索肖',
  Montpellier: '蒙彼利埃',
  Reims: '兰斯',
  Metz: '梅斯',
  Lens: '朗斯',
  Bastia: '巴斯蒂亚',
  'Le Havre': '勒阿弗尔',
  Cannes: '戛纳',
  Toulouse: '图卢兹',
  Nîmes: '尼姆',
  Angers: '昂热',
  Valenciennes: '瓦朗谢讷'
};

export const FRANCE_CUP_PATCHES: SeedCompetitionPatch[] = FINAL_ROWS.map(
  ([year, champion, runnerUp]) => {
    const season = `${year - 1}-${year === 2000 ? '2000' : String(year).slice(-2)}`;
    const names = [champion, runnerUp];
    const labels = ['冠军', '亚军'];
    const placements = [
      CompetitionStandingPlacement.CHAMPION,
      CompetitionStandingPlacement.RUNNER_UP
    ];
    const missing = names.flatMap((name, index) =>
      existingAliases[name] ? [] : [`${labels[index]}${name}`]
    );
    return {
      competitionCode: FRANCE_CUP_CODE,
      name: season,
      season,
      year,
      host: null,
      quantity: null,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championGroupKey: null,
      championShare: null,
      // 108个链接均取自已核决赛总表，各年路径一致；不使用早期赛季红链。
      externalUrl: `https://en.wikipedia.org/wiki/${year}_Coupe_de_France_final`,
      remark: [
        names
          .map((name, index) => `${labels[index]}${existingAliases[name] ?? name}（时名${name}）`)
          .join('，') + '。',
        missing.length
          ? `库外或历史身份待核名次留空：${missing.join('、')}，不自动映射到现代同名球队。`
          : null,
        year === 1939 ? '亚军为Olympique Lillois，非1944年成立的现代里尔。' : null,
        year === 1941 ? '亚军为SC Fives，不自动归现代里尔。' : null,
        year === 1944 ? '冠亚军均为战时联邦地区队，不归南锡或兰斯俱乐部。' : null,
        year === 1957 ? '冠军为1937年成立的旧图卢兹，不归1970年成立的现代图卢兹。' : null,
        year === 1929 || year === 1931
          ? '蒙彼利埃沿用Sports Olympiques Montpelliérains队史口径。'
          : null,
        year === 2013
          ? '埃维昂亚军暂不关联库内托农埃维昂大日内瓦UID50077211，待核2016破产及后续重建合并的历史承继。'
          : null,
        [1925, 1943, 1959, 1963, 1965].includes(year)
          ? '决赛重赛只计本届一次冠亚军，不另建届次。'
          : null,
        year === 2020 ? '决赛因疫情延期至2020年7月24日，仍归2019-20赛季，不折半。' : null,
        year === 2026 ? '2026年5月22日决赛，朗斯3-1尼斯。' : null,
        '只录最终冠亚军，不推定季殿军；总参赛队数未逐届核实，暂留空。'
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, index) => {
        const clubName = existingAliases[name];
        return clubName
          ? [{ placement: placements[index], clubName, remark: `当届时名：${name}。` }]
          : [];
      })
    };
  }
);
