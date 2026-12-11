import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const QATAR_SECOND_DIVISION_CODE = 'QATAR_SECOND_DIVISION';
export const QATAR_SECOND_DIVISION_URL = 'https://en.wikipedia.org/wiki/Qatari_Second_Division';
const CHAMPIONS_URL = 'https://www.rsssf.org/tablesq/qat2champ.html';
const REFORM_URL =
  'https://www.qfa.qa/en/news/executive-committee-decisions-for-the-20262027-season';

export const QATAR_SECOND_DIVISION_METADATA: CompetitionDataMetadata = {
  competitionCode: QATAR_SECOND_DIVISION_CODE,
  name: '卡塔尔足球甲级联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-11',
  sources: [
    { label: 'RSSSF：1979-80至2025-26历届第二级别冠军及停办年份', url: CHAMPIONS_URL },
    { label: '维基百科：第二级别联赛、赖扬两届冠军及历史名称', url: QATAR_SECOND_DIVISION_URL },
    {
      label: 'RSSSF：2014-15赖扬升级，顶级联赛与次级冠军区分',
      url: 'https://www.rsssf.org/tablesq/qat2015.html'
    },
    { label: '卡塔尔足协：2026-27取消旧乙级及奥林匹克联赛，另设QSL 2', url: REFORM_URL },
    {
      label: 'QSL官方：新QSL 2的12队赛事介绍，独立于本批历史赛事',
      url: 'https://www.qsl.qa/en/about-qsl-2'
    }
  ],
  notes: [
    '沿用用户确认中文名卡塔尔足球甲级联赛，别名卡塔尔足球乙级联赛，英文Qatari Second Division；名称中的甲级不代表实际顶级，按国内二级联赛计分，与卡塔尔星级联赛独立。',
    '依RSSSF历届冠军索引建立1979-80至2025-26共40个授冠赛季；1985-86、1987-88及1989-90至1993-94未举办不建届次。',
    'RSSSF记录1994-95及1995-96冠军为Markheya，维基沿革文字称1996-97才恢复，两者有差异。本批保留索引中的两届冠军信息并在届次备注标记来源差异；两季均无库内球队荣誉。',
    '仅确认并关联库内赖扬UID3400801的1988-89和2014-15两次冠军，每次1分、共2分；萨德无已确认第二级别冠军。各届亚季军未完成系统核对，留空表示资料待核，不能据此宣称两队完整亚季军次数为零。',
    '足协2026年5月6日明确取消旧第二级别联赛和奥林匹克联赛，2026-27改设QSL 2，含旧乙级球队、U23国家队及部分B队；本赛事设为已停办，记录截至2025-26，不预建QSL 2或将其二队荣誉归一队。',
    '沿用CLUB_DOMESTIC_LEVEL_2_LEAGUE及LEAGUE_TOP_THREE，基础2/0.8/0.5乘卡塔尔默认系数0.5，正常冠亚季1/0.4/0.25分，无规模、频率或冠军分摊。仅录已确认名次，不用升级附加赛或升级资格推定冠亚季军。',
    'Al-Ittihad保留加拉法前名、Al-Taawun保留豪尔前名；Al-Nahda与Mesaimeer的承继有来源分歧，Lekhwiya与Al-Jaish合并关系另核，均只保留库外冠军原名，不新增球队。',
    '参赛数未逐届核实留空，各届链接冠军索引；只补俱乐部荣誉，不自动关联球员奖杯，不改其他已录赛事。'
  ]
};

export const QATAR_SECOND_DIVISION_CLUBS: SeedClub[] = [
  { uid: '3400801', name: '赖扬' },
  { uid: '102853', name: '萨德' }
];

// 已确认记录的数量，不表示未核实的亚季军历史总次数为零。
export const QATAR_SECOND_DIVISION_EXPECTED_COUNTS: Record<string, [number, number, number]> = {
  赖扬: [2, 0, 0],
  萨德: [0, 0, 0]
};

// RSSSF逐季冠军索引；未取到完整最终积分榜的亚军、季军不作推测。
const CHAMPIONS: Array<[season: string, champion: string]> = [
  ['1979-80', 'Al-Ittihad'],
  ['1980-81', 'Al-Nahda'],
  ['1981-82', 'Al-Ittihad'],
  ['1982-83', 'Al-Taawun'],
  ['1983-84', 'Al-Ittihad'],
  ['1984-85', 'Al-Wakra'],
  ['1986-87', 'Al-Ittihad'],
  ['1988-89', 'Al-Rayyan'],
  ['1994-95', 'Markheya'],
  ['1995-96', 'Markheya'],
  ['1996-97', 'Markheya'],
  ['1997-98', 'Umm-Salal'],
  ['1998-99', 'Markheya'],
  ['1999-00', 'Umm-Salal'],
  ['2000-01', 'Mseimeer'],
  ['2001-02', 'Al-Shamal'],
  ['2002-03', 'Al-Siliya'],
  ['2003-04', 'Al-Khritiyat'],
  ['2004-05', 'Al-Siliya'],
  ['2005-06', 'Umm-Salal'],
  ['2006-07', 'Al-Siliya'],
  ['2007-08', 'Al-Jaish'],
  ['2008-09', 'Al-Jaish'],
  ['2009-10', 'Lekhwiya'],
  ['2010-11', 'Al-Jaish'],
  ['2011-12', 'Al-Siliya'],
  ['2012-13', 'Al-Ahli'],
  ['2013-14', 'Al-Shamal'],
  ['2014-15', 'Al-Rayyan'],
  ['2015-16', 'Maitheer'],
  ['2016-17', 'Markheya'],
  ['2017-18', 'Shahaniya'],
  ['2018-19', 'Al-Wakra'],
  ['2019-20', 'Al-Khritiyat'],
  ['2020-21', 'Al-Shamal'],
  ['2021-22', 'Markheya'],
  ['2022-23', 'Maitheer'],
  ['2023-24', 'Al-Khor'],
  ['2024-25', 'Al-Siliya'],
  ['2025-26', 'Lusail City']
];

export const QATAR_SECOND_DIVISION_PATCHES: SeedCompetitionPatch[] = CHAMPIONS.map(
  ([season, champion]) => ({
    competitionCode: QATAR_SECOND_DIVISION_CODE,
    name: season,
    season,
    year: Number(season.slice(0, 4)) + 1,
    host: '卡塔尔，联赛',
    externalUrl: CHAMPIONS_URL,
    quantity: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    remark: [
      `正式第二级别联赛，冠军：${champion === 'Al-Rayyan' ? '赖扬' : `${champion}（球队未入库）`}。`,
      '本届仅核实冠军；亚军、季军及参赛数未系统核实，暂留空，不表示没有对应名次。',
      ['1994-95', '1995-96'].includes(season)
        ? '本届采用RSSSF授冠索引；维基沿革文字称1996-97才恢复，来源存在差异，保留待核说明。'
        : null,
      season === '1980-81' ? 'Al-Nahda身份承继存在来源分歧，本批不映射Mesaimeer。' : null,
      season === '2014-15' ? '赖扬赢得第二级别冠军并升级，不能与2015-16顶级联赛冠军混淆。' : null,
      '不由升级附加赛或升级资格推定名次，不自动关联球员奖杯。'
    ]
      .filter(Boolean)
      .join(' '),
    standings:
      champion === 'Al-Rayyan'
        ? [
            {
              placement: CompetitionStandingPlacement.CHAMPION,
              standingOrder: 0,
              clubName: '赖扬',
              remark: '已核实的第二级别联赛冠军；按卡塔尔默认系数计1分。'
            }
          ]
        : []
  })
);
