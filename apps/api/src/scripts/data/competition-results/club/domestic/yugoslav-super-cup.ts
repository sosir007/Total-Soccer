import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const YUGOSLAV_SUPER_CUP_CODE = 'YUGOSLAV_SUPER_CUP';
export const YUGOSLAV_SUPER_CUP_URL = 'https://en.wikipedia.org/wiki/Yugoslav_Super_Cup';
export const YUGOSLAV_SUPER_CUP_RSSSF_URL = 'https://www.rsssf.org/tablesj/joegsupcuphist.html';
export const YUGOSLAV_SUPER_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: YUGOSLAV_SUPER_CUP_CODE,
  name: '南斯拉夫超级杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: 'RSSSF：三届超级杯及冠军统计', url: YUGOSLAV_SUPER_CUP_RSSSF_URL },
    {
      label: 'RSSSF：1969年超级杯赛果与背景',
      url: 'https://www.rsssf.org/tablesj/joeg69.html#sup'
    },
    {
      label: 'RSSSF：1971年超级杯赛制、延期和两回合赛果',
      url: 'https://www.rsssf.org/tablesj/joeg71.html#sup'
    }
  ],
  notes: [
    'RSSSF记载仅举办三届：1969红星、1971红星、1989游击夺冠。未核到足协正式认可依据，按用户确认仅展示，不计俱乐部荣誉分或统计数量。',
    '关联库内五队六条冠亚军：红星2冠、游击1冠，萨格勒布迪纳摩、哈伊杜克、伏伊伏丁那各1亚；不自动关联球员奖杯。',
    '1969由联赛冠军红星与联赛亚军/杯赛冠军迪纳摩协商举办两回合；原定双方各胜一场则加赛，实际红星两战全胜。1971两队于1971年12月同意举办，比赛延期至1972年2月，届次仍按来源记为1971。',
    '1989为伏伊伏丁那对游击单场2-2，游击点球5-4胜。两回合届次每队仍只记一次冠亚军。'
  ]
};

export const YUGOSLAV_SUPER_CUP_CLUBS: SeedClub[] = [
  { uid: '1955', name: '贝尔格莱德红星', countryName: '塞尔维亚' },
  { uid: '432', name: '萨格勒布迪纳摩', countryName: '克罗地亚' },
  { uid: '433', name: '哈伊杜克斯普利特', countryName: '克罗地亚' },
  { uid: '1952', name: '贝尔格莱德游击', countryName: '塞尔维亚' },
  { uid: '1957', name: '伏伊伏丁那', countryName: '塞尔维亚' }
];
export const YUGOSLAV_SUPER_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  贝尔格莱德红星: [2, 0],
  萨格勒布迪纳摩: [0, 1],
  哈伊杜克斯普利特: [0, 1],
  贝尔格莱德游击: [1, 0],
  伏伊伏丁那: [0, 1]
};

const FINAL_ROWS: Array<[string, string, string, string, string]> = [
  [
    '1969',
    'Crvena zvezda Beograd',
    'Dinamo Zagreb',
    '4-1、2-1，两回合总比分6-2。',
    '1969-08-20、1969-08-27'
  ],
  [
    '1971',
    'Crvena zvezda Beograd',
    'Hajduk Split',
    '两回合1-0、4-2，总比分5-2。',
    '1972-02-16、1972-02-20'
  ],
  ['1989', 'Partizan Beograd', 'Vojvodina Novi Sad', '常规时间2-2，游击点球5-4胜。', '1989']
];

const SOURCE_CLUBS: Record<string, string> = {
  'Crvena zvezda Beograd': '贝尔格莱德红星',
  'Dinamo Zagreb': '萨格勒布迪纳摩',
  'Hajduk Split': '哈伊杜克斯普利特',
  'Partizan Beograd': '贝尔格莱德游击',
  'Vojvodina Novi Sad': '伏伊伏丁那'
};
const placements = [CompetitionStandingPlacement.CHAMPION, CompetitionStandingPlacement.RUNNER_UP];
const labels = ['冠军', '亚军'];

export const YUGOSLAV_SUPER_CUP_PATCHES: SeedCompetitionPatch[] = FINAL_ROWS.map(
  ([season, champion, runnerUp, score, playedAt]) => {
    const names = [champion, runnerUp];
    return {
      competitionCode: YUGOSLAV_SUPER_CUP_CODE,
      name: season,
      season,
      year: Number(season),
      quantity: 2,
      host: season === '1989' ? '南斯拉夫，单场决赛' : '南斯拉夫，两回合',
      externalUrl: YUGOSLAV_SUPER_CUP_RSSSF_URL,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championGroupKey: null,
      championShare: null,
      remark: [
        names
          .map((name, index) => `${labels[index]}${SOURCE_CLUBS[name]}（来源名${name}）`)
          .join('，') + '。',
        `赛果：${score}`,
        `比赛日期：${playedAt}。`,
        season === '1969'
          ? '俱乐部管理层建议由联赛冠军与联赛亚军/杯赛冠军协商争夺超级冠军；原定若各胜一场则加赛第三场，实际红星两回合全胜。'
          : null,
        season === '1971'
          ? '两队于1971年12月5日同意举办，比赛延期至1972年2月，届次仍按来源记为1971。'
          : null,
        '赛事性质尚无已核足协正式认可依据；按用户确认本届仅展示、不计分。',
        `来源：${YUGOSLAV_SUPER_CUP_RSSSF_URL}`
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.map((name, index) => ({
        placement: placements[index],
        clubName: SOURCE_CLUBS[name],
        remark: `南斯拉夫超级杯${labels[index]}；来源名${name}。仅展示、不计分。`
      }))
    };
  }
);
