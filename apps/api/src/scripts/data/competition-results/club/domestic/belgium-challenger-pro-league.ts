import type { SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';
import {
  BELGIUM_SECOND_DIVISION_CLUBS,
  buildBelgianSecondTierPatch
} from './belgium-second-division.js';

export const BELGIUM_CHALLENGER_PRO_LEAGUE_CODE = 'BELGIUM_CHALLENGER_PRO_LEAGUE';
export const BELGIUM_CHALLENGER_PRO_LEAGUE_URL =
  'https://en.wikipedia.org/wiki/Challenger_Pro_League';
export const BELGIUM_CHALLENGER_PRO_LEAGUE_CLUBS = BELGIUM_SECOND_DIVISION_CLUBS;
export const BELGIUM_CHALLENGER_PRO_LEAGUE_METADATA: CompetitionDataMetadata = {
  competitionCode: BELGIUM_CHALLENGER_PRO_LEAGUE_CODE,
  name: '比利时挑战者职业联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-07',
  sources: [
    { label: '现行赛事沿革及历届冠军', url: BELGIUM_CHALLENGER_PRO_LEAGUE_URL },
    {
      label: '2016-17阶段赛与冠军总决赛',
      url: 'https://en.wikipedia.org/wiki/2016%E2%80%9317_Belgian_First_Division_B'
    },
    {
      label: '2019-20延期决赛，两队升级仍只有一冠',
      url: 'https://en.wikipedia.org/wiki/2019%E2%80%9320_Belgian_First_Division_B'
    },
    {
      label: '2022-23争冠组最终榜',
      url: 'https://en.wikipedia.org/wiki/2022%E2%80%9323_Challenger_Pro_League'
    },
    {
      label: '2025-26最终积分榜',
      url: 'https://en.wikipedia.org/wiki/2025%E2%80%9326_Challenger_Pro_League'
    }
  ],
  notes: [
    '2016-17至2025-26共10届，2016-22时名Belgian First Division B/1B Pro League，2022起Challenger Pro League；与1909-2016旧乙级分别建库，2026-27未完赛不录。',
    '只关联库内安特卫普、梅赫伦、比尔肖特、贝弗伦四队5冠3亚3季共11条，库外名次留空并备注，不新建球队，不自动关联球员。库内利尔斯对应1906年旧队；2018年起现代Lierse Kempenzonen及后续同名队成绩不并入旧队。',
    '2016-17至2019-20采用阶段赛后总决赛胜负确定整季冠亚军，不取阶段冠军或累计积分第一，季军缺明确最终认定暂留空。2019-20延期至2020年8月决赛，比尔肖特夺冠、OH Leuven亚军，两队升级不代表并列冠军。',
    '2020-21、2021-22按完整联赛最终前三，2022-23采用争冠组最终榜而非常规榜；2023-24起按最终积分榜前三，升级附加赛不改变名次。二队不并入一线队。2024-25贝弗伦第四，无季军。',
    '国内二级联赛基础2/0.8/0.5乘比利时默认系数0.5后为1/0.4/0.25分，整季单一冠军不分摊，不新增规则；阶段赛和延期不额外折算。'
  ]
};

const ROWS: Array<
  [season: string, champion: string, runner: string, third: string | null, quantity: number]
> = [
  ['2016-17', 'Antwerp', 'Roeselare', null, 8],
  ['2017-18', 'Cercle Brugge', 'Beerschot Wilrijk', null, 8],
  ['2018-19', 'Mechelen', 'Beerschot Wilrijk', null, 8],
  ['2019-20', 'Beerschot', 'OH Leuven', null, 8],
  ['2020-21', 'Union SG', 'Seraing', 'Lommel', 8],
  ['2021-22', 'Westerlo', 'RWD Molenbeek', 'Waasland-Beveren', 8],
  ['2022-23', 'RWD Molenbeek', 'Beveren', 'Beerschot', 12],
  ['2023-24', 'Beerschot', 'Dender EH', 'Deinze', 16],
  ['2024-25', 'Zulte Waregem', 'La Louvière', 'RWD Molenbeek', 16],
  ['2025-26', 'Beveren', 'Kortrijk', 'Beerschot', 17]
];
export const BELGIUM_CHALLENGER_PRO_LEAGUE_PATCHES: SeedCompetitionPatch[] = ROWS.map(
  ([season, champion, runner, third, quantity]) => ({
    ...buildBelgianSecondTierPatch(
      BELGIUM_CHALLENGER_PRO_LEAGUE_CODE,
      season,
      null,
      [champion, runner, third],
      `https://en.wikipedia.org/wiki/${season.replace('-', '%E2%80%93')}_${Number(season.slice(0, 4)) < 2022 ? 'Belgian_First_Division_B' : 'Challenger_Pro_League'}`,
      Number(season.slice(0, 4)) <= 2019,
      season === '2016-17'
        ? '旧Lierse SK累计积分第一不替代安特卫普总决赛冠军，本批没有明确最终季军，不由累计积分推定。'
        : season === '2019-20'
          ? '总决赛延期至2020年8月仍归2019-20，比尔肖特冠军、OH Leuven亚军；两队都升级仍不并列授冠。'
          : season === '2022-23'
            ? '采用争冠组32场最终榜：RWDM69、贝弗伦68、比尔肖特49；Club NXT与比尔肖特同分仍列第四，二队名次不转一线队。'
            : season === '2024-25'
              ? '贝弗伦最终第四，本届不关联季军。'
              : ''
    ),
    quantity
  })
);
