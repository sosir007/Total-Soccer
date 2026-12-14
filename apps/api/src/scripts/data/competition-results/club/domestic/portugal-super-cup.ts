import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const PORTUGAL_SUPER_CUP_CODE = 'PORTUGAL_SUPER_CUP';
export const PORTUGAL_SUPER_CUP_URL =
  'https://en.wikipedia.org/wiki/Superta%C3%A7a_C%C3%A2ndido_de_Oliveira';

export const PORTUGAL_SUPER_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: PORTUGAL_SUPER_CUP_CODE,
  name: '葡萄牙超级杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-14',
  sources: [
    { label: '葡萄牙超级杯沿革、逐届决赛及含早期两届的累计次数', url: PORTUGAL_SUPER_CUP_URL },
    {
      label: 'RSSSF：历届赛果、延期重赛及1981起足协主办时期的独立累计',
      url: 'https://www.rsssf.org/tablesp/portsupcuphist.html'
    },
    {
      label: '博阿维斯塔官网：超级杯1979、1992、1997三冠，确认早期届次的队史统计口径',
      url: 'https://boavistafc.pt/palmares/'
    },
    {
      label: '2025届：本菲卡第10冠及赛事第47届',
      url: 'https://en.wikipedia.org/wiki/2025_Superta%C3%A7a_C%C3%A2ndido_de_Oliveira'
    },
    {
      label: '葡萄牙足协赛事入口',
      url: 'https://www.fpf.pt/pt/competicoes/futebol/masculino/supertaca',
      remark: '本次访问返回403，未作为已读取的核对来源。'
    }
  ],
  notes: [
    '按用户确认的通行队史口径录1979-2026共48届，包含1979、1980早期非足协主办两届，正常计分并注明性质；1981起足协主办。RSSSF累计只算后46届，不直接照抄其次数。2027未赛不录。',
    '当前11家葡萄牙俱乐部中8队有45冠37亚共82条；14条库外名次留空并保留来源结果，不新增球队或自动关联球员奖杯。',
    '1944帝国杯Taça Império、1964新闻界金杯Taça de Ouro da Imprensa独立，不合并本赛事；葡超、葡萄牙杯及联赛杯分别统计。',
    '1979单场，1980-2000两回合，2001起中立场单场；每届参赛数2。1984、1991、1993、1994、1995、2000重赛各只计一届，1984重赛亦为两回合。',
    '保留届次年份，不因实际比赛延期改名：1984于1985完成，1991于1992、1992于1993、1993于1994、1994于1995、1995于1996、2000于2001完成；实际日期写届次备注。',
    '国内三级杯赛及FINAL_ONLY仅冠亚军，基础1/0.5乘葡萄牙系数0.65为0.65/0.325分，两位小数显示0.65/0.33；无频率、规模或冠军分摊，不推定季殿军。',
    '双冠时杯赛亚军递补，不能由超级杯参赛反推其他赛事冠军。贝伦人使用C.F. Os Belenenses历史实体，不混同B-SAD；旧阿马多拉之星、旧阿维斯等库外历史实体不自动归新队。'
  ]
};

export const PORTUGAL_SUPER_CUP_CLUBS: SeedClub[] = [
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

// 独立保留含1979、1980两届的通行队史次数，供预检和落库回读。
export const PORTUGAL_SUPER_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  本菲卡: [10, 13],
  波尔图: [25, 10],
  葡萄牙体育: [9, 4],
  贝伦人: [0, 1],
  布拉加: [0, 4],
  吉马良斯: [1, 3],
  里奥阿维: [0, 1],
  埃斯托里尔: [0, 0],
  帕索斯费雷拉: [0, 1],
  吉尔维森特: [0, 0],
  法马利康: [0, 0]
};

// 届次年、来源名冠军/亚军；两回合和重赛不另建届次。
const FINAL_ROWS: Array<[number, string, string]> = [
  [1979, 'Boavista', 'Porto'],
  [1980, 'Benfica', 'Sporting CP'],
  [1981, 'Porto', 'Benfica'],
  [1982, 'Sporting CP', 'Braga'],
  [1983, 'Porto', 'Benfica'],
  [1984, 'Porto', 'Benfica'],
  [1985, 'Benfica', 'Porto'],
  [1986, 'Porto', 'Benfica'],
  [1987, 'Sporting CP', 'Benfica'],
  [1988, 'Vitória de Guimarães', 'Porto'],
  [1989, 'Benfica', 'Belenenses'],
  [1990, 'Porto', 'Estrela da Amadora'],
  [1991, 'Porto', 'Benfica'],
  [1992, 'Boavista', 'Porto'],
  [1993, 'Porto', 'Benfica'],
  [1994, 'Porto', 'Benfica'],
  [1995, 'Sporting CP', 'Porto'],
  [1996, 'Porto', 'Benfica'],
  [1997, 'Boavista', 'Porto'],
  [1998, 'Porto', 'Braga'],
  [1999, 'Porto', 'Beira-Mar'],
  [2000, 'Sporting CP', 'Porto'],
  [2001, 'Porto', 'Boavista'],
  [2002, 'Sporting CP', 'Leixões'],
  [2003, 'Porto', 'União de Leiria'],
  [2004, 'Porto', 'Benfica'],
  [2005, 'Benfica', 'Vitória de Setúbal'],
  [2006, 'Porto', 'Vitória de Setúbal'],
  [2007, 'Sporting CP', 'Porto'],
  [2008, 'Sporting CP', 'Porto'],
  [2009, 'Porto', 'Paços de Ferreira'],
  [2010, 'Porto', 'Benfica'],
  [2011, 'Porto', 'Vitória de Guimarães'],
  [2012, 'Porto', 'Académica de Coimbra'],
  [2013, 'Porto', 'Vitória de Guimarães'],
  [2014, 'Benfica', 'Rio Ave'],
  [2015, 'Sporting CP', 'Benfica'],
  [2016, 'Benfica', 'Braga'],
  [2017, 'Benfica', 'Vitória de Guimarães'],
  [2018, 'Porto', 'Aves'],
  [2019, 'Benfica', 'Sporting CP'],
  [2020, 'Porto', 'Benfica'],
  [2021, 'Sporting CP', 'Braga'],
  [2022, 'Porto', 'Tondela'],
  [2023, 'Benfica', 'Porto'],
  [2024, 'Porto', 'Sporting CP'],
  [2025, 'Benfica', 'Sporting CP'],
  [2026, 'Porto', 'Torreense']
];

const existingAliases: Record<string, string> = {
  Benfica: '本菲卡',
  Porto: '波尔图',
  'Sporting CP': '葡萄牙体育',
  Belenenses: '贝伦人',
  Braga: '布拉加',
  'Vitória de Guimarães': '吉马良斯',
  'Rio Ave': '里奥阿维',
  'Paços de Ferreira': '帕索斯费雷拉'
};

const specialRemarks: Record<number, string> = {
  1979: '首届为俱乐部间非足协主办比赛，博阿维斯塔2-1波尔图；按已确认的通行队史口径计入。',
  1980: '第二届仍非足协主办，本菲卡两回合总比分4-3葡萄牙体育；按已确认的通行队史口径计入。',
  1984: '原两回合总比分1-1，再以两回合重赛；波尔图重赛总比分4-0夺冠，1985-05-30完成，仍归1984届。',
  1991: '原两回合总比分2-2，1992-09-09重赛1-1，波尔图点球4-3夺冠，仍归1991届。',
  1992: '两回合总比分博阿维斯塔4-3波尔图，次回合1993-01-06完成，仍归1992届。',
  1993: '原两回合总比分1-1，1994-08-17重赛2-2，波尔图点球4-3夺冠，仍归1993届。',
  1994: '原两回合总比分1-1，1995-06-20巴黎重赛波尔图1-0夺冠，仍归1994届。',
  1995: '原两回合总比分2-2，1996-04-30巴黎重赛葡萄牙体育3-0夺冠，仍归1995届。',
  2000: '原两回合总比分1-1，2001-05-16重赛葡萄牙体育1-0夺冠，仍归2000届，与2001届分别统计。',
  2026: '2026-08-01波尔图1-0托伦斯夺冠；亚军Torreense未入库。'
};

export const PORTUGAL_SUPER_CUP_PATCHES: SeedCompetitionPatch[] = FINAL_ROWS.map(
  ([year, champion, runnerUp]) => {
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
      competitionCode: PORTUGAL_SUPER_CUP_CODE,
      name: `${year}年`,
      season: null,
      year,
      quantity: 2,
      host: null,
      championGroupKey: null,
      championShare: null,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      externalUrl: `https://en.wikipedia.org/wiki/${year}_Superta%C3%A7a_C%C3%A2ndido_de_Oliveira`,
      remark: [
        names
          .map((name, index) => `${labels[index]}${existingAliases[name] ?? name}（来源名${name}）`)
          .join('，') + '。',
        year >= 1980 && year <= 2000 ? '两回合制，按最终总结果计一次冠亚军。' : '单场决胜。',
        specialRemarks[year] ?? null,
        missing.length
          ? `库外名次留空：${missing.join('、')}；不新增球队或自动承继到其他实体。`
          : null,
        '按超级杯届次年份归档；仅冠亚军，不推定季殿军，不作频率、规模或冠军分摊。'
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, index) =>
        existingAliases[name]
          ? [
              {
                placement: placements[index],
                clubName: existingAliases[name],
                remark: `超级杯${labels[index]}；来源时名：${name}。`
              }
            ]
          : []
      )
    };
  }
);
