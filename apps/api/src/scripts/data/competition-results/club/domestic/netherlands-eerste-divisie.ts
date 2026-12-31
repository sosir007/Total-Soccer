import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const NETHERLANDS_EERSTE_DIVISIE_CODE = 'NETHERLANDS_EERSTE_DIVISIE';
export const NETHERLANDS_EERSTE_DIVISIE_URL = 'https://en.wikipedia.org/wiki/Eerste_Divisie';

export const NETHERLANDS_EERSTE_DIVISIE_METADATA: CompetitionDataMetadata = {
  competitionCode: NETHERLANDS_EERSTE_DIVISIE_CODE,
  name: '荷兰足球乙级联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-11-26',
  sources: [
    { label: '荷乙赛事沿革及历届冠亚军', url: NETHERLANDS_EERSTE_DIVISIE_URL },
    {
      label: 'RSSSF 荷兰二、三级联赛沿革、冠军与升级附加赛记录',
      url: 'https://www.rsssf.org/tablesn/ned2champ.html'
    },
    {
      label: '布雷达历季成绩：核对一冠、两亚、四季',
      url: 'https://en.wikipedia.org/wiki/NAC_Breda#Domestic_results'
    },
    {
      label: 'AZ 官方荣誉柜：一线队荷乙冠军仅列 1996、1998',
      url: 'https://www.az.nl/club/over-ons/prijzenkast'
    },
    {
      label: '荷兰足协：阶段冠军与二队升级资格规则',
      url: 'https://www.knvb.nl/competities/competitiezaken/competitiemodel/periodetitels-in-de-eerste-divisie'
    }
  ],
  notes: [
    'Eerste Divisie 自 1956-57 起是荷兰第二级联赛；Tweede Divisie 是第三级，不能按名称直译混为荷乙。Toto Divisie、Gouden Gids Divisie、Jupiler League、Keuken Kampioen Divisie 等冠名归入同一赛事。',
    '截至 2025-26，只补库内四家一线队的赛季最终积分榜前三名，共 14 届 / 15 条（4 冠、6 亚、5 季）；库外球队留空。',
    '按用户确认将 Elinkwijk 的 1964-65 亚军计入乌德勒支，前身归属保留在球队备注；荷丙成绩不录入。',
    '升级附加赛及阶段冠军不作为联赛冠亚季军；例如布雷达 2016-17 第五、2023-24 第八，即使升级亦不生成前三名荣誉。',
    'Jong Ajax、Jong PSV、Jong AZ、Jong Utrecht 等二队成绩不转入母队；2017-18 Jong Ajax 冠军不计入阿贾克斯，也不剔除二队后将其他球队顺延。',
    '2019-20 中止无冠军，不录正常冠亚季军；2026-27 仍在进行中。',
    '1956-57 至 1961-62 为 A、B 分组赛季，不把分组名次直接记成全国名次。本批不并入 Alkmaar ’54 的 1956-57 A 组亚军和 1959-60 B 组冠军；AZ 官方荣誉柜的两冠与现代球队成绩一致。',
    '使用国内二级联赛规则：冠亚季军基础 2 / 0.8 / 0.5，荷兰系数 0.65；实际 1.30 / 0.52 / 0.325，无规模或频率换算。',
    '每届外链指向 RSSSF 对应赛季的完整积分榜，不能将冠军列表中单列的升级附加赛胜者当作亚军或季军。'
  ]
};

export const NETHERLANDS_EERSTE_DIVISIE_CLUBS: SeedClub[] = [
  { uid: '991', name: '阿尔克马尔' },
  { uid: '1024', name: '布雷达' },
  { uid: '1009', name: '特温特' },
  { uid: '1010', name: '乌德勒支' }
];

// 空名次表示库外俱乐部；只为非空项生成 standings。
const PODIUM_ROWS: Array<[season: string, champion: string, runnerUp: string, thirdPlace: string]> =
  [
    ['1964-65', '', '乌德勒支', ''],
    ['1965-66', '', '', '布雷达'],
    ['1967-68', '', '阿尔克马尔', ''],
    ['1971-72', '', '阿尔克马尔', ''],
    ['1983-84', '', '特温特', '布雷达'],
    ['1989-90', '', '布雷达', ''],
    ['1990-91', '', '布雷达', ''],
    ['1992-93', '', '', '布雷达'],
    ['1993-94', '', '', '阿尔克马尔'],
    ['1995-96', '阿尔克马尔', '', ''],
    ['1997-98', '阿尔克马尔', '', ''],
    ['1999-00', '布雷达', '', ''],
    ['2015-16', '', '', '布雷达'],
    ['2018-19', '特温特', '', '']
  ];

export const NETHERLANDS_EERSTE_DIVISIE_PATCHES: SeedCompetitionPatch[] = PODIUM_ROWS.map(
  ([season, champion, runnerUp, thirdPlace]) => {
    const year = Number(season.slice(0, 4)) + 1;
    const sourceYear = year >= 2010 ? String(year) : String(year).slice(2);
    return {
      competitionCode: NETHERLANDS_EERSTE_DIVISIE_CODE,
      name: season,
      season,
      year,
      externalUrl: `https://www.rsssf.org/tablesn/ned${sourceYear}.html`,
      standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
      remark:
        '赛季最终积分榜前三名；不按阶段冠军或升级附加赛结果改写名次。只录库内一线队，库外球队留空。',
      standings: [
        { placement: CompetitionStandingPlacement.CHAMPION, clubName: champion },
        { placement: CompetitionStandingPlacement.RUNNER_UP, clubName: runnerUp },
        { placement: CompetitionStandingPlacement.THIRD_PLACE, clubName: thirdPlace }
      ].filter((standing) => Boolean(standing.clubName))
    };
  }
);
