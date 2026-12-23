export const FIFA_BEST_MOVER_CODE = 'FIFA_BEST_MOVER_OF_THE_YEAR';
export const FIFA_BEST_MOVER_URL =
  'https://en.wikipedia.org/wiki/FIFA_World_Rankings#Best_Mover_of_the_Year';
export const FIFA_BEST_MOVER_VERIFIED_AT = '2026-12-18';
export const FIFA_BEST_MOVER_COVERAGE =
  '1993—2025共33届99条年度前三，71个国家实体；含2009年巴西与阿尔及利亚并列第一、第二名空缺。1993—2006为正式奖，2007年起保存年度Best Movers榜；2026年终结果尚未发布，不录入。';

type CountryDefinition = {
  sourceCountryName: string;
  name: string;
  uid: string;
  isHistorical: boolean;
};
const countryTuples: Array<[string, string, string, boolean?]> = [
  ['Algeria', '阿尔及利亚', '5'],
  ['Angola', '安哥拉', '6'],
  ['Argentina', '阿根廷', '1649'],
  ['Armenia', '亚美尼亚', '754'],
  ['Australia', '澳大利亚', '1435'],
  ['Bahrain', '巴林', '107'],
  ['Belgium', '比利时', '757'],
  ['Bolivia', '玻利维亚', '1650'],
  ['Bosnia and Herzegovina', '波斯尼亚和黑塞哥维那', '759'],
  ['Botswana', '博茨瓦纳', '8'],
  ['Brazil', '巴西', '1651'],
  ['Cameroon', '喀麦隆', '11'],
  ['Canada', '加拿大', '364'],
  ['China', '中国', '110'],
  ['Colombia', '哥伦比亚', '1653'],
  ['Costa Rica', '哥斯达黎加', '366'],
  ['Croatia', '克罗地亚', '761'],
  ['Cuba', '古巴', '367'],
  ['Czech Republic', '捷克', '763'],
  ['Denmark', '丹麦', '764'],
  ['Ecuador', '厄瓜多尔', '1654'],
  ['Ethiopia', '埃塞俄比亚', '18'],
  ['FR Yugoslavia', '塞尔维亚和黑山', '-', true],
  ['France', '法国', '769'],
  ['Germany', '德国', '771'],
  ['Ghana', '加纳', '21'],
  ['Honduras', '洪都拉斯', '376'],
  ['Hungary', '匈牙利', '773'],
  ['Iran', '伊朗', '114'],
  ['Italy', '意大利', '776'],
  ['Ivory Coast', '科特迪瓦', '24'],
  ['Jamaica', '牙买加', '377'],
  ['Japan', '日本', '116'],
  ['Jordan', '约旦', '117'],
  ['Kosovo', '科索沃', '217945'],
  ['Malaysia', '马来西亚', '125'],
  ['Mali', '马里', '31'],
  ['Malta', '马耳他', '782'],
  ['Moldova', '摩尔多瓦', '783'],
  ['Montenegro', '黑山', '62002127'],
  ['Morocco', '摩洛哥', '34'],
  ['Mozambique', '莫桑比克', '35'],
  ['Netherlands', '荷兰', '784'],
  ['New Caledonia', '新喀里多尼亚', '-'],
  ['Nicaragua', '尼加拉瓜', '381'],
  ['Nigeria', '尼日利亚', '38'],
  ['Norway', '挪威', '786'],
  ['Oman', '阿曼', '130'],
  ['Panama', '巴拿马', '382'],
  ['Paraguay', '巴拉圭', '1655'],
  ['Peru', '秘鲁', '1656'],
  ['Poland', '波兰', '787'],
  ['Portugal', '葡萄牙', '788'],
  ['Qatar', '卡塔尔', '132'],
  ['Russia', '俄罗斯', '791'],
  ['Senegal', '塞内加尔', '41'],
  ['Sierra Leone', '塞拉利昂', '43'],
  ['Slovakia', '斯洛伐克', '794'],
  ['Slovenia', '斯洛文尼亚', '795'],
  ['South Africa', '南非', '45'],
  ['Spain', '西班牙', '796'],
  ['Sweden', '瑞典', '797'],
  ['Switzerland', '瑞士', '798'],
  ['Trinidad and Tobago', '特立尼达和多巴哥', '389'],
  ['Turkey', '土耳其', '799'],
  ['Turkmenistan', '土库曼斯坦', '142'],
  ['Ukraine', '乌克兰', '800'],
  ['United States', '美国', '390'],
  ['Uruguay', '乌拉圭', '1657'],
  ['Uzbekistan', '乌兹别克斯坦', '144'],
  ['Wales', '威尔士', '801']
];

export const FIFA_BEST_MOVER_COUNTRIES: CountryDefinition[] = countryTuples.map(
  ([sourceCountryName, name, uid, isHistorical = false]) => ({
    sourceCountryName,
    name,
    uid,
    isHistorical
  })
);

type Recipient = { sourceCountryName: string; rank: 1 | 2 | 3; pointsGained: number | null };
type Result = { year: number; recipients: Recipient[] };
// Growth values are FIFA ranking points, never project honor scores.
const resultTuples: Array<[number, Array<[string, 1 | 2 | 3, number?]>]> = [
  [
    1993,
    [
      ['Colombia', 1],
      ['Portugal', 2],
      ['Morocco', 3]
    ]
  ],
  [
    1994,
    [
      ['Croatia', 1],
      ['Brazil', 2],
      ['Uzbekistan', 3]
    ]
  ],
  [
    1995,
    [
      ['Jamaica', 1],
      ['Trinidad and Tobago', 2],
      ['Czech Republic', 3]
    ]
  ],
  [
    1996,
    [
      ['South Africa', 1],
      ['Paraguay', 2],
      ['Canada', 3]
    ]
  ],
  [
    1997,
    [
      ['FR Yugoslavia', 1],
      ['Bosnia and Herzegovina', 2],
      ['Iran', 3]
    ]
  ],
  [
    1998,
    [
      ['Croatia', 1],
      ['France', 2],
      ['Argentina', 3]
    ]
  ],
  [
    1999,
    [
      ['Slovenia', 1],
      ['Cuba', 2],
      ['Uzbekistan', 3]
    ]
  ],
  [
    2000,
    [
      ['Nigeria', 1],
      ['Honduras', 2],
      ['Cameroon', 3]
    ]
  ],
  [
    2001,
    [
      ['Costa Rica', 1],
      ['Australia', 2],
      ['Honduras', 3]
    ]
  ],
  [
    2002,
    [
      ['Senegal', 1],
      ['Wales', 2],
      ['Brazil', 3]
    ]
  ],
  [
    2003,
    [
      ['Bahrain', 1],
      ['Oman', 2],
      ['Turkmenistan', 3]
    ]
  ],
  [
    2004,
    [
      ['China', 1],
      ['Uzbekistan', 2],
      ['Ivory Coast', 3]
    ]
  ],
  [
    2005,
    [
      ['Ghana', 1],
      ['Ethiopia', 2],
      ['Switzerland', 3]
    ]
  ],
  [
    2006,
    [
      ['Italy', 1],
      ['Germany', 2],
      ['France', 3]
    ]
  ],
  [
    2007,
    [
      ['Mozambique', 1, 245.0],
      ['Norway', 2, 240.0],
      ['New Caledonia', 3, 220.0]
    ]
  ],
  [
    2008,
    [
      ['Spain', 1, 314.0],
      ['Montenegro', 2, 245.0],
      ['Russia', 3, 242.0]
    ]
  ],
  [
    2009,
    [
      ['Brazil', 1, 322.0],
      ['Algeria', 1, 322.0],
      ['Slovenia', 3, 235.0]
    ]
  ],
  [
    2010,
    [
      ['Netherlands', 1, 435.0],
      ['Montenegro', 2, 368.0],
      ['Botswana', 3, 316.0]
    ]
  ],
  [
    2011,
    [
      ['Wales', 1, 330.0],
      ['Sierra Leone', 2, 302.0],
      ['Bosnia and Herzegovina', 3, 287.0]
    ]
  ],
  [
    2012,
    [
      ['Colombia', 1, 455.0],
      ['Ecuador', 2, 365.0],
      ['Mali', 3, 337.0]
    ]
  ],
  [
    2013,
    [
      ['Ukraine', 1, 312.0],
      ['Armenia', 2, 259.0],
      ['United States', 3, 237.0]
    ]
  ],
  [
    2014,
    [
      ['Germany', 1, 407.0],
      ['Slovakia', 2, 334.0],
      ['Belgium', 3, 317.0]
    ]
  ],
  [
    2015,
    [
      ['Turkey', 1, 329.0],
      ['Hungary', 2, 313.0],
      ['Nicaragua', 3, 295.0]
    ]
  ],
  [
    2016,
    [
      ['France', 1, 437.0],
      ['Peru', 2, 321.0],
      ['Poland', 3, 311.0]
    ]
  ],
  [
    2017,
    [
      ['Denmark', 1, 456.0],
      ['Sweden', 2, 323.0],
      ['Bolivia', 3, 315.0]
    ]
  ],
  [
    2018,
    [
      ['France', 1, 165.0],
      ['Uruguay', 2, 151.0],
      ['Kosovo', 3, 133.0]
    ]
  ],
  [
    2019,
    [
      ['Qatar', 1, 138.0],
      ['Algeria', 2, 135.0],
      ['Japan', 3, 89.0]
    ]
  ],
  [
    2020,
    [
      ['Hungary', 1, 44.0],
      ['Ecuador', 2, 41.0],
      ['Malta', 3, 32.0]
    ]
  ],
  [
    2021,
    [
      ['Canada', 1, 130.32],
      ['Italy', 2, 115.77],
      ['Argentina', 3, 108.51]
    ]
  ],
  [
    2022,
    [
      ['Morocco', 1, 142.42],
      ['Croatia', 2, 106.88],
      ['Argentina', 3, 87.87]
    ]
  ],
  [
    2023,
    [
      ['Panama', 1, 83.92],
      ['Moldova', 2, 63.72],
      ['Malaysia', 3, 56.27]
    ]
  ],
  [
    2024,
    [
      ['Angola', 1, 128.43],
      ['Spain', 2, 120.63],
      ['Jordan', 3, 103.28]
    ]
  ],
  [
    2025,
    [
      ['Kosovo', 1, 89.02],
      ['Norway', 2, 68.7],
      ['Honduras', 3, 53.61]
    ]
  ]
];

export const FIFA_BEST_MOVER_RESULTS: Result[] = resultTuples.map(([year, recipients]) => ({
  year,
  recipients: recipients.map(([sourceCountryName, rank, pointsGained = null]) => ({
    sourceCountryName,
    rank,
    pointsGained
  }))
}));

const historicalAwardSource =
  'https://web.archive.org/web/20080720140712/http://www.fifa.com/classicfootball/awards/gala/bestmover.html';
const annualSources: Record<number, string> = {
  2007: 'https://web.archive.org/web/20220629113746/https://digitalhub.fifa.com/m/4e60fb1a9e135e7d/original/m7y5mdcdrxhgakq8awnb-pdf.pdf',
  2008: 'https://web.archive.org/web/20090320020122/http://www.fifa.com/mm/document/fifafacts/r&a-wr/71/25/61/ip-590%5f11a%5ftopteam-bestmover.pdf',
  2009: 'https://web.archive.org/web/20120826041848/http://de.fifa.com/mm/document/fifafacts/r&a-wr/71/25/61/fs-590_11a_topteam-bestmover.pdf',
  2010: 'https://web.archive.org/web/20120826041848/http://de.fifa.com/mm/document/fifafacts/r&a-wr/71/25/61/fs-590_11a_topteam-bestmover.pdf',
  2011: 'https://web.archive.org/web/20120107202941/http://www.fifa.com/worldranking/news/newsid=1560354/index.html',
  2012: 'https://web.archive.org/web/20121222000355/http://www.fifa.com/worldranking/news/newsid=1974233/index.html',
  2013: 'https://web.archive.org/web/20131220004806/http://www.fifa.com/worldranking/news/newsid=2247360/index.html',
  2014: 'https://web.archive.org/web/20141218144627/http://www.fifa.com/fifa-world-ranking/news/y=2014/m=12/news=germany-conquer-2014-belgium-slovakia-impress-2493791.html',
  2015: 'https://web.archive.org/web/20160721140211/http://www.fifa.com/fifa-world-ranking/news/y%3D2015/m%3D12/news%3Dbelgium-and-turkey-claim-awards-hungary-return-2741598.html',
  2016: 'https://web.archive.org/web/20161222224500/http://www.fifa.com/fifa-world-ranking/news/y%3D2016/m%3D12/news%3Dargentina-and-france-take-ranking-awards-2861406.html?intcmp=fifacom_hp_module_news_top',
  2017: 'https://web.archive.org/web/20220609172301/https://www.fifa.com/tournaments/mens/worldcup/2018russia/news/danes-delighted-with-dynamic-2017-2925512',
  2018: 'https://web.archive.org/web/20201108115808/https://www.fifa.com/fifa-world-ranking/news/belgium-end-year-on-top-france-2018-s-top-mover',
  2019: 'https://web.archive.org/web/20210123145844/https://www.fifa.com/fifa-world-ranking/news/belgium-crowned-team-of-the-year-qatar-2019-s-biggest-climber',
  2020: 'https://web.archive.org/web/20210615005443/https://www.fifa.com/fifa-world-ranking/news/belgium-and-hungary-take-2020-honours',
  2021: 'https://web.archive.org/web/20220126223641/https://www.fifa.com/news/belgium-and-canada-take-2021-honours-in-fifa-rankings',
  2022: 'https://web.archive.org/web/20221222092156/https://www.fifa.com/fifa-world-ranking/men/news/article-greater-than-fifa-mens-ranking-december-2022-221222-ar-1',
  2023: 'https://www.fifa.com/fifa-world-ranking/news/argentina-peerless-panama-buoyant',
  2024: 'https://inside.fifa.com/fifa-world-ranking/men/news/coca-cola-mens-world-ranking-argentina-no-1-angola-rise',
  2025: 'https://inside.fifa.com/fifa-world-ranking/men/news/coca-cola-december-2025-rank-spain-top-morocco-arab-cup-win'
};

export function fifaBestMoverSource(year: number) {
  const source = year >= 1993 && year <= 2006 ? historicalAwardSource : annualSources[year];
  if (!source) throw new Error(`年度最佳进步奖${year}年缺少已核实来源`);
  return source;
}

export function fifaBestMoverEditionRemark(year: number) {
  const stage =
    year <= 2006
      ? 'FIFA正式最佳进步奖历史，依当年评选结果记录，不按现行公式重算。'
      : 'FIFA年度Best Movers最终榜，以年终排名积分相对上年年终的增长量为口径，不是名次涨幅榜。2018年排名体系更换，历年增长值不横向比较。';
  return (
    stage +
    (year === 2009
      ? '巴西与阿尔及利亚同增322分并列第一，各计1分；第二名空缺，斯洛文尼亚第三名。'
      : '')
  );
}

export function fifaBestMoverRecipientRemark(row: Recipient) {
  return [
    row.sourceCountryName === 'FR Yugoslavia'
      ? '来源时名：南斯拉夫联盟共和国（FR Yugoslavia），关联同一国家后续更名的塞尔维亚和黑山历史实体；不归解体前南斯拉夫。'
      : '',
    row.pointsGained === null
      ? ''
      : `FIFA排名积分年增长：${row.pointsGained}；与本项目荣誉分分别记录。`
  ]
    .filter(Boolean)
    .join('');
}
