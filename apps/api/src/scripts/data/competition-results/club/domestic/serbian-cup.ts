import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const SERBIAN_CUP_CODE = 'SERBIAN_CUP';
export const SERBIAN_CUP_URL = 'https://en.wikipedia.org/wiki/Serbian_Cup';
export const SERBIAN_CUP_RSSSF_URL = 'https://www.rsssf.org/tablesj/joegcuphist.html';
export const SERBIAN_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: SERBIAN_CUP_CODE,
  name: '塞尔维亚杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: 'RSSSF：2006-07起历届决赛冠亚军及赛果', url: SERBIAN_CUP_RSSSF_URL },
    {
      label: 'RSSSF：2010-11决赛中断及足协3-0正式判定',
      url: 'https://www.rsssf.org/tabless/serv2011.html'
    },
    {
      label: 'RSSSF：最新2025-26赛季完整杯赛及决赛结果',
      url: 'https://www.rsssf.org/tabless/serv2026.html'
    }
  ],
  notes: [
    '塞尔维亚独立后2006-07至2025-26共20届完赛全国杯赛。2005-06及以前塞黑杯、旧南斯拉夫杯独立，2026-27未完赛不预录。',
    '只关联库内三队18冠13亚共31条、36.75分：红星9冠2亚15分、游击7冠4亚13.5分、伏伊伏丁那2冠7亚8.25分。七家库外球队九条名次留空，逐届保留原始结果和来源，不新增俱乐部、不自动关联球员奖杯。',
    '2010-11决赛于2-1时中断，最终正式判游击3-0胜，仍记游击冠军、伏伊伏丁那亚军。2025-26红星与伏伊伏丁那加时后2-2、红星点球5-4，最新冠军只计现代赛事第九冠，不混用旧南杯及塞黑杯累计次数。',
    '关联既有塞尔维亚802及欧足联，现行国内一级杯赛，仅决赛冠亚军FINAL_ONLY。基础3/1.5乘默认质量系数0.5后为实际1.5/0.75分，无频率、规模或冠军分摊。全国参赛数未逐届核清留空，不以决赛两队代替。'
  ]
};

export const SERBIAN_CUP_CLUBS: SeedClub[] = [
  { uid: '1955', name: '贝尔格莱德红星', countryName: '塞尔维亚' },
  { uid: '1952', name: '贝尔格莱德游击', countryName: '塞尔维亚' },
  { uid: '1957', name: '伏伊伏丁那', countryName: '塞尔维亚' }
];
export const SERBIAN_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  贝尔格莱德红星: [9, 2],
  贝尔格莱德游击: [7, 4],
  伏伊伏丁那: [2, 7]
};

// 原始决赛冠军、亚军及赛果；弃赛、点球及加时仍只占一个届次。
const FINAL_ROWS: Array<[string, string, string, string]> = [
  ['2006-07', 'Crvena zvezda Beograd', 'Vojvodina Novi Sad', '红星2-0。'],
  ['2007-08', 'Partizan Beograd', 'FK Zemun', '游击3-0。'],
  ['2008-09', 'Partizan Beograd', 'Sevojno', '游击3-0。'],
  ['2009-10', 'Crvena zvezda Beograd', 'Vojvodina Novi Sad', '红星3-0。'],
  ['2010-11', 'Partizan Beograd', 'Vojvodina Novi Sad', '最终判游击3-0胜；中断时比分2-1。'],
  ['2011-12', 'Crvena zvezda Beograd', 'Borac Čačak', '红星2-0。'],
  ['2012-13', 'Jagodina', 'Vojvodina Novi Sad', '雅戈丁那1-0。'],
  ['2013-14', 'Vojvodina Novi Sad', 'Jagodina', '伏伊伏丁那2-0。'],
  ['2014-15', 'Čukarički Beograd', 'Partizan Beograd', '古拉瑞奇1-0。'],
  ['2015-16', 'Partizan Beograd', 'Javor Ivanjica', '游击2-0。'],
  ['2016-17', 'Partizan Beograd', 'Crvena zvezda Beograd', '游击1-0。'],
  ['2017-18', 'Partizan Beograd', 'Mladost Lučani', '游击2-1。'],
  ['2018-19', 'Partizan Beograd', 'Crvena zvezda Beograd', '游击1-0。'],
  ['2019-20', 'Vojvodina Novi Sad', 'Partizan Beograd', '加时后2-2，伏伊伏丁那点球4-2胜。'],
  ['2020-21', 'Crvena zvezda Beograd', 'Partizan Beograd', '加时后0-0，红星点球4-3胜。'],
  ['2021-22', 'Crvena zvezda Beograd', 'Partizan Beograd', '红星2-1。'],
  ['2022-23', 'Crvena zvezda Beograd', 'Čukarički Beograd', '红星2-1。'],
  ['2023-24', 'Crvena zvezda Beograd', 'Vojvodina Novi Sad', '红星2-1。'],
  ['2024-25', 'Crvena zvezda Beograd', 'Vojvodina Novi Sad', '红星3-0。'],
  ['2025-26', 'Crvena zvezda Beograd', 'Vojvodina Novi Sad', '加时后2-2，红星点球5-4胜。']
];
const SOURCE_CLUBS: Record<string, string> = {
  'Crvena zvezda Beograd': '贝尔格莱德红星',
  'Partizan Beograd': '贝尔格莱德游击',
  'Vojvodina Novi Sad': '伏伊伏丁那'
};
const SOURCE_NAMES: Record<string, string> = {
  ...SOURCE_CLUBS,
  'FK Zemun': '泽蒙',
  Sevojno: '塞沃伊诺',
  'Borac Čačak': '查查克战士',
  Jagodina: '雅戈丁那',
  'Čukarički Beograd': '古拉瑞奇',
  'Javor Ivanjica': '伊万尼察嘉沃尔',
  'Mladost Lučani': '卢查尼青年'
};
const placements = [CompetitionStandingPlacement.CHAMPION, CompetitionStandingPlacement.RUNNER_UP];
const labels = ['冠军', '亚军'];

export const SERBIAN_CUP_PATCHES: SeedCompetitionPatch[] = FINAL_ROWS.map(
  ([season, champion, runnerUp, score]) => {
    const names = [champion, runnerUp];
    const missing = names.flatMap((name, index) =>
      SOURCE_CLUBS[name] ? [] : [`${labels[index]}${SOURCE_NAMES[name]}（${name}）`]
    );
    return {
      competitionCode: SERBIAN_CUP_CODE,
      name: season,
      season,
      year: Number(season.slice(0, 4)) + 1,
      quantity: null,
      host: '塞尔维亚，全国杯赛',
      externalUrl: SERBIAN_CUP_RSSSF_URL,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championGroupKey: null,
      championShare: null,
      remark: [
        names
          .map((name, index) => `${labels[index]}${SOURCE_NAMES[name]}（来源名${name}）`)
          .join('，') + '。',
        `决赛赛果：${score}`,
        missing.length ? `库外名次留空：${missing.join('、')}。` : null,
        season === '2006-07' ? '现代塞尔维亚杯首届；2005-06归塞黑杯，不重复计入。' : null,
        season === '2010-11'
          ? '2011年5月11日决赛第83分钟游击2-1领先时，伏伊伏丁那退场导致中断；5月16日正式登记为游击3-0胜，保留正常冠亚军。来源：https://www.rsssf.org/tabless/serv2011.html'
          : null,
        season === '2025-26'
          ? '最新完赛届次；决赛2026年5月13日在洛兹尼察举行，红星加时后2-2、点球5-4胜伏伊伏丁那。2026-27未完赛不预录。来源：https://www.rsssf.org/tabless/serv2026.html'
          : null,
        `来源：${SERBIAN_CUP_RSSSF_URL}`
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, index) =>
        SOURCE_CLUBS[name]
          ? [
              {
                placement: placements[index],
                clubName: SOURCE_CLUBS[name],
                remark: `全国杯赛${labels[index]}；来源名${name}。`
              }
            ]
          : []
      )
    };
  }
);
