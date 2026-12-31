import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const NIGERIA_SUPER_CUP_CODE = 'NIGERIA_SUPER_CUP';
export const NIGERIA_SUPER_CUP_URL = 'https://en.wikipedia.org/wiki/Nigeria_Super_Cup';
const frenchUrl = 'https://fr.wikipedia.org/wiki/Supercoupe_du_Nigeria_de_football';
const annualUrl = (year: number) =>
  `https://www.rsssf.org/tablesn/nig${String(year).slice(-2)}.html`;

export const NIGERIA_SUPER_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: NIGERIA_SUPER_CUP_CODE,
  name: '尼日利亚超级杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '两队超级杯定义、已知冠军及延期届次', url: NIGERIA_SUPER_CUP_URL },
    { label: '法语逐届决赛表，补1984及2015、2016届实际比赛年与比分', url: frenchUrl },
    ...[1984, 1999, 2000, 2001, 2002, 2003, 2006, 2009].map((year) => ({
      label: `${year}超级杯实赛结果及延期日期`,
      url: annualUrl(year)
    })),
    { label: '2004场上胜者与授杯对象不同，仅作争议说明不建荣誉', url: annualUrl(2004) },
    {
      label: '2016届实际于2017-01-11举行，Ifeanyi Ubah点球5-4流浪者',
      url: 'https://dailytrust.com/fc-ifeanyiubah-beat-rangers-to-win-super-cup/'
    },
    {
      label: '独立Super 4赛事，不与两队超级杯合并',
      url: 'https://en.wikipedia.org/wiki/Super_4_(Nigeria)'
    }
  ],
  notes: [
    '用户确认先录明确赛果，只关联库内球队。本批仅11个已核两队实赛届次：1984、1999、2000、2001、2002、2003、2006、2009、2015、2016、2018；不宣称覆盖所有历史届次。1984已有明确决赛，不按英维主表1999起误认首办年。',
    'Nigeria Super Cup、Charity Cup、Charity Shield视作同一两队超级杯；Super 4季前邀请赛及联赛争冠组独立，不将其2010、2013安耶巴冠军重复补入本赛事。2010另有两队赛记载，但缺进一步佐证，保留待核。',
    '2004流浪者场上2-1海豚，RSSSF记海豚因联赛杯赛双冠获授奖杯，英维列流浪者冠军；依用户确认暂不建荣誉届次、冠亚军或仅展示名次，不自行判定归属。2008仅核到冠军名、2010至2012资料冲突或佐证不足，同样暂不建届次。',
    '只关联既有安耶巴国际5340749两冠三亚1.75分、布里奇9000000005两冠1分、埃努古流浪者5340761三亚0.75分，共4冠6亚10条3.5分。12个已核库外冠亚名次只保留来源，不建新球队或无主名次、不自动关联球员。',
    '国内三级杯赛沿用CLUB_DOMESTIC_LEVEL_3_CUP原分1/0.5乘质量系数0.5，实际冠亚军0.5/0.25分，无额外足联或国家系数、频率规模换算或冠军分摊。FINAL_ONLY仅最终冠亚军，每届两队。',
    '2000、2002、2003届实际分别2001-02-18、2003-01-12、2004-01-10举行；2015、2016届分别于2016-02-17、2017-01-11举行，保留所属届次，不再按比赛年份重复建档。1999和2018确切比赛日期本批留空，不从报道日期推定。',
    '布里奇保留Julius Berger历史名，2000和2002冠军归同一实体；1984、2016、2018流浪者为亚军，2004不预先补冠军或亚军。',
    '间断举办，最新明确记录至2018；未核到正式停办公告，lifecycleStatus保持CURRENT，注明状态待核。未知年份不补造，dataComplete=false；1月检查是否有新实际完赛届次。'
  ]
};

export const NIGERIA_SUPER_CUP_PROFILE = {
  name: '尼日利亚超级杯',
  englishName: 'Nigeria Super Cup',
  shortName: '尼日超杯',
  alias: 'Nigerian Super Cup、Nigeria Charity Cup、Nigeria Charity Shield、尼日利亚慈善盾',
  externalUrl: NIGERIA_SUPER_CUP_URL,
  targetType: 'CLUB',
  scopeType: 'COUNTRY',
  category: '国内',
  level: '三级',
  format: '杯赛',
  lifecycleStatus: 'CURRENT',
  description:
    '通常由尼日利亚联赛冠军与全国足协杯冠军争夺的两队超级杯，也称Charity Cup或Charity Shield。间断举办，仅归档明确赛果；与Super 4季前邀请赛、联赛争冠阶段独立。',
  dataComplete: false,
  dataUpdatedAt: new Date(`${NIGERIA_SUPER_CUP_METADATA.lastVerifiedAt}T00:00:00.000Z`),
  dataRemark: NIGERIA_SUPER_CUP_METADATA.notes!.join(' '),
  enabled: true,
  includeInStats: true,
  sortOrder: 288
} as const;

// 仅预检库内实体，不传给通用seed创建或改写球队。
export const NIGERIA_SUPER_CUP_CLUBS: Array<SeedClub & { uid: string }> = [
  { uid: '5340749', name: '安耶巴国际', countryName: '尼日利亚', confederationCode: 'CAF' },
  { uid: '9000000005', name: '布里奇', countryName: '尼日利亚', confederationCode: 'CAF' },
  { uid: '5340761', name: '埃努古流浪者', countryName: '尼日利亚', confederationCode: 'CAF' }
];
export const NIGERIA_SUPER_CUP_EXPECTED = { editions: 11, standings: 10 };
export const NIGERIA_SUPER_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  安耶巴国际: [2, 3],
  布里奇: [2, 0],
  埃努古流浪者: [0, 3]
};
export const NIGERIA_SUPER_CUP_EXPECTED_SCORES: Record<string, number> = {
  安耶巴国际: 1.75,
  布里奇: 1,
  埃努古流浪者: 0.75
};

type ConfirmedFinal = {
  year: number;
  champion: string;
  runnerUp: string;
  score: string;
  playedAt: string | null;
  sourceUrl: string;
};
export const NIGERIA_SUPER_CUP_FINALS: ConfirmedFinal[] = [
  {
    year: 1984,
    champion: 'Leventis United',
    runnerUp: 'Enugu Rangers',
    score: '2-1',
    playedAt: '1984-12-02',
    sourceUrl: annualUrl(1984)
  },
  {
    year: 1999,
    champion: 'Lobi Stars',
    runnerUp: 'Plateau United',
    score: '2-1',
    playedAt: null,
    sourceUrl: annualUrl(1999)
  },
  {
    year: 2000,
    champion: 'Julius Berger',
    runnerUp: 'Niger Tornadoes',
    score: '2-1',
    playedAt: '2001-02-18',
    sourceUrl: annualUrl(2000)
  },
  {
    year: 2001,
    champion: 'Enyimba',
    runnerUp: 'Dolphin FC',
    score: '2-0',
    playedAt: '2001-10-13',
    sourceUrl: annualUrl(2001)
  },
  {
    year: 2002,
    champion: 'Julius Berger',
    runnerUp: 'Enyimba',
    score: '1-0',
    playedAt: '2003-01-12',
    sourceUrl: annualUrl(2002)
  },
  {
    year: 2003,
    champion: 'Enyimba',
    runnerUp: 'Lobi Stars',
    score: '0-0，点球5-3',
    playedAt: '2004-01-10',
    sourceUrl: annualUrl(2003)
  },
  {
    year: 2006,
    champion: 'Ocean Boys',
    runnerUp: 'Dolphin FC',
    score: '1-0',
    playedAt: '2006-12-14',
    sourceUrl: annualUrl(2006)
  },
  {
    year: 2009,
    champion: 'Bayelsa United',
    runnerUp: 'Enyimba',
    score: '1-0',
    playedAt: '2009-08-04',
    sourceUrl: annualUrl(2009)
  },
  {
    year: 2015,
    champion: 'Akwa United',
    runnerUp: 'Enyimba',
    score: '0-0，点球4-3',
    playedAt: '2016-02-17',
    sourceUrl: frenchUrl
  },
  {
    year: 2016,
    champion: 'Ifeanyi Ubah',
    runnerUp: 'Enugu Rangers',
    score: '0-0，点球5-4',
    playedAt: '2017-01-11',
    sourceUrl: 'https://dailytrust.com/fc-ifeanyiubah-beat-rangers-to-win-super-cup/'
  },
  {
    year: 2018,
    champion: 'Lobi Stars',
    runnerUp: 'Enugu Rangers',
    score: '1-0',
    playedAt: null,
    sourceUrl: frenchUrl
  }
];

const clubsBySource: Record<string, string> = {
  Enyimba: '安耶巴国际',
  'Julius Berger': '布里奇',
  'Enugu Rangers': '埃努古流浪者'
};
const placements = [CompetitionStandingPlacement.CHAMPION, CompetitionStandingPlacement.RUNNER_UP];
const labels = ['冠军', '亚军'];
export const NIGERIA_SUPER_CUP_PATCHES: SeedCompetitionPatch[] = NIGERIA_SUPER_CUP_FINALS.map(
  (row) => {
    const names = [row.champion, row.runnerUp];
    const missing = names.flatMap((name, i) =>
      clubsBySource[name] ? [] : [`${labels[i]}${name}`]
    );
    const dateNote = row.playedAt ? `实际比赛日期${row.playedAt}。` : '确切比赛日期未核实，留空。';
    return {
      competitionCode: NIGERIA_SUPER_CUP_CODE,
      name: String(row.year),
      season: String(row.year),
      year: row.year,
      quantity: 2,
      host: '尼日利亚',
      externalUrl: row.sourceUrl,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      includeInStats: true,
      championShare: null,
      championGroupKey: null,
      remark: [
        `冠军${row.champion}，亚军${row.runnerUp}，决赛${row.score}。`,
        dateNote,
        row.playedAt && Number(row.playedAt.slice(0, 4)) !== row.year
          ? `保留所属届次${row.year}，不按比赛自然年重复录入。`
          : null,
        missing.length ? `库外已核名次留空：${missing.join('、')}，不新增俱乐部。` : null,
        '两队超级杯，冠亚军0.5/0.25分；不并入Super 4或联赛争冠组，不自动关联球员。'
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, i) =>
        clubsBySource[name]
          ? [
              {
                placement: placements[i],
                clubName: clubsBySource[name],
                standingOrder: 0,
                remark: `${row.year}尼日利亚超级杯${labels[i]}；来源队名${name}，决赛${row.score}。${dateNote}${name === 'Julius Berger' ? '原Julius Berger于2010年更名布里奇，同一实体历史连续。' : ''}`
              }
            ]
          : []
      )
    };
  }
);
