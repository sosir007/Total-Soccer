import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const SAN_MARINO_CHAMPIONSHIP_CODE = 'SAN_MARINO_CHAMPIONSHIP';
export const SAN_MARINO_CHAMPIONSHIP_URL =
  'https://en.wikipedia.org/wiki/Campionato_Sammarinese_di_Calcio';

export const SAN_MARINO_CHAMPIONSHIP_METADATA: CompetitionDataMetadata = {
  competitionCode: SAN_MARINO_CHAMPIONSHIP_CODE,
  name: '圣马力诺足球锦标赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-14',
  sources: [
    { label: '圣马力诺联赛沿革及赛季索引', url: SAN_MARINO_CHAMPIONSHIP_URL },
    {
      label: 'RSSSF：41届历届冠军、40届亚军及赛制说明',
      url: 'https://www.rsssf.org/tabless/sanmchamp.html'
    },
    {
      label: '圣马力诺足协：赛事及冠军档案',
      url: 'https://www.fsgc.sm/it/campionato/campionato-sammarinese/1',
      remark: '2004-05冠军栏存在误记，按RSSSF单季决赛和意文赛季档案交叉核对。'
    },
    {
      label: '意文历届荣誉表：2022-23起最终冠亚季',
      url: 'https://it.wikipedia.org/wiki/Albo_d%27oro_del_campionato_sammarinese_di_calcio'
    },
    { label: 'RSSSF：2004-05穆拉塔决赛亚军', url: 'https://www.rsssf.org/tabless/sanm05.html' },
    {
      label: '2023-24最终第二、三名决赛：穆拉塔加时2-3负于Tre Penne',
      url: 'https://it.wikipedia.org/wiki/Campionato_Sammarinese_2023-2024'
    },
    { label: 'RSSSF：2019-20中止并正式授冠', url: 'https://www.rsssf.org/tabless/sanm2020.html' },
    {
      label: 'RSSSF：2000-01附加赛路径，季军待核',
      url: 'https://www.rsssf.org/tabless/sanm01.html'
    },
    {
      label: 'RSSSF：2008-09附加赛路径，季军待核',
      url: 'https://www.rsssf.org/tabless/sanm09.html'
    }
  ],
  notes: [
    '1985-86至2025-26共41届正式联赛，2026-27尚未完赛不录。1985年前试办赛事不并入；历史Serie A1、Campionato Dilettanti等名称统一，不混入Serie A2、提坦杯、超级杯或联邦杯。',
    '国内一级联赛及LEAGUE_TOP_THREE，基础8/3.2/2乘默认国家系数0.5，实际冠亚季4/1.6/1分。每赛季单冠，不作频率、规模或冠军分摊；业余性质不改变其国内最高级别归类。',
    '本批仅关联库内穆拉塔UID1301133：2005-06、2006-07、2007-08冠军，2004-05亚军，2023-24季军，共3冠1亚1季5条、14.6分。库外球队名次保留来源名称而不关联，不新增球队、不自动关联球员奖杯。',
    '分组名次及常规赛名次不直接替代最终名次。2022-23起冠军由循环赛产生，名次附加赛继续决定最终第二、第三；2023-24穆拉塔常规赛第五，经第二、三名决赛后最终第三。',
    '2000-01、2008-09穆拉塔在双败制附加赛最后一场半决赛出局，尚无直接认定季军的依据，本批待核留空；其他未核实的历史季军也留空。2019-20因疫情中止，保留Tre Fiori正式授冠，亚季军暂不录入。',
    '2004-05冠军采用RSSSF单季决赛、冠军总表及意文档案一致的Domagnano，穆拉塔亚军；足协新版冠军表误写Pennarossa，与单季决赛记录冲突，保留分歧。1991-92冠军时名Montevito，后改称Fiorentino，目前均未入库。',
    '每届保留赛季来源外链，year取赛季结束年。仅填写已核实的历届参赛数，其余留空，不将当前16队套用全部历史届次。数据完整性标否，后续补核历史名次及库外实体。'
  ]
};

export const SAN_MARINO_CHAMPIONSHIP_CLUBS: SeedClub[] = [{ uid: '1301133', name: '穆拉塔' }];

// 仅保留来源名，不为未入库球队创建实体；历史季军尚未系统核齐。
const FINAL_ROWS: Array<[string, string, string | null, string?]> = [
  ['1985-86', 'Faetano', 'San Giovanni'],
  ['1986-87', 'La Fiorita', 'Faetano'],
  ['1987-88', 'Tre Fiori', 'Virtus'],
  ['1988-89', 'Domagnano', 'La Fiorita'],
  ['1989-90', 'La Fiorita', 'Cosmos'],
  ['1990-91', 'Faetano', 'Tre Fiori'],
  ['1991-92', 'Montevito', 'Libertas'],
  ['1992-93', 'Tre Fiori', 'Domagnano'],
  ['1993-94', 'Tre Fiori', 'La Fiorita'],
  ['1994-95', 'Tre Fiori', 'La Fiorita'],
  ['1995-96', 'Libertas', 'Cosmos'],
  ['1996-97', 'Folgore/Falciano', 'La Fiorita'],
  ['1997-98', 'Folgore/Falciano', 'Tre Fiori'],
  ['1998-99', 'Faetano', 'Folgore/Falciano'],
  ['1999-00', 'Folgore/Falciano', 'Domagnano'],
  ['2000-01', 'Cosmos', 'Folgore/Falciano'],
  ['2001-02', 'Domagnano', 'Cailungo'],
  ['2002-03', 'Domagnano', 'Pennarossa'],
  ['2003-04', 'Pennarossa', 'Domagnano'],
  ['2004-05', 'Domagnano', 'Murata'],
  ['2005-06', 'Murata', 'Pennarossa'],
  ['2006-07', 'Murata', 'Tre Fiori'],
  ['2007-08', 'Murata', 'Juvenes/Dogana'],
  ['2008-09', 'Tre Fiori', 'Juvenes/Dogana'],
  ['2009-10', 'Tre Fiori', 'Tre Penne'],
  ['2010-11', 'Tre Fiori', 'Tre Penne'],
  ['2011-12', 'Tre Penne', 'Libertas'],
  ['2012-13', 'Tre Penne', 'Libertas'],
  ['2013-14', 'La Fiorita', 'Folgore/Falciano'],
  ['2014-15', 'Folgore/Falciano', 'Juvenes/Dogana'],
  ['2015-16', 'Tre Penne', 'La Fiorita'],
  ['2016-17', 'La Fiorita', 'Tre Penne'],
  ['2017-18', 'La Fiorita', 'Folgore/Falciano'],
  ['2018-19', 'Tre Penne', 'La Fiorita'],
  ['2019-20', 'Tre Fiori', null],
  ['2020-21', 'Folgore/Falciano', 'La Fiorita'],
  ['2021-22', 'La Fiorita', 'Tre Penne'],
  ['2022-23', 'Tre Penne', 'La Fiorita', 'Cosmos'],
  ['2023-24', 'Virtus', 'Tre Penne', 'Murata'],
  ['2024-25', 'Virtus', 'La Fiorita', 'Tre Fiori'],
  ['2025-26', 'Tre Fiori', 'Virtus', 'La Fiorita']
];

const verifiedQuantities: Record<string, number> = {
  '1985-86': 17,
  '2004-05': 15,
  '2019-20': 15,
  '2023-24': 16,
  '2025-26': 16
};

export const SAN_MARINO_CHAMPIONSHIP_PATCHES: SeedCompetitionPatch[] = FINAL_ROWS.map(
  ([season, champion, runnerUp, thirdPlace]) => {
    const year = Number(season.slice(0, 4)) + 1;
    const sourceSeason = `${year - 1}–${year % 100 === 0 ? year : String(year).slice(-2)}`;
    const names = [champion, runnerUp, thirdPlace];
    const labels = ['冠军', '亚军', '季军'];
    const placements = [
      CompetitionStandingPlacement.CHAMPION,
      CompetitionStandingPlacement.RUNNER_UP,
      CompetitionStandingPlacement.THIRD_PLACE
    ];
    const missing = names.flatMap((name, index) =>
      name && name !== 'Murata' ? [`${labels[index]}${name}`] : []
    );
    const pendingThird = ['2000-01', '2008-09'].includes(season);
    const remark = [
      names
        .flatMap((name, index) =>
          name ? [`${labels[index]}${name === 'Murata' ? '穆拉塔' : name}`] : []
        )
        .join('，') + '。',
      missing.length ? `库外名次留空：${missing.join('、')}；不新增球队。` : null,
      season === '2019-20'
        ? '疫情中止后Tre Fiori获正式授冠；亚季军暂留空，不由中止时积分榜或欧战资格推定。'
        : !thirdPlace
          ? '未确认的历史季军留空，不将分组前三或半决赛出局直接当作全国季军。'
          : null,
      pendingThird
        ? '待核：穆拉塔在双败制附加赛最后一场半决赛出局，尚无直接季军认定，本批不录季军。'
        : null,
      season === '2023-24'
        ? '穆拉塔常规赛第五，经名次附加赛晋级第二、三名决赛，加时2-3负于Tre Penne，最终第三。'
        : null,
      season === '2004-05'
        ? '决赛Domagnano 2-1穆拉塔；RSSSF单季与总表、意文档案一致。足协新版冠军表误列Pennarossa，保留来源分歧。'
        : null,
      season === '1991-92' ? '冠军时名Montevito，后改称Fiorentino；当前未入库。' : null,
      year >= 2023
        ? '冠军由循环赛产生，第二、第三采用名次附加赛后最终名次。'
        : '采用该赛季最终名次，分组和常规赛成绩不重复计入。',
      verifiedQuantities[season] ? null : '本届总参赛数尚未逐届核实，留空。'
    ]
      .filter(Boolean)
      .join(' ');
    return {
      competitionCode: SAN_MARINO_CHAMPIONSHIP_CODE,
      name: season,
      season,
      year,
      quantity: verifiedQuantities[season] ?? null,
      host: null,
      championGroupKey: null,
      championShare: null,
      standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
      externalUrl:
        season === '2023-24'
          ? 'https://it.wikipedia.org/wiki/Campionato_Sammarinese_2023-2024'
          : `https://en.wikipedia.org/wiki/${encodeURIComponent(sourceSeason)}_Campionato_Sammarinese_di_Calcio`,
      remark,
      standings: names.flatMap((name, index) =>
        name === 'Murata'
          ? [{ placement: placements[index], standingOrder: 0, clubName: '穆拉塔', remark }]
          : []
      )
    };
  }
);
