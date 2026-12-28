import {
  TURKISH_ADDITIONAL_CLUB_SEEDS,
  resolveTurkishClubName
} from '../../../turkish-club-seeds.js';
import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const TURKEY_SUPER_CUP_CODE = 'TURKEY_SUPER_CUP';
export const TURKEY_SUPER_CUP_URL = 'https://en.wikipedia.org/wiki/Turkish_Super_Cup';
const TFF_HISTORY_URL = 'https://www.tff.org/default.aspx?pageID=412';

export const TURKEY_SUPER_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: TURKEY_SUPER_CUP_CODE,
  name: '土耳其超级杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '足协官方历史：总统杯、国家元首杯和现代超级杯沿革及决赛', url: TFF_HISTORY_URL },
    { label: '历届结果、官方届次及不含阿塔图尔克杯的球队次数', url: TURKEY_SUPER_CUP_URL },
    {
      label: 'RSSSF：历史交叉核对，汇总额外含2000阿塔图尔克杯须排除',
      url: 'https://www.rsssf.org/tablest/turksupcuphist.html'
    },
    {
      label: '2023届退赛后判3-0的足协纪律决定',
      url: 'https://www.tff.org/default.aspx?pageID=246&ftxtID=43926'
    },
    {
      label: '2025届四队赛制与实际2026年1月完赛',
      url: 'https://en.wikipedia.org/wiki/2025_Turkish_Super_Cup'
    },
    {
      label: '2025届决赛官方报告：2026年1月10日费内巴切2-0加拉塔萨雷',
      url: 'https://www.tff.org/Default.aspx?pageID=29&macID=315426'
    },
    {
      label: '2026届尚未完赛，不生成荣誉',
      url: 'https://en.wikipedia.org/wiki/2026_Turkish_Super_Cup'
    }
  ],
  notes: [
    '1966-1998总统杯（含1981、1982国家元首杯）与2006起超级杯统一建档，共52个正式授冠届次；1999-2005停办、2011取消不建荣誉，2026届尚未完赛不预录。2000阿塔图尔克杯及总理杯独立，不并入。',
    '本批关联库内球队52冠51亚0季共103条；保留原有球队记录，补录用户指定球队，库外名次留空，不自动关联球员。',
    'RSSSF合计53冠含2000阿塔图尔克杯，须减去贝西克塔斯一冠、加拉塔萨雷一亚，不能照抄11冠或12亚到本赛事。',
    '1968费内巴切包揽联赛及杯赛，按当时规则直接授杯，冠军正常计分，无比赛、无亚军，不虚构参赛数。其他两队届次quantity=2，2025四队制quantity=4。',
    '按官方届次名称归档，year与season保留届次年，实际比赛日期记备注及来源；2020届2021年1月27日、2021届2022年1月5日、2023届2024年4月7日、2025届2026年1月10日完赛，不更名、不重复建立同届。',
    '2023届费内巴切派U19参赛后退赛，足协判加拉塔萨雷3-0胜，保留正式冠亚军；不能据此自动给成年球员关联荣誉。',
    '2025届起四队淘汰，决赛费内巴切2-0加拉塔萨雷；半决赛负者特拉布宗体育、萨姆松体育只记届次备注，不推定季殿军或另记四强荣誉。',
    '国内三级杯赛CLUB_DOMESTIC_LEVEL_3_CUP、FINAL_ONLY，仅冠亚军；基础1/0.5乘土耳其默认国家系数0.5为0.5/0.25分。无频率、规模、冠军分摊，不因四队赛制或同一自然年举办两届而折半。',
    '历届参赛资格规则不同，双冠时曾由总理杯冠军、联赛亚军或杯赛亚军递补；不因参赛反推该队获得联赛或杯赛冠军。每届附足协历史或直接决赛报告外链。'
  ]
};

export const TURKEY_SUPER_CUP_CLUBS: SeedClub[] = [
  { uid: '1871', name: '加拉塔萨雷' },
  { uid: '1866', name: '贝西克塔斯' },
  { uid: '1870', name: '费内巴切' },
  { uid: '1879', name: '特拉布宗体育' },
  { uid: '130343', name: '伊斯坦布尔巴萨克赛尔' },
  ...TURKISH_ADDITIONAL_CLUB_SEEDS.map(({ uid, name }) => ({ uid, name }))
];

const FINALS: Array<[year: number, champion: string, runnerUp: string | null]> = [
  [1966, '加拉塔萨雷', '贝西克塔斯'],
  [1967, '贝西克塔斯', '阿尔泰'],
  [1968, '费内巴切', null],
  [1969, '加拉塔萨雷', '哥兹泰佩'],
  [1970, '哥兹泰佩', '费内巴切'],
  [1971, '埃斯基谢希尔体育', '加拉塔萨雷'],
  [1972, '加拉塔萨雷', '安卡拉古库'],
  [1973, '费内巴切', '加拉塔萨雷'],
  [1974, '贝西克塔斯', '费内巴切'],
  [1975, '费内巴切', '贝西克塔斯'],
  [1976, '特拉布宗体育', '加拉塔萨雷'],
  [1977, '特拉布宗体育', '贝西克塔斯'],
  [1978, '特拉布宗体育', '费内巴切'],
  [1979, '特拉布宗体育', '费内巴切'],
  [1980, '特拉布宗体育', '阿尔泰'],
  [1981, '安卡拉古库', '特拉布宗体育'],
  [1982, '加拉塔萨雷', '贝西克塔斯'],
  [1983, '特拉布宗体育', '费内巴切'],
  [1984, '费内巴切', '特拉布宗体育'],
  [1985, '费内巴切', '加拉塔萨雷'],
  [1986, '贝西克塔斯', '布尔萨体育'],
  [1987, '加拉塔萨雷', '青年联合'],
  [1988, '加拉塔萨雷', '萨卡里亚体育'],
  [1989, '贝西克塔斯', '费内巴切'],
  [1990, '费内巴切', '贝西克塔斯'],
  [1991, '加拉塔萨雷', '贝西克塔斯'],
  [1992, '贝西克塔斯', '特拉布宗体育'],
  [1993, '加拉塔萨雷', '贝西克塔斯'],
  [1994, '贝西克塔斯', '加拉塔萨雷'],
  [1995, '特拉布宗体育', '贝西克塔斯'],
  [1996, '加拉塔萨雷', '费内巴切'],
  [1997, '加拉塔萨雷', '科贾埃利体育'],
  [1998, '贝西克塔斯', '加拉塔萨雷'],
  [2006, '贝西克塔斯', '加拉塔萨雷'],
  [2007, '费内巴切', '贝西克塔斯'],
  [2008, '加拉塔萨雷', '开塞利体育'],
  [2009, '费内巴切', '贝西克塔斯'],
  [2010, '特拉布宗体育', '布尔萨体育'],
  [2012, '加拉塔萨雷', '费内巴切'],
  [2013, '加拉塔萨雷', '费内巴切'],
  [2014, '费内巴切', '加拉塔萨雷'],
  [2015, '加拉塔萨雷', '布尔萨体育'],
  [2016, '加拉塔萨雷', '贝西克塔斯'],
  [2017, '科尼亚体育', '贝西克塔斯'],
  [2018, '阿克希萨尔体育', '加拉塔萨雷'],
  [2019, '加拉塔萨雷', '阿克希萨尔体育'],
  [2020, '特拉布宗体育', '伊斯坦布尔巴萨克赛尔'],
  [2021, '贝西克塔斯', '安塔利亚体育'],
  [2022, '特拉布宗体育', '锡瓦斯体育'],
  [2023, '加拉塔萨雷', '费内巴切'],
  [2024, '贝西克塔斯', '加拉塔萨雷'],
  [2025, '费内巴切', '加拉塔萨雷']
];

const FINAL_MATCH_IDS: Record<number, string> = {
  2006: '20',
  2007: '67630',
  2008: '75359',
  2009: '80584',
  2010: '89049',
  2012: '108432',
  2013: '118760',
  2014: '132951',
  2015: '142226',
  2016: '160322',
  2017: '181559',
  2018: '198532',
  2019: '210286',
  2020: '221656',
  2021: '231185',
  2022: '234679',
  2023: '262506',
  2024: '264343',
  2025: '315426'
};
const DEFERRED_DATES: Record<number, string> = {
  2020: '2021年1月27日',
  2021: '2022年1月5日',
  2023: '2024年4月7日',
  2025: '2026年1月10日'
};
const existingNames = new Set(TURKEY_SUPER_CUP_CLUBS.map((club) => club.name));

export const TURKEY_SUPER_CUP_PATCHES: SeedCompetitionPatch[] = FINALS.map(
  ([year, champion, runnerUp]) => {
    const podium = [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        label: '冠军',
        name: resolveTurkishClubName(champion, year)
      },
      ...(runnerUp
        ? [
            {
              placement: CompetitionStandingPlacement.RUNNER_UP,
              label: '亚军',
              name: resolveTurkishClubName(runnerUp, year)
            }
          ]
        : [])
    ];
    const missing = podium.filter((row) => !existingNames.has(row.name));
    return {
      competitionCode: TURKEY_SUPER_CUP_CODE,
      name: String(year),
      season: String(year),
      year,
      quantity: year === 1968 ? null : year === 2025 ? 4 : 2,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championShare: null,
      championGroupKey: null,
      externalUrl: FINAL_MATCH_IDS[year]
        ? `https://www.tff.org/Default.aspx?pageID=29&macID=${FINAL_MATCH_IDS[year]}`
        : TFF_HISTORY_URL,
      remark: [
        podium.map((row) => `${row.label}${row.name}`).join('，') + '。',
        missing.length
          ? `库外名次留空：${missing.map((row) => `${row.label}${row.name}`).join('、')}。`
          : null,
        year <= 1998
          ? [1981, 1982].includes(year)
            ? '历史时名国家元首杯（Devlet Başkanlığı Kupası）。'
            : '历史时名总统杯（Cumhurbaşkanlığı Kupası）。'
          : null,
        year === 1968
          ? '费内巴切包揽联赛及杯赛，按当时规则无比赛直接获颁冠军，无亚军；参赛数留空，不虚构比赛或对手，冠军正常计分。'
          : null,
        DEFERRED_DATES[year]
          ? `实际于${DEFERRED_DATES[year]}完赛，仍按官方${year}届归档，不更名或重复建届。`
          : null,
        year === 2023
          ? '费内巴切派U19参赛后退赛，足协判加拉塔萨雷3-0胜，保留正式冠亚军，不自动关联球员。'
          : null,
        year === 2024 ? '决赛贝西克塔斯5-0加拉塔萨雷。' : null,
        year === 2025
          ? '首次四队制，决赛费内巴切2-0加拉塔萨雷；半决赛负者特拉布宗体育、萨姆松体育不推定季殿军或另记四强荣誉。'
          : null,
        '只记本赛事最终荣誉，不根据超级杯参赛资格反推联赛或杯赛冠军。'
      ]
        .filter(Boolean)
        .join(' '),
      standings: podium.flatMap((row) =>
        existingNames.has(row.name)
          ? [
              {
                placement: row.placement,
                clubName: row.name,
                remark: year === 1968 ? '双冠后按规则直接获颁超级杯，无比赛、无亚军。' : null
              }
            ]
          : []
      )
    };
  }
);
