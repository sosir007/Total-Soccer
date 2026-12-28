import {
  TURKISH_ADDITIONAL_CLUB_SEEDS,
  resolveTurkishClubName
} from '../../../turkish-club-seeds.js';
import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const TURKEY_CUP_CODE = 'TURKEY_CUP';
export const TURKEY_CUP_URL = 'https://en.wikipedia.org/wiki/Turkish_Cup';

export const TURKEY_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: TURKEY_CUP_CODE,
  name: '土耳其杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '土耳其杯沿革、历届决赛及球队汇总', url: TURKEY_CUP_URL },
    {
      label: 'RSSSF：64届决赛、冠军及亚军次数，含逐届详情链接',
      url: 'https://www.rsssf.org/tablest/turkcuphist.html'
    },
    {
      label: 'RSSSF：早期决赛及1966-67掷硬币决胜说明',
      url: 'https://www.rsssf.org/tablest/turkcuphistfull.html'
    }
  ],
  notes: [
    '1962-63至2025-26共64届，历史名称Federasyon Kupası（1980-81至1991-92）、Fortis Türkiye Kupası、Ziraat Türkiye Kupası及其他冠名统一建档，与1956-57、1957-58独立的Federation Cup不混同；超级杯与联赛亦独立。2026-27未完赛不预录。',
    '本批关联库内球队64冠64亚0季共128条；保留原有球队记录，补录用户指定球队，库外名次留空，不自动关联球员。',
    '国内一级杯赛CLUB_DOMESTIC_LEVEL_1_CUP、FINAL_ONLY仅冠亚军；基础3/1.5乘土耳其默认国家系数0.5后为1.5/0.75分。不推定季殿军，不把两名半决赛负者记作季军，无频率、规模或冠军分摊。两回合、加时、点球、弃赛判胜及掷硬币决胜各只算一届。',
    '2010-11亚军来源时名İstanbul BB SK对应现有伊斯坦布尔巴萨克赛尔UID130343，不另建实体；2016-17、2022-23亚军同队。',
    '维基早期表格存在说明错位：1965-66实际为加拉塔萨雷1-0贝西克塔斯；阿尔泰掷硬币击败哥兹泰佩属于1966-67，按RSSSF交叉核对，不照抄错位说明。',
    '1963-64阿尔泰未参加第二回合，加拉塔萨雷获判3-0，仍记录正式冠亚军；2025-26特拉布宗体育2-1科尼亚体育，第十次夺冠。赛季归结束年，每届附RSSSF逐届外链。',
    '参赛数未逐届核实留空，不将现行164队套用到历史届次。开塞利体育与开塞利埃尔吉耶斯体育分别保留，阿达纳德米尔体育不映射阿达纳体育。'
  ]
};

export const TURKEY_CUP_CLUBS: SeedClub[] = [
  { uid: '1871', name: '加拉塔萨雷' },
  { uid: '1866', name: '贝西克塔斯' },
  { uid: '1879', name: '特拉布宗体育' },
  { uid: '1870', name: '费内巴切' },
  { uid: '130343', name: '伊斯坦布尔巴萨克赛尔' },
  ...TURKISH_ADDITIONAL_CLUB_SEEDS.map(({ uid, name }) => ({ uid, name }))
];

const FINAL_ROWS: Array<[season: string, champion: string, runnerUp: string]> = [
  ['1962-63', '加拉塔萨雷', '费内巴切'],
  ['1963-64', '加拉塔萨雷', '阿尔泰'],
  ['1964-65', '加拉塔萨雷', '费内巴切'],
  ['1965-66', '加拉塔萨雷', '贝西克塔斯'],
  ['1966-67', '阿尔泰', '哥兹泰佩'],
  ['1967-68', '费内巴切', '阿尔泰'],
  ['1968-69', '哥兹泰佩', '加拉塔萨雷'],
  ['1969-70', '哥兹泰佩', '埃斯基谢希尔体育'],
  ['1970-71', '埃斯基谢希尔体育', '布尔萨体育'],
  ['1971-72', '安卡拉古库', '阿尔泰'],
  ['1972-73', '加拉塔萨雷', '安卡拉古库'],
  ['1973-74', '费内巴切', '布尔萨体育'],
  ['1974-75', '贝西克塔斯', '特拉布宗体育'],
  ['1975-76', '加拉塔萨雷', '特拉布宗体育'],
  ['1976-77', '特拉布宗体育', '贝西克塔斯'],
  ['1977-78', '特拉布宗体育', '阿达纳德米尔体育'],
  ['1978-79', '费内巴切', '阿尔泰'],
  ['1979-80', '阿尔泰', '加拉塔萨雷'],
  ['1980-81', '安卡拉古库', '博卢体育'],
  ['1981-82', '加拉塔萨雷', '安卡拉古库'],
  ['1982-83', '费内巴切', '梅尔辛伊德曼尤尔杜'],
  ['1983-84', '特拉布宗体育', '贝西克塔斯'],
  ['1984-85', '加拉塔萨雷', '特拉布宗体育'],
  ['1985-86', '布尔萨体育', '阿尔泰'],
  ['1986-87', '青年联合', '埃斯基谢希尔体育'],
  ['1987-88', '萨卡里亚体育', '萨姆松体育'],
  ['1988-89', '贝西克塔斯', '费内巴切'],
  ['1989-90', '贝西克塔斯', '特拉布宗体育'],
  ['1990-91', '加拉塔萨雷', '安卡拉古库'],
  ['1991-92', '特拉布宗体育', '布尔萨体育'],
  ['1992-93', '加拉塔萨雷', '贝西克塔斯'],
  ['1993-94', '贝西克塔斯', '加拉塔萨雷'],
  ['1994-95', '特拉布宗体育', '加拉塔萨雷'],
  ['1995-96', '加拉塔萨雷', '费内巴切'],
  ['1996-97', '科贾埃利体育', '特拉布宗体育'],
  ['1997-98', '贝西克塔斯', '加拉塔萨雷'],
  ['1998-99', '加拉塔萨雷', '贝西克塔斯'],
  ['1999-2000', '加拉塔萨雷', '安塔利亚体育'],
  ['2000-01', '青年联合', '费内巴切'],
  ['2001-02', '科贾埃利体育', '贝西克塔斯'],
  ['2002-03', '特拉布宗体育', '青年联合'],
  ['2003-04', '特拉布宗体育', '青年联合'],
  ['2004-05', '加拉塔萨雷', '费内巴切'],
  ['2005-06', '贝西克塔斯', '费内巴切'],
  ['2006-07', '贝西克塔斯', '开塞利埃尔吉耶斯体育'],
  ['2007-08', '开塞利体育', '青年联合'],
  ['2008-09', '贝西克塔斯', '费内巴切'],
  ['2009-10', '特拉布宗体育', '费内巴切'],
  ['2010-11', '贝西克塔斯', 'İstanbul BB SK'],
  ['2011-12', '费内巴切', '布尔萨体育'],
  ['2012-13', '费内巴切', '特拉布宗体育'],
  ['2013-14', '加拉塔萨雷', '埃斯基谢希尔体育'],
  ['2014-15', '加拉塔萨雷', '布尔萨体育'],
  ['2015-16', '加拉塔萨雷', '费内巴切'],
  ['2016-17', '科尼亚体育', '伊斯坦布尔巴萨克赛尔'],
  ['2017-18', '阿克希萨尔体育', '费内巴切'],
  ['2018-19', '加拉塔萨雷', '阿克希萨尔体育'],
  ['2019-20', '特拉布宗体育', '阿拉尼亚体育'],
  ['2020-21', '贝西克塔斯', '安塔利亚体育'],
  ['2021-22', '锡瓦斯体育', '开塞利体育'],
  ['2022-23', '费内巴切', '伊斯坦布尔巴萨克赛尔'],
  ['2023-24', '贝西克塔斯', '特拉布宗体育'],
  ['2024-25', '加拉塔萨雷', '特拉布宗体育'],
  ['2025-26', '特拉布宗体育', '科尼亚体育']
];

const existingNames = new Set(TURKEY_CUP_CLUBS.map((club) => club.name));
const historicalNames: Record<string, string> = { 'İstanbul BB SK': '伊斯坦布尔巴萨克赛尔' };

function seasonUrl(year: number) {
  const suffix = String(year).slice(-2);
  if (year <= 1987) return `https://www.rsssf.org/tablest/turkcuphistfull.html#${suffix}`;
  if (year <= 1996) return `https://www.rsssf.org/tablest/tur${suffix}.html`;
  if (year <= 2009) return `https://www.rsssf.org/tablest/turkcup${suffix}.html`;
  return `https://www.rsssf.org/tablest/tur${year}.html#kupasi`;
}

export const TURKEY_CUP_PATCHES: SeedCompetitionPatch[] = FINAL_ROWS.map(
  ([season, champion, runnerUp]) => {
    const names = [champion, runnerUp];
    const clubNames = names.map((name) =>
      resolveTurkishClubName(historicalNames[name] ?? name, Number(season.slice(0, 4)) + 1)
    );
    const labels = ['冠军', '亚军'];
    const placements = [
      CompetitionStandingPlacement.CHAMPION,
      CompetitionStandingPlacement.RUNNER_UP
    ];
    const year = Number(season.slice(0, 4)) + 1;
    const missing = clubNames.flatMap((name, index) =>
      existingNames.has(name) ? [] : [`${labels[index]}${name}`]
    );
    return {
      competitionCode: TURKEY_CUP_CODE,
      name: season,
      season,
      year,
      quantity: null,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championShare: null,
      championGroupKey: null,
      externalUrl: seasonUrl(year),
      remark: [
        clubNames
          .map(
            (name, index) =>
              `${labels[index]}${name}${names[index] !== name ? `（时名${names[index]}）` : ''}`
          )
          .join('，') + '。',
        missing.length ? `库外名次留空：${missing.join('、')}。` : null,
        season === '1963-64'
          ? '首回合0-0，阿尔泰未参加次回合，加拉塔萨雷获判3-0，保留正式冠亚军。'
          : null,
        season === '1965-66'
          ? '决赛加拉塔萨雷1-0贝西克塔斯；维基掷硬币说明错位，不用于本届。'
          : null,
        season === '1966-67'
          ? '决赛2-2，阿尔泰掷硬币获胜；采用RSSSF结果，不沿用维基错位说明。'
          : null,
        season === '2010-11'
          ? '决赛2-2，贝西克塔斯点球4-3获胜；İstanbul BB SK对应现有伊斯坦布尔巴萨克赛尔，不另建俱乐部。'
          : null,
        season === '2025-26' ? '决赛特拉布宗体育2-1科尼亚体育，特拉布宗体育第十次夺冠。' : null
      ]
        .filter(Boolean)
        .join(' '),
      standings: clubNames.flatMap((clubName, index) =>
        existingNames.has(clubName)
          ? [
              {
                placement: placements[index],
                clubName,
                remark:
                  names[index] !== clubName
                    ? names[index] === 'İstanbul BB SK'
                      ? `来源时名：${names[index]}，对应现有俱乐部UID130343。`
                      : `来源队名：${names[index]}。`
                    : null
              }
            ]
          : []
      )
    };
  }
);
