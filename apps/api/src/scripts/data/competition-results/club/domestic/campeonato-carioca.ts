import {
  CompetitionEditionStandingMode,
  CompetitionStandingPlacement as Placement
} from '@prisma/client';
import type { SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const CAMPEONATO_CARIOCA_CODE = 'CAMPEONATO_CARIOCA';
export const CAMPEONATO_CARIOCA_CHAMPIONS_URL = 'https://www.rsssf.org/tablesr/riochamp.html';
export const CAMPEONATO_CARIOCA_TABLES_URL = 'https://www.rsssf.org/tablesr/riohist.html';
export const CAMPEONATO_CARIOCA_CLUBS = [
  { uid: '322', name: '弗拉门戈' },
  { uid: '323', name: '弗鲁米嫩塞' },
  { uid: '339', name: '瓦斯科达伽马' },
  { uid: '316', name: '博塔弗戈' }
];
export const CAMPEONATO_CARIOCA_METADATA: CompetitionDataMetadata = {
  competitionCode: CAMPEONATO_CARIOCA_CODE,
  name: '里约热内卢州锦标赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: 'RSSSF历届冠军，更新至2006年', url: CAMPEONATO_CARIOCA_CHAMPIONS_URL },
    {
      label: 'RSSSF历史积分表1906-1996；阶段表不得代替整届排名',
      url: CAMPEONATO_CARIOCA_TABLES_URL
    },
    { label: '1991年决赛与赛季记录', url: 'https://www.rsssf.org/tablesr/rio91.html' },
    { label: '里约热内卢州足协', url: 'https://www.fferj.com.br/' }
  ],
  notes: [
    '1906年创办的里约州顶级联赛；分类沿用现有州联赛的国内二级联赛计分映射，并非巴西全国第二级联赛。',
    '本批覆盖1906-2006年库内四队已确认冠军及可确认的亚季军，2007年以后未补；库外球队不创建，缺失名次不由阶段积分表推定。',
    '四队冠军98条（弗拉门戈28、弗鲁米嫩塞30、瓦斯科22、博塔弗戈18），含1907共享冠军的两条记录；不是当前累计冠军数。',
    '1907弗鲁米嫩塞和博塔弗戈共享冠军，同届两条冠军各分摊一半分值，无亚军；1912、1924、1933-1936不同协会平行赛事分届保留，不套共享冠军折减。',
    '1979两届独立赛事按10队赛、18队赛分别标识，避免旧来源Extra名称歧义；不录瓜纳巴拉杯、里约杯等阶段奖杯，1925-1932非本冠军表口径的LMDT系列不混入。',
    '1928季军的旧表顺序与积分有疑点，1955、1961等季军及多阶段赛季未能确认的全年名次留空；1937未完成的FMD赛事不授予冠军。',
    '基础冠亚季分2/0.8/0.5，沿用巴西系数0.75，通常为1.50/0.60/0.375（展示约0.38）；不改共享计分规则，不自动关联任何球员。'
  ]
};
export const CAMPEONATO_CARIOCA_EXPECTED_COUNTS: Record<string, [number, number, number]> = {
  弗拉门戈: [28, 27, 9],
  弗鲁米嫩塞: [30, 18, 8],
  瓦斯科达伽马: [22, 16, 6],
  博塔弗戈: [18, 10, 16]
};

type Row = [number, string, string | null, string | null, string | null];
// Each row contains only whole-edition results; null preserves an unknown or out-of-scope place.
const ROWS: Row[] = [
  [1906, '1906', '弗鲁米嫩塞', null, null],
  [1907, '1907', '弗鲁米嫩塞', null, null],
  [1908, '1908', '弗鲁米嫩塞', '博塔弗戈', null],
  [1909, '1909', '弗鲁米嫩塞', '博塔弗戈', null],
  [1910, '1910', '博塔弗戈', '弗鲁米嫩塞', null],
  [1911, '1911', '弗鲁米嫩塞', null, null],
  [1912, '1912（LMSA）', null, '弗拉门戈', null],
  [1912, '1912（AFRJ）', '博塔弗戈', null, null],
  [1913, '1913', null, '弗拉门戈', '博塔弗戈'],
  [1914, '1914', '弗拉门戈', null, '博塔弗戈'],
  [1915, '1915', '弗拉门戈', '弗鲁米嫩塞', null],
  [1916, '1916', null, null, '博塔弗戈'],
  [1917, '1917', '弗鲁米嫩塞', null, '弗拉门戈'],
  [1918, '1918', '弗鲁米嫩塞', '博塔弗戈', null],
  [1919, '1919', '弗鲁米嫩塞', '弗拉门戈', '博塔弗戈'],
  [1920, '1920', '弗拉门戈', '弗鲁米嫩塞', null],
  [1921, '1921', '弗拉门戈', null, null],
  [1922, '1922', null, '弗拉门戈', '弗鲁米嫩塞'],
  [1923, '1923', '瓦斯科达伽马', '弗拉门戈', null],
  [1924, '1924（LMDT）', '瓦斯科达伽马', null, null],
  [1924, '1924（AMEA）', '弗鲁米嫩塞', '弗拉门戈', null],
  [1925, '1925', '弗拉门戈', '弗鲁米嫩塞', '瓦斯科达伽马'],
  [1926, '1926', null, '瓦斯科达伽马', '弗鲁米嫩塞'],
  [1927, '1927', '弗拉门戈', '弗鲁米嫩塞', null],
  [1928, '1928', null, '瓦斯科达伽马', null],
  [1929, '1929', '瓦斯科达伽马', null, null],
  [1930, '1930', '博塔弗戈', '瓦斯科达伽马', null],
  [1931, '1931', null, '瓦斯科达伽马', null],
  [1932, '1932', '博塔弗戈', '弗拉门戈', null],
  [1933, '1933（AMEA）', '博塔弗戈', null, null],
  [1933, '1933（LCF）', null, '弗鲁米嫩塞', '瓦斯科达伽马'],
  [1934, '1934（AMEA）', '博塔弗戈', null, null],
  [1934, '1934（LCF）', '瓦斯科达伽马', null, null],
  [1935, '1935（FMD）', '博塔弗戈', '瓦斯科达伽马', null],
  [1935, '1935（LCF）', null, '弗鲁米嫩塞', '弗拉门戈'],
  [1936, '1936（LCF）', '弗鲁米嫩塞', '弗拉门戈', null],
  [1936, '1936（FMD）', '瓦斯科达伽马', null, null],
  [1937, '1937', '弗鲁米嫩塞', '弗拉门戈', '瓦斯科达伽马'],
  [1938, '1938', '弗鲁米嫩塞', '弗拉门戈', '博塔弗戈'],
  [1939, '1939', '弗拉门戈', '博塔弗戈', null],
  [1940, '1940', '弗鲁米嫩塞', '弗拉门戈', '瓦斯科达伽马'],
  [1941, '1941', '弗鲁米嫩塞', '弗拉门戈', '博塔弗戈'],
  [1942, '1942', '弗拉门戈', '博塔弗戈', '弗鲁米嫩塞'],
  [1943, '1943', '弗拉门戈', '弗鲁米嫩塞', null],
  [1944, '1944', '弗拉门戈', '瓦斯科达伽马', '博塔弗戈'],
  [1945, '1945', '瓦斯科达伽马', '博塔弗戈', '弗拉门戈'],
  [1946, '1946', '弗鲁米嫩塞', '博塔弗戈', '弗拉门戈'],
  [1947, '1947', '瓦斯科达伽马', '博塔弗戈', null],
  [1948, '1948', '博塔弗戈', '瓦斯科达伽马', '弗拉门戈'],
  [1949, '1949', '瓦斯科达伽马', '弗鲁米嫩塞', '弗拉门戈'],
  [1950, '1950', '瓦斯科达伽马', null, null],
  [1951, '1951', '弗鲁米嫩塞', null, '博塔弗戈'],
  [1952, '1952', '瓦斯科达伽马', '弗拉门戈', '弗鲁米嫩塞'],
  [1953, '1953', '弗拉门戈', '弗鲁米嫩塞', '博塔弗戈'],
  [1954, '1954', '弗拉门戈', null, null],
  [1955, '1955', '弗拉门戈', null, null],
  [1956, '1956', '瓦斯科达伽马', '弗鲁米嫩塞', '博塔弗戈'],
  [1957, '1957', '博塔弗戈', '弗鲁米嫩塞', '弗拉门戈'],
  [1958, '1958', '瓦斯科达伽马', '弗拉门戈', '博塔弗戈'],
  [1959, '1959', '弗鲁米嫩塞', '博塔弗戈', null],
  [1960, '1960', null, '弗鲁米嫩塞', '博塔弗戈'],
  [1961, '1961', '博塔弗戈', '弗拉门戈', null],
  [1962, '1962', '博塔弗戈', '弗拉门戈', '弗鲁米嫩塞'],
  [1963, '1963', '弗拉门戈', '弗鲁米嫩塞', null],
  [1964, '1964', '弗鲁米嫩塞', null, '弗拉门戈'],
  [1965, '1965', '弗拉门戈', null, '博塔弗戈'],
  [1966, '1966', null, '弗拉门戈', '弗鲁米嫩塞'],
  [1967, '1967', '博塔弗戈', null, '弗鲁米嫩塞'],
  [1968, '1968', '博塔弗戈', '瓦斯科达伽马', '弗拉门戈'],
  [1969, '1969', '弗鲁米嫩塞', '弗拉门戈', '博塔弗戈'],
  [1970, '1970', '瓦斯科达伽马', '弗鲁米嫩塞', null],
  [1971, '1971', '弗鲁米嫩塞', '博塔弗戈', null],
  [1972, '1972', '弗拉门戈', '弗鲁米嫩塞', '瓦斯科达伽马'],
  [1973, '1973', '弗鲁米嫩塞', '弗拉门戈', null],
  [1974, '1974', '弗拉门戈', '瓦斯科达伽马', null],
  [1975, '1975', '弗鲁米嫩塞', null, null],
  [1976, '1976', '弗鲁米嫩塞', '瓦斯科达伽马', null],
  [1977, '1977', '瓦斯科达伽马', null, null],
  [1978, '1978', '弗拉门戈', null, null],
  [1979, '1979（10队赛）', '弗拉门戈', null, null],
  [1979, '1979（18队赛）', '弗拉门戈', '瓦斯科达伽马', '博塔弗戈'],
  [1980, '1980', '弗鲁米嫩塞', '瓦斯科达伽马', null],
  [1981, '1981', '弗拉门戈', '瓦斯科达伽马', null],
  [1982, '1982', '瓦斯科达伽马', '弗拉门戈', null],
  [1983, '1983', '弗鲁米嫩塞', '弗拉门戈', null],
  [1984, '1984', '弗鲁米嫩塞', '弗拉门戈', '瓦斯科达伽马'],
  [1985, '1985', '弗鲁米嫩塞', null, null],
  [1986, '1986', '弗拉门戈', '瓦斯科达伽马', null],
  [1987, '1987', '瓦斯科达伽马', '弗拉门戈', null],
  [1988, '1988', '瓦斯科达伽马', '弗拉门戈', null],
  [1989, '1989', '博塔弗戈', '弗拉门戈', null],
  [1990, '1990', '博塔弗戈', '瓦斯科达伽马', null],
  [1991, '1991', '弗拉门戈', '弗鲁米嫩塞', null],
  [1992, '1992', '瓦斯科达伽马', null, null],
  [1993, '1993', '瓦斯科达伽马', '弗鲁米嫩塞', null],
  [1994, '1994', '瓦斯科达伽马', '弗拉门戈', '弗鲁米嫩塞'],
  [1995, '1995', '弗鲁米嫩塞', '弗拉门戈', '博塔弗戈'],
  [1996, '1996', '弗拉门戈', '瓦斯科达伽马', null],
  [1997, '1997', '博塔弗戈', null, null],
  [1998, '1998', '瓦斯科达伽马', null, null],
  [1999, '1999', '弗拉门戈', null, null],
  [2000, '2000', '弗拉门戈', null, null],
  [2001, '2001', '弗拉门戈', null, null],
  [2002, '2002', '弗鲁米嫩塞', null, null],
  [2003, '2003', '瓦斯科达伽马', null, null],
  [2004, '2004', '弗拉门戈', null, null],
  [2005, '2005', '弗鲁米嫩塞', null, null],
  [2006, '2006', '博塔弗戈', null, null]
];
const placements = [Placement.CHAMPION, Placement.RUNNER_UP, Placement.THIRD_PLACE];
export const CAMPEONATO_CARIOCA_PATCHES: SeedCompetitionPatch[] = ROWS.map(
  ([year, name, champion, runnerUp, thirdPlace]) => ({
    competitionCode: CAMPEONATO_CARIOCA_CODE,
    name,
    year,
    season: String(year),
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: year === 1907 ? 'CAMPEONATO_CARIOCA_1907_SHARED' : null,
    championShare: year === 1907 ? 2 : null,
    externalUrl:
      year === 1991
        ? 'https://www.rsssf.org/tablesr/rio91.html'
        : year <= 1996
          ? CAMPEONATO_CARIOCA_TABLES_URL
          : CAMPEONATO_CARIOCA_CHAMPIONS_URL,
    remark:
      year === 1907
        ? '弗鲁米嫩塞、博塔弗戈共享冠军，无亚军；各保留一次冠军荣誉、分值各减半。'
        : name.includes('（')
          ? '保留协会或同年独立赛事标识；平行赛事不是同届共享冠军。库外和未核实名次留空。'
          : '依据RSSSF整届冠军、最终表或决赛记录，仅补库内四队可确认名次；未核实的阶段或年度名次留空。',
    standings: [
      ...[champion, runnerUp, thirdPlace].flatMap((clubName, i) =>
        clubName
          ? [
              {
                placement: placements[i],
                standingOrder: 0,
                clubName,
                remark:
                  '冠军来源：' +
                  CAMPEONATO_CARIOCA_CHAMPIONS_URL +
                  '；名次来源：' +
                  CAMPEONATO_CARIOCA_TABLES_URL
              }
            ]
          : []
      ),
      ...(year === 1907
        ? [
            {
              placement: Placement.CHAMPION,
              standingOrder: 1,
              clubName: '博塔弗戈',
              remark: '1907年共享冠军；不按旧表第二列误录亚军。' + CAMPEONATO_CARIOCA_CHAMPIONS_URL
            }
          ]
        : [])
    ]
  })
);
