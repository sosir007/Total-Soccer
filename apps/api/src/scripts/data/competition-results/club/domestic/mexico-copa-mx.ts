import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const MEXICO_COPA_MX_CODE = 'MEXICO_COPA_MX';
export const MEXICO_COPA_MX_URL = 'https://en.wikipedia.org/wiki/Copa_MX';
const HISTORY_URL = 'https://www.rsssf.org/tablesm/mexcuphist.html';

export const MEXICO_COPA_MX_METADATA: CompetitionDataMetadata = {
  competitionCode: MEXICO_COPA_MX_CODE,
  name: '墨西哥杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-02',
  sources: [
    { label: '墨西哥杯沿革与职业时代历届冠亚军', url: MEXICO_COPA_MX_URL },
    { label: 'RSSSF：墨西哥杯历届冠亚军及赛季资料', url: HISTORY_URL }
  ],
  notes: [
    '统一记录1942-43至2019-20职业时代56届；Copa México、Copa Presidente、Copa MX不拆分。1932-42业余杯赛及更早前身暂不录入，停办期间不建届次。',
    '只关联库内17家俱乐部46冠、40亚共86条荣誉；未入库的15家俱乐部保留史实备注，不新建球队、不生成荣誉关联。',
    '1951-52、1971-72、1974-75按决赛小组最终前二录入；不推定季殿军或四强。1963年额外的Copa Adolfo López Mateos、Supercopa MX均不并入。',
    '2012-13至2018-19各含Apertura、Clausura两个独立杯赛，分届展示，按年度赛季周期两个官方冠军分摊；即使冠军球队未入库也计入分母。2019-20恢复单杯，决赛延至2020年完成，不拆为2020年另一届。',
    '沿用国内一级杯赛与墨西哥默认质量系数0.5：单冠周期冠军1.5分，两冠周期每冠0.75分；亚军0.75分，不参与冠军分摊。冠军次数不折减。',
    '历史莫雷利亚与库内莫雷利亚实体沿用已确认口径；Cobras de Juárez与FC Juárez是不同球队，不相互映射，不将历史坦皮科或托雷翁挂到同城其他球队。',
    '所有届次提供来源外链；1974-75、1988-89使用RSSSF历届总表，其余链接到对应赛季杯赛资料。自2020年后未举办，标记停办，不自动关联球员。'
  ]
};

export const MEXICO_COPA_MX_CLUBS: SeedClub[] = [
  { uid: '1253', name: '墨西哥美洲' },
  { uid: '1259', name: '莱昂' },
  { uid: '136007', name: '普埃布拉' },
  { uid: '1255', name: '瓜达拉哈拉' },
  { uid: '1256', name: '阿特拉斯' },
  { uid: '1254', name: '蓝十字' },
  { uid: '1258', name: '内卡萨' },
  { uid: '1257', name: '蒙特雷' },
  { uid: '104360', name: '新莱昂自治大学老虎' },
  { uid: '102356', name: '亚特兰特' },
  { uid: '102355', name: '托卢卡体育' },
  { uid: '5661084', name: '瓜达拉哈拉大学' },
  { uid: '106028', name: '莫雷利亚' },
  { uid: '1260', name: '墨西哥美洲狮' },
  { uid: '106029', name: '桑托斯拉古纳' },
  { uid: '116204', name: '帕丘卡' },
  { uid: '136021', name: '蒂华纳' }
];

const FINAL_ROWS: Array<[season: string, champion: string, runnerUp: string]> = [
  ['1942-43', '莫克特苏马', '亚特兰特'],
  ['1943-44', '皇家西班牙', '亚特兰特'],
  ['1944-45', '普埃布拉', '墨西哥美洲'],
  ['1945-46', '阿特拉斯', '亚特兰特'],
  ['1946-47', '莫克特苏马', '奥罗'],
  ['1947-48', '韦拉克鲁斯', '瓜达拉哈拉'],
  ['1948-49', '莱昂', '亚特兰特'],
  ['1949-50', '阿特拉斯', '韦拉克鲁斯'],
  ['1950-51', '亚特兰特', '瓜达拉哈拉'],
  ['1951-52', '亚特兰特', '瓜达拉哈拉'],
  ['1952-53', '普埃布拉', '莱昂'],
  ['1953-54', '墨西哥美洲', '瓜达拉哈拉'],
  ['1954-55', '墨西哥美洲', '瓜达拉哈拉'],
  ['1955-56', '托卢卡体育', '伊拉普阿托'],
  ['1956-57', '萨卡特佩克', '莱昂'],
  ['1957-58', '莱昂', '萨卡特佩克'],
  ['1958-59', '萨卡特佩克', '莱昂'],
  ['1959-60', '内卡萨', '坦皮科'],
  ['1960-61', '坦皮科', '托卢卡体育'],
  ['1961-62', '阿特拉斯', '坦皮科'],
  ['1962-63', '瓜达拉哈拉', '亚特兰特'],
  ['1963-64', '墨西哥美洲', '蒙特雷'],
  ['1964-65', '墨西哥美洲', '莫雷利亚'],
  ['1965-66', '内卡萨', '莱昂'],
  ['1966-67', '莱昂', '瓜达拉哈拉'],
  ['1967-68', '阿特拉斯', '韦拉克鲁斯'],
  ['1968-69', '蓝十字', '蒙特雷'],
  ['1969-70', '瓜达拉哈拉', '托雷翁'],
  ['1970-71', '莱昂', '萨卡特佩克'],
  ['1971-72', '莱昂', '萨卡特佩克'],
  ['1973-74', '墨西哥美洲', '蓝十字'],
  ['1974-75', '墨西哥美洲狮', '瓜达拉哈拉大学'],
  ['1975-76', '新莱昂自治大学老虎', '墨西哥美洲'],
  ['1987-88', '普埃布拉', '蓝十字'],
  ['1988-89', '托卢卡体育', '瓜达拉哈拉大学'],
  ['1989-90', '普埃布拉', '新莱昂自治大学老虎'],
  ['1990-91', '瓜达拉哈拉大学', '墨西哥美洲'],
  ['1991-92', '蒙特雷', '华雷斯眼镜蛇'],
  ['1994-95', '内卡萨', '韦拉克鲁斯'],
  ['1995-96', '新莱昂自治大学老虎', '阿特拉斯'],
  ['1996-97', '蓝十字', '内萨公牛'],
  ['2012 Apertura', '锡那罗亚多拉多斯', '克雷卡米诺斯'],
  ['2013 Clausura', '蓝十字', '亚特兰特'],
  ['2013 Apertura', '莫雷利亚', '阿特拉斯'],
  ['2014 Clausura', '新莱昂自治大学老虎', '瓦哈卡'],
  ['2014 Apertura', '桑托斯拉古纳', '普埃布拉'],
  ['2015 Clausura', '普埃布拉', '瓜达拉哈拉'],
  ['2015 Apertura', '瓜达拉哈拉', '莱昂'],
  ['2016 Clausura', '韦拉克鲁斯', '内卡萨'],
  ['2016 Apertura', '克雷塔罗', '瓜达拉哈拉'],
  ['2017 Clausura', '瓜达拉哈拉', '莫雷利亚'],
  ['2017 Apertura', '蒙特雷', '帕丘卡'],
  ['2018 Clausura', '内卡萨', '托卢卡体育'],
  ['2018 Apertura', '蓝十字', '蒙特雷'],
  ['2019 Clausura', '墨西哥美洲', '华雷斯'],
  ['2019-20', '蒙特雷', '蒂华纳']
];

function annualCycle(season: string) {
  const [yearText, stage] = season.split(' ');
  if (!stage) return season;
  const start = Number(yearText) - Number(stage === 'Clausura');
  return `${start}-${String(start + 1).slice(-2)}`;
}

function seasonUrl(season: string) {
  if (season === '1974-75' || season === '1988-89') return HISTORY_URL;
  const [yearText, stage] = season.split(' ');
  if (stage) {
    const end = Number(yearText) + Number(stage === 'Apertura');
    return `https://www.rsssf.org/tablesm/mex${end}.html#${stage === 'Apertura' ? 'copa' : 'copac'}`;
  }
  const end = Number(season.slice(0, 4)) + 1;
  const suffix = season === '1969-70' ? '6970' : end < 2000 ? String(end).slice(-2) : end;
  return `https://www.rsssf.org/tablesm/mex${suffix}.html${end >= 2000 ? '#copa' : ''}`;
}

const clubNames = new Set(MEXICO_COPA_MX_CLUBS.map((club) => club.name));
const cycleCounts = new Map<string, number>();
for (const [season] of FINAL_ROWS) {
  const cycle = annualCycle(season);
  cycleCounts.set(cycle, (cycleCounts.get(cycle) ?? 0) + 1);
}
const finalGroups = new Set(['1951-52', '1971-72', '1974-75']);

export const MEXICO_COPA_MX_PATCHES: SeedCompetitionPatch[] = FINAL_ROWS.map(
  ([season, champion, runnerUp]) => {
    const cycle = annualCycle(season);
    const share = cycleCounts.get(cycle)!;
    const standings = [
      { placement: CompetitionStandingPlacement.CHAMPION, clubName: champion },
      { placement: CompetitionStandingPlacement.RUNNER_UP, clubName: runnerUp }
    ];
    const missing = standings.filter((standing) => !clubNames.has(standing.clubName));
    return {
      competitionCode: MEXICO_COPA_MX_CODE,
      name: season,
      season,
      year: /^\d{4}-\d{2}$/.test(season)
        ? Number(season.slice(0, 4)) + 1
        : Number(season.slice(0, 4)),
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championGroupKey: share > 1 ? `${MEXICO_COPA_MX_CODE}:${cycle}` : null,
      championShare: share > 1 ? share : null,
      externalUrl: seasonUrl(season),
      remark: [
        `冠军${champion}，亚军${runnerUp}；仅录最终冠亚军。`,
        finalGroups.has(season) ? '决赛小组最终前二，并非单场决赛。' : null,
        share > 1 ? `${cycle}周期两个官方冠军，冠军分按1/2分摊，亚军分不折减。` : null,
        missing.length
          ? `未入库球队对应名次不关联：${missing.map((s) => s.clubName).join('、')}。`
          : null,
        season === '2019-20' ? '整季一届，决赛延至2020年完成，不另建2020届次。' : null
      ]
        .filter(Boolean)
        .join(' '),
      standings: standings.filter((standing) => clubNames.has(standing.clubName))
    };
  }
);
