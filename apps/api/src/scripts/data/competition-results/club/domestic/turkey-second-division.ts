import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';
import { TURKEY_SUPER_LIG_CLUBS } from './turkey-super-lig.js';

export const TURKEY_SECOND_DIVISION_CODE = 'TURKEY_SECOND_DIVISION';
export const TURKEY_SECOND_DIVISION_URL = 'https://en.wikipedia.org/wiki/TFF_2._Lig#League_history';
export const TURKEY_SECOND_DIVISION_CLUBS = TURKEY_SUPER_LIG_CLUBS;
export const TURKEY_SECOND_DIVISION_METADATA: CompetitionDataMetadata = {
  competitionCode: TURKEY_SECOND_DIVISION_CODE,
  name: '土耳其足球乙级联赛（旧）',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-07',
  sources: [
    { label: '旧二级联赛沿革及历季分组，2001年后第三级别不纳入', url: TURKEY_SECOND_DIVISION_URL },
    { label: '土耳其足协历届冠军档案', url: 'https://www.tff.org/default.aspx?pageID=563' },
    {
      label: '特拉布宗各赛季级别及排名',
      url: 'https://en.wikipedia.org/wiki/List_of_Trabzonspor_seasons'
    },
    {
      label: '1971-72红组最终积分榜',
      url: 'https://tr.wikipedia.org/wiki/1971-72_T%C3%BCrkiye_2._Futbol_Ligi'
    },
    {
      label: '1972-73红组最终积分榜',
      url: 'https://tr.wikipedia.org/wiki/1972-73_T%C3%BCrkiye_2._Futbol_Ligi'
    },
    {
      label: '1973-74两组冠军及组间比赛用途',
      url: 'https://tr.wikipedia.org/wiki/1973-74_T%C3%BCrkiye_2._Futbol_Ligi'
    },
    {
      label: '1997-98首阶段、分类组与最终升级组分别列出',
      url: 'https://tr.wikipedia.org/wiki/1997-98_T%C3%BCrkiye_2._Futbol_Ligi'
    }
  ],
  notes: [
    '仅1963-64至2000-01第二级别阶段，共38个赛季，1966-67至1991-92分组分别建档后78届；2001-02起另建TFF 1. Lig，现代TFF 2. Lig为第三级别，不纳入。',
    '只关联库内特拉布宗体育1971-72、1972-73红组亚军及1973-74红组冠军，共1冠2亚3条；库外冠军保留原文备注，其余名次留空，不新增球队、不自动关联球员。参赛数本批未逐季核完，留空。',
    '1966-79红白组、1979-80 A/B组、1980-81及1983-92 A/B/C组、1981-83 A/B/C/D组分别建档；同季championShare包含全部官方组冠军，次数及亚季军分不折减。',
    '1973-74组间0-0、点球宗古尔达克4-3胜，用于确定青年及体育部杯参赛队；足协仍列宗古尔达克与特拉布宗两队冠军，特拉布宗红组冠军按1/2计0.5分，不能改记总亚军。',
    '1965-66足协冠军档案列Eskişehirspor及Altınordu，逐季资料又分最终组冠亚；无库内对应球队，本批仅保留冲突说明，不推定两组冠军或录入争议名次。',
    '1992-93起采用最终升级组排名，不录首阶段及分类组前三；伊斯坦布尔BB1997-98首阶段第三、分类组第一均非全国季军，1992-93及1996-97冠军属于当时第三级别，不录。1461 Trabzon及二队成绩不转母队。',
    '沿用国内二级联赛实际冠亚季1/0.4/0.25分；特拉布宗一冠0.5分、两亚各0.4分，共1.3分，不新增计分规则。'
  ]
};

// 分组依当届资料标注；首阶段和分类保级组不作为独立荣誉届次。
const GROUP_WINNERS: Array<[start: number, groups: string[], winners: string[]]> = [
  [1966, ['红', '白'], ['Mersin İdman Yurdu', 'Bursaspor']],
  [1967, ['红', '白'], ['İstanbulspor', 'İzmirspor']],
  [1968, ['红', '白'], ['MKE Ankaragücü', 'Samsunspor']],
  [1969, ['红', '白'], ['Karşıyaka', 'Boluspor']],
  [1970, ['红', '白'], ['Adanaspor', 'Giresunspor']],
  [1971, ['红', '白'], ['PTT', 'Şekerspor']],
  [1972, ['红', '白'], ['Kayserispor', 'Adana Demirspor']],
  [1973, ['红', '白'], ['Trabzonspor', 'Zonguldakspor']],
  [1974, ['红', '白'], ['Orduspor', 'Balıkesirspor']],
  [1975, ['红', '白'], ['Mersin İdman Yurdu', 'Samsunspor']],
  [1976, ['红', '白'], ['Diyarbakırspor', 'MKE Ankaragücü']],
  [1977, ['红', '白'], ['MKE Kırıkkalespor', 'Göztepe']],
  [1978, ['红', '白'], ['Gaziantepspor', 'Çaykur Rizespor']],
  [1979, ['A', 'B'], ['Mersin İdman Yurdu', 'Kocaelispor']],
  [1980, ['A', 'B', 'C'], ['Göztepe', 'Sakaryaspor', 'Diyarbakırspor']],
  [1981, ['A', 'B', 'C', 'D'], ['Sarıyer', 'Antalyaspor', 'Mersin İdman Yurdu', 'Samsunspor']],
  [1982, ['A', 'B', 'C', 'D'], ['Karagümrük', 'Denizlispor', 'Gençlerbirliği', 'Orduspor']],
  [1983, ['A', 'B', 'C'], ['Eskişehirspor', 'Altay', 'Malatyaspor']],
  [1984, ['A', 'B', 'C'], ['Çaykur Rizespor', 'Kayserispor', 'Samsunspor']],
  [1985, ['A', 'B', 'C'], ['Diyarbakırspor', 'Boluspor', 'Antalyaspor']],
  [1986, ['A', 'B', 'C'], ['Adana Demirspor', 'Karşıyaka', 'Sakaryaspor']],
  [1987, ['A', 'B', 'C'], ['Adanaspor', 'Kahramanmaraşspor', 'Konyaspor']],
  [1988, ['A', 'B', 'C'], ['Gençlerbirliği', 'Bursaspor Amatör', 'Zeytinburnuspor']],
  [1989, ['A', 'B', 'C'], ['Bakırköyspor', 'Aydınspor', 'Gaziantepspor']],
  [1990, ['A', 'B', 'C'], ['Samsunspor', 'Altay', 'Adana Demirspor']],
  [1991, ['A', 'B', 'C'], ['Kocaelispor', 'Karşıyaka', 'Kayserispor']]
];
const SINGLE_WINNERS: Array<[start: number, champion: string]> = [
  [1963, 'Şekerspor'],
  [1964, 'Vefa'],
  [1965, 'Eskişehirspor / Altınordu（足协档案列两队，最终组冠亚口径待核）'],
  [1992, 'Samsunspor'],
  [1993, 'Petrol Ofisi'],
  [1994, 'Karşıyaka'],
  [1995, 'Çanakkale Dardanelspor'],
  [1996, 'Kardemir D.Ç. Karabükspor'],
  [1997, 'Erzurumspor'],
  [1998, 'Vanspor'],
  [1999, 'Yimpaş Yozgatspor'],
  [2000, 'Göztepe']
];

function buildEdition(
  start: number,
  champion: string,
  group?: string,
  share?: number
): SeedCompetitionPatch {
  const season = `${start}-${start === 1999 ? '2000' : String(start + 1).slice(-2)}`;
  const trabzon = group === '红' && start >= 1971 && start <= 1973;
  const championPlacement = start === 1973;
  return {
    competitionCode: TURKEY_SECOND_DIVISION_CODE,
    name: `${season}${group ? ` ${group}组` : ''}`,
    season,
    year: start + 1,
    quantity: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championShare: share ?? null,
    championGroupKey: share ? `${TURKEY_SECOND_DIVISION_CODE}:${season}` : null,
    externalUrl:
      trabzon || start === 1997
        ? `https://tr.wikipedia.org/wiki/${start}-${String(start + 1).slice(-2)}_T%C3%BCrkiye_2._Futbol_Ligi`
        : 'https://www.tff.org/default.aspx?pageID=563',
    remark: [
      `${group ? `${group}组` : '足协档案'}冠军：${champion}。`,
      champion === 'Trabzonspor'
        ? '关联库内特拉布宗体育UID1879。'
        : '冠军球队未入库，名次留空；其余未关联名次亦留空。',
      group
        ? `该季${share}个组冠军按1/${share}分摊冠军分，分母包含库外球队；次数及亚季军分不折减。`
        : null,
      trabzon && !championPlacement
        ? `特拉布宗体育为红组亚军，并非全国统一亚军；${start === 1971 ? 'PTT39分、特拉布宗37分、Orduspor33分' : 'Kayserispor与特拉布宗同为39分，按净胜差分列前二'}。`
        : null,
      trabzon && championPlacement
        ? '足协同时列Zonguldakspor与Trabzonspor冠军；组间点球4-3负于宗古尔达克不取消红组冠军，不能改记全国亚军。'
        : null,
      start >= 1992 ? '只采用最终升级组排名，首阶段分组及分类组名次、升级附加赛不另记荣誉。' : null,
      start === 1997
        ? '最终升级组前三Erzurumspor、Adanaspor、Denizlispor；伊斯坦布尔BB首阶段第三、分类组第一均不记全国前三。'
        : null,
      start === 1965
        ? '足协档案与最终组冠亚说明存在口径差异；无库内对应球队，暂不录争议名次或推定分组。'
        : null,
      start === 1988 && group === 'B'
        ? 'Bursaspor Amatör为二队，因资格不能升级；冠军不因升级资格取消，也不转给布尔萨一线队。'
        : null
    ]
      .filter(Boolean)
      .join(' '),
    standings: trabzon
      ? [
          {
            clubName: '特拉布宗体育',
            placement: championPlacement
              ? CompetitionStandingPlacement.CHAMPION
              : CompetitionStandingPlacement.RUNNER_UP,
            remark: championPlacement
              ? '红组冠军，足协与宗古尔达克同列冠军，按1/2计0.5分。'
              : '红组亚军，按0.4分计，非全国统一亚军。'
          }
        ]
      : []
  };
}

export const TURKEY_SECOND_DIVISION_PATCHES: SeedCompetitionPatch[] = [
  ...SINGLE_WINNERS.map(([start, champion]) => buildEdition(start, champion)),
  ...GROUP_WINNERS.flatMap(([start, groups, winners]) =>
    groups.map((group, i) => buildEdition(start, winners[i], group, groups.length))
  )
].sort((a, b) => a.year! - b.year!);
