import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const PORTUGAL_PRIMEIRA_LIGA_CODE = 'PORTUGAL_PRIMEIRA_LIGA';
export const PORTUGAL_PRIMEIRA_LIGA_URL = 'https://en.wikipedia.org/wiki/Primeira_Liga';

export const PORTUGAL_PRIMEIRA_LIGA_METADATA: CompetitionDataMetadata = {
  competitionCode: PORTUGAL_PRIMEIRA_LIGA_CODE,
  name: '葡萄牙足球超级联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-14',
  sources: [
    { label: '葡超历届前三名、规模及赛季链接', url: PORTUGAL_PRIMEIRA_LIGA_URL },
    { label: 'RSSSF：葡萄牙历届冠军及亚军', url: 'https://www.rsssf.org/tablesp/portchamp.html' },
    {
      label: 'RSSSF：1944-45最终榜，葡萄牙体育第二、贝伦人第三',
      url: 'https://www.rsssf.org/tablesp/porthist194445.html'
    },
    {
      label: 'Wiki Sporting：1944-45赛季叙述及最终榜交叉核对',
      url: 'https://www.wikisporting.com/index.php?title=1944/45'
    },
    {
      label: '本菲卡官方博物馆：1944-45冠军，领先两队各三分',
      url: 'https://www.slbenfica.pt/pt-pt/instalacoes/museu-benfica/ecras-interactivos/area-06/1944-45'
    }
  ],
  notes: [
    '1934-35至2025-26共92届。仅关联当前库内11家葡萄牙俱乐部，其中7队有前三荣誉：91冠87亚84季，共262条；其余库外名次留空并保留来源。2026-27进行中不录。',
    '1934-35至1937-38试办联赛沿用现行联赛累计口径；1921-22至1937-38淘汰制Campeonato de Portugal独立，不并入葡超。历史名称、商业冠名统一建档。',
    '1944-45采用RSSSF最终榜及Wiki Sporting叙述和榜单一致的葡萄牙体育亚军、贝伦人季军。维基汇总及部分单季积分表顺序相反，保留来源分歧，不凭同分或现代排序规则推断。',
    '贝伦人沿用库内C.F. Os Belenenses历史实体，不与2018年分离后的B-SAD混同；吉马良斯不与塞图巴尔混同。未新增博阿维斯塔等库外球队，不自动关联球员奖杯。',
    '按国内一级联赛，基础冠亚季8/3.2/2乘葡萄牙系数0.65后为5.2/2.08/1.3分；每赛季单冠，不作频率、规模或冠军分摊。'
  ]
};

export const PORTUGAL_PRIMEIRA_LIGA_CLUBS: SeedClub[] = [
  { uid: '1487', name: '本菲卡' },
  { uid: '1478', name: '波尔图' },
  { uid: '1489', name: '葡萄牙体育' },
  { uid: '1474', name: '贝伦人' },
  { uid: '1488', name: '布拉加' },
  { uid: '2386', name: '帕索斯费雷拉' },
  { uid: '1494', name: '吉马良斯' },
  { uid: '1481', name: '吉尔维森特' },
  { uid: '2390', name: '埃斯托里尔' },
  { uid: '2397', name: '法马利康' },
  { uid: '2383', name: '里奥阿维' }
];

// 独立于逐年表保留预期次数；1944-45已按交叉核对后的次序修正。
export const PORTUGAL_PRIMEIRA_LIGA_EXPECTED_COUNTS: Record<string, [number, number, number]> = {
  本菲卡: [38, 31, 18],
  波尔图: [31, 29, 15],
  葡萄牙体育: [21, 23, 29],
  贝伦人: [1, 3, 14],
  布拉加: [0, 1, 3],
  帕索斯费雷拉: [0, 0, 1],
  吉马良斯: [0, 0, 4],
  吉尔维森特: [0, 0, 0],
  埃斯托里尔: [0, 0, 0],
  法马利康: [0, 0, 0],
  里奥阿维: [0, 0, 0]
};

const PODIUM_ROWS: Array<[string, string, string, string, number]> = [
  ['1934-35', '波尔图', '葡萄牙体育', '本菲卡', 8],
  ['1935-36', '本菲卡', '波尔图', '葡萄牙体育', 8],
  ['1936-37', '本菲卡', '贝伦人', '葡萄牙体育', 8],
  ['1937-38', '本菲卡', '波尔图', '葡萄牙体育', 8],
  ['1938-39', '波尔图', '葡萄牙体育', '本菲卡', 8],
  ['1939-40', '波尔图', '葡萄牙体育', '贝伦人', 10],
  ['1940-41', '葡萄牙体育', '波尔图', '贝伦人', 8],
  ['1941-42', '本菲卡', '葡萄牙体育', '贝伦人', 12],
  ['1942-43', '本菲卡', '葡萄牙体育', '贝伦人', 10],
  ['1943-44', '葡萄牙体育', '本菲卡', '葡萄牙竞技', 10],
  ['1944-45', '本菲卡', '葡萄牙体育', '贝伦人', 10],
  ['1945-46', '贝伦人', '本菲卡', '葡萄牙体育', 12],
  ['1946-47', '葡萄牙体育', '本菲卡', '波尔图', 14],
  ['1947-48', '葡萄牙体育', '本菲卡', '贝伦人', 14],
  ['1948-49', '葡萄牙体育', '本菲卡', '贝伦人', 14],
  ['1949-50', '本菲卡', '葡萄牙体育', '葡萄牙竞技', 14],
  ['1950-51', '葡萄牙体育', '波尔图', '本菲卡', 14],
  ['1951-52', '葡萄牙体育', '本菲卡', '波尔图', 14],
  ['1952-53', '葡萄牙体育', '本菲卡', '贝伦人', 14],
  ['1953-54', '葡萄牙体育', '波尔图', '本菲卡', 14],
  ['1954-55', '本菲卡', '贝伦人', '葡萄牙体育', 14],
  ['1955-56', '波尔图', '本菲卡', '贝伦人', 14],
  ['1956-57', '本菲卡', '波尔图', '贝伦人', 14],
  ['1957-58', '葡萄牙体育', '波尔图', '本菲卡', 14],
  ['1958-59', '波尔图', '本菲卡', '贝伦人', 14],
  ['1959-60', '本菲卡', '葡萄牙体育', '贝伦人', 14],
  ['1960-61', '本菲卡', '葡萄牙体育', '波尔图', 14],
  ['1961-62', '葡萄牙体育', '波尔图', '本菲卡', 14],
  ['1962-63', '本菲卡', '波尔图', '葡萄牙体育', 14],
  ['1963-64', '本菲卡', '波尔图', '葡萄牙体育', 14],
  ['1964-65', '本菲卡', '波尔图', '巴雷鲁CUF', 14],
  ['1965-66', '葡萄牙体育', '本菲卡', '波尔图', 14],
  ['1966-67', '本菲卡', '科英布拉大学', '波尔图', 14],
  ['1967-68', '本菲卡', '葡萄牙体育', '波尔图', 14],
  ['1968-69', '本菲卡', '波尔图', '吉马良斯', 14],
  ['1969-70', '葡萄牙体育', '本菲卡', '塞图巴尔', 14],
  ['1970-71', '本菲卡', '葡萄牙体育', '波尔图', 14],
  ['1971-72', '本菲卡', '塞图巴尔', '葡萄牙体育', 16],
  ['1972-73', '本菲卡', '贝伦人', '塞图巴尔', 16],
  ['1973-74', '葡萄牙体育', '本菲卡', '塞图巴尔', 16],
  ['1974-75', '本菲卡', '波尔图', '葡萄牙体育', 16],
  ['1975-76', '本菲卡', '博阿维斯塔', '贝伦人', 16],
  ['1976-77', '本菲卡', '葡萄牙体育', '波尔图', 16],
  ['1977-78', '波尔图', '本菲卡', '葡萄牙体育', 16],
  ['1978-79', '波尔图', '本菲卡', '葡萄牙体育', 16],
  ['1979-80', '葡萄牙体育', '波尔图', '本菲卡', 16],
  ['1980-81', '本菲卡', '波尔图', '葡萄牙体育', 16],
  ['1981-82', '葡萄牙体育', '本菲卡', '波尔图', 16],
  ['1982-83', '本菲卡', '波尔图', '葡萄牙体育', 16],
  ['1983-84', '本菲卡', '波尔图', '葡萄牙体育', 16],
  ['1984-85', '波尔图', '葡萄牙体育', '本菲卡', 16],
  ['1985-86', '波尔图', '本菲卡', '葡萄牙体育', 16],
  ['1986-87', '本菲卡', '波尔图', '吉马良斯', 16],
  ['1987-88', '波尔图', '本菲卡', '贝伦人', 20],
  ['1988-89', '本菲卡', '波尔图', '博阿维斯塔', 20],
  ['1989-90', '波尔图', '本菲卡', '葡萄牙体育', 18],
  ['1990-91', '本菲卡', '波尔图', '葡萄牙体育', 20],
  ['1991-92', '波尔图', '本菲卡', '博阿维斯塔', 18],
  ['1992-93', '波尔图', '本菲卡', '葡萄牙体育', 18],
  ['1993-94', '本菲卡', '波尔图', '葡萄牙体育', 18],
  ['1994-95', '波尔图', '葡萄牙体育', '本菲卡', 18],
  ['1995-96', '波尔图', '本菲卡', '葡萄牙体育', 18],
  ['1996-97', '波尔图', '葡萄牙体育', '本菲卡', 18],
  ['1997-98', '波尔图', '本菲卡', '吉马良斯', 18],
  ['1998-99', '波尔图', '博阿维斯塔', '本菲卡', 18],
  ['1999-00', '葡萄牙体育', '波尔图', '本菲卡', 18],
  ['2000-01', '博阿维斯塔', '波尔图', '葡萄牙体育', 18],
  ['2001-02', '葡萄牙体育', '博阿维斯塔', '波尔图', 18],
  ['2002-03', '波尔图', '本菲卡', '葡萄牙体育', 18],
  ['2003-04', '波尔图', '本菲卡', '葡萄牙体育', 18],
  ['2004-05', '本菲卡', '波尔图', '葡萄牙体育', 18],
  ['2005-06', '波尔图', '葡萄牙体育', '本菲卡', 18],
  ['2006-07', '波尔图', '葡萄牙体育', '本菲卡', 16],
  ['2007-08', '波尔图', '葡萄牙体育', '吉马良斯', 16],
  ['2008-09', '波尔图', '葡萄牙体育', '本菲卡', 16],
  ['2009-10', '本菲卡', '布拉加', '波尔图', 16],
  ['2010-11', '波尔图', '本菲卡', '葡萄牙体育', 16],
  ['2011-12', '波尔图', '本菲卡', '布拉加', 16],
  ['2012-13', '波尔图', '本菲卡', '帕索斯费雷拉', 16],
  ['2013-14', '本菲卡', '葡萄牙体育', '波尔图', 16],
  ['2014-15', '本菲卡', '波尔图', '葡萄牙体育', 18],
  ['2015-16', '本菲卡', '葡萄牙体育', '波尔图', 18],
  ['2016-17', '本菲卡', '波尔图', '葡萄牙体育', 18],
  ['2017-18', '波尔图', '本菲卡', '葡萄牙体育', 18],
  ['2018-19', '本菲卡', '波尔图', '葡萄牙体育', 18],
  ['2019-20', '波尔图', '本菲卡', '布拉加', 18],
  ['2020-21', '葡萄牙体育', '波尔图', '本菲卡', 18],
  ['2021-22', '波尔图', '葡萄牙体育', '本菲卡', 18],
  ['2022-23', '本菲卡', '波尔图', '布拉加', 18],
  ['2023-24', '葡萄牙体育', '本菲卡', '波尔图', 18],
  ['2024-25', '葡萄牙体育', '本菲卡', '波尔图', 18],
  ['2025-26', '波尔图', '葡萄牙体育', '本菲卡', 18]
];

const existingNames = new Set(PORTUGAL_PRIMEIRA_LIGA_CLUBS.map((club) => club.name));
const placements = [
  CompetitionStandingPlacement.CHAMPION,
  CompetitionStandingPlacement.RUNNER_UP,
  CompetitionStandingPlacement.THIRD_PLACE
];
const labels = ['冠军', '亚军', '季军'];

export const PORTUGAL_PRIMEIRA_LIGA_PATCHES: SeedCompetitionPatch[] = PODIUM_ROWS.map(
  ([season, champion, runnerUp, thirdPlace, quantity]) => {
    const start = Number(season.slice(0, 4));
    const names = [champion, runnerUp, thirdPlace];
    const missing = names.flatMap((name, index) =>
      existingNames.has(name) ? [] : [`${labels[index]}${name}`]
    );
    const pageSeason =
      season === '1999-00' ? '1999%E2%80%932000' : season.replace('-', '%E2%80%93');
    const pageSuffix =
      start < 1938
        ? 'Campeonato_da_Liga'
        : start < 1999
          ? 'Primeira_Divis%C3%A3o'
          : 'Primeira_Liga';
    const specialRemark =
      season === '1944-45'
        ? '亚季军同积27分。RSSSF最终榜与Wiki Sporting赛季叙述/榜单均列葡萄牙体育第二、贝伦人第三，本库采用此序；维基汇总及部分单季表顺序相反，特此保留分歧。'
        : start < 1938
          ? '试办联赛阶段，计入现行葡超联赛累计；同期淘汰制Campeonato de Portugal不并入。'
          : season === '2007-08'
            ? '波尔图历史扣分及后续申诉不改变本赛季前三名归属。'
            : season === '2019-20'
              ? '疫情停赛后恢复并完成赛季，保留完整联赛荣誉。'
              : null;
    return {
      competitionCode: PORTUGAL_PRIMEIRA_LIGA_CODE,
      name: season,
      season,
      year: start + 1,
      quantity,
      host: '葡萄牙，主客场联赛',
      externalUrl:
        season === '1944-45'
          ? 'https://www.rsssf.org/tablesp/porthist194445.html'
          : `https://en.wikipedia.org/wiki/${pageSeason}_${pageSuffix}`,
      standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
      championGroupKey: null,
      championShare: null,
      remark: [
        names.map((name, index) => `${labels[index]}${name}`).join('，') + '。',
        missing.length ? `库外名次留空：${missing.join('、')}。` : null,
        specialRemark
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((clubName, index) =>
        existingNames.has(clubName)
          ? [
              {
                placement: placements[index],
                clubName,
                remark: `赛季最终${labels[index]}。${season === '1944-45' ? '采用RSSSF及Wiki Sporting最终次序，来源分歧见届次备注。' : ''}`
              }
            ]
          : []
      )
    };
  }
);
