import { expansionAliases, syncExpansionSources } from '../../../club-expansion-sources.js';
import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const AFC_CHAMPIONS_LEAGUE_ELITE_CODE = 'AFC_CHAMPIONS_LEAGUE_ELITE';
export const AFC_CHAMPIONS_LEAGUE_ELITE_URL =
  'https://en.wikipedia.org/wiki/AFC_Champions_League_Elite';

export const AFC_CHAMPIONS_LEAGUE_ELITE_METADATA: CompetitionDataMetadata = {
  competitionCode: AFC_CHAMPIONS_LEAGUE_ELITE_CODE,
  name: '亚足联冠军精英联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'confederation',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '赛事历史沿革、通行赛季名称及球队冠亚军纪录', url: AFC_CHAMPIONS_LEAGUE_ELITE_URL },
    {
      label: '亚足联官方：旧亚冠纪录延续至亚冠精英联赛',
      url: 'https://www.the-afc.com/en/about_afc/cfed/news/pivotal_reforms_approved_by_afc_competitions_committee.html'
    },
    { label: 'RSSSF历届冠亚军及逐届比赛档案入口', url: 'https://www.rsssf.org/tablesa/as1.html' },
    {
      label: '历届决赛及结果',
      url: 'https://en.wikipedia.org/wiki/List_of_Asian_Club_Championship_and_AFC_Champions_League_Elite_finals'
    },
    {
      label: '1969东洋工业（广岛三箭前身）季军',
      url: 'https://en.wikipedia.org/wiki/1969_Asian_Champion_Club_Tournament'
    },
    {
      label: '2025-26决赛：吉达国民加时1-0町田泽维亚',
      url: 'https://en.wikipedia.org/wiki/2026_AFC_Champions_League_Elite_final'
    }
  ],
  notes: [
    '统一保存1967起亚洲冠军俱乐部赛事、1985-86起亚俱杯、2002-03起亚冠及2024-25起亚冠精英联赛的最高级别赛事纪录；截至2025-26共44届已授冠。1972取消及其他未举办年份不建荣誉，2026-27未完赛不预录。',
    '关联当前库内23队29冠22亚6季3殿共60条；已补水原三星蓝翼、利雅得青年、泰国农民银行的7条名次。库外名次在届次备注保留，dataComplete=false；不自动关联球员，吉达国民尚未入库。',
    '俱乐部洲际一级杯赛CLUB_CONTINENTAL_LEVEL_1_CUP，亚足联系数0.6后冠军9.6分、亚军4.8分；6条季军和3条殿军仅展示。不作频率、规模或冠军分摊，与亚洲优胜者杯、亚洲超级杯、亚足联杯及亚冠二级联赛分开。',
    '读卖Yomiuri及川崎绿茵Verdy Kawasaki归东京绿茵，不归川崎前锋；日产Nissan归横滨水手；一和天马归城南FC；安养LG归首尔FC；东洋工业归广岛三箭；广州恒大归广州队。吉达国民与迪拜国民、吉达联合与叙利亚伊蒂哈德分别识别。',
    '保留1986、1987、1991、1995等通行赛季名；year单独表示实际结束年份。1987届读卖因新月退出获授冠军，1988年结束；1990-91与1991、1994-95与1995虽在同一自然年结束，仍各为独立届次，不合并或折半。2022亚冠决赛延期至2023年5月，仍归2022届。',
    '1986届为四队决赛循环赛，按最终排名录冠亚季，第四名在备注保留；LEAGUE_TOP_THREE仅表示名次形态，赛事仍为洲际一级杯赛。其他有季军赛的历史届次保留明确名次，现代无季军赛的四强不推定季殿军。早期以色列球队当时参加亚洲赛事，赛事范围仍为AFC。参赛队数未逐届核实，暂留空。'
  ]
};

export const AFC_CHAMPIONS_LEAGUE_ELITE_CLUBS: SeedClub[] = [
  { uid: '102852', name: '利雅得新月', countryName: '沙特阿拉伯' },
  { uid: '106818', name: '浦项制铁', countryName: '韩国' },
  { uid: '1195', name: '浦和红钻', countryName: '日本' },
  { uid: '200373', name: '城南FC', countryName: '韩国' },
  { uid: '950376', name: '阿尔艾因', countryName: '阿拉伯联合酋长国' },
  { uid: '106063', name: '吉达联合', countryName: '沙特阿拉伯' },
  { uid: '102853', name: '萨德', countryName: '卡塔尔' },
  { uid: '409', name: '广州队', countryName: '中国' },
  { uid: '1188', name: '磐田喜悦', countryName: '日本' },
  { uid: '1196', name: '东京绿茵', countryName: '日本' },
  { uid: '1186', name: '大阪钢巴', countryName: '日本' },
  { uid: '1189', name: '鹿岛鹿角', countryName: '日本' },
  { uid: '1198', name: '横滨水手', countryName: '日本' },
  { uid: '130777', name: '首尔FC', countryName: '韩国' },
  { uid: '117296', name: '川崎前锋', countryName: '日本' },
  { uid: '102862', name: '利雅得胜利', countryName: '沙特阿拉伯' },
  { uid: '1193', name: '广岛三箭', countryName: '日本' },
  { uid: '3400801', name: '赖扬', countryName: '卡塔尔' },
  { uid: '1187', name: '千叶市原', countryName: '日本' },
  { uid: '788837', name: '町田泽维亚', countryName: '日本' },
  { uid: '106813', name: '水原三星蓝翼', countryName: '韩国' },
  { uid: '1535', name: '利雅得青年', countryName: '沙特阿拉伯' },
  { uid: '1860', name: '泰国农民银行', countryName: '泰国' }
];

// 冠、亚、季、殿，独立于下面逐届数据核对每队的录入数量。
export const AFC_CHAMPIONS_LEAGUE_ELITE_EXPECTED_COUNTS: Record<
  string,
  [number, number, number, number]
> = {
  利雅得新月: [4, 5, 1, 0],
  浦项制铁: [3, 1, 0, 0],
  浦和红钻: [3, 1, 0, 0],
  城南FC: [2, 2, 0, 1],
  阿尔艾因: [2, 2, 1, 0],
  吉达联合: [2, 1, 0, 0],
  萨德: [2, 0, 0, 0],
  广州队: [2, 0, 0, 0],
  磐田喜悦: [1, 2, 0, 0],
  东京绿茵: [1, 0, 1, 1],
  大阪钢巴: [1, 0, 0, 0],
  鹿岛鹿角: [1, 0, 0, 0],
  横滨水手: [0, 2, 0, 0],
  首尔FC: [0, 2, 0, 0],
  川崎前锋: [0, 1, 0, 0],
  利雅得胜利: [0, 1, 0, 0],
  广岛三箭: [0, 0, 1, 0],
  赖扬: [0, 0, 1, 0],
  千叶市原: [1, 0, 0, 0],
  町田泽维亚: [0, 1, 0, 0],
  水原三星蓝翼: [2, 0, 0, 1],
  利雅得青年: [0, 1, 0, 0],
  泰国农民银行: [2, 0, 1, 0]
};

type FinalRow = {
  season: string;
  year: number;
  champion: string;
  runnerUp: string;
  thirdPlace?: string;
  fourthPlace?: string;
  note?: string;
};

// 原始队名保留在备注中；库外球队不临时创建实体。
const FINAL_ROWS: FinalRow[] = [
  { season: '1967', year: 1967, champion: 'Hapoel Tel Aviv', runnerUp: 'Selangor' },
  {
    season: '1969',
    year: 1969,
    champion: 'Maccabi Tel Aviv',
    runnerUp: 'Yangzee',
    thirdPlace: 'Toyo Kogyo',
    fourthPlace: 'Mysore State',
    note: '季军赛东洋工业2-0迈索尔邦，东洋工业为广岛三箭前身。'
  },
  {
    season: '1970',
    year: 1970,
    champion: 'Taj Tehran',
    runnerUp: 'Hapoel Tel Aviv',
    thirdPlace: 'Homenetmen Beirut',
    fourthPlace: 'PSMS Medan'
  },
  {
    season: '1971',
    year: 1971,
    champion: 'Maccabi Tel Aviv',
    runnerUp: 'Aliyat Al-Shorta',
    thirdPlace: 'Taj Tehran',
    fourthPlace: 'ROK Army',
    note: '决赛因伊拉克球队拒赛取消，特拉维夫马卡比正式获授冠军；不将随后表演赛对手记为亚军。'
  },
  {
    season: '1985-86',
    year: 1986,
    champion: 'Daewoo Royals',
    runnerUp: 'Al-Ahli (Jeddah)',
    thirdPlace: 'Krama Yudha Tiga Berlian',
    fourthPlace: 'Al-Ittihad (Aleppo)'
  },
  {
    season: '1986',
    year: 1986,
    champion: 'Furukawa Electric',
    runnerUp: 'Al-Hilal',
    thirdPlace: 'Liaoning',
    fourthPlace: 'Al-Talaba',
    note: '1986年12月四队决赛循环赛，古河电工三战全胜夺冠，新月第二；无单独决赛或季军赛。'
  },
  {
    season: '1987',
    year: 1988,
    champion: 'Yomiuri',
    runnerUp: 'Al-Hilal',
    note: '部分来源称1987-88；新月因球员被国家队征召退出决赛，读卖正式获授冠军，新月仍列亚军。'
  },
  { season: '1988-89', year: 1989, champion: 'Al-Sadd', runnerUp: 'Al-Rasheed' },
  { season: '1989-90', year: 1990, champion: 'Liaoning', runnerUp: 'Nissan' },
  {
    season: '1990-91',
    year: 1991,
    champion: 'Esteghlal',
    runnerUp: 'Liaoning',
    thirdPlace: 'April 25',
    fourthPlace: 'Pelita Jaya'
  },
  {
    season: '1991',
    year: 1991,
    champion: 'Al-Hilal',
    runnerUp: 'Esteghlal',
    thirdPlace: 'Al-Rayyan',
    fourthPlace: 'Al-Shabab (Dubai)',
    note: 'RSSSF称1991-92，实际1991年12月结束；季军赛赖扬4-1迪拜青年。'
  },
  {
    season: '1992-93',
    year: 1993,
    champion: 'PAS Tehran',
    runnerUp: 'Al-Shabab (Riyadh)',
    thirdPlace: 'Al-Wasl',
    fourthPlace: 'Yomiuri',
    note: '季军赛瓦斯尔4-3读卖。'
  },
  {
    season: '1993-94',
    year: 1994,
    champion: 'Thai Farmers Bank',
    runnerUp: 'Oman Club',
    thirdPlace: 'Verdy Kawasaki',
    fourthPlace: 'Liaoning',
    note: '季军赛川崎绿茵4-1辽宁。'
  },
  {
    season: '1994-95',
    year: 1995,
    champion: 'Thai Farmers Bank',
    runnerUp: 'Al-Arabi (Doha)',
    thirdPlace: 'Neftchi Fergana',
    fourthPlace: 'Ilhwa Chunma',
    note: '季军赛费尔干纳石油工1-0一和天马。'
  },
  {
    season: '1995',
    year: 1995,
    champion: 'Ilhwa Chunma',
    runnerUp: 'Al-Nassr',
    thirdPlace: 'Thai Farmers Bank',
    fourthPlace: 'Saipa',
    note: 'RSSSF称1995-96，但本批统一保留1995通行届次名，与1994-95分开，不合并或折半。'
  },
  {
    season: '1996-97',
    year: 1997,
    champion: 'Pohang Steelers',
    runnerUp: 'Ilhwa Chunma',
    thirdPlace: 'Persepolis',
    fourthPlace: 'Al-Zawraa'
  },
  {
    season: '1997-98',
    year: 1998,
    champion: 'Pohang Steelers',
    runnerUp: 'Dalian Wanda',
    thirdPlace: 'Al-Hilal',
    fourthPlace: 'Persepolis',
    note: '季军赛新月4-1波斯波利斯。'
  },
  {
    season: '1998-99',
    year: 1999,
    champion: 'Jubilo Iwata',
    runnerUp: 'Esteghlal',
    thirdPlace: 'Al-Ain',
    fourthPlace: 'Dalian Wanda',
    note: '季军赛阿尔艾因3-2大连万达。'
  },
  {
    season: '1999-2000',
    year: 2000,
    champion: 'Al-Hilal',
    runnerUp: 'Jubilo Iwata',
    thirdPlace: 'Persepolis',
    fourthPlace: 'Suwon Samsung Bluewings'
  },
  {
    season: '2000-01',
    year: 2001,
    champion: 'Suwon Samsung Bluewings',
    runnerUp: 'Jubilo Iwata',
    thirdPlace: 'Persepolis',
    fourthPlace: 'Irtysh Pavlodar'
  },
  {
    season: '2001-02',
    year: 2002,
    champion: 'Suwon Samsung Bluewings',
    runnerUp: 'Anyang LG Cheetahs',
    thirdPlace: 'Esteghlal',
    fourthPlace: 'Nasaf Qarshi'
  },
  { season: '2002-03', year: 2003, champion: 'Al-Ain', runnerUp: 'BEC Tero Sasana' },
  {
    season: '2004',
    year: 2004,
    champion: 'Al-Ittihad (Jeddah)',
    runnerUp: 'Seongnam Ilhwa Chunma'
  },
  { season: '2005', year: 2005, champion: 'Al-Ittihad (Jeddah)', runnerUp: 'Al-Ain' },
  { season: '2006', year: 2006, champion: 'Jeonbuk Hyundai Motors', runnerUp: 'Al-Karamah' },
  { season: '2007', year: 2007, champion: 'Urawa Red Diamonds', runnerUp: 'Sepahan' },
  { season: '2008', year: 2008, champion: 'Gamba Osaka', runnerUp: 'Adelaide United' },
  { season: '2009', year: 2009, champion: 'Pohang Steelers', runnerUp: 'Al-Ittihad (Jeddah)' },
  { season: '2010', year: 2010, champion: 'Seongnam Ilhwa Chunma', runnerUp: 'Zob Ahan' },
  { season: '2011', year: 2011, champion: 'Al-Sadd', runnerUp: 'Jeonbuk Hyundai Motors' },
  { season: '2012', year: 2012, champion: 'Ulsan Hyundai', runnerUp: 'Al-Ahli (Jeddah)' },
  { season: '2013', year: 2013, champion: 'Guangzhou Evergrande', runnerUp: 'FC Seoul' },
  { season: '2014', year: 2014, champion: 'Western Sydney Wanderers', runnerUp: 'Al-Hilal' },
  { season: '2015', year: 2015, champion: 'Guangzhou Evergrande', runnerUp: 'Al-Ahli (Dubai)' },
  { season: '2016', year: 2016, champion: 'Jeonbuk Hyundai Motors', runnerUp: 'Al-Ain' },
  { season: '2017', year: 2017, champion: 'Urawa Red Diamonds', runnerUp: 'Al-Hilal' },
  { season: '2018', year: 2018, champion: 'Kashima Antlers', runnerUp: 'Persepolis' },
  { season: '2019', year: 2019, champion: 'Al-Hilal', runnerUp: 'Urawa Red Diamonds' },
  { season: '2020', year: 2020, champion: 'Ulsan Hyundai', runnerUp: 'Persepolis' },
  { season: '2021', year: 2021, champion: 'Al-Hilal', runnerUp: 'Pohang Steelers' },
  {
    season: '2022',
    year: 2023,
    champion: 'Urawa Red Diamonds',
    runnerUp: 'Al-Hilal',
    note: '决赛次回合延期至2023年5月6日，仍为2022届；不额外建立2023届。'
  },
  { season: '2023-24', year: 2024, champion: 'Al-Ain', runnerUp: 'Yokohama F. Marinos' },
  { season: '2024-25', year: 2025, champion: 'Al-Ahli (Jeddah)', runnerUp: 'Kawasaki Frontale' },
  {
    season: '2025-26',
    year: 2026,
    champion: 'Al-Ahli (Jeddah)',
    runnerUp: 'Machida Zelvia',
    note: '2026年4月25日决赛，吉达国民加时1-0町田泽维亚，亚军町田泽维亚现已关联，冠军吉达国民仍在库外。'
  }
];

const existingAliases: Record<string, string> = {
  ...expansionAliases('AFC'),
  'Al-Hilal': '利雅得新月',
  'Pohang Steelers': '浦项制铁',
  'Urawa Red Diamonds': '浦和红钻',
  'Ilhwa Chunma': '城南FC',
  'Seongnam Ilhwa Chunma': '城南FC',
  'Al-Ain': '阿尔艾因',
  'Al-Ittihad (Jeddah)': '吉达联合',
  'Al-Sadd': '萨德',
  'Guangzhou Evergrande': '广州队',
  'Jubilo Iwata': '磐田喜悦',
  Yomiuri: '东京绿茵',
  'Verdy Kawasaki': '东京绿茵',
  'Gamba Osaka': '大阪钢巴',
  'Kashima Antlers': '鹿岛鹿角',
  Nissan: '横滨水手',
  'Yokohama F. Marinos': '横滨水手',
  'Anyang LG Cheetahs': '首尔FC',
  'FC Seoul': '首尔FC',
  'Kawasaki Frontale': '川崎前锋',
  'Al-Nassr': '利雅得胜利',
  'Toyo Kogyo': '广岛三箭',
  'Al-Rayyan': '赖扬',
  'Furukawa Electric': '千叶市原',
  'Machida Zelvia': '町田泽维亚',
  'Suwon Samsung Bluewings': '水原三星蓝翼',
  'Al-Shabab (Riyadh)': '利雅得青年',
  'Thai Farmers Bank': '泰国农民银行'
};

export const AFC_CHAMPIONS_LEAGUE_ELITE_PATCHES: SeedCompetitionPatch[] = FINAL_ROWS.map((row) => {
  const isRoundRobin = row.season === '1986';
  const hasThirdPlaceMatch = Boolean(row.thirdPlace && !isRoundRobin);
  const names = [row.champion, row.runnerUp, row.thirdPlace, row.fourthPlace];
  const labels = ['冠军', '亚军', '季军', '殿军'];
  const placements = [
    CompetitionStandingPlacement.CHAMPION,
    CompetitionStandingPlacement.RUNNER_UP,
    CompetitionStandingPlacement.THIRD_PLACE,
    CompetitionStandingPlacement.FOURTH_PLACE
  ];
  const stage =
    row.year < 1980
      ? 'Asian_Champion_Club_Tournament'
      : Number(row.season.slice(0, 4)) < 2002
        ? 'Asian_Club_Championship'
        : Number(row.season.slice(0, 4)) < 2024
          ? 'AFC_Champions_League'
          : 'AFC_Champions_League_Elite';
  const missing = names.flatMap((name, index) =>
    name && !existingAliases[name] ? [`${labels[index]}${name}`] : []
  );
  return {
    competitionCode: AFC_CHAMPIONS_LEAGUE_ELITE_CODE,
    name: row.season,
    season: row.season,
    year: row.year,
    host: null,
    quantity: null,
    championGroupKey: null,
    championShare: null,
    standingMode: isRoundRobin
      ? CompetitionEditionStandingMode.LEAGUE_TOP_THREE
      : hasThirdPlaceMatch
        ? CompetitionEditionStandingMode.THIRD_PLACE_MATCH
        : CompetitionEditionStandingMode.FINAL_ONLY,
    externalUrl: `https://en.wikipedia.org/wiki/${row.season.replace('-', '%E2%80%93')}_${stage}`,
    remark: [
      names
        .flatMap((name, index) =>
          name
            ? [
                `${labels[index]}${existingAliases[name] ? `${existingAliases[name]}（${name}）` : name}`
              ]
            : []
        )
        .join('，') + '。',
      isRoundRobin
        ? '四队决赛循环赛，名次按最终积分榜；并非联赛赛事，不改变杯赛计分规则。'
        : hasThirdPlaceMatch
          ? '本届有季军赛，明确季殿军仅展示、不计分。'
          : '本批仅记录最终冠亚军，不推定其他名次。',
      missing.length ? `库外名次留空：${missing.join('、')}。` : null,
      row.note,
      '洲际一级杯赛，亚足联系数0.6，冠亚军9.6/4.8分；无冠军分摊，参赛队数暂留空。'
    ]
      .filter(Boolean)
      .join(' '),
    standings: names.flatMap((name, index) => {
      const clubName = name ? existingAliases[name] : undefined;
      return clubName
        ? [
            {
              placement: placements[index],
              clubName,
              remark: `当届名称：${name}；${index < 2 ? '最终冠亚军，按洲际一级杯赛计分' : '季军赛明确名次，仅展示、不计分'}。`
            }
          ]
        : [];
    })
  };
});

syncExpansionSources({
  patches: AFC_CHAMPIONS_LEAGUE_ELITE_PATCHES,
  metadata: AFC_CHAMPIONS_LEAGUE_ELITE_METADATA,
  clubs: AFC_CHAMPIONS_LEAGUE_ELITE_CLUBS,
  counts: AFC_CHAMPIONS_LEAGUE_ELITE_EXPECTED_COUNTS
});
