import {
  TURKISH_ADDITIONAL_CLUB_SEEDS,
  resolveTurkishClubName
} from '../../../turkish-club-seeds.js';
import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const TURKEY_NATIONAL_DIVISION_CODE = 'TURKEY_NATIONAL_DIVISION';
export const TURKEY_NATIONAL_DIVISION_URL =
  'https://en.wikipedia.org/wiki/Turkish_National_Division';

export const TURKEY_NATIONAL_DIVISION_METADATA: CompetitionDataMetadata = {
  competitionCode: TURKEY_NATIONAL_DIVISION_CODE,
  name: '土耳其全国联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: 'Millî Küme沿革、历史名称和历届冠亚军', url: TURKEY_NATIONAL_DIVISION_URL },
    {
      label: 'RSSSF：1937-1950逐届最终积分榜及参赛数',
      url: 'https://www.rsssf.org/tablest/turkhist.html'
    },
    {
      label: 'RSSSF：全国联赛、足球锦标赛、联合会杯与土超分列',
      url: 'https://www.rsssf.org/tablest/turkchamp.html'
    },
    {
      label: '1946六队终榜，Kayagücü独立于Karşıyaka',
      url: 'https://www.rsssf.org/tablest/tur46.html'
    }
  ],
  notes: [
    '1937-1950共11届，已停办；1942、1948、1949未举办，不创建空届次。Millî Küme、Maarif Mükâfâtı、Millî Eğitim Kupası为本赛事历史名称，不与1959起Millî Lig（土超）混同。',
    '按最终全国前三名；1937-1941、1943-1947及1950有明确终榜，通常8队，1941为10队、1946为6队。不录地区联赛或资格赛名次。',
    '本批关联库内球队10冠10亚9季共29条；保留原有球队记录，补录用户指定球队，库外名次留空，不自动关联球员。',
    '1938冠军Güneş独立，不归并加拉塔萨雷；1946季军Kayagücü为伊兹密尔军队俱乐部，不映射Karşıyaka。Ankara Demirspor、Muhafızgücü、Göztepe及Ankaragücü保留独立归属。',
    '1941加拉塔萨雷与费内巴切同分、1950费内巴切与加拉塔萨雷同分，采用最终榜顺序，不造并列亚军或并列冠军。',
    '与土耳其足球锦标赛同期并行仍分别建档、计分；不并入土超次数，不重复建立全国冠军汇总奖杯，不混入1956-1958联合会杯或总理杯。',
    '国内一级联赛LEAGUE_TOP_THREE，基础8/3.2/2乘土耳其默认质量系数0.5后为4/1.6/1分，无频率、规模或冠军分摊；各届按自然年并附RSSSF逐年外链。'
  ]
};

export const TURKEY_NATIONAL_DIVISION_CLUBS: SeedClub[] = [
  { uid: '1870', name: '费内巴切' },
  { uid: '1866', name: '贝西克塔斯' },
  { uid: '1871', name: '加拉塔萨雷' },
  ...TURKISH_ADDITIONAL_CLUB_SEEDS.filter((club) =>
    ['哥兹塔比', 'MKE安卡拉力量'].includes(club.name)
  ).map(({ uid, name }) => ({ uid, name }))
];

export const TURKEY_NATIONAL_DIVISION_EXPECTED_COUNTS: Record<string, [number, number, number]> = {
  费内巴切: [6, 2, 1],
  贝西克塔斯: [3, 3, 3],
  加拉塔萨雷: [1, 5, 3],
  哥兹塔比: [0, 0, 1],
  MKE安卡拉力量: [0, 0, 1]
};

const SOURCE_NAMES: Record<string, string> = {
  费内巴切: 'Fenerbahçe',
  贝西克塔斯: 'Beşiktaş',
  加拉塔萨雷: 'Galatasaray',
  居内什: 'Güneş SK',
  安卡拉德米尔体育: 'Ankara Demirspor',
  安卡拉古库: 'Ankaragücü',
  卫戍力量: 'Muhafızgücü',
  哥兹泰佩: 'Göztepe',
  卡亚古库: 'Kayagücü İzmir'
};

// 自然年、全联赛参赛数、最终冠军、亚军、季军。
const FINAL_ROWS: Array<[number, number, string, string, string]> = [
  [1937, 8, '费内巴切', '加拉塔萨雷', '贝西克塔斯'],
  [1938, 8, '居内什', '贝西克塔斯', '加拉塔萨雷'],
  [1939, 8, '加拉塔萨雷', '安卡拉德米尔体育', '安卡拉古库'],
  [1940, 8, '费内巴切', '加拉塔萨雷', '卫戍力量'],
  [1941, 10, '贝西克塔斯', '加拉塔萨雷', '费内巴切'],
  [1943, 8, '费内巴切', '加拉塔萨雷', '贝西克塔斯'],
  [1944, 8, '贝西克塔斯', '费内巴切', '哥兹泰佩'],
  [1945, 8, '费内巴切', '贝西克塔斯', '加拉塔萨雷'],
  [1946, 6, '费内巴切', '贝西克塔斯', '卡亚古库'],
  [1947, 8, '贝西克塔斯', '费内巴切', '加拉塔萨雷'],
  [1950, 8, '费内巴切', '加拉塔萨雷', '贝西克塔斯']
];

const existingNames = new Set(TURKEY_NATIONAL_DIVISION_CLUBS.map((club) => club.name));
const labels = ['冠军', '亚军', '季军'];
const placements = [
  CompetitionStandingPlacement.CHAMPION,
  CompetitionStandingPlacement.RUNNER_UP,
  CompetitionStandingPlacement.THIRD_PLACE
];

export const TURKEY_NATIONAL_DIVISION_PATCHES: SeedCompetitionPatch[] = FINAL_ROWS.map(
  ([year, quantity, ...names]) => {
    const clubNames = names.map((name) => resolveTurkishClubName(name, year));
    const missing = names.flatMap((name, index) =>
      existingNames.has(resolveTurkishClubName(name, year))
        ? []
        : [`${labels[index]}${name}（${SOURCE_NAMES[name]}）`]
    );
    return {
      competitionCode: TURKEY_NATIONAL_DIVISION_CODE,
      name: String(year),
      season: String(year),
      year,
      quantity,
      host: '土耳其',
      includeInStats: true,
      standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
      championGroupKey: null,
      championShare: null,
      externalUrl: `https://www.rsssf.org/tablest/tur${String(year).slice(-2)}.html${year >= 1940 ? '#milku' : ''}`,
      remark: [
        names
          .map((name, index) => `${labels[index]}${name}（来源名${SOURCE_NAMES[name]}）`)
          .join('，') + '。',
        missing.length ? `库外名次留空：${missing.join('、')}。` : null,
        year === 1938 ? '居内什为独立历史俱乐部，不将冠军转给加拉塔萨雷。' : null,
        year === 1941 ? '加拉塔萨雷与费内巴切同46分，按终榜分列第二、第三。' : null,
        year === 1946 ? '本届仅6队；季军Kayagücü为军队球队，与Karşıyaka不同。' : null,
        year === 1950 ? '末届；费内巴切与加拉塔萨雷同35分，按终榜保留冠亚军。' : null,
        '仅记录本赛事全国最终前三，与同期足球锦标赛、总理杯及1959起土超分别建档。'
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, index) =>
        existingNames.has(resolveTurkishClubName(name, year))
          ? [
              {
                placement: placements[index],
                clubName: clubNames[index],
                remark: `全国联赛最终${labels[index]}；来源名${SOURCE_NAMES[name]}。`
              }
            ]
          : []
      )
    };
  }
);
