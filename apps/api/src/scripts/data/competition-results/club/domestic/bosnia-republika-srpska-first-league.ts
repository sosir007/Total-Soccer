import {
  BOSNIA_EXPANSION_CLUB_SEEDS,
  BOSNIA_EXPANSION_SOURCE_NAMES
} from '../../../chile-bosnia-club-seeds.js';
import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const BOSNIA_REPUBLIKA_SRPSKA_FIRST_LEAGUE_CODE = 'BOSNIA_REPUBLIKA_SRPSKA_FIRST_LEAGUE';
export const BOSNIA_REPUBLIKA_SRPSKA_FIRST_LEAGUE_URL =
  'https://en.wikipedia.org/wiki/First_League_of_the_Republika_Srpska';
export const BOSNIA_REPUBLIKA_SRPSKA_FIRST_LEAGUE_METADATA: CompetitionDataMetadata = {
  competitionCode: BOSNIA_REPUBLIKA_SRPSKA_FIRST_LEAGUE_CODE,
  name: '波黑塞族共和国甲级联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    {
      label: '赛事沿革、现行级别及历届冠军',
      url: 'https://en.wikipedia.org/wiki/First_League_of_the_Republika_Srpska'
    },
    {
      label: '2003-04二级终榜与球队区分',
      url: 'https://www.rsssf.org/tablesb/bih04.html'
    },
    {
      label: '2019-20中止后终榜有效',
      url: 'https://www.rsssf.org/tablesb/bih2020.html'
    },
    {
      label: '2025-26联邦甲终榜及塞族甲最终争冠组',
      url: 'https://www.rsssf.org/tablesb/bih2026.html'
    },
    {
      label: '塞族足协联赛入口',
      url: 'https://fsrs.org/prva-liga'
    },
    {
      label: '2016-17最终争冠组Drina第三',
      url: 'https://www.rsssf.org/tablesb/bih2017.html'
    },
    {
      label: '2018-19最终第三是巴尼亚卢卡Željezničar ST',
      url: 'https://www.rsssf.org/tablesb/bih2019.html'
    },
    {
      label: '2024-25冠军Laktaši与升级球队Rudar不同',
      url: 'https://www.rsssf.org/tablesb/bih2025.html'
    }
  ],
  notes: [
    '用户本批补齐指定球队后，本赛事关联21条荣誉，13冠4亚4季；球队实体使用用户正式UID，保留既有记录ID及原计分规则。此前批次范围说明为历史记录，以本条及结构化数据为准。',
    '1995年创办，1995-96至2001-02为地区顶级赛事，排除在本次二级范围之外；2002-03起全国第二级别，至2025-26共24届。',
    '当前库内没有本赛事前三名球队；72个已核名次全部保留原文及来源，不创建俱乐部或无主名次，dataComplete=false。',
    '国内二级联赛CLUB_DOMESTIC_LEVEL_2_LEAGUE，基础冠亚季2/0.8/0.5乘默认质量系数0.5为1/0.4/0.25分。按用户确认的全国二级平行路径口径，2002-03起两项赛事共享同季分摊组，冠军分再除以2为0.5，次数不减、亚季不分摊；联邦甲2000-01与2001-02冠军不折半。',
    'LEAGUE_TOP_THREE取各自最终积分榜，存在争冠组时仅取争冠组最终名次，不重复录常规赛、保级组或升级资格。2019-20疫情中止后终榜被确认有效，保留当届名次；2026-27未完赛不预录。',
    '冠军与升级资格分开：2021-22、2022-23塞族甲Krupa及2024-25联邦甲Stupčanica、塞族甲Laktaši不因准入问题而失去本项目按终榜记录的冠军名次，不把冠军转给实际升级球队。',
    '萨拉热窝铁路工人与Željezničar ST（Banja Luka）不同，FK Sarajevo与Olimpik、Slavija不同；Velež Mostar与Velež Nevesinje不同，不按相似名称或城市误绑定。南斯拉夫二级和当前Druga liga第三级独立，不自动关联球员奖杯。未逐届核准参赛总数留空。'
  ]
};
export const BOSNIA_REPUBLIKA_SRPSKA_FIRST_LEAGUE_CLUBS: SeedClub[] = [
  ...BOSNIA_EXPANSION_CLUB_SEEDS.filter((club) =>
    [
      '巴尼亚卢卡战士',
      '莱奥塔尔',
      '莫德里查',
      '东萨拉热窝斯拉维亚',
      '比耶利纳工人',
      '克鲁帕'
    ].includes(club.name)
  )
];
export const BOSNIA_REPUBLIKA_SRPSKA_FIRST_LEAGUE_EXPECTED = { editions: 24, standings: 21 };
export const BOSNIA_REPUBLIKA_SRPSKA_FIRST_LEAGUE_EXPECTED_COUNTS: Record<
  string,
  [number, number, number]
> = {
  巴尼亚卢卡战士: [4, 0, 0],
  莱奥塔尔: [0, 1, 2],
  莫德里查: [1, 0, 0],
  东萨拉热窝斯拉维亚: [1, 1, 0],
  比耶利纳工人: [3, 1, 2],
  克鲁帕: [4, 1, 0]
};
export const BOSNIA_REPUBLIKA_SRPSKA_FIRST_LEAGUE_EXPECTED_SCORES: Record<string, number> = {
  巴尼亚卢卡战士: 2,
  莱奥塔尔: 0.9,
  莫德里查: 0.5,
  东萨拉热窝斯拉维亚: 0.9,
  比耶利纳工人: 2.4,
  克鲁帕: 2.4
};
// 各自联赛的最终前三，不用升级资格或常规赛榜替代。
export const BOSNIA_REPUBLIKA_SRPSKA_FIRST_LEAGUE_PODIUMS: Array<[string, string, string, string]> =
  [
    ['2002-03', 'Modrica Maxima (Modrica)', 'Slavija (Srpsko Sarajevo)', 'Ljubic (Prnjavor)'],
    ['2003-04', 'Slavija (Srpsko Sarajevo)', 'Mladost (Gacko)', 'Ljubic (Prnjavor)'],
    ['2004-05', 'Radnik (Bijeljina)', 'Ljubic (Prnjavor)', 'Kozara (Gradiska)'],
    ['2005-06', 'Borac (Banja Luka)', 'Ljubić (Prnjavor)', 'Drina (Zvornik)'],
    ['2006-07', 'Laktaši (Laktaši)', 'Borac (Šamac)', 'Rudar Ugljevik (Ugljevik)'],
    ['2007-08', 'Borac (Banja Luka)', 'Sloga Doboj (Doboj)', 'Kozara (Gradiška)'],
    ['2008-09', 'Rudar (Prijedor)', 'Kozara (Gradiška)', 'Radnik (Bijeljina)'],
    ['2009-10', 'Drina (Zvornik)', 'Radnik (Bijeljina)', 'BSK (Banja Luka)'],
    ['2010-11', 'Kozara (Gradiška)', 'Sutjeska (Foča)', 'Radnik (Bijelina)'],
    ['2011-12', 'Radnik (Bijeljina)', 'Sloga (Doboj)', 'Sloboda (Mrkonjić Grad)'],
    ['2012-13', 'FK Mladost (Velika Obarska)', 'Sloboda (Mrkonjić Grad)', 'Kozara (Gradiška)'],
    ['2013-14', 'FK Drina (Zvornik)', 'FK Podrinje (Janja)', 'FK Sloboda (Mrkonjić Grad)'],
    ['2014-15', 'FK Rudar (Prijedor)', 'FK Krupa (Krupa na Vrbasu)', 'FK Leotar (Trebinje)'],
    [
      '2015-16',
      'FK Krupa (Krupa na Vrbasu)',
      'FK Mladost (Velika Obarska)',
      'FK Tekstilac (Derventa)'
    ],
    ['2016-17', 'FK Borac (Banja Luka)', 'FK Podrinje (Janja)', 'FK Drina (Zvornik)'],
    ['2017-18', 'FK Zvijezda 09 (Stanišić)', 'FK Rudar (Prijedor)', 'FK Drina (Zvornik)'],
    [
      '2018-19',
      'FK Borac (Banja Luka)',
      'OFK Sloga (Gornje Crnjelovo)',
      'FK Željezničar ST (Banja Luka)'
    ],
    ['2019-20', 'FK Krupa (Krupa na Vrbasu)', 'FK Rudar (Prijedor)', 'FK Kozara (Gradiška)'],
    ['2020-21', 'FK Rudar (Prijedor)', 'FK Leotar (Trebinje)', 'FK Zvijezda 09 (Stanišić)'],
    ['2021-22', 'FK Krupa (Krupa na Vrbasu)', 'SDFK Sloga (Doboj)', 'FK Sloboda (Novi Grad)'],
    ['2022-23', 'FK Krupa (Krupa na Vrbasu)', 'FK Zvijezda 09 (Stanišić)', 'FK Laktaši (Laktaši)'],
    ['2023-24', 'FK Radnik (Bijeljina)', 'FK Laktaši (Laktaši)', 'FK Rudar Prijedor'],
    ['2024-25', 'FK Laktaši (Laktaši)', 'FK BSK (Banja Luka)', 'FK Rudar (Prijedor)'],
    ['2025-26', 'FK BSK (Banja Luka)', 'FK Laktaši (Laktaši)', 'FK Leotar (Trebinje)']
  ];
const SPECIAL_NOTES: Record<string, string> = {
  '2019-20': '疫情中止后当时积分榜被确认最终有效，保留最终前三。',
  '2024-25': 'Laktaši冠军、BSK亚军、Rudar季军；实际升级Rudar不改变终榜冠亚季。',
  '2015-16': '只取32轮最终争冠组，Mladost赛季结束后退出不改写本届终榜。',
  '2016-17': '只取32轮最终争冠组，Podrinje亚军、Drina季军；常规赛第二Rudar最终第四。',
  '2017-18': '只取32轮最终争冠组，常规赛不另建荣誉。',
  '2018-19': '只取32轮最终争冠组，季军Željezničar ST属于Banja Luka，不是萨拉热窝铁路工人。',
  '2021-22': 'Krupa为终榜冠军，Sloga获得升级资格，不改写冠军。',
  '2022-23': 'Krupa为终榜冠军，Zvijezda 09实际升级；排除或准入问题保留说明，不转授联赛冠军。',
  '2025-26': '取29轮最终争冠组BSK冠军、Laktaši亚军、Leotar季军，不取24轮常规赛Laktaši第一。'
};
const sourceClubNames: Record<string, string> = {
  ...BOSNIA_EXPANSION_SOURCE_NAMES,
  'Velez (Mostar)': '莫斯塔尔维列兹',
  'Velež (Mostar)': '莫斯塔尔维列兹',
  'FK Velež (Mostar)': '莫斯塔尔维列兹'
};
const allowedNames = new Set(BOSNIA_REPUBLIKA_SRPSKA_FIRST_LEAGUE_CLUBS.map((club) => club.name));
const placements = [
  CompetitionStandingPlacement.CHAMPION,
  CompetitionStandingPlacement.RUNNER_UP,
  CompetitionStandingPlacement.THIRD_PLACE
];
const labels = ['冠军', '亚军', '季军'];
export const BOSNIA_REPUBLIKA_SRPSKA_FIRST_LEAGUE_PATCHES: SeedCompetitionPatch[] =
  BOSNIA_REPUBLIKA_SRPSKA_FIRST_LEAGUE_PODIUMS.map(([season, ...names]) => {
    const year = Number(season.slice(0, 4)) + 1;
    const shared = year >= 2003;
    return {
      competitionCode: BOSNIA_REPUBLIKA_SRPSKA_FIRST_LEAGUE_CODE,
      name: season,
      season,
      year,
      quantity: null,
      host: '波斯尼亚和黑塞哥维那，波黑塞族共和国甲级联赛',
      externalUrl: `https://www.rsssf.org/tablesb/bih${year < 2010 ? String(year).slice(-2) : year}.html`,
      standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
      includeInStats: true,
      championGroupKey: shared ? `BOSNIA_SECOND_LEVEL:${season}` : null,
      championShare: shared ? 2 : null,
      remark: [
        names.map((name, i) => labels[i] + '：' + name).join('，') + '。',
        '各自二级联赛最终前三，非全国统一总决赛名次。',
        '库外名次仅保留来源：' +
          names
            .flatMap((name, i) =>
              allowedNames.has(sourceClubNames[name]) ? [] : [labels[i] + name]
            )
            .join('、') +
          '。',
        shared
          ? '两条全国二级平行路径，冠军分按1/2计；冠军次数、亚季军分不折减。'
          : '本届冠军分不折半。',
        SPECIAL_NOTES[season]
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, i) =>
        allowedNames.has(sourceClubNames[name])
          ? [
              {
                placement: placements[i],
                clubName: sourceClubNames[name],
                remark: '波黑塞族共和国甲级联赛最终' + labels[i] + '；来源球队：' + name + '。'
              }
            ]
          : []
      )
    };
  });
