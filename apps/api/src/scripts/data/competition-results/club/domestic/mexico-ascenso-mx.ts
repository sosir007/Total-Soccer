import type { CompetitionDataMetadata } from '../../../competition-metadata.js';
import {
  buildMexicoSecondTierData,
  mexicoSecondTierCycle,
  type MexicoSecondTierFinal
} from './mexico-second-tier-shared.js';

export const MEXICO_ASCENSO_MX_CODE = 'MEXICO_ASCENSO_MX';
export const MEXICO_ASCENSO_MX_URL = 'https://en.wikipedia.org/wiki/Ascenso_MX';
export const MEXICO_ASCENSO_MX_METADATA: CompetitionDataMetadata = {
  competitionCode: MEXICO_ASCENSO_MX_CODE,
  name: '墨西哥升甲联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-02',
  sources: [
    { label: 'Primera A、Liga de Ascenso和Ascenso MX沿革', url: MEXICO_ASCENSO_MX_URL },
    {
      label: '历届冠亚军与赛季链接',
      url: 'https://en.wikipedia.org/wiki/List_of_Mexican_football_champions#Ascenso_MX_champions'
    },
    {
      label: '2002-03赛季保留Invierno/Verano名称',
      url: 'https://en.wikipedia.org/wiki/2002%E2%80%9303_Primera_Divisi%C3%B3n_A_season'
    }
  ],
  notes: [
    '1994-95至2019 Apertura共49个已授冠届次，合并赛事更名前后历史；2020 Clausura取消无冠军，不生成荣誉。',
    '1996起拆短赛季；二级联赛2002-03仍保留Invierno 2002、Verano 2003名称，不直接套用顶级联赛的更名时间。',
    'Final de Ascenso是年度升级决赛，不额外生成第三个普通联赛冠军。',
    'Tigrillos UANL不是老虎一队；Cruz Azul Hidalgo不是蓝十字；Tapatío不是瓜达拉哈拉；Chivas Tijuana不是瓜达拉哈拉或Club Tijuana。',
    '塞拉亚竞技按用户已确认映射塞拉亚UID51008732并保留时名；仅关联库内俱乐部，不新建缺失实体。',
    '冠军按跨年周期完整授冠数分摊；通常两个短赛各0.5分，2019-20仅一个有效冠军不折半；亚军按国家系数后0.4分，次数不折减。'
  ]
};

const FINAL_ROWS: MexicoSecondTierFinal[] = [
  ['1994-95', '塞拉亚竞技', '帕丘卡'],
  ['1995-96', '帕丘卡', '埃莫西约公鸡'],
  ['1996 Invierno', '新莱昂自治大学老虎', '伊达尔戈竞技'],
  ['1997 Verano', '新莱昂自治大学老虎', '塔毛利帕斯大学走鹃'],
  ['1997 Invierno', '帕丘卡', '萨卡特卡斯皇家社会'],
  ['1998 Verano', '新莱昂自治大学小老虎', '萨卡特佩克'],
  ['1998 Invierno', '尤卡坦竞技', '蒂华纳山羊'],
  ['1999 Verano', '制革工人联盟', '蓝十字伊达尔戈'],
  ['1999 Invierno', '伊拉普阿托', '萨卡特佩克'],
  ['2000 Verano', '伊拉普阿托', '蓝十字伊达尔戈'],
  ['2000 Invierno', '阿瓜斯卡连特斯公鸡', '拉皮达德'],
  ['2001 Verano', '拉皮达德', '内萨公牛'],
  ['2001 Invierno', '韦拉克鲁斯', '圣路易斯'],
  ['2002 Verano', '圣路易斯', '新莱昂自治大学小老虎'],
  ['2002 Invierno', '伊拉普阿托', '拉皮达德'],
  ['2003 Verano', '莱昂', '塔帕蒂奥'],
  ['2003 Apertura', '锡纳罗亚多拉多斯', '华雷斯眼镜蛇'],
  ['2004 Clausura', '莱昂', '锡纳罗亚多拉多斯'],
  ['2004 Apertura', '圣路易斯', '墨西哥州竞技'],
  ['2005 Clausura', '克雷塔罗', '莱昂'],
  ['2005 Apertura', '普埃布拉', '蓝十字伊达尔戈'],
  ['2006 Clausura', '克雷塔罗', '华雷斯印第安人'],
  ['2006 Apertura', '普埃布拉', '萨拉曼卡'],
  ['2007 Clausura', '锡纳罗亚多拉多斯', '莱昂'],
  ['2007 Apertura', '华雷斯印第安人', '锡纳罗亚多拉多斯'],
  ['2008 Clausura', '莱昂', '锡纳罗亚多拉多斯'],
  ['2008 Apertura', '克雷塔罗', '伊拉普阿托'],
  ['2009 Clausura', '梅里达', '蒂华纳'],
  ['2009 Apertura', '内卡萨', '伊拉普阿托'],
  ['2010 Bicentenario', '内卡萨', '莱昂'],
  ['2010 Apertura', '蒂华纳', '韦拉克鲁斯'],
  ['2011 Clausura', '伊拉普阿托', '蒂华纳'],
  ['2011 Apertura', '塔毛利帕斯大学走鹃', '拉皮达德'],
  ['2012 Clausura', '莱昂', '普埃布拉自治大学狼'],
  ['2012 Apertura', '拉皮达德', '锡纳罗亚多拉多斯'],
  ['2013 Clausura', '内萨公牛', '内卡萨'],
  ['2013 Apertura', '瓜达拉哈拉大学', '内卡萨'],
  ['2014 Clausura', '特科斯学生', '塔毛利帕斯大学走鹃'],
  ['2014 Apertura', '内卡萨', '科拉斯'],
  ['2015 Clausura', '锡纳罗亚多拉多斯', '圣路易斯竞技'],
  ['2015 Apertura', '华雷斯', '亚特兰特'],
  ['2016 Clausura', '内卡萨', '萨卡特卡斯矿工'],
  ['2016 Apertura', '锡纳罗亚多拉多斯', '亚特兰特'],
  ['2017 Clausura', '普埃布拉自治大学狼', '华雷斯'],
  ['2017 Apertura', '瓦哈卡阿莱布里赫斯', '华雷斯'],
  ['2018 Clausura', '咖啡种植者', '瓜达拉哈拉大学'],
  ['2018 Apertura', '圣路易斯竞技', '锡纳罗亚多拉多斯'],
  ['2019 Clausura', '圣路易斯竞技', '锡纳罗亚多拉多斯'],
  ['2019 Apertura', '瓦哈卡阿莱布里赫斯', '萨卡特佩克']
];

const data = buildMexicoSecondTierData(
  MEXICO_ASCENSO_MX_CODE,
  FINAL_ROWS,
  (season) => {
    const cycle = mexicoSecondTierCycle(season);
    const start = Number(cycle.slice(0, 4));
    const [year, stage] = season.split(' ');
    const league =
      start < 2009 ? 'Primera_División_A' : start < 2012 ? 'Liga_de_Ascenso' : 'Ascenso_MX';
    const titleCycle = cycle === '1999-00' ? '1999–2000' : cycle.replace('-', '–');
    const anchor = !stage
      ? ''
      : season === '2019 Apertura'
        ? '#Torneo_Apertura'
        : `#${stage}_${year}`;
    return `https://en.wikipedia.org/wiki/${encodeURI(`${titleCycle}_${league}_season${anchor}`)}`;
  },
  { '2019 Apertura': '同周期2020 Clausura取消，未授冠军；本周期仅一个有效联赛冠军。' }
);
export const MEXICO_ASCENSO_MX_CLUBS = data.clubs;
export const MEXICO_ASCENSO_MX_PATCHES = data.patches;
