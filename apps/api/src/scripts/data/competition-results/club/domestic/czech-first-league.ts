import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const CZECH_FIRST_LEAGUE_CODE = 'CZECH_FIRST_LEAGUE';
export const CZECH_FIRST_LEAGUE_URL = 'https://en.wikipedia.org/wiki/Czech_First_League';

export const CZECH_FIRST_LEAGUE_METADATA: CompetitionDataMetadata = {
  competitionCode: CZECH_FIRST_LEAGUE_CODE,
  name: '捷克足球甲级联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-17',
  sources: [
    { label: '捷甲历届最终前三及赛季链接', url: CZECH_FIRST_LEAGUE_URL },
    {
      label: 'RSSSF：捷克历届冠军，区分1993年前后赛事',
      url: 'https://www.rsssf.org/tablest/tsjechamp.html'
    },
    { label: 'RSSSF：2025-26争冠组最终排名', url: 'https://www.rsssf.org/tablest/tsje2026.html' },
    {
      label: 'RSSSF：2019-20争冠组完赛及保级组取消',
      url: 'https://www.rsssf.org/tablest/tsje2020.html'
    }
  ],
  notes: [
    '1993-94至2025-26共33季，12队33冠33亚33季共99条已完整关联；本批补入8队的25条名次，2026-27进行中不录。',
    '1993年前捷克斯洛伐克甲级联赛独立，不并入本赛事；历次商业冠名统一建档。',
    '2018-19起取争冠组最终前三，常规赛不重复授冠。2019-20保级组取消但争冠组完成，正常记录前三；2020-21为18队双循环，不设争冠组。其他届次16队。',
    '按国内一级联赛，基础冠亚季8/3.2/2乘默认国家质量系数0.5，实际为4/1.6/1分；每季单冠，不作频率、规模或冠军分摊，不自动关联球员奖杯。'
  ]
};

export const CZECH_FIRST_LEAGUE_CLUBS: SeedClub[] = [
  { uid: '476', name: '布拉格斯巴达' },
  { uid: '474', name: '布拉格斯拉维亚' },
  { uid: '477', name: '比尔森胜利' },
  { uid: '475', name: '利贝雷茨' },
  { uid: '25054603', name: '拉科夫尼克' },
  { uid: '1300301', name: '俄斯特拉发矿工' },
  { uid: '468', name: '亚布洛内茨' },
  { uid: '136156', name: '博莱斯拉夫' },
  { uid: '1300309', name: '特普利采' },
  { uid: '465', name: '布尔诺' },
  { uid: '473', name: '奥洛莫茨' },
  { uid: '466', name: '德诺维茨' },
  { uid: '478', name: '日兹科夫胜利' }
];

export const CZECH_FIRST_LEAGUE_EXPECTED_COUNTS: Record<string, [number, number, number]> = {
  布拉格斯巴达: [14, 11, 4],
  布拉格斯拉维亚: [9, 13, 2],
  比尔森胜利: [6, 5, 4],
  利贝雷茨: [3, 0, 3],
  拉科夫尼克: [0, 0, 0],
  俄斯特拉发矿工: [1, 0, 4],
  亚布洛内茨: [0, 1, 6],
  博莱斯拉夫: [0, 1, 2],
  特普利采: [0, 1, 1],
  布尔诺: [0, 0, 1],
  奥洛莫茨: [0, 1, 3],
  德诺维茨: [0, 0, 1],
  日兹科夫胜利: [0, 0, 2]
};

const PODIUM_ROWS: Array<[string, string, string, string]> = [
  ['1993-94', '布拉格斯巴达', '布拉格斯拉维亚', '俄斯特拉发矿工'],
  ['1994-95', '布拉格斯巴达', '布拉格斯拉维亚', '布尔诺'],
  ['1995-96', '布拉格斯拉维亚', '奥洛莫茨', '亚布洛内茨'],
  ['1996-97', '布拉格斯巴达', '布拉格斯拉维亚', '亚布洛内茨'],
  ['1997-98', '布拉格斯巴达', '布拉格斯拉维亚', '奥洛莫茨'],
  ['1998-99', '布拉格斯巴达', '特普利采', '布拉格斯拉维亚'],
  ['1999-00', '布拉格斯巴达', '布拉格斯拉维亚', '德诺维茨'],
  ['2000-01', '布拉格斯巴达', '布拉格斯拉维亚', '奥洛莫茨'],
  ['2001-02', '利贝雷茨', '布拉格斯巴达', '日兹科夫胜利'],
  ['2002-03', '布拉格斯巴达', '布拉格斯拉维亚', '日兹科夫胜利'],
  ['2003-04', '俄斯特拉发矿工', '布拉格斯巴达', '奥洛莫茨'],
  ['2004-05', '布拉格斯巴达', '布拉格斯拉维亚', '特普利采'],
  ['2005-06', '利贝雷茨', '博莱斯拉夫', '布拉格斯拉维亚'],
  ['2006-07', '布拉格斯巴达', '布拉格斯拉维亚', '博莱斯拉夫'],
  ['2007-08', '布拉格斯拉维亚', '布拉格斯巴达', '俄斯特拉发矿工'],
  ['2008-09', '布拉格斯拉维亚', '布拉格斯巴达', '利贝雷茨'],
  ['2009-10', '布拉格斯巴达', '亚布洛内茨', '俄斯特拉发矿工'],
  ['2010-11', '比尔森胜利', '布拉格斯巴达', '亚布洛内茨'],
  ['2011-12', '利贝雷茨', '布拉格斯巴达', '比尔森胜利'],
  ['2012-13', '比尔森胜利', '布拉格斯巴达', '利贝雷茨'],
  ['2013-14', '布拉格斯巴达', '比尔森胜利', '博莱斯拉夫'],
  ['2014-15', '比尔森胜利', '布拉格斯巴达', '亚布洛内茨'],
  ['2015-16', '比尔森胜利', '布拉格斯巴达', '利贝雷茨'],
  ['2016-17', '布拉格斯拉维亚', '比尔森胜利', '布拉格斯巴达'],
  ['2017-18', '比尔森胜利', '布拉格斯拉维亚', '亚布洛内茨'],
  ['2018-19', '布拉格斯拉维亚', '比尔森胜利', '布拉格斯巴达'],
  ['2019-20', '布拉格斯拉维亚', '比尔森胜利', '布拉格斯巴达'],
  ['2020-21', '布拉格斯拉维亚', '布拉格斯巴达', '亚布洛内茨'],
  ['2021-22', '比尔森胜利', '布拉格斯拉维亚', '布拉格斯巴达'],
  ['2022-23', '布拉格斯巴达', '布拉格斯拉维亚', '比尔森胜利'],
  ['2023-24', '布拉格斯巴达', '布拉格斯拉维亚', '比尔森胜利'],
  ['2024-25', '布拉格斯拉维亚', '比尔森胜利', '俄斯特拉发矿工'],
  ['2025-26', '布拉格斯拉维亚', '布拉格斯巴达', '比尔森胜利']
];

const existingNames = new Set(CZECH_FIRST_LEAGUE_CLUBS.map((club) => club.name));
const placements = [
  CompetitionStandingPlacement.CHAMPION,
  CompetitionStandingPlacement.RUNNER_UP,
  CompetitionStandingPlacement.THIRD_PLACE
];
const labels = ['冠军', '亚军', '季军'];

export const CZECH_FIRST_LEAGUE_PATCHES: SeedCompetitionPatch[] = PODIUM_ROWS.map(
  ([season, champion, runnerUp, thirdPlace]) => {
    const start = Number(season.slice(0, 4));
    const names = [champion, runnerUp, thirdPlace];
    const missing = names.flatMap((name, index) =>
      existingNames.has(name) ? [] : [`${labels[index]}${name}`]
    );
    const pageSeason =
      season === '1999-00' ? '1999%E2%80%932000' : season.replace('-', '%E2%80%93');
    const specialRemark =
      season === '2019-20'
        ? '保级组取消但争冠组已完成，采用争冠组最终前三，不取消冠军。'
        : season === '2020-21'
          ? '18队双循环，不设争冠组，采用最终积分榜前三。'
          : start >= 2018
            ? '采用争冠组最终前三，常规赛不另建冠军或重复名次。'
            : null;
    return {
      competitionCode: CZECH_FIRST_LEAGUE_CODE,
      name: season,
      season,
      year: start + 1,
      quantity: season === '2020-21' ? 18 : 16,
      host: '捷克，主客场联赛',
      externalUrl: `https://en.wikipedia.org/wiki/${pageSeason}_Czech_First_League`,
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
          ? [{ placement: placements[index], clubName, remark: `赛季最终${labels[index]}。` }]
          : []
      )
    };
  }
);
