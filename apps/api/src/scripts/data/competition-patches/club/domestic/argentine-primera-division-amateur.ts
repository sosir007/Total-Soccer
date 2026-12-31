import type { SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';

export const ARGENTINE_AMATEUR_CODE = 'ARGENTINE_PRIMERA_DIVISION';
export const ARGENTINE_AMATEUR_VERIFIED_AT = '2026-12-31';
export const ARGENTINE_AMATEUR_DESCRIPTION =
  '阿根廷顶级足球联赛，连续保存1891起业余时代及1931起职业时代；并行协会分别建届，按同年多冠军口径分摊冠军分，亚季军不折减。';
export const ARGENTINE_AMATEUR_DATA_REMARK =
  '已补1891—1934业余时代54届、现有10队26冠20亚22季共68条；含1931—1934并行AAF业余联赛。原有职业时代缺项继续保留。' +
  '库外球队只保留原名与来源，1906 Quilmes及1913 AAF河床季军暂缓，1891共享冠军保留AFA网页差异；整体尚未完整。';

export type ArgentineAmateurResult = {
  name: string;
  year: number;
  champions: string[];
  runners: string[];
  thirds: string[];
  pendingThirds: string[];
  sourceUrl: string;
  note: string;
};

export const ARGENTINE_AMATEUR_CLUBS = [
  {
    name: '竞赛',
    uid: '93',
    sourceName: 'Racing'
  },
  {
    name: '博卡青年',
    uid: '82',
    sourceName: 'Boca Juniors'
  },
  {
    name: '飓风',
    uid: '88',
    sourceName: 'Huracán'
  },
  {
    name: '圣洛伦索',
    uid: '96',
    sourceName: 'San Lorenzo'
  },
  {
    name: '独立竞技',
    uid: '89',
    sourceName: 'Independiente'
  },
  {
    name: '河床竞技',
    uid: '94',
    sourceName: 'River Plate'
  },
  {
    name: '拉普拉塔大学生',
    uid: '85',
    sourceName: 'Estudiantes (LP)'
  },
  {
    name: '萨斯菲尔德',
    uid: '98',
    sourceName: 'Vélez Sarsfield'
  },
  {
    name: '阿根廷青年人',
    uid: '78',
    sourceName: 'Argentinos Juniors'
  },
  {
    name: '拉努斯',
    uid: '90',
    sourceName: 'Lanús'
  }
];

export const ARGENTINE_AMATEUR_EXPECTED_COUNTS: Record<string, number[]> = {
  竞赛: [9, 1, 1],
  博卡青年: [6, 3, 4],
  飓风: [4, 2, 3],
  圣洛伦索: [3, 2, 2],
  独立竞技: [2, 2, 3],
  河床竞技: [1, 5, 6],
  拉普拉塔大学生: [1, 3, 2],
  萨斯菲尔德: [0, 1, 0],
  阿根廷青年人: [0, 1, 0],
  拉努斯: [0, 0, 1]
};

export const ARGENTINE_AMATEUR_RESULTS: ArgentineAmateurResult[] = [
  {
    name: '1891',
    year: 1891,
    champions: ["St. Andrew's", 'Old Caledonians'],
    runners: [],
    thirds: ['Buenos Aires & Rosario Railway'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg1891.html',
    note: '采用RSSSF原始积分榜的共享冠军：St. Andrew’s与Old Caledonians；奖章附加赛3-1不取消共享。AFA现行网页只列St. Andrew’s，保留差异。无单列亚军，Buenos Aires & Rosario Railway为原榜第三，不按维基总表移为亚军。'
  },
  {
    name: '1893',
    year: 1893,
    champions: ['Lomas AC'],
    runners: ['Flores'],
    thirds: ['Quilmes'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg1893.html',
    note: ''
  },
  {
    name: '1894',
    year: 1894,
    champions: ['Lomas AC'],
    runners: ['Rosario AC'],
    thirds: ['Flores'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg1894.html',
    note: ''
  },
  {
    name: '1895',
    year: 1895,
    champions: ['Lomas AC'],
    runners: ['Lomas Academy'],
    thirds: ['Flores'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg1895.html',
    note: '部分比分未找到，但RSSSF最终积分和前三名次明确。'
  },
  {
    name: '1896',
    year: 1896,
    champions: ['Lomas Academy'],
    runners: ['Flores'],
    thirds: ['Lomas AC'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg1896.html',
    note: 'Lomas Academy与Lomas Athletic分别保留，不自动合并。'
  },
  {
    name: '1897',
    year: 1897,
    champions: ['Lomas AC'],
    runners: ['Lanús AC'],
    thirds: ['Belgrano AC'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg1897.html',
    note: '冠军附加赛后Lomas Athletic夺冠。Lanús Athletic与现代Club Atlético Lanús不同。'
  },
  {
    name: '1898',
    year: 1898,
    champions: ['Lomas AC'],
    runners: ['Lobos'],
    thirds: ['Belgrano AC'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg1898.html',
    note: '重赛Lomas Athletic 2-1 Lobos后授冠，作废的首场附加赛不另计。'
  },
  {
    name: '1899',
    year: 1899,
    champions: ['Belgrano AC'],
    runners: ['Lobos'],
    thirds: ['Lomas AC'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg1899.html',
    note: ''
  },
  {
    name: '1900',
    year: 1900,
    champions: ['Alumni'],
    runners: ['Lomas AC'],
    thirds: ['Belgrano AC'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg1900.html',
    note: 'Alumni当时名English High School，按同队沿革保存。'
  },
  {
    name: '1901',
    year: 1901,
    champions: ['Alumni'],
    runners: ['Belgrano AC'],
    thirds: ['Quilmes'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg1901.html',
    note: ''
  },
  {
    name: '1902',
    year: 1902,
    champions: ['Alumni'],
    runners: ['Barracas AC'],
    thirds: ['Quilmes'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg1902.html',
    note: ''
  },
  {
    name: '1903',
    year: 1903,
    champions: ['Alumni'],
    runners: ['Belgrano AC'],
    thirds: ['Barracas AC'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg1903.html',
    note: ''
  },
  {
    name: '1904',
    year: 1904,
    champions: ['Belgrano AC'],
    runners: ['Alumni'],
    thirds: ['Lomas AC'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg1904.html',
    note: ''
  },
  {
    name: '1905',
    year: 1905,
    champions: ['Alumni'],
    runners: ['Belgrano AC'],
    thirds: ['Estudiantes (BA)'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg1905.html',
    note: ''
  },
  {
    name: '1906',
    year: 1906,
    champions: ['Alumni'],
    runners: ['Lomas AC'],
    thirds: [],
    pendingThirds: ['Quilmes'],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg1906.html',
    note: 'Alumni决赛4-0 Lomas Athletic。维基总表列Quilmes第三，但RSSSF跨组汇总明确为Non official，季军暂缓。'
  },
  {
    name: '1907',
    year: 1907,
    champions: ['Alumni'],
    runners: ['Estudiantes (BA)'],
    thirds: ['San Isidro'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg1907.html',
    note: ''
  },
  {
    name: '1908',
    year: 1908,
    champions: ['Belgrano AC'],
    runners: ['Alumni'],
    thirds: ['Argentino (Q)'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg1908.html',
    note: ''
  },
  {
    name: '1909',
    year: 1909,
    champions: ['Alumni'],
    runners: ['River Plate'],
    thirds: ['Quilmes'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg1909.html',
    note: ''
  },
  {
    name: '1910',
    year: 1910,
    champions: ['Alumni'],
    runners: ['Porteño'],
    thirds: ['Belgrano AC'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg10.html',
    note: ''
  },
  {
    name: '1911',
    year: 1911,
    champions: ['Alumni'],
    runners: ['Porteño'],
    thirds: ['San Isidro'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg11.html',
    note: 'Alumni与Porteño同分后附加赛决定冠军，不按同分授共享冠军。'
  },
  {
    name: '1912 AAF',
    year: 1912,
    champions: ['Quilmes'],
    runners: ['San Isidro'],
    thirds: ['Racing'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg12.html',
    note: ''
  },
  {
    name: '1912 FAF',
    year: 1912,
    champions: ['Porteño'],
    runners: ['Independiente'],
    thirds: ['Estudiantes (LP)'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg12.html',
    note: 'Porteño经争冠附加赛获冠，Independiente亚军，不取常规榜顺序。'
  },
  {
    name: '1913 AAF',
    year: 1913,
    champions: ['Racing'],
    runners: ['San Isidro'],
    thirds: [],
    pendingThirds: ['River Plate'],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg13.html',
    note: '竞赛与San Isidro经最终决赛确定冠亚。河床第三仅见Non official跨阶段汇总，季军暂缓。'
  },
  {
    name: '1913 FAF',
    year: 1913,
    champions: ['Estudiantes (LP)'],
    runners: ['Gimnasia y Esgrima (BA)'],
    thirds: ['Argentino (Q)'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg13.html',
    note: '亚军Gimnasia y Esgrima为布宜诺斯艾利斯球队，不是拉普拉塔体操。'
  },
  {
    name: '1914 AAF',
    year: 1914,
    champions: ['Racing'],
    runners: ['Estudiantes (BA)'],
    thirds: ['Boca Juniors'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg14.html',
    note: ''
  },
  {
    name: '1914 FAF',
    year: 1914,
    champions: ['Porteño'],
    runners: ['Estudiantes (LP)'],
    thirds: ['Independiente'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg14.html',
    note: ''
  },
  {
    name: '1915',
    year: 1915,
    champions: ['Racing'],
    runners: ['San Isidro'],
    thirds: ['River Plate'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg15.html',
    note: '竞赛与San Isidro同分，通过附加赛决定冠亚军。'
  },
  {
    name: '1916',
    year: 1916,
    champions: ['Racing'],
    runners: ['Platense'],
    thirds: ['River Plate'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg16.html',
    note: ''
  },
  {
    name: '1917',
    year: 1917,
    champions: ['Racing'],
    runners: ['River Plate'],
    thirds: ['Huracán'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg17.html',
    note: ''
  },
  {
    name: '1918',
    year: 1918,
    champions: ['Racing'],
    runners: ['River Plate'],
    thirds: ['Boca Juniors'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg18.html',
    note: ''
  },
  {
    name: '1919 AAF',
    year: 1919,
    champions: ['Boca Juniors'],
    runners: ['Estudiantes (LP)'],
    thirds: ['Huracán'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg19.html',
    note: '协会分裂后的正式授冠，不采用中止前的全体球队积分榜。'
  },
  {
    name: '1919 AAmF',
    year: 1919,
    champions: ['Racing'],
    runners: ['Vélez Sarsfield'],
    thirds: ['River Plate'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg19.html',
    note: ''
  },
  {
    name: '1920 AAF',
    year: 1920,
    champions: ['Boca Juniors'],
    runners: ['Banfield', 'Huracán'],
    thirds: [],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg20.html',
    note: 'Banfield与Huracán同为31分，RSSSF逐届榜均列第二；录共享亚军，无单列季军。'
  },
  {
    name: '1920 AAmF',
    year: 1920,
    champions: ['River Plate'],
    runners: ['Racing'],
    thirds: ['San Lorenzo'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg20.html',
    note: ''
  },
  {
    name: '1921 AAF',
    year: 1921,
    champions: ['Huracán'],
    runners: ['Del Plata'],
    thirds: ['Boca Juniors'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg21.html',
    note: ''
  },
  {
    name: '1921 AAmF',
    year: 1921,
    champions: ['Racing'],
    runners: ['River Plate'],
    thirds: ['Independiente'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg21.html',
    note: ''
  },
  {
    name: '1922 AAF',
    year: 1922,
    champions: ['Huracán'],
    runners: ['Sportivo Palermo'],
    thirds: ['Boca Juniors'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg22.html',
    note: ''
  },
  {
    name: '1922 AAmF',
    year: 1922,
    champions: ['Independiente'],
    runners: ['River Plate'],
    thirds: ['San Lorenzo'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg22.html',
    note: ''
  },
  {
    name: '1923 AAF',
    year: 1923,
    champions: ['Boca Juniors'],
    runners: ['Huracán'],
    thirds: ['Sportivo Barracas'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg23.html',
    note: '博卡与飓风通过争冠附加赛确定最终冠亚军，不共享。'
  },
  {
    name: '1923 AAmF',
    year: 1923,
    champions: ['San Lorenzo'],
    runners: ['Independiente'],
    thirds: ['River Plate'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg23.html',
    note: ''
  },
  {
    name: '1924 AAF',
    year: 1924,
    champions: ['Boca Juniors'],
    runners: ['Temperley'],
    thirds: ['Dock Sud'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg24.html',
    note: ''
  },
  {
    name: '1924 AAmF',
    year: 1924,
    champions: ['San Lorenzo'],
    runners: ['Gimnasia y Esgrima (LP)'],
    thirds: ['Independiente'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg24.html',
    note: ''
  },
  {
    name: '1925 AAF',
    year: 1925,
    champions: ['Huracán'],
    runners: ['Nueva Chicago'],
    thirds: ['El Porvenir'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg25.html',
    note: '采用飓风与Nueva Chicago争冠附加赛后的授冠结果。'
  },
  {
    name: '1925 AAmF',
    year: 1925,
    champions: ['Racing'],
    runners: ['San Lorenzo'],
    thirds: ['Almagro'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg25.html',
    note: ''
  },
  {
    name: '1926 AAF',
    year: 1926,
    champions: ['Boca Juniors'],
    runners: ['Argentinos Juniors'],
    thirds: ['Huracán'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg26.html',
    note: ''
  },
  {
    name: '1926 AAmF',
    year: 1926,
    champions: ['Independiente'],
    runners: ['San Lorenzo'],
    thirds: ['Platense'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg26.html',
    note: ''
  },
  {
    name: '1927',
    year: 1927,
    champions: ['San Lorenzo'],
    runners: ['Boca Juniors'],
    thirds: ['Lanús'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg27.html',
    note: ''
  },
  {
    name: '1928',
    year: 1928,
    champions: ['Huracán'],
    runners: ['Boca Juniors'],
    thirds: ['Estudiantes (LP)'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg28.html',
    note: ''
  },
  {
    name: '1929',
    year: 1929,
    champions: ['Gimnasia y Esgrima (LP)'],
    runners: ['Boca Juniors'],
    thirds: ['River Plate'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg29.html',
    note: '拉普拉塔体操决赛2-1博卡；圣洛伦索第三名赛弃赛，河床获第三。保留所属1929赛季，决赛实际1930-02-09。'
  },
  {
    name: '1930',
    year: 1930,
    champions: ['Boca Juniors'],
    runners: ['Estudiantes (LP)'],
    thirds: ['River Plate'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg30.html',
    note: ''
  },
  {
    name: '1931 AAF',
    year: 1931,
    champions: ['Estudiantil Porteño'],
    runners: ['Almagro'],
    thirds: ['Sportivo Buenos Aires'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg31a.html',
    note: '业余赛程中止后重启，只录最终授冠届次；Estudiantil Porteño附加赛3-1胜Almagro。'
  },
  {
    name: '1932 AAF',
    year: 1932,
    champions: ['Sportivo Barracas'],
    runners: ['Barracas Central'],
    thirds: ['Colegiales'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg32a.html',
    note: 'Barracas Central与Colegiales同分，按逐届最终榜分别第二、第三。'
  },
  {
    name: '1933 AAF',
    year: 1933,
    champions: ['Dock Sud'],
    runners: ['Nueva Chicago'],
    thirds: ['Banfield'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg33a.html',
    note: ''
  },
  {
    name: '1934 AAF',
    year: 1934,
    champions: ['Estudiantil Porteño'],
    runners: ['Banfield'],
    thirds: ['Defensores de Belgrano'],
    pendingThirds: [],
    sourceUrl: 'https://www.rsssf.org/tablesa/arg34a.html',
    note: ''
  }
];

const clubNames = new Map(ARGENTINE_AMATEUR_CLUBS.map((row) => [row.sourceName, row.name]));

export function argentineAmateurChampionShare(year: number) {
  return year === 1891 ||
    (year >= 1912 && year <= 1914) ||
    (year >= 1919 && year <= 1926) ||
    (year >= 1931 && year <= 1934)
    ? 2
    : 1;
}

export const ARGENTINE_AMATEUR_PATCHES: SeedCompetitionPatch[] = ARGENTINE_AMATEUR_RESULTS.map(
  (row) => {
    const share = argentineAmateurChampionShare(row.year);
    const groups = [row.champions, row.runners, row.thirds];
    const labels = ['冠军', '亚军', '季军'];
    const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'] as const;
    const missing = groups.flatMap((names, index) =>
      names.filter((name) => !clubNames.has(name)).map((name) => labels[index] + name)
    );
    const remark = [
      '阿甲业余时代；原始名次：' +
        groups
          .map((names, index) => labels[index] + (names.join('、') || '无单列名次'))
          .join('；') +
        '。',
      row.note,
      row.pendingThirds.length
        ? '暂缓季军：' + row.pendingThirds.join('、') + '，不得据非官方跨组汇总推定。'
        : null,
      missing.length ? '库外名次留空：' + missing.join('、') + '；不自动建队。' : null,
      share > 1
        ? '本年度两项正式冠军或共享冠军，各按1/2冠军分，亚季军不折减；分母包含库外冠军。'
        : null
    ]
      .filter(Boolean)
      .join(' ');
    return {
      competitionCode: ARGENTINE_AMATEUR_CODE,
      name: row.name,
      season: row.name,
      year: row.year,
      quantity: null,
      host: null,
      externalUrl: row.sourceUrl,
      includeInStats: true,
      standingMode: 'LEAGUE_TOP_THREE',
      championShare: share > 1 ? share : null,
      championGroupKey: share > 1 ? String(row.year) : null,
      remark,
      standings: groups.flatMap((names, index) =>
        names.flatMap((name, order) =>
          clubNames.has(name)
            ? [
                {
                  clubName: clubNames.get(name)!,
                  placement: placements[index],
                  standingOrder: index + 1 + order,
                  remark: '业余联赛' + labels[index] + '；来源队名' + name + '。'
                }
              ]
            : []
        )
      )
    };
  }
);
