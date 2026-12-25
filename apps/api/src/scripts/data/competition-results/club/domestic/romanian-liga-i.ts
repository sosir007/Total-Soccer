import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';
import { ROMANIAN_ADDITIONAL_CLUB_SEEDS } from '../../../romanian-club-seeds.js';

export const ROMANIAN_LIGA_I_CODE = 'ROMANIAN_LIGA_I';
export const ROMANIAN_LIGA_I_URL = 'https://en.wikipedia.org/wiki/Liga_I';
export const ROMANIAN_LIGA_I_METADATA: CompetitionDataMetadata = {
  competitionCode: ROMANIAN_LIGA_I_CODE,
  name: '罗马尼亚甲级联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    {
      label: 'Liga I各队前三名及具体赛季',
      url: `${ROMANIAN_LIGA_I_URL}#Top-three_finishes_by_club`
    },
    {
      label: '历届罗马尼亚联赛冠军',
      url: 'https://en.wikipedia.org/wiki/List_of_Romanian_football_champions'
    },
    {
      label: 'RSSSF历届冠军（用于记录维纳斯1920-21的来源分歧）',
      url: 'https://www.rsssf.org/tablesr/roemchamp.html'
    },
    { label: 'RSSSF 1920-21赛季及早期赛事说明', url: 'https://www.rsssf.org/tablesr/roem21.html' },
    {
      label: '灯塔与未来队2021年合并及荣誉',
      url: 'https://en.wikipedia.org/wiki/FCV_Farul_Constan%C8%9Ba'
    },
    {
      label: 'FM UID 7546756对应历史Chinezul',
      url: 'https://sortitoutsi.net/football-manager-2012/team/7546756/chinezul-timisoara'
    },
    {
      label: '星队历史归属判决及UEFA说明',
      url: 'https://www.gsp.ro/fotbal/liga-1/uefa-explicatie-steaua-fcsb-modificari-site-857600.html'
    },
    {
      label: '克拉约瓦历史荣誉争议进展',
      url: 'https://www.digisport.ro/special/decizia-luata-de-curtea-de-apel-in-procesul-pentru-palmaresul-universitatii-craiova-adrian-mititelu-exulta-am-castigat-4069271'
    }
  ],
  notes: [
    '仅补当前库内19家俱乐部有最终前三的100季231条：97冠76亚58季，实际4/1.6/1分、567.6分。本批10队新增61条167.8分；其他球队暂不新增，dataComplete=false；2026-27未完赛不录。',
    '按用户确认的FM两队口径：截至2002-03赛季的老星队及1998-2003 AFC过渡阶段归CSA布加勒斯特星；2003-04起归布加勒斯特星/FCSB。CSA另收2017年恢复足球部后的自身成绩。1998-2003属于项目历史合并，不代表法院判归CSA。',
    '克拉约瓦大学仅收2013年新CS队成立后的自身成绩；1948-1991争议历史及1991年后旧FC队成绩按用户确认口径归克拉约瓦大学1948，不在两队重复录入。',
    '早期淘汰赛及1932-33、1933-34、1937-38分组赛没有明确全国总第三的，不从半决赛或分组名次推定季军。Unirea Tricolor不自动并入迪纳摩；战时停办不补造届次。',
    '2015-16起取争冠附加赛最终名次，不用常规赛排名；历史Divizia A、Liga I、SuperLiga统一。未逐届核实参赛数量留空，不自动关联球员。',
    '康斯坦察灯塔按用户确认的合并口径收录未来队2016-17冠军、2018-19季军，逐条注明Viitorul原名；Petrolul承接迁址前Juventus București。UID7546756的蒂米什瓦拉是Chinezul，不混入Politehnica。',
    '维纳斯按用户确认的当前维基主表计7冠1亚1季，1920-21采用Tricolor冠军、Venus亚军的口径，库外冠军留空；RSSSF将该届计维纳斯冠军同时质疑全国性及实际获胜归属，分歧在届次注明。1919-20冠军沿用维基主表，其早期全国性争议亦注明。'
  ]
};

export const ROMANIAN_CLUB_HISTORY_NOTES: Record<string, string> = {
  CSA布加勒斯特星:
    '项目按FM两队口径汇总截至2002-03赛季的老星队历史（含1998-2003 AFC阶段）及2017年恢复足球部后的自身成绩；不与FCSB重复统计。1998-2003为项目历史合并，不代表司法判归CSA。',
  布加勒斯特星:
    '本档案对应FCSB，项目从2003-04赛季起统计自身成绩；截至2002-03赛季的老星队及AFC过渡阶段历史统一关联CSA布加勒斯特星。',
  克拉约瓦大学1948:
    '按项目确认口径承接1948-1991存在争议的老队历史及1991年后旧FC队成绩；此为项目统计归属，不表示现存公司获司法确认承继全部历史。2013年新CS队自身成绩独立统计。',
  克拉约瓦大学:
    '本档案对应2013年重建的CS Universitatea Craiova，仅统计此后自身成绩；1948-1991争议历史及1991年后旧FC队成绩在项目中归克拉约瓦大学1948，避免重复计分。'
};

export const ROMANIAN_LIGA_I_CLUBS: SeedClub[] = [
  { uid: '57131211', name: '雷希察', countryName: '罗马尼亚' },
  { uid: '57171586', name: '布加勒斯特快速', countryName: '罗马尼亚' },
  { uid: '57141891', name: 'CSA布加勒斯特星', countryName: '罗马尼亚' },
  { uid: '1513', name: '布加勒斯特星', countryName: '罗马尼亚' },
  { uid: '1500', name: '布加勒斯特迪纳摩', countryName: '罗马尼亚' },
  { uid: '57170797', name: '克拉约瓦大学1948', countryName: '罗马尼亚' },
  { uid: '57111101', name: '克拉约瓦大学', countryName: '罗马尼亚' },
  { uid: '7540205', name: 'CFR克卢日', countryName: '罗马尼亚' },
  { uid: '57152989', name: '加拉茨钢铁', countryName: '罗马尼亚' },
  ...ROMANIAN_ADDITIONAL_CLUB_SEEDS.map(({ uid, name, countryName }) => ({
    uid,
    name,
    countryName
  }))
];

export const ROMANIAN_LIGA_I_EXPECTED_COUNTS: Record<string, [number, number, number]> = {
  雷希察: [1, 1, 0],
  布加勒斯特快速: [3, 14, 8],
  CSA布加勒斯特星: [21, 10, 8],
  布加勒斯特星: [7, 10, 1],
  布加勒斯特迪纳摩: [18, 20, 10],
  克拉约瓦大学1948: [4, 5, 7],
  克拉约瓦大学: [1, 1, 5],
  CFR克卢日: [8, 2, 4],
  加拉茨钢铁: [1, 0, 0],
  阿拉德纺织厂: [6, 1, 1],
  佩特罗鲁: [4, 3, 4],
  阿尔杰什: [2, 2, 4],
  康斯坦察灯塔: [2, 0, 1],
  阿斯特拉: [1, 1, 1],
  克卢日大学: [0, 2, 1],
  蒂米什瓦拉里彭西亚: [4, 2, 2],
  乌尔济切尼: [1, 1, 0],
  布加勒斯特维纳斯: [7, 1, 1],
  蒂米什瓦拉: [6, 0, 0]
};

// 顺序为冠军、亚军、季军；只含库内球队。源表合并历史按已确认的两队边界拆分。
export const ROMANIAN_LIGA_I_SEASONS: Record<string, [string[], string[], string[]]> = {
  雷希察: [['1930-31'], ['1931-32'], []],
  布加勒斯特快速: [
    ['1966-67', '1998-99', '2002-03'],
    [
      '1936-37',
      '1937-38',
      '1939-40',
      '1940-41',
      '1948-49',
      '1950',
      '1963-64',
      '1964-65',
      '1965-66',
      '1969-70',
      '1970-71',
      '1997-98',
      '1999-00',
      '2005-06'
    ],
    ['1947-48', '1960-61', '1968-69', '1995-96', '2001-02', '2003-04', '2004-05', '2007-08']
  ],
  CSA布加勒斯特星: [
    [
      '1951',
      '1952',
      '1953',
      '1956',
      '1959-60',
      '1960-61',
      '1967-68',
      '1975-76',
      '1977-78',
      '1984-85',
      '1985-86',
      '1986-87',
      '1987-88',
      '1988-89',
      '1992-93',
      '1993-94',
      '1994-95',
      '1995-96',
      '1996-97',
      '1997-98',
      '2000-01'
    ],
    [
      '1954',
      '1957-58',
      '1962-63',
      '1976-77',
      '1979-80',
      '1983-84',
      '1989-90',
      '1990-91',
      '1991-92',
      '2002-03'
    ],
    ['1958-59', '1963-64', '1964-65', '1969-70', '1970-71', '1978-79', '1998-99', '1999-00']
  ],
  布加勒斯特星: [
    ['2004-05', '2005-06', '2012-13', '2013-14', '2014-15', '2023-24', '2024-25'],
    [
      '2003-04',
      '2006-07',
      '2007-08',
      '2015-16',
      '2016-17',
      '2017-18',
      '2018-19',
      '2020-21',
      '2021-22',
      '2022-23'
    ],
    ['2011-12']
  ],
  布加勒斯特迪纳摩: [
    [
      '1955',
      '1961-62',
      '1962-63',
      '1963-64',
      '1964-65',
      '1970-71',
      '1972-73',
      '1974-75',
      '1976-77',
      '1981-82',
      '1982-83',
      '1983-84',
      '1989-90',
      '1991-92',
      '1999-00',
      '2001-02',
      '2003-04',
      '2006-07'
    ],
    [
      '1951',
      '1952',
      '1953',
      '1956',
      '1958-59',
      '1960-61',
      '1966-67',
      '1968-69',
      '1973-74',
      '1975-76',
      '1978-79',
      '1980-81',
      '1984-85',
      '1986-87',
      '1987-88',
      '1988-89',
      '1992-93',
      '1998-99',
      '2000-01',
      '2004-05'
    ],
    [
      '1954',
      '1965-66',
      '1967-68',
      '1990-91',
      '1993-94',
      '1994-95',
      '1996-97',
      '2005-06',
      '2008-09',
      '2016-17'
    ]
  ],
  克拉约瓦大学1948: [
    ['1973-74', '1979-80', '1980-81', '1990-91'],
    ['1972-73', '1981-82', '1982-83', '1993-94', '1994-95'],
    ['1966-67', '1974-75', '1976-77', '1983-84', '1985-86', '1989-90', '1992-93']
  ],
  克拉约瓦大学: [['2025-26'], ['2019-20'], ['2017-18', '2020-21', '2021-22', '2023-24', '2024-25']],
  CFR克卢日: [
    ['2007-08', '2009-10', '2011-12', '2017-18', '2018-19', '2019-20', '2020-21', '2021-22'],
    ['2023-24', '2024-25'],
    ['2006-07', '2014-15', '2022-23', '2025-26']
  ],
  加拉茨钢铁: [['2010-11'], [], []],
  阿拉德纺织厂: [
    ['1946-47', '1947-48', '1950', '1954', '1968-69', '1969-70'],
    ['1971-72'],
    ['1953']
  ],
  佩特罗鲁: [
    ['1929-30', '1957-58', '1958-59', '1965-66'],
    ['1925-26', '1955', '1961-62'],
    ['1935-36', '1959-60', '2012-13', '2013-14']
  ],
  阿尔杰什: [
    ['1971-72', '1978-79'],
    ['1967-68', '1977-78'],
    ['1972-73', '1979-80', '1980-81', '1997-98']
  ],
  康斯坦察灯塔: [['2016-17', '2022-23'], [], ['2018-19']],
  阿斯特拉: [['2015-16'], ['2013-14'], ['2019-20']],
  克卢日大学: [[], ['1932-33', '2025-26'], ['1971-72']],
  蒂米什瓦拉里彭西亚: [
    ['1932-33', '1934-35', '1935-36', '1937-38'],
    ['1933-34', '1938-39'],
    ['1936-37', '1940-41']
  ],
  乌尔济切尼: [['2008-09'], ['2009-10'], []],
  布加勒斯特维纳斯: [
    ['1919-20', '1928-29', '1931-32', '1933-34', '1936-37', '1938-39', '1939-40'],
    ['1920-21'],
    ['1934-35']
  ],
  蒂米什瓦拉: [['1921-22', '1922-23', '1923-24', '1924-25', '1925-26', '1926-27'], [], []]
};

const newClubNames = new Set(ROMANIAN_ADDITIONAL_CLUB_SEEDS.map((club) => club.name));
function standingRemark(clubName: string, season: string) {
  if (!newClubNames.has(clubName)) return undefined;
  let sourceName = ROMANIAN_ADDITIONAL_CLUB_SEEDS.find(
    (club) => club.name === clubName
  )!.englishName;
  if (clubName === '康斯坦察灯塔' && ['2016-17', '2018-19'].includes(season))
    sourceName = 'Viitorul Constanța（2021年合并前未来队）';
  if (clubName === '佩特罗鲁' && ['1925-26', '1929-30', '1935-36'].includes(season))
    sourceName = 'Juventus București（1952年迁址前）';
  if (clubName === '阿拉德纺织厂') {
    if (['1946-47', '1947-48'].includes(season)) sourceName = 'I.T. Arad';
    if (['1950', '1953', '1954'].includes(season)) sourceName = 'Flamura roșie Arad';
  }
  return `来源球队：${sourceName}。来源：${ROMANIAN_LIGA_I_URL}#Top-three_finishes_by_club${clubName === '布加勒斯特维纳斯' && season === '1920-21' ? '；按用户确认的当前维基主表记亚军，RSSSF另将该届计为冠军：https://www.rsssf.org/tablesr/roemchamp.html' : ''}`;
}

const placements: CompetitionStandingPlacement[] = [
  CompetitionStandingPlacement.CHAMPION,
  CompetitionStandingPlacement.RUNNER_UP,
  CompetitionStandingPlacement.THIRD_PLACE
];
const editions = new Map<string, SeedCompetitionPatch>();
for (const [clubName, lists] of Object.entries(ROMANIAN_LIGA_I_SEASONS)) {
  lists.forEach((seasons, index) => {
    for (const season of seasons) {
      const year = Number(season.slice(0, 4)) + (season.includes('-') ? 1 : 0);
      let edition = editions.get(season);
      if (!edition) {
        const urlSeason = season === '1999-00' ? '1999–2000' : season.replace('-', '–');
        edition = {
          competitionCode: ROMANIAN_LIGA_I_CODE,
          name: season,
          season: season.includes('-') ? season : null,
          year,
          standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
          externalUrl: ['1919-20', '1920-21'].includes(season)
            ? `${ROMANIAN_LIGA_I_URL}#Top-three_finishes_by_club`
            : `https://en.wikipedia.org/wiki/${encodeURIComponent(urlSeason)}_${year <= 2006 ? 'Divizia_A' : 'Liga_I'}`,
          remark:
            season === '1920-21'
              ? '按用户确认的当前维基主表关联维纳斯亚军，冠军Tricolor București未入库留空；RSSSF传统名单将维纳斯计为冠军，同时质疑该届全国性及实际获胜归属。本项目不重复录冠军。'
              : season === '1919-20'
                ? '沿用维基及RSSSF的维纳斯冠军；RSSSF提示早期比赛仅限布加勒斯特及普洛耶什蒂，全国冠军资格有争议。'
                : ['1932-33', '1933-34', '1937-38'].includes(season)
                  ? '分组赛后决赛仅确定全国冠亚军，没有明确全国总第三，不按分组名次推定季军。'
                  : year >= 2016
                    ? '按争冠附加赛最终名次。仅关联库内球队。'
                    : null,
          standings: []
        };
        editions.set(season, edition);
      }
      if (edition.standings.some((row) => row.placement === placements[index])) {
        throw new Error(`罗甲${season}重复名次`);
      }
      edition.standings.push({
        placement: placements[index],
        clubName,
        remark: standingRemark(clubName, season)
      });
    }
  });
}
export const ROMANIAN_LIGA_I_PATCHES: SeedCompetitionPatch[] = [...editions.values()]
  .sort((a, b) => a.year! - b.year!)
  .map((edition) => ({
    ...edition,
    standings: edition.standings.sort(
      (a, b) => placements.indexOf(a.placement) - placements.indexOf(b.placement)
    )
  }));

// 原位迁移旧记录，保留standing ID及既有信息。
export const STEAUA_LEGACY_HONOR_TRANSFERS = [
  {
    id: 'cmru3iut2003mknwc60tqeobq',
    code: 'UEFA_CHAMPIONS_LEAGUE',
    edition: '1985-86赛季',
    placement: CompetitionStandingPlacement.CHAMPION
  },
  {
    id: 'cmru3iut6003zknwcobk9i9yq',
    code: 'UEFA_CHAMPIONS_LEAGUE',
    edition: '1988-89赛季',
    placement: CompetitionStandingPlacement.RUNNER_UP
  },
  {
    id: 'cmru35hke002ykn2zexop016v',
    code: 'EUROPEAN_SOUTH_AMERICAN_CUP',
    edition: '1986年',
    placement: CompetitionStandingPlacement.RUNNER_UP
  },
  {
    id: 'cmscu9xkk001kknw1x3zs4xl3',
    code: 'UEFA_SUPER_CUP',
    edition: '1986年',
    placement: CompetitionStandingPlacement.CHAMPION
  }
];
