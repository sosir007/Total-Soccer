import type { CompetitionDataMetadata } from '../../../competition-metadata.js';
import {
  buildJapanHistoricalPatches,
  historicalClubsFor,
  type JapanHistoricalRow
} from './japan-historical-shared.js';

export const JAPAN_JSL_CUP_CODE = 'JAPAN_JSL_CUP';
export const JAPAN_JSL_CUP_URL = 'https://en.wikipedia.org/wiki/JSL_Cup';
export const JAPAN_JSL_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: JAPAN_JSL_CUP_CODE,
  name: 'JSL联赛杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-16',
  sources: [
    { label: 'JSL杯沿革与决赛', url: JAPAN_JSL_CUP_URL },
    {
      label: '日文正式16届与1973特别杯、1981并列冠军',
      url: 'https://ja.wikipedia.org/wiki/JSLカップ'
    },
    {
      label: 'RSSSF历届决赛，明确1973为Special Cup',
      url: 'https://www.rsssf.org/tablesj/japleagcuphist.html'
    }
  ],
  notes: [
    '正式JSL联赛杯1976-1991共16届，面向JSL一二级俱乐部，独立于1992起现代日本联赛杯、天皇杯及超级杯。',
    '1973为前身特别杯，藤和与洋马共享冠军；本批只在赛事说明中保留，不计入正式16届、不生成荣誉。1974-1975未举办。',
    '1981三菱与东芝决赛4-4，共享冠军，无亚军；各计一次冠军，championShare=2，各分摊一半冠军分，双方对应浦和与札幌。',
    '日立1976冠军、1980亚军均归柏太阳神；1980日本钢管和1987日本钢管冠军、1976永大及1991本田亚军为库外结果，保留备注。',
    'CLUB_DOMESTIC_LEVEL_2_CUP、FINAL_ONLY，日本系数0.5后普通冠军1分、亚军0.5分；1981共享冠军每队0.5分。不推定季殿军，不新增球队、不自动给球员关联奖杯。各届总参赛队数未逐年核全，暂留空，dataComplete=false。'
  ]
};
export const JAPAN_JSL_CUP_ROWS: JapanHistoricalRow[] = [
  ['1976', '日立製作所', '永大産業'],
  ['1977', '古河電工', 'ヤンマー'],
  ['1978', '三菱重工', 'フジタ工業'],
  ['1979', '読売クラブ', '古河電工'],
  ['1980', '日本鋼管', '日立製作所'],
  ['1981', '三菱重工|東芝', ''],
  ['1982', '古河電工', 'ヤンマー'],
  ['1983', 'ヤンマー', '日産自動車'],
  ['1984', 'ヤンマー', '東芝'],
  ['1985', '読売クラブ', '日産自動車'],
  ['1986', '古河電工', '日産自動車'],
  ['1987', '日本鋼管', '住友金属'],
  ['1988', '日産自動車', '東芝'],
  ['1989', '日産自動車', 'ヤマハ'],
  ['1990', '日産自動車', '古河電工'],
  ['1991', '読売クラブ', '本田技研工業']
];
export const JAPAN_JSL_CUP_PATCHES = buildJapanHistoricalPatches({
  code: JAPAN_JSL_CUP_CODE,
  rows: JAPAN_JSL_CUP_ROWS,
  cup: true,
  sourceFor: () => 'https://www.rsssf.org/tablesj/japleagcuphist.html',
  notes: {
    '1980': '决赛日本钢管3-1日立，柏太阳神应记亚军。',
    '1981': '决赛4-4，三菱与东芝共享冠军，无亚军；两队各一次冠军，冠军分各分摊1/2。'
  }
});
export const JAPAN_JSL_CUP_CLUBS = historicalClubsFor(JAPAN_JSL_CUP_PATCHES);
