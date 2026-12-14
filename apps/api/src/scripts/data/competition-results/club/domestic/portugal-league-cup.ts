import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const PORTUGAL_LEAGUE_CUP_CODE = 'PORTUGAL_LEAGUE_CUP';
export const PORTUGAL_LEAGUE_CUP_URL = 'https://en.wikipedia.org/wiki/Ta%C3%A7a_da_Liga';

export const PORTUGAL_LEAGUE_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: PORTUGAL_LEAGUE_CUP_CODE,
  name: '葡萄牙联赛杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-14',
  sources: [
    { label: '葡萄牙联赛杯历届决赛、冠名及球队累计次数', url: PORTUGAL_LEAGUE_CUP_URL },
    {
      label: 'RSSSF：现代联赛杯19届冠亚军及1977前身单列',
      url: 'https://www.rsssf.org/tablesp/portleagcuphist.html'
    },
    {
      label: '2024-25赛制改革：前两级联赛八队淘汰赛',
      url: 'https://en.wikipedia.org/wiki/2024%E2%80%9325_Ta%C3%A7a_da_Liga'
    },
    {
      label: '2025-26赛制及吉马良斯首冠',
      url: 'https://en.wikipedia.org/wiki/2025%E2%80%9326_Ta%C3%A7a_da_Liga'
    },
    {
      label: '联赛官网：2025-26八队参赛名单',
      url: 'https://www.ligaportugal.pt/noticias/24789/os-jogos-dos-quartos-de-final-da-allianz-cup-2025-26'
    },
    {
      label: '联赛官网：2026-01-10吉马良斯2-1布拉加决赛',
      url: 'https://www.ligaportugal.pt/match/20252026/allianzcup/3/1'
    },
    {
      label: '2012决赛详情：本菲卡2-1吉尔维森特，核对RSSSF比分分歧',
      url: 'https://en.wikipedia.org/wiki/2012_Ta%C3%A7a_da_Liga_final'
    }
  ],
  notes: [
    '2007-08至2025-26共19届现代葡萄牙联赛杯，LPFP主办、现行。Carlsberg Cup、Bwin Cup、Taça CTT、Allianz Cup等冠名统一；里贝罗·多斯雷斯杯及1976-77足协杯独立，不与葡萄牙杯或超级杯合并。2026-27未完赛不录。',
    '仅关联当前11家葡萄牙俱乐部，其中9队17冠16亚共33条；2007-08冠军及2017-18亚军塞图巴尔、2016-17冠军莫雷伦斯、2014-15及2015-16亚军马里迪莫共5条库外名次留空并保留来源结果，不新增球队、不自动关联球员。',
    '国内二级杯赛及FINAL_ONLY仅冠亚军，基础2/1乘葡萄牙系数0.65后为1.3/0.65分，无频率、规模或冠军分摊，不推定季殿军。冠军不直接取得欧战资格。',
    '采用跨年赛季名称，year取赛季结束年。2024-25起为8队淘汰赛，参赛资格来自上季葡超前六及第二级别符合资格的前两队；本批2024-25、2025-26参赛数8，其余未逐届核实留空，不照抄总页旧36队格式。',
    '2011-12决赛按详情及赛事总表为本菲卡2-1吉尔维森特，RSSSF写作1-0，冠亚军一致，备注保留比分分歧。2025-26吉马良斯2026-01-10以2-1击败布拉加，赛季归档不改为另一届。',
    '吉马良斯与塞图巴尔独立，不因Vitória同名自动关联；贝伦人和法马利康暂无本赛事冠亚军。每届附决赛外链。'
  ]
};

export const PORTUGAL_LEAGUE_CUP_CLUBS: SeedClub[] = [
  { uid: '1487', name: '本菲卡' },
  { uid: '1478', name: '波尔图' },
  { uid: '1489', name: '葡萄牙体育' },
  { uid: '1474', name: '贝伦人' },
  { uid: '1488', name: '布拉加' },
  { uid: '1494', name: '吉马良斯' },
  { uid: '2383', name: '里奥阿维' },
  { uid: '2390', name: '埃斯托里尔' },
  { uid: '2386', name: '帕索斯费雷拉' },
  { uid: '1481', name: '吉尔维森特' },
  { uid: '2397', name: '法马利康' }
];

// 独立保留已核次数，供数据预检和落库回读。
export const PORTUGAL_LEAGUE_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  本菲卡: [8, 1],
  波尔图: [1, 4],
  葡萄牙体育: [4, 4],
  贝伦人: [0, 0],
  布拉加: [3, 3],
  吉马良斯: [1, 0],
  里奥阿维: [0, 1],
  埃斯托里尔: [0, 1],
  帕索斯费雷拉: [0, 1],
  吉尔维森特: [0, 1],
  法马利康: [0, 0]
};

export const PORTUGAL_LEAGUE_CUP_MISSING_CLUBS = [
  {
    sourceName: 'Vitória de Setúbal',
    names: ['塞图巴尔', '塞图巴尔胜利', 'Vitória de Setúbal', 'Vitória FC']
  },
  { sourceName: 'Moreirense', names: ['莫雷伦斯', '摩里伦斯', 'Moreirense', 'Moreirense FC'] },
  { sourceName: 'Marítimo', names: ['马里迪莫', '马里蒂莫', 'Marítimo', 'Maritimo', 'CS Marítimo'] }
];

// 赛季、来源名冠军/亚军、决赛比分与实际日期；库外实体保留来源名称。
const FINAL_ROWS: Array<[string, string, string, string, string]> = [
  ['2007-08', 'Vitória de Setúbal', 'Sporting CP', '0-0（点球3-2）', '2008-03-22'],
  ['2008-09', 'Benfica', 'Sporting CP', '1-1（点球3-2）', '2009-03-21'],
  ['2009-10', 'Benfica', 'Porto', '3-0', '2010-03-21'],
  ['2010-11', 'Benfica', 'Paços de Ferreira', '2-1', '2011-04-23'],
  ['2011-12', 'Benfica', 'Gil Vicente', '2-1', '2012-04-14'],
  ['2012-13', 'Braga', 'Porto', '1-0', '2013-04-13'],
  ['2013-14', 'Benfica', 'Rio Ave', '2-0', '2014-05-07'],
  ['2014-15', 'Benfica', 'Marítimo', '2-1', '2015-05-29'],
  ['2015-16', 'Benfica', 'Marítimo', '6-2', '2016-05-20'],
  ['2016-17', 'Moreirense', 'Braga', '1-0', '2017-01-29'],
  ['2017-18', 'Sporting CP', 'Vitória de Setúbal', '1-1（点球5-4）', '2018-01-27'],
  ['2018-19', 'Sporting CP', 'Porto', '1-1（点球3-1）', '2019-01-26'],
  ['2019-20', 'Braga', 'Porto', '1-0', '2020-01-25'],
  ['2020-21', 'Sporting CP', 'Braga', '1-0', '2021-01-23'],
  ['2021-22', 'Sporting CP', 'Benfica', '2-1', '2022-01-29'],
  ['2022-23', 'Porto', 'Sporting CP', '2-0', '2023-01-28'],
  ['2023-24', 'Braga', 'Estoril', '1-1（点球5-4）', '2024-01-27'],
  ['2024-25', 'Benfica', 'Sporting CP', '1-1（点球7-6）', '2025-01-11'],
  ['2025-26', 'Vitória de Guimarães', 'Braga', '2-1', '2026-01-10']
];

const existingAliases: Record<string, string> = {
  Benfica: '本菲卡',
  Porto: '波尔图',
  'Sporting CP': '葡萄牙体育',
  Braga: '布拉加',
  'Vitória de Guimarães': '吉马良斯',
  'Rio Ave': '里奥阿维',
  Estoril: '埃斯托里尔',
  'Paços de Ferreira': '帕索斯费雷拉',
  'Gil Vicente': '吉尔维森特'
};

export const PORTUGAL_LEAGUE_CUP_PATCHES: SeedCompetitionPatch[] = FINAL_ROWS.map(
  ([season, champion, runnerUp, score, date]) => {
    const year = Number(season.slice(0, 4)) + 1;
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
      competitionCode: PORTUGAL_LEAGUE_CUP_CODE,
      name: season,
      season,
      year,
      quantity: year >= 2025 ? 8 : null,
      host: null,
      championGroupKey: null,
      championShare: null,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      externalUrl:
        year === 2026
          ? 'https://www.ligaportugal.pt/match/20252026/allianzcup/3/1'
          : `https://en.wikipedia.org/wiki/${year}_Ta%C3%A7a_da_Liga_final`,
      remark: [
        names
          .map((name, index) => `${labels[index]}${existingAliases[name] ?? name}（来源名${name}）`)
          .join('，') + '。',
        `决赛${date}，${existingAliases[champion] ?? champion} ${score} ${existingAliases[runnerUp] ?? runnerUp}。`,
        missing.length
          ? `库外名次留空：${missing.join('、')}；不新增球队或自动承继到其他实体。`
          : null,
        year >= 2025
          ? '本届采用8队淘汰赛，资格为上季葡超前六及第二级别符合资格的前两队。'
          : '本届总参赛数未逐届核实，暂留空。',
        year === 2012
          ? 'RSSSF总表比分为1-0，与决赛详情及赛事总表2-1有分歧；采用已核决赛详情，冠亚军无分歧。'
          : null,
        '按跨年赛季归档，年份取赛季结束年；仅冠亚军，不推定季殿军，不作频率、规模或冠军分摊。'
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, index) =>
        existingAliases[name]
          ? [
              {
                placement: placements[index],
                clubName: existingAliases[name],
                remark: `联赛杯${labels[index]}；来源时名：${name}。`
              }
            ]
          : []
      )
    };
  }
);
