import {
  CHILE_EXPANSION_CLUB_SEEDS,
  CHILE_EXPANSION_SOURCE_NAMES
} from '../../../chile-bosnia-club-seeds.js';
import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';
import { SANTIAGO_MORNING_CLUB_SEED } from '../../../chile-morning-club-seed.js';

export const CHILE_CUP_CODE = 'CHILE_CUP';
export const CHILE_CUP_URL = 'https://en.wikipedia.org/wiki/Copa_Chile';
export const CHILE_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: CHILE_CUP_CODE,
  name: '智利杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-29',
  sources: [
    { label: '智利杯历届冠亚军及历史名称', url: CHILE_CUP_URL },
    {
      label: 'RSSSF历届决赛；1977/1978、1958决胜方式等有分歧',
      url: 'https://www.rsssf.org/tablesc/chilecuphist.html'
    },
    { label: '1958全赛事进球率决定冠军', url: 'https://en.wikipedia.org/wiki/1958_Copa_Chile' },
    {
      label: '1977届Palestino加时4-3夺冠，采用维基主表及单届年份',
      url: 'https://en.wikipedia.org/wiki/1977_Copa_Chile'
    },
    {
      label: '2000决赛：智利大学胜圣地亚哥早晨',
      url: 'https://www.rsssf.org/tablesc/chile00.html'
    },
    { label: '1982决赛小组前二', url: 'https://en.wikipedia.org/wiki/1982_Copa_Polla_Gol' },
    {
      label: '1983决赛小组前二，与共和国杯独立',
      url: 'https://en.wikipedia.org/wiki/1983_Copa_Polla_Gol'
    },
    {
      label: '2019届延至2020年1月22日决赛，仍记2019',
      url: 'https://en.wikipedia.org/wiki/2019_Copa_Chile'
    },
    {
      label: '2026年第46届决赛，智利大学第七冠',
      url: 'https://en.wikipedia.org/wiki/2026_Copa_Chile'
    }
  ],
  notes: [
    '用户本批补齐指定球队后，本赛事关联87条荣誉，45冠42亚；球队实体使用用户正式UID，保留既有记录ID及原计分规则。此前批次范围说明为历史记录，以本条及结构化数据为准。',
    '1958至2026共46届，统一Copa Chile及Copa Preparación、Copa Polla Gol、Copa Polla Lan Chile、Copa Lan Chile、Copa Digeder和1990/1998/2000 Copa Apertura等历史名称。1933-1950旧Campeonato de Apertura、1983共和国杯、1989冬季杯及二级联赛独立杯赛不混入。',
    '仅关联现有12队37冠35亚72条，共81.75分；14家库外俱乐部的9冠11亚20条已核结果保留在届次备注，不自动新建球队，dataComplete=false。仅最终冠亚军，无季殿军，不自动关联球员奖杯。',
    '国内一级杯赛基础3/1.5乘默认质量系数0.5，冠军1.5分、亚军0.75分，无额外频率、规模换算或冠军分摊。2008-09与2009、2014-15与2015分别为不同完整届次，不因结束在同一年而折半。',
    '1977采用当前维基主表、单届页及Palestino荣誉表的年份与加时4-3结果；RSSSF列1978且比分不同，保留分歧但不重复记第二冠。1978不另建届次。',
    '1958决赛2-2，科洛科洛按全赛事进球率优胜，不能记点球决胜；1982与1983为决赛小组，采用前二且不授季军。1983天主教大学另一共和国杯冠军独立，不能混成智利杯两冠。',
    '2019届决赛实际2020-01-22举行，保留2019名称/赛季/年份，不另建2020届。2008-09、2012-13、2013-14、2014-15按完整跨年届次保留，year取届次结束年；多回合或重赛只算同一届。',
    '奥希金斯亚军按逐届决赛为1983、1994，当前维基球队汇总表误写1981、1998；后两届亚军均为Audax。2026决赛1-1后智利大学点球3-2胜科洛科洛。未逐届核准的参赛数留空。'
  ]
};

export const CHILE_CUP_CLUBS: SeedClub[] = [
  { uid: '399', name: '科洛科洛', countryName: '智利' },
  { uid: '404', name: '智利大学', countryName: '智利' },
  { uid: '403', name: '天主教大学', countryName: '智利' },
  { uid: '104359', name: '科布雷罗阿', countryName: '智利' },
  { uid: '120064', name: '西班牙联', countryName: '智利' },
  { uid: '130778', name: '奥达克斯意大利人', countryName: '智利' },
  { uid: '130797', name: '麦哲伦', countryName: '智利' },
  { uid: '130782', name: '比尼亚德尔马埃弗顿', countryName: '智利' },
  { uid: '120921', name: '圣地亚哥流浪者', countryName: '智利' },
  { uid: '104362', name: '瓦奇巴托', countryName: '智利' },
  { uid: '130780', name: '巴勒斯坦人', countryName: '智利' },
  SANTIAGO_MORNING_CLUB_SEED,
  ...CHILE_EXPANSION_CLUB_SEEDS.filter((club) =>
    [
      '科布雷萨尔',
      '奥希金斯',
      '圣费利佩联合',
      '拉塞雷纳',
      '康塞普西翁大学',
      '伊基克',
      '努布伦斯',
      '利马切',
      '塔尔卡流浪者'
    ].includes(club.name)
  )
];
export const CHILE_CUP_EXPECTED = { editions: 46, standings: 87 };
export const CHILE_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  科洛科洛: [14, 6],
  智利大学: [7, 2],
  天主教大学: [4, 8],
  科布雷罗阿: [1, 3],
  西班牙联: [2, 3],
  奥达克斯意大利人: [0, 3],
  麦哲伦: [1, 2],
  比尼亚德尔马埃弗顿: [1, 2],
  圣地亚哥流浪者: [3, 2],
  瓦奇巴托: [1, 1],
  巴勒斯坦人: [3, 2],
  圣地亚哥早晨: [0, 1],
  科布雷萨尔: [1, 0],
  奥希金斯: [0, 2],
  圣费利佩联合: [1, 0],
  拉塞雷纳: [1, 1],
  康塞普西翁大学: [2, 0],
  伊基克: [3, 1],
  努布伦斯: [0, 1],
  利马切: [0, 1],
  塔尔卡流浪者: [0, 1]
};
export const CHILE_CUP_EXPECTED_SCORES: Record<string, number> = {
  科洛科洛: 25.5,
  智利大学: 12,
  天主教大学: 12,
  科布雷罗阿: 3.75,
  西班牙联: 5.25,
  奥达克斯意大利人: 2.25,
  麦哲伦: 3,
  比尼亚德尔马埃弗顿: 3,
  圣地亚哥流浪者: 6,
  瓦奇巴托: 2.25,
  巴勒斯坦人: 6,
  圣地亚哥早晨: 0.75,
  科布雷萨尔: 1.5,
  奥希金斯: 1.5,
  圣费利佩联合: 1.5,
  拉塞雷纳: 2.25,
  康塞普西翁大学: 3,
  伊基克: 5.25,
  努布伦斯: 0.75,
  利马切: 0.75,
  塔尔卡流浪者: 0.75
};

// 已核最终冠亚军；库外球队保留来源名称，不创建实体。
export const CHILE_CUP_FINALS: Array<[string, string, string]> = [
  ['1958', 'Colo-Colo', 'Universidad Católica'],
  ['1959', 'Santiago Wanderers', 'Deportes La Serena'],
  ['1960', 'Deportes La Serena', 'Santiago Wanderers'],
  ['1961', 'Santiago Wanderers', 'Universidad Católica'],
  ['1962', 'Luis Cruz', 'Universidad Católica'],
  ['1974', 'Colo-Colo', 'Santiago Wanderers'],
  ['1975', 'Palestino', 'Lota Schwager'],
  ['1977', 'Palestino', 'Unión Española'],
  ['1979', 'Universidad de Chile', 'Colo-Colo'],
  ['1980', 'Deportes Iquique', 'Colo-Colo'],
  ['1981', 'Colo-Colo', 'Audax Italiano'],
  ['1982', 'Colo-Colo', 'Universidad Católica'],
  ['1983', 'Universidad Católica', "O'Higgins"],
  ['1984', 'Everton', 'Universidad Católica'],
  ['1985', 'Colo-Colo', 'Palestino'],
  ['1986', 'Cobreloa', 'Fernández Vial'],
  ['1987', 'Cobresal', 'Colo-Colo'],
  ['1988', 'Colo-Colo', 'Unión Española'],
  ['1989', 'Colo-Colo', 'Universidad Católica'],
  ['1990', 'Colo-Colo', 'Universidad Católica'],
  ['1991', 'Universidad Católica', 'Cobreloa'],
  ['1992', 'Unión Española', 'Colo-Colo'],
  ['1993', 'Unión Española', 'Cobreloa'],
  ['1994', 'Colo-Colo', "O'Higgins"],
  ['1995', 'Universidad Católica', 'Cobreloa'],
  ['1996', 'Colo-Colo', 'Rangers'],
  ['1998', 'Universidad de Chile', 'Audax Italiano'],
  ['2000', 'Universidad de Chile', 'Santiago Morning'],
  ['2008-09', 'Universidad de Concepción', 'Deportes Ovalle'],
  ['2009', 'Unión San Felipe', 'Deportes Iquique'],
  ['2010', 'Deportes Iquique', 'Deportes Concepción'],
  ['2011', 'Universidad Católica', 'Magallanes'],
  ['2012-13', 'Universidad de Chile', 'Universidad Católica'],
  ['2013-14', 'Deportes Iquique', 'Huachipato'],
  ['2014-15', 'Universidad de Concepción', 'Palestino'],
  ['2015', 'Universidad de Chile', 'Colo-Colo'],
  ['2016', 'Colo-Colo', 'Everton'],
  ['2017', 'Santiago Wanderers', 'Universidad de Chile'],
  ['2018', 'Palestino', 'Audax Italiano'],
  ['2019', 'Colo-Colo', 'Universidad de Chile'],
  ['2021', 'Colo-Colo', 'Everton'],
  ['2022', 'Magallanes', 'Unión Española'],
  ['2023', 'Colo-Colo', 'Magallanes'],
  ['2024', 'Universidad de Chile', 'Ñublense'],
  ['2025', 'Huachipato', 'Deportes Limache'],
  ['2026', 'Universidad de Chile', 'Colo-Colo']
];

const SOURCE_NAMES: Record<string, string> = {
  ...CHILE_EXPANSION_SOURCE_NAMES,
  'Colo-Colo': '科洛科洛',
  'Universidad de Chile': '智利大学',
  'Universidad Católica': '天主教大学',
  Cobreloa: '科布雷罗阿',
  'Unión Española': '西班牙联',
  'Audax Italiano': '奥达克斯意大利人',
  Magallanes: '麦哲伦',
  Everton: '比尼亚德尔马埃弗顿',
  'Santiago Wanderers': '圣地亚哥流浪者',
  Huachipato: '瓦奇巴托',
  Palestino: '巴勒斯坦人',
  'Santiago Morning': '圣地亚哥早晨'
};
const SEASON_URLS: Record<string, string> = {
  '1958': 'https://en.wikipedia.org/wiki/1958_Copa_Chile',
  '1959': 'https://en.wikipedia.org/wiki/1959_Copa_Chile',
  '1960': 'https://en.wikipedia.org/wiki/1960_Copa_Preparación',
  '1961': 'https://en.wikipedia.org/wiki/1961_Copa_Chile_Green_Cross',
  '1962': 'https://en.wikipedia.org/wiki/1962_Copa_Preparación',
  '1974': 'https://en.wikipedia.org/wiki/1974_Copa_Chile',
  '1975': 'https://en.wikipedia.org/wiki/1975_Copa_Chile',
  '1977': 'https://en.wikipedia.org/wiki/1977_Copa_Chile',
  '1979': 'https://en.wikipedia.org/wiki/1979_Copa_Polla_Gol',
  '1980': 'https://en.wikipedia.org/wiki/1980_Copa_Polla_Gol',
  '1981': 'https://en.wikipedia.org/wiki/1981_Copa_Polla_Gol',
  '1982': 'https://en.wikipedia.org/wiki/1982_Copa_Polla_Gol',
  '1983': 'https://en.wikipedia.org/wiki/1983_Copa_Polla_Gol',
  '1984': 'https://en.wikipedia.org/wiki/1984_Copa_Polla_Gol',
  '1985': 'https://en.wikipedia.org/wiki/1985_Copa_Polla_Gol',
  '1986': 'https://en.wikipedia.org/wiki/1986_Copa_Polla_Lan_Chile',
  '1987': 'https://en.wikipedia.org/wiki/1987_Copa_Lan_Chile',
  '1988': 'https://en.wikipedia.org/wiki/1988_Copa_Digeder',
  '1989': 'https://en.wikipedia.org/wiki/1989_Copa_Digeder',
  '1990': 'https://en.wikipedia.org/wiki/1990_Copa_Apertura',
  '1991': 'https://en.wikipedia.org/wiki/1991_Copa_Chile',
  '1992': 'https://en.wikipedia.org/wiki/1992_Copa_Chile',
  '1993': 'https://en.wikipedia.org/wiki/1993_Copa_Chile',
  '1994': 'https://en.wikipedia.org/wiki/1994_Copa_Chile',
  '1995': 'https://en.wikipedia.org/wiki/1995_Copa_Chile',
  '1996': 'https://en.wikipedia.org/wiki/1996_Copa_Chile',
  '1998': 'https://en.wikipedia.org/wiki/1998_Copa_Apertura',
  '2000': 'https://en.wikipedia.org/wiki/2000_Copa_Apertura',
  '2008-09': 'https://en.wikipedia.org/wiki/2008–09_Copa_Chile',
  '2009': 'https://en.wikipedia.org/wiki/2009_Copa_Chile',
  '2010': 'https://en.wikipedia.org/wiki/2010_Copa_Chile_Bicentenario',
  '2011': 'https://en.wikipedia.org/wiki/2011_Copa_Chile',
  '2012-13': 'https://en.wikipedia.org/wiki/2012–13_Copa_Chile',
  '2013-14': 'https://en.wikipedia.org/wiki/2013–14_Copa_Chile',
  '2014-15': 'https://en.wikipedia.org/wiki/2014–15_Copa_Chile',
  '2015': 'https://en.wikipedia.org/wiki/2015_Copa_Chile',
  '2016': 'https://en.wikipedia.org/wiki/2016_Copa_Chile',
  '2017': 'https://en.wikipedia.org/wiki/2017_Copa_Chile',
  '2018': 'https://en.wikipedia.org/wiki/2018_Copa_Chile',
  '2019': 'https://en.wikipedia.org/wiki/2019_Copa_Chile',
  '2021': 'https://en.wikipedia.org/wiki/2021_Copa_Chile',
  '2022': 'https://en.wikipedia.org/wiki/2022_Copa_Chile',
  '2023': 'https://en.wikipedia.org/wiki/2023_Copa_Chile',
  '2024': 'https://en.wikipedia.org/wiki/2024_Copa_Chile',
  '2025': 'https://en.wikipedia.org/wiki/2025_Copa_Chile',
  '2026': 'https://en.wikipedia.org/wiki/2026_Copa_Chile'
};
const SPECIAL_NOTES: Record<string, string> = {
  '1958':
    '决赛2-2，Colo-Colo按全赛事进球率优胜，非点球决胜；RSSSF对决胜方式有分歧，采用单届及维基主表。',
  '1961': '两回合决赛合计只计一届，Santiago Wanderers冠军、天主教大学亚军。',
  '1977':
    '采用维基主表、单届页和Palestino荣誉表：1977-04-09加时Palestino 4-3 Unión Española。RSSSF列1978且两回合比分不同，保留来源分歧但不重复建1978。',
  '1982':
    '决赛小组前二：Colo-Colo冠军、天主教大学亚军；两队末轮2-0不是独立淘汰赛决赛，不授小组第三季军。',
  '1983':
    '决赛小组前二：天主教大学冠军、O’Higgins亚军；共和国杯是另一赛事，不在本届加第二冠。维基球队汇总误写O’Higgins亚军年份，按逐届结果。',
  '1986': '决赛系列赛及决胜第三场合为一届；Cobreloa冠军，Fernández Vial亚军。',
  '1994': 'Colo-Colo与O’Higgins决赛1-1后点球4-2，O’Higgins第二次亚军；维基球队汇总误写为1998。',
  '1996': '两回合决赛合为一届，不按两场拆荣誉，Colo-Colo冠军、Rangers亚军。',
  '2008-09': '恢复举办后的第29届，决赛2009-02-17；与2009第30届是两个独立完整杯赛，不合并或折半。',
  '2011': '两回合决赛总比分1-1后天主教大学点球4-2胜Magallanes；只计一届。',
  '2014-15': '决赛2015-03-28；与2015第36届是不同完整杯赛，不合并或折半。',
  '2019':
    '官方届次2019，决赛延期至2020-01-22，Colo-Colo 2-1智利大学；名称/season/year均保留2019，不重复建2020。',
  '2026': '第46届，2026-12-13决赛1-1后智利大学点球3-2胜Colo-Colo，智利大学第七冠。'
};
const placements = [CompetitionStandingPlacement.CHAMPION, CompetitionStandingPlacement.RUNNER_UP];
const labels = ['冠军', '亚军'];
export const CHILE_CUP_PATCHES: SeedCompetitionPatch[] = CHILE_CUP_FINALS.map(
  ([season, champion, runnerUp]) => {
    const names = [champion, runnerUp];
    const year = season.length === 4 ? Number(season) : Number(season.slice(0, 4)) + 1;
    const missing = names.flatMap((name, i) => (!SOURCE_NAMES[name] ? [labels[i] + name] : []));
    return {
      competitionCode: CHILE_CUP_CODE,
      name: season,
      season,
      year,
      quantity: null,
      host: '智利',
      externalUrl: encodeURI(SEASON_URLS[season]),
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      includeInStats: true,
      championShare: null,
      championGroupKey: null,
      remark: [
        names
          .map((name, i) => '最终' + labels[i] + (SOURCE_NAMES[name] ?? name) + '（' + name + '）')
          .join('，') + '。',
        missing.length ? '库外已核名次留空：' + missing.join('、') + '。' : null,
        SPECIAL_NOTES[season]
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, i) =>
        SOURCE_NAMES[name]
          ? [
              {
                placement: placements[i],
                clubName: SOURCE_NAMES[name],
                remark: '全国杯赛最终' + labels[i] + '；来源球队' + name + '。'
              }
            ]
          : []
      )
    };
  }
);
