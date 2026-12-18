import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const SERBIA_MONTENEGRO_FIRST_LEAGUE_CODE = 'SERBIA_MONTENEGRO_FIRST_LEAGUE';
export const SERBIA_MONTENEGRO_FIRST_LEAGUE_URL =
  'https://en.wikipedia.org/wiki/First_League_of_Serbia_and_Montenegro';
export const SERBIA_MONTENEGRO_COUNTRY = {
  importKey: 'manual-country:serbia-and-montenegro',
  uid: '-',
  uidSort: null,
  name: '塞尔维亚和黑山',
  englishName: 'Serbia and Montenegro',
  shortName: '塞黑',
  externalUrl: 'https://en.wikipedia.org/wiki/Serbia_and_Montenegro',
  remark: '1992-2006年的历史国家，1992-2003年称南斯拉夫联盟共和国，2003年改称塞尔维亚和黑山。',
  isHistorical: true,
  visibleInCatalog: false
};

export const SERBIA_MONTENEGRO_FIRST_LEAGUE_METADATA: CompetitionDataMetadata = {
  competitionCode: SERBIA_MONTENEGRO_FIRST_LEAGUE_CODE,
  name: '塞尔维亚和黑山甲级联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '赛事沿革、14届最终前三及单季链接', url: SERBIA_MONTENEGRO_FIRST_LEAGUE_URL },
    {
      label: 'RSSSF：1992-93至1997-98及分组赛最终积分榜',
      url: 'https://www.rsssf.org/tablesj/joeghist.html'
    },
    {
      label: 'RSSSF：1998-99中止赛季最终榜及正式授冠',
      url: 'https://www.rsssf.org/tablesj/joeg99.html'
    }
  ],
  notes: [
    '1992-93至2005-06共14届；南斯拉夫联盟共和国甲级联赛、2003改国名后的塞黑甲级及2005-06塞黑超级联赛合为本赛事。1991-92及以前旧南甲、2006-07起塞尔维亚和黑山各自联赛独立。',
    '只关联库内四队37条，游击8冠5亚1季、红星5冠8亚1季、伏伊伏丁那5季、奥比利奇1冠1亚2季，共14冠14亚9季87.4分；五条库外名次留空保留来源，不自动新增球队或关联球员奖杯。',
    '1993-94至1995-96采用包含秋季奖励分的春季IA最终名次，1996-97和1997-98采用IA最终榜；秋季、IB组或其他阶段不重复授冠。1994-95秋季榜首伏伊伏丁那最终季军。',
    '1998-99因战争提前结束，1999年6月12日正式授予游击冠军；按最终榜保留奥比利奇亚军、红星季军，明确中止背景，不将赛季当作无冠军。',
    '直接关联单独补建的塞尔维亚和黑山历史国家，未知FM UID按系统规范用-占位，避免误用旧南斯拉夫586或现代塞尔维亚802；不改变原国家继承关系。',
    '国内一级联赛、已停办；基础8/3.2/2乘默认质量系数0.5，实际冠亚季4/1.6/1分，无频率、规模或冠军分摊。参赛总数未逐届核清留空，不统一填最后一届16队。'
  ]
};

export const SERBIA_MONTENEGRO_FIRST_LEAGUE_CLUBS: SeedClub[] = [
  { uid: '3503604', name: '奥比利奇', countryName: '塞尔维亚' },
  { uid: '1952', name: '贝尔格莱德游击', countryName: '塞尔维亚' },
  { uid: '1955', name: '贝尔格莱德红星', countryName: '塞尔维亚' },
  { uid: '1957', name: '伏伊伏丁那', countryName: '塞尔维亚' }
];
export const SERBIA_MONTENEGRO_FIRST_LEAGUE_EXPECTED_COUNTS: Record<
  string,
  [number, number, number]
> = {
  奥比利奇: [1, 1, 2],
  贝尔格莱德游击: [8, 5, 1],
  贝尔格莱德红星: [5, 8, 1],
  伏伊伏丁那: [0, 0, 5]
};

// 最终全国前三；来源表冠军后的括号是跨历史阶段累计次数，不作为本赛事次数。
const PODIUM_ROWS: Array<[string, string, string, string]> = [
  ['1992-93', 'Partizan', 'Red Star Belgrade', 'Vojvodina'],
  ['1993-94', 'Partizan', 'Red Star Belgrade', 'Vojvodina'],
  ['1994-95', 'Red Star Belgrade', 'Partizan', 'Vojvodina'],
  ['1995-96', 'Partizan', 'Red Star Belgrade', 'Vojvodina'],
  ['1996-97', 'Partizan', 'Red Star Belgrade', 'Vojvodina'],
  ['1997-98', 'Obilić', 'Red Star Belgrade', 'Partizan'],
  ['1998-99', 'Partizan', 'Obilić', 'Red Star Belgrade'],
  ['1999-00', 'Red Star Belgrade', 'Partizan', 'Obilić'],
  ['2000-01', 'Red Star Belgrade', 'Partizan', 'Obilić'],
  ['2001-02', 'Partizan', 'Red Star Belgrade', 'Sartid'],
  ['2002-03', 'Partizan', 'Red Star Belgrade', 'OFK Beograd'],
  ['2003-04', 'Red Star Belgrade', 'Partizan', 'Železnik'],
  ['2004-05', 'Partizan', 'Red Star Belgrade', 'Zeta'],
  ['2005-06', 'Red Star Belgrade', 'Partizan', 'Voždovac']
];
const SOURCE_CLUBS: Record<string, string> = {
  Obilić: '奥比利奇',
  Partizan: '贝尔格莱德游击',
  'Red Star Belgrade': '贝尔格莱德红星',
  Vojvodina: '伏伊伏丁那'
};
const SOURCE_NAMES: Record<string, string> = {
  ...SOURCE_CLUBS,
  Obilić: '奥比利奇',
  Sartid: '斯梅代雷沃（Sartid）',
  'OFK Beograd': 'OFK贝尔格莱德',
  Železnik: '热莱兹尼克',
  Zeta: '泽塔',
  Voždovac: '沃日多瓦茨'
};
const placements = [
  CompetitionStandingPlacement.CHAMPION,
  CompetitionStandingPlacement.RUNNER_UP,
  CompetitionStandingPlacement.THIRD_PLACE
];
const labels = ['冠军', '亚军', '季军'];

export const SERBIA_MONTENEGRO_FIRST_LEAGUE_PATCHES: SeedCompetitionPatch[] = PODIUM_ROWS.map(
  ([season, champion, runnerUp, thirdPlace]) => {
    const names = [champion, runnerUp, thirdPlace];
    const clubNames = names.map((name) => SOURCE_CLUBS[name]);
    const start = Number(season.slice(0, 4));
    const pageSeason =
      season === '1999-00' ? '1999%E2%80%932000' : season.replace('-', '%E2%80%93');
    const pageCompetition =
      start < 2002
        ? 'First_League_of_FR_Yugoslavia'
        : start < 2005
          ? 'First_League_of_Serbia_and_Montenegro'
          : 'Serbia_and_Montenegro_SuperLiga';
    const missing = names.flatMap((name, index) =>
      !clubNames[index] ? [`${labels[index]}${SOURCE_NAMES[name]}（${name}）`] : []
    );
    return {
      competitionCode: SERBIA_MONTENEGRO_FIRST_LEAGUE_CODE,
      name: season,
      season,
      year: start + 1,
      quantity: null,
      host: start < 2002 ? '南斯拉夫联盟共和国，主客场联赛' : '塞尔维亚和黑山，主客场联赛',
      externalUrl: `https://en.wikipedia.org/wiki/${pageSeason}_${pageCompetition}`,
      standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
      championGroupKey: null,
      championShare: null,
      remark: [
        names
          .map((name, index) => `${labels[index]}${SOURCE_NAMES[name]}（来源名${name}）`)
          .join('，') + '。',
        missing.length ? `库外名次留空：${missing.join('、')}。` : null,
        start >= 1993 && start <= 1995
          ? '采用包含秋季奖励分的春季IA最终前三，秋季和IB组不重复授冠。'
          : null,
        start >= 1996 && start <= 1997 ? '采用IA最终前三，不将IB组榜首记作全国冠军。' : null,
        season === '1994-95'
          ? '伏伊伏丁那秋季榜首不等于赛季冠军；最终冠军红星、亚军游击、季军伏伊伏丁那。'
          : null,
        season === '1998-99'
          ? '因北约空袭于1999年5月14日正式宣布中止，6月12日正式授予游击冠军；按最终榜保留奥比利奇亚军及红星季军。来源：https://www.rsssf.org/tablesj/joeg99.html'
          : null,
        season === '2002-03'
          ? '赛季中2003年国家改称塞尔维亚和黑山，与此前南联盟阶段连续统计，不另建重复赛事。'
          : null,
        season === '2005-06'
          ? '本届名称改为塞黑超级联赛，仍属同一赛事末届；2006-07起塞尔维亚超级联赛和黑山甲级联赛独立。'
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
