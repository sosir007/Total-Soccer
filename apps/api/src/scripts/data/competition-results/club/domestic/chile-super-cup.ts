import {
  CHILE_EXPANSION_CLUB_SEEDS,
  CHILE_EXPANSION_SOURCE_NAMES
} from '../../../chile-bosnia-club-seeds.js';
import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const CHILE_SUPER_CUP_CODE = 'CHILE_SUPER_CUP';
export const CHILE_SUPER_CUP_URL = 'https://en.wikipedia.org/wiki/Supercopa_de_Chile';
export const CHILE_SUPER_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: CHILE_SUPER_CUP_CODE,
  name: '智利超级杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '赛事沿革、2013-2026历届冠亚军及2026四队赛制', url: CHILE_SUPER_CUP_URL },
    {
      label: 'RSSSF超级杯决赛；标签多按前一联赛赛季，须映射超级杯自身届次',
      url: 'https://www.rsssf.org/tablesc/chilesupcuphist.html'
    },
    {
      label: '2020届实际2021年3月21日举行',
      url: 'https://en.wikipedia.org/wiki/2020_Supercopa_de_Chile'
    },
    {
      label: '2021乙级冠军Ñublense替代未举办的杯赛冠军',
      url: 'https://en.wikipedia.org/wiki/2021_Supercopa_de_Chile'
    },
    {
      label: '2024中断及续赛只算一届',
      url: 'https://en.wikipedia.org/wiki/2024_Supercopa_de_Chile'
    },
    {
      label: '2025最终单场，不采用原计划两回合',
      url: 'https://en.wikipedia.org/wiki/2025_Supercopa_de_Chile'
    },
    {
      label: '2025智利大学3-0获第二冠的赛后报道',
      url: 'https://www.latercera.com/el-deportivo/noticia/la-u-se-da-un-doble-gusto-gana-la-supercopa-despues-de-10-anos-y-arruina-el-debut-de-ortiz-en-colo-colo/'
    },
    { label: 'ANFP确认Supercopa Final Four', url: 'https://www.anfp.cl/comunicado-de-prensa-9/' },
    {
      label: '2026首届四队比赛及最终结果',
      url: 'https://en.wikipedia.org/wiki/2026_Supercopa_de_Chile'
    },
    {
      label: '2026科金博联合首冠0-0后点球8-7赛后报道',
      url: 'https://www.emol.com/noticias/Deportes/2026/01/25/1189621/coquimbo-campeon-supercopa-catolica-penales.html'
    }
  ],
  notes: [
    '用户本批补齐指定球队后，本赛事关联28条荣誉，14冠14亚；球队实体使用用户正式UID，保留既有记录ID及原计分规则。此前批次范围说明为历史记录，以本条及结构化数据为准。',
    '2013创办，2013至2026共14届。2013-2025两队单场，2026首次四队制，由前季联赛及杯赛冠亚军参加，赛事统一不因赛制或冠名变化拆分。2027未举办，不预录。',
    '仅补现有8队12冠11亚23条、8.75分。库外奥希金斯2014冠军、伊基克体育2014亚军、康塞普西翁大学2015亚军、努布伦斯2021亚军、科金博联合2026冠军共5条已核名次保留来源，不新增俱乐部，dataComplete=false。',
    '国内三级杯赛CLUB_DOMESTIC_LEVEL_3_CUP，三级是项目计分档位，基础冠亚1/0.5乘默认质量系数0.5为0.5/0.25分。FINAL_ONLY仅最终冠亚军，不授季军、殿军或四强荣誉，无频率、规模换算或冠军分摊，不自动关联球员奖杯。',
    '2020届延期至2021-03-21；2021届另于2021-11-18举办，分别保留2020和2021，不按同一举办年合并或折半。2021因2020智利杯未举行，由2020乙级冠军Ñublense参赛，不能误记杯赛冠军身份。',
    'RSSSF2012/13至2016/17及2017-2023行多按资格来源联赛赛季标注，对应本赛事2013-2024；统一采用超级杯自身年份，不直接复制前一赛季标签。',
    '2024在2月11日78分钟Colo-Colo领先2-0时中断，11月13日移至兰卡瓜续赛后仍2-0，只计同一届；2025多次改期并曾计划两回合，最终2025-09-14单场智利大学3-0Colo-Colo，不额建两场或两届。',
    '2026参赛4队，1月20-25日比尼亚德尔马Sausalito球场举办，科金博联合0-0后点球8-7胜天主教大学。瓦奇巴托、利马切体育半决赛负方仅备注，不新增四强、季殿军或计分名次；2013-2025每届参赛2队。'
  ]
};
export const CHILE_SUPER_CUP_CLUBS: SeedClub[] = [
  { uid: '399', name: '科洛科洛', countryName: '智利' },
  { uid: '403', name: '天主教大学', countryName: '智利' },
  { uid: '404', name: '智利大学', countryName: '智利' },
  { uid: '120064', name: '西班牙联', countryName: '智利' },
  { uid: '130797', name: '麦哲伦', countryName: '智利' },
  { uid: '120921', name: '圣地亚哥流浪者', countryName: '智利' },
  { uid: '130780', name: '巴勒斯坦人', countryName: '智利' },
  { uid: '104362', name: '瓦奇巴托', countryName: '智利' },
  ...CHILE_EXPANSION_CLUB_SEEDS.filter((club) =>
    ['奥希金斯', '科金博联合', '康塞普西翁大学', '伊基克', '努布伦斯'].includes(club.name)
  )
];
export const CHILE_SUPER_CUP_EXPECTED = { editions: 14, standings: 28 };
export const CHILE_SUPER_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  科洛科洛: [4, 3],
  天主教大学: [4, 3],
  智利大学: [2, 2],
  西班牙联: [1, 0],
  麦哲伦: [1, 0],
  圣地亚哥流浪者: [0, 1],
  巴勒斯坦人: [0, 1],
  瓦奇巴托: [0, 1],
  奥希金斯: [1, 0],
  科金博联合: [1, 0],
  康塞普西翁大学: [0, 1],
  伊基克: [0, 1],
  努布伦斯: [0, 1]
};
export const CHILE_SUPER_CUP_EXPECTED_SCORES: Record<string, number> = {
  科洛科洛: 2.75,
  天主教大学: 2.75,
  智利大学: 1.5,
  西班牙联: 0.5,
  麦哲伦: 0.5,
  圣地亚哥流浪者: 0.25,
  巴勒斯坦人: 0.25,
  瓦奇巴托: 0.25,
  奥希金斯: 0.5,
  科金博联合: 0.5,
  康塞普西翁大学: 0.25,
  伊基克: 0.25,
  努布伦斯: 0.25
};

// 官方届次、冠军、亚军、赛果、实际决赛日/续赛日、举办地。
export const CHILE_SUPER_CUP_FINALS: Array<[string, string, string, string, string, string]> = [
  [
    '2013',
    'Unión Española',
    'Universidad de Chile',
    '2–0',
    '2013-07-10',
    'Estadio Regional, Antofagasta'
  ],
  [
    '2014',
    "O'Higgins",
    'Deportes Iquique',
    '1–1 (3–2 p)',
    '2014-05-03',
    'Estadio San Carlos de Apoquindo, Santiago'
  ],
  [
    '2015',
    'Universidad de Chile',
    'Universidad de Concepción',
    '2–1',
    '2015-09-30',
    'Estadio Germán Becker, Temuco'
  ],
  [
    '2016',
    'Universidad Católica',
    'Universidad de Chile',
    '2–1',
    '2016-09-15',
    'Estadio Ester Roa, Concepción'
  ],
  ['2017', 'Colo-Colo', 'Universidad Católica', '4–1', '2017-07-23', 'Estadio Nacional, Santiago'],
  ['2018', 'Colo-Colo', 'Santiago Wanderers', '3–0', '2018-01-26', 'Estadio Nacional, Santiago'],
  [
    '2019',
    'Universidad Católica',
    'Palestino',
    '5–0',
    '2019-03-23',
    'Estadio Sausalito, Viña del Mar'
  ],
  ['2020', 'Universidad Católica', 'Colo-Colo', '4–2', '2021-03-21', 'Estadio Nacional, Santiago'],
  [
    '2021',
    'Universidad Católica',
    'Ñublense',
    '1–1 (7–6 p)',
    '2021-11-18',
    'Estadio Ester Roa, Concepción'
  ],
  [
    '2022',
    'Colo-Colo',
    'Universidad Católica',
    '2–0',
    '2022-01-23',
    'Estadio Ester Roa, Concepción'
  ],
  [
    '2023',
    'Magallanes',
    'Colo-Colo',
    '1–1 (4–3 p)',
    '2023-01-15',
    'Estadio Sausalito, Viña del Mar'
  ],
  [
    '2024',
    'Colo-Colo',
    'Huachipato',
    '2–0',
    '2024-02-11、2024-11-13',
    'Estadio Nacional, Santiago；续赛Estadio El Teniente, Rancagua'
  ],
  [
    '2025',
    'Universidad de Chile',
    'Colo-Colo',
    '3–0',
    '2025-09-14',
    'Estadio Santa Laura, Santiago'
  ],
  [
    '2026',
    'Coquimbo Unido',
    'Universidad Católica',
    '0–0 (8–7 p)',
    '2026-01-25',
    'Estadio Sausalito, Viña del Mar'
  ]
];
const SOURCE_NAMES: Record<string, string> = {
  ...CHILE_EXPANSION_SOURCE_NAMES,
  'Colo-Colo': '科洛科洛',
  'Universidad Católica': '天主教大学',
  'Universidad de Chile': '智利大学',
  'Unión Española': '西班牙联',
  Magallanes: '麦哲伦',
  'Santiago Wanderers': '圣地亚哥流浪者',
  Palestino: '巴勒斯坦人',
  Huachipato: '瓦奇巴托',
  "O'Higgins": '奥希金斯',
  'Deportes Iquique': '伊基克',
  'Universidad de Concepción': '康塞普西翁大学',
  Ñublense: '努布伦斯',
  'Coquimbo Unido': '科金博联合'
};
const clubNames = new Set(CHILE_SUPER_CUP_CLUBS.map((club) => club.name));
const SPECIAL_NOTES: Record<string, string> = {
  '2013': '首届；RSSSF标2012/13，超级杯自身届次2013。西班牙联为2013过渡联赛冠军。',
  '2014':
    'O’Higgins为同周期两个联赛冠军中累计成绩较好者，冠军与Colo-Colo分开；RSSSF标2013/14对应2014超级杯。',
  '2015': '智利大学为同周期两个联赛冠军中累计成绩较好者，RSSSF标2014/15对应2015超级杯。',
  '2016': 'RSSSF标2015/16对应2016超级杯，天主教大学冠军；不是2015冠军届次。',
  '2017': 'RSSSF标2016/17对应2017超级杯，Colo-Colo夺冠，不能按联赛冠军列顺序倒置。',
  '2018': 'RSSSF标2017为资格来源年度，实际2018-01-26，超级杯记2018。',
  '2019': 'RSSSF标2018为资格来源年度，实际2019-03-23，超级杯记2019。',
  '2020': '因赛程及疫情延期至2021-03-21，仍归2020；天主教大学第三冠，不能与2021届合并或分摊。',
  '2021':
    '独立于2021年3月举行的2020届。2020智利杯未举办，2020乙级冠军Ñublense特邀参赛；天主教大学常规1-1后点球7-6获第四冠。',
  '2022': 'RSSSF标2021为资格来源年度，本届实际2022-01-23，Colo-Colo第三冠。',
  '2023': 'RSSSF标2022为资格来源年度，本届实际2023-01-15，Magallanes点球夺冠。',
  '2024':
    '2024-02-11在78分钟2-0中断，2024-11-13在兰卡瓜续赛，最终Colo-Colo2-0获第四冠，只计一届。RSSSF标2023为资格来源年度。',
  '2025':
    '最终2025-09-14在Santa Laura单场举行，智利大学3-0获第二冠；不按此前两回合及其他改期计划重复建档。',
  '2026':
    '首次四队制，2026-01-20至01-25在比尼亚德尔马举行；决赛科金博联合0-0后点球8-7胜天主教大学。瓦奇巴托、利马切体育半决赛负方仅备注，不授季殿军或四强荣誉。'
};
const placements = [CompetitionStandingPlacement.CHAMPION, CompetitionStandingPlacement.RUNNER_UP];
const labels = ['冠军', '亚军'];
export const CHILE_SUPER_CUP_PATCHES: SeedCompetitionPatch[] = CHILE_SUPER_CUP_FINALS.map(
  ([season, champion, runnerUp, result, playedAt, venue]) => {
    const names = [champion, runnerUp];
    const missing = names.flatMap((name, i) =>
      !clubNames.has(SOURCE_NAMES[name])
        ? [labels[i] + SOURCE_NAMES[name] + '（' + name + '）']
        : []
    );
    return {
      competitionCode: CHILE_SUPER_CUP_CODE,
      name: season,
      season,
      year: Number(season),
      quantity: season === '2026' ? 4 : 2,
      host: '智利，' + venue,
      externalUrl: 'https://en.wikipedia.org/wiki/' + season + '_Supercopa_de_Chile',
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      includeInStats: true,
      championShare: null,
      championGroupKey: null,
      remark: [
        names.map((name, i) => labels[i] + SOURCE_NAMES[name] + '（' + name + '）').join('，') +
          '。决赛赛果' +
          champion +
          ' ' +
          result +
          ' ' +
          runnerUp +
          '；实际比赛日' +
          playedAt +
          '。',
        missing.length ? '库外名次留空：' + missing.join('、') + '。' : null,
        SPECIAL_NOTES[season]
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, i) =>
        clubNames.has(SOURCE_NAMES[name])
          ? [
              {
                placement: placements[i],
                clubName: SOURCE_NAMES[name],
                remark: '全国超级杯最终' + labels[i] + '；来源球队' + name + '。'
              }
            ]
          : []
      )
    };
  }
);
