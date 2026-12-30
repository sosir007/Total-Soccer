import {
  BOSNIA_EXPANSION_CLUB_SEEDS,
  BOSNIA_EXPANSION_SOURCE_NAMES
} from '../../../chile-bosnia-club-seeds.js';
import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const BOSNIA_CUP_CODE = 'BOSNIA_CUP';
export const BOSNIA_CUP_URL = 'https://en.wikipedia.org/wiki/Bosnia_and_Herzegovina_Football_Cup';
export const BOSNIA_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: BOSNIA_CUP_CODE,
  name: '波斯尼亚和黑塞哥维那杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '早期NSBiH杯前身、全国决赛及历届冠亚军', url: BOSNIA_CUP_URL },
    {
      label: 'RSSSF全国杯与其他地区杯分别统计，1999-00决赛组',
      url: 'https://www.rsssf.org/tablesb/bihcuphist.html'
    },
    {
      label: '1997-98全国超级决赛，分区杯不重复授冠',
      url: 'https://en.wikipedia.org/wiki/1997%E2%80%9398_Bosnia_and_Herzegovina_Football_Cup'
    },
    {
      label: '1999-00三队决赛组，Sloboda第二、Bosna第三',
      url: 'https://www.rsssf.org/tablesb/bih00.html'
    },
    {
      label: '2018-19决赛3-0及0-1，总比分3-1，RSSSF旧表比分有误',
      url: 'https://en.wikipedia.org/wiki/2018%E2%80%9319_Bosnia_and_Herzegovina_Football_Cup'
    },
    {
      label: '2019-20中止且未授冠军',
      url: 'https://en.wikipedia.org/wiki/2019%E2%80%9320_Bosnia_and_Herzegovina_Football_Cup'
    },
    {
      label: '2025年Sarajevo第八次夺冠，两回合5-1',
      url: 'https://www.klix.ba/sport/nogomet/nogometasi-sarajeva-osmi-put-osvojili-kup-bih-za-novi-rekord-bh-nogometa/250514156'
    },
    {
      label: '足协2025-26首回合Zrinjski1-0Velež',
      url: 'https://www.nfsbih.ba/takmicenja/nogomet-muskarci/kup-bih?view=match&id=48338085:hsk-zrinjski-fk-velez'
    },
    {
      label: '足协2025-26次回合Velež1-1Zrinjski',
      url: 'https://www.nfsbih.ba/takmicenja/nogomet-muskarci/kup-bih?view=match&id=51196886:fk-velez-hsk-zrinjski'
    }
  ],
  notes: [
    '用户本批补齐指定球队后，本赛事关联62条荣誉，31冠31亚；球队实体使用用户正式UID，保留既有记录ID及原计分规则。此前批次范围说明为历史记录，以本条及结构化数据为准。',
    '统一1994-95起NSBiH杯前身与后续全国波黑杯。1997-98首次跨组织全国超级决赛，2000-01起全国球队共同参加；早期覆盖范围逐届注明。1994-95至2025-26共31个有冠军届次，2019-20中止不建授冠届次，2026-27未完赛不预录。',
    '仅补已有萨拉热窝1300153的8冠4亚、铁路工人1300156的6冠4亚、莫斯塔尔维列兹1300163的1冠2亚，合15冠10亚25条、30分。其余37个库外冠亚名次保留来源，不自动新建俱乐部或球员奖杯，dataComplete=false。',
    'CLUB_DOMESTIC_LEVEL_1_CUP基础冠亚3/1.5乘默认质量系数0.5，实际1.5/0.75分。FINAL_ONLY仅最终冠亚军，不计半决赛负方、决赛组第三；无额外频率、规模或冠军分摊，未逐届核准参赛总数留空。',
    '1997-98 Sarajevo先赢NSBiH分区杯，再在全国超级决赛两回合1-0胜Orašje，只记一冠；全国亚军为Orašje，不再录分区亚军Sloboda。Herzeg-Bosnia及Republika Srpska其他杯赛、南斯拉夫杯独立。',
    '1999-00最终三队循环：Željezničar4分冠军、Sloboda3分亚军、Bosna1分第三；网页Runners-up栏列两队不表示两个亚军。1998-99 NSBiH杯与Federation Cup同一个Bosna对Sarajevo决赛，不重复建届。',
    '2018-19 Sarajevo对Široki两回合3-0、0-1，总比分3-1；RSSSF旧汇总2-0、0-1不采用。2007-08点球比分来源有分歧，本批只记录一致的Zrinjski冠军和Sloboda亚军。',
    '2019-20杯赛中止且未授冠军，不沿用当年波黑超授冠结果。2025-26决赛2026-05-06与05-13两回合，Zrinjski1-0、1-1总比分2-1胜Velež，只算一届。',
    '球队详情各届统一合并为波黑杯，三队UID、基础资料、所有其他赛事和球员关系保持；只定向刷新相关荣誉缓存。'
  ]
};
export const BOSNIA_CUP_CLUBS: SeedClub[] = [
  { uid: '1300153', name: '萨拉热窝', countryName: '波斯尼亚和黑塞哥维那' },
  { uid: '1300156', name: '萨拉热窝铁路工人', countryName: '波斯尼亚和黑塞哥维那' },
  { uid: '1300163', name: '莫斯塔尔维列兹', countryName: '波斯尼亚和黑塞哥维那' },
  ...BOSNIA_EXPANSION_CLUB_SEEDS.filter((club) =>
    [
      '莫斯塔尔日林斯基',
      '巴尼亚卢卡战士',
      '泽尼察钢铁',
      '希罗基布里耶格',
      '莱奥塔尔',
      '莫德里查',
      '东萨拉热窝斯拉维亚',
      '奥拉谢',
      '波斯纳维索科',
      '比耶利纳工人',
      '萨拉热窝奥林匹克',
      '图兹拉自由',
      '克鲁帕'
    ].includes(club.name)
  )
];
export const BOSNIA_CUP_EXPECTED = { editions: 31, standings: 62 };
export const BOSNIA_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  萨拉热窝: [8, 4],
  萨拉热窝铁路工人: [6, 4],
  莫斯塔尔维列兹: [1, 2],
  莫斯塔尔日林斯基: [4, 0],
  巴尼亚卢卡战士: [1, 3],
  泽尼察钢铁: [2, 2],
  希罗基布里耶格: [3, 6],
  莱奥塔尔: [0, 1],
  莫德里查: [1, 0],
  东萨拉热窝斯拉维亚: [1, 1],
  奥拉谢: [1, 1],
  波斯纳维索科: [1, 0],
  比耶利纳工人: [1, 0],
  萨拉热窝奥林匹克: [1, 0],
  图兹拉自由: [0, 6],
  克鲁帕: [0, 1]
};
export const BOSNIA_CUP_EXPECTED_SCORES: Record<string, number> = {
  萨拉热窝: 15,
  萨拉热窝铁路工人: 12,
  莫斯塔尔维列兹: 3,
  莫斯塔尔日林斯基: 6,
  巴尼亚卢卡战士: 3.75,
  泽尼察钢铁: 4.5,
  希罗基布里耶格: 9,
  莱奥塔尔: 0.75,
  莫德里查: 1.5,
  东萨拉热窝斯拉维亚: 2.25,
  奥拉谢: 2.25,
  波斯纳维索科: 1.5,
  比耶利纳工人: 1.5,
  萨拉热窝奥林匹克: 1.5,
  图兹拉自由: 4.5,
  克鲁帕: 0.75
};
export const BOSNIA_CUP_FINALS: Array<[string, string, string]> = [
  ['1994-95', 'Čelik Zenica', 'Sloboda Tuzla'],
  ['1995-96', 'Čelik Zenica', 'Sloboda Tuzla'],
  ['1996-97', 'Sarajevo', 'Željezničar'],
  ['1997-98', 'Sarajevo', 'Orašje'],
  ['1998-99', 'Bosna Visoko', 'Sarajevo'],
  ['1999-00', 'Željezničar', 'Sloboda Tuzla'],
  ['2000-01', 'Željezničar', 'Sarajevo'],
  ['2001-02', 'Sarajevo', 'Željezničar'],
  ['2002-03', 'Željezničar', 'Leotar'],
  ['2003-04', 'Modriča', 'Borac'],
  ['2004-05', 'Sarajevo', 'Široki Brijeg'],
  ['2005-06', 'Orašje', 'Široki Brijeg'],
  ['2006-07', 'Široki Brijeg', 'Slavija'],
  ['2007-08', 'Zrinjski', 'Sloboda Tuzla'],
  ['2008-09', 'Slavija', 'Sloboda Tuzla'],
  ['2009-10', 'Borac', 'Željezničar'],
  ['2010-11', 'Željezničar', 'Čelik Zenica'],
  ['2011-12', 'Željezničar', 'Široki Brijeg'],
  ['2012-13', 'Široki Brijeg', 'Željezničar'],
  ['2013-14', 'Sarajevo', 'Čelik Zenica'],
  ['2014-15', 'Olimpik', 'Široki Brijeg'],
  ['2015-16', 'Radnik', 'Sloboda Tuzla'],
  ['2016-17', 'Široki Brijeg', 'Sarajevo'],
  ['2017-18', 'Željezničar', 'Krupa'],
  ['2018-19', 'Sarajevo', 'Široki Brijeg'],
  ['2020-21', 'Sarajevo', 'Borac'],
  ['2021-22', 'Velež', 'Sarajevo'],
  ['2022-23', 'Zrinjski', 'Velež'],
  ['2023-24', 'Zrinjski', 'Borac'],
  ['2024-25', 'Sarajevo', 'Široki Brijeg'],
  ['2025-26', 'Zrinjski', 'Velež']
];
const SOURCE_NAMES: Record<string, string> = {
  ...BOSNIA_EXPANSION_SOURCE_NAMES,
  Sarajevo: '萨拉热窝',
  Željezničar: '萨拉热窝铁路工人',
  Velež: '莫斯塔尔维列兹'
};
const NOTES: Record<string, string> = {
  '1994-95': '早期NSBiH杯前身，尚未覆盖全国所有组织；Čelik1-0Sloboda。其他地区杯冠军独立。',
  '1995-96': '早期NSBiH杯前身，Čelik2-1Sloboda；其他地区杯冠军独立。',
  '1996-97': '早期NSBiH杯前身，Sarajevo2-0Željezničar，萨拉热窝第一冠。',
  '1997-98':
    'Sarajevo先赢分区杯，再在全国超级决赛0-0、1-0击败Orašje，只算同一届一冠；Sloboda为分区杯亚军，不重复计全国亚军。',
  '1998-99': 'Bosna对Sarajevo加时1-0；来源NSBiH杯与Federation Cup列的是同一场，不重复建届。',
  '1999-00':
    '最终三队循环：Željezničar4分、Sloboda3分、Bosna1分；末场Željezničar3-1Sloboda不是独立决赛。只录前二，Bosna不是另一个亚军。',
  '2000-01': '全国球队共同参加；Željezničar3-2Sarajevo夺冠。',
  '2007-08':
    '两回合总比分3-3后Zrinjski点球胜Sloboda；点球具体比分来源存在分歧，此处不采用未经统一核准数值。',
  '2009-10': 'Borac对Željezničar两回合1-1、2-2，总比分3-3，Borac凭客场进球夺冠。',
  '2018-19': 'Sarajevo对Široki两回合3-0、0-1，总比分3-1；RSSSF旧汇总首场2-0有误，不采用。',
  '2020-21': '与未完成的2019-20独立；Sarajevo0-0Borac后点球4-1夺冠。',
  '2021-22': 'Velež0-0Sarajevo后点球4-3夺冠。',
  '2022-23': 'Zrinjski1-0Velež。',
  '2024-25': 'Sarajevo对Široki4-0、1-1，总比分5-1，第八次夺冠。',
  '2025-26':
    '2026-05-06首回合Zrinjski1-0Velež，05-13次回合Velež1-1Zrinjski，总比分2-1；两场只建一届。'
};
const placements = [CompetitionStandingPlacement.CHAMPION, CompetitionStandingPlacement.RUNNER_UP];
const labels = ['冠军', '亚军'];
export const BOSNIA_CUP_PATCHES: SeedCompetitionPatch[] = BOSNIA_CUP_FINALS.map(
  ([season, ...names]) => {
    const year = Number(season.slice(0, 4)) + 1;
    const missing = names.flatMap((name, i) => (!SOURCE_NAMES[name] ? [labels[i] + name] : []));
    return {
      competitionCode: BOSNIA_CUP_CODE,
      name: season,
      season,
      year,
      host: '波斯尼亚和黑塞哥维那',
      quantity: null,
      externalUrl:
        season === '1994-95'
          ? BOSNIA_CUP_URL + '#Winners_(1994%E2%80%932000)'
          : encodeURI(
              'https://en.wikipedia.org/wiki/' +
                (season === '1999-00' ? '1999–2000' : season.replace('-', '–')) +
                '_Bosnia_and_Herzegovina_Football_Cup'
            ),
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      includeInStats: true,
      championShare: null,
      championGroupKey: null,
      remark: [
        names
          .map((name, i) => '最终' + labels[i] + (SOURCE_NAMES[name] ?? name) + '（' + name + '）')
          .join('，') + '。',
        missing.length ? '库外已核名次留空：' + missing.join('、') + '。' : null,
        NOTES[season]
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, i) =>
        SOURCE_NAMES[name]
          ? [
              {
                placement: placements[i],
                clubName: SOURCE_NAMES[name],
                remark: '波黑杯最终' + labels[i] + '；来源球队' + name + '。'
              }
            ]
          : []
      )
    };
  }
);
