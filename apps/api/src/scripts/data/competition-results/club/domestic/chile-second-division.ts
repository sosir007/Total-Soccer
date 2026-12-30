import {
  CHILE_EXPANSION_CLUB_SEEDS,
  CHILE_EXPANSION_SOURCE_NAMES
} from '../../../chile-bosnia-club-seeds.js';
import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';
import { SANTIAGO_MORNING_CLUB_SEED } from '../../../chile-morning-club-seed.js';

export const CHILE_SECOND_DIVISION_CODE = 'CHILE_SECOND_DIVISION';
export const CHILE_SECOND_DIVISION_URL =
  'https://en.wikipedia.org/wiki/Campeonato_Nacional_Primera_B';
export const CHILE_SECOND_DIVISION_METADATA: CompetitionDataMetadata = {
  competitionCode: CHILE_SECOND_DIVISION_CODE,
  name: '智利足球乙级联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-29',
  sources: [
    { label: '1952-2026赛事沿革及逐届冠亚军', url: CHILE_SECOND_DIVISION_URL },
    {
      label: '西语沿革及1997双冠、2013/2017过渡赛',
      url: 'https://es.wikipedia.org/wiki/Primera_B_de_Chile'
    },
    {
      label: 'RSSSF旧冠军索引，1974冠军存在错误，不直接照抄',
      url: 'https://www.rsssf.org/tablesc/chile2champ.html'
    },
    ...[57, 58, 59, 80, 81, 98, '05', '07', 2021].map((year) => ({
      label: `${['05', '07'].includes(String(year)) ? '20' : String(year).length === 2 ? '19' : ''}${year}圣地亚哥早晨最终全国名次`,
      url: `https://www.rsssf.org/tablesc/chile${year}.html`
    })),
    { label: '1971巴勒斯坦人全国第三', url: 'https://www.rsssf.org/tablesc/chile71.html' },
    { label: '1973埃弗顿全国第三', url: 'https://www.rsssf.org/tablesc/chile73.html' },
    {
      label: '1974全国争冠组，Morning冠军、Everton亚军',
      url: 'https://www.rsssf.org/tablesc/chile74.html'
    },
    {
      label: '1989决赛智利大学点球胜巴勒斯坦人',
      url: 'https://www.rsssf.org/tablesc/chile89.html'
    },
    { label: '1991全国决赛，瓦奇巴托亚军', url: 'https://www.rsssf.org/tablesc/chile91.html' },
    { label: '1997开闭幕赛及开幕赛争冠附加赛', url: 'https://www.rsssf.org/tablesc/chile97.html' },
    { label: '1999最终累计榜，埃弗顿第三', url: 'https://www.rsssf.org/tablesc/chile99.html' },
    { label: '2014-15埃弗顿第三', url: 'https://www.rsssf.org/tablesc/chile2015.html' },
    {
      label: '2015-16完整30轮最终榜，科布雷罗阿第三，英文维基及RSSSF榜未更新完整',
      url: 'https://es.wikipedia.org/wiki/Primera_B_de_Chile_2015-16#Tabla_general'
    },
    { label: '2017独立过渡赛最终榜', url: 'https://www.rsssf.org/tablesc/chile2017a.html' },
    { label: '2023最终榜', url: 'https://www.rsssf.org/tablesc/chile2023.html' },
    { label: '2025最终榜', url: 'https://www.rsssf.org/tablesc/chile2025.html' },
    { label: '2026最终榜及争冠附加赛', url: 'https://en.wikipedia.org/wiki/2026_Liga_de_Ascenso' }
  ],
  notes: [
    '用户本批补齐指定球队后，本赛事关联104条荣誉，44冠48亚12季；球队实体使用用户正式UID，保留既有记录ID及原计分规则。此前批次范围说明为历史记录，以本条及结构化数据为准。',
    '历史赛事不录入约定：按用户确认，1935-1941年智利历史Serie B整项赛事今后均不纳入本项目，不新建赛事或届次、不录入任何球队或球员的该赛事荣誉、不计分，也不并入1952年创办的现行智利乙级联赛。此约定适用于所有球队，不仅限于天主教大学；以后核对球队荣誉如出现早期乙级名次差异，先查阅本备注并核对是否属于历史Serie B，属于该赛事的仅解释差异，不补录。例：天主教大学1937、1938年季军属于历史Serie B，均不录入。来源：https://www.rsssf.org/tablesc/chile37.html 、https://www.rsssf.org/tablesc/chile38.html 。',
    '1952至2026共76个赛季周期、77个授冠届次；1952-1995 Segunda División、1996起Primera B、2025起Liga de Ascenso为同一第二级别赛事。现行Segunda División Profesional自2012起为第三级，1935-1941 Serie B及DIVHA前身不并入。',
    '仅补库内11队17冠18亚12季共47条、27.2分；库外119条已核冠亚军仅保留来源，不新增推荐球队，不自动关联球员奖杯。其他历史全国第三未全量核准留空，分区第三不直接作为全国第三，dataComplete=false。',
    '国内二级联赛CLUB_DOMESTIC_LEVEL_2_LEAGUE，基础冠亚季2/0.8/0.5乘默认质量系数0.5，通常1/0.4/0.25分。1997开幕、闭幕两个官方冠军各计0.5分，分母含库外冠军，次数及亚季分不折减；无额外规模或频率换算。',
    '2013 Transición、2013-14以及2016-17、2017 Transición为独立完整周期，不因同年结束而合并或折半。1997累计榜不是额外冠军；1982开幕杯、2011闭幕阶段第一、升级附加赛胜者不重复作为全国联赛冠军。',
    '1974采用逐季全国争冠组Santiago Morning冠军、Everton亚军；RSSSF旧冠军索引及部分俱乐部叙述错误列Everton。1998 Cobresal冠军，维基主表误写为第二个1999；2002 Puerto Montt冠军，主表俱乐部汇总误写2016-17。',
    '2015-16西语完整30轮最终榜Temuco62分冠军、Curicó57分亚军、Cobreloa47分季军；Everton44分第六，升级附加赛晋级不改变该榜。英文维基及RSSSF仅26/27场旧榜列Everton第三，不采用。',
    '2018 Cobreloa联赛亚军不因未升级而取消；2024 Magallanes亚军不改给升级附加赛胜者。2019中止但正式授予Wanderers冠军，后续附加赛不另计2020荣誉；2026 Cobreloa与San Luis同57分后点球5-4夺冠。',
    '2026-12-29补圣地亚哥早晨：1959、1974、2005冠军，1957、1958、1981亚军，1980、1998、2007、2021季军，共10条5.2分。1954/55保级组第一、1983降级组第一、2013北区第三及2013-14开幕阶段第二不当全国最终冠亚季。',
    '采用已核全国最终名次；未逐届核准参赛总数留空。历史分区、阶段及升级附加赛不额建全国荣誉；球队详情按同赛事合并展示。'
  ]
};

export const CHILE_SECOND_DIVISION_CLUBS: SeedClub[] = [
  { uid: '403', name: '天主教大学', countryName: '智利' },
  { uid: '404', name: '智利大学', countryName: '智利' },
  { uid: '104359', name: '科布雷罗阿', countryName: '智利' },
  { uid: '120064', name: '西班牙联', countryName: '智利' },
  { uid: '130797', name: '麦哲伦', countryName: '智利' },
  { uid: '130782', name: '比尼亚德尔马埃弗顿', countryName: '智利' },
  { uid: '120921', name: '圣地亚哥流浪者', countryName: '智利' },
  { uid: '104362', name: '瓦奇巴托', countryName: '智利' },
  { uid: '130780', name: '巴勒斯坦人', countryName: '智利' },
  { uid: '130778', name: '奥达克斯意大利人', countryName: '智利' },
  SANTIAGO_MORNING_CLUB_SEED,
  ...CHILE_EXPANSION_CLUB_SEEDS.filter((club) =>
    [
      '科布雷萨尔',
      '奥希金斯',
      '科金博联合',
      '圣费利佩联合',
      '特木科',
      '拉塞雷纳',
      '康塞普西翁大学',
      '伊基克',
      '努布伦斯',
      '塔尔卡流浪者'
    ].includes(club.name)
  )
];
export const CHILE_SECOND_DIVISION_EXPECTED = { editions: 77, standings: 104 };
export const CHILE_SECOND_DIVISION_EXPECTED_COUNTS: Record<string, [number, number, number]> = {
  天主教大学: [2, 0, 0],
  智利大学: [1, 0, 0],
  科布雷罗阿: [2, 2, 3],
  西班牙联: [1, 0, 0],
  麦哲伦: [1, 2, 0],
  比尼亚德尔马埃弗顿: [1, 4, 3],
  圣地亚哥流浪者: [3, 2, 1],
  瓦奇巴托: [1, 3, 0],
  巴勒斯坦人: [2, 1, 1],
  奥达克斯意大利人: [0, 1, 0],
  圣地亚哥早晨: [3, 3, 4],
  科布雷萨尔: [2, 2, 0],
  奥希金斯: [1, 3, 0],
  科金博联合: [4, 2, 0],
  圣费利佩联合: [3, 4, 0],
  特木科: [3, 0, 0],
  拉塞雷纳: [4, 4, 0],
  康塞普西翁大学: [2, 1, 0],
  伊基克: [3, 3, 0],
  努布伦斯: [2, 6, 0],
  塔尔卡流浪者: [3, 5, 0]
};
export const CHILE_SECOND_DIVISION_EXPECTED_SCORES: Record<string, number> = {
  天主教大学: 2,
  智利大学: 1,
  科布雷罗阿: 3.55,
  西班牙联: 1,
  麦哲伦: 1.8,
  比尼亚德尔马埃弗顿: 3.35,
  圣地亚哥流浪者: 4.05,
  瓦奇巴托: 2.2,
  巴勒斯坦人: 2.65,
  奥达克斯意大利人: 0.4,
  圣地亚哥早晨: 5.2,
  科布雷萨尔: 2.8,
  奥希金斯: 2.2,
  科金博联合: 4.8,
  圣费利佩联合: 4.6,
  特木科: 3,
  拉塞雷纳: 5.6,
  康塞普西翁大学: 2.4,
  伊基克: 3.7,
  努布伦斯: 4.4,
  塔尔卡流浪者: 4.5
};
export const CHILE_SECOND_DIVISION_TOTAL_SCORE = 65.2;

// 逐届冠亚军保留来源；第三名仅列本批已核准的库内全国名次，其余不推定。
export const CHILE_SECOND_DIVISION_PODIUMS: Array<[string, string, string, string | null]> = [
  ['1952', 'Palestino', 'Rangers', null],
  ['1953', 'Thomas Bata', 'América', null],
  ['1954', "O'Higgins Braden", 'América', null],
  ['1955', 'San Luis', 'Unión La Calera', null],
  ['1956', 'Universidad Católica', 'Deportes La Serena', null],
  ['1957', 'Deportes La Serena', 'Santiago Morning', null],
  ['1958', 'San Luis', 'Santiago Morning', null],
  ['1959', 'Santiago Morning', 'Green Cross', null],
  ['1960', 'Green Cross', 'Deportes La Serena', null],
  ['1961', 'Unión La Calera', 'Unión San Felipe', null],
  ['1962', 'Coquimbo Unido', 'San Antonio Unido', null],
  ['1963', 'Green Cross', 'Trasandino', null],
  ['1964', "O'Higgins", 'Lister Rossel', null],
  ['1965', 'Ferrobadminton', 'Huachipato', null],
  ['1966', 'Huachipato', 'Coquimbo Unido', null],
  ['1967', 'Deportes Concepción', 'Lota Schwager', null],
  ['1968', 'Antofagasta Portuario', 'San Luis', null],
  ['1969', 'Lota Schwager', 'Ñublense', null],
  ['1970', 'Unión San Felipe', 'Iberia', null],
  ['1971', 'Naval', 'Ñublense', 'Palestino'],
  ['1972', 'Palestino', 'Ferroviarios', null],
  ['1973', 'Deportes Aviación', 'Ñublense', 'Everton'],
  ['1974', 'Santiago Morning', 'Everton', null],
  ['1975', 'Universidad Católica', 'Ovalle', null],
  ['1976', 'Ñublense', "O'Higgins", null],
  ['1977', 'Coquimbo Unido', 'Rangers', null],
  ['1978', 'Santiago Wanderers', 'Naval', null],
  ['1979', 'Deportes Iquique', 'Magallanes', null],
  ['1980', 'San Luis', 'Ñublense', 'Santiago Morning'],
  ['1981', 'San Marcos de Arica', 'Santiago Morning', null],
  ['1982', 'Fernández Vial', 'Everton', null],
  ['1983', 'Cobresal', 'San Luis', null],
  ['1984', 'Unión La Calera', 'Deportes Concepción', null],
  ['1985', 'Trasandino', 'Fernández Vial', null],
  ['1986', 'Lota Schwager', "O'Higgins", null],
  ['1987', 'Deportes La Serena', 'Deportes Valdivia', null],
  ['1988', 'Rangers', 'Unión San Felipe', null],
  ['1989', 'Universidad de Chile', 'Palestino', null],
  ['1990', 'Provincial Osorno', 'Coquimbo Unido', null],
  ['1991', 'Deportes Temuco', 'Huachipato', null],
  ['1992', 'Provincial Osorno', 'Deportes Iquique', null],
  ['1993', 'Rangers', 'Cobresal', null],
  ['1994', 'Deportes Concepción', 'Huachipato', null],
  ['1995', 'Santiago Wanderers', 'Audax Italiano', null],
  ['1996', 'Deportes La Serena', 'Deportes Puerto Montt', null],
  ['1997 Apertura', 'Rangers', 'Everton', null],
  ['1997 Clausura', 'Deportes Iquique', 'Everton', null],
  ['1998', 'Cobresal', "O'Higgins", 'Santiago Morning'],
  ['1999', 'Unión Española', 'Santiago Wanderers', 'Everton'],
  ['2000', 'Unión San Felipe', 'Rangers', null],
  ['2001', 'Deportes Temuco', 'Cobresal', null],
  ['2002', 'Deportes Puerto Montt', 'Universidad de Concepción', null],
  ['2003', 'Everton', 'La Serena', null],
  ['2004', 'Deportes Melipilla', 'Deportes Concepción', null],
  ['2005', 'Santiago Morning', 'Deportes Antofagasta', null],
  ['2006', 'Deportes Melipilla', 'Ñublense', null],
  ['2007', 'Provincial Osorno', 'Rangers', 'Santiago Morning'],
  ['2008', 'Curicó Unido', 'Municipal Iquique', null],
  ['2009', 'Unión San Felipe', 'Santiago Wanderers', null],
  ['2010', 'Municipal Iquique', 'Unión La Calera', null],
  ['2011', 'Deportes Antofagasta', 'Rangers', null],
  ['2012', 'San Marcos de Arica', 'Ñublense', null],
  ['2013 Transición', 'Universidad de Concepción', 'Curicó Unido', null],
  ['2013-14', 'San Marcos de Arica', 'Barnechea', null],
  ['2014-15', 'San Luis', 'Unión San Felipe', 'Everton'],
  ['2015-16', 'Deportes Temuco', 'Curicó Unido', 'Cobreloa'],
  ['2016-17', 'Curicó Unido', 'San Marcos de Arica', null],
  ['2017 Transición', 'Unión La Calera', 'Deportes Copiapó', 'Cobreloa'],
  ['2018', 'Coquimbo Unido', 'Cobreloa', null],
  ['2019', 'Santiago Wanderers', 'Deportes La Serena', null],
  ['2020', 'Ñublense', 'Unión San Felipe', null],
  ['2021', 'Coquimbo Unido', 'Deportes Copiapó', 'Santiago Morning'],
  ['2022', 'Magallanes', 'Cobreloa', null],
  ['2023', 'Cobreloa', 'Deportes Iquique', 'Santiago Wanderers'],
  ['2024', 'Deportes La Serena', 'Magallanes', null],
  ['2025', 'Universidad de Concepción', 'Deportes Copiapó', 'Cobreloa'],
  ['2026', 'Cobreloa', 'San Luis', null]
];

const sourceNames: Record<string, string> = {
  ...CHILE_EXPANSION_SOURCE_NAMES,
  'Universidad Católica': '天主教大学',
  'Universidad de Chile': '智利大学',
  Cobreloa: '科布雷罗阿',
  'Unión Española': '西班牙联',
  Magallanes: '麦哲伦',
  Everton: '比尼亚德尔马埃弗顿',
  'Santiago Wanderers': '圣地亚哥流浪者',
  Huachipato: '瓦奇巴托',
  Palestino: '巴勒斯坦人',
  'Audax Italiano': '奥达克斯意大利人',
  'Santiago Morning': '圣地亚哥早晨'
};
const specialNotes: Record<string, string> = {
  '1952': '职业第二级联赛首届；不并入早期Serie B及DIVHA。',
  '1957': 'La Serena为最终冠军、Santiago Morning亚军；RSSSF表两队同36分，不能按行序倒置冠军。',
  '1980': '42场全国最终榜Santiago Morning51分第三，录全国季军。',
  '2007':
    '40场全国最终榜Santiago Morning63分第三；之后升级附加赛小组第一仅获升级资格，不改记全国冠军。',
  '2021': '30场全国最终榜Santiago Morning51分第三；不以升级附加赛结果替代全国名次。',
  '1956': 'La Serena与天主教大学同分，附加赛天主教大学3-2夺冠，不按附加赛前榜倒置。',
  '1974':
    '全国最终争冠组Morning与Everton同14分，Morning以净胜球夺冠；RSSSF旧冠军索引写Everton不采用。',
  '1982':
    'Everton为全国联赛亚军，其Apertura de Segunda División冠军是独立杯赛，不重复作为本联赛冠军。',
  '1989':
    '全国决赛智利大学0-0后点球5-4胜Palestino；Wanderers、Magallanes的分区及升级赛成绩不推定全国第三。',
  '1991': '全国决赛Temuco2-0 Huachipato，Huachipato亚军；此前升级组榜首不是全国冠军。',
  '1995': 'Wanderers、Audax同52分，最终Wanderers冠军、Audax亚军。',
  '1997 Apertura':
    'Rangers与Everton同38分，争冠附加赛Rangers4-2 Everton；Everton亚军，不按净胜球或全年累计榜改记冠军。',
  '1997 Clausura': '独立闭幕赛Iquique冠军、Everton亚军，不另记全年累计第一Everton冠军。',
  '1998':
    'Cobresal冠军、O’Higgins亚军；维基逐届表该行误写第二个1999，按实际赛季1998修正。Santiago Morning为30场全国最终榜58分第三，后续升级附加赛不改全国名次。',
  '2002': 'Puerto Montt冠军、Universidad de Concepción亚军；维基俱乐部汇总误列2016-17，不采用。',
  '2011': 'Everton闭幕阶段第一，但全年第四；升级资格附加赛负Rangers，不另记全国冠亚季荣誉。',
  '2012': 'Everton全年第四，随后升级不改全国名次；地区及阶段第三不记全国第三。',
  '2013 Transición': '独立过渡赛，非2013-14的一半，完整冠军分。',
  '2015-16':
    '采用西语完整30轮最终榜：Temuco62分、Curicó57分、Cobreloa47分；Everton44分第六且经附加赛升级。英文维基及RSSSF未完成26/27场旧榜不采用。',
  '2017 Transición': '独立过渡赛，Cobreloa全国第三；不与2016-17合并或折半。',
  '2018': 'Cobreloa全国第二；升级附加赛Cobresal晋级不取代该联赛亚军。',
  '2019':
    '因社会动荡提前结束，但正式授予Santiago Wanderers冠军。后续2020年升级附加赛仍属2019资格赛，不另录2020联赛荣誉。',
  '2023': 'Cobreloa冠军、Iquique亚军、Wanderers第三；升级附加赛不重复授冠。',
  '2024': 'Magallanes全国第二；Limache赢升级附加赛，不替代联赛亚军。',
  '2026':
    'Cobreloa、San Luis同57分，2026-11-21争冠附加赛0-0后Cobreloa点球5-4夺冠；San Luis另赢升级附加赛不重复授冠。'
};
const placements = [
  CompetitionStandingPlacement.CHAMPION,
  CompetitionStandingPlacement.RUNNER_UP,
  CompetitionStandingPlacement.THIRD_PLACE
];
const labels = ['冠军', '亚军', '季军'];
function sourceUrl(season: string) {
  const start = Number(season.slice(0, 4));
  if (start === 2026) return 'https://en.wikipedia.org/wiki/2026_Liga_de_Ascenso';
  if (season === '2015-16')
    return 'https://es.wikipedia.org/wiki/Primera_B_de_Chile_2015-16#Tabla_general';
  const year = season.includes('-') ? start + 1 : start;
  const suffix = [1984, 1985, 1986].includes(year)
    ? `cup${String(year).slice(-2)}`
    : year < 2010
      ? String(year).slice(-2)
      : String(year);
  return `https://www.rsssf.org/tablesc/chile${season === '2017 Transición' ? '2017a' : suffix}.html`;
}
export const CHILE_SECOND_DIVISION_PATCHES: SeedCompetitionPatch[] =
  CHILE_SECOND_DIVISION_PODIUMS.map(([season, ...names]) => {
    const short = /Apertura|Clausura/.test(season);
    const start = Number(season.slice(0, 4));
    const missing = names.flatMap((name, i) =>
      name && !sourceNames[name] ? [`${labels[i]}${name}`] : []
    );
    return {
      competitionCode: CHILE_SECOND_DIVISION_CODE,
      name: season,
      season,
      year: season.includes('-') ? start + 1 : start,
      quantity: null,
      host: '智利',
      externalUrl: sourceUrl(season),
      standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
      includeInStats: true,
      championShare: short ? 2 : null,
      championGroupKey: short ? `${CHILE_SECOND_DIVISION_CODE}:1997` : null,
      remark: [
        names
          .flatMap((name, i) =>
            name ? [`全国最终${labels[i]}${sourceNames[name] ?? name}（${name}）`] : []
          )
          .join('，') + '。',
        missing.length ? `库外已核名次留空：${missing.join('、')}。` : null,
        !names[2] ? '本批未录其他已核全国第三，季军留空，不由分区、阶段或升级附加赛推定。' : null,
        short ? '1997两个正式独立短赛冠军，各按1/2计分，包含库外冠军，次数及亚季分不折减。' : null,
        specialNotes[season]
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, i) =>
        name && sourceNames[name]
          ? [
              {
                placement: placements[i],
                clubName: sourceNames[name],
                remark: `全国最终${labels[i]}；来源球队${name}。`
              }
            ]
          : []
      )
    };
  });
