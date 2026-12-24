import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const CROATIAN_SECOND_FOOTBALL_LEAGUE_CODE = 'CROATIAN_SECOND_FOOTBALL_LEAGUE';
export const CROATIAN_SECOND_FOOTBALL_LEAGUE_URL =
  'https://en.wikipedia.org/wiki/First_Football_League_(Croatia)';
export const CROATIAN_SECOND_FOOTBALL_LEAGUE_CHAMPIONS_URL =
  'https://www.rsssf.org/tablesk/kroa2champ.html';
export const CROATIAN_SECOND_FOOTBALL_LEAGUE_METADATA: CompetitionDataMetadata = {
  competitionCode: CROATIAN_SECOND_FOOTBALL_LEAGUE_CODE,
  name: '克罗地亚乙级联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    {
      label: 'RSSSF历届二级冠军索引，早期层级需结合逐季赛制',
      url: CROATIAN_SECOND_FOOTBALL_LEAGUE_CHAMPIONS_URL
    },
    ...Array.from({ length: 35 }, (_, i) => ({
      label: `RSSSF ${1992 + i}年结束赛季最终积分榜及赛制`,
      url: sourceUrl(1992 + i)
    }))
  ],
  notes: [
    '1992至2025-26共35个完结赛季、50个届次（历史分区分别建档）。2026-27未完赛不录最终名次；2022-23起第二级更名Prva NL，现Druga NL为第三级，不混入。',
    '仅关联库内四队5冠3亚2季共10条、5.03分：马尔索尼亚3冠2亚2.8分，斯拉文贝鲁波1冠1亚1季0.98分，NK Zagreb1冠1分，火车头1季0.25分。139个库外/B队名次保留来源，不新增球队、不关联球员奖杯，dataComplete=false。',
    '采用国内二级联赛规则，实际普通冠亚季1/0.4/0.25分；历史分区冠军按同季分区数分摊，亚季不分摊。每条分数依现行规则四舍五入至两位再汇总。',
    '1992已有全国决赛只取全国冠亚，未确认全国季军留空；不重复授地区冠军。1995-96按三个Druga liga分区归档，不重复计1.A/1.B争冠过渡体系的资格或保级阶段；1996-97取第二级1.B最终前三，原2.HNL五区为第三级，排除。1997-98恢复五区第二级，2001-02至2005-06为南北区，2006-07起全国单组。',
    '分阶段取争冠组最终排名，保级组第一和升级附加赛第一不充当冠军。马尔索尼亚2005-06保级组第一排除；1998-99马尔索尼亚东区冠军和火车头中区第三属第三级。',
    '2017-18迪纳摩B队亚军、2018-19奥西耶克B队季军不归母队；Marsonia1909不自动合并旧马尔索尼亚，NK Zagreb独立于迪纳摩，Orijent独立于里耶卡。旧新Vukovar、Varazdin、Istra与Gorica/Radnik不凭同城同名自动合并。',
    '2019-20疫情中止但最终表有效，升级许可和附加赛递补不改变名次。南斯拉夫时期第二级成绩独立，不并入本赛事。'
  ]
};

export const CROATIAN_SECOND_FOOTBALL_LEAGUE_CLUBS: SeedClub[] = [
  { uid: '24024682', name: '马尔索尼亚', countryName: '克罗地亚' },
  { uid: '9000000010', name: '斯拉文贝鲁波', countryName: '克罗地亚' },
  { uid: '444', name: '萨格勒布', countryName: '克罗地亚' },
  { uid: '9000000011', name: '萨格勒布火车头', countryName: '克罗地亚' }
];
export const CROATIAN_SECOND_FOOTBALL_LEAGUE_EXPECTED = { editions: 50, standings: 10 };
export const CROATIAN_SECOND_FOOTBALL_LEAGUE_EXPECTED_COUNTS: Record<
  string,
  [number, number, number]
> = {
  马尔索尼亚: [3, 2, 0],
  斯拉文贝鲁波: [1, 1, 1],
  萨格勒布: [1, 0, 0],
  萨格勒布火车头: [0, 0, 1]
};
export const CROATIAN_SECOND_FOOTBALL_LEAGUE_EXPECTED_SCORES: Record<string, number> = {
  马尔索尼亚: 2.8,
  斯拉文贝鲁波: 0.98,
  萨格勒布: 1,
  萨格勒布火车头: 0.25
};
const SOURCE_CLUBS: Record<string, string> = {
  'Marsonia Slavonski Brod': '马尔索尼亚',
  'Marsonia (Slavonski Brod)': '马尔索尼亚',
  'Slaven Belupo Koprivnica': '斯拉文贝鲁波',
  'Slaven Belupo': '斯拉文贝鲁波',
  Zagreb: '萨格勒布',
  'Lokomotiva Zagreb': '萨格勒布火车头'
};
// 赛季、分区（空为全国单组或1992全国决赛）、来源最终前三。
// 库外原名完整保留，不通过模糊名称把B队、同城队或同名新队归入现库。
export const CROATIAN_SECOND_FOOTBALL_LEAGUE_PODIUMS: Array<[string, string, string[]]> = [
  ['1992', '', ['Radnik Velika Gorica', 'Pazinka Pazin']],
  ['1992-93', '北区', ['Dubrava Zagreb', 'Marsonia Slavonski Brod', 'Samobor Zagreb']],
  ['1992-93', '南区', ['Primorac Stobrec', 'Split', 'MAR Solin']],
  ['1993-94', '北区', ['Marsonia (Slavonski Brod)', 'Samobor', 'Spansko (Zagreb)']],
  ['1993-94', '南区', ['Neretva (Metkovic)', 'Orijent (Rijeka)', 'Jadran (Porec)']],
  ['1994-95', '北区', ['Slavonija', 'Mladost 127 Suhopolje', 'Slaven Belupo']],
  ['1994-95', '西区', ['Hrv. dragovoljac', 'Orijent', 'Sesvete']],
  ['1994-95', '南区', ['Uskok', 'Dubrovnik', 'Solin']],
  ['1995-96', '北区', ['Slaven Belupo Koprivnica', 'Olimpija Osijek', 'Granicar Djurdjevac']],
  ['1995-96', '西区', ['Samobor', 'Ponikve Zagreb', 'Zagorec Krapina']],
  ['1995-96', '南区', ['Junak Sinj', 'Mosor Zrnovnica', 'Solin-Kaltenberg']],
  ['1996-97', '', ['Samobor', 'Slaven Belupo Koprivnica', 'Dubrovnik']],
  ['1997-98', '北区', ['Cakovec', 'Buducnost Hodosan', 'Bjelovar']],
  ['1997-98', '西区', ['Jadran Porec', 'Istra Pula', 'Orijent Rijeka']],
  ['1997-98', '中区', ['Segesta Sisak', 'Zagorec Krapina', 'Posavina Zagreb']],
  ['1997-98', '东区', ['Cibalia Vinkovci', 'Belisce', 'Croatia Djakovo']],
  ['1997-98', '南区', ['Split', 'Solin', 'Mladost IK Prolozac']],
  ['1998-99', '', ["Vukovar '91", 'Istra (Pula)', 'Segesta (Sisak)']],
  ['1999-00', '', ['Marsonia (Slavonski Brod)', 'Cakovec', 'Zadarkomerc']],
  ['2000-01', '', ['Kamen Ingrad Velika', 'Pomorac Kostrena', 'Croatia Sesvete']],
  ['2001-02', '北区', ["NK Vukovar '91", 'NK Belisce', 'Valpovka Valpovo']],
  ['2001-02', '南区', ['Istra Pula', 'Uljanik Pula', 'NK Novalja']],
  ['2002-03', '北区', ['Marsonia Slavonski Brod', 'NK Belisce', 'NK Cakovec']],
  ['2002-03', '南区', ['INKER Zapresic', 'Uljanik Pula', 'Uskok Klis']],
  ['2003-04', '北区', ['Medimurje Cakovec', 'NK Belisce', 'Slavonija Slavonska Pozega']],
  ['2003-04', '南区', ['Pula', 'Pomorac Kostrena', 'Segesta Sisak']],
  ['2004-05', '北区', ['Cibalia Vinkovci', 'Marsonia Slavonski Brod', 'NK Cakovec']],
  ['2004-05', '南区', ['NK Novalja', 'Hrvatski dragovoljac Zagreb', 'Solin Grada']],
  ['2005-06', '北区', ['NK Belisce', 'SD Graficar Vodovod Osijek', 'SD Metalac Osijek']],
  ['2005-06', '南区', ['NK Sibenik', 'Croatia Sesvete', 'Pomorac Kostrena']],
  ['2006-07', '', ['Inter Zaprešic', 'NK Zadar', 'Hrv. dragovoljac Zagreb']],
  ['2007-08', '', ['Croatia Sesvete', 'Hrvatski dragovoljac Zagreb', 'Istra']],
  ['2008-09', '', ['Istra', 'NK Karlovac', 'Lokomotiva Zagreb']],
  ['2009-10', '', ['Radnički Split', 'Pomorac Kostrena', 'Hrvatski dragovoljac Zagreb']],
  ['2010-11', '', ['Gorica', 'Lučko', 'Pomorac Kostrena']],
  ['2011-12', '', ['Dugopolje', 'Pomorac Kostrena', 'Mosor Žrnovnica']],
  ['2012-13', '', ['Hrvatski dragovoljac Zagreb', 'Solin', 'Rudeš Zagreb']],
  ['2013-14', '', ['Zagreb', 'Cibalia Vinkovci', 'Inter Zaprešić']],
  ['2014-15', '', ['Inter Zaprešić', 'Radnik Sesvete', 'Gorica']],
  ['2015-16', '', ['Cibalia Vinkovci', 'Šibenik', 'Sesvete']],
  ['2016-17', '', ['Rudeš Zagreb', 'Gorica', 'Solin']],
  ['2017-18', '', ['Gorica', 'Dinamo Zagreb B', 'Varaždin']],
  ['2018-19', '', ['Varaždin', 'Šibenik', 'Osijek B']],
  ['2019-20', '', ['Šibenik', 'Croatia Zmijavci', 'Orijent']],
  ['2020-21', '', ['Hrvatski dragovoljac Zagreb', 'Rudeš Zagreb', 'BSK Bijelo Brdo']],
  ['2021-22', '', ['Varaždin', 'Rudeš Zagreb', 'Inter Zaprešić']],
  ['2022-23', '', ['Rudeš Zagreb', "Vukovar '91", 'Cibalia Vinkovci']],
  ['2023-24', '', ['Šibenik', 'Zrinski Jurjevac', 'Vukovar']],
  ['2024-25', '', ['Vukovar', 'Opatija', 'Orijent Rijeka']],
  ['2025-26', '', ['Rudeš Zagreb', 'Cibalia Vinkovci', 'Sesvete']]
];

const placements = [
  CompetitionStandingPlacement.CHAMPION,
  CompetitionStandingPlacement.RUNNER_UP,
  CompetitionStandingPlacement.THIRD_PLACE
];
const labels = ['冠军', '亚军', '季军'];
const seasonNotes: Record<string, string> = {
  '1992':
    '全国决赛Radnik以总比分3-1击败Pazinka，只取全国冠亚，不重复地区名次，全国季军未确认留空。',
  '1995-96':
    '按当季三个Druga liga分区归档，不把1.A/1.B顶级争冠过渡体系的资格或保级阶段重复作为二级荣誉。',
  '1996-97':
    '采用第二级1.B最终积分榜；同季五区2.HNL为第三级，不录。斯拉文随后升降级附加赛组第一不另算联赛冠军。',
  '1997-98': '1.B取消后五区恢复第二级，升级附加赛组第一不另记全国冠军。',
  '2005-06': '马尔索尼亚仅为北区保级组第一，不属于本赛季分区前三。',
  '2011-12': 'Marsonia1909为新建实体，旧马尔索尼亚仍在县级联赛，不自动合并。',
  '2017-18': '迪纳摩B队亚军独立，不归萨格勒布迪纳摩一队；现瓦拉日丁不并入旧Varteks。',
  '2018-19': '奥西耶克B队季军独立，不归奥西耶克一队。',
  '2019-20': '疫情中止但积分榜宣告为最终有效榜，升级许可和递补附加赛不改变冠亚季军。'
};
function sourceUrl(year: number) {
  return `https://www.rsssf.org/tablesk/kroa${year < 2010 ? String(year).slice(-2) : year}.html`;
}
export const CROATIAN_SECOND_FOOTBALL_LEAGUE_PATCHES: SeedCompetitionPatch[] =
  CROATIAN_SECOND_FOOTBALL_LEAGUE_PODIUMS.map(([season, group, names]) => {
    const year = season === '1992' ? 1992 : Number(season.slice(0, 4)) + 1;
    const groups = CROATIAN_SECOND_FOOTBALL_LEAGUE_PODIUMS.filter(([s]) => s === season).length;
    const missing = names.flatMap((name, index) =>
      SOURCE_CLUBS[name] ? [] : [`${labels[index]}${name}`]
    );
    const groupNote = group
      ? `本届为${group}最终名次，同季共${groups}个分区，冠军分按1/${groups}计，亚季不分摊。`
      : '';
    const stagedNote =
      year >= 2003 && year <= 2006 ? '采用本区争冠组最终表，保级组和升级附加赛不另记前三。' : '';
    return {
      competitionCode: CROATIAN_SECOND_FOOTBALL_LEAGUE_CODE,
      name: `${season}${group ? ` ${group}` : ''}`,
      season,
      year,
      quantity: null,
      host: null,
      externalUrl: sourceUrl(year),
      standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
      championGroupKey: group ? `${CROATIAN_SECOND_FOOTBALL_LEAGUE_CODE}:${season}` : null,
      championShare: group ? groups : null,
      remark: [
        `来源名次：${names.map((name, i) => `${labels[i]}${name}`).join('；')}。`,
        missing.length ? `库外或B队名次留空：${missing.join('、')}。` : null,
        groupNote,
        stagedNote,
        seasonNotes[season],
        `来源：${sourceUrl(year)}`
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, index) =>
        SOURCE_CLUBS[name]
          ? [
              {
                placement: placements[index],
                clubName: SOURCE_CLUBS[name],
                remark: `来源名${name}；${group || (season === '1996-97' ? '1.B联赛' : '全国')}最终${labels[index]}。${groupNote}${stagedNote}`
              }
            ]
          : []
      )
    };
  });
