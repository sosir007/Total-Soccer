import { expansionAliases, syncExpansionSources } from '../../../club-expansion-sources.js';
import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const ARAB_CLUB_CHAMPIONS_CUP_CODE = 'ARAB_CLUB_CHAMPIONS_CUP';
export const ARAB_CLUB_CHAMPIONS_CUP_URL = 'https://en.wikipedia.org/wiki/Arab_Club_Champions_Cup';
export const ARAB_CLUB_CHAMPIONS_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: ARAB_CLUB_CHAMPIONS_CUP_CODE,
  name: '阿拉伯俱乐部冠军杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'custom',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '赛事沿革、历次更名及累计冠亚军', url: ARAB_CLUB_CHAMPIONS_CUP_URL },
    {
      label: '历届决赛及跨年赛季',
      url: 'https://en.wikipedia.org/wiki/List_of_Arab_Club_Champions_Cup_finals'
    },
    { label: 'RSSSF历届冠军及决赛结果', url: 'https://www.rsssf.org/tablesa/arabchamp.html' },
    {
      label: '1992届详细赛果：亚军为Qatar Doha的Al-Arabi，实际1993-02-18决赛',
      url: 'https://www.rsssf.org/tablesa/arabchamp92.html'
    },
    {
      label: '多哈阿拉伯人自身赛事记录：1992亚军',
      url: 'https://en.wikipedia.org/wiki/Al-Arabi_SC_(Qatar)'
    },
    {
      label: '2002届延期至2003-02-02结束',
      url: 'https://en.wikipedia.org/wiki/2002_Arab_Unified_Club_Championship'
    },
    {
      label: '2019-20届决赛延期至2021-08-21',
      url: 'https://en.wikipedia.org/wiki/2019–20_Arab_Club_Champions_Cup'
    },
    { label: '阿拉伯足联2026至2029后续赛事规划，现行而非停办', url: 'https://uafa-ac.com/20128/' }
  ],
  notes: [
    '阿拉伯足联UAFA主办的区域俱乐部赛事，范围跨AFC和CAF，1981-82至2023共30个授冠届次。冠军杯、2002/2003阿拉伯统一俱乐部锦标赛、Arab Champions League、UAFA Club Cup及2017后各冠名沿同一赛事历史统计；保留现行状态。',
    '按用户确认采用CLUB_OTHER_LEVEL_1_CUP，其他一级杯赛、CUSTOM关联AFC与CAF，无单一主属足联；冠亚军2/1分，不额外乘足联、国家、频率、规模或冠军分摊系数。只录最终冠亚军，不扩录季殿军。',
    '只关联现有14队16冠13亚共29条、45分；其余31个库外冠亚军保留原始结果及来源，不新增俱乐部或自动关联球员，完整性标否。各届全赛事参赛数未逐一核准留空，不将现代37队或决赛两队套用全部历史。',
    'name和season保留所属届次／赛季，year记录实际结束年：首届1981-82，1992届实际1993、2002届实际2003、2019-20届实际2021结束。2002与2003两届分别保留，不因同年完赛而合并或折半；2019-20延期不另建2021。',
    '1992亚军经单届RSSSF积分表与球队资料确认是卡塔尔多哈阿拉伯人UID102859；RSSSF总表国别UAE为误标。2012-13亚军Al-Arabi为科威特同名队，不能关联多哈阿拉伯人。吉达联合、利雅得青年、新月、胜利、开罗国民按国家和UID区别其他同名球队。',
    '1984、1985、1986为决赛循环赛，取最终前二，FINAL_ONLY仅表示本批两名次形态，不宣称有决赛。1988、1994、2003-04、2019-20的点球决胜只记录唯一冠军；两回合赛事每赛季记一次。',
    '扎耶德冠军杯（2018-19）、穆罕默德六世冠军杯（2019-20）、萨勒曼国王俱乐部杯（2023）为同赛事届次冠名。合并前阿拉伯优胜者杯、阿拉伯超级杯历史独立，不把旧奖杯重复并入本赛事；国家队阿拉伯杯亦独立。1990中止及未举办年份不录，2027/2029未来计划不预录。'
  ]
};

export const ARAB_CLUB_CHAMPIONS_CUP_CLUBS: SeedClub[] = [
  {
    uid: '102852',
    name: '利雅得新月',
    countryName: '沙特阿拉伯',
    confederationCode: 'AFC'
  },
  {
    uid: '1535',
    name: '利雅得青年',
    countryName: '沙特阿拉伯',
    confederationCode: 'AFC'
  },
  {
    uid: '1201011',
    name: '卡萨布兰卡拉贾',
    countryName: '摩洛哥',
    confederationCode: 'CAF'
  },
  {
    uid: '5340079',
    name: '塞蒂夫',
    countryName: '阿尔及利亚',
    confederationCode: 'CAF'
  },
  {
    uid: '106063',
    name: '吉达联合',
    countryName: '沙特阿拉伯',
    confederationCode: 'AFC'
  },
  {
    uid: '1201001',
    name: '卡萨布兰卡维达德',
    countryName: '摩洛哥',
    confederationCode: 'CAF'
  },
  {
    uid: '106756',
    name: '开罗国民',
    countryName: '埃及',
    confederationCode: 'CAF'
  },
  {
    uid: '102853',
    name: '萨德',
    countryName: '卡塔尔',
    confederationCode: 'AFC'
  },
  {
    uid: '106755',
    name: '扎马雷克',
    countryName: '埃及',
    confederationCode: 'CAF'
  },
  {
    uid: '5340080',
    name: 'USM阿尔及尔',
    countryName: '阿尔及利亚',
    confederationCode: 'CAF'
  },
  {
    uid: '131255',
    name: '沙希尔星',
    countryName: '突尼斯',
    confederationCode: 'CAF'
  },
  {
    uid: '102862',
    name: '利雅得胜利',
    countryName: '沙特阿拉伯',
    confederationCode: 'AFC'
  },
  {
    uid: '529013',
    name: '奥兰穆卢迪亚',
    countryName: '阿尔及利亚',
    confederationCode: 'CAF'
  },
  {
    uid: '102859',
    name: '多哈阿拉伯人',
    countryName: '卡塔尔',
    confederationCode: 'AFC'
  }
];
export const ARAB_CLUB_CHAMPIONS_CUP_EXPECTED = { editions: 30, standings: 29 };
export const ARAB_CLUB_CHAMPIONS_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  利雅得新月: [2, 3],
  利雅得青年: [2, 1],
  卡萨布兰卡拉贾: [2, 1],
  塞蒂夫: [2, 0],
  吉达联合: [1, 3],
  卡萨布兰卡维达德: [1, 2],
  开罗国民: [1, 1],
  萨德: [1, 0],
  扎马雷克: [1, 0],
  USM阿尔及尔: [1, 0],
  沙希尔星: [1, 0],
  利雅得胜利: [1, 0],
  奥兰穆卢迪亚: [0, 1],
  多哈阿拉伯人: [0, 1]
};
export const ARAB_CLUB_CHAMPIONS_CUP_EXPECTED_SCORES: Record<string, number> = {
  利雅得新月: 7,
  利雅得青年: 5,
  卡萨布兰卡拉贾: 5,
  塞蒂夫: 4,
  吉达联合: 5,
  卡萨布兰卡维达德: 4,
  开罗国民: 3,
  萨德: 2,
  扎马雷克: 2,
  USM阿尔及尔: 2,
  沙希尔星: 2,
  利雅得胜利: 2,
  奥兰穆卢迪亚: 1,
  多哈阿拉伯人: 1
};
const SOURCE_CLUBS: Record<string, string> = {
  ...expansionAliases('ALL'),
  'Al-Hilal (Riyadh)': '利雅得新月',
  'Al-Shabab (Riyadh)': '利雅得青年',
  'Raja Casablanca': '卡萨布兰卡拉贾',
  'ES Sétif': '塞蒂夫',
  'Al-Ittihad (Jeddah)': '吉达联合',
  'Wydad Casablanca': '卡萨布兰卡维达德',
  'Al Ahly (Cairo)': '开罗国民',
  'Al-Sadd (Doha)': '萨德',
  Zamalek: '扎马雷克',
  'USM Alger': 'USM阿尔及尔',
  'Étoile du Sahel': '沙希尔星',
  'Al-Nassr (Riyadh)': '利雅得胜利',
  'MC Oran': '奥兰穆卢迪亚',
  'Al-Arabi (Doha)': '多哈阿拉伯人'
};

type ResultRow = {
  season: string;
  year: number;
  champion: string;
  runnerUp: string;
  note: string;
};
// 循环赛取最终前二；后续两回合只计一届，库外队名留存供以后人工补关联。
export const ARAB_CLUB_CHAMPIONS_CUP_RESULTS: ResultRow[] = [
  {
    season: '1981-82',
    year: 1982,
    champion: 'Al-Shorta (Baghdad)',
    runnerUp: 'Nejmeh',
    note: '两回合总比分4-2。'
  },
  {
    season: '1984',
    year: 1984,
    champion: 'Al-Ettifaq (Dammam)',
    runnerUp: 'KAC Kénitra',
    note: '决赛循环赛最终前二，无单独决赛。'
  },
  {
    season: '1985',
    year: 1985,
    champion: 'Al-Rasheed (Baghdad)',
    runnerUp: 'USM El-Harrach',
    note: '决赛循环赛最终前二，无单独决赛。'
  },
  {
    season: '1986',
    year: 1986,
    champion: 'Al-Rasheed (Baghdad)',
    runnerUp: 'Espérance de Tunis',
    note: '决赛循环赛最终前二，无单独决赛。'
  },
  {
    season: '1987',
    year: 1987,
    champion: 'Al-Rasheed (Baghdad)',
    runnerUp: 'Al-Ittihad (Jeddah)',
    note: '决赛加时2-1。'
  },
  {
    season: '1988',
    year: 1988,
    champion: 'Al-Ettifaq (Dammam)',
    runnerUp: 'Club Africain',
    note: '决赛1-1，Al-Ettifaq点球4-2。'
  },
  {
    season: '1989',
    year: 1989,
    champion: 'Wydad Casablanca',
    runnerUp: 'Al-Hilal (Riyadh)',
    note: '决赛3-1。'
  },
  {
    season: '1992',
    year: 1993,
    champion: 'Al-Shabab (Riyadh)',
    runnerUp: 'Al-Arabi (Doha)',
    note: '决赛实际1993-02-18举行，Al-Shabab加时2-0；RSSSF单届表确认亚军为Qatar Doha，不按总表UAE误标关联。'
  },
  {
    season: '1993',
    year: 1993,
    champion: 'Espérance de Tunis',
    runnerUp: 'Al-Muharraq',
    note: '决赛3-0。'
  },
  {
    season: '1994',
    year: 1994,
    champion: 'Al-Hilal (Riyadh)',
    runnerUp: 'Al-Ittihad (Jeddah)',
    note: '决赛0-0，Al-Hilal点球4-3。'
  },
  {
    season: '1995',
    year: 1995,
    champion: 'Al-Hilal (Riyadh)',
    runnerUp: 'Espérance de Tunis',
    note: '决赛1-0。'
  },
  {
    season: '1996',
    year: 1996,
    champion: 'Al Ahly (Cairo)',
    runnerUp: 'Raja Casablanca',
    note: '决赛3-1；采用冠军主表及RSSSF，维基沿革正文偶写1995不采用。'
  },
  {
    season: '1997',
    year: 1997,
    champion: 'Club Africain',
    runnerUp: 'Al Ahly (Cairo)',
    note: '决赛加时2-1。'
  },
  {
    season: '1998',
    year: 1998,
    champion: 'WA Tlemcen',
    runnerUp: 'Al-Shabab (Riyadh)',
    note: '决赛3-1。'
  },
  {
    season: '1999',
    year: 1999,
    champion: 'Al-Shabab (Riyadh)',
    runnerUp: 'Al-Jaish (Damascus)',
    note: '决赛2-0；亚军为叙利亚球队，不与伊拉克军队合并。'
  },
  {
    season: '2000',
    year: 2000,
    champion: 'CS Sfaxien',
    runnerUp: 'Al-Jaish (Damascus)',
    note: '决赛加时2-1。'
  },
  {
    season: '2001',
    year: 2001,
    champion: 'Al-Sadd (Doha)',
    runnerUp: 'MC Oran',
    note: '决赛3-1。'
  },
  {
    season: '2002',
    year: 2003,
    champion: 'Al-Ahli (Jeddah)',
    runnerUp: 'Club Africain',
    note: '阿拉伯统一俱乐部锦标赛首届，延期至2003-02-02决赛，Al-Ahli 1-0；保留2002所属届次，不与2003扎马雷克冠军合并。'
  },
  {
    season: '2003',
    year: 2003,
    champion: 'Zamalek',
    runnerUp: 'Al-Kuwait SC',
    note: '阿拉伯统一俱乐部锦标赛第二届，决赛2-1。'
  },
  {
    season: '2003-04',
    year: 2004,
    champion: 'CS Sfaxien',
    runnerUp: 'Ismaily',
    note: '决赛0-0，CS Sfaxien点球4-3。'
  },
  {
    season: '2004-05',
    year: 2005,
    champion: 'Al-Ittihad (Jeddah)',
    runnerUp: 'CS Sfaxien',
    note: '两回合总比分4-1，吉达联合客场2-1、主场2-0。'
  },
  {
    season: '2005-06',
    year: 2006,
    champion: 'Raja Casablanca',
    runnerUp: 'ENPPI',
    note: '两回合总比分3-1，拉贾客场2-1、主场1-0。'
  },
  {
    season: '2006-07',
    year: 2007,
    champion: 'ES Sétif',
    runnerUp: 'Al-Faisaly (Amman)',
    note: '两回合总比分2-1。'
  },
  {
    season: '2007-08',
    year: 2008,
    champion: 'ES Sétif',
    runnerUp: 'Wydad Casablanca',
    note: '两回合总比分2-0。'
  },
  {
    season: '2008-09',
    year: 2009,
    champion: 'Espérance de Tunis',
    runnerUp: 'Wydad Casablanca',
    note: '两回合总比分2-1。'
  },
  {
    season: '2012-13',
    year: 2013,
    champion: 'USM Alger',
    runnerUp: 'Al-Arabi (Kuwait)',
    note: '两回合总比分3-2；亚军为科威特Al-Arabi，不关联多哈阿拉伯人。'
  },
  {
    season: '2017',
    year: 2017,
    champion: 'Espérance de Tunis',
    runnerUp: 'Al-Faisaly (Amman)',
    note: '决赛加时3-2。'
  },
  {
    season: '2018-19',
    year: 2019,
    champion: 'Étoile du Sahel',
    runnerUp: 'Al-Hilal (Riyadh)',
    note: '扎耶德冠军杯，决赛2-1；同一赛事冠名，不另立奖杯。'
  },
  {
    season: '2019-20',
    year: 2021,
    champion: 'Raja Casablanca',
    runnerUp: 'Al-Ittihad (Jeddah)',
    note: '穆罕默德六世冠军杯，决赛延期至2021-08-21，4-4后拉贾点球4-3；保留2019-20，不另建2021。'
  },
  {
    season: '2023',
    year: 2023,
    champion: 'Al-Nassr (Riyadh)',
    runnerUp: 'Al-Hilal (Riyadh)',
    note: '萨勒曼国王俱乐部杯，决赛加时2-1。'
  }
];

const placements = [CompetitionStandingPlacement.CHAMPION, CompetitionStandingPlacement.RUNNER_UP];
const labels = ['冠军', '亚军'];
function editionUrl(season: string) {
  const sourceSeason = season.replace('-', '–');
  const suffix = ['2002', '2003'].includes(season)
    ? 'Arab_Unified_Club_Championship'
    : ['2003-04', '2004-05', '2005-06', '2006-07', '2007-08', '2008-09'].includes(season)
      ? 'Arab_Champions_League'
      : season === '2012-13'
        ? 'UAFA_Club_Cup'
        : season === '2017'
          ? 'Arab_Club_Championship'
          : 'Arab_Club_Champions_Cup';
  return 'https://en.wikipedia.org/wiki/' + sourceSeason + '_' + suffix;
}
export const ARAB_CLUB_CHAMPIONS_CUP_PATCHES: SeedCompetitionPatch[] =
  ARAB_CLUB_CHAMPIONS_CUP_RESULTS.map((row) => {
    const names = [row.champion, row.runnerUp];
    const missing = names.flatMap((name, index) =>
      SOURCE_CLUBS[name] ? [] : [labels[index] + name]
    );
    return {
      competitionCode: ARAB_CLUB_CHAMPIONS_CUP_CODE,
      name: row.season,
      season: row.season,
      year: row.year,
      quantity: null,
      host: null,
      externalUrl: editionUrl(row.season),
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championGroupKey: null,
      championShare: null,
      includeInStats: true,
      remark: [
        '冠军' + row.champion + '，亚军' + row.runnerUp + '。',
        row.note,
        missing.length ? '库外名次留空：' + missing.join('、') + '。' : null
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, index) =>
        SOURCE_CLUBS[name]
          ? [
              {
                placement: placements[index],
                clubName: SOURCE_CLUBS[name],
                remark: '来源名' + name + '。'
              }
            ]
          : []
      )
    };
  });

syncExpansionSources({
  patches: ARAB_CLUB_CHAMPIONS_CUP_PATCHES,
  metadata: ARAB_CLUB_CHAMPIONS_CUP_METADATA,
  clubs: ARAB_CLUB_CHAMPIONS_CUP_CLUBS,
  expected: ARAB_CLUB_CHAMPIONS_CUP_EXPECTED,
  counts: ARAB_CLUB_CHAMPIONS_CUP_EXPECTED_COUNTS,
  scores: ARAB_CLUB_CHAMPIONS_CUP_EXPECTED_SCORES,
  units: [2, 1]
});
