import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const PORTUGAL_CUP_CODE = 'PORTUGAL_CUP';
export const PORTUGAL_CUP_URL = 'https://en.wikipedia.org/wiki/Ta%C3%A7a_de_Portugal';

export const PORTUGAL_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: PORTUGAL_CUP_CODE,
  name: '葡萄牙杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-14',
  sources: [
    { label: '葡萄牙杯沿革、逐届决赛和俱乐部次数', url: PORTUGAL_CUP_URL },
    {
      label: 'RSSSF：86届葡萄牙杯冠亚军，含重赛、停办与前身单列说明',
      url: 'https://www.rsssf.org/tablesp/portcuphist.html'
    },
    {
      label: '葡萄牙足协历届冠军入口',
      url: 'https://www.fpf.pt/pt/Competi%C3%A7%C3%B5es/Futebol-Masculino/Ta%C3%A7a-de-Portugal-Placard/Vencedores',
      remark: '本次访问被站点安全系统限制，未作为已读取的核对来源。'
    }
  ],
  notes: [
    '1938-39至2025-26共86届，1946-47无可用赛期、1949-50因安排拉丁杯未举办，不创建正常荣誉。2026-27未完赛不录。',
    '仅录当前库内11家葡萄牙俱乐部，其中9队有71冠61亚共132条；40条库外冠亚军在备注保留原结果，不新增球队，不自动关联球员奖杯。',
    '1921-22至1937-38淘汰制Campeonato de Portugal前身另行统计，不合并现代杯赛次数，不并入葡超；1912-18邀请制帝国杯、1944同名纪念杯、联赛杯及超级杯独立。',
    '决赛重赛1977-78、1978-79、1989-90、1993-94、1999-00每届仍只记一次冠亚军；2019-20决赛延至2020-08-01，仍归原赛季，不折半。',
    '采用国内一级杯赛及FINAL_ONLY，基础冠亚军3/1.5乘葡萄牙系数0.65为1.95/0.975分，按现有两位小数逻辑显示1.95/0.98；不推定季殿军，不作频率、规模或冠军分摊。',
    '贝伦人使用库内C.F. Os Belenenses历史实体，不混同B-SAD；吉马良斯与塞图巴尔分别统计。历届总参赛数未逐届核实，留空；每届决赛外链取自已读取的总表。'
  ]
};

export const PORTUGAL_CUP_CLUBS: SeedClub[] = [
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
export const PORTUGAL_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  本菲卡: [26, 13],
  波尔图: [20, 14],
  葡萄牙体育: [18, 14],
  贝伦人: [3, 5],
  布拉加: [3, 5],
  吉马良斯: [1, 6],
  里奥阿维: [0, 2],
  埃斯托里尔: [0, 1],
  帕索斯费雷拉: [0, 1],
  吉尔维森特: [0, 0],
  法马利康: [0, 0]
};

// 赛季、来源时名冠军/亚军、重赛说明；不把重赛另算一届。
const FINAL_ROWS: Array<[string, string, string, string]> = [
  ['1938-39', 'Académica', 'Benfica', ''],
  ['1939-40', 'Benfica', 'Belenenses', ''],
  ['1940-41', 'Sporting CP', 'Belenenses', ''],
  ['1941-42', 'Belenenses', 'Vitória de Guimarães', ''],
  ['1942-43', 'Benfica', 'Vitória de Setúbal', ''],
  ['1943-44', 'Benfica', 'Estoril Praia', ''],
  ['1944-45', 'Sporting CP', 'Olhanense', ''],
  ['1945-46', 'Sporting CP', 'Atlético CP', ''],
  ['1947-48', 'Sporting CP', 'Belenenses', ''],
  ['1948-49', 'Benfica', 'Atlético CP', ''],
  ['1950-51', 'Benfica', 'Académica', ''],
  ['1951-52', 'Benfica', 'Sporting CP', ''],
  ['1952-53', 'Benfica', 'Porto', ''],
  ['1953-54', 'Sporting CP', 'Vitória de Setúbal', ''],
  ['1954-55', 'Benfica', 'Sporting CP', ''],
  ['1955-56', 'Porto', 'Torreense', ''],
  ['1956-57', 'Benfica', 'Sporting da Covilhã', ''],
  ['1957-58', 'Porto', 'Benfica', ''],
  ['1958-59', 'Benfica', 'Porto', ''],
  ['1959-60', 'Belenenses', 'Sporting CP', ''],
  ['1960-61', 'Leixões', 'Porto', ''],
  ['1961-62', 'Benfica', 'Vitória de Setúbal', ''],
  ['1962-63', 'Sporting CP', 'Vitória de Guimarães', ''],
  ['1963-64', 'Benfica', 'Porto', ''],
  ['1964-65', 'Vitória de Setúbal', 'Benfica', ''],
  ['1965-66', 'Braga', 'Vitória de Setúbal', ''],
  ['1966-67', 'Vitória de Setúbal', 'Académica', ''],
  ['1967-68', 'Porto', 'Vitória de Setúbal', ''],
  ['1968-69', 'Benfica', 'Académica', ''],
  ['1969-70', 'Benfica', 'Sporting CP', ''],
  ['1970-71', 'Sporting CP', 'Benfica', ''],
  ['1971-72', 'Benfica', 'Sporting CP', ''],
  ['1972-73', 'Sporting CP', 'Vitória de Setúbal', ''],
  ['1973-74', 'Sporting CP', 'Benfica', ''],
  ['1974-75', 'Boavista', 'Benfica', ''],
  ['1975-76', 'Boavista', 'Vitória de Guimarães', ''],
  ['1976-77', 'Porto', 'Braga', ''],
  ['1977-78', 'Sporting CP', 'Porto', '首次1-1，重赛葡萄牙体育2-1波尔图'],
  ['1978-79', 'Boavista', 'Sporting CP', '首次1-1，重赛博阿维斯塔1-0葡萄牙体育'],
  ['1979-80', 'Benfica', 'Porto', ''],
  ['1980-81', 'Benfica', 'Porto', ''],
  ['1981-82', 'Sporting CP', 'Braga', ''],
  ['1982-83', 'Benfica', 'Porto', ''],
  ['1983-84', 'Porto', 'Rio Ave', ''],
  ['1984-85', 'Benfica', 'Porto', ''],
  ['1985-86', 'Benfica', 'Belenenses', ''],
  ['1986-87', 'Benfica', 'Sporting CP', ''],
  ['1987-88', 'Porto', 'Vitória de Guimarães', ''],
  ['1988-89', 'Belenenses', 'Benfica', ''],
  ['1989-90', 'Estrela da Amadora', 'Farense', '首次1-1，重赛阿马多拉之星2-0法鲁人'],
  ['1990-91', 'Porto', 'Beira-Mar', ''],
  ['1991-92', 'Boavista', 'Porto', ''],
  ['1992-93', 'Benfica', 'Boavista', ''],
  ['1993-94', 'Porto', 'Sporting CP', '首次0-0，重赛波尔图加时2-1葡萄牙体育'],
  ['1994-95', 'Sporting CP', 'Marítimo', ''],
  ['1995-96', 'Benfica', 'Sporting CP', ''],
  ['1996-97', 'Boavista', 'Benfica', ''],
  ['1997-98', 'Porto', 'Braga', ''],
  ['1998-99', 'Beira-Mar', 'Campomaiorense', ''],
  ['1999-00', 'Porto', 'Sporting CP', '首次1-1，重赛波尔图2-0葡萄牙体育'],
  ['2000-01', 'Porto', 'Marítimo', ''],
  ['2001-02', 'Sporting CP', 'Leixões', ''],
  ['2002-03', 'Porto', 'União de Leiria', ''],
  ['2003-04', 'Benfica', 'Porto', ''],
  ['2004-05', 'Vitória de Setúbal', 'Benfica', ''],
  ['2005-06', 'Porto', 'Vitória de Setúbal', ''],
  ['2006-07', 'Sporting CP', 'Belenenses', ''],
  ['2007-08', 'Sporting CP', 'Porto', ''],
  ['2008-09', 'Porto', 'Paços de Ferreira', ''],
  ['2009-10', 'Porto', 'Chaves', ''],
  ['2010-11', 'Porto', 'Vitória de Guimarães', ''],
  ['2011-12', 'Académica', 'Sporting CP', ''],
  ['2012-13', 'Vitória de Guimarães', 'Benfica', ''],
  ['2013-14', 'Benfica', 'Rio Ave', ''],
  ['2014-15', 'Sporting CP', 'Braga', ''],
  ['2015-16', 'Braga', 'Porto', ''],
  ['2016-17', 'Benfica', 'Vitória de Guimarães', ''],
  ['2017-18', 'Desportivo das Aves', 'Sporting CP', ''],
  ['2018-19', 'Sporting CP', 'Porto', ''],
  ['2019-20', 'Porto', 'Benfica', ''],
  ['2020-21', 'Braga', 'Benfica', ''],
  ['2021-22', 'Porto', 'Tondela', ''],
  ['2022-23', 'Porto', 'Braga', ''],
  ['2023-24', 'Porto', 'Sporting CP', ''],
  ['2024-25', 'Sporting CP', 'Benfica', ''],
  ['2025-26', 'Torreense', 'Sporting CP', '']
];

const existingAliases: Record<string, string> = {
  Benfica: '本菲卡',
  Porto: '波尔图',
  'Sporting CP': '葡萄牙体育',
  Belenenses: '贝伦人',
  Braga: '布拉加',
  'Vitória de Guimarães': '吉马良斯',
  'Rio Ave': '里奥阿维',
  'Estoril Praia': '埃斯托里尔',
  'Paços de Ferreira': '帕索斯费雷拉',
  'Gil Vicente': '吉尔维森特',
  Famalicão: '法马利康'
};

export const PORTUGAL_CUP_PATCHES: SeedCompetitionPatch[] = FINAL_ROWS.map(
  ([season, champion, runnerUp, replayRemark]) => {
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
      competitionCode: PORTUGAL_CUP_CODE,
      name: season,
      season,
      year,
      host: null,
      quantity: null,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championGroupKey: null,
      championShare: null,
      externalUrl: `https://en.wikipedia.org/wiki/${year}_Ta%C3%A7a_de_Portugal_final`,
      remark: [
        names
          .map((name, index) => `${labels[index]}${existingAliases[name] ?? name}（来源名${name}）`)
          .join('，') + '。',
        missing.length
          ? `库外名次留空：${missing.join('、')}；不新增球队或自动承继到其他实体。`
          : null,
        replayRemark ? `${replayRemark}；重赛仍只记本届一次冠亚军。` : null,
        year === 2020 ? '决赛因疫情延期至2020年8月1日，仍归2019-20赛季。' : null,
        year === 2026 ? '托伦斯加时2-1葡萄牙体育，2026年5月24日完赛；冠军未入库。' : null,
        '仅冠亚军，不推定季殿军；历届参赛数待核，暂留空。'
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, index) =>
        existingAliases[name]
          ? [
              {
                placement: placements[index],
                clubName: existingAliases[name],
                remark: `决赛${labels[index]}；来源时名：${name}。`
              }
            ]
          : []
      )
    };
  }
);
