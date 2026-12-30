import {
  BOSNIA_EXPANSION_CLUB_SEEDS,
  BOSNIA_EXPANSION_SOURCE_NAMES
} from '../../../chile-bosnia-club-seeds.js';
import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const BOSNIA_PREMIER_LEAGUE_CODE = 'BOSNIA_PREMIER_LEAGUE';
export const BOSNIA_PREMIER_LEAGUE_URL =
  'https://en.wikipedia.org/wiki/Premier_League_of_Bosnia_and_Herzegovina';
export const BOSNIA_PREMIER_LEAGUE_METADATA: CompetitionDataMetadata = {
  competitionCode: BOSNIA_PREMIER_LEAGUE_CODE,
  name: '波斯尼亚和黑塞哥维那超级联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '顶级联赛沿革、2000年建立及2002年全国统一', url: BOSNIA_PREMIER_LEAGUE_URL },
    {
      label: '认可前身1994-2000及2000-2026逐届全国冠亚季军',
      url: 'https://en.wikipedia.org/wiki/List_of_Bosnia_and_Herzegovina_football_champions'
    },
    {
      label: 'RSSSF全国冠军与地区冠军区分及逐季资料索引',
      url: 'https://www.rsssf.org/tablesb/bihchamp.html'
    },
    {
      label: '1994-95全国最终四队组，Sarajevo亚军，地区预赛不计',
      url: 'https://www.rsssf.org/tablesb/bih95.html'
    },
    {
      label: '1997-98跨组织争冠决赛，铁路工人1-0 Sarajevo',
      url: 'https://www.rsssf.org/tablesb/bih98.html'
    },
    { label: '1998-99争冠附加赛取消后的正式冠军', url: 'https://www.rsssf.org/tablesb/bih99.html' },
    {
      label: '1999-2000全国决赛Brotnjo客场进球夺冠，Sarajevo分组第三非全国季军',
      url: 'https://www.rsssf.org/tablesb/bih00.html'
    },
    { label: '2016-17全国最终争冠组', url: 'https://www.rsssf.org/tablesb/bih2017.html' },
    {
      label: '2017-18全国最终争冠组，Sarajevo同分排第三',
      url: 'https://www.rsssf.org/tablesb/bih2018.html'
    },
    {
      label: '2019-20疫情提前结束但正式授冠Sarajevo',
      url: 'https://www.rsssf.org/tablesb/bih2020.html'
    },
    {
      label: '2025-26最终榜，Borac冠军、Sarajevo第三',
      url: 'https://www.rsssf.org/tablesb/bih2026.html'
    },
    {
      label: '足协确认2024起WWin为冠名，同一赛事不拆档',
      url: 'https://www.nfsbih.ba/vijesti/nogomet-m/premijer-liga-bih/wwin-novi-sponzor-fudbalske-lige-bosne-i-hercegovine/'
    }
  ],
  notes: [
    '用户本批补齐指定球队后，本赛事关联90条荣誉，32冠29亚29季；球队实体使用用户正式UID，保留既有记录ID及原计分规则。此前批次范围说明为历史记录，以本条及结构化数据为准。',
    '全国顶级联赛统一1994-95至1999-2000认可的First League前身和2000-01起Premier League，共32届。2002-03塞族共和国球队加入后完全覆盖全国；此前全国冠军按通行认可口径保留。2026-27未完赛不预录。',
    '本批只关联原有萨拉热窝1300153、萨拉热窝铁路工人1300156、莫斯塔尔维列兹1300163，共11冠14亚12季37条、78.4分。不创建推荐或其他俱乐部，不新增球员荣誉。',
    '其余57条已核库外冠亚季军只保留来源备注，dataComplete=false。1997-98、1999-2000无已核全国第三，不从预赛或地区榜推定；其余赛季按全国最终榜或争冠组。',
    'CLUB_DOMESTIC_LEVEL_1_LEAGUE基础8/3.2/2乘默认质量系数0.5，实际冠亚季4/1.6/1分；每届仅一个认可全国冠军，无频率、规模换算或冠军分摊。未逐届核实全国参赛总数留空。',
    '1994-95取全国四队决赛组而非地区预赛；1997-98铁路工人1-0 Sarajevo取最终决赛。1998-99跨组织附加赛取消，NSBiH正式认可Sarajevo冠军，不把其他地区冠军并列补入。',
    '1999-2000 Brotnjo对Budućnost两回合总比分1-1凭客场进球夺冠；Sarajevo仅为争冠组B第三，不能算全国季军。2016-17和2017-18取32轮最终争冠组，不重复计22轮常规赛。',
    '2019-20因疫情提前结束仍正式授冠Sarajevo，保留铁路工人亚军、Zrinjski第三。2025-26十队36轮，Borac冠军、Zrinjski亚军、Sarajevo第三。',
    '南斯拉夫联赛、旧克族Herzeg-Bosnia及塞族共和国地区冠军、2000起联邦甲和2002起塞族甲的二级成绩独立，不混入本赛事。WWin、BH Telecom、m:tel仅冠名变化。球队详情全部赛季按同赛事合并。'
  ]
};
export const BOSNIA_PREMIER_LEAGUE_CLUBS: SeedClub[] = [
  { uid: '1300153', name: '萨拉热窝', countryName: '波斯尼亚和黑塞哥维那' },
  { uid: '1300156', name: '萨拉热窝铁路工人', countryName: '波斯尼亚和黑塞哥维那' },
  { uid: '1300163', name: '莫斯塔尔维列兹', countryName: '波斯尼亚和黑塞哥维那' },
  ...BOSNIA_EXPANSION_CLUB_SEEDS.filter((club) =>
    [
      '莫斯塔尔日林斯基',
      '巴尼亚卢卡战士',
      '泽尼察钢铁',
      '希罗基布里耶格',
      '布罗特尼奥',
      '莱奥塔尔',
      '莫德里查',
      '东萨拉热窝斯拉维亚',
      '波斯纳维索科',
      '图兹拉自由'
    ].includes(club.name)
  )
];
export const BOSNIA_PREMIER_LEAGUE_EXPECTED = { editions: 32, standings: 90 };
export const BOSNIA_PREMIER_LEAGUE_EXPECTED_COUNTS: Record<string, [number, number, number]> = {
  萨拉热窝: [5, 7, 8],
  萨拉热窝铁路工人: [6, 7, 2],
  莫斯塔尔维列兹: [0, 0, 2],
  莫斯塔尔日林斯基: [9, 4, 3],
  巴尼亚卢卡战士: [4, 2, 4],
  泽尼察钢铁: [3, 0, 1],
  希罗基布里耶格: [2, 5, 3],
  布罗特尼奥: [1, 1, 1],
  莱奥塔尔: [1, 0, 0],
  莫德里查: [1, 0, 0],
  东萨拉热窝斯拉维亚: [0, 1, 1],
  波斯纳维索科: [0, 1, 2],
  图兹拉自由: [0, 1, 2]
};
export const BOSNIA_PREMIER_LEAGUE_EXPECTED_SCORES: Record<string, number> = {
  萨拉热窝: 39.2,
  萨拉热窝铁路工人: 37.2,
  莫斯塔尔维列兹: 2,
  莫斯塔尔日林斯基: 45.4,
  巴尼亚卢卡战士: 23.2,
  泽尼察钢铁: 13,
  希罗基布里耶格: 19,
  布罗特尼奥: 6.6,
  莱奥塔尔: 4,
  莫德里查: 4,
  东萨拉热窝斯拉维亚: 2.6,
  波斯纳维索科: 3.6,
  图兹拉自由: 3.6
};
// 原文球队保留；1997-98和1999-2000缺全国第三，不从地区或小组成绩推定。
export const BOSNIA_PREMIER_LEAGUE_PODIUMS: Array<[string, string, string, string | null]> = [
  ['1994-95', 'Čelik', 'Sarajevo', 'Bosna Visoko'],
  ['1995-96', 'Čelik', 'Radnički Lukavac', 'Sloboda Tuzla'],
  ['1996-97', 'Čelik', 'Sarajevo', 'Bosna Visoko'],
  ['1997-98', 'Željezničar', 'Sarajevo', null],
  ['1998-99', 'Sarajevo', 'Bosna Visoko', 'Rudar Kakanj'],
  ['1999-00', 'Brotnjo', 'Budućnost', null],
  ['2000-01', 'Željezničar', 'Brotnjo', 'Sarajevo'],
  ['2001-02', 'Željezničar', 'Široki Brijeg', 'Brotnjo'],
  ['2002-03', 'Leotar', 'Željezničar', 'Sarajevo'],
  ['2003-04', 'Široki Brijeg', 'Željezničar', 'Sarajevo'],
  ['2004-05', 'Zrinjski', 'Željezničar', 'Široki Brijeg'],
  ['2005-06', 'Široki Brijeg', 'Sarajevo', 'Zrinjski'],
  ['2006-07', 'Sarajevo', 'Zrinjski', 'Slavija'],
  ['2007-08', 'Modriča', 'Široki Brijeg', 'Čelik'],
  ['2008-09', 'Zrinjski', 'Slavija', 'Sloboda Tuzla'],
  ['2009-10', 'Željezničar', 'Široki Brijeg', 'Borac'],
  ['2010-11', 'Borac', 'Sarajevo', 'Željezničar'],
  ['2011-12', 'Željezničar', 'Široki Brijeg', 'Borac'],
  ['2012-13', 'Željezničar', 'Sarajevo', 'Borac'],
  ['2013-14', 'Zrinjski', 'Široki Brijeg', 'Sarajevo'],
  ['2014-15', 'Sarajevo', 'Željezničar', 'Zrinjski'],
  ['2015-16', 'Zrinjski', 'Sloboda Tuzla', 'Široki Brijeg'],
  ['2016-17', 'Zrinjski', 'Željezničar', 'Sarajevo'],
  ['2017-18', 'Zrinjski', 'Željezničar', 'Sarajevo'],
  ['2018-19', 'Sarajevo', 'Zrinjski', 'Široki Brijeg'],
  ['2019-20', 'Sarajevo', 'Željezničar', 'Zrinjski'],
  ['2020-21', 'Borac', 'Sarajevo', 'Velež'],
  ['2021-22', 'Zrinjski', 'Tuzla City', 'Borac'],
  ['2022-23', 'Zrinjski', 'Borac', 'Željezničar'],
  ['2023-24', 'Borac', 'Zrinjski', 'Velež'],
  ['2024-25', 'Zrinjski', 'Borac', 'Sarajevo'],
  ['2025-26', 'Borac', 'Zrinjski', 'Sarajevo']
];
const sourceNames: Record<string, string> = {
  ...BOSNIA_EXPANSION_SOURCE_NAMES,
  Sarajevo: '萨拉热窝',
  Željezničar: '萨拉热窝铁路工人',
  Velež: '莫斯塔尔维列兹'
};
const placements = [
  CompetitionStandingPlacement.CHAMPION,
  CompetitionStandingPlacement.RUNNER_UP,
  CompetitionStandingPlacement.THIRD_PLACE
];
const labels = ['冠军', '亚军', '季军'];
const notes: Record<string, string> = {
  '1994-95':
    '战争时期首届，取全国最终四队组：Čelik冠军、Sarajevo亚军、Bosna第三；地区预赛不重复计入。',
  '1997-98':
    '跨组织全国争冠决赛铁路工人1-0 Sarajevo；不取Bosna领跑的原联赛预赛名次。无明确全国第三，不推定。',
  '1998-99':
    '跨组织争冠附加赛因场地争议取消，但NSBiH正式认可Sarajevo为全国冠军；不另加平行地区冠军。',
  '1999-00':
    '全国决赛Brotnjo对Budućnost两回合1-1，Brotnjo凭客场进球夺冠。Sarajevo是争冠组B第三而非全国第三，季军留空。',
  '2000-01': 'Premier League首季；与1994起认可前身统一统计，不从2000年才开始计算冠军次数。',
  '2002-03':
    '塞族共和国球队加入，形成完全覆盖全国的统一顶级联赛。Leotar冠军、铁路工人亚军、Sarajevo第三。',
  '2016-17': '采用32轮最终争冠组前三，常规22轮及保级组不重复授誉。',
  '2017-18': '采用32轮最终争冠组，Sarajevo与Široki同56分，Sarajevo凭相互战绩排第三。',
  '2019-20':
    '疫情提前结束但正式授冠，Sarajevo冠军45分、铁路工人亚军42分、Zrinjski第三38分，不作为取消届次。',
  '2025-26':
    '十队四循环36轮最终榜：Borac86分冠军、Zrinjski71分亚军、Sarajevo65分第三。2026-27未完赛不预录。'
};
export const BOSNIA_PREMIER_LEAGUE_PATCHES: SeedCompetitionPatch[] =
  BOSNIA_PREMIER_LEAGUE_PODIUMS.map(([season, ...names]) => {
    const year = Number(season.slice(0, 4)) + 1;
    const suffix = year < 2010 ? String(year).slice(-2) : String(year);
    const missing = names.flatMap((name, i) =>
      name && !sourceNames[name] ? [`${labels[i]}${name}`] : []
    );
    return {
      competitionCode: BOSNIA_PREMIER_LEAGUE_CODE,
      name: season,
      season,
      year,
      host: '波斯尼亚和黑塞哥维那',
      quantity: null,
      externalUrl: `https://www.rsssf.org/tablesb/bih${suffix}.html`,
      standingMode: names[2]
        ? CompetitionEditionStandingMode.LEAGUE_TOP_THREE
        : CompetitionEditionStandingMode.FINAL_ONLY,
      includeInStats: true,
      championShare: null,
      championGroupKey: null,
      remark: [
        names
          .flatMap((name, i) =>
            name ? [`全国最终${labels[i]}${sourceNames[name] ?? name}（${name}）`] : []
          )
          .join('，') + '。',
        missing.length ? `库外已核名次留空：${missing.join('、')}。` : null,
        !names[2] ? '无明确全国第三，不从预赛、分区或半决赛负者推定。' : null,
        notes[season]
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, i) =>
        name && sourceNames[name]
          ? [
              {
                placement: placements[i],
                clubName: sourceNames[name],
                remark: `全国顶级联赛最终${labels[i]}；来源球队${name}。`
              }
            ]
          : []
      )
    };
  });
