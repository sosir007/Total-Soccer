import type { SeedClub } from '../helpers/competition-seed.js';

export type ChileBosniaClubSeed = SeedClub & {
  uid: string;
  countryName: string;
  confederationCode: string;
  oldUid?: string;
  importKey?: string;
  sourceNames: string[];
};

const chile: Omit<ChileBosniaClubSeed, 'countryName' | 'confederationCode'>[] = [
  {
    uid: '130778',
    oldUid: '9000000005',
    name: '奥达克斯意大利人',
    englishName: 'Audax Italiano',
    sourceNames: ['Audax Italiano'],
    alias: '意大利人竞技',
    externalUrl: 'https://en.wikipedia.org/wiki/Audax_Italiano'
  },
  {
    uid: '130797',
    oldUid: '9000000006',
    name: '麦哲伦',
    englishName: 'Deportes Magallanes',
    sourceNames: ['Magallanes'],
    externalUrl: 'https://en.wikipedia.org/wiki/Deportes_Magallanes'
  },
  {
    uid: '130782',
    oldUid: '9000000007',
    name: '比尼亚德尔马埃弗顿',
    englishName: 'Everton de Viña del Mar',
    sourceNames: ['Everton'],
    alias: '埃弗顿（智利）',
    externalUrl: 'https://en.wikipedia.org/wiki/Everton_de_Vi%C3%B1a_del_Mar'
  },
  {
    uid: '120921',
    oldUid: '9000000008',
    name: '圣地亚哥流浪者',
    englishName: 'Santiago Wanderers',
    sourceNames: ['Santiago Wanderers'],
    externalUrl: 'https://en.wikipedia.org/wiki/Santiago_Wanderers'
  },
  {
    uid: '104362',
    oldUid: '9000000009',
    name: '瓦奇巴托',
    englishName: 'Huachipato',
    sourceNames: ['Huachipato'],
    externalUrl: 'https://en.wikipedia.org/wiki/Huachipato_FC'
  },
  {
    uid: '130780',
    oldUid: '9000000010',
    name: '巴勒斯坦人',
    englishName: 'Palestino',
    sourceNames: ['Palestino'],
    alias: '帕莱斯蒂诺',
    externalUrl: 'https://en.wikipedia.org/wiki/Club_Deportivo_Palestino'
  },
  {
    uid: '130795',
    name: '科布雷萨尔',
    englishName: 'Cobresal',
    sourceNames: ['Cobresal'],
    externalUrl: 'https://en.wikipedia.org/wiki/C.D._Cobresal'
  },
  {
    uid: '400',
    name: '奥希金斯',
    englishName: "O'Higgins",
    sourceNames: ["O'Higgins"],
    externalUrl: 'https://en.wikipedia.org/wiki/O%27Higgins_F.C.',
    remark:
      '1955年由O’Higgins Braden与América合并成立，1954年O’Higgins Braden的乙级冠军不直接转记本队。'
  },
  {
    uid: '120924',
    name: '科金博联合',
    englishName: 'Coquimbo Unido',
    sourceNames: ['Coquimbo Unido'],
    externalUrl: 'https://en.wikipedia.org/wiki/Coquimbo_Unido'
  },
  {
    uid: '130779',
    oldUid: '9000000011',
    importKey: 'manual-club:santiago-morning',
    name: '圣地亚哥早晨',
    englishName: 'Santiago Morning',
    sourceNames: ['Santiago Morning'],
    externalUrl: 'https://en.wikipedia.org/wiki/Santiago_Morning',
    remark:
      '用户指定UID130779替换原临时UID9000000011，保留原实体。1936年由Santiago FC与Morning Star合并形成，不与圣地亚哥流浪者混同。'
  },
  {
    uid: '130784',
    name: '圣费利佩联合',
    englishName: 'Unión San Felipe',
    sourceNames: ['Unión San Felipe'],
    externalUrl: 'https://en.wikipedia.org/wiki/Uni%C3%B3n_San_Felipe'
  },
  {
    uid: '104363',
    name: '特木科',
    englishName: 'Deportes Temuco',
    sourceNames: ['Deportes Temuco', 'Green Cross-Temuco'],
    formerName: '绿十字',
    alias: '绿十字特木科、Green Cross-Temuco',
    externalUrl: 'https://en.wikipedia.org/wiki/Deportes_Temuco',
    remark:
      '1960年成立，1965年与圣地亚哥旧绿十字合并，曾称Green Cross-Temuco。用户提供“绿十字”保留为历史检索曾用名；不将合并前旧绿十字1945甲级冠军、1959乙级亚军及1960/1963乙级冠军直接转记本队。来源：https://en.wikipedia.org/wiki/Deportes_Temuco 及 https://en.wikipedia.org/wiki/Club_de_Deportes_Green_Cross 。'
  },
  {
    uid: '130796',
    name: '拉塞雷纳',
    englishName: 'Deportes La Serena',
    sourceNames: ['Deportes La Serena', 'La Serena'],
    externalUrl: 'https://en.wikipedia.org/wiki/Deportes_La_Serena'
  },
  {
    uid: '130789',
    name: '康塞普西翁大学',
    englishName: 'Universidad de Concepción',
    sourceNames: ['Universidad de Concepción'],
    externalUrl: 'https://en.wikipedia.org/wiki/C.D._Universidad_de_Concepci%C3%B3n'
  },
  {
    uid: '130787',
    name: '伊基克',
    englishName: 'Deportes Iquique',
    sourceNames: ['Deportes Iquique', 'Municipal Iquique'],
    alias: '伊基克体育',
    externalUrl: 'https://en.wikipedia.org/wiki/Deportes_Iquique'
  },
  {
    uid: '130798',
    name: '努布伦斯',
    englishName: 'Ñublense',
    sourceNames: ['Ñublense'],
    externalUrl: 'https://en.wikipedia.org/wiki/%C3%91ublense'
  },
  {
    uid: '75034130',
    name: '利马切',
    englishName: 'Deportes Limache',
    sourceNames: ['Deportes Limache'],
    alias: '利马切体育',
    externalUrl: 'https://en.wikipedia.org/wiki/Deportes_Limache'
  },
  {
    uid: '130788',
    name: '塔尔卡流浪者',
    englishName: 'Rangers de Talca',
    sourceNames: ['Rangers'],
    externalUrl: 'https://en.wikipedia.org/wiki/Rangers_de_Talca'
  }
];

const bosnia: Omit<ChileBosniaClubSeed, 'countryName' | 'confederationCode'>[] = [
  {
    uid: '650047',
    name: '莫斯塔尔日林斯基',
    englishName: 'HŠK Zrinjski Mostar',
    sourceNames: ['Zrinjski', 'Zrinjski Mostar'],
    externalUrl: 'https://en.wikipedia.org/wiki/H%C5%A0K_Zrinjski_Mostar'
  },
  {
    uid: '8401073',
    name: '巴尼亚卢卡战士',
    englishName: 'FK Borac Banja Luka',
    sourceNames: ['Borac', 'Borac Banja Luka', 'Borac (Banja Luka)', 'FK Borac (Banja Luka)'],
    externalUrl: 'https://en.wikipedia.org/wiki/FK_Borac_Banja_Luka'
  },
  {
    uid: '1300143',
    name: '泽尼察钢铁',
    englishName: 'NK Čelik Zenica',
    sourceNames: ['Čelik', 'Čelik Zenica', 'NK Čelik (Zenica)', '切利克泽尼察'],
    alias: '泽尼察切利克、塞里克、切利克泽尼察',
    externalUrl: 'https://en.wikipedia.org/wiki/NK_%C4%8Celik_Zenica'
  },
  {
    uid: '652649',
    name: '希罗基布里耶格',
    englishName: 'NK Široki Brijeg',
    sourceNames: ['Široki Brijeg'],
    externalUrl: 'https://en.wikipedia.org/wiki/NK_%C5%A0iroki_Brijeg'
  },
  {
    uid: '5742023',
    name: '布罗特尼奥',
    englishName: 'HNK Brotnjo',
    sourceNames: ['Brotnjo', 'Brotnjo Čitluk', 'Brotnjo (Čitluk)'],
    alias: '奇特卢克布罗特尼奥',
    externalUrl: 'https://en.wikipedia.org/wiki/HNK_Brotnjo'
  },
  {
    uid: '5747925',
    name: '莱奥塔尔',
    englishName: 'FK Leotar',
    sourceNames: ['Leotar', 'FK Leotar (Trebinje)'],
    alias: '莱奥塔',
    externalUrl: 'https://en.wikipedia.org/wiki/FK_Leotar'
  },
  {
    uid: '5756204',
    name: '莫德里查',
    englishName: 'FK Modriča',
    sourceNames: ['Modriča', 'Modrica Maxima (Modrica)'],
    alias: '莫德里卡',
    externalUrl: 'https://en.wikipedia.org/wiki/FK_Modri%C4%8Da'
  },
  {
    uid: '5746630',
    name: '东萨拉热窝斯拉维亚',
    englishName: 'FK Slavija Sarajevo',
    sourceNames: ['Slavija', 'Slavija (Srpsko Sarajevo)', 'Slavija Sarajevo'],
    shortName: '斯拉维亚',
    externalUrl: 'https://en.wikipedia.org/wiki/FK_Slavija_Sarajevo',
    remark:
      '1908年成立，1941年停办，1993年重建并承续战前Slavija Sarajevo历史；1936年南斯拉夫联赛亚军及1939-40季军归本队，不归FK Sarajevo。来源：https://en.wikipedia.org/wiki/FK_Slavija_Sarajevo 。'
  },
  {
    uid: '5742029',
    name: '奥拉谢',
    englishName: 'HNK Orašje',
    sourceNames: ['Orašje', 'HNK Orašje'],
    externalUrl: 'https://en.wikipedia.org/wiki/HNK_Ora%C5%A1je'
  },
  {
    uid: '5749011',
    name: '波斯纳维索科',
    englishName: 'NK Bosna Visoko',
    sourceNames: ['Bosna Visoko', 'Bosna (Visoko)', 'Bosna (Višoko)', 'NK Bosna (Visoko)'],
    alias: '维索科波斯纳',
    externalUrl: 'https://en.wikipedia.org/wiki/NK_Bosna_Visoko'
  },
  {
    uid: '5747678',
    name: '比耶利纳工人',
    englishName: 'FK Radnik Bijeljina',
    sourceNames: ['Radnik', 'Radnik (Bijeljina)', 'Radnik (Bijelina)', 'FK Radnik (Bijeljina)'],
    alias: '比杰里纳拉德尼克',
    externalUrl: 'https://en.wikipedia.org/wiki/FK_Radnik_Bijeljina'
  },
  {
    uid: '1300165',
    name: '萨拉热窝奥林匹克',
    englishName: 'FK Olimpik Sarajevo',
    sourceNames: ['Olimpik', 'Olimpik (Sarajevo)', 'FK Olimpic (Sarajevo)'],
    alias: '奥林匹克萨拉热窝',
    exists: false,
    externalUrl: 'https://en.wikipedia.org/wiki/FK_Olimpik',
    remark:
      '1993年成立的FK Olimpik于2021年解散。保留旧队历史荣誉，不与后来OFK Olimpik Novi Grad自动合并。2010—2016英文拼写Olimpic为同队曾用名。'
  },
  {
    uid: '1300147',
    name: '图兹拉自由',
    englishName: 'FK Sloboda Tuzla',
    sourceNames: ['Sloboda Tuzla', 'FK Sloboda (Tuzla)'],
    alias: '图兹拉斯洛博达',
    externalUrl: 'https://en.wikipedia.org/wiki/FK_Sloboda_Tuzla'
  },
  {
    uid: '21026935',
    name: '克鲁帕',
    englishName: 'FK Krupa',
    sourceNames: ['Krupa', 'FK Krupa (Krupa na Vrbasu)'],
    externalUrl: 'https://en.wikipedia.org/wiki/FK_Krupa'
  }
];

export const CHILE_EXPANSION_CLUB_SEEDS: ChileBosniaClubSeed[] = chile.map((club) => ({
  exists: true,
  visibleInCatalog: false,
  ...club,
  countryName: '智利',
  confederationCode: 'CONMEBOL'
}));
export const BOSNIA_EXPANSION_CLUB_SEEDS: ChileBosniaClubSeed[] = bosnia.map((club) => ({
  exists: true,
  visibleInCatalog: false,
  ...club,
  countryName: '波斯尼亚和黑塞哥维那',
  confederationCode: 'UEFA'
}));
export const CHILE_BOSNIA_CLUB_SEEDS = [
  ...CHILE_EXPANSION_CLUB_SEEDS,
  ...BOSNIA_EXPANSION_CLUB_SEEDS
];
export const CHILE_EXPANSION_SOURCE_NAMES: Record<string, string> = Object.fromEntries(
  CHILE_EXPANSION_CLUB_SEEDS.flatMap((club) => club.sourceNames.map((name) => [name, club.name]))
);
export const BOSNIA_EXPANSION_SOURCE_NAMES: Record<string, string> = Object.fromEntries(
  BOSNIA_EXPANSION_CLUB_SEEDS.flatMap((club) => club.sourceNames.map((name) => [name, club.name]))
);
