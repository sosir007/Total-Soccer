import {
  BOSNIA_EXPANSION_CLUB_SEEDS,
  BOSNIA_EXPANSION_SOURCE_NAMES
} from '../../../chile-bosnia-club-seeds.js';
import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const BOSNIA_FEDERATION_FIRST_LEAGUE_CODE = 'BOSNIA_FEDERATION_FIRST_LEAGUE';
export const BOSNIA_FEDERATION_FIRST_LEAGUE_URL =
  'https://en.wikipedia.org/wiki/First_League_of_the_Federation_of_Bosnia_and_Herzegovina';
export const BOSNIA_FEDERATION_FIRST_LEAGUE_METADATA: CompetitionDataMetadata = {
  competitionCode: BOSNIA_FEDERATION_FIRST_LEAGUE_CODE,
  name: '波黑联邦甲级联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    {
      label: '赛事沿革、现行级别及历届冠军',
      url: 'https://en.wikipedia.org/wiki/First_League_of_the_Federation_of_Bosnia_and_Herzegovina'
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
      label: '联邦足协确认WWin冠名',
      url: 'https://www.nsfbih.ba/vijesti/13473/wwin-novi-generalni-sponzor-prve-lige-federacije-bosne-i-hercegovine'
    },
    {
      label: '维列兹2004-05亚军',
      url: 'https://www.rsssf.org/tablesb/bih05.html'
    },
    {
      label: '维列兹2005-06冠军',
      url: 'https://www.rsssf.org/tablesb/bih06.html'
    },
    {
      label: '维列兹2017-18季军',
      url: 'https://www.rsssf.org/tablesb/bih2018.html'
    },
    {
      label: '维列兹2018-19冠军',
      url: 'https://www.rsssf.org/tablesb/bih2019.html'
    }
  ],
  notes: [
    '用户本批补齐指定球队后，本赛事关联21条荣誉，7冠8亚6季；球队实体使用用户正式UID，保留既有记录ID及原计分规则。此前批次范围说明为历史记录，以本条及结构化数据为准。',
    '2000-01起全国第二级别，至2025-26共26届；联邦甲与塞族甲独立建档。m:tel、WWin仅为冠名变化，不拆赛事。',
    '仅关联既有莫斯塔尔维列兹1300163，2005-06及2018-19冠军、2003-04及2004-05亚军、2017-18季军，5条2.05分。其余73个库外名次保留原文及来源，不创建俱乐部或无主名次，dataComplete=false。',
    '国内二级联赛CLUB_DOMESTIC_LEVEL_2_LEAGUE，基础冠亚季2/0.8/0.5乘默认质量系数0.5为1/0.4/0.25分。按用户确认的全国二级平行路径口径，2002-03起两项赛事共享同季分摊组，冠军分再除以2为0.5，次数不减、亚季不分摊；联邦甲2000-01与2001-02冠军不折半。',
    'LEAGUE_TOP_THREE取各自最终积分榜，存在争冠组时仅取争冠组最终名次，不重复录常规赛、保级组或升级资格。2019-20疫情中止后终榜被确认有效，保留当届名次；2026-27未完赛不预录。',
    '冠军与升级资格分开：2021-22、2022-23塞族甲Krupa及2024-25联邦甲Stupčanica、塞族甲Laktaši不因准入问题而失去本项目按终榜记录的冠军名次，不把冠军转给实际升级球队。',
    '萨拉热窝铁路工人与Željezničar ST（Banja Luka）不同，FK Sarajevo与Olimpik、Slavija不同；Velež Mostar与Velež Nevesinje不同，不按相似名称或城市误绑定。南斯拉夫二级和当前Druga liga第三级独立，不自动关联球员奖杯。未逐届核准参赛总数留空。'
  ]
};
export const BOSNIA_FEDERATION_FIRST_LEAGUE_CLUBS: SeedClub[] = [
  {
    uid: '1300163',
    name: '莫斯塔尔维列兹',
    countryName: '波斯尼亚和黑塞哥维那'
  },
  ...BOSNIA_EXPANSION_CLUB_SEEDS.filter((club) =>
    [
      '泽尼察钢铁',
      '布罗特尼奥',
      '奥拉谢',
      '波斯纳维索科',
      '萨拉热窝奥林匹克',
      '图兹拉自由'
    ].includes(club.name)
  )
];
export const BOSNIA_FEDERATION_FIRST_LEAGUE_EXPECTED = { editions: 26, standings: 21 };
export const BOSNIA_FEDERATION_FIRST_LEAGUE_EXPECTED_COUNTS: Record<
  string,
  [number, number, number]
> = {
  莫斯塔尔维列兹: [2, 2, 1],
  泽尼察钢铁: [1, 0, 1],
  布罗特尼奥: [0, 0, 1],
  奥拉谢: [0, 1, 1],
  波斯纳维索科: [0, 2, 1],
  萨拉热窝奥林匹克: [2, 3, 0],
  图兹拉自由: [2, 0, 1]
};
export const BOSNIA_FEDERATION_FIRST_LEAGUE_EXPECTED_SCORES: Record<string, number> = {
  莫斯塔尔维列兹: 2.05,
  泽尼察钢铁: 0.75,
  布罗特尼奥: 0.25,
  奥拉谢: 0.65,
  波斯纳维索科: 1.05,
  萨拉热窝奥林匹克: 2.2,
  图兹拉自由: 1.25
};
// 各自联赛的最终前三，不用升级资格或常规赛榜替代。
export const BOSNIA_FEDERATION_FIRST_LEAGUE_PODIUMS: Array<[string, string, string, string]> = [
  ['2000-01', 'Grude (Grude)', 'Bosna (Visoko)', 'Radnicki (Lukavac)'],
  ['2001-02', 'Zepce (Zepce)', 'Buducnost (Banovici)', 'Radnicki (Lukavac)'],
  ['2002-03', 'Travnik (Travnik)', 'Olimpik (Sarajevo)', 'Iskra (Bugojno)'],
  ['2003-04', 'Buducnost (Banovici)', 'Velez (Mostar)', 'Jedinstvo (Bihac)'],
  ['2004-05', 'Jedinstvo (Bihac)', 'Velez (Mostar)', 'Rudar (Kakanj)'],
  ['2005-06', 'Velež (Mostar)', 'Rudar (Kakanj)', 'Brotnjo (Čitluk)'],
  ['2006-07', 'Travnik (Travnik)', 'Rudar (Kakanj)', 'Zvijezda (Gradačac)'],
  ['2007-08', 'Zvijezda (Gradačac)', 'GOŠK (Gabela)', 'Rudar Kakanj'],
  ['2008-09', 'Olimpik (Sarajevo)', 'Rudar Kakanj', 'Bosna (Višoko)'],
  ['2009-10', 'Budućnost (Banovići)', 'Orašje', 'Iskra (Bugojno)'],
  ['2010-11', 'NK GOŠK (Gabela)', 'HNK Čapljina', 'FK Krajina (Cazin)'],
  ['2011-12', 'NK Gradina (Srebrenik)', 'FK Budućnost (Banovići)', 'NK Vitez'],
  ['2012-13', 'NK Vitez', 'Radnički (Lukavac)', 'HNK Branitelj (Mostar)'],
  ['2013-14', 'FK Sloboda (Tuzla)', 'NK Jedinstvo (Bihać)', 'NK Bratstvo (Gračanica)'],
  ['2014-15', 'FK Mladost (Doboj Kakanj)', 'NK GOŠK (Gabela)', 'NK Bratstvo (Gračanica)'],
  ['2015-16', 'NK Metalleghe B.S.I. (Jajce)', 'NK Zvijezda (Gradačac)', 'HNK Orašje'],
  ['2016-17', 'NK GOŠK (Gabela)', 'NK Bosna (Visoko)', 'FK Sloga (Simin Han)'],
  ['2017-18', 'FK Sloga (Simin Han)', 'FK Olimpic (Sarajevo)', 'FK Velež (Mostar)'],
  ['2018-19', 'FK Velež (Mostar)', 'FK Olimpic (Sarajevo)', 'NK Tošk (Tešanj)'],
  ['2019-20', 'FK Olimpic (Sarajevo)', 'NK Tošk (Tešanj)', 'FK Goražde'],
  ['2020-21', 'HŠK Posušje (Posušje)', 'NK Tošk (Tešanj)', 'FK Rudar (Kakanj)'],
  ['2021-22', 'FK Igman (Konjic)', 'NK GOŠK (Gabela)', 'FK Budućnost (Banovići)'],
  ['2022-23', 'NK GOŠK (Gabela)', 'NK Stupčanica (Olovo)', 'FK Budućnost (Banovići)'],
  ['2023-24', 'FK Sloboda (Tuzla)', 'NK Stupčanica (Olovo)', 'NK Bratstvo (Gračanica)'],
  ['2024-25', 'NK Stupčanica (Olovo)', 'NK Bratstvo (Gračanica)', 'NK Čelik (Zenica)'],
  ['2025-26', 'NK Čelik (Zenica)', 'NK Stupčanica (Olovo)', 'FK Sloboda (Tuzla)']
];
const SPECIAL_NOTES: Record<string, string> = {
  '2019-20': '疫情中止后当时积分榜被确认最终有效，保留最终前三。',
  '2024-25': 'Stupčanica冠军但未获顶级联赛准入，不另给升级球队冠军。',
  '2000-01': '当时本次范围内仅联邦甲一条二级路径，冠军不折半。',
  '2001-02': '当时塞族甲仍为地区顶级赛事，本届联邦甲冠军不折半。'
};
const sourceClubNames: Record<string, string> = {
  ...BOSNIA_EXPANSION_SOURCE_NAMES,
  'Velez (Mostar)': '莫斯塔尔维列兹',
  'Velež (Mostar)': '莫斯塔尔维列兹',
  'FK Velež (Mostar)': '莫斯塔尔维列兹'
};
const allowedNames = new Set(BOSNIA_FEDERATION_FIRST_LEAGUE_CLUBS.map((club) => club.name));
const placements = [
  CompetitionStandingPlacement.CHAMPION,
  CompetitionStandingPlacement.RUNNER_UP,
  CompetitionStandingPlacement.THIRD_PLACE
];
const labels = ['冠军', '亚军', '季军'];
export const BOSNIA_FEDERATION_FIRST_LEAGUE_PATCHES: SeedCompetitionPatch[] =
  BOSNIA_FEDERATION_FIRST_LEAGUE_PODIUMS.map(([season, ...names]) => {
    const year = Number(season.slice(0, 4)) + 1;
    const shared = year >= 2003;
    return {
      competitionCode: BOSNIA_FEDERATION_FIRST_LEAGUE_CODE,
      name: season,
      season,
      year,
      quantity: null,
      host: '波斯尼亚和黑塞哥维那，波黑联邦甲级联赛',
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
                remark: '波黑联邦甲级联赛最终' + labels[i] + '；来源球队：' + name + '。'
              }
            ]
          : []
      )
    };
  });
