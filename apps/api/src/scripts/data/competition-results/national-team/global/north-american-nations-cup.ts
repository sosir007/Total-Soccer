import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import {
  buildCompetitionResultStandings,
  type TopThreeCompetitionResult
} from '../../../../helpers/competition-results.js';
import { pickSeedCountries } from '../../../../helpers/seed-data.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const NORTH_AMERICAN_NATIONS_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: 'NORTH_AMERICAN_NATIONS_CUP',
  name: '北美国家杯',
  dataKind: 'competition-results',
  target: 'national-team',
  scope: 'custom',
  sources: [
    {
      label: 'North American Nations Cup - Wikipedia',
      url: 'https://en.wikipedia.org/wiki/North_American_Nations_Cup',
      remark: '核对1990、1991两届赛事、三支参赛国家队和1992届取消。'
    },
    {
      label: 'CCCF and Concacaf Championships - RSSSF',
      url: 'https://www.rsssf.org/tablesc/cccf-concacaf.html',
      remark: '记载原为友谊赛事，后来被CONCACAF认定为正式赛事；与旧NAFC及金杯赛分别列出。'
    },
    {
      label: 'North American Championship 1990 (Canada) - RSSSF',
      url: 'https://www.rsssf.org/tablesn/north-am-champ90.html',
      remark: '核对最终积分榜，并明确美国派出B队，加拿大和墨西哥将比赛记为正式国际赛。'
    },
    {
      label: 'North American Championship 1991 (Los Angeles, USA) - RSSSF',
      url: 'https://www.rsssf.org/tablesn/north-am-champ91.html',
      remark: '核对最终积分榜；墨西哥使用México North阵容，该届比赛记为正式国际赛。'
    }
  ],
  lastVerifiedAt: '2026-12-04',
  notes: [
    '独立录入1990、1991两届，每届加拿大、墨西哥、美国三队单循环，共六条冠亚季军；不并入1947、1949北美足球锦标赛或金杯赛。',
    '按国家队其他二级杯赛计分：冠军2分、亚军1分、季军0.6分，质量系数1，不作频率或规模折减，无殿军。',
    '1990美国由B队参赛，按用户确认的国家代表队成绩口径关联现有美国国家队并计季军0.6分；届次及名次备注明确B队，不新建B队实体，不自动关联美国A队或其他球员奖杯。',
    '1991墨西哥使用México North替代阵容，另一套阵容同期对阵阿根廷；RSSSF将本届比赛记为正式国际赛，球员关联仍须逐人核实。',
    '据RSSSF，两届原为友谊赛事，后来获中北美足联正式认定；该认定不等于各队出场统计均为A级国际赛。',
    '1992届取消，不建届次；停办赛事仅登记，不纳入固定追更。'
  ]
};

export const REQUIRED_COUNTRIES = pickSeedCountries(['加拿大', '墨西哥', '美国']);

type NorthAmericanNationsCupResult = TopThreeCompetitionResult & {
  standingRemarks?: Partial<Record<CompetitionStandingPlacement, string>>;
};

export const NORTH_AMERICAN_NATIONS_CUP_RESULTS: NorthAmericanNationsCupResult[] = [
  {
    name: '1990年',
    year: 1990,
    host: '加拿大',
    quantity: 3,
    mode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    champion: '加拿大',
    runnerUp: '墨西哥',
    thirdPlace: '美国',
    externalUrl: 'https://en.wikipedia.org/wiki/1990_North_American_Nations_Cup',
    remark:
      '加拿大本拿比举行，又称Corona 3-Nations Cup，三队单循环最终积分加拿大4、墨西哥2、美国B队0。美国A队同期在欧洲备战世界杯；本届美国由B队参赛，按已确认的国家代表队荣誉口径记录季军并计0.6分，不自动关联球员。',
    standingRemarks: {
      THIRD_PLACE:
        '1990年美国派出B队；按用户确认的国家代表队成绩口径关联美国并计季军0.6分，不表示美国A队参赛，不自动关联球员奖杯。'
    }
  },
  {
    name: '1991年',
    year: 1991,
    host: '美国',
    quantity: 3,
    mode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    champion: '墨西哥',
    runnerUp: '美国',
    thirdPlace: '加拿大',
    externalUrl: 'https://en.wikipedia.org/wiki/1991_North_American_Nations_Cup',
    remark:
      '美国洛杉矶及托兰斯举行，三队单循环最终积分墨西哥3、美国3、加拿大0；墨西哥按净胜球夺冠。墨西哥使用México North阵容，另一套México South同期对阵阿根廷；据RSSSF，本届比赛记为正式国际赛，球员奖杯须逐人核实。',
    standingRemarks: {
      CHAMPION:
        '本届由México North阵容参赛，据RSSSF记为正式国际赛；不自动给同期另一套墨西哥阵容的球员关联奖杯。'
    }
  }
];

export function buildNorthAmericanNationsCupStandings(result: NorthAmericanNationsCupResult) {
  return buildCompetitionResultStandings(result).map((standing) => {
    const remark = result.standingRemarks?.[standing.placement];
    return remark ? { ...standing, remark } : standing;
  });
}
