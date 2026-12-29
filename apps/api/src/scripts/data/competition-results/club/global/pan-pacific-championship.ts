import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';
import { PAN_PACIFIC_ADDITIONAL_CLUB_SEEDS } from '../../../pan-pacific-club-seeds.js';

export const PAN_PACIFIC_CHAMPIONSHIP_CODE = 'PAN_PACIFIC_CHAMPIONSHIP';
export const PAN_PACIFIC_CHAMPIONSHIP_URL =
  'https://en.wikipedia.org/wiki/Pan-Pacific_Championship';
export const PAN_PACIFIC_CHAMPIONSHIP_EXPECTED = { editions: 2, standings: 8 };
export const PAN_PACIFIC_CHAMPIONSHIP_METADATA: CompetitionDataMetadata = {
  competitionCode: PAN_PACIFIC_CHAMPIONSHIP_CODE,
  name: '泛太平洋锦标赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'global',
  lastVerifiedAt: '2026-12-29',
  sources: [
    { label: 'RSSSF两届冠亚军总表', url: 'https://www.rsssf.org/tablesp/panpac.html' },
    {
      label: 'RSSSF 2008赛果，明确为友谊邀请赛',
      url: 'https://www.rsssf.org/tablesp/panpac08.html'
    },
    { label: 'RSSSF 2009完整名次及决赛', url: 'https://www.rsssf.org/tablesp/panpac09.html' },
    {
      label: '大阪钢巴官方队史，2008列有该项冠军',
      url: 'https://www.gamba-osaka.net/c/club/history.html'
    }
  ],
  notes: [
    '跨国俱乐部友谊邀请赛，仅举办2008、2009两届，每届4队，均在美国举行；两届均有半决赛、季军赛和决赛，保留真实冠亚季殿军，不与亚冠、骏河银行杯或三和银行杯合并。',
    '按用户确认作为历史荣誉仅展示：其他/杯赛、level=null，赛事和届次均includeInStats=false，不计俱乐部冠军数、奖牌数和荣誉分，不新增计分规则、不自动关联球员奖杯。',
    '关联库内7队全部8条名次：大阪钢巴2008冠军、水原三星蓝翼2009冠军、休斯敦迪纳摩2008亚军、洛杉矶银河2009亚军及2008季军、大分三神2009季军、悉尼FC2008殿军、山东泰山2009殿军，dataComplete=true。',
    '按用户提供UID创建悉尼FC1300490与山东泰山116403，山东鲁能泰山为山东泰山别名，2009当届名Shandong Luneng Taishan；悉尼FC不与Western Sydney Wanderers（西悉尼流浪者）混同。',
    '2008决赛大阪钢巴6-1休斯敦迪纳摩，季军赛洛杉矶银河2-1悉尼FC；2009决赛1-1、水原点球4-2银河，季军赛大分2-1山东。',
    '2009按当地时间2月18日和21日比赛，RSSSF顶部摘要另列19日和22日，采用该页比赛详情及赛事日期范围，不据此拆为新届次。用户提供的维基页面本次访问超时，事实核验采用RSSSF及大阪官网。'
  ]
};

// 只核对现有实体，不传入通用seed的clubs参数。
export const PAN_PACIFIC_CHAMPIONSHIP_CLUBS: SeedClub[] = [
  { uid: '1186', name: '大阪钢巴', countryName: '日本' },
  { uid: '72000112', name: '休斯敦迪纳摩', countryName: '美国' },
  { uid: '1907', name: '洛杉矶银河', countryName: '美国' },
  { uid: '106813', name: '水原三星蓝翼', countryName: '韩国' },
  { uid: '107303', name: '大分三神', countryName: '日本' },
  ...PAN_PACIFIC_ADDITIONAL_CLUB_SEEDS
];

export const PAN_PACIFIC_CHAMPIONSHIP_EXPECTED_COUNTS: Record<
  string,
  [number, number, number, number]
> = {
  大阪钢巴: [1, 0, 0, 0],
  休斯敦迪纳摩: [0, 1, 0, 0],
  洛杉矶银河: [0, 1, 1, 0],
  水原三星蓝翼: [1, 0, 0, 0],
  大分三神: [0, 0, 1, 0],
  悉尼FC: [0, 0, 0, 1],
  山东泰山: [0, 0, 0, 1]
};

export const PAN_PACIFIC_CHAMPIONSHIP_FINALS = [
  {
    year: 2008,
    names: ['大阪钢巴', '休斯敦迪纳摩', '洛杉矶银河', '悉尼FC'],
    host: '美国夏威夷檀香山，阿罗哈体育场',
    result: '2008-02-23决赛大阪钢巴6-1休斯敦迪纳摩，季军赛洛杉矶银河2-1悉尼FC。',
    url: 'https://www.rsssf.org/tablesp/panpac08.html'
  },
  {
    year: 2009,
    names: ['水原三星蓝翼', '洛杉矶银河', '大分三神', '山东泰山'],
    host: '美国加利福尼亚州卡森，家得宝中心',
    result:
      '当地时间2009-02-21决赛水原三星蓝翼1-1洛杉矶银河，水原点球4-2夺冠；季军赛大分三神2-1山东鲁能泰山。RSSSF摘要19/22日与详情18/21日存在日期差异，采用比赛详情日期。',
    url: 'https://www.rsssf.org/tablesp/panpac09.html'
  }
] as const;

const labels = ['冠军', '亚军', '季军', '殿军'];
const placements = [
  CompetitionStandingPlacement.CHAMPION,
  CompetitionStandingPlacement.RUNNER_UP,
  CompetitionStandingPlacement.THIRD_PLACE,
  CompetitionStandingPlacement.FOURTH_PLACE
];
const knownNames = new Set(PAN_PACIFIC_CHAMPIONSHIP_CLUBS.map((club) => club.name));

export const PAN_PACIFIC_CHAMPIONSHIP_PATCHES: SeedCompetitionPatch[] =
  PAN_PACIFIC_CHAMPIONSHIP_FINALS.map(({ year, names, host, result, url }) => ({
    competitionCode: PAN_PACIFIC_CHAMPIONSHIP_CODE,
    name: String(year),
    year,
    season: String(year),
    quantity: 4,
    host,
    externalUrl: url,
    includeInStats: false,
    standingMode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    championGroupKey: null,
    championShare: null,
    remark: [
      names.map((name, index) => `${labels[index]}${name}`).join('，') + '。',
      result,
      year === 2009
        ? '山东泰山当届名称山东鲁能泰山（Shandong Luneng Taishan），关联现有同一球队；本届四队名次完整。'
        : '悉尼FC（Sydney FC）关联UID1300490，不是西悉尼流浪者；本届四队名次完整。',
      '四队友谊邀请赛；仅展示、不计冠军数、奖牌数和荣誉分，不自动关联球员。'
    ].join(' '),
    standings: names.flatMap((clubName, index) =>
      knownNames.has(clubName)
        ? [
            {
              placement: placements[index],
              clubName,
              remark: `${year}泛太平洋锦标赛${labels[index]}，仅展示、不计分。`
            }
          ]
        : []
    )
  }));
