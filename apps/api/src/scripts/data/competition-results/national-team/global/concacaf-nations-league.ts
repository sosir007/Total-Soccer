import { CompetitionEditionStandingMode } from '@prisma/client';
import type { TopFourCompetitionResult } from '../../../../helpers/competition-results.js';
import { pickSeedCountries } from '../../../../helpers/seed-data.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const CONCACAF_NATIONS_LEAGUE_METADATA: CompetitionDataMetadata = {
  competitionCode: 'CONCACAF_NATIONS_LEAGUE',
  name: '中北美洲及加勒比海国家联赛',
  dataKind: 'competition-results',
  target: 'national-team',
  scope: 'custom',
  sources: [
    {
      label: 'CONCACAF Nations League - Wikipedia',
      url: 'https://en.wikipedia.org/wiki/CONCACAF_Nations_League#Results',
      remark: '核对四届完赛赛事的冠亚季殿军、决赛及季军赛结果。'
    },
    {
      label: 'Concacaf Nations League 官方网站',
      url: 'https://www.concacaf.com/nations-league/',
      remark: '核对赛事性质及2026-27届仍未决出最终名次。'
    }
  ],
  lastVerifiedAt: '2026-12-04',
  notes: [
    '中北美足联官方成年男子国家队赛事，只录A级赛事总冠军及决赛周最终名次，不将B/C级小组第一或升级资格视为总冠军。',
    '与欧国联统一按国家队其他一级杯赛计分：冠军3分、亚军1.5分、季军0.9分，殿军仅展示；不额外乘足联系数、频率或规模系数。',
    '仅录2019-20、2022-23、2023-24、2024-25四届完赛赛事，共16条名次；2026-27尚未完赛，不建最终荣誉。',
    '首届保留2019-20所属赛季及结束年份2020；因疫情延期至2021年6月举行的决赛周在备注中说明，不另建2021届。',
    '七支国家队均已在库中，不自动关联球员奖杯，不新增个人奖项。'
  ]
};

export const REQUIRED_COUNTRIES = pickSeedCountries([
  '美国',
  '墨西哥',
  '洪都拉斯',
  '哥斯达黎加',
  '加拿大',
  '巴拿马',
  '牙买加'
]);

export const CONCACAF_NATIONS_LEAGUE_RESULTS: TopFourCompetitionResult[] = [
  {
    name: '2019-20',
    year: 2020,
    season: '2019-20',
    host: '美国',
    quantity: 4,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    champion: '美国',
    runnerUp: '墨西哥',
    thirdPlace: '洪都拉斯',
    fourthPlace: '哥斯达黎加',
    remark:
      '首届所属赛季2019-20，决赛周因疫情延期至2021年6月举行。决赛美国加时3-2墨西哥；季军赛洪都拉斯2-2哥斯达黎加，点球5-4。'
  },
  {
    name: '2022-23',
    year: 2023,
    season: '2022-23',
    host: '美国',
    quantity: 4,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    champion: '美国',
    runnerUp: '加拿大',
    thirdPlace: '墨西哥',
    fourthPlace: '巴拿马',
    remark: '决赛美国2-0加拿大；季军赛墨西哥1-0巴拿马。'
  },
  {
    name: '2023-24',
    year: 2024,
    season: '2023-24',
    host: '美国',
    quantity: 4,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    champion: '美国',
    runnerUp: '墨西哥',
    thirdPlace: '牙买加',
    fourthPlace: '巴拿马',
    remark: '决赛美国2-0墨西哥，连续三届夺冠；季军赛牙买加1-0巴拿马。'
  },
  {
    name: '2024-25',
    year: 2025,
    season: '2024-25',
    host: '美国',
    quantity: 4,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    champion: '墨西哥',
    runnerUp: '巴拿马',
    thirdPlace: '加拿大',
    fourthPlace: '美国',
    remark: '决赛墨西哥2-1巴拿马，首次夺冠；季军赛加拿大2-1美国。'
  }
];
