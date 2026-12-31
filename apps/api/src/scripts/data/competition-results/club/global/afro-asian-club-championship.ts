import { expansionAliases, syncExpansionSources } from '../../../club-expansion-sources.js';
import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const AFRO_ASIAN_CLUB_CHAMPIONSHIP_CODE = 'AFRO_ASIAN_CLUB_CHAMPIONSHIP';
export const AFRO_ASIAN_CLUB_CHAMPIONSHIP_URL =
  'https://en.wikipedia.org/wiki/Afro-Asian_Club_Championship';
export const AFRO_ASIAN_CLUB_CHAMPIONSHIP_METADATA: CompetitionDataMetadata = {
  competitionCode: AFRO_ASIAN_CLUB_CHAMPIONSHIP_CODE,
  name: '亚非俱乐部锦标赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'global',
  lastVerifiedAt: '2026-12-18',
  sources: [
    {
      label: '亚非俱乐部锦标赛沿革、通行届次、前身队名及累计冠亚军',
      url: AFRO_ASIAN_CLUB_CHAMPIONSHIP_URL
    },
    {
      label: 'RSSSF逐届决赛、实际比赛日期及取消届次',
      url: 'https://www.rsssf.org/tablesa/afras.html'
    }
  ],
  notes: [
    '由CAF与AFC认可，非洲冠军俱乐部赛事冠军对阵亚洲俱乐部锦标赛冠军；1986至1998通行届次共11届完赛，2000正式停办。1986、1987单场，其后主客场两回合，每届只计一次。',
    '采用CLUB_INTERNATIONAL_LEVEL_4_CUP，与美洲洲际杯同档，国际四级、GLOBAL关联CAF与AFC，冠军2分、亚军1分，不叠加单一足联、国家、频率或比赛规模系数，不分摊冠军。',
    '仅关联当前库内12队8冠8亚共16条、24分；6个库外名次在届次备注保留原始队名和结果，不新增俱乐部、不自动关联球员，dataComplete=false。',
    'name与season保存通行届次，year记录实际结束年，具体比赛日期另列备注：1986届1987完赛、1987届1988完赛、1988届1989完赛、1989届1990完赛、1992届1993完赛、1993届1994完赛、1998届1999完赛。1993与1994虽同年结束仍为两届，不合并或折半。',
    'Furukawa Electric归千叶市原，Yomiuri归东京绿茵，Ilhwa Chunma／Cheonan Ilhwa Chunma归城南FC；保留来源旧名。Daewoo Royals为釜山IPark，不能转给城南FC；Al-Hilal为利雅得新月，不混同苏丹或利比亚球队。',
    '1990、1991未举办，1999届取消，不建荣誉；最后实际比赛在1999年，对应1998届。2025复办仅找到计划报道，未核到新增完赛结果，不预录；世俱杯、新国际足联洲际杯及非亚国家杯均独立。',
    '1994总比分2-2，泰国农民银行凭客场进球胜扎马雷克；1997总比分2-2，扎马雷克凭客场进球胜浦项制铁，均不记并列冠军或平分分值。'
  ]
};
export const AFRO_ASIAN_CLUB_CHAMPIONSHIP_CLUBS: SeedClub[] = [
  { uid: '106755', name: '扎马雷克', countryName: '埃及', confederationCode: 'CAF' },
  { uid: '106756', name: '开罗国民', countryName: '埃及', confederationCode: 'CAF' },
  { uid: '5340079', name: '塞蒂夫', countryName: '阿尔及利亚', confederationCode: 'CAF' },
  { uid: '1201001', name: '卡萨布兰卡维达德', countryName: '摩洛哥', confederationCode: 'CAF' },
  { uid: '1860', name: '泰国农民银行', countryName: '泰国', confederationCode: 'AFC' },
  { uid: '200373', name: '城南FC', countryName: '韩国', confederationCode: 'AFC' },
  { uid: '1201011', name: '卡萨布兰卡拉贾', countryName: '摩洛哥', confederationCode: 'CAF' },
  { uid: '106818', name: '浦项制铁', countryName: '韩国', confederationCode: 'AFC' },
  { uid: '1187', name: '千叶市原', countryName: '日本', confederationCode: 'AFC' },
  { uid: '1196', name: '东京绿茵', countryName: '日本', confederationCode: 'AFC' },
  { uid: '102853', name: '萨德', countryName: '卡塔尔', confederationCode: 'AFC' },
  { uid: '102852', name: '利雅得新月', countryName: '沙特阿拉伯', confederationCode: 'AFC' }
];
export const AFRO_ASIAN_CLUB_CHAMPIONSHIP_EXPECTED = { editions: 11, standings: 16 };
export const AFRO_ASIAN_CLUB_CHAMPIONSHIP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  扎马雷克: [2, 1],
  开罗国民: [1, 0],
  塞蒂夫: [1, 0],
  卡萨布兰卡维达德: [1, 0],
  泰国农民银行: [1, 1],
  城南FC: [1, 0],
  卡萨布兰卡拉贾: [1, 0],
  浦项制铁: [0, 2],
  千叶市原: [0, 1],
  东京绿茵: [0, 1],
  萨德: [0, 1],
  利雅得新月: [0, 1]
};
export const AFRO_ASIAN_CLUB_CHAMPIONSHIP_EXPECTED_SCORES: Record<string, number> = {
  扎马雷克: 5,
  开罗国民: 2,
  塞蒂夫: 2,
  卡萨布兰卡维达德: 2,
  泰国农民银行: 3,
  城南FC: 2,
  卡萨布兰卡拉贾: 2,
  浦项制铁: 2,
  千叶市原: 1,
  东京绿茵: 1,
  萨德: 1,
  利雅得新月: 1
};
const SOURCE_CLUBS: Record<string, string> = {
  ...expansionAliases('ALL'),
  Zamalek: '扎马雷克',
  'Al Ahly': '开罗国民',
  'ES Sétif': '塞蒂夫',
  'Wydad Casablanca': '卡萨布兰卡维达德',
  'Thai Farmers Bank': '泰国农民银行',
  'Cheonan Ilhwa Chunma': '城南FC',
  'Raja Casablanca': '卡萨布兰卡拉贾',
  'Pohang Steelers': '浦项制铁',
  'Furukawa Electric': '千叶市原',
  Yomiuri: '东京绿茵',
  'Al-Sadd': '萨德',
  'Al-Hilal (Riyadh)': '利雅得新月'
};

type FinalRow = {
  season: string;
  year: number;
  champion: string;
  runnerUp: string;
  dates: string[];
  score: string;
  note?: string;
};
// 决赛原始队名与日期，库外队不创建实体；两回合记作一届。
export const AFRO_ASIAN_CLUB_CHAMPIONSHIP_FINALS: FinalRow[] = [
  {
    season: '1986',
    year: 1987,
    champion: 'Daewoo Royals',
    runnerUp: 'FAR Rabat',
    dates: ['1987-01-16'],
    score: '单场2-0',
    note: 'Daewoo Royals为釜山IPark前身，不能归城南FC。'
  },
  {
    season: '1987',
    year: 1988,
    champion: 'Zamalek',
    runnerUp: 'Furukawa Electric',
    dates: ['1988-02-05'],
    score: '单场2-0',
    note: '古河电工为千叶市原前身。'
  },
  {
    season: '1988',
    year: 1989,
    champion: 'Al Ahly',
    runnerUp: 'Yomiuri',
    dates: ['1989-09-02', '1989-09-22'],
    score: '两回合总比分4-1',
    note: '读卖Yomiuri为东京绿茵前身，不归川崎前锋。'
  },
  {
    season: '1989',
    year: 1990,
    champion: 'ES Sétif',
    runnerUp: 'Al-Sadd',
    dates: ['1990-01-12', '1990-01-19'],
    score: '两回合总比分5-1'
  },
  {
    season: '1992',
    year: 1993,
    champion: 'Club Africain',
    runnerUp: 'Al-Hilal (Riyadh)',
    dates: ['1992-12-26', '1993-01-06'],
    score: '两回合总比分4-3',
    note: '新月为沙特利雅得新月；跨年两回合仍归1992届。'
  },
  {
    season: '1993',
    year: 1994,
    champion: 'Wydad Casablanca',
    runnerUp: 'PAS Tehran',
    dates: ['1993-12-31', '1994-01-16'],
    score: '两回合总比分2-0',
    note: '与同年完赛的1994届分别计分。'
  },
  {
    season: '1994',
    year: 1994,
    champion: 'Thai Farmers Bank',
    runnerUp: 'Zamalek',
    dates: ['1994-09-11', '1994-09-21'],
    score: '总比分2-2，泰国农民银行凭客场进球夺冠',
    note: '冠军客场1-2、主场1-0，非并列冠军。'
  },
  {
    season: '1995',
    year: 1995,
    champion: 'Espérance de Tunis',
    runnerUp: 'Thai Farmers Bank',
    dates: ['1995-08-29', '1995-10-07'],
    score: '两回合总比分4-1'
  },
  {
    season: '1996',
    year: 1996,
    champion: 'Cheonan Ilhwa Chunma',
    runnerUp: 'Orlando Pirates',
    dates: ['1996-05-04', '1996-05-18'],
    score: '两回合总比分5-0',
    note: '天安一和天马归城南FC，与大宇皇家／釜山IPark不同。'
  },
  {
    season: '1997',
    year: 1997,
    champion: 'Zamalek',
    runnerUp: 'Pohang Steelers',
    dates: ['1997-11-16', '1997-12-05'],
    score: '总比分2-2，扎马雷克凭客场进球夺冠',
    note: '冠军客场1-2、主场1-0，非并列冠军。'
  },
  {
    season: '1998',
    year: 1999,
    champion: 'Raja Casablanca',
    runnerUp: 'Pohang Steelers',
    dates: ['1999-04-11', '1999-04-25'],
    score: '两回合总比分3-2',
    note: '最后完赛届次为1998届，实际1999年比赛；不另建1999荣誉。'
  }
];
const placements = [CompetitionStandingPlacement.CHAMPION, CompetitionStandingPlacement.RUNNER_UP];
const labels = ['冠军', '亚军'];
const individualPageSeasons = new Set(['1987', '1988', '1989', '1993', '1994', '1997', '1998']);

export const AFRO_ASIAN_CLUB_CHAMPIONSHIP_PATCHES: SeedCompetitionPatch[] =
  AFRO_ASIAN_CLUB_CHAMPIONSHIP_FINALS.map((row) => {
    const names = [row.champion, row.runnerUp];
    const missing = names.flatMap((name, index) =>
      SOURCE_CLUBS[name] ? [] : [labels[index] + name]
    );
    return {
      competitionCode: AFRO_ASIAN_CLUB_CHAMPIONSHIP_CODE,
      name: row.season,
      season: row.season,
      year: row.year,
      quantity: 2,
      host: null,
      externalUrl: individualPageSeasons.has(row.season)
        ? 'https://en.wikipedia.org/wiki/' + row.season + '_Afro-Asian_Club_Championship'
        : 'https://www.rsssf.org/tablesa/afras.html',
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championGroupKey: null,
      championShare: null,
      includeInStats: true,
      remark: [
        '冠军' + row.champion + '，亚军' + row.runnerUp + '，' + row.score + '。',
        '比赛日期：' +
          row.dates.join('、') +
          '。通行届次' +
          row.season +
          '，实际结束年' +
          row.year +
          '。',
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
  patches: AFRO_ASIAN_CLUB_CHAMPIONSHIP_PATCHES,
  metadata: AFRO_ASIAN_CLUB_CHAMPIONSHIP_METADATA,
  clubs: AFRO_ASIAN_CLUB_CHAMPIONSHIP_CLUBS,
  expected: AFRO_ASIAN_CLUB_CHAMPIONSHIP_EXPECTED,
  counts: AFRO_ASIAN_CLUB_CHAMPIONSHIP_EXPECTED_COUNTS,
  scores: AFRO_ASIAN_CLUB_CHAMPIONSHIP_EXPECTED_SCORES,
  units: [2, 1]
});
