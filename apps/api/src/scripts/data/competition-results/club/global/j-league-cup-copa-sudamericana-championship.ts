import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedStanding } from '../../../../helpers/competition-seed.js';
import type { FinalOnlyCompetitionResult } from '../../../../helpers/competition-results.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';
import { MANUAL_CLUB_SEEDS } from '../../../manual-club-seeds.js';

export const J_LEAGUE_CUP_COPA_SUDAMERICANA_CHAMPIONSHIP_METADATA: CompetitionDataMetadata = {
  competitionCode: 'J_LEAGUE_CUP_COPA_SUDAMERICANA_CHAMPIONSHIP',
  name: 'J联赛杯/南美杯锦标赛',
  dataKind: 'competition-results',
  target: 'club',
  scope: 'global',
  sources: [
    {
      label: '日本足协：历届赛果',
      url: 'https://www.jfa.jp/match/j_conmebol_2019/history.html#pankz',
      remark: '核对 2008 至 2018 年全部冠亚军、比分及点球结果。'
    },
    {
      label: '日本足协：2019 年赛事官网',
      url: 'https://www.jfa.jp/eng/match/j_conmebol_2019/',
      remark: '核对更名后的赛事名称及巴拉纳竞技击败湘南比马夺冠。'
    },
    {
      label: 'J.League Cup / Copa Sudamericana Championship - Wikipedia',
      url: 'https://en.wikipedia.org/wiki/J.League_Cup_/_Copa_Sudamericana_Championship',
      remark: '核对赛事沿革、12 届冠亚军、2019 决赛比分及停办情况。'
    }
  ],
  lastVerifiedAt: '2026-12-02',
  notes: [
    '2008 至 2019 共实际举办 12 届，2008 至 2018 使用骏河银行杯冠名，2019 更名，统一为一个赛事。',
    '日本 J 联赛杯冠军对阵南美杯冠军，在日本单场决胜；不是日本国内的 J 联赛杯，也不是南美杯本身。',
    '2020 年起未再举办，2023 年终止；未举办年份不创建届次或荣誉。',
    '新增球队均由用户指定且列表隐藏：大分三神、大阪樱花、FC东京、磐田喜悦、湘南比马（别名湘南海洋）。',
    '库内 20 家俱乐部关联完整 24 条荣誉（12 冠、12 亚），含 FC东京 2010 冠军、磐田喜悦 2011 冠军、湘南比马 2019 亚军。',
    '按项目国际四级杯赛计分：冠军 2 分、亚军 1 分，不叠加单一足联系数；级别为项目权重，不是官方定级。',
    '每届两队，只录冠亚军，无季军、殿军；俱乐部荣誉不自动关联到球员。'
  ]
};

const NEW_CLUB_UIDS = new Set(['107303', '1185', '107313', '1188', '1184']);

export const J_LEAGUE_CUP_COPA_SUDAMERICANA_CHAMPIONSHIP_REQUIRED_CLUBS: SeedClub[] = [
  ...MANUAL_CLUB_SEEDS.filter((club) => NEW_CLUB_UIDS.has(club.uid)).map((club) => ({
    ...club,
    forceVisibleInCatalog: true
  })),
  { uid: '102476', name: '萨兰迪阿森纳', countryName: '阿根廷', confederationCode: 'CONMEBOL' },
  { uid: '1186', name: '大阪钢巴', countryName: '日本', confederationCode: 'AFC' },
  { uid: '326', name: '巴西国际', countryName: '巴西', confederationCode: 'CONMEBOL' },
  { uid: '5270338', name: '基多大学', countryName: '厄瓜多尔', confederationCode: 'CONMEBOL' },
  { uid: '89', name: '独立竞技', countryName: '阿根廷', confederationCode: 'CONMEBOL' },
  { uid: '1189', name: '鹿岛鹿角', countryName: '日本', confederationCode: 'AFC' },
  { uid: '404', name: '智利大学', countryName: '智利', confederationCode: 'CONMEBOL' },
  { uid: '337', name: '圣保罗', countryName: '巴西', confederationCode: 'CONMEBOL' },
  { uid: '1190', name: '柏太阳神', countryName: '日本', confederationCode: 'AFC' },
  { uid: '90', name: '拉努斯', countryName: '阿根廷', confederationCode: 'CONMEBOL' },
  { uid: '94', name: '河床竞技', countryName: '阿根廷', confederationCode: 'CONMEBOL' },
  { uid: '423', name: '圣塔菲独立', countryName: '哥伦比亚', confederationCode: 'CONMEBOL' },
  { uid: '1195', name: '浦和红钻', countryName: '日本', confederationCode: 'AFC' },
  { uid: '301304', name: '沙佩科恩斯', countryName: '巴西', confederationCode: 'CONMEBOL' },
  { uid: '107206', name: '巴拉纳竞技', countryName: '巴西', confederationCode: 'CONMEBOL' }
];

const SEEDED_CLUB_NAMES = new Set(
  J_LEAGUE_CUP_COPA_SUDAMERICANA_CHAMPIONSHIP_REQUIRED_CLUBS.map((club) => club.name)
);

const FINALS = [
  [2008, '萨兰迪阿森纳', '大阪钢巴', '1-0'],
  [2009, '巴西国际', '大分三神', '2-1'],
  [2010, 'FC东京', '基多大学', '2-2，点球 4-3'],
  [2011, '磐田喜悦', '独立竞技', '2-2，点球 4-2'],
  [2012, '鹿岛鹿角', '智利大学', '2-2，点球 7-6'],
  [2013, '鹿岛鹿角', '圣保罗', '3-2'],
  [2014, '柏太阳神', '拉努斯', '2-1'],
  [2015, '河床竞技', '大阪钢巴', '3-0'],
  [2016, '圣塔菲独立', '鹿岛鹿角', '1-0'],
  [2017, '浦和红钻', '沙佩科恩斯', '1-0'],
  [2018, '独立竞技', '大阪樱花', '1-0'],
  [2019, '巴拉纳竞技', '湘南比马', '4-0']
] as const;

export const J_LEAGUE_CUP_COPA_SUDAMERICANA_CHAMPIONSHIP_RESULTS: FinalOnlyCompetitionResult[] =
  FINALS.map(([year, champion, runnerUp, score]) => {
    const missingTeams = [champion, runnerUp].filter((name) => !SEEDED_CLUB_NAMES.has(name));
    return {
      name: `${year}`,
      year,
      champion,
      runnerUp,
      quantity: 2,
      host: '日本',
      mode: CompetitionEditionStandingMode.FINAL_ONLY,
      externalUrl:
        year === 2019
          ? 'https://en.wikipedia.org/wiki/2019_J.League_Cup_/_Copa_Sudamericana_Championship'
          : `https://en.wikipedia.org/wiki/${year}_Suruga_Bank_Championship`,
      remark: [
        `${champion}以 ${score} 战胜${runnerUp}夺冠。`,
        missingTeams.length ? `未关联当前库缺失俱乐部：${missingTeams.join('、')}。` : null
      ]
        .filter(Boolean)
        .join(' ')
    };
  });

export function buildJLeagueCupCopaSudamericanaChampionshipStandings(
  result: FinalOnlyCompetitionResult
): SeedStanding[] {
  return [
    { placement: CompetitionStandingPlacement.CHAMPION, clubName: result.champion },
    { placement: CompetitionStandingPlacement.RUNNER_UP, clubName: result.runnerUp }
  ].filter((standing) => SEEDED_CLUB_NAMES.has(standing.clubName));
}
