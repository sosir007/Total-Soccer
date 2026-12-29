import type { SeedClub } from '../helpers/competition-seed.js';

type ClubSeed = SeedClub & { uid: string; countryName: string; confederationCode: string };

export const GREECE_EXPANSION_CLUB_SEEDS: ClubSeed[] = [
  {
    uid: '978',
    name: '拉里萨',
    englishName: 'AEL',
    externalUrl: 'https://en.wikipedia.org/wiki/Athlitiki_Enosi_Larissa_F.C.'
  },
  {
    uid: '980',
    name: 'OFI克里特',
    englishName: 'OFI Crete',
    externalUrl: 'https://en.wikipedia.org/wiki/OFI_Crete_F.C.'
  },
  {
    uid: '968',
    name: '斯米尔尼阿波罗',
    englishName: 'Apollon Smyrnis',
    alias: '斯米尔尼太阳神',
    externalUrl: 'https://en.wikipedia.org/wiki/Apollon_Smyrnis_F.C.'
  },
  {
    uid: '976',
    name: '伊拉克里斯',
    englishName: 'Iraklis',
    alias: '伊拉克利斯',
    externalUrl: 'https://en.wikipedia.org/wiki/Iraklis_F.C._(Thessaloniki)'
  },
  {
    uid: '129692',
    name: '阿特罗米托斯',
    englishName: 'Atromitos',
    externalUrl: 'https://en.wikipedia.org/wiki/Atromitos_F.C.'
  },
  {
    uid: '694366',
    name: '阿斯特拉斯特里波利斯',
    englishName: 'Asteras Tripolis',
    externalUrl: 'https://en.wikipedia.org/wiki/Asteras_Tripolis_F.C.'
  },
  {
    uid: '973',
    name: '比雷埃夫斯',
    englishName: 'Ethnikos Piraeus',
    alias: '埃斯尼科斯比里亚斯、艾斯尼科斯',
    externalUrl: 'https://en.wikipedia.org/wiki/Ethnikos_Piraeus_F.C.'
  },
  {
    uid: '2000126219',
    name: '卡斯托里亚',
    englishName: 'Kastoria',
    alias: '卡斯托利亚',
    externalUrl: 'https://en.wikipedia.org/wiki/Kastoria_F.C.'
  },
  {
    uid: '129682',
    name: '多克萨德拉马斯',
    englishName: 'Doxa Drama',
    externalUrl: 'https://en.wikipedia.org/wiki/Doxa_Drama_F.C.'
  },
  {
    uid: '129668',
    name: '佩亚列科斯',
    englishName: 'Pierikos',
    alias: '皮尔利克斯',
    externalUrl: 'https://en.wikipedia.org/wiki/Pierikos_F.C.'
  },
  {
    uid: '970',
    name: '雅典科斯',
    englishName: 'Athinaikos',
    shortName: '雅典',
    externalUrl: 'https://en.wikipedia.org/wiki/Athinaikos_F.C.'
  },
  {
    uid: '975',
    name: '伊奥尼科斯',
    englishName: 'Ionikos',
    externalUrl: 'https://en.wikipedia.org/wiki/Ionikos_F.C.'
  },
  {
    uid: '985',
    name: '克桑西',
    englishName: 'Xanthi',
    externalUrl: 'https://en.wikipedia.org/wiki/Xanthi_F.C.'
  }
].map((club) => ({
  ...club,
  countryName: '希腊',
  confederationCode: 'UEFA',
  exists: true,
  visibleInCatalog: false
}));

export const LIBYA_EXPANSION_CLUB_SEEDS: ClubSeed[] = [
  {
    uid: '5340988',
    name: '的黎波里阿赫利',
    englishName: 'Al-Ahli Tripoli',
    alias: '的黎波里民族',
    externalUrl: 'https://en.wikipedia.org/wiki/Al_Ahli_SC_(Tripoli)'
  },
  {
    uid: '12012639',
    name: '班加西阿赫利',
    englishName: 'Al-Ahly Benghazi',
    alias: '班加西国民',
    externalUrl: 'https://en.wikipedia.org/wiki/Al-Ahly_SC_(Benghazi)'
  },
  {
    uid: '5341596',
    name: '班加西胜利',
    englishName: 'Al-Nasr Benghazi',
    externalUrl: 'https://en.wikipedia.org/wiki/Al-Nasr_SC_(Benghazi)'
  },
  {
    uid: '5341602',
    name: '阿尔塔哈迪',
    englishName: 'Al-Tahaddy Benghazi',
    alias: '阿塔哈迪',
    externalUrl: 'https://en.wikipedia.org/wiki/Al-Tahaddy_SC'
  },
  {
    uid: '5341595',
    name: '玛迪纳',
    englishName: 'Al-Madina Tripoli',
    alias: '马迪纳',
    externalUrl: 'https://en.wikipedia.org/wiki/Al-Madina_SC'
  },
  {
    uid: '5341594',
    name: '阿斯威利',
    englishName: 'Asswehly',
    alias: '斯维赫利',
    externalUrl: 'https://en.wikipedia.org/wiki/Asswehly_SC'
  },
  {
    uid: '5341601',
    name: '阿尔希拉',
    englishName: 'Al-Hilal Benghazi',
    alias: '尔班加西新月',
    externalUrl: 'https://en.wikipedia.org/wiki/Al-Hilal_SC_(Benghazi)'
  },
  {
    uid: '5341597',
    name: '阿克达',
    englishName: 'Al-Akhdar',
    alias: '阿赫达尔',
    externalUrl: 'https://en.wikipedia.org/wiki/Al-Akhdar_SC'
  },
  {
    uid: '5340976',
    name: '的黎波里马哈拉',
    englishName: 'Al-Mahalla Tripoli',
    externalUrl: 'https://en.wikipedia.org/wiki/Al-Mahalla_SC'
  },
  {
    uid: '8627126',
    name: '奥林匹克阿扎维亚',
    englishName: 'Al-Olympique Azzaweya',
    externalUrl: 'https://en.wikipedia.org/wiki/Olympic_Azzaweya_SC'
  },
  {
    uid: '5341600',
    name: '的黎波里达赫拉',
    englishName: 'Al-Dhahra Tripoli',
    alias: '阿尔达赫拉',
    externalUrl: 'https://en.wikipedia.org/wiki/Al-Dhahra_SC'
  },
  {
    uid: '5341606',
    name: '的黎波里沙特',
    englishName: 'Al-Shat Tripoli',
    alias: '阿尔沙特',
    externalUrl: 'https://en.wikipedia.org/wiki/Al-Shat_SC'
  }
].map((club) => ({
  ...club,
  countryName: '利比亚',
  confederationCode: 'CAF',
  exists: true,
  visibleInCatalog: false
}));

export const GREECE_EXPANSION_SOURCE_CLUBS: Record<string, string> = {
  AEL: '拉里萨',
  Larisa: '拉里萨',
  OFI: 'OFI克里特',
  'Apollon Smyrnis': '斯米尔尼阿波罗',
  Apollon: '斯米尔尼阿波罗',
  Iraklis: '伊拉克里斯',
  'Iraklis Thessaloniki': '伊拉克里斯',
  Atromitos: '阿特罗米托斯',
  'Asteras Tripolis': '阿斯特拉斯特里波利斯',
  'Ethnikos Piraeus': '比雷埃夫斯',
  Ethnikos: '比雷埃夫斯',
  Kastoria: '卡斯托里亚',
  'Doxa Drama': '多克萨德拉马斯',
  'Doxa Dramas': '多克萨德拉马斯',
  Pierikos: '佩亚列科斯',
  Athinaikos: '雅典科斯',
  Ionikos: '伊奥尼科斯',
  Xanthi: '克桑西',
  'OFI Iraklion': 'OFI克里特'
};
export const LIBYA_EXPANSION_SOURCE_CLUBS: Record<string, string> = {
  'Al-Ahli Tripoli': '的黎波里阿赫利',
  'Al-Ahli Benghazi': '班加西阿赫利',
  'Al-Nasr Benghazi': '班加西胜利',
  'Al-Tahaddi': '阿尔塔哈迪',
  'Al-Madina': '玛迪纳',
  'Al-Swihli': '阿斯威利',
  'Al-Hilal Benghazi': '阿尔希拉',
  'Al-Akhdar': '阿克达',
  'Al-Mahalla': '的黎波里马哈拉',
  'Al-Olympique Azzaweya': '奥林匹克阿扎维亚',
  'Al-Dhahra': '的黎波里达赫拉',
  'Al-Shat': '的黎波里沙特'
};
