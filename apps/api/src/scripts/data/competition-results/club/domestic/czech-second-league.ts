import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const CZECH_SECOND_LEAGUE_CODE = 'CZECH_SECOND_LEAGUE';
export const CZECH_SECOND_LEAGUE_URL =
  'https://en.wikipedia.org/wiki/Czech_National_Football_League';

export const CZECH_SECOND_LEAGUE_METADATA: CompetitionDataMetadata = {
  competitionCode: CZECH_SECOND_LEAGUE_CODE,
  name: '捷克足球乙级联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-17',
  sources: [
    { label: '捷乙沿革、历届冠亚军及逐季最终榜链接', url: CZECH_SECOND_LEAGUE_URL },
    {
      label: '联赛官网：1993-94起的全国第二级赛事及现行赛制',
      url: 'https://www.chnliga.cz/text/3-o-chance-narodni-lize'
    },
    {
      label: 'RSSSF：2002-03乙级最终榜，校正英文维基赛季表名次错位',
      url: 'https://www.rsssf.org/tablest/tsje03.html'
    },
    { label: '现杜克拉逐季名次', url: 'https://en.wikipedia.org/wiki/FK_Dukla_Prague' },
    { label: '普日布拉姆逐季名次', url: 'https://en.wikipedia.org/wiki/FK_P%C5%99%C3%ADbram' },
    { label: '比尔森胜利逐季名次', url: 'https://en.wikipedia.org/wiki/FC_Viktoria_Plze%C5%88' }
  ],
  notes: [
    '1993-94至2025-26共33个完赛赛季，采用最终积分榜前三。当前库内11队11冠8亚5季共24条；75条库外名次留空并保留来源，不自动关联球员奖杯。2026-27未完赛不录。',
    '2. liga、Druhá liga、Fotbalová národní liga、Fortuna Národní Liga及Chance Národní Liga统一建档；1993年前I. ČNL与捷克斯洛伐克第二级赛事独立，不合并次数。',
    '按用户确认的项目分段口径，1996-97过渡赛季冠军归布拉格杜克拉5640780，保留当时Dukla及来源链接指向普日布拉姆的说明，不重复计入普日布拉姆131288。',
    '国内二级联赛，基础冠亚季2/0.8/0.5乘默认质量系数0.5，实际为1/0.4/0.25分。每季单冠，不作频率、规模或冠军分摊；升级许可、递补及升降级附加赛不改写最终名次，二队不归一队。',
    '参赛数按赛季报名参赛队口径：1994-95为18队，2015-16为15队，2020-21为14队，其余16队。1997-98及2004-05各有一队成绩被取消，最终有效榜15队，仍保留原16支参赛队口径及备注。',
    '2002-03按RSSSF最终榜记比尔森冠军、Opava亚军、Sparta Praha B季军，不能将二队季军归斯巴达一队。2004-05比尔森递补升级仍记季军；2019-20乙级已完赛，杜克拉季军正常计分，不因顶级联赛保级组和附加赛取消而撤销。'
  ]
};

export const CZECH_SECOND_LEAGUE_CLUBS: SeedClub[] = [
  { uid: '476', name: '布拉格斯巴达' },
  { uid: '474', name: '布拉格斯拉维亚' },
  { uid: '477', name: '比尔森胜利' },
  { uid: '475', name: '利贝雷茨' },
  { uid: '25054603', name: '拉科夫尼克' },
  { uid: '5640780', name: '布拉格杜克拉' },
  { uid: '131288', name: '普日布拉姆' },
  { uid: '1300301', name: '俄斯特拉发矿工' },
  { uid: '468', name: '亚布洛内茨' },
  { uid: '136156', name: '博莱斯拉夫' },
  { uid: '1300309', name: '特普利采' },
  { uid: '465', name: '布尔诺' },
  { uid: '473', name: '奥洛莫茨' },
  { uid: '466', name: '德诺维茨' },
  { uid: '478', name: '日兹科夫胜利' }
];

export const CZECH_SECOND_LEAGUE_EXPECTED_COUNTS: Record<string, [number, number, number]> = {
  布拉格斯巴达: [0, 0, 0],
  布拉格斯拉维亚: [0, 0, 0],
  比尔森胜利: [1, 1, 1],
  利贝雷茨: [0, 0, 0],
  拉科夫尼克: [0, 0, 0],
  布拉格杜克拉: [3, 0, 1],
  普日布拉姆: [0, 2, 1],
  俄斯特拉发矿工: [0, 1, 0],
  亚布洛内茨: [1, 0, 0],
  博莱斯拉夫: [1, 0, 1],
  特普利采: [0, 1, 0],
  布尔诺: [2, 1, 1],
  奥洛莫茨: [2, 0, 0],
  德诺维茨: [0, 1, 0],
  日兹科夫胜利: [1, 1, 0]
};

// 来源球队保留原文，库外名次只写届次备注，不按近似名称推定历史继承。
const PODIUM_ROWS: Array<[string, string, string, string]> = [
  ['1993-94', 'Jablonec', 'Benešov', 'Opava'],
  ['1994-95', 'Uherské Hradiště', 'Opava', 'LeRK Brno'],
  ['1995-96', 'Karviná', 'Teplice', 'Poštorná'],
  ['1996-97', 'Dukla', 'Lázně Bohdaneč', 'Zlín'],
  ['1997-98', 'Blšany', 'Karviná', 'Bohemians Prague'],
  ['1998-99', 'Bohemians Prague', 'České Budějovice', 'Synot'],
  ['1999-00', 'Synot', 'Viktoria Plzeň', 'Ratíškovice'],
  ['2000-01', 'Hradec Králové', 'Opava', 'Ratíškovice'],
  ['2001-02', 'České Budějovice', 'Zlín', 'Mladá Boleslav'],
  ['2002-03', 'Viktoria Plzeň', 'Opava', 'Sparta Praha B'],
  ['2003-04', 'Mladá Boleslav', 'Drnovice', 'Bohemians Prague'],
  ['2004-05', 'Most', 'Vysočina Jihlava', 'Viktoria Plzeň'],
  ['2005-06', 'Kladno', 'Dynamo České Budějovice', 'Ústí nad Labem'],
  ['2006-07', 'Viktoria Žižkov', 'Bohemians 1905', 'HFK Olomouc'],
  ['2007-08', 'Bohemians Prague (Střížkov)', 'Příbram', 'Opava'],
  ['2008-09', 'Bohemians 1905', 'Čáslav', 'Jihlava'],
  ['2009-10', 'Hradec Králové', 'Ústí nad Labem', 'Tescoma Zlín'],
  ['2010-11', 'Dukla Prague', 'Viktoria Žižkov', 'Jihlava'],
  ['2011-12', 'Ústí nad Labem', 'Jihlava', 'Sokolov'],
  ['2012-13', 'Znojmo', 'Bohemians 1905', 'HFK Olomouc'],
  ['2013-14', 'České Budějovice', 'Hradec Králové', 'Táborsko'],
  ['2014-15', 'Sigma Olomouc', 'Varnsdorf', 'Zlín'],
  ['2015-16', 'Karviná', 'Hradec Králové', 'Znojmo'],
  ['2016-17', 'Sigma Olomouc', 'Baník Ostrava', 'Opava'],
  ['2017-18', 'Opava', 'Příbram', 'Pardubice'],
  ['2018-19', 'Dynamo České Budějovice', 'Vysočina Jihlava', 'Zbrojovka Brno'],
  ['2019-20', 'Pardubice', 'Zbrojovka Brno', 'Dukla Prague'],
  ['2020-21', 'Hradec Králové', 'Líšeň', 'Prostějov'],
  ['2021-22', 'Zbrojovka Brno', 'Vlašim', 'Opava'],
  ['2022-23', 'Karviná', 'Vyškov', 'Příbram'],
  ['2023-24', 'Dukla Prague', 'Sigma Olomouc B', 'Táborsko'],
  ['2024-25', 'Zlín', 'Chrudim', 'Vyškov'],
  ['2025-26', 'Zbrojovka Brno', 'Táborsko', 'Artis Brno']
];

const aliases: Record<string, string> = {
  Jablonec: '亚布洛内茨',
  Teplice: '特普利采',
  'Mladá Boleslav': '博莱斯拉夫',
  Drnovice: '德诺维茨',
  'Viktoria Žižkov': '日兹科夫胜利',
  'Sigma Olomouc': '奥洛莫茨',
  'Baník Ostrava': '俄斯特拉发矿工',
  'Zbrojovka Brno': '布尔诺',

  'Viktoria Plzeň': '比尔森胜利',
  'Dukla Prague': '布拉格杜克拉',
  Příbram: '普日布拉姆'
};
const placements = [
  CompetitionStandingPlacement.CHAMPION,
  CompetitionStandingPlacement.RUNNER_UP,
  CompetitionStandingPlacement.THIRD_PLACE
];
const labels = ['冠军', '亚军', '季军'];
const specialRemarks: Record<string, string> = {
  '1996-97':
    '当时名FC Dukla，来源链接通常指向普日布拉姆；按用户确认的FM截图口径，该过渡赛季冠军归现布拉格杜克拉5640780，不重复计入普日布拉姆。',
  '1997-98': 'Ústí nad Labem未完成赛程，成绩取消；初始16队、有效最终榜15队。',
  '2002-03':
    '按RSSSF最终榜：Viktoria Plzen冠军、Opava亚军、Sparta Praha B季军；英文维基赛季表存在名次及数据错位，不采用其Jihlava亚军、Mladá Boleslav季军。斯巴达B队季军不归一队。',
  '2004-05':
    'Bohemians成绩取消，初始16队、有效最终榜15队。比尔森胜利最终季军，因Drnovice未获顶级联赛许可递补升级，不改记亚军。',
  '2011-12': '冠军Ústí nad Labem因球场条件未能升级，仍保留联赛冠军，不按升级球队改写前三。',
  '2014-15': '亚军Varnsdorf放弃升级、Zlín递补升级，仍按最终积分榜记录前三。',
  '2015-16': '本赛季实际15队，不统一套用16队。',
  '2019-20': '乙级完成30轮，正常授冠及记录前三；升降级附加赛取消不撤销杜克拉季军。',
  '2020-21': '受前季升降级安排影响，本赛季14队、26轮；不按16队套填。',
  '2023-24': '亚军Sigma Olomouc B为二队，不能参加升级或附加赛，不归奥洛莫茨一队，也不改写联赛名次。'
};

export const CZECH_SECOND_LEAGUE_PATCHES: SeedCompetitionPatch[] = PODIUM_ROWS.map(
  ([season, champion, runnerUp, thirdPlace]) => {
    const start = Number(season.slice(0, 4));
    const names = [champion, runnerUp, thirdPlace];
    const clubNames = names.map((name) =>
      season === '1996-97' && name === 'Dukla' ? '布拉格杜克拉' : aliases[name]
    );
    const missing = names.flatMap((name, index) =>
      clubNames[index] ? [] : [`${labels[index]}${name}`]
    );
    const pageSeason =
      season === '1999-00' ? '1999%E2%80%932000' : season.replace('-', '%E2%80%93');
    const pageCompetition = start <= 2012 ? 'Czech_2._Liga' : 'Czech_National_Football_League';
    return {
      competitionCode: CZECH_SECOND_LEAGUE_CODE,
      name: season,
      season,
      year: start + 1,
      quantity:
        season === '1994-95' ? 18 : season === '2015-16' ? 15 : season === '2020-21' ? 14 : 16,
      host: '捷克，主客场联赛',
      externalUrl: `https://en.wikipedia.org/wiki/${pageSeason}_${pageCompetition}`,
      standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
      championGroupKey: null,
      championShare: null,
      remark: [
        names
          .map((name, index) => `${labels[index]}${clubNames[index] ?? name}（来源名${name}）`)
          .join('，') + '。',
        missing.length ? `库外名次留空：${missing.join('、')}。` : null,
        specialRemarks[season]
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, index) =>
        clubNames[index]
          ? [
              {
                placement: placements[index],
                clubName: clubNames[index],
                remark:
                  season === '1996-97' && index === 0
                    ? '赛季最终冠军；当时名FC Dukla，按用户确认的FM截图口径归现布拉格杜克拉，不重复计入普日布拉姆。'
                    : `赛季最终${labels[index]}；来源名${name}。`
              }
            ]
          : []
      )
    };
  }
);
