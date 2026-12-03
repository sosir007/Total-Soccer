import type { CompetitionDataMetadata } from '../../../competition-metadata.js';
import {
  buildMexicoSecondTierData,
  mexicoSecondTierCycle,
  type MexicoSecondTierFinal
} from './mexico-second-tier-shared.js';

export const MEXICO_LIGA_EXPANSION_CODE = 'MEXICO_LIGA_EXPANSION';
export const MEXICO_LIGA_EXPANSION_URL = 'https://en.wikipedia.org/wiki/Liga_de_Expansi%C3%B3n_MX';
export const MEXICO_LIGA_EXPANSION_METADATA: CompetitionDataMetadata = {
  competitionCode: MEXICO_LIGA_EXPANSION_CODE,
  name: '墨西哥扩展联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-02',
  sources: [
    { label: '扩展联赛制度及冠军统计', url: MEXICO_LIGA_EXPANSION_URL },
    {
      label: '扩展联赛历届冠亚军',
      url: 'https://en.wikipedia.org/wiki/List_of_Mexican_football_champions#Liga_de_Expansi%C3%B3n_MX_champions'
    },
    {
      label: '2026-27开幕赛决赛莫雷利亚总比分5-4拉巴斯竞技',
      url: 'https://en.wikipedia.org/wiki/2026%E2%80%9327_Liga_de_Expansi%C3%B3n_MX_season#Torneo_Apertura'
    },
    {
      label: '莫雷利亚2024年收回历史品牌',
      url: 'https://www.espn.com.mx/futbol/mexico/nota/_/id/13773982/atletico-morelia-compra-marca-y-logo-monarcas-morelia-tv-azteca'
    }
  ],
  notes: [
    '2020 Guard1anes至2026 Apertura已完赛13届，作为墨西哥第二级别联赛独立建档，保留短赛季名称和链接。',
    '不将本联赛Campeón de Campeones追加为普通联赛冠军，也不混入顶级墨西哥冠军杯。',
    '只关联库内球队，塔帕蒂奥为瓜达拉哈拉二队不归一队；坦皮科马德罗/Jaiba Brava等缺失实体不新建。',
    '莫雷利亚按现有历史统一实体关联，不把其2020年取得的萨卡特佩克牌照反推为旧队荣誉继承。',
    '完整周期两个冠军各0.5分，亚军0.4分不折减。2026-27目前只有开幕赛完赛，按实际已授冠数暂不折半，闭幕赛完成后重算同周期两届。'
  ]
};

const FINAL_ROWS: MexicoSecondTierFinal[] = [
  ['2020 Guard1anes', '坦皮科马德罗', '亚特兰特'],
  ['2021 Guard1anes', '特帕蒂特兰', '莫雷利亚'],
  ['2021 Apertura', '亚特兰特', '坦皮科马德罗'],
  ['2022 Clausura', '莫雷利亚', '索诺拉野马'],
  ['2022 Apertura', '亚特兰特', '塞拉亚'],
  ['2023 Clausura', '塔帕蒂奥', '莫雷利亚'],
  ['2023 Apertura', '坎昆', '亚特兰特'],
  ['2024 Clausura', '亚特兰特', '瓜达拉哈拉大学'],
  ['2024 Apertura', '塔帕蒂奥', '塞拉亚'],
  ['2025 Clausura', '瓜达拉哈拉大学', '坦皮科马德罗'],
  ['2025 Apertura', '坦皮科马德罗', '伊拉普阿托'],
  ['2026 Clausura', '特帕蒂特兰', '坦皮科马德罗'],
  ['2026 Apertura', '莫雷利亚', '拉巴斯竞技']
];

const data = buildMexicoSecondTierData(
  MEXICO_LIGA_EXPANSION_CODE,
  FINAL_ROWS,
  (season) => {
    const [year, stage] = season.split(' ');
    const anchor = stage === 'Guard1anes' ? `Torneo_Guard1anes_${year}` : `Torneo_${stage}`;
    return `https://en.wikipedia.org/wiki/${encodeURI(`${mexicoSecondTierCycle(season).replace('-', '–')}_Liga_de_Expansión_MX_season#${anchor}`)}`;
  },
  { '2026 Apertura': '2026-27闭幕赛尚未完成，后续完成后需同步调整本周期冠军分摊。' }
);
export const MEXICO_LIGA_EXPANSION_CLUBS = data.clubs;
export const MEXICO_LIGA_EXPANSION_PATCHES = data.patches;
