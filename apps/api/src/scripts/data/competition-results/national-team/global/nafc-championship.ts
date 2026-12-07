import { CompetitionEditionStandingMode } from '@prisma/client';
import type { TopThreeCompetitionResult } from '../../../../helpers/competition-results.js';
import { pickSeedCountries } from '../../../../helpers/seed-data.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const NAFC_CHAMPIONSHIP_METADATA: CompetitionDataMetadata = {
  competitionCode: 'NAFC_CHAMPIONSHIP',
  name: '北美足球锦标赛',
  dataKind: 'competition-results',
  target: 'national-team',
  scope: 'custom',
  sources: [
    {
      label: 'North American Football Confederation - NAFC Championship',
      url: 'https://en.wikipedia.org/wiki/North_American_Football_Confederation#NAFC_Championship',
      remark: '用于核对旧北美足联主办性质及1947、1949两届最终名次。'
    },
    {
      label: 'NAFC, CCCF and CONCACAF Championships - RSSSF',
      url: 'https://www.rsssf.org/tablesc/cccf-concacaf.html',
      remark: '历史总表单列NAFC两届、1990-91北美赛事及金杯赛，冠军统计分别维护。'
    },
    {
      label: 'North American Championship 1947 (Cuba) - RSSSF',
      url: 'https://www.rsssf.org/tablesn/north-am-champ47.html',
      remark: '逐场结果与最终积分榜；原计划双循环，NAFC结束赛事并正式宣布墨西哥夺冠。'
    },
    {
      label: 'North American Championship 1949 (Mexico) - RSSSF',
      url: 'https://www.rsssf.org/tablesn/north-am-champ49.html',
      remark: '逐场结果与最终积分榜；本届同时作为1950年世界杯预选赛。'
    }
  ],
  lastVerifiedAt: '2026-12-04',
  notes: [
    '旧北美足联NAFC主办的成年男子国家队区域锦标赛，仅录1947、1949两届，与金杯赛及1990、1991北美国家杯独立。',
    '两届均只有墨西哥、古巴、美国三队参加，按最终循环积分榜录入冠亚季军，不虚构三四名赛、殿军或加拿大名次。',
    '按国家队其他二级杯赛计分，冠军2分、亚军1分、季军0.6分，质量系数1，不额外折算频率或规模。',
    '1949兼作世界杯预选赛，保留已授予的锦标赛荣誉，但不将出线资格另记奖杯。',
    '停办赛事只登记，不纳入固定追更；三支国家队均已在库，不自动关联球员奖杯。'
  ]
};

export const REQUIRED_COUNTRIES = pickSeedCountries(['墨西哥', '古巴', '美国']);

export const NAFC_CHAMPIONSHIP_RESULTS: TopThreeCompetitionResult[] = [
  {
    name: '1947年',
    year: 1947,
    host: '古巴',
    quantity: 3,
    mode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    champion: '墨西哥',
    runnerUp: '古巴',
    thirdPlace: '美国',
    externalUrl: 'https://en.wikipedia.org/wiki/1947_NAFC_Championship',
    remark:
      '旧北美足联NAFC首届锦标赛，古巴哈瓦那举行，三队循环赛最终积分墨西哥4、古巴2、美国0。原计划双循环，1947年7月22日NAFC决定结束赛事并宣布墨西哥夺冠；保留正式授予的冠军及最终名次。'
  },
  {
    name: '1949年',
    year: 1949,
    host: '墨西哥',
    quantity: 3,
    mode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    champion: '墨西哥',
    runnerUp: '美国',
    thirdPlace: '古巴',
    externalUrl: 'https://en.wikipedia.org/wiki/1949_NAFC_Championship',
    remark:
      '旧北美足联NAFC第二届锦标赛，三队双循环最终积分墨西哥8、美国3、古巴1。同时作为1950年世界杯预选赛，墨西哥和美国出线；本项只记录锦标赛荣誉，不另计出线奖杯。'
  }
];
