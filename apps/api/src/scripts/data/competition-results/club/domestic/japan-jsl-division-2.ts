import type { CompetitionDataMetadata } from '../../../competition-metadata.js';
import {
  buildJapanHistoricalPatches,
  historicalClubsFor,
  jslSourceFor,
  type JapanHistoricalRow
} from './japan-historical-shared.js';

export const JAPAN_JSL_DIVISION_2_CODE = 'JAPAN_JSL_DIVISION_2';
export const JAPAN_JSL_DIVISION_2_URL =
  'https://en.wikipedia.org/wiki/Japan_Soccer_League#Division_2';
export const JAPAN_JSL_DIVISION_2_METADATA: CompetitionDataMetadata = {
  competitionCode: JAPAN_JSL_DIVISION_2_CODE,
  name: '日本足球乙级联赛（JSL）',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-16',
  sources: [
    { label: 'JSL二级历史和前身对应关系', url: JAPAN_JSL_DIVISION_2_URL },
    {
      label: '日文总览及1972至1991-92每季最终榜，引用日本サッカーリーグ全史',
      url: 'https://ja.wikipedia.org/wiki/日本サッカーリーグ#JSL2部'
    },
    {
      label: '历史全国二级冠亚军辅助核对',
      url: 'https://en.wikipedia.org/wiki/List_of_winners_of_J2_League_and_predecessors'
    }
  ],
  notes: [
    '1972至1991-92共20季，按当时全国第二级联赛计分，与1992-1998旧JFL、1999起现代J2分别建档。',
    '按年度最终前三，1985、1986-87、1987-88、1988-89取后期上位联赛/年度名次，不取前期东区西区榜；升级附加赛不改写名次。',
    '1985二级上位联赛在1985年内完成，仍名1985；1986-87及1987-88日文早期名称为1986、1987，采用完整跨年赛季，不能将一级1985-86一律套用二级。',
    '只关联库内俱乐部；丰田汽车归名古屋，不归丰田自动织机；京都紫光历史队归京都不死鸟，不关联1993重建的同名队；洋马俱乐部/Yanmar Club不等同洋马一队。',
    'CLUB_DOMESTIC_LEVEL_2_LEAGUE，日本系数0.5后普通冠亚季军1/0.4/0.25分；库外名次保留备注，dataComplete=false，不新增球队、不自动关联球员奖杯。'
  ]
};

export const JAPAN_JSL_DIVISION_2_ROWS: JapanHistoricalRow[] = [
  ['1972', 'トヨタ自工', '田辺製薬', '甲府クラブ'],
  ['1973', '永大産業', '甲府クラブ', '読売クラブ'],
  ['1974', '読売クラブ', '富士通', '京都紫光クラブ'],
  ['1975', '田辺製薬', '読売クラブ', '富士通'],
  ['1976', '富士通', '読売クラブ', '田辺製薬'],
  ['1977', '読売クラブ', '日産自動車', '住友金属'],
  ['1978', '本田技研工業', '日産自動車', '甲府クラブ'],
  ['1979', '東芝堀川町', 'ヤマハ発動機', '富士通'],
  ['1980', '本田技研工業', '富士通', '東芝'],
  ['1981', '日本鋼管', '日産自動車', '東芝'],
  ['1982', 'ヤマハ発動機', '東芝', '住友金属'],
  ['1983', '日本鋼管', '住友金属', '東芝'],
  ['1984', '住友金属', '全日空横浜', '松下電器'],
  ['1985', '松下電器', 'マツダ', '東芝'],
  ['1986-87', '住友金属', 'トヨタ自動車', '田辺製薬'],
  ['1987-88', '全日空横浜', '松下電器', '東芝'],
  ['1988-89', '東芝', '日立製作所', '田辺製薬'],
  ['1989-90', '三菱重工', 'トヨタ自動車', 'マツダ'],
  ['1990-91', '日立製作所', 'マツダ', 'フジタ'],
  ['1991-92', 'フジタ', '住友金属', 'ヤンマー']
];
export const JAPAN_JSL_DIVISION_2_PATCHES = buildJapanHistoricalPatches({
  code: JAPAN_JSL_DIVISION_2_CODE,
  rows: JAPAN_JSL_DIVISION_2_ROWS,
  sourceFor: (season) => `${jslSourceFor(season)}#JSL2部`,
  quantityFor: (season) => (Number(season.slice(0, 4)) <= 1984 ? 10 : season === '1985' ? 12 : 16),
  notes: {
    '1985': '上位联赛最终前三为松下、马自达、东芝；不取前期分区前三。',
    '1986-87': '原日文二级届名1986，采用跨年名称；最终前三住友、丰田、田边，东芝仅为前期东区第一。',
    '1987-88': '原日文二级届名1987，采用跨年名称；全日空、松下、东芝为年度前三，日立最终第四。',
    '1988-89': '后期上位联赛前三为东芝、日立、田边，前期分区第一马自达不能记冠军。'
  }
});
export const JAPAN_JSL_DIVISION_2_CLUBS = historicalClubsFor(JAPAN_JSL_DIVISION_2_PATCHES);
