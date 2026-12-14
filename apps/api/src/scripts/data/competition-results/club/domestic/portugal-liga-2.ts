import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const PORTUGAL_LIGA_2_CODE = 'PORTUGAL_LIGA_2';
export const PORTUGAL_LIGA_2_URL = 'https://en.wikipedia.org/wiki/LigaPro';

export const PORTUGAL_LIGA_2_METADATA: CompetitionDataMetadata = {
  competitionCode: PORTUGAL_LIGA_2_CODE,
  name: '葡萄牙足球甲级联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-14',
  sources: [
    { label: 'Liga Portugal 2：现代赛事最终前三、参赛数及历届赛季外链', url: PORTUGAL_LIGA_2_URL },
    {
      label: '现代赛事与历史前身冠军、亚军、季军的分段汇总',
      url: 'https://en.wikipedia.org/wiki/List_of_winners_of_the_Liga_Portugal_2_and_predecessors'
    },
    {
      label: 'RSSSF：历届第二级别冠军及2019-20未授冠',
      url: 'https://www.rsssf.org/tablesp/port2champ.html'
    },
    {
      label: '2019-20取消，无冠军，国民与法鲁人仅获升级',
      url: 'https://en.wikipedia.org/wiki/2019%E2%80%9320_LigaPro'
    },
    {
      label: '2025-26最终排名：马里迪莫、维塞乌学院、托伦斯',
      url: 'https://en.wikipedia.org/wiki/2025%E2%80%9326_Liga_Portugal_2'
    },
    {
      label: 'RSSSF：2006-07最终榜，吉马良斯亚军、里奥阿维季军',
      url: 'https://www.rsssf.org/tablesp/port07.html'
    },
    {
      label: 'RSSSF：2018-19最终榜，帕索斯费雷拉、法马利康、埃斯托里尔前三',
      url: 'https://www.rsssf.org/tablesp/port2019.html'
    }
  ],
  notes: [
    '按用户确认的现代赛事范围录1990-91至2025-26，排除取消且未授冠的2019-20，共35届；2026-27未完赛不录。1934-1990旧第二级别另行整理，不自动并入现代赛事；1990改革后旧Segunda Divisão降为第三级别，不继续按二级录入。',
    '中文名葡萄牙足球甲级联赛、简称葡甲，实际为国内第二级别。Segunda Divisão de Honra、Segunda Liga、Liga de Honra、LigaPro、Liga Portugal 2及历次商业冠名统一建档。',
    '库内11家葡萄牙俱乐部中7队13冠6亚2季共21条；84条库外名次留空并保留来源结果，不新增球队、不自动关联球员。帕索斯费雷拉4/0/0、埃斯托里尔3/1/1、里奥阿维3/1/1、吉尔维森特2/0/0、贝伦人1/2/0、吉马良斯0/1/0、法马利康0/1/0。',
    '国内二级联赛及LEAGUE_TOP_THREE，基础2/0.8/0.5乘葡萄牙系数0.65后为1.3/0.52/0.325分，两位小数显示1.3/0.52/0.33；无频率、规模或冠军分摊，仅取最终联赛前三，升级附加赛不改写名次。',
    '波尔图B队2013-14亚军、2015-16冠军独立，不归波尔图一队，也不让后续球队递补。贝伦人沿用C.F. Os Belenenses历史实体，不混同B-SAD；同名旧阿马多拉之星与现代队不自动承继。',
    '2019-20虽按停赛前排名安排国民和法鲁人升级，但未授联赛冠军，不建立正常冠亚季军荣誉；不将升级视为授冠。2025-26前三均未入库，届次保留、名次留空。',
    '现代与前身合计常见埃斯托里尔7冠、里奥阿维4冠、贝伦人2冠，与本批现代3、3、1冠口径不同；历史前身本批不建赛事或补荣誉。每届附总表实际给出的赛季外链和参赛数。'
  ]
};

export const PORTUGAL_LIGA_2_CLUBS: SeedClub[] = [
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

// 冠、亚、季；独立保留已核次数，供预检及入库回读。
export const PORTUGAL_LIGA_2_EXPECTED_COUNTS: Record<string, [number, number, number]> = {
  本菲卡: [0, 0, 0],
  波尔图: [0, 0, 0],
  葡萄牙体育: [0, 0, 0],
  贝伦人: [1, 2, 0],
  布拉加: [0, 0, 0],
  吉马良斯: [0, 1, 0],
  里奥阿维: [3, 1, 1],
  埃斯托里尔: [3, 1, 1],
  帕索斯费雷拉: [4, 0, 0],
  吉尔维森特: [2, 0, 0],
  法马利康: [0, 1, 0]
};

// 赛季、来源名冠军/亚军/季军、参赛数、已读取总表内的届次链接。
const LEAGUE_ROWS: Array<[string, string, string, string, number, string]> = [
  [
    '1990-91',
    'Paços de Ferreira',
    'Estoril',
    'Torreense',
    20,
    'https://en.wikipedia.org/wiki/1990%E2%80%9391_Segunda_Divis%C3%A3o_de_Honra'
  ],
  [
    '1991-92',
    'Sporting de Espinho',
    'Belenenses',
    'Tirsense',
    18,
    'https://en.wikipedia.org/wiki/1991%E2%80%9392_Segunda_Divis%C3%A3o_de_Honra'
  ],
  [
    '1992-93',
    'Estrela da Amadora',
    'União da Madeira',
    'Vitória de Setúbal',
    18,
    'https://en.wikipedia.org/wiki/1992%E2%80%9393_Segunda_Divis%C3%A3o_de_Honra'
  ],
  [
    '1993-94',
    'Tirsense',
    'União de Leiria',
    'Chaves',
    18,
    'https://en.wikipedia.org/wiki/1993%E2%80%9394_Segunda_Divis%C3%A3o_de_Honra'
  ],
  [
    '1994-95',
    'Leça',
    'Campomaiorense',
    'Felgueiras',
    18,
    'https://en.wikipedia.org/wiki/1994%E2%80%9395_Segunda_Divis%C3%A3o_de_Honra'
  ],
  [
    '1995-96',
    'Rio Ave',
    'Vitória de Setúbal',
    'Sporting de Espinho',
    18,
    'https://en.wikipedia.org/wiki/1995%E2%80%9396_Segunda_Divis%C3%A3o_de_Honra'
  ],
  [
    '1996-97',
    'Campomaiorense',
    'Varzim',
    'Académica',
    18,
    'https://en.wikipedia.org/wiki/1996%E2%80%9397_Segunda_Divis%C3%A3o_de_Honra'
  ],
  [
    '1997-98',
    'União de Leiria',
    'Beira-Mar',
    'Alverca',
    18,
    'https://en.wikipedia.org/wiki/1997%E2%80%9398_Segunda_Divis%C3%A3o_de_Honra'
  ],
  [
    '1998-99',
    'Gil Vicente',
    'Belenenses',
    'Santa Clara',
    18,
    'https://en.wikipedia.org/wiki/1998%E2%80%9399_Segunda_Divis%C3%A3o_de_Honra'
  ],
  [
    '1999-00',
    'Paços de Ferreira',
    'Beira-Mar',
    'Desportivo das Aves',
    18,
    'https://en.wikipedia.org/wiki/1999%E2%80%932000_Segunda_Liga'
  ],
  [
    '2000-01',
    'Santa Clara',
    'Varzim',
    'Vitória de Setúbal',
    18,
    'https://en.wikipedia.org/wiki/2000%E2%80%9301_Segunda_Liga'
  ],
  [
    '2001-02',
    'Moreirense',
    'Académica',
    'Nacional',
    18,
    'https://en.wikipedia.org/wiki/2001%E2%80%9302_Segunda_Liga'
  ],
  [
    '2002-03',
    'Rio Ave',
    'Alverca',
    'Estrela da Amadora',
    18,
    'https://en.wikipedia.org/wiki/2002%E2%80%9303_Segunda_Liga'
  ],
  [
    '2003-04',
    'Estoril',
    'Vitória de Setúbal',
    'Penafiel',
    18,
    'https://en.wikipedia.org/wiki/2003%E2%80%9304_Segunda_Liga'
  ],
  [
    '2004-05',
    'Paços de Ferreira',
    'Naval 1º de Maio',
    'Estrela da Amadora',
    18,
    'https://en.wikipedia.org/wiki/2004%E2%80%9305_Segunda_Liga'
  ],
  [
    '2005-06',
    'Beira-Mar',
    'Desportivo das Aves',
    'Leixões',
    18,
    'https://en.wikipedia.org/wiki/2005%E2%80%9306_Liga_de_Honra'
  ],
  [
    '2006-07',
    'Leixões',
    'Vitória de Guimarães',
    'Rio Ave',
    16,
    'https://en.wikipedia.org/wiki/2006%E2%80%9307_Liga_de_Honra'
  ],
  [
    '2007-08',
    'Trofense',
    'Rio Ave',
    'Vizela',
    16,
    'https://en.wikipedia.org/wiki/2007%E2%80%9308_Liga_de_Honra'
  ],
  [
    '2008-09',
    'Olhanense',
    'União de Leiria',
    'Santa Clara',
    16,
    'https://en.wikipedia.org/wiki/2008%E2%80%9309_Liga_de_Honra'
  ],
  [
    '2009-10',
    'Beira-Mar',
    'Portimonense',
    'Feirense',
    16,
    'https://en.wikipedia.org/wiki/2009%E2%80%9310_Liga_de_Honra'
  ],
  [
    '2010-11',
    'Gil Vicente',
    'Feirense',
    'Trofense',
    16,
    'https://en.wikipedia.org/wiki/2010%E2%80%9311_Liga_de_Honra'
  ],
  [
    '2011-12',
    'Estoril',
    'Moreirense',
    'Desportivo das Aves',
    16,
    'https://en.wikipedia.org/wiki/2011%E2%80%9312_Liga_de_Honra'
  ],
  [
    '2012-13',
    'Belenenses',
    'Arouca',
    'Leixões',
    22,
    'https://en.wikipedia.org/wiki/2012%E2%80%9313_Segunda_Liga'
  ],
  [
    '2013-14',
    'Moreirense',
    'Porto B',
    'Penafiel',
    22,
    'https://en.wikipedia.org/wiki/2013%E2%80%9314_Segunda_Liga'
  ],
  [
    '2014-15',
    'Tondela',
    'União da Madeira',
    'Chaves',
    24,
    'https://en.wikipedia.org/wiki/2014%E2%80%9315_Segunda_Liga'
  ],
  [
    '2015-16',
    'Porto B',
    'Chaves',
    'Feirense',
    24,
    'https://en.wikipedia.org/wiki/2015%E2%80%9316_LigaPro'
  ],
  [
    '2016-17',
    'Portimonense',
    'Desportivo das Aves',
    'União da Madeira',
    22,
    'https://en.wikipedia.org/wiki/2016%E2%80%9317_LigaPro'
  ],
  [
    '2017-18',
    'Nacional',
    'Santa Clara',
    'Académico de Viseu',
    20,
    'https://en.wikipedia.org/wiki/2017%E2%80%9318_LigaPro'
  ],
  [
    '2018-19',
    'Paços de Ferreira',
    'Famalicão',
    'Estoril',
    18,
    'https://en.wikipedia.org/wiki/2018%E2%80%9319_LigaPro'
  ],
  [
    '2020-21',
    'Estoril',
    'Vizela',
    'Arouca',
    18,
    'https://en.wikipedia.org/wiki/2020%E2%80%9321_Liga_Portugal_2'
  ],
  [
    '2021-22',
    'Rio Ave',
    'Casa Pia',
    'Chaves',
    18,
    'https://en.wikipedia.org/wiki/2021%E2%80%9322_Liga_Portugal_2'
  ],
  [
    '2022-23',
    'Moreirense',
    'Farense',
    'Estrela da Amadora',
    18,
    'https://en.wikipedia.org/wiki/2022%E2%80%9323_Liga_Portugal_2'
  ],
  [
    '2023-24',
    'Santa Clara',
    'Nacional',
    'AVS',
    18,
    'https://en.wikipedia.org/wiki/2023%E2%80%9324_Liga_Portugal_2'
  ],
  [
    '2024-25',
    'Tondela',
    'Alverca',
    'Vizela',
    18,
    'https://en.wikipedia.org/wiki/2024%E2%80%9325_Liga_Portugal_2'
  ],
  [
    '2025-26',
    'Marítimo',
    'Académico de Viseu',
    'Torreense',
    18,
    'https://en.wikipedia.org/wiki/2025%E2%80%9326_Liga_Portugal_2'
  ]
];

const existingAliases: Record<string, string> = {
  'Paços de Ferreira': '帕索斯费雷拉',
  Estoril: '埃斯托里尔',
  'Rio Ave': '里奥阿维',
  'Gil Vicente': '吉尔维森特',
  Belenenses: '贝伦人',
  'Vitória de Guimarães': '吉马良斯',
  Famalicão: '法马利康'
};

export const PORTUGAL_LIGA_2_MISSING_NAMES = [
  'AVS',
  'Académica',
  'Académico de Viseu',
  'Alverca',
  'Arouca',
  'Beira-Mar',
  'Campomaiorense',
  'Casa Pia',
  'Chaves',
  'Desportivo das Aves',
  'Estrela da Amadora',
  'Farense',
  'Feirense',
  'Felgueiras',
  'Leixões',
  'Leça',
  'Marítimo',
  'Moreirense',
  'Nacional',
  'Naval 1º de Maio',
  'Olhanense',
  'Penafiel',
  'Portimonense',
  'Porto B',
  'Santa Clara',
  'Sporting de Espinho',
  'Tirsense',
  'Tondela',
  'Torreense',
  'Trofense',
  'União da Madeira',
  'União de Leiria',
  'Varzim',
  'Vitória de Setúbal',
  'Vizela'
];

export const PORTUGAL_LIGA_2_PATCHES: SeedCompetitionPatch[] = LEAGUE_ROWS.map(
  ([season, champion, runnerUp, thirdPlace, quantity, externalUrl]) => {
    const names = [champion, runnerUp, thirdPlace];
    const labels = ['冠军', '亚军', '季军'];
    const placements = [
      CompetitionStandingPlacement.CHAMPION,
      CompetitionStandingPlacement.RUNNER_UP,
      CompetitionStandingPlacement.THIRD_PLACE
    ];
    const missing = names.flatMap((name, index) =>
      existingAliases[name] ? [] : [`${labels[index]}${name}`]
    );
    return {
      competitionCode: PORTUGAL_LIGA_2_CODE,
      name: season,
      season,
      year: Number(season.slice(0, 4)) + 1,
      quantity,
      host: null,
      championGroupKey: null,
      championShare: null,
      standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
      externalUrl,
      remark: [
        names
          .map((name, index) => `${labels[index]}${existingAliases[name] ?? name}（来源名${name}）`)
          .join('，') + '。',
        missing.length
          ? `库外名次留空：${missing.join('、')}；不新增球队或自动承继到其他实体。`
          : null,
        season === '2013-14' || season === '2015-16'
          ? '波尔图B队为独立参赛队，名次不归波尔图一队，不由其后球队递补。'
          : null,
        season === '2006-07' ? 'RSSSF最终榜：吉马良斯亚军55分、里奥阿维季军53分。' : null,
        season === '2018-19'
          ? 'RSSSF最终榜：帕索斯费雷拉冠军74分、法马利康亚军69分、埃斯托里尔季军54分。'
          : null,
        '按现代全国第二级别最终联赛前三记录；升级资格和附加赛不改写排名，不作频率、规模或冠军分摊。'
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, index) =>
        existingAliases[name]
          ? [
              {
                placement: placements[index],
                clubName: existingAliases[name],
                remark: `最终联赛${labels[index]}；来源时名：${name}。`
              }
            ]
          : []
      )
    };
  }
);
