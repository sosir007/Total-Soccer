import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const QATAR_STARS_LEAGUE_CODE = 'QATAR_STARS_LEAGUE';
export const QATAR_STARS_LEAGUE_URL = 'https://en.wikipedia.org/wiki/Qatar_Stars_League';
export const QATAR_STARS_LEAGUE_CLUBS = [
  { uid: '102853', name: '萨德' },
  { uid: '3400801', name: '赖扬' }
];
export const QATAR_STARS_LEAGUE_METADATA: CompetitionDataMetadata = {
  competitionCode: QATAR_STARS_LEAGUE_CODE,
  name: '卡塔尔星级联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-11',
  sources: [
    { label: '赛事资料入口（本轮访问超时）', url: QATAR_STARS_LEAGUE_URL },
    { label: 'RSSSF历届冠军及非正式时期说明', url: 'https://www.rsssf.org/tablesq/qatchamp.html' },
    {
      label: 'QSL官方组织沿革：2008年成立运营机构，不是首届联赛年份',
      url: 'https://www.qsl.qa/en/qsl-history'
    },
    { label: 'QSL官方冠军历史', url: 'https://www.qsl.qa/en/league-history' },
    { label: 'RSSSF2025-26最终榜', url: 'https://www.rsssf.org/tablesq/qat2026.html' }
  ],
  notes: [
    '正式联赛1972-73至2025-26共54个赛季标签，1974-75无冠军；1963-64至1971-72非正式锦标赛不纳入，2026-27进行中不纳入。',
    '仅关联库内萨德和赖扬，不创建其他俱乐部，不给球员自动加荣誉。萨德18次正式冠军，不含1971-72非正式冠军；赖扬8次。',
    '已核RSSSF冠军索引及可用赛季表；早期未取得完整积分榜的亚季军留空，1993-94来源仅给冠亚军，不能宣称历届前三完整。逐届备注区分来源未覆盖与球队未入库。',
    '仅记录联赛最终排名，不将中途积分榜、卡塔尔杯、QSL杯或埃米尔杯成绩混入；2004-05赖扬为联赛亚军。',
    '沿用国内一级联赛及卡塔尔默认0.5国家系数，冠军4分、亚军1.6分、季军1分；无规模、频率或冠军分摊。',
    '赞助商及2008职业化不拆赛事。Al-Esteqlal为Qatar SC历史名，Al-Ittihad为Al-Gharafa历史名；Lekhwiya与Al-Duhail的2017合并关系仅保留来源，不映射到萨德或赖扬。'
  ]
};

// 正式冠军索引，自1972-73起；null为1974-75无冠军，不代表可猜测的缺失名次。
const champions: Array<string | null> = [
  'Al-Esteqlal',
  'Al-Sadd',
  null,
  'Al-Rayyan',
  'Al-Esteqlal',
  'Al-Rayyan',
  'Al-Sadd',
  'Al-Sadd',
  'Al-Sadd',
  'Al-Rayyan',
  'Al-Arabi',
  'Al-Rayyan',
  'Al-Arabi',
  'Al-Rayyan',
  'Al-Sadd',
  'Al-Sadd',
  'Al-Sadd',
  'Al-Rayyan',
  'Al-Arabi',
  'Al-Ittihad',
  'Al-Arabi',
  'Al-Arabi',
  'Al-Rayyan',
  'Al-Arabi',
  'Al-Arabi',
  'Al-Ittihad',
  'Al-Wakra',
  'Al-Sadd',
  'Al-Wakra',
  'Al-Ittihad',
  'Qatar SC',
  'Al-Sadd',
  'Al-Gharrafa',
  'Al-Sadd',
  'Al-Sadd',
  'Al-Gharrafa',
  'Al-Gharrafa',
  'Al-Gharrafa',
  'Lekhwiya',
  'Lekhwiya',
  'Al-Sadd',
  'Lekhwiya',
  'Lekhwiya',
  'Al-Rayyan',
  'Lekhwiya',
  'Al-Duhail',
  'Al-Sadd',
  'Al-Duhail',
  'Al-Sadd',
  'Al-Sadd',
  'Al-Duhail',
  'Al-Sadd',
  'Al-Sadd',
  'Al-Sadd'
];

// 仅从赛季表最终排名抄录，unknown不等于库外球队。早期无全榜时不猜测。
const podiums: Array<
  [
    year: number,
    quantity: number | null,
    champion: string,
    runner: string | null,
    third: string | null
  ]
> = [
  [1980, null, 'Al-Sadd', 'Al-Arabi', null],
  [1984, 7, 'Al-Rayyan', 'Al-Ahly', 'Al-Arabi'],
  [1985, 7, 'Al-Arabi', 'Qatar FC', 'Al-Rayyan'],
  [1992, 9, 'Al-Ittihad', 'Qatar FC', 'Al-Sadd'],
  [1994, null, 'Al-Arabi', 'Al-Rayyan', null],
  [1996, 9, 'Al-Arabi', 'Al-Rayyan', 'Al-Wakra'],
  [1997, 9, 'Al-Arabi', 'Al-Rayyan', 'Al-Ittihad'],
  [1998, 9, 'Al-Ittihad', 'Al-Rayyan', 'Al-Sadd'],
  [1999, 9, 'Al-Wakra', 'Al-Ittihad', 'Al-Sadd'],
  [2000, 9, 'Al-Sadd', 'Al-Rayyan', 'Al-Arabi'],
  [2001, 9, 'Al-Wakra', 'Al-Arabi', 'Al-Taawun'],
  [2002, 9, 'Al-Ittihad', 'Qatar SC', 'Al-Rayyan'],
  [2003, 10, 'Qatar SC', 'Al-Sadd', 'Khor'],
  [2004, 10, 'Al-Sadd', 'Qatar SC', 'Al-Arabi'],
  [2005, 10, 'Al-Gharrafa', 'Al-Rayyan', 'Khor'],
  [2006, 10, 'Al-Sadd', 'Qatar SC', 'Al-Arabi'],
  [2007, 10, 'Al-Sadd', 'Al-Gharrafa', 'Umm-Salal'],
  [2008, 10, 'Al-Gharrafa', 'Al-Sadd', 'Umm-Salal'],
  [2009, 10, 'Al-Gharrafa', 'Al-Sadd', 'Al-Rayyan'],
  [2010, 12, 'Al-Gharrafa', 'Al-Sadd', 'Al-Arabi'],
  [2011, 12, 'Lekhwiya', 'Al-Gharrafa', 'Al-Rayyan'],
  [2012, 12, 'Lekhwiya', 'Al-Jaish', 'Al-Rayyan'],
  [2013, 12, 'Al-Sadd', 'Lekhwiya', 'Al-Jaish'],
  [2014, 14, 'Lekhwiya', 'Al-Jaish', 'Al-Sadd'],
  [2015, 14, 'Lekhwiya', 'Al-Sadd', 'Al-Jaish'],
  [2016, 14, 'Al-Rayyan', 'Al-Jaish', 'Al-Sadd'],
  [2017, 14, 'Lekhwiya', 'Al-Sadd', 'Al-Rayyan'],
  [2018, 12, 'Al-Duhail', 'Al-Sadd', 'Al-Rayyan'],
  [2019, 12, 'Al-Sadd', 'Al-Duhail', 'Al-Siliya'],
  [2020, 12, 'Al-Duhail', 'Al-Rayyan', 'Al-Sadd'],
  [2021, 12, 'Al-Sadd', 'Al-Duhail', 'Al-Rayyan'],
  [2022, 12, 'Al-Sadd', 'Al-Duhail', 'Al-Wakra'],
  [2023, 12, 'Al-Duhail', 'Al-Arabi', 'Al-Sadd'],
  [2024, 12, 'Al-Sadd', 'Al-Rayyan', 'Al-Gharrafa'],
  [2025, 12, 'Al-Sadd', 'Al-Duhail', 'Al-Gharrafa'],
  [2026, 12, 'Al-Sadd', 'Shamal', 'Al-Rayyan']
];

function sourceFor(year: number) {
  return `https://www.rsssf.org/tablesq/qat${year >= 2010 ? year : String(year).slice(-2)}.html`;
}
const placements = [
  CompetitionStandingPlacement.CHAMPION,
  CompetitionStandingPlacement.RUNNER_UP,
  CompetitionStandingPlacement.THIRD_PLACE
];
const labels = ['冠军', '亚军', '季军'];
const clubNames: Record<string, string> = { 'Al-Sadd': '萨德', 'Al-Rayyan': '赖扬' };

export const QATAR_STARS_LEAGUE_PATCHES: SeedCompetitionPatch[] = champions.map(
  (champion, index) => {
    const year = 1973 + index;
    const season = `${year - 1}-${String(year).slice(-2)}`;
    const podium = podiums.find((row) => row[0] === year);
    if (podium && podium[2] !== champion) throw new Error(`冠军索引冲突：${season}`);
    const names = podium ? (podium.slice(2) as Array<string | null>) : [champion, null, null];
    const canceled = year === 1975;
    return {
      competitionCode: QATAR_STARS_LEAGUE_CODE,
      name: season,
      season,
      year,
      quantity: podium?.[1] ?? null,
      host: '卡塔尔，主客场联赛',
      externalUrl: podium ? sourceFor(year) : 'https://www.rsssf.org/tablesq/qatchamp.html',
      standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
      championGroupKey: null,
      championShare: null,
      remark: canceled
        ? 'RSSSF冠军索引记本赛季无冠军；不录任何名次，不计分。'
        : [
            names
              .map((name, i) =>
                name
                  ? `${labels[i]}：${clubNames[name] ?? name}${clubNames[name] ? '' : '（球队未入库）'}`
                  : `${labels[i]}：本轮未取得可核实资料`
              )
              .join('；'),
            !podium ? '本届仅确认冠军，未取得最终全榜，不代表本届没有亚军或季军。' : null,
            podium && (names[1] === null || names[2] === null)
              ? '来源名次不完整，未确认位置留空。'
              : null,
            year === 1980 ? '冠军经争冠附加赛1-0阿拉比确定。' : null,
            year === 2005 ? '赖扬为联赛亚军，不混入埃米尔杯冠军。' : null,
            '仅关联库内球队；不向球员自动分配荣誉。'
          ]
            .filter(Boolean)
            .join(' '),
      standings: canceled
        ? []
        : names.flatMap((name, i) =>
            name && clubNames[name]
              ? [
                  {
                    placement: placements[i],
                    clubName: clubNames[name],
                    remark: `最终联赛${labels[i]}；来源：${podium ? sourceFor(year) : 'https://www.rsssf.org/tablesq/qatchamp.html'}`
                  }
                ]
              : []
          )
    };
  }
);
