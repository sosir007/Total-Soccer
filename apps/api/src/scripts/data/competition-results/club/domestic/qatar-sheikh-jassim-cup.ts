import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const QATAR_SHEIKH_JASSIM_CUP_CODE = 'QATAR_SHEIKH_JASSIM_CUP';
export const QATAR_SHEIKH_JASSIM_CUP_URL =
  'https://www.qfa.qa/en/competition/cup/sheikh-jassim-cup';
const historyUrl = 'https://www.rsssf.org/tablesq/qatcuphist.html';
export const QATAR_SHEIKH_JASSIM_CUP_CLUBS = [
  { uid: '102853', name: '萨德' },
  { uid: '3400801', name: '赖扬' }
];
export const QATAR_SHEIKH_JASSIM_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: QATAR_SHEIKH_JASSIM_CUP_CODE,
  name: '谢赫贾西姆杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-11',
  sources: [
    { label: '卡塔尔足协赛事沿革、赛制及42届冠军档案', url: QATAR_SHEIKH_JASSIM_CUP_URL },
    { label: 'RSSSF逐届冠军、可得决赛及1993未举办说明', url: historyUrl },
    {
      label: 'RSSSF：2015-16届决赛于2016年1月21日举行',
      url: 'https://www.rsssf.org/tablesq/qat2015.html#sup'
    }
  ],
  notes: [
    '按足协赛季标签统一录入1977-78至2019-20共42届，1993-94未举办不建届次；早期多队揭幕杯及2014-15起单场超级杯沿用同一赛事，不与埃米尔杯、卡塔尔杯或QSL杯混合。',
    'year取赛季结束年1978-2020，不表示实际比赛年；RSSSF总表通常用赛季开始年。2015-16决赛延期至2016-01-21，2016-17决赛为2016-09-12，独立赛季不合并、不折半。',
    '只关联库内萨德15冠、已确认2亚，赖扬5冠、已确认3亚，共25条；亚军是已确认数量，非完整历史总次数。21届仅取得冠军资料，亚军留空；其他21届已确认决赛双方，库外名次留空并保留原名。',
    '项目按国内三级杯赛CLUB_DOMESTIC_LEVEL_3_CUP计分，非官方等级。基础冠军1、亚军0.5乘卡塔尔默认系数0.5后为0.5/0.25分；仅冠亚军，不额外进行规模、频率或冠军分摊，不自动关联球员。',
    '足协最新历史档案为2019-20，暂无后续已核实完赛届次，不预录、不直接认定永久停办。保留CURRENT并备注长期未见举办记录，未来更新先核实恢复情况。',
    'Lekhwiya保留当时名，足协后来归Al-Duhail；2003-04冠军保留RSSSF的Al-Shabab，足协归Muaither。两者均未入库，本批不新建球队或推定实体继承。'
  ]
};

// 起始年对应足协赛季标签；null为未取得资料，不等于没有亚军。
const finals: Array<[number, string, string | null, string | null]> = [
  [1977, 'Al-Sadd', null, null],
  [1978, 'Al-Sadd', null, null],
  [1979, 'Al-Sadd', null, null],
  [1980, 'Al-Arabi', null, null],
  [1981, 'Al-Sadd', null, null],
  [1982, 'Al-Arabi', null, null],
  [1983, 'Qatar SC', null, null],
  [1984, 'Qatar SC', null, null],
  [1985, 'Al-Sadd', null, null],
  [1986, 'Al-Sadd', null, null],
  [1987, 'Qatar SC', null, null],
  [1988, 'Al-Sadd', null, null],
  [1989, 'Al-Wakra', null, null],
  [1990, 'Al-Sadd', null, null],
  [1991, 'Al-Wakra', null, null],
  [1992, 'Al-Rayyan', null, null],
  [1994, 'Al-Arabi', null, null],
  [1995, 'Qatar SC', null, null],
  [1996, 'Al-Shamal', null, null],
  [1997, 'Al-Sadd', null, null],
  [1998, 'Al-Wakra', 'Al-Ahli', '2-0'],
  [1999, 'Al-Sadd', 'Al-Taawun', '3-2'],
  [2000, 'Al-Rayyan', 'Al-Taawun', '2-0'],
  [2001, 'Al-Sadd', null, null],
  [2002, 'Al-Khor', 'Qatar SC', '1-0，加时突然死亡'],
  [2003, 'Al-Shabab', 'Al-Wakra', '2-1，加时'],
  [2004, 'Al-Wakra', 'Qatar SC', '1-1，点球3-1'],
  [2005, 'Al-Gharafa', 'Al-Ahli', '2-1'],
  [2006, 'Al-Sadd', 'Al-Rayyan', '2-0'],
  [2007, 'Al-Gharafa', 'Al-Siliya', '4-2，加时'],
  [2008, 'Al-Arabi', 'Al-Rayyan', '3-0'],
  [2009, 'Umm Salal', 'Al-Khor', '2-0'],
  [2010, 'Al-Arabi', 'Lekhwiya', '1-0'],
  [2011, 'Al-Arabi', 'Umm Salal', '3-2，加时'],
  [2012, 'Al-Rayyan', 'Al-Sadd', '1-0'],
  [2013, 'Al-Rayyan', 'Al-Khritiyat', '2-0'],
  [2014, 'Al-Sadd', 'Lekhwiya', '3-2'],
  [2015, 'Lekhwiya', 'Al-Sadd', '4-1'],
  [2016, 'Lekhwiya', 'Al-Rayyan', '2-0'],
  [2017, 'Al-Sadd', 'Al-Duhail', '4-2'],
  [2018, 'Al-Rayyan', 'Al-Duhail', '1-1，点球5-3'],
  [2019, 'Al-Sadd', 'Al-Duhail', '1-0']
];
const names: Record<string, string> = { 'Al-Sadd': '萨德', 'Al-Rayyan': '赖扬' };
const placements = [CompetitionStandingPlacement.CHAMPION, CompetitionStandingPlacement.RUNNER_UP];
const labels = ['冠军', '亚军'];

export const QATAR_SHEIKH_JASSIM_CUP_PATCHES: SeedCompetitionPatch[] = finals.map(
  ([start, champion, runner, result]) => {
    const season = `${start}-${String(start + 1).slice(-2)}`;
    return {
      competitionCode: QATAR_SHEIKH_JASSIM_CUP_CODE,
      name: season,
      season,
      year: start + 1,
      quantity: start >= 2014 ? 2 : null,
      host: '卡塔尔',
      externalUrl:
        start >= 2014 ? `https://www.rsssf.org/tablesq/qat${start}.html#sup` : historyUrl,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championGroupKey: null,
      championShare: null,
      remark: [
        `足协赛季${season}；year取赛季结束年，不表示决赛日期。`,
        start >= 2014 ? '单场超级杯阶段。' : '多队揭幕杯阶段，总参赛数未逐届核实。',
        [champion, runner]
          .map((name, i) =>
            name
              ? `${labels[i]}：${names[name] ?? name}${names[name] ? '' : '（球队未入库）'}`
              : `${labels[i]}：本轮未取得可核实资料`
          )
          .join('；'),
        result
          ? `决赛：${champion} ${result} ${runner}。`
          : '仅确认冠军，不能据此推定亚军或宣称名次完整。',
        start === 2015 ? '决赛2016-01-21；不误归2016-17。' : null,
        start === 2016 ? '决赛2016-09-12；与2015-16为不同赛季，不作同年冠军分摊。' : null,
        start === 2019 ? '决赛2019-08-17，官方归2019-20。' : null,
        '仅关联库内球队，不自动分配球员荣誉。'
      ]
        .filter(Boolean)
        .join(' '),
      standings: [champion, runner].flatMap((name, i) =>
        name && names[name]
          ? [
              {
                clubName: names[name],
                placement: placements[i],
                standingOrder: 0,
                remark: `${labels[i]}；沿用足协${season}赛季标签${result ? `；决赛${result}` : '；亚军尚未核实'}。`
              }
            ]
          : []
      )
    };
  }
);
