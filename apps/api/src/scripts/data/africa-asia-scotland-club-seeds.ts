import type { ManualClubSeed } from './manual-club-seeds.js';

export type ExpansionClubSeed = ManualClubSeed & { sourceNames: string[]; oldUid?: string };

export const AFRICA_ASIA_SCOTLAND_CLUB_SEEDS: ExpansionClubSeed[] = [
  {
    uid: '1401311',
    name: '蒙特贝卢纳',
    englishName: 'Calcio Montebelluna',
    countryName: '意大利',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/Calcio_Montebelluna',
    sourceNames: ['Montebelluna'],
    exists: true,
    visibleInCatalog: true,
    alias: '蒙特贝鲁纳、蒙泰贝卢纳',
    oldUid: '9000000101',
    importKey: 'manual-club:montebelluna',
    remark:
      'UID按用户提供更新为1401311；1970-71意大利业余杯（Coppa Italia Dilettanti）冠军，该赛事尚未入库，不映射为意大利杯。来源：https://en.wikipedia.org/wiki/Calcio_Montebelluna'
  },
  {
    uid: '106054',
    name: '拉巴特皇家武装',
    englishName: 'AS FAR',
    countryName: '摩洛哥',
    confederationCode: 'CAF',
    externalUrl: 'https://en.wikipedia.org/wiki/AS_FAR',
    sourceNames: ['AS FAR', 'FAR Rabat', 'FAR Rabat (Morocco)'],
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '5380013',
    name: '马格里布费斯',
    englishName: 'Maghreb de Fès',
    countryName: '摩洛哥',
    confederationCode: 'CAF',
    externalUrl: 'https://en.wikipedia.org/wiki/Maghreb_de_F%C3%A8s',
    sourceNames: [
      'MAS Fès',
      'MAS Fes',
      'Maghreb Fès',
      'Maghreb de Fes',
      'Maghreb de Fès',
      'Maghreb Fez'
    ],
    exists: true,
    visibleInCatalog: false,
    shortName: '费斯',
    alias: '马格里布非斯'
  },
  {
    uid: '7600989',
    name: '盖尼特拉竞技',
    englishName: 'Kénitra AC',
    countryName: '摩洛哥',
    confederationCode: 'CAF',
    externalUrl: 'https://en.wikipedia.org/wiki/K%C3%A9nitra_AC',
    sourceNames: ['Kénitra AC', 'KAC Kénitra', 'KAC Kenitra', 'Kénitra', 'KAC'],
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '131258',
    name: '马拉克奇',
    englishName: 'Kawkab Marrakech',
    countryName: '摩洛哥',
    confederationCode: 'CAF',
    externalUrl: 'https://en.wikipedia.org/wiki/Kawkab_Marrakech',
    sourceNames: [
      'Kawkab Marrakech',
      'KAC Marrakesh',
      'Kawkab Marrakesh',
      'Kawkab Marrakech (Morocco)'
    ],
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '5380014',
    name: '阿加迪尔哈萨尼亚',
    englishName: 'Hassania Agadir',
    countryName: '摩洛哥',
    confederationCode: 'CAF',
    externalUrl: 'https://en.wikipedia.org/wiki/Hassania_Agadir',
    sourceNames: ['Hassania Agadir', 'HUS Agadir'],
    exists: true,
    visibleInCatalog: false,
    shortName: '阿加迪尔'
  },
  {
    uid: '5380023',
    name: '马格里布得土安',
    englishName: 'Moghreb Tétouan',
    countryName: '摩洛哥',
    confederationCode: 'CAF',
    externalUrl: 'https://en.wikipedia.org/wiki/Moghreb_T%C3%A9touan',
    sourceNames: ['Moghreb Tétouan', 'Moghreb Tetouan', 'MA Tétouan'],
    exists: true,
    visibleInCatalog: false,
    shortName: '得土安',
    alias: '特托安'
  },
  {
    uid: '5380012',
    name: '拉巴特联盟',
    englishName: 'FUS Rabat',
    countryName: '摩洛哥',
    confederationCode: 'CAF',
    externalUrl: 'https://en.wikipedia.org/wiki/Fath_Union_Sport',
    sourceNames: ['FUS Rabat', 'Fath Union Sport', 'Fath US'],
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '12005104',
    name: '贝尔卡内复兴',
    englishName: 'RS Berkane',
    countryName: '摩洛哥',
    confederationCode: 'CAF',
    externalUrl: 'https://en.wikipedia.org/wiki/RS_Berkane',
    sourceNames: ['RS Berkane', 'RSB Berkane', 'Renaissance Berkane', 'Berkane'],
    exists: true,
    visibleInCatalog: false,
    shortName: '贝尔卡内'
  },
  {
    uid: '106858',
    name: '突尼斯希望',
    englishName: 'Espérance de Tunis',
    countryName: '突尼斯',
    confederationCode: 'CAF',
    externalUrl: 'https://en.wikipedia.org/wiki/Esp%C3%A9rance_Sportive_de_Tunis',
    sourceNames: [
      'ES Tunis',
      'Espérance Tunis',
      'Esperance Tunis',
      'Espérance de Tunis',
      'Espérance de Tunis (Tunisia)',
      'ES Tunis (Tunisia)',
      'Espérance Tunis (Tunisia)'
    ],
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '5390089',
    name: '哈菲亚',
    englishName: 'Hafia FC',
    countryName: '几内亚',
    confederationCode: 'CAF',
    externalUrl: 'https://en.wikipedia.org/wiki/Hafia_FC',
    sourceNames: ['Hafia FC', 'Hafia Conakry'],
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '393',
    name: '雅温得加农炮',
    englishName: 'Canon Yaoundé',
    countryName: '喀麦隆',
    confederationCode: 'CAF',
    externalUrl: 'https://en.wikipedia.org/wiki/Canon_Yaound%C3%A9',
    sourceNames: ['Canon Yaoundé', 'Canon Yaounde'],
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '801910',
    name: '阿散蒂科托科',
    englishName: 'Asante Kotoko',
    countryName: '加纳',
    confederationCode: 'CAF',
    externalUrl: 'https://en.wikipedia.org/wiki/Asante_Kotoko_S.C.',
    sourceNames: ['Asante Kotoko', 'Asante Kotoko Kumasi'],
    exists: true,
    visibleInCatalog: false,
    alias: '阿善提科图科'
  },
  {
    uid: '1644',
    name: '马梅洛迪日落',
    englishName: 'Mamelodi Sundowns',
    countryName: '南非',
    confederationCode: 'CAF',
    externalUrl: 'https://en.wikipedia.org/wiki/Mamelodi_Sundowns_F.C.',
    sourceNames: ['Mamelodi Sundowns', 'Sundowns'],
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '5340749',
    name: '安耶巴国际',
    englishName: 'Enyimba International',
    countryName: '尼日利亚',
    confederationCode: 'CAF',
    externalUrl: 'https://en.wikipedia.org/wiki/Enyimba_F.C.',
    sourceNames: ['Enyimba', 'Enyimba FC'],
    exists: true,
    visibleInCatalog: false,
    shortName: '安耶巴'
  },
  {
    uid: '1645',
    name: '奥兰多海盗',
    englishName: 'Orlando Pirates',
    countryName: '南非',
    confederationCode: 'CAF',
    externalUrl: 'https://en.wikipedia.org/wiki/Orlando_Pirates_F.C.',
    sourceNames: ['Orlando Pirates'],
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '401149',
    name: '非洲人',
    englishName: 'Club Africain',
    countryName: '突尼斯',
    confederationCode: 'CAF',
    externalUrl: 'https://en.wikipedia.org/wiki/Club_Africain',
    sourceNames: ['Club Africain', 'Club Africain (Tunisia)', 'Club Africain Tunis'],
    exists: true,
    visibleInCatalog: false,
    alias: '非洲之鹰'
  },
  {
    uid: '106857',
    name: '斯法克西恩',
    englishName: 'CS Sfaxien',
    countryName: '突尼斯',
    confederationCode: 'CAF',
    externalUrl: 'https://en.wikipedia.org/wiki/CS_Sfaxien',
    sourceNames: ['CS Sfaxien', 'CS Sfaxien (Tunisia)', 'Sfaxien'],
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '3506513',
    name: 'ASEC米莫萨',
    englishName: 'ASEC Mimosas',
    countryName: '科特迪瓦',
    confederationCode: 'CAF',
    externalUrl: 'https://en.wikipedia.org/wiki/ASEC_Mimosas',
    sourceNames: ['ASEC Mimosas', 'ASEC Abidjan'],
    exists: true,
    visibleInCatalog: false,
    alias: 'ASEC含羞草'
  },
  {
    uid: '1104147',
    name: '阿克拉橡树之心',
    englishName: 'Accra Hearts of Oak',
    countryName: '加纳',
    confederationCode: 'CAF',
    externalUrl: 'https://en.wikipedia.org/wiki/Accra_Hearts_of_Oak_S.C.',
    sourceNames: ['Hearts of Oak', 'Accra Hearts of Oak'],
    exists: true,
    visibleInCatalog: false,
    shortName: '橡树之心'
  },
  {
    uid: '5340987',
    name: '维塔',
    englishName: 'AS Vita Club',
    countryName: '民主刚果',
    confederationCode: 'CAF',
    externalUrl: 'https://en.wikipedia.org/wiki/AS_Vita_Club',
    sourceNames: ['Vita Club', 'AS Vita Club', 'AS Vita'],
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '106757',
    name: '伊斯梅利',
    englishName: 'Ismaily SC',
    countryName: '埃及',
    confederationCode: 'CAF',
    externalUrl: 'https://en.wikipedia.org/wiki/Ismaily_SC',
    sourceNames: ['Ismaily', 'Ismaily (Egypt)'],
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1643',
    name: '凯萨酋长',
    englishName: 'Kaizer Chiefs',
    countryName: '南非',
    confederationCode: 'CAF',
    externalUrl: 'https://en.wikipedia.org/wiki/Kaizer_Chiefs_F.C.',
    sourceNames: ['Kaizer Chiefs'],
    exists: true,
    visibleInCatalog: false,
    alias: '恺撒酋长'
  },
  {
    uid: '5341586',
    name: '恩图曼新月',
    englishName: 'Al-Hilal Omdurman',
    countryName: '苏丹',
    confederationCode: 'CAF',
    externalUrl: 'https://en.wikipedia.org/wiki/Al-Hilal_Club_(Omdurman)',
    sourceNames: ['Al-Hilal', 'Al-Hilal (Omdurman, Sudan)', 'Al-Hilal Omdurman'],
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '5340761',
    name: '埃努古流浪者',
    englishName: 'Enugu Rangers',
    countryName: '尼日利亚',
    confederationCode: 'CAF',
    externalUrl: 'https://en.wikipedia.org/wiki/Rangers_International_F.C.',
    sourceNames: ['Enugu Rangers'],
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '5341706',
    name: '恩卡纳',
    englishName: 'Nkana FC',
    countryName: '赞比亚',
    confederationCode: 'CAF',
    externalUrl: 'https://en.wikipedia.org/wiki/Nkana_F.C.',
    sourceNames: ['Nkana Red Devils', 'Nkana'],
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1200094',
    name: '迪纳摩',
    englishName: 'Dynamos FC',
    countryName: '津巴布韦',
    confederationCode: 'CAF',
    externalUrl: 'https://en.wikipedia.org/wiki/Dynamos_F.C.',
    sourceNames: ['Dynamos FC', 'Dynamos Harare'],
    exists: true,
    visibleInCatalog: false,
    alias: '迪纳莫斯'
  },
  {
    uid: '5340779',
    name: '加鲁阿棉花体育',
    englishName: 'Coton Sport',
    countryName: '喀麦隆',
    confederationCode: 'CAF',
    externalUrl: 'https://en.wikipedia.org/wiki/Coton_Sport_FC_de_Garoua',
    sourceNames: ['Coton Sport', 'Cotonsport'],
    exists: true,
    visibleInCatalog: false,
    shortName: '加鲁阿棉花',
    alias: '考顿体育'
  },
  {
    uid: '130775',
    name: '釜山IPark',
    englishName: 'Busan IPark',
    countryName: '韩国',
    confederationCode: 'AFC',
    externalUrl: 'https://en.wikipedia.org/wiki/Busan_IPark',
    sourceNames: [
      'Daewoo Royals',
      'Daewoo Royals (South Korea)',
      'Pusan Daewoo Royals',
      'Busan IPark'
    ],
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '102857',
    name: '德黑兰帕斯',
    englishName: 'PAS Tehran',
    countryName: '伊朗',
    confederationCode: 'AFC',
    externalUrl: 'https://en.wikipedia.org/wiki/PAS_Tehran_F.C.',
    sourceNames: ['PAS Tehran', 'Pas Tehran', 'PAS', 'PAS Tehran (Iran)'],
    exists: false,
    visibleInCatalog: false,
    remark: '德黑兰原俱乐部，2007年解散；不与后成立的帕斯哈马丹（PAS Hamedan）混同或自动转移荣誉。'
  },
  {
    uid: '135427',
    name: '达曼协作',
    englishName: 'Al-Ettifaq',
    countryName: '沙特阿拉伯',
    confederationCode: 'AFC',
    externalUrl: 'https://en.wikipedia.org/wiki/Al-Ettifaq_FC',
    sourceNames: [
      'Al-Ettifaq',
      'Al-Ettifaq (Dammam)',
      'Al-Ettifaq (Saudi Arabia)',
      'Al-Ettifaq (Dammam, Saudi Arabia)'
    ],
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '102850',
    name: '吉达国民',
    englishName: 'Al-Ahli Jeddah',
    countryName: '沙特阿拉伯',
    confederationCode: 'AFC',
    externalUrl: 'https://en.wikipedia.org/wiki/Al-Ahli_Saudi_FC',
    sourceNames: ['Al-Ahli (Jeddah)', 'Al-Ahli (Saudi Arabia)', 'Al-Ahli Jeddah'],
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '102849',
    name: '巴格达警察',
    englishName: 'Al-Shorta',
    countryName: '伊拉克',
    confederationCode: 'AFC',
    externalUrl: 'https://en.wikipedia.org/wiki/Al-Shorta_SC',
    sourceNames: [
      'Al-Shorta',
      'Al-Shorta (Iraq)',
      'Al Shorta',
      'Al-Shorta (Baghdad)',
      'Aliyat Al-Shorta'
    ],
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '102854',
    name: '拉希德',
    englishName: 'Al-Rasheed',
    countryName: '伊拉克',
    confederationCode: 'AFC',
    externalUrl: 'https://en.wikipedia.org/wiki/Al-Rasheed_SC',
    sourceNames: ['Al-Rasheed', 'Al-Rasheed (Iraq)', 'Al-Rasheed (Baghdad)'],
    exists: false,
    visibleInCatalog: false,
    remark: '伊拉克历史俱乐部，1983年成立、1990年解散；不与其后其他俱乐部自动合并荣誉。'
  },
  {
    uid: '5340081',
    name: '特莱姆森',
    englishName: 'WA Tlemcen',
    countryName: '阿尔及利亚',
    confederationCode: 'CAF',
    externalUrl: 'https://en.wikipedia.org/wiki/WA_Tlemcen',
    sourceNames: ['WA Tlemcen', 'WA Tlemcen (Algeria)'],
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1597',
    name: '圣米伦',
    englishName: 'St Mirren',
    countryName: '苏格兰',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/St_Mirren_F.C.',
    sourceNames: ['St Mirren', 'St. Mirren', '圣米伦'],
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1596',
    name: '圣约翰斯通',
    englishName: 'St Johnstone',
    countryName: '苏格兰',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/St_Johnstone_F.C.',
    sourceNames: ['St Johnstone', 'St. Johnstone', '圣约翰斯通'],
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1554',
    name: '邓巴顿',
    englishName: 'Dumbarton',
    countryName: '苏格兰',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/Dumbarton_F.C.',
    sourceNames: ['Dumbarton', '敦巴顿'],
    exists: true,
    visibleInCatalog: false,
    alias: '敦巴顿'
  },
  {
    uid: '101687',
    name: '第三拉纳克',
    englishName: 'Third Lanark',
    countryName: '苏格兰',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/Third_Lanark_A.C.',
    sourceNames: ['Third Lanark', 'Third Lanark Glasgow', '第三拉纳克'],
    exists: false,
    visibleInCatalog: false,
    remark:
      '原苏格兰职业俱乐部1872年成立、1967年解散，历史荣誉独立保存，不自动映射至后来同名业余球队。'
  }
];
