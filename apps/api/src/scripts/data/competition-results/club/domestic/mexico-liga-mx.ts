import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const MEXICO_LIGA_MX_CODE = 'MEXICO_LIGA_MX';
export const MEXICO_LIGA_MX_URL = 'https://en.wikipedia.org/wiki/Liga_MX';

export const MEXICO_LIGA_MX_METADATA: CompetitionDataMetadata = {
  competitionCode: MEXICO_LIGA_MX_CODE,
  name: '墨西哥超级联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-02',
  sources: [
    { label: 'Liga MX：赛事沿革及短赛季制度', url: MEXICO_LIGA_MX_URL },
    {
      label: '职业时代历届冠亚军与赛季链接',
      url: 'https://en.wikipedia.org/wiki/List_of_Mexican_football_champions'
    },
    { label: 'RSSSF：墨西哥历届冠军及亚军', url: 'https://www.rsssf.org/tablesm/mexchamp.html' },
    {
      label: '西班牙竞技与内卡萨更名沿革',
      url: 'https://en.wikipedia.org/wiki/Atl%C3%A9tico_Espa%C3%B1ol_F.C.'
    }
  ],
  notes: [
    '统一覆盖 1943-44 至 2026 Clausura 职业时代，2012 更名 Liga MX 不拆赛事；不混入 1943 年以前业余联赛。',
    '本批仅录最终冠亚军，不使用常规赛第一代替季后赛冠军，不推定季军或四强。114 届已完赛赛事保留赛季和外链，仅为库内俱乐部生成 205 条荣誉；库外名次留空并注明。',
    '2020 Clausura 中止无冠军，不建正常荣誉届次；2026 Apertura 尚未结束，不提前录入名次。',
    '1996 起按 Invierno/Verano、Apertura/Clausura 分届，2010 Bicentenario、2020/2021 Guard1anes 保留当届名称。',
    '同年度赛季周期按实际官方冠军数量分摊冠军分：1969-70 与 1970 México、1985 Prode 与 1986 México 各为两冠周期；1996-97 起通常两冠，2019-20 因闭幕赛取消仅一冠。计数不依赖冠军俱乐部是否入库。',
    '沿用国内一级联赛规则及墨西哥默认系数 0.5：完整冠军 4 分，两冠周期各 2 分；亚军 1.6 分，按既有规则不参与冠军分摊。冠军次数不折减。',
    '按用户确认的 FM 实体继承口径：塞拉亚竞技 Atlético Celaya 映射塞拉亚 UID 51008732，1995-96 亚军注明时名；西班牙竞技 Atlético Español 映射内卡萨 UID 1258，1973-74 亚军注明时名。此映射不代表所有同城俱乐部自动合并。',
    '仅新增用户指定蒂华纳 UID 136021，列表隐藏；其他未入库俱乐部不新建，不自动关联球员。'
  ]
};

export const MEXICO_LIGA_MX_CLUBS: SeedClub[] = [
  { uid: '1253', name: '墨西哥美洲' },
  { uid: '1255', name: '瓜达拉哈拉' },
  { uid: '102355', name: '托卢卡体育' },
  { uid: '1254', name: '蓝十字' },
  { uid: '1259', name: '莱昂' },
  { uid: '104360', name: '新莱昂自治大学老虎' },
  { uid: '1260', name: '墨西哥美洲狮' },
  { uid: '116204', name: '帕丘卡' },
  { uid: '106029', name: '桑托斯拉古纳' },
  { uid: '1257', name: '蒙特雷' },
  { uid: '102356', name: '亚特兰特' },
  { uid: '1256', name: '阿特拉斯' },
  { uid: '1258', name: '内卡萨' },
  { uid: '136007', name: '普埃布拉' },
  { uid: '106028', name: '莫雷利亚' },
  { uid: '5661084', name: '瓜达拉哈拉大学' },
  { uid: '51008732', name: '塞拉亚' },
  { uid: '136021', name: '蒂华纳' }
];

export const MEXICO_LIGA_MX_HISTORICAL_NAMES = new Map([
  ['塞拉亚竞技', { name: '塞拉亚', uid: '51008732', englishName: 'Atlético Celaya' }],
  ['西班牙竞技', { name: '内卡萨', uid: '1258', englishName: 'Atlético Español' }]
]);

// 保留库外球队的史实名称，但不为它们生成俱乐部或荣誉关联。
const FINAL_ROWS: Array<[season: string, champion: string, runnerUp: string]> = [
  ['1943-44', '阿斯图里亚斯', '皇家西班牙'],
  ['1944-45', '皇家西班牙', '普埃布拉'],
  ['1945-46', '韦拉克鲁斯', '亚特兰特'],
  ['1946-47', '亚特兰特', '莱昂'],
  ['1947-48', '莱昂', '奥罗'],
  ['1948-49', '莱昂', '阿特拉斯'],
  ['1949-50', '韦拉克鲁斯', '亚特兰特'],
  ['1950-51', '阿特拉斯', '亚特兰特'],
  ['1951-52', '莱昂', '瓜达拉哈拉'],
  ['1952-53', '坦皮科', '萨卡特佩克'],
  ['1953-54', '马尔特', '奥罗'],
  ['1954-55', '萨卡特佩克', '瓜达拉哈拉'],
  ['1955-56', '莱昂', '奥罗'],
  ['1956-57', '瓜达拉哈拉', '托卢卡体育'],
  ['1957-58', '萨卡特佩克', '托卢卡体育'],
  ['1958-59', '瓜达拉哈拉', '莱昂'],
  ['1959-60', '瓜达拉哈拉', '墨西哥美洲'],
  ['1960-61', '瓜达拉哈拉', '奥罗'],
  ['1961-62', '瓜达拉哈拉', '墨西哥美洲'],
  ['1962-63', '奥罗', '瓜达拉哈拉'],
  ['1963-64', '瓜达拉哈拉', '墨西哥美洲'],
  ['1964-65', '瓜达拉哈拉', '奥罗'],
  ['1965-66', '墨西哥美洲', '阿特拉斯'],
  ['1966-67', '托卢卡体育', '墨西哥美洲'],
  ['1967-68', '托卢卡体育', '墨西哥美洲狮'],
  ['1968-69', '蓝十字', '瓜达拉哈拉'],
  ['1969-70', '瓜达拉哈拉', '蓝十字'],
  ['1970 México', '蓝十字', '瓜达拉哈拉'],
  ['1970-71', '墨西哥美洲', '托卢卡体育'],
  ['1971-72', '蓝十字', '墨西哥美洲'],
  ['1972-73', '蓝十字', '莱昂'],
  ['1973-74', '蓝十字', '西班牙竞技'],
  ['1974-75', '托卢卡体育', '莱昂'],
  ['1975-76', '墨西哥美洲', '瓜达拉哈拉大学'],
  ['1976-77', '墨西哥美洲狮', '瓜达拉哈拉大学'],
  ['1977-78', '新莱昂自治大学老虎', '墨西哥美洲狮'],
  ['1978-79', '蓝十字', '墨西哥美洲狮'],
  ['1979-80', '蓝十字', '新莱昂自治大学老虎'],
  ['1980-81', '墨西哥美洲狮', '蓝十字'],
  ['1981-82', '新莱昂自治大学老虎', '亚特兰特'],
  ['1982-83', '普埃布拉', '瓜达拉哈拉'],
  ['1983-84', '墨西哥美洲', '瓜达拉哈拉'],
  ['1984-85', '墨西哥美洲', '墨西哥美洲狮'],
  ['1985 Prode', '墨西哥美洲', '坦皮科马德罗'],
  ['1986 México', '蒙特雷', '坦皮科马德罗'],
  ['1986-87', '瓜达拉哈拉', '蓝十字'],
  ['1987-88', '墨西哥美洲', '墨西哥美洲狮'],
  ['1988-89', '墨西哥美洲', '蓝十字'],
  ['1989-90', '普埃布拉', '瓜达拉哈拉大学'],
  ['1990-91', '墨西哥美洲狮', '墨西哥美洲'],
  ['1991-92', '莱昂', '普埃布拉'],
  ['1992-93', '亚特兰特', '蒙特雷'],
  ['1993-94', '特科斯', '桑托斯拉古纳'],
  ['1994-95', '内卡萨', '蓝十字'],
  ['1995-96', '内卡萨', '塞拉亚竞技'],
  ['1996 Invierno', '桑托斯拉古纳', '内卡萨'],
  ['1997 Verano', '瓜达拉哈拉', '内萨公牛'],
  ['1997 Invierno', '蓝十字', '莱昂'],
  ['1998 Verano', '托卢卡体育', '内卡萨'],
  ['1998 Invierno', '内卡萨', '瓜达拉哈拉'],
  ['1999 Verano', '托卢卡体育', '阿特拉斯'],
  ['1999 Invierno', '帕丘卡', '蓝十字'],
  ['2000 Verano', '托卢卡体育', '桑托斯拉古纳'],
  ['2000 Invierno', '莫雷利亚', '托卢卡体育'],
  ['2001 Verano', '桑托斯拉古纳', '帕丘卡'],
  ['2001 Invierno', '帕丘卡', '新莱昂自治大学老虎'],
  ['2002 Verano', '墨西哥美洲', '内卡萨'],
  ['2002 Apertura', '托卢卡体育', '莫雷利亚'],
  ['2003 Clausura', '蒙特雷', '莫雷利亚'],
  ['2003 Apertura', '帕丘卡', '新莱昂自治大学老虎'],
  ['2004 Clausura', '墨西哥美洲狮', '瓜达拉哈拉'],
  ['2004 Apertura', '墨西哥美洲狮', '蒙特雷'],
  ['2005 Clausura', '墨西哥美洲', '特科斯'],
  ['2005 Apertura', '托卢卡体育', '蒙特雷'],
  ['2006 Clausura', '帕丘卡', '圣路易斯'],
  ['2006 Apertura', '瓜达拉哈拉', '托卢卡体育'],
  ['2007 Clausura', '帕丘卡', '墨西哥美洲'],
  ['2007 Apertura', '亚特兰特', '墨西哥美洲狮'],
  ['2008 Clausura', '桑托斯拉古纳', '蓝十字'],
  ['2008 Apertura', '托卢卡体育', '蓝十字'],
  ['2009 Clausura', '墨西哥美洲狮', '帕丘卡'],
  ['2009 Apertura', '蒙特雷', '蓝十字'],
  ['2010 Bicentenario', '托卢卡体育', '桑托斯拉古纳'],
  ['2010 Apertura', '蒙特雷', '桑托斯拉古纳'],
  ['2011 Clausura', '墨西哥美洲狮', '莫雷利亚'],
  ['2011 Apertura', '新莱昂自治大学老虎', '桑托斯拉古纳'],
  ['2012 Clausura', '桑托斯拉古纳', '蒙特雷'],
  ['2012 Apertura', '蒂华纳', '托卢卡体育'],
  ['2013 Clausura', '墨西哥美洲', '蓝十字'],
  ['2013 Apertura', '莱昂', '墨西哥美洲'],
  ['2014 Clausura', '莱昂', '帕丘卡'],
  ['2014 Apertura', '墨西哥美洲', '新莱昂自治大学老虎'],
  ['2015 Clausura', '桑托斯拉古纳', '克雷塔罗'],
  ['2015 Apertura', '新莱昂自治大学老虎', '墨西哥美洲狮'],
  ['2016 Clausura', '帕丘卡', '蒙特雷'],
  ['2016 Apertura', '新莱昂自治大学老虎', '墨西哥美洲'],
  ['2017 Clausura', '瓜达拉哈拉', '新莱昂自治大学老虎'],
  ['2017 Apertura', '新莱昂自治大学老虎', '蒙特雷'],
  ['2018 Clausura', '桑托斯拉古纳', '托卢卡体育'],
  ['2018 Apertura', '墨西哥美洲', '蓝十字'],
  ['2019 Clausura', '新莱昂自治大学老虎', '莱昂'],
  ['2019 Apertura', '蒙特雷', '墨西哥美洲'],
  ['2020 Guard1anes', '莱昂', '墨西哥美洲狮'],
  ['2021 Guard1anes', '蓝十字', '桑托斯拉古纳'],
  ['2021 Apertura', '阿特拉斯', '莱昂'],
  ['2022 Clausura', '阿特拉斯', '帕丘卡'],
  ['2022 Apertura', '帕丘卡', '托卢卡体育'],
  ['2023 Clausura', '新莱昂自治大学老虎', '瓜达拉哈拉'],
  ['2023 Apertura', '墨西哥美洲', '新莱昂自治大学老虎'],
  ['2024 Clausura', '墨西哥美洲', '蓝十字'],
  ['2024 Apertura', '墨西哥美洲', '蒙特雷'],
  ['2025 Clausura', '托卢卡体育', '墨西哥美洲'],
  ['2025 Apertura', '托卢卡体育', '新莱昂自治大学老虎'],
  ['2026 Clausura', '蓝十字', '墨西哥美洲狮']
];

function annualCycle(season: string) {
  if (season === '1970 México') return '1969-70';
  if (season === '1985 Prode' || season === '1986 México') return '1985-86';
  if (/^\d{4}-\d{2}$/.test(season)) return season;
  const [yearText, stage] = season.split(' ');
  const year = Number(yearText);
  const secondHalf =
    stage === 'Verano' ||
    stage === 'Clausura' ||
    stage === 'Bicentenario' ||
    (stage === 'Guard1anes' && year === 2021);
  const start = year - Number(secondHalf);
  return `${start}-${String(start + 1).slice(-2)}`;
}

function seasonUrl(season: string) {
  const [yearText, stage] = season.split(' ');
  const year = Number(yearText);
  let title: string;
  if (!stage) {
    title = `${season.replace('-', '–')}_Mexican_Primera_División_season`;
  } else if (season === '1970 México') {
    title = '1970_Mexican_Primera_División_season';
  } else if (stage === 'Prode' || stage === 'México') {
    title = `1985–86_Mexican_Primera_División_season#Torneo_${stage}_${year}`;
  } else if ((stage === 'Invierno' && year <= 1997) || (stage === 'Verano' && year <= 1998)) {
    title = `${annualCycle(season).replace('-', '–')}_Mexican_Primera_División_season#Torneo_${stage}`;
  } else if (year < 2009 || (year === 2009 && stage === 'Clausura')) {
    title = `Primera_División_de_México_${stage}_${year}`;
  } else {
    const cycle = annualCycle(season).replace('-', '–');
    const league =
      year >= 2012 && !(year === 2012 && stage === 'Clausura')
        ? 'Liga_MX_season'
        : (year === 2010 && stage === 'Apertura') || (year === 2011 && stage === 'Clausura')
          ? 'Mexican_Primera_División'
          : 'Mexican_Primera_División_season';
    const anchor = stage === 'Guard1anes' ? `${stage}_${year}` : stage;
    title = `${cycle}_${league}#Torneo_${anchor}`;
  }
  return `https://en.wikipedia.org/wiki/${encodeURI(title)}`;
}

const clubNames = new Set(MEXICO_LIGA_MX_CLUBS.map((club) => club.name));
const cycleCounts = new Map<string, number>();
for (const [season] of FINAL_ROWS) {
  const cycle = annualCycle(season);
  cycleCounts.set(cycle, (cycleCounts.get(cycle) ?? 0) + 1);
}

export const MEXICO_LIGA_MX_PATCHES: SeedCompetitionPatch[] = FINAL_ROWS.map(
  ([season, champion, runnerUp]) => {
    const cycle = annualCycle(season);
    const share = cycleCounts.get(cycle)!;
    const standings = [
      { placement: CompetitionStandingPlacement.CHAMPION, historicalName: champion },
      { placement: CompetitionStandingPlacement.RUNNER_UP, historicalName: runnerUp }
    ].map(({ placement, historicalName }) => {
      const historical = MEXICO_LIGA_MX_HISTORICAL_NAMES.get(historicalName);
      return {
        placement,
        clubName: historical?.name ?? historicalName,
        remark: historical
          ? `时名${historicalName}（${historical.englishName}）；按已确认的历史名称映射关联。`
          : null
      };
    });
    const missing = standings.filter((standing) => !clubNames.has(standing.clubName));
    return {
      competitionCode: MEXICO_LIGA_MX_CODE,
      name: season,
      season,
      year: /^\d{4}-\d{2}$/.test(season)
        ? Number(season.slice(0, 4)) + 1
        : Number(season.slice(0, 4)),
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championGroupKey: share > 1 ? `MEXICO_LIGA_MX:${cycle}` : null,
      championShare: share > 1 ? share : null,
      externalUrl: seasonUrl(season),
      remark: [
        `冠军${champion}，亚军${runnerUp}；本批仅录最终冠亚军。`,
        share > 1
          ? `${cycle} 周期 ${share} 个官方冠军，每个冠军分按 1/${share} 分摊，亚军分不折减。`
          : null,
        missing.length
          ? `未入库球队对应名次不关联：${missing.map((s) => s.clubName).join('、')}。`
          : null,
        season === '2019 Apertura' ? '同周期 2020 Clausura 取消且未授冠军。' : null
      ]
        .filter(Boolean)
        .join(' '),
      standings: standings.filter((standing) => clubNames.has(standing.clubName))
    };
  }
);
