import { expansionAliases, syncExpansionSources } from '../../../club-expansion-sources.js';
import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const CAF_SUPER_CUP_CODE = 'CAF_SUPER_CUP';
export const CAF_SUPER_CUP_URL = 'https://en.wikipedia.org/wiki/CAF_Super_Cup';
export const CAF_SUPER_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: CAF_SUPER_CUP_CODE,
  name: '非洲足联超级杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'confederation',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '赛事沿革及俱乐部累计冠亚军', url: CAF_SUPER_CUP_URL },
    {
      label: '逐届冠亚军及比赛场地',
      url: 'https://en.wikipedia.org/wiki/List_of_CAF_Super_Cup_matches'
    },
    {
      label: 'RSSSF决赛及实际比赛日期，早期表头为资格年份',
      url: 'https://www.rsssf.org/tablesa/afsup.html'
    },
    {
      label: 'CAF官方历届表：1993至2025，2021年5月及12月分别列示',
      url: 'https://www.cafonline.com/caf-super-cup/news/from-1993-to-2026-how-the-totalenergies-caf-super-cup-developed-through-the-years/'
    },
    {
      label: 'CAF官方2026赛果：USM Alger 3-1 Mamelodi Sundowns',
      url: 'https://www.cafonline.com/caf-super-cup/news/usm-alger-stun-mamelodi-sundowns-to-win-totalenergies-caf-super-cup-for-second-time/'
    },
    {
      label: '2021年5月届原称2020，延期至2021-05-28',
      url: 'https://en.wikipedia.org/wiki/2021_CAF_Super_Cup_(May)'
    }
  ],
  notes: [
    'CAF正式洲际超级杯1993年创办，1993至2026共35届，每届2队单场决赛。1993-2004由非洲冠军俱乐部赛事／非冠冠军对阵非洲优胜者杯冠军，2005起由非洲联盟杯冠军接替后者；与上述赛事独立建档。',
    '本批仅关联库内9家俱乐部24冠16亚共40条、38.4分；其余30个库外冠亚军名次保留原始结果及来源，不新增俱乐部，不自动关联球员奖杯，完整性标否。',
    '按用户确认采用CLUB_CONTINENTAL_LEVEL_4_CUP，与欧洲、亚洲超级杯同档，基础冠亚军2/1乘非足联系数0.6后实际1.2/0.6分。每届独立完整计分，不按比赛规模、频率或同年两届折半，不推定季殿军。',
    '采用CAF现行历史表及维基的实际比赛年份。RSSSF早期表头通常比实际比赛年份早一年，不能直接据其表头建届。2021（05月）与2021（12月）分开；5月原称2020超级杯，延期至2021-05-28，不另建2020第二条。月份补零保证同年排序。',
    '开罗国民8冠4亚、扎马雷克5冠1亚、马赞姆贝3冠2亚、沙希尔星2冠3亚、拉贾2冠2亚、USM阿尔及尔2冠、维达德1冠3亚、塞蒂夫1冠、卡比利亚1亚；保留各届来源队名，点球不记为并列冠军。',
    '1982年JE Tizi-Ouzou对Union Douala的历史超级杯由其他机构组织，不并入1993起CAF正式赛事，卡比利亚本赛事仅记1996亚军。2026-11-08 USM Alger 3-1 Mamelodi Sundowns已由CAF官方赛后报道核实，2027未来届次不录。'
  ]
};

export const CAF_SUPER_CUP_CLUBS: SeedClub[] = [
  { uid: '106756', name: '开罗国民', countryName: '埃及' },
  { uid: '106755', name: '扎马雷克', countryName: '埃及' },
  { uid: '5341691', name: '马赞姆贝', countryName: '民主刚果' },
  { uid: '131255', name: '沙希尔星', countryName: '突尼斯' },
  { uid: '1201011', name: '卡萨布兰卡拉贾', countryName: '摩洛哥' },
  { uid: '5340080', name: 'USM阿尔及尔', countryName: '阿尔及利亚' },
  { uid: '1201001', name: '卡萨布兰卡维达德', countryName: '摩洛哥' },
  { uid: '5340079', name: '塞蒂夫', countryName: '阿尔及利亚' },
  { uid: '5340072', name: '卡比利亚', countryName: '阿尔及利亚' }
];
export const CAF_SUPER_CUP_EXPECTED = { editions: 35, standings: 40 };
export const CAF_SUPER_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  开罗国民: [8, 4],
  扎马雷克: [5, 1],
  马赞姆贝: [3, 2],
  沙希尔星: [2, 3],
  卡萨布兰卡拉贾: [2, 2],
  USM阿尔及尔: [2, 0],
  卡萨布兰卡维达德: [1, 3],
  塞蒂夫: [1, 0],
  卡比利亚: [0, 1]
};
export const CAF_SUPER_CUP_EXPECTED_SCORES: Record<string, number> = {
  开罗国民: 12,
  扎马雷克: 6.6,
  马赞姆贝: 4.8,
  沙希尔星: 4.2,
  卡萨布兰卡拉贾: 3.6,
  USM阿尔及尔: 2.4,
  卡萨布兰卡维达德: 3,
  塞蒂夫: 1.2,
  卡比利亚: 0.6
};
const SOURCE_CLUBS: Record<string, string> = {
  ...expansionAliases('CAF'),
  'Al Ahly': '开罗国民',
  Zamalek: '扎马雷克',
  'TP Mazembe': '马赞姆贝',
  'Étoile du Sahel': '沙希尔星',
  'Raja Casablanca': '卡萨布兰卡拉贾',
  'USM Alger': 'USM阿尔及尔',
  'Wydad Casablanca': '卡萨布兰卡维达德',
  'ES Sétif': '塞蒂夫',
  'JS Kabylie': '卡比利亚'
};

type FinalRow = {
  name: string;
  year: number;
  playedOn: string;
  champion: string;
  runnerUp: string;
  score: string;
  venue: string;
  note?: string;
};
// 保留库外原始队名和赛果，后续新增实体后再明确关联。
export const CAF_SUPER_CUP_FINALS: FinalRow[] = [
  {
    name: '1993',
    year: 1993,
    playedOn: '1993-01-10',
    champion: 'Africa Sports',
    runnerUp: 'Wydad Casablanca',
    score: '2–2 (5–3 p)',
    venue: 'Stade Houphouët-Boigny, Abidjan',
    note: 'CAF正式赛事首届，不并入1982年其他机构组织的历史比赛。'
  },
  {
    name: '1994',
    year: 1994,
    playedOn: '1994-01-16',
    champion: 'Zamalek',
    runnerUp: 'Al Ahly',
    score: '1–0',
    venue: 'FNB Stadium, Johannesburg'
  },
  {
    name: '1995',
    year: 1995,
    playedOn: '1995-01-20',
    champion: 'ES Tunis',
    runnerUp: 'DC Motema Pembe',
    score: '3–0',
    venue: 'Alexandria Stadium, Alexandria'
  },
  {
    name: '1996',
    year: 1996,
    playedOn: '1996-03-02',
    champion: 'Orlando Pirates',
    runnerUp: 'JS Kabylie',
    score: '1–0',
    venue: 'FNB Stadium, Johannesburg'
  },
  {
    name: '1997',
    year: 1997,
    playedOn: '1997-02-14',
    champion: 'Zamalek',
    runnerUp: 'Mokawloon',
    score: '0–0 (4–2 p)',
    venue: 'Cairo International Stadium, Cairo'
  },
  {
    name: '1998',
    year: 1998,
    playedOn: '1998-03-15',
    champion: 'Étoile du Sahel',
    runnerUp: 'Raja Casablanca',
    score: '2–2 (4–2 p)',
    venue: 'Stade Mohammed V, Casablanca'
  },
  {
    name: '1999',
    year: 1999,
    playedOn: '1999-02-07',
    champion: 'ASEC Mimosas',
    runnerUp: 'ES Tunis',
    score: '3–1',
    venue: 'Stade Houphouët-Boigny, Abidjan'
  },
  {
    name: '2000',
    year: 2000,
    playedOn: '2000-03-05',
    champion: 'Raja Casablanca',
    runnerUp: 'Africa Sports',
    score: '2–0',
    venue: 'Stade Mohammed V, Casablanca'
  },
  {
    name: '2001',
    year: 2001,
    playedOn: '2001-02-11',
    champion: 'Hearts of Oak',
    runnerUp: 'Zamalek',
    score: '2–0',
    venue: 'Kumasi Sports Stadium, Kumasi'
  },
  {
    name: '2002',
    year: 2002,
    playedOn: '2002-03-15',
    champion: 'Al Ahly',
    runnerUp: 'Kaizer Chiefs',
    score: '4–1',
    venue: 'Cairo International Stadium, Cairo'
  },
  {
    name: '2003',
    year: 2003,
    playedOn: '2003-02-09',
    champion: 'Zamalek',
    runnerUp: 'Wydad Casablanca',
    score: '3–1',
    venue: 'Cairo International Stadium, Cairo'
  },
  {
    name: '2004',
    year: 2004,
    playedOn: '2004-02-22',
    champion: 'Enyimba',
    runnerUp: 'Étoile du Sahel',
    score: '1–0',
    venue: 'Aba Stadium, Aba'
  },
  {
    name: '2005',
    year: 2005,
    playedOn: '2005-02-20',
    champion: 'Enyimba',
    runnerUp: 'Hearts of Oak',
    score: '2–0',
    venue: 'Aba Stadium, Aba',
    note: '从本届起，由非冠冠军对阵非洲联盟杯冠军；此前对手为非洲优胜者杯冠军。'
  },
  {
    name: '2006',
    year: 2006,
    playedOn: '2006-02-24',
    champion: 'Al Ahly',
    runnerUp: 'FAR Rabat',
    score: '0–0 (4–2 p)',
    venue: 'Cairo International Stadium, Cairo'
  },
  {
    name: '2007',
    year: 2007,
    playedOn: '2007-02-18',
    champion: 'Al Ahly',
    runnerUp: 'Étoile du Sahel',
    score: '0–0 (5–4 p)',
    venue: 'Addis Ababa Stadium, Addis Ababa'
  },
  {
    name: '2008',
    year: 2008,
    playedOn: '2008-02-23',
    champion: 'Étoile du Sahel',
    runnerUp: 'CS Sfaxien',
    score: '2–1',
    venue: 'Stade Olympique de Radès, Tunis'
  },
  {
    name: '2009',
    year: 2009,
    playedOn: '2009-02-06',
    champion: 'Al Ahly',
    runnerUp: 'CS Sfaxien',
    score: '2–1',
    venue: 'Cairo International Stadium, Cairo'
  },
  {
    name: '2010',
    year: 2010,
    playedOn: '2010-02-21',
    champion: 'TP Mazembe',
    runnerUp: 'Stade Malien',
    score: '2–0',
    venue: 'Stade Kibasa Maliba, Lubumbashi'
  },
  {
    name: '2011',
    year: 2011,
    playedOn: '2011-01-29',
    champion: 'TP Mazembe',
    runnerUp: 'FUS Rabat',
    score: '0–0 (9–8 p)',
    venue: 'Stade Kibasa Maliba, Lubumbashi'
  },
  {
    name: '2012',
    year: 2012,
    playedOn: '2012-02-25',
    champion: 'Maghreb Fez',
    runnerUp: 'ES Tunis',
    score: '1–1 (4–3 p)',
    venue: 'Stade Olympique de Radès, Tunis'
  },
  {
    name: '2013',
    year: 2013,
    playedOn: '2013-02-23',
    champion: 'Al Ahly',
    runnerUp: 'AC Léopards',
    score: '2–1',
    venue: 'Borg El Arab Stadium, Alexandria'
  },
  {
    name: '2014',
    year: 2014,
    playedOn: '2014-02-20',
    champion: 'Al Ahly',
    runnerUp: 'CS Sfaxien',
    score: '3–2',
    venue: 'Cairo International Stadium, Cairo'
  },
  {
    name: '2015',
    year: 2015,
    playedOn: '2015-02-21',
    champion: 'ES Sétif',
    runnerUp: 'Al Ahly',
    score: '1–1 (6–5 p)',
    venue: 'Stade Mustapha Tchaker, Blida'
  },
  {
    name: '2016',
    year: 2016,
    playedOn: '2016-02-20',
    champion: 'TP Mazembe',
    runnerUp: 'Étoile du Sahel',
    score: '2–1',
    venue: 'Stade TP Mazembe, Lubumbashi'
  },
  {
    name: '2017',
    year: 2017,
    playedOn: '2017-02-18',
    champion: 'Mamelodi Sundowns',
    runnerUp: 'TP Mazembe',
    score: '1–0',
    venue: 'Loftus Versfeld Stadium, Pretoria'
  },
  {
    name: '2018',
    year: 2018,
    playedOn: '2018-02-24',
    champion: 'Wydad Casablanca',
    runnerUp: 'TP Mazembe',
    score: '1–0',
    venue: 'Stade Mohammed V, Casablanca'
  },
  {
    name: '2019',
    year: 2019,
    playedOn: '2019-03-29',
    champion: 'Raja Casablanca',
    runnerUp: 'ES Tunis',
    score: '2–1',
    venue: 'Thani bin Jassim Stadium, Doha'
  },
  {
    name: '2020',
    year: 2020,
    playedOn: '2020-02-14',
    champion: 'Zamalek',
    runnerUp: 'ES Tunis',
    score: '3–1',
    venue: 'Thani bin Jassim Stadium, Doha'
  },
  {
    name: '2021（05月）',
    year: 2021,
    playedOn: '2021-05-28',
    champion: 'Al Ahly',
    runnerUp: 'RS Berkane',
    score: '2–0',
    venue: 'Jassim bin Hamad Stadium, Doha',
    note: '原称2020超级杯，延期至2021-05-28；按CAF现行历史表记2021年5月，不与2020扎马雷克冠军或2021年12月重复。'
  },
  {
    name: '2021（12月）',
    year: 2021,
    playedOn: '2021-12-22',
    champion: 'Al Ahly',
    runnerUp: 'Raja Casablanca',
    score: '1–1 (6–5 p)',
    venue: 'Ahmed bin Ali Stadium, Al Rayyan',
    note: '与同年5月为不同届次，各计完整冠军，不折半。'
  },
  {
    name: '2022',
    year: 2022,
    playedOn: '2022-09-10',
    champion: 'RS Berkane',
    runnerUp: 'Wydad Casablanca',
    score: '2–0',
    venue: 'Prince Moulay Abdellah Stadium, Rabat'
  },
  {
    name: '2023',
    year: 2023,
    playedOn: '2023-09-15',
    champion: 'USM Alger',
    runnerUp: 'Al Ahly',
    score: '1–0',
    venue: 'King Fahd Sports City, Ta’if, Saudi Arabia'
  },
  {
    name: '2024',
    year: 2024,
    playedOn: '2024-09-27',
    champion: 'Zamalek',
    runnerUp: 'Al Ahly',
    score: '1–1 (4–3 p)',
    venue: 'Kingdom Arena, Riyadh, Saudi Arabia'
  },
  {
    name: '2025',
    year: 2025,
    playedOn: '2025-10-18',
    champion: 'Pyramids',
    runnerUp: 'Berkane',
    score: '1–0',
    venue: '30 June Stadium, Cairo'
  },
  {
    name: '2026',
    year: 2026,
    playedOn: '2026-11-08',
    champion: 'USM Alger',
    runnerUp: 'Mamelodi Sundowns',
    score: '3–1',
    venue: 'Loftus Versfeld Stadium, Pretoria',
    note: 'CAF官方赛后报道确认USM Alger第2冠，比赛于2026-11-08在比勒陀利亚举行。'
  }
];
const placements = [CompetitionStandingPlacement.CHAMPION, CompetitionStandingPlacement.RUNNER_UP];
const labels = ['冠军', '亚军'];
export const CAF_SUPER_CUP_PATCHES: SeedCompetitionPatch[] = CAF_SUPER_CUP_FINALS.map((row) => {
  const names = [row.champion, row.runnerUp];
  const missing = names.flatMap((name, index) =>
    SOURCE_CLUBS[name] ? [] : [labels[index] + name]
  );
  const sourceYear =
    row.name === '2021（05月）'
      ? '2021_CAF_Super_Cup_(May)'
      : row.name === '2021（12月）'
        ? '2021_CAF_Super_Cup_(December)'
        : String(row.year) + '_CAF_Super_Cup';
  return {
    competitionCode: CAF_SUPER_CUP_CODE,
    name: row.name,
    season: row.name,
    year: row.year,
    quantity: 2,
    host: row.year === 1996 ? null : row.venue,
    externalUrl: 'https://en.wikipedia.org/wiki/' + sourceYear,
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    includeInStats: true,
    remark: [
      '比赛日期' +
        row.playedOn +
        '，冠军' +
        row.champion +
        '，亚军' +
        row.runnerUp +
        '，决赛' +
        row.score +
        '（冠军在前）。',
      row.note,
      row.year === 1996
        ? '1996场地来源不一致：维基列约翰内斯堡FNB，RSSSF列开普敦；举办地暂留空，不影响冠亚军。'
        : null,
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
  patches: CAF_SUPER_CUP_PATCHES,
  metadata: CAF_SUPER_CUP_METADATA,
  clubs: CAF_SUPER_CUP_CLUBS,
  expected: CAF_SUPER_CUP_EXPECTED,
  counts: CAF_SUPER_CUP_EXPECTED_COUNTS,
  scores: CAF_SUPER_CUP_EXPECTED_SCORES,
  units: [1.2, 0.6]
});
