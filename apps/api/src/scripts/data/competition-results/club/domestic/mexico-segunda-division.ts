import type { CompetitionDataMetadata } from '../../../competition-metadata.js';
import {
  buildMexicoSecondTierData,
  type MexicoSecondTierFinal
} from './mexico-second-tier-shared.js';

export const MEXICO_SEGUNDA_DIVISION_CODE = 'MEXICO_SEGUNDA_DIVISION';
export const MEXICO_SEGUNDA_DIVISION_URL =
  'https://en.wikipedia.org/wiki/Liga_Premier_de_M%C3%A9xico';
export const MEXICO_SEGUNDA_DIVISION_METADATA: CompetitionDataMetadata = {
  competitionCode: MEXICO_SEGUNDA_DIVISION_CODE,
  name: '墨西哥足球乙级联赛（旧墨乙）',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-02',
  sources: [
    { label: 'Segunda División的级别沿革', url: MEXICO_SEGUNDA_DIVISION_URL },
    {
      label: '1950-1994第二级别历届冠亚军',
      url: 'https://en.wikipedia.org/wiki/List_of_Mexican_football_champions#Second_level_(1950%E2%80%931994)'
    },
    { label: 'RSSSF：1970特别赛及升级附加赛', url: 'https://www.rsssf.org/tablesm/mex70.html' },
    { label: '莫雷利亚沿革及历史荣誉', url: 'https://en.wikipedia.org/wiki/Atl%C3%A9tico_Morelia' },
    {
      label: '莫雷利亚2024年收回历史品牌',
      url: 'https://www.espn.com.mx/futbol/mexico/nota/_/id/13773982/atletico-morelia-compra-marca-y-logo-monarcas-morelia-tv-azteca'
    }
  ],
  notes: [
    '只收1950-51至1993-94作为第二级别的45届；1994年后降为第三级别的同名赛事不纳入。停办状态仅指此二级历史阶段结束。',
    '仅关联库内球队的冠亚军；不新建缺失球队，不把同城、二队、牌照交易自动视为荣誉继承。',
    '1970 México联赛冠军为制革工人联盟，亚军普埃布拉；普埃布拉赢得的升级附加赛不另计联赛冠军，与1969-70构成两冠周期。',
    '沿用国内二级联赛和墨西哥系数0.5：单冠1分、两冠周期每冠0.5分，亚军0.4分不折减；次数保持实际次数。',
    '莫雷利亚沿用库内统一历史实体，不继承迁址前萨卡特佩克荣誉；塞拉亚1957-58关联现有塞拉亚，塞拉亚理工学院不是同一球队。'
  ]
};

const FINAL_ROWS: MexicoSecondTierFinal[] = [
  ['1950-51', '萨卡特佩克', '萨莫拉'],
  ['1951-52', '拉皮达德', '圣塞巴斯蒂安'],
  ['1952-53', '托卢卡体育', '韦拉克鲁斯'],
  ['1953-54', '伊拉普阿托', '圣塞巴斯蒂安'],
  ['1954-55', '阿特拉斯', '夸乌特拉'],
  ['1955-56', '蒙特雷', '拉皮达德'],
  ['1956-57', '萨莫拉', '莫雷利亚'],
  ['1957-58', '塞拉亚', '蒙特雷'],
  ['1958-59', '坦皮科', '蒙特雷'],
  ['1959-60', '蒙特雷', '马德罗城'],
  ['1960-61', '国民', '波萨里卡'],
  ['1961-62', '墨西哥美洲狮', '马德罗城'],
  ['1962-63', '萨卡特佩克', '马德罗城'],
  ['1963-64', '蓝十字', '波萨里卡'],
  ['1964-65', '马德罗城', '波萨里卡'],
  ['1965-66', '新莱昂', '坦皮科'],
  ['1966-67', '帕丘卡', '拉古纳'],
  ['1967-68', '拉古纳', '萨卡特佩克'],
  ['1968-69', '托雷翁', '萨卡特佩克'],
  ['1969-70', '萨卡特佩克', '新莱昂'],
  ['1970 México', '制革工人联盟', '普埃布拉'],
  ['1970-71', '圣路易斯', '萨莫拉'],
  ['1971-72', '阿特拉斯', '新莱昂自治大学老虎'],
  ['1972-73', '马德罗城', '伊拉普阿托'],
  ['1973-74', '新莱昂自治大学老虎', '瓜达拉哈拉大学'],
  ['1974-75', '特科斯', '伊拉普阿托'],
  ['1975-76', '圣路易斯', '塞拉亚理工学院'],
  ['1976-77', '亚特兰特', '克雷塔罗'],
  ['1977-78', '萨卡特佩克', '伊拉普阿托'],
  ['1978-79', '阿特拉斯', '夸乌特拉'],
  ['1979-80', '农民竞技', '灰熊'],
  ['1980-81', '莫雷利亚', '塔帕蒂奥'],
  ['1981-82', '瓦斯特佩克', '特皮克'],
  ['1982-83', '制革工人联盟', '萨莫拉'],
  ['1983-84', '萨卡特佩克', '哈利斯科'],
  ['1984-85', '伊拉普阿托', '帕丘卡'],
  ['1985-86', '克雷塔罗眼镜蛇', '帕丘卡'],
  ['1986-87', '塔毛利帕斯大学走鹃', '克雷塔罗自治大学白公鸡'],
  ['1987-88', '华雷斯眼镜蛇', '莱昂'],
  ['1988-89', '内萨小马', '尤卡坦竞技'],
  ['1989-90', '莱昂', '蒂华纳国际'],
  ['1990-91', '亚特兰特', '帕丘卡'],
  ['1991-92', '帕丘卡', '萨卡特佩克'],
  ['1992-93', '内萨理工大学公牛', '坦皮科马德罗'],
  ['1993-94', '坦皮科马德罗', '伊拉普阿托']
];

const data = buildMexicoSecondTierData(
  MEXICO_SEGUNDA_DIVISION_CODE,
  FINAL_ROWS,
  (season) => {
    const title = season === '1970 México' ? '1970' : season.replace('-', '–');
    return `https://en.wikipedia.org/wiki/${encodeURI(`${title}_Mexican_Segunda_División_season`)}`;
  },
  { '1970 México': '特别锦标赛；普埃布拉后来赢得升级附加赛，不替代本届联赛冠军。' }
);
export const MEXICO_SEGUNDA_DIVISION_CLUBS = data.clubs;
export const MEXICO_SEGUNDA_DIVISION_PATCHES = data.patches;
