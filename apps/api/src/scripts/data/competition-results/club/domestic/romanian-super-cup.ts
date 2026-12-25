import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const ROMANIAN_SUPER_CUP_CODE = 'ROMANIAN_SUPER_CUP';
export const ROMANIAN_SUPER_CUP_URL = 'https://en.wikipedia.org/wiki/Supercupa_Rom%C3%A2niei';
export const ROMANIAN_SUPER_CUP_HISTORY_URL = 'https://www.rsssf.org/tablesr/roemsupcuphist.html';
export const ROMANIAN_SUPER_CUP_2026_URL =
  'https://ro.wikipedia.org/wiki/Supercupa_Rom%C3%A2niei_2026';

export const ROMANIAN_SUPER_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: ROMANIAN_SUPER_CUP_CODE,
  name: '罗马尼亚超级杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '罗马尼亚超级杯沿革、决赛与球队汇总', url: ROMANIAN_SUPER_CUP_URL },
    { label: 'RSSSF历届超级杯决赛及延期说明', url: ROMANIAN_SUPER_CUP_HISTORY_URL },
    { label: '2026年第28届决赛、参赛资格与赛果', url: ROMANIAN_SUPER_CUP_2026_URL },
    {
      label: 'RSSSF 2025-26赛季及2026超级杯',
      url: 'https://www.rsssf.org/tablesr/roem2026.html#sup'
    },
    {
      label: '2020届延期至2021年4月15日，不与2021届合并',
      url: 'https://en.wikipedia.org/wiki/2020_Supercupa_Rom%C3%A2niei'
    }
  ],
  notes: [
    '1994年创办，现行；截至2026共28届正式比赛。1996、1997、2000、2004、2008因双冠未赛，不自动授予超级杯；2027尚未举办不录。',
    '罗甲冠军对罗马尼亚杯冠军，双冠时由联赛亚军递补，2010年首次实际采用。每届两队、单场决胜，仅最终冠亚军FINAL_ONLY；不推定季军，不按规模或频率折减。',
    '仅关联库内12家球队24冠26亚共50条、18.5分；库外5队的4冠2亚共6个名次留空，保留逐届原名与来源，不新建球队、不自动关联球员奖杯。',
    '星队沿用已确认FM两队项目口径：1994、1995、1998、2001冠军及1999亚军归CSA；2003年后FCSB成绩归布加勒斯特星。1998-2003 AFC过渡期合并归CSA为项目约定，不代表法院判归。',
    '康斯坦察未来2019冠军及2017亚军合并至康斯坦察灯塔，加上灯塔自身2023亚军共1冠2亚；逐条保留来源名，不重复建队计分。',
    '新CS克拉约瓦大学2018亚军及2021、2026冠军归UID57111101，不归克拉约瓦大学1948；2026亚军为克卢日大学。',
    '按原超级杯届次年份归档：2001届实际于2002-03-02举行，2020届实际于2021-04-15举行，均不更名或与次届合并。2026届已于2026-07-12完赛，英文维基主表尚未更新，采用RSSSF和罗马尼亚语维基交叉记录。',
    '国内三级杯赛基础冠亚军1/0.5乘默认质量系数0.5，实际0.5/0.25分；不新增或改变计分规则。RSSSF与维基部分历史点球比分不一致，冠亚军一致，不写死争议点球比分。'
  ]
};

export const ROMANIAN_SUPER_CUP_CLUBS: SeedClub[] = [
  ['7540205', 'CFR克卢日'],
  ['57141891', 'CSA布加勒斯特星'],
  ['1513', '布加勒斯特星'],
  ['57171586', '布加勒斯特快速'],
  ['1500', '布加勒斯特迪纳摩'],
  ['57110823', '阿斯特拉'],
  ['57111101', '克拉约瓦大学'],
  ['2000104441', '康斯坦察灯塔'],
  ['57152989', '加拉茨钢铁'],
  ['57151160', '佩特罗鲁'],
  ['7542199', '乌尔济切尼'],
  ['1515', '克卢日大学']
].map(([uid, name]) => ({ uid, name, countryName: '罗马尼亚' }));

export const ROMANIAN_SUPER_CUP_EXPECTED = { editions: 28, standings: 50 };
export const ROMANIAN_SUPER_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  CFR克卢日: [4, 6],
  CSA布加勒斯特星: [4, 1],
  布加勒斯特星: [4, 5],
  布加勒斯特快速: [4, 2],
  布加勒斯特迪纳摩: [2, 4],
  阿斯特拉: [2, 0],
  克拉约瓦大学: [2, 1],
  康斯坦察灯塔: [1, 2],
  加拉茨钢铁: [1, 0],
  佩特罗鲁: [0, 2],
  乌尔济切尼: [0, 2],
  克卢日大学: [0, 1]
};
export const ROMANIAN_SUPER_CUP_EXPECTED_SCORES: Record<string, number> = Object.fromEntries(
  Object.entries(ROMANIAN_SUPER_CUP_EXPECTED_COUNTS).map(([name, [champions, runners]]) => [
    name,
    champions * 0.5 + runners * 0.25
  ])
);

// 原始冠军、亚军，已按赛果确定胜负；维基决赛表左右列是参赛资格，不是冠亚军。
const FINALS: Array<[number, string, string]> = [
  [1994, 'Steaua București', 'Gloria Bistrița'],
  [1995, 'Steaua București', 'Petrolul Ploiești'],
  [1998, 'Steaua București', 'Rapid București'],
  [1999, 'Rapid București', 'Steaua București'],
  [2001, 'Steaua București', 'Dinamo București'],
  [2002, 'Rapid București', 'Dinamo București'],
  [2003, 'Rapid București', 'Dinamo București'],
  [2005, 'Dinamo București', 'FCSB'],
  [2006, 'FCSB', 'Rapid București'],
  [2007, 'Rapid București', 'Dinamo București'],
  [2009, 'CFR Cluj', 'Unirea Urziceni'],
  [2010, 'CFR Cluj', 'Unirea Urziceni'],
  [2011, 'Oțelul Galați', 'FCSB'],
  [2012, 'Dinamo București', 'CFR Cluj'],
  [2013, 'FCSB', 'Petrolul Ploiești'],
  [2014, 'Astra Giurgiu', 'FCSB'],
  [2015, 'ASA 2013 Târgu Mureș', 'FCSB'],
  [2016, 'Astra Giurgiu', 'CFR Cluj'],
  [2017, 'FC Voluntari', 'Viitorul Constanța'],
  [2018, 'CFR Cluj', 'Universitatea Craiova'],
  [2019, 'Viitorul Constanța', 'CFR Cluj'],
  [2020, 'CFR Cluj', 'FCSB'],
  [2021, 'Universitatea Craiova', 'CFR Cluj'],
  [2022, 'Sepsi OSK Sfântu Gheorghe', 'CFR Cluj'],
  [2023, 'Sepsi OSK Sfântu Gheorghe', 'Farul Constanța'],
  [2024, 'FCSB', 'Corvinul Hunedoara'],
  [2025, 'FCSB', 'CFR Cluj'],
  [2026, 'Universitatea Craiova', 'Universitatea Cluj']
];

const SOURCE_CLUBS: Record<string, string> = {
  'CFR Cluj': 'CFR克卢日',
  FCSB: '布加勒斯特星',
  'Rapid București': '布加勒斯特快速',
  'Dinamo București': '布加勒斯特迪纳摩',
  'Astra Giurgiu': '阿斯特拉',
  'Universitatea Craiova': '克拉约瓦大学',
  'Viitorul Constanța': '康斯坦察灯塔',
  'Farul Constanța': '康斯坦察灯塔',
  'Oțelul Galați': '加拉茨钢铁',
  'Petrolul Ploiești': '佩特罗鲁',
  'Unirea Urziceni': '乌尔济切尼',
  'Universitatea Cluj': '克卢日大学'
};
const SPECIAL_NOTES: Record<number, string> = {
  1998: 'AFC过渡期按已确认项目口径归CSA，不代表法院判归该阶段荣誉。',
  1999: 'AFC过渡期星队亚军按已确认项目口径归CSA，不代表法院判归该阶段荣誉。',
  2001: '本届延期至2002-03-02实际举行，仍归2001，与2002届分别记录。AFC阶段星队冠军按项目口径归CSA。',
  2010: 'CFR克卢日获联赛和杯赛双冠，联赛亚军乌尔济切尼递补；不因参赛推定乌尔济切尼为杯赛冠军。',
  2015: 'FCSB获联赛和杯赛双冠，联赛亚军ASA 2013 Târgu Mureș递补并夺冠；库外ASA不关联库内Chinezul蒂米什瓦拉或其他同名队。',
  2017: '康斯坦察未来亚军按已确认合并口径归灯塔。',
  2018: '亚军为2013年成立的新CS克拉约瓦大学，不关联旧1948队。',
  2019: '康斯坦察未来冠军按已确认合并口径归灯塔。',
  2020: '受疫情影响延期至2021-04-15举行，CFR克卢日点球4-1胜FCSB；仍归2020，不与2021届合并。',
  2021: '冠军为新CS克拉约瓦大学，点球胜CFR克卢日；同年举行的2020届另计。',
  2026: '2026-07-12在克拉约瓦举行，新CS克拉约瓦大学1-1克卢日大学，点球5-3夺冠；双冠后由联赛亚军克卢日大学递补。英文维基主表尚未更新，按RSSSF与罗马尼亚语维基交叉核实。'
};

export const ROMANIAN_SUPER_CUP_PATCHES: SeedCompetitionPatch[] = FINALS.map(
  ([year, champion, runnerUp]) => {
    const names = [champion, runnerUp];
    const mapped = names.map((name) =>
      name === 'Steaua București' ? 'CSA布加勒斯特星' : SOURCE_CLUBS[name]
    );
    const labels = ['冠军', '亚军'];
    const placements = [
      CompetitionStandingPlacement.CHAMPION,
      CompetitionStandingPlacement.RUNNER_UP
    ];
    const missing = names.flatMap((name, index) =>
      mapped[index] ? [] : [`${labels[index]}${name}`]
    );
    return {
      competitionCode: ROMANIAN_SUPER_CUP_CODE,
      name: String(year),
      season: String(year),
      year,
      quantity: 2,
      host: year === 2026 ? '克拉约瓦' : null,
      externalUrl:
        year === 2026
          ? ROMANIAN_SUPER_CUP_2026_URL
          : `https://en.wikipedia.org/wiki/${year}_Supercupa_Rom%C3%A2niei`,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championGroupKey: null,
      championShare: null,
      remark: [
        `决赛原始记录：冠军${champion}，亚军${runnerUp}。`,
        missing.length ? `库外名次留空：${missing.join('、')}。` : null,
        SPECIAL_NOTES[year],
        `交叉来源：${ROMANIAN_SUPER_CUP_HISTORY_URL}`
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, index) =>
        mapped[index]
          ? [
              {
                placement: placements[index],
                clubName: mapped[index],
                remark: `超级杯${labels[index]}；来源名${name}。`
              }
            ]
          : []
      )
    };
  }
);
