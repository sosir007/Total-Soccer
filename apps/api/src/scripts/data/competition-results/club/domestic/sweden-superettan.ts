import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';
import { SWEDEN_HONOR_CLUBS, SWEDEN_SOURCE_CLUB_NAMES } from '../../../sweden-clubs.js';

export const SWEDEN_SUPERETTAN_CODE = 'SWEDEN_SUPERETTAN';
export const SWEDEN_SUPERETTAN_URL = 'https://en.wikipedia.org/wiki/Superettan';

export const SWEDEN_SUPERETTAN_METADATA: CompetitionDataMetadata = {
  competitionCode: SWEDEN_SUPERETTAN_CODE,
  name: '瑞典足球超甲级联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: 'Superettan沿革、赛制及2000起历届名次', url: SWEDEN_SUPERETTAN_URL },
    {
      label: '2000积分榜：马尔默亚军',
      url: 'https://en.wikipedia.org/wiki/2000_Superettan'
    },
    {
      label: '2005积分榜：AIK冠军',
      url: 'https://en.wikipedia.org/wiki/2005_Superettan'
    },
    {
      label: '2014积分榜：哈马比凭净胜球夺冠',
      url: 'https://en.wikipedia.org/wiki/2014_Superettan'
    },
    {
      label: '2018积分榜：赫尔辛堡冠军',
      url: 'https://en.wikipedia.org/wiki/2018_Superettan'
    },
    {
      label: '2021积分榜：赫尔辛堡第三，附加赛升级不改名次',
      url: 'https://en.wikipedia.org/wiki/2021_Superettan'
    },
    {
      label: '2026积分榜：北雪平、法尔肯堡、瓦尔贝里',
      url: 'https://en.wikipedia.org/wiki/2026_Superettan'
    },
    {
      label: 'RSSSF：2026最终积分榜交叉核对',
      url: 'https://www.rsssf.org/tablesz/zwed2026.html#superettan'
    }
  ],
  notes: [
    '2000年创办的现行瑞典全国第二级别联赛，名称瑞典足球超甲级联赛、简称瑞典超甲，Superettan；按用户确认追加别名瑞典冠军联赛。历史Division 2及1987-1999旧Division 1另行整理，不混入现代Ettan第三级、Division 2第四级。',
    '2000-2026共27个完赛自然年赛季，各16队；关联库内18支获荣誉球队18冠13亚11季共42条25.95分。39条库外名次留空并保留原始名称及来源，不自动关联球员奖杯，2027未赛不预录。',
    '只取常规联赛最终积分榜前三，采用LEAGUE_TOP_THREE，不以升级资格或附加赛胜负改写名次；2021赫尔辛堡通过附加赛升级仍为第三，2014哈马比与松兹瓦尔同积61分，哈马比净胜球优势单独夺冠。',
    '2026总表的附加赛栏仍写To be decided，单季积分榜及RSSSF最终榜明确北雪平冠军、法尔肯堡亚军、瓦尔贝里季军，按最终联赛排名记录，2026赫尔辛堡第11无前三。',
    '沿用CLUB_DOMESTIC_LEVEL_2_LEAGUE，基础冠亚季2/0.8/0.5乘默认国家质量系数0.5为1/0.4/0.25分；每季单冠，无频率、规模或冠军分摊。'
  ]
};

export const SWEDEN_SUPERETTAN_CLUBS: SeedClub[] = SWEDEN_HONOR_CLUBS;

export const SWEDEN_SUPERETTAN_EXPECTED_COUNTS: Record<string, [number, number, number]> = {
  马尔默: [0, 1, 0],
  IFK哥德堡: [0, 0, 0],
  AIK索尔纳: [1, 0, 0],
  北雪平: [2, 1, 0],
  埃尔夫斯堡: [0, 0, 0],
  哈尔姆斯塔德: [1, 1, 2],
  卡尔马: [2, 1, 0],
  赫根: [1, 1, 1],
  斯莱普纳: [0, 0, 0],
  尤尔加登: [1, 0, 0],
  米亚尔比: [2, 0, 2],
  天狼星: [1, 0, 1],
  厄勒布鲁: [0, 2, 0],
  代格福什: [1, 1, 0],
  哥德堡盖斯: [0, 1, 1],
  奥斯达: [2, 2, 1],
  奥尔格里特: [1, 0, 1],
  兰斯克鲁纳: [0, 1, 1],
  桑德维肯: [0, 0, 0],
  阿特维达堡: [1, 1, 0],
  IFK斯德哥尔摩: [0, 0, 0],
  赫尔辛堡: [1, 0, 1],
  哈马比: [1, 0, 0]
};

const CLUB_NAMES: Record<string, string> = SWEDEN_SOURCE_CLUB_NAMES;

// 自然年赛季、冠军、亚军、联赛第三；升级附加赛胜者不替代联赛排名。
const PODIUM_ROWS: Array<[number, string, string, string]> = [
  [2000, 'Djurgårdens IF', 'Malmö FF', 'Mjällby AIF'],
  [2001, 'Kalmar FF', 'Landskrona BoIS', 'Mjällby AIF'],
  [2002, 'Östers IF', 'Enköpings SK', 'Västra Frölunda IF'],
  [2003, 'Kalmar FF', 'Trelleborgs FF', 'BK Häcken'],
  [2004, 'BK Häcken', 'Gefle IF', 'Assyriska FF'],
  [2005, 'AIK', 'Östers IF', 'GAIS'],
  [2006, 'Trelleborgs FF', 'Örebro SK', 'IF Brommapojkarna'],
  [2007, 'IFK Norrköping', 'Ljungskile SK', 'GIF Sundsvall'],
  [2008, 'Örgryte IS', 'BK Häcken', 'IF Brommapojkarna'],
  [2009, 'Mjällby AIF', 'Åtvidabergs FF', 'Assyriska FF'],
  [2010, 'Syrianska FC', 'IFK Norrköping', 'GIF Sundsvall'],
  [2011, 'Åtvidabergs FF', 'GIF Sundsvall', 'Ängelholms FF'],
  [2012, 'Östers IF', 'IF Brommapojkarna', 'Halmstads BK'],
  [2013, 'Falkenbergs FF', 'Örebro SK', 'GIF Sundsvall'],
  [2014, 'Hammarby IF', 'GIF Sundsvall', 'Ljungskile SK'],
  [2015, 'Jönköpings Södra IF', 'Östersunds FK', 'IK Sirius'],
  [2016, 'IK Sirius', 'AFC United', 'Halmstads BK'],
  [2017, 'IF Brommapojkarna', 'Dalkurd FF', 'Trelleborgs FF'],
  [2018, 'Helsingborgs IF', 'Falkenbergs FF', 'AFC Eskilstuna'],
  [2019, 'Mjällby AIF', 'Varbergs BoIS', 'IK Brage'],
  [2020, 'Halmstads BK', 'Degerfors IF', 'Jönköpings Södra IF'],
  [2021, 'IFK Värnamo', 'GIF Sundsvall', 'Helsingborgs IF'],
  [2022, 'IF Brommapojkarna', 'Halmstads BK', 'Östers IF'],
  [2023, 'Västerås SK', 'GAIS', 'Utsiktens BK'],
  [2024, 'Degerfors IF', 'Östers IF', 'Landskrona BoIS'],
  [2025, 'Västerås SK', 'Kalmar FF', 'Örgryte IS'],
  [2026, 'IFK Norrköping', 'Falkenbergs FF', 'Varbergs BoIS']
];

export const SWEDEN_SUPERETTAN_PATCHES: SeedCompetitionPatch[] = PODIUM_ROWS.map(
  ([year, ...names]) => {
    const labels = ['冠军', '亚军', '季军'];
    const placements = [
      CompetitionStandingPlacement.CHAMPION,
      CompetitionStandingPlacement.RUNNER_UP,
      CompetitionStandingPlacement.THIRD_PLACE
    ];
    const missing = names.flatMap((name, index) =>
      CLUB_NAMES[name] ? [] : [`${labels[index]}${name}`]
    );
    return {
      competitionCode: SWEDEN_SUPERETTAN_CODE,
      name: String(year),
      season: String(year),
      year,
      quantity: 16,
      host: '瑞典，主客场联赛',
      standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
      championGroupKey: null,
      championShare: null,
      externalUrl: `https://en.wikipedia.org/wiki/${year}_Superettan`,
      remark: [
        names
          .map((name, index) => `${labels[index]}${CLUB_NAMES[name] ?? name}（来源名${name}）`)
          .join('，') + '。',
        missing.length ? `库外名次留空：${missing.join('、')}。` : null,
        year === 2014 ? '哈马比与松兹瓦尔同积61分，以净胜球优势单独夺冠。' : null,
        year === 2021 ? '赫尔辛堡联赛第三，虽通过升级附加赛升级，仍仅记一次季军。' : null,
        year === 2026
          ? '总表附加赛栏仍为To be decided，季军按单季最终积分榜及RSSSF确认的Varbergs BoIS记录；赫尔辛堡第11无前三。'
          : null,
        '按常规联赛最终积分榜前三，不以附加赛或升级资格改写名次。'
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, index) =>
        CLUB_NAMES[name]
          ? [
              {
                placement: placements[index],
                clubName: CLUB_NAMES[name],
                remark: `超甲联赛${labels[index]}；来源名${name}。`
              }
            ]
          : []
      )
    };
  }
);
