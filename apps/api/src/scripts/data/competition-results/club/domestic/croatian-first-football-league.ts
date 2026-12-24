import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const CROATIAN_FIRST_FOOTBALL_LEAGUE_CODE = 'CROATIAN_FIRST_FOOTBALL_LEAGUE';
export const CROATIAN_FIRST_FOOTBALL_LEAGUE_URL =
  'https://en.wikipedia.org/wiki/Croatian_First_Football_League';
export const CROATIAN_FIRST_FOOTBALL_LEAGUE_METADATA: CompetitionDataMetadata = {
  competitionCode: CROATIAN_FIRST_FOOTBALL_LEAGUE_CODE,
  name: '克罗地亚甲级联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: 'HNL官方历届冠军及亚军', url: 'https://hnl.hr/povijest/pobjednici/' },
    { label: 'HNL官方历史积分榜', url: 'https://hnl.hr/povijest/rezultati-i-poretci/' },
    { label: 'RSSSF历届冠军', url: 'https://www.rsssf.org/tablesk/kroachamp.html' },
    { label: 'RSSSF 1992至2010完整历史积分榜', url: 'https://www.rsssf.org/tablesk/kroahist.html' },
    ...Array.from({ length: 16 }, (_, index) => ({
      label: `RSSSF ${2010 + index}-${String(2011 + index).slice(2)}最终积分榜`,
      url: `https://www.rsssf.org/tablesk/kroa${2011 + index}.html`
    }))
  ],
  notes: [
    '1992至2025-26共35届，2026-27未完赛不录。库内7家有前三球队35冠34亚28季共97条222.4分，8条库外名次保留原名和来源，dataComplete=false；马尔索尼亚无前三。',
    '1992为自然年首届；分阶段赛季仅取最终争冠组。Croatia Zagreb等现代迪纳摩旧名合并，NK Zagreb为另一球队；南斯拉夫时期、战前及战时赛事不并入。',
    '2022年顶级改称HNL，第二级Prva NL独立。旧瓦拉日丁/Varteks和2012年成立的现瓦拉日丁分别保存原名，不自动合并。',
    '2024-25里耶卡和迪纳摩同65分，按最终排名分别冠、亚，不授并列冠军。HNL冠军表末两行均标2025，后一行依RSSSF完整最终榜归2025-26。',
    '国内一级联赛，沿用现有规则实际冠亚季4/1.6/1分，无规模、频率换算或冠军分摊，不自动关联球员奖杯。'
  ]
};
export const CROATIAN_FIRST_FOOTBALL_LEAGUE_CLUBS: SeedClub[] = [
  { uid: '432', name: '萨格勒布迪纳摩', countryName: '克罗地亚' },
  { uid: '433', name: '哈伊杜克斯普利特', countryName: '克罗地亚' },
  { uid: '444', name: '萨格勒布', countryName: '克罗地亚' },
  { uid: '24024682', name: '马尔索尼亚', countryName: '克罗地亚' },
  { uid: '9000000008', name: '里耶卡', countryName: '克罗地亚' },
  { uid: '9000000009', name: '奥西耶克', countryName: '克罗地亚' },
  { uid: '9000000010', name: '斯拉文贝鲁波', countryName: '克罗地亚' },
  { uid: '9000000011', name: '萨格勒布火车头', countryName: '克罗地亚' }
];
export const CROATIAN_FIRST_FOOTBALL_LEAGUE_EXPECTED_COUNTS: Record<
  string,
  [number, number, number]
> = {
  萨格勒布迪纳摩: [26, 5, 2],
  哈伊杜克斯普利特: [6, 15, 8],
  萨格勒布: [1, 2, 3],
  马尔索尼亚: [0, 0, 0],
  里耶卡: [2, 8, 5],
  奥西耶克: [0, 1, 9],
  斯拉文贝鲁波: [0, 1, 1],
  萨格勒布火车头: [0, 2, 0]
};
const SOURCE_CLUBS: Record<string, string> = {
  'Hajduk Split': '哈伊杜克斯普利特',
  Zagreb: '萨格勒布',
  'Dinamo Zagreb': '萨格勒布迪纳摩',
  'Croatia Zagreb': '萨格勒布迪纳摩',
  Rijeka: '里耶卡',
  Osijek: '奥西耶克',
  'Slaven Belupo Koprivnica': '斯拉文贝鲁波',
  'Lokomotiva Zagreb': '萨格勒布火车头'
};
// 库外球队亦保留原始名次；Varteks与现代Varaždin为不同实体。
export const CROATIAN_FIRST_FOOTBALL_LEAGUE_PODIUMS: Array<[string, string, string, string]> = [
  ['1992', 'Hajduk Split', 'Zagreb', 'Osijek'],
  ['1992-93', 'Croatia Zagreb', 'Hajduk Split', 'Zagreb'],
  ['1993-94', 'Hajduk Split', 'Zagreb', 'Croatia Zagreb'],
  ['1994-95', 'Hajduk Split', 'Croatia Zagreb', 'Osijek'],
  ['1995-96', 'Croatia Zagreb', 'Hajduk Split', 'Varteks Varazdin'],
  ['1996-97', 'Croatia Zagreb', 'Hajduk Split', 'Hrvatski dragovoljac Zagreb'],
  ['1997-98', 'Croatia Zagreb', 'Hajduk Split', 'Osijek'],
  ['1998-99', 'Croatia Zagreb', 'Rijeka', 'Hajduk Split'],
  ['1999-00', 'Dinamo Zagreb', 'Hajduk Split', 'Osijek'],
  ['2000-01', 'Hajduk Split', 'Dinamo Zagreb', 'Osijek'],
  ['2001-02', 'Zagreb', 'Hajduk Split', 'Dinamo Zagreb'],
  ['2002-03', 'Dinamo Zagreb', 'Hajduk Split', 'Varteks Varazdin'],
  ['2003-04', 'Hajduk Split', 'Dinamo Zagreb', 'Rijeka'],
  ['2004-05', 'Hajduk Split', 'Inter Zapresic', 'Zagreb'],
  ['2005-06', 'Dinamo Zagreb', 'Rijeka', 'Varteks Varazdin'],
  ['2006-07', 'Dinamo Zagreb', 'Hajduk Split', 'Zagreb'],
  ['2007-08', 'Dinamo Zagreb', 'Slaven Belupo Koprivnica', 'Osijek'],
  ['2008-09', 'Dinamo Zagreb', 'Hajduk Split', 'Rijeka'],
  ['2009-10', 'Dinamo Zagreb', 'Hajduk Split', 'Cibalia Vinkovci'],
  ['2010-11', 'Dinamo Zagreb', 'Hajduk Split', 'Radnički Split'],
  ['2011-12', 'Dinamo Zagreb', 'Hajduk Split', 'Slaven Belupo Koprivnica'],
  ['2012-13', 'Dinamo Zagreb', 'Lokomotiva Zagreb', 'Rijeka'],
  ['2013-14', 'Dinamo Zagreb', 'Rijeka', 'Hajduk Split'],
  ['2014-15', 'Dinamo Zagreb', 'Rijeka', 'Hajduk Split'],
  ['2015-16', 'Dinamo Zagreb', 'Rijeka', 'Hajduk Split'],
  ['2016-17', 'Rijeka', 'Dinamo Zagreb', 'Hajduk Split'],
  ['2017-18', 'Dinamo Zagreb', 'Rijeka', 'Hajduk Split'],
  ['2018-19', 'Dinamo Zagreb', 'Rijeka', 'Osijek'],
  ['2019-20', 'Dinamo Zagreb', 'Lokomotiva Zagreb', 'Rijeka'],
  ['2020-21', 'Dinamo Zagreb', 'Osijek', 'Rijeka'],
  ['2021-22', 'Dinamo Zagreb', 'Hajduk Split', 'Osijek'],
  ['2022-23', 'Dinamo Zagreb', 'Hajduk Split', 'Osijek'],
  ['2023-24', 'Dinamo Zagreb', 'Rijeka', 'Hajduk Split'],
  ['2024-25', 'Rijeka', 'Dinamo Zagreb', 'Hajduk Split'],
  ['2025-26', 'Dinamo Zagreb', 'Hajduk Split', 'Varaždin']
];
const placements = [
  CompetitionStandingPlacement.CHAMPION,
  CompetitionStandingPlacement.RUNNER_UP,
  CompetitionStandingPlacement.THIRD_PLACE
];
const labels = ['冠军', '亚军', '季军'];
const phasedSeasons = new Set([
  '1995-96',
  '1997-98',
  '1998-99',
  '2000-01',
  '2002-03',
  '2003-04',
  '2004-05',
  '2005-06'
]);
export const CROATIAN_FIRST_FOOTBALL_LEAGUE_PATCHES: SeedCompetitionPatch[] =
  CROATIAN_FIRST_FOOTBALL_LEAGUE_PODIUMS.map(([season, ...names]) => {
    const year = season === '1992' ? 1992 : Number(season.slice(0, 4)) + 1;
    const source =
      year <= 2010
        ? 'https://www.rsssf.org/tablesk/kroahist.html'
        : `https://www.rsssf.org/tablesk/kroa${year}.html`;
    const missing = names.flatMap((name, index) =>
      SOURCE_CLUBS[name] ? [] : [`${labels[index]}${name}`]
    );
    return {
      competitionCode: CROATIAN_FIRST_FOOTBALL_LEAGUE_CODE,
      name: season,
      season,
      year,
      quantity: null,
      host: '克罗地亚，全国顶级联赛',
      externalUrl: source,
      standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
      championGroupKey: null,
      championShare: null,
      remark: [
        names
          .map((name, index) => `${labels[index]}${SOURCE_CLUBS[name] ?? name}（来源名${name}）`)
          .join('，') + '。',
        missing.length ? `库外名次留空：${missing.join('、')}。` : null,
        phasedSeasons.has(season) ? '采用最终争冠组名次，不重复记录常规赛或保级组。' : null,
        season === '2024-25'
          ? '里耶卡与迪纳摩同65分，最终排名里耶卡冠军、迪纳摩亚军，不记并列。'
          : null,
        season === '2025-26'
          ? 'HNL官网冠军表末行年份重复写作2025，依据RSSSF完整最终榜归2025-26；季军现瓦拉日丁不归旧Varteks。'
          : null,
        `来源：${source}`
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, index) =>
        SOURCE_CLUBS[name]
          ? [
              {
                placement: placements[index],
                clubName: SOURCE_CLUBS[name],
                remark: `赛季最终${labels[index]}；来源名${name}。`
              }
            ]
          : []
      )
    };
  });
