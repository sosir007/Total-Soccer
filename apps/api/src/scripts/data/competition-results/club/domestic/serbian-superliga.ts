import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const SERBIAN_SUPERLIGA_CODE = 'SERBIAN_SUPERLIGA';
export const SERBIAN_SUPERLIGA_URL = 'https://en.wikipedia.org/wiki/Serbian_SuperLiga';
export const SERBIAN_SUPERLIGA_METADATA: CompetitionDataMetadata = {
  competitionCode: SERBIAN_SUPERLIGA_CODE,
  name: '塞尔维亚超级联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '现代塞超2006年起历届前三、冠名及赛制沿革', url: SERBIAN_SUPERLIGA_URL },
    {
      label: '2019-20疫情后取消季后赛，采用30轮最终榜',
      url: 'https://en.wikipedia.org/wiki/2019%E2%80%9320_Serbian_SuperLiga'
    },
    {
      label: '2020-21扩军20队，采用38轮统一最终榜',
      url: 'https://en.wikipedia.org/wiki/2020%E2%80%9321_Serbian_SuperLiga'
    },
    {
      label: '2025-26最新完赛赛季争冠组最终榜',
      url: 'https://en.wikipedia.org/wiki/2025%E2%80%9326_Serbian_SuperLiga'
    },
    {
      label: '塞黑甲历史终点2005-06，与现代塞超独立',
      url: 'https://en.wikipedia.org/wiki/First_League_of_Serbia_and_Montenegro'
    }
  ],
  notes: [
    '只录现代塞尔维亚独立后的2006-07至2025-26共20个完赛赛季；2005-06归塞黑甲，旧南甲和塞黑甲独立，2026-27未完赛不预录。Meridian、Jelen、Linglong、Mozzart Bet等商业冠名合并。',
    '只关联库内三队48条：红星12冠7亚1季、游击8冠9亚2季、伏伊伏丁那2亚7季，共20冠18亚10季118.8分；六家库外球队12条名次留空，逐届保留原始队名和来源。',
    '按赛季全国最终排名前三；2006-07及2015-16起的分组赛取争冠组最终榜，常规赛榜首和其他阶段不重复授冠。2019-20因疫情调整赛制，按完成后的30轮最终榜取红星、游击、伏伊伏丁那，不虚构争冠组。',
    '2025-26最终前三红星、伏伊伏丁那、游击。总表红星37冠、游击27冠是跨历史阶段累计值，本赛事只计12冠与8冠；1946地区冠军不混入现代塞超。',
    '关联既有塞尔维亚802及欧足联，国内一级联赛、现行；基础8/3.2/2乘默认质量系数0.5为实际冠亚季4/1.6/1分，无频率、规模或冠军分摊。未逐届核实参赛总数留空，不把现行14队统一套用历史赛季，不自动关联球员奖杯。'
  ]
};

export const SERBIAN_SUPERLIGA_CLUBS: SeedClub[] = [
  { uid: '1955', name: '贝尔格莱德红星', countryName: '塞尔维亚' },
  { uid: '1952', name: '贝尔格莱德游击', countryName: '塞尔维亚' },
  { uid: '1957', name: '伏伊伏丁那', countryName: '塞尔维亚' }
];
export const SERBIAN_SUPERLIGA_EXPECTED_COUNTS: Record<string, [number, number, number]> = {
  贝尔格莱德红星: [12, 7, 1],
  贝尔格莱德游击: [8, 9, 2],
  伏伊伏丁那: [0, 2, 7]
};

// 现代塞超最终全国前三；不使用来源表冠军后的跨阶段累计次数。
const PODIUM_ROWS: Array<[string, string, string, string]> = [
  ['2006-07', 'Red Star', 'Partizan', 'Vojvodina'],
  ['2007-08', 'Partizan', 'Red Star', 'Vojvodina'],
  ['2008-09', 'Partizan', 'Vojvodina', 'Red Star'],
  ['2009-10', 'Partizan', 'Red Star', 'OFK Beograd'],
  ['2010-11', 'Partizan', 'Red Star', 'Vojvodina'],
  ['2011-12', 'Partizan', 'Red Star', 'Vojvodina'],
  ['2012-13', 'Partizan', 'Red Star', 'Vojvodina'],
  ['2013-14', 'Red Star', 'Partizan', 'Jagodina'],
  ['2014-15', 'Partizan', 'Red Star', 'Čukarički'],
  ['2015-16', 'Red Star', 'Partizan', 'Čukarički'],
  ['2016-17', 'Partizan', 'Red Star', 'Vojvodina'],
  ['2017-18', 'Red Star', 'Partizan', 'Radnički Niš'],
  ['2018-19', 'Red Star', 'Radnički Niš', 'Partizan'],
  ['2019-20', 'Red Star', 'Partizan', 'Vojvodina'],
  ['2020-21', 'Red Star', 'Partizan', 'Čukarički'],
  ['2021-22', 'Red Star', 'Partizan', 'Čukarički'],
  ['2022-23', 'Red Star', 'TSC', 'Čukarički'],
  ['2023-24', 'Red Star', 'Partizan', 'TSC'],
  ['2024-25', 'Red Star', 'Partizan', 'Novi Pazar'],
  ['2025-26', 'Red Star', 'Vojvodina', 'Partizan']
];
const SOURCE_CLUBS: Record<string, string> = {
  'Red Star': '贝尔格莱德红星',
  Partizan: '贝尔格莱德游击',
  Vojvodina: '伏伊伏丁那'
};
const SOURCE_NAMES: Record<string, string> = {
  ...SOURCE_CLUBS,
  'OFK Beograd': 'OFK贝尔格莱德',
  Jagodina: '雅戈丁那',
  Čukarički: '古拉瑞奇',
  'Radnički Niš': '尼什工人',
  TSC: '托波拉',
  'Novi Pazar': '新帕扎尔'
};
const placements = [
  CompetitionStandingPlacement.CHAMPION,
  CompetitionStandingPlacement.RUNNER_UP,
  CompetitionStandingPlacement.THIRD_PLACE
];
const labels = ['冠军', '亚军', '季军'];

export const SERBIAN_SUPERLIGA_PATCHES: SeedCompetitionPatch[] = PODIUM_ROWS.map(
  ([season, champion, runnerUp, thirdPlace]) => {
    const names = [champion, runnerUp, thirdPlace];
    const clubNames = names.map((name) => SOURCE_CLUBS[name]);
    const start = Number(season.slice(0, 4));
    const championshipRound = start === 2006 || (start >= 2015 && start !== 2019 && start !== 2020);
    const missing = names.flatMap((name, index) =>
      !clubNames[index] ? [`${labels[index]}${SOURCE_NAMES[name]}（${name}）`] : []
    );
    return {
      competitionCode: SERBIAN_SUPERLIGA_CODE,
      name: season,
      season,
      year: start + 1,
      quantity: null,
      host: '塞尔维亚，主客场联赛',
      externalUrl: `https://en.wikipedia.org/wiki/${season.replace('-', '%E2%80%93')}_Serbian_SuperLiga`,
      standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
      championGroupKey: null,
      championShare: null,
      remark: [
        names
          .map((name, index) => `${labels[index]}${SOURCE_NAMES[name]}（来源名${name}）`)
          .join('，') + '。',
        missing.length ? `库外名次留空：${missing.join('、')}。` : null,
        championshipRound ? '按争冠组最终全国前三统计；常规赛或其他阶段榜首不重复授冠。' : null,
        season === '2006-07' ? '现代塞超首届；此前2005-06塞黑超级联赛归塞黑甲，不重复计入。' : null,
        season === '2019-20'
          ? '疫情后调整赛制，完成常规赛30轮后结束，不举行争冠组；按最终榜录红星、游击、伏伊伏丁那。'
          : null,
        season === '2020-21'
          ? '疫情调整后本届20队主客场38轮，采用统一最终积分榜，无争冠组。'
          : null,
        season === '2025-26'
          ? '最新完赛季，争冠组最终红星86分、伏伊伏丁那76分、游击73分；2026-27尚未完赛不预录。'
          : null
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, index) =>
        clubNames[index]
          ? [
              {
                placement: placements[index],
                clubName: clubNames[index],
                remark: `赛季最终${labels[index]}；来源名${name}。`
              }
            ]
          : []
      )
    };
  }
);
