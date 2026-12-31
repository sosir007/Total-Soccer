import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const PARAGUAY_PRIMERA_DIVISION_CODE = 'PARAGUAY_PRIMERA_DIVISION';
export const PARAGUAY_PRIMERA_DIVISION_URL =
  'https://en.wikipedia.org/wiki/Paraguayan_Primera_Divisi%C3%B3n';
const historyUrl = 'https://www.rsssf.org/tablesp/parahist.html';
const championsUrl = 'https://www.rsssf.org/tablesp/parachamp.html';
const annualUrl = (year: number) =>
  `https://www.rsssf.org/tablesp/para${year < 2010 ? String(year).slice(-2) : year}.html`;
export const PARAGUAY_PRIMERA_DIVISION_METADATA: CompetitionDataMetadata = {
  competitionCode: PARAGUAY_PRIMERA_DIVISION_CODE,
  name: '巴拉圭足球甲级联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '赛事沿革及正式历届冠亚军', url: PARAGUAY_PRIMERA_DIVISION_URL },
    { label: 'RSSSF历届冠亚军索引', url: championsUrl },
    { label: 'RSSSF1906至1959逐季终榜、总决赛及附加赛', url: historyUrl },
    ...[
      ...Array.from({ length: 11 }, (_, i) => 1960 + i),
      ...Array.from({ length: 46 }, (_, i) => 1981 + i)
    ].map((year) => ({ label: `${year}最终排名及赛制`, url: annualUrl(year) })),
    { label: 'APF官方2026终榜', url: 'https://www.apf.org.py/' }
  ],
  notes: [
    '1906创办、1935职业化，历史沿革与现行Copa de Primera、División de Honor统一，不拆赛事。1908、1922、1932至1934无正式冠军，不建授冠届次。',
    '1906至2026共135个正式冠军届次。1996至2007开幕、闭幕阶段不单独授全国冠军；2008起两阶段各为正式冠军，每自然年两冠各分摊一半冠军分，次数不减，亚季不减分。',
    '仅关联现有亚松森奥林匹亚102924、波特诺山丘1445、巴拉圭国民5280337；49冠27亚13季、35冠39亚12季、9冠12亚14季，共210条、491.8分。库外已核名次保留来源，不新增球队，不自动关联球员。',
    '普通国内一级联赛4/1.6/1分；2008起冠军2分。没有额外国家或足联系数，不改荣誉规则。',
    '最终季军未确认、共享亚军占据第三位、部分淘汰赛无季军依据时留空；共47届未设置单独季军，不把阶段积分榜、全年累计榜、半决赛负者或解放者杯资格赛排名直接当全国季军。dataComplete=false。',
    '1917最终Libertad击败Olimpia；1926依维基主表及RSSSF逐年表给Olimpia亚军，保留RSSSF总索引冲突说明；1927、1952、1953、1957、1964采用共同亚军。',
    '2020 Clausura按决赛Olimpia冠军、Guaraní亚军，预赛Nacional第二与Cerro第三不记为最终亚季军。2026两短赛均已结束，2027未赛不录。',
    '登记1月更新批次，每年检查两项短赛最终名次；参赛总数未逐届核实则留空，2008后通常12队、2021两届10队。'
  ]
};

// 仅用于预检现有实体，不传给通用seed创建或改写俱乐部。
export const PARAGUAY_PRIMERA_DIVISION_CLUBS: Array<SeedClub & { uid: string }> = [
  { uid: '102924', name: '亚松森奥林匹亚', countryName: '巴拉圭', confederationCode: 'CONMEBOL' },
  { uid: '1445', name: '波特诺山丘', countryName: '巴拉圭', confederationCode: 'CONMEBOL' },
  { uid: '5280337', name: '巴拉圭国民', countryName: '巴拉圭', confederationCode: 'CONMEBOL' }
];
export const PARAGUAY_PRIMERA_DIVISION_EXPECTED = { editions: 135, standings: 210 };
export const PARAGUAY_PRIMERA_DIVISION_EXPECTED_COUNTS: Record<string, [number, number, number]> = {
  亚松森奥林匹亚: [49, 27, 13],
  波特诺山丘: [35, 39, 12],
  巴拉圭国民: [9, 12, 14]
};
export const PARAGUAY_PRIMERA_DIVISION_EXPECTED_SCORES: Record<string, number> = {
  亚松森奥林匹亚: 230.2,
  波特诺山丘: 198.4,
  巴拉圭国民: 63.2
};

// [赛季, 全国冠军, 全国亚军（含并列）, 明确的全国第三；null不作推定]
export const PARAGUAY_PRIMERA_DIVISION_PODIUMS: Array<[string, string, string[], string | null]> = [
  ['1906', 'Guaraní', ['Olimpia'], 'Libertad'],
  ['1907', 'Guaraní', ['Olimpia'], 'Libertad'],
  ['1909', 'Nacional', ['Libertad'], 'Olimpia'],
  ['1910', 'Libertad', ['Atlántida'], null],
  ['1911', 'Nacional', ['Atlántida'], 'Sol de América'],
  ['1912', 'Olimpia', ['Sol de América'], 'Nacional'],
  ['1913', 'Cerro Porteño', ['Sol de América'], 'Nacional'],
  ['1914', 'Olimpia', ['Cerro Porteño'], 'River Plate'],
  ['1915', 'Cerro Porteño', ['Olimpia'], 'Guaraní'],
  ['1916', 'Olimpia', ['Guaraní'], 'Nacional'],
  ['1917', 'Libertad', ['Olimpia'], null],
  ['1918', 'Cerro Porteño', ['Nacional'], 'Olimpia'],
  ['1919', 'Cerro Porteño', ['River Plate'], null],
  ['1920', 'Libertad', ['Olimpia'], 'Cerro Porteño'],
  ['1921', 'Guaraní', ['Nacional'], 'Sol de América'],
  ['1923', 'Guaraní', ['Olimpia'], 'Libertad'],
  ['1924', 'Nacional', ['Libertad'], 'Olimpia'],
  ['1925', 'Olimpia', ['Guaraní'], null],
  ['1926', 'Nacional', ['Olimpia'], 'River Plate'],
  ['1927', 'Olimpia', ['Libertad', 'Nacional'], null],
  ['1928', 'Olimpia', ['Libertad'], 'Nacional'],
  ['1929', 'Olimpia', ['Libertad'], 'Sportivo Luqueño'],
  ['1930', 'Libertad', ['River Plate'], null],
  ['1931', 'Olimpia', ['Libertad'], null],
  ['1935', 'Cerro Porteño', ['Sol de América'], 'Libertad'],
  ['1936', 'Olimpia', ['Atlántida'], null],
  ['1937', 'Olimpia', ['Cerro Porteño'], 'Guaraní'],
  ['1938', 'Olimpia', ['Cerro Porteño'], 'Libertad'],
  ['1939', 'Cerro Porteño', ['Olimpia'], 'Nacional'],
  ['1940', 'Cerro Porteño', ['Sol de América'], 'Guaraní'],
  ['1941', 'Cerro Porteño', ['Olimpia'], 'Nacional'],
  ['1942', 'Nacional', ['Cerro Porteño'], 'Guaraní'],
  ['1943', 'Libertad', ['Olimpia'], 'Sol de América'],
  ['1944', 'Cerro Porteño', ['Libertad'], 'Guaraní'],
  ['1945', 'Libertad', ['Cerro Porteño'], 'Presidente Hayes'],
  ['1946', 'Nacional', ['Sol de América'], 'Cerro Porteño'],
  ['1947', 'Olimpia', ['Guaraní'], 'Nacional'],
  ['1948', 'Olimpia', ['Cerro Porteño'], 'Sportivo Luqueño'],
  ['1949', 'Guaraní', ['Nacional'], 'Cerro Porteño'],
  ['1950', 'Cerro Porteño', ['Libertad'], 'Olimpia'],
  ['1951', 'Sportivo Luqueño', ['Cerro Porteño'], 'Nacional'],
  ['1952', 'Presidente Hayes', ['Sol de América', 'Libertad'], null],
  ['1953', 'Sportivo Luqueño', ['Cerro Porteño', 'Libertad'], null],
  ['1954', 'Cerro Porteño', ['Libertad'], 'Olimpia'],
  ['1955', 'Libertad', ['Olimpia'], 'Cerro Porteño'],
  ['1956', 'Olimpia', ['Libertad'], null],
  ['1957', 'Olimpia', ['Cerro Porteño', 'Sol de América', 'Guaraní'], null],
  ['1958', 'Olimpia', ['Cerro Porteño'], 'Guaraní'],
  ['1959', 'Olimpia', ['Cerro Porteño'], 'Sportivo Luqueño'],
  ['1960', 'Olimpia', ['Cerro Porteño'], 'Sportivo Luqueño'],
  ['1961', 'Cerro Porteño', ['Olimpia'], 'Sportivo Luqueño'],
  ['1962', 'Olimpia', ['Nacional'], 'River Plate'],
  ['1963', 'Cerro Porteño', ['Olimpia'], 'River Plate'],
  ['1964', 'Guaraní', ['Cerro Porteño', 'Nacional'], null],
  ['1965', 'Olimpia', ['Guaraní'], 'Cerro Porteño'],
  ['1966', 'Cerro Porteño', ['Guaraní'], 'Olimpia'],
  ['1967', 'Guaraní', ['Libertad'], 'Olimpia'],
  ['1968', 'Olimpia', ['Cerro Porteño'], null],
  ['1969', 'Guaraní', ['Olimpia'], 'Cerro Porteño'],
  ['1970', 'Cerro Porteño', ['Guaraní'], null],
  ['1971', 'Olimpia', ['Cerro Porteño'], null],
  ['1972', 'Cerro Porteño', ['Olimpia'], null],
  ['1973', 'Cerro Porteño', ['Olimpia'], null],
  ['1974', 'Cerro Porteño', ['Olimpia'], null],
  ['1975', 'Olimpia', ['Sportivo Luqueño'], null],
  ['1976', 'Libertad', ['Cerro Porteño'], null],
  ['1977', 'Cerro Porteño', ['Libertad'], null],
  ['1978', 'Olimpia', ['Sol de América'], null],
  ['1979', 'Olimpia', ['Sol de América'], null],
  ['1980', 'Olimpia', ['Cerro Porteño'], null],
  ['1981', 'Olimpia', ['Sol de América'], null],
  ['1982', 'Olimpia', ['Nacional'], null],
  ['1983', 'Olimpia', ['Sportivo Luqueño'], 'Libertad'],
  ['1984', 'Guaraní', ['Cerro Porteño'], 'Olimpia'],
  ['1985', 'Olimpia', ['Nacional'], 'Sol de América'],
  ['1986', 'Sol de América', ['Olimpia'], 'Cerro Porteño'],
  ['1987', 'Cerro Porteño', ['Olimpia'], null],
  ['1988', 'Olimpia', ['Sol de América'], 'Libertad'],
  ['1989', 'Olimpia', ['Guaraní'], 'Cerro Porteño'],
  ['1990', 'Cerro Porteño', ['Libertad'], null],
  ['1991', 'Sol de América', ['Cerro Porteño'], null],
  ['1992', 'Cerro Porteño', ['Libertad'], null],
  ['1993', 'Olimpia', ['Cerro Porteño'], null],
  ['1994', 'Cerro Porteño', ['Olimpia'], null],
  ['1995', 'Olimpia', ['Cerro Porteño'], null],
  ['1996', 'Cerro Porteño', ['Guaraní'], null],
  ['1997', 'Olimpia', ['Cerro Porteño'], null],
  ['1998', 'Olimpia', ['Cerro Porteño'], null],
  ['1999', 'Olimpia', ['Cerro Porteño'], null],
  ['2000', 'Olimpia', ['Guaraní'], null],
  ['2001', 'Cerro Porteño', ['Sportivo Luqueño'], null],
  ['2002', 'Libertad', ['12 de Octubre'], null],
  ['2003', 'Libertad', ['Guaraní'], null],
  ['2004', 'Cerro Porteño', ['Libertad'], null],
  ['2005', 'Cerro Porteño', ['Libertad'], null],
  ['2006', 'Libertad', ['Cerro Porteño'], null],
  ['2007', 'Libertad', ['Sportivo Luqueño'], null],
  ['2008 Apertura', 'Libertad', ['Nacional'], 'Cerro Porteño'],
  ['2008 Clausura', 'Libertad', ['Guaraní'], 'Sol de América'],
  ['2009 Apertura', 'Cerro Porteño', ['Libertad'], 'Nacional'],
  ['2009 Clausura', 'Nacional', ['Libertad'], 'Guaraní'],
  ['2010 Apertura', 'Guaraní', ['Cerro Porteño'], 'Olimpia'],
  ['2010 Clausura', 'Libertad', ['Cerro Porteño'], 'Nacional'],
  ['2011 Apertura', 'Nacional', ['Olimpia'], 'Libertad'],
  ['2011 Clausura', 'Olimpia', ['Cerro Porteño'], 'Libertad'],
  ['2012 Apertura', 'Cerro Porteño', ['Olimpia'], 'Libertad'],
  ['2012 Clausura', 'Libertad', ['Nacional'], 'Guaraní'],
  ['2013 Apertura', 'Nacional', ['Guaraní'], 'Cerro Porteño'],
  ['2013 Clausura', 'Cerro Porteño', ['Libertad'], 'Deportivo Capiatá'],
  ['2014 Apertura', 'Libertad', ['Guaraní'], 'Olimpia'],
  ['2014 Clausura', 'Libertad', ['Cerro Porteño'], 'Guaraní'],
  ['2015 Apertura', 'Cerro Porteño', ['Guaraní'], 'Libertad'],
  ['2015 Clausura', 'Olimpia', ['Cerro Porteño'], 'Guaraní'],
  ['2016 Apertura', 'Libertad', ['Olimpia'], 'Sol de América'],
  ['2016 Clausura', 'Guaraní', ['Olimpia'], 'Libertad'],
  ['2017 Apertura', 'Libertad', ['Guaraní'], 'Olimpia'],
  ['2017 Clausura', 'Cerro Porteño', ['Olimpia'], 'Guaraní'],
  ['2018 Apertura', 'Olimpia', ['Cerro Porteño'], 'Libertad'],
  ['2018 Clausura', 'Olimpia', ['Cerro Porteño'], 'Libertad'],
  ['2019 Apertura', 'Olimpia', ['Cerro Porteño'], 'Libertad'],
  ['2019 Clausura', 'Olimpia', ['Libertad'], 'Cerro Porteño'],
  ['2020 Apertura', 'Cerro Porteño', ['Olimpia'], 'Libertad'],
  ['2020 Clausura', 'Olimpia', ['Guaraní'], null],
  ['2021 Apertura', 'Libertad', ['Olimpia'], 'Nacional'],
  ['2021 Clausura', 'Cerro Porteño', ['Guaraní'], 'Sol de América'],
  ['2022 Apertura', 'Libertad', ['Cerro Porteño'], 'Olimpia'],
  ['2022 Clausura', 'Olimpia', ['Cerro Porteño'], 'Nacional'],
  ['2023 Apertura', 'Libertad', ['Cerro Porteño'], 'Sportivo Trinidense'],
  ['2023 Clausura', 'Libertad', ['Cerro Porteño'], 'Nacional'],
  ['2024 Apertura', 'Libertad', ['Cerro Porteño'], 'Olimpia'],
  ['2024 Clausura', 'Olimpia', ['Guaraní'], '2 de Mayo'],
  ['2025 Apertura', 'Libertad', ['Cerro Porteño'], 'Guaraní'],
  ['2025 Clausura', 'Cerro Porteño', ['Guaraní'], 'Nacional'],
  ['2026 Apertura', 'Olimpia', ['Nacional'], 'Cerro Porteño'],
  ['2026 Clausura', 'Olimpia', ['Nacional'], 'Libertad']
];
const specialNotes: Record<string, string> = {
  '1914': '冠军沿用正式历届名单；逐年资料对争冠附加赛是否实际举行有分歧，不重复建届。',
  '1915': '采用最终表及附加赛，不取9月25日中途榜；Nacional最终第五。',
  '1917':
    'Olimpia先获常规联赛第一，11月4日全国总决赛0-1负Libertad；正式冠军Libertad、亚军Olimpia。Olimpia阶段第一不另授冠军，全国季军未明确。',
  '1919': '逐年资料缺Sol de América积分，Olimpia最终是否第三不能确认，留空。',
  '1925': '逐年档案注明Nacional可能第三或第四，季军留空。',
  '1926':
    '采用当前维基主表及RSSSF逐年最终表：Nacional冠军、Olimpia亚军。RSSSF冠军索引列River Plate与Sol de América共同亚军，与逐年表冲突；保留分歧说明。',
  '1927': 'Nacional与Libertad同21分，按正式历届主表同列亚军，不另授季军。',
  '1928': '1929年7月补赛决定冠军，仍归1928届，不重复建1929冠军。',
  '1931': '延至1932年6月26日完赛，仍归1931届；档案只明确最终冠亚军。',
  '1936':
    '联赛中止，1937年2月正式授予Olimpia冠军；采用正式历届表Atlántida亚军，不将中止表同分的Nacional自行记季军。',
  '1942':
    'Nacional与Cerro Porteño同26分；冠军附加赛Nacional首回合3-0，次回合对手退出，Nacional夺冠。',
  '1944': 'Libertad与Guaraní同24分；亚军附加赛Libertad5-2获胜。',
  '1946': 'Sol de América与Cerro Porteño同24分；亚军附加赛Sol获胜，Cerro最终第三。',
  '1952': 'Sol de América、Libertad共同亚军，无单独第三。',
  '1953': 'Cerro Porteño、Libertad共同亚军，无单独第三。',
  '1955': '采用最终累计榜Libertad、Olimpia、Cerro Porteño，不取第二阶段第一Cerro Porteño。',
  '1956': '阶段优胜者Olimpia与Libertad争冠，Olimpia两回合1-0、5-1取胜；只记一次年度冠军。',
  '1957': 'Cerro Porteño、Sol de América、Guaraní同16分，来源明确三队共享亚军，无单独第三。',
  '1961': '三队同分后附加赛：Cerro Porteño7分、Olimpia5分、Sportivo Luqueño0分。',
  '1964':
    '正式历届主表将Cerro Porteño、Nacional同列亚军；逐年表将二者同22分列第二、第三，本库采用共同亚军，不重复记Nacional季军。',
  '1965': '取全国联赛最终榜及争冠附加赛，不取Copa Asunción、Torneo de Honor或三年降级平均榜。',
  '1967': 'Libertad与Olimpia同33分，亚军附加赛后Libertad第二、Olimpia第三。',
  '1970': '全国决赛Cerro Porteño3-0Guaraní，未确认全国第三。',
  '1981': '取年度总决赛Olimpia对Sol de América，不将第二阶段附加赛第三当全国季军。',
  '1982': '只明确Olimpia31分、Nacional29分的最终前二，不取首轮、次轮阶段榜。',
  '1983': '取全国最终冠军附加赛Olimpia、Sportivo Luqueño、Libertad。',
  '1984': '取含奖励分的最终争冠组Guaraní、Cerro Porteño、Olimpia。',
  '1985': '取最终六队争冠组Olimpia、Nacional、Sol de América。',
  '1986': '取最终争冠组含奖励分：Sol de América9分、Olimpia8分、Cerro Porteño7分。',
  '1987':
    'Cerro Porteño连赢三阶段直接夺冠，Olimpia为正式亚军；不把后续解放者杯资格组其他排名自行换算全国季军。',
  '1988': '取含奖励分的最终争冠组Olimpia、Sol de América、Libertad。',
  '1990': '取全国决赛Cerro Porteño对Libertad，半决赛负者不推定季军。',
  '1991': '取全国决赛Sol de América对Cerro Porteño，半决赛负者Olimpia、Guaraní不推定季军。',
  '1992':
    '全国决赛Cerro Porteño击败Libertad；Olimpia后获解放者杯资格不改变冠亚军，也不据此授季军。',
  '1993': '提前结束但正式授予Olimpia冠军、Cerro Porteño亚军；不把未完争冠组第三自动授季军。',
  '1994': '按冠军附加赛后Cerro Porteño冠军、Olimpia亚军，不把累计榜第一Olimpia记为冠军。',
  '1995': '年度决赛Olimpia点球胜Cerro Porteño；Nacional、Guaraní为半决赛负者，无明确季军赛。',
  '2000': 'Olimpia赢两阶段，Guaraní赢亚军附加赛；后续解放者杯资格组不作为全国第三。',
  '2001':
    'Cerro Porteño赢两阶段，Sportivo Luqueño亚军附加赛点球胜Guaraní；后续资格组排名不作为全国第三，Olimpia不据此授季军。',
  '2003': 'Libertad赢两阶段，Guaraní赢亚军附加赛；Olimpia赢解放者杯资格组不据此授联赛季军。',
  '2004': 'Cerro Porteño赢两阶段，Libertad两阶段均第二；Nacional闭幕阶段第三不计年度季军。',
  '2005':
    'Cerro Porteño赢两阶段，Libertad亚军附加赛胜Guaraní；Nacional累计第二不代替正式亚军，也不自行换算季军。',
  '2007':
    'Luqueño开幕阶段第一、Libertad闭幕阶段第一；年度决赛Libertad两回合1-1、2-0夺冠，只记一个年度冠军，不把阶段第三当全国季军。',
  '2015 Clausura': 'Olimpia与Cerro Porteño同44分，冠军附加赛Olimpia获胜。',
  '2020 Clausura':
    '预赛后淘汰赛，决赛Olimpia2-2Guaraní、点球5-4；Nacional预赛第二、Cerro Porteño预赛第三不能记最终亚季军。',
  '2026 Apertura': '已完赛，最终Olimpia49分、Nacional39分、Cerro Porteño38分。',
  '2026 Clausura': '截至2026-12-18已完赛，APF官网22轮终榜Olimpia51分、Nacional41分、Libertad40分。'
};

const clubNames: Record<string, string> = {
  Olimpia: '亚松森奥林匹亚',
  'Cerro Porteño': '波特诺山丘',
  Nacional: '巴拉圭国民'
};
const placements = [
  CompetitionStandingPlacement.CHAMPION,
  CompetitionStandingPlacement.RUNNER_UP,
  CompetitionStandingPlacement.THIRD_PLACE
];
const labels = ['冠军', '亚军', '季军'];

export const PARAGUAY_PRIMERA_DIVISION_PATCHES: SeedCompetitionPatch[] =
  PARAGUAY_PRIMERA_DIVISION_PODIUMS.map(([season, champion, runners, third]) => {
    const year = Number(season.slice(0, 4));
    const ranked = [[champion], runners, third ? [third] : []];
    const missing = ranked.flatMap((names, i) =>
      names.filter((name) => !clubNames[name]).map((name) => `${labels[i]}${name}`)
    );
    return {
      competitionCode: PARAGUAY_PRIMERA_DIVISION_CODE,
      name: season,
      season,
      year,
      quantity: year >= 2008 ? (year === 2021 ? 10 : 12) : null,
      host: '巴拉圭',
      externalUrl:
        year <= 1959 ? historyUrl : year >= 1971 && year <= 1980 ? championsUrl : annualUrl(year),
      standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
      includeInStats: true,
      championShare: year >= 2008 ? 2 : null,
      championGroupKey: year >= 2008 ? String(year) : null,
      remark: [
        ranked
          .map((names, i) =>
            names.length
              ? `全国${labels[i]}：${names.map((name) => clubNames[name] ?? name).join('、')}`
              : '未确认单独全国季军，不作推定'
          )
          .join('；') + '。',
        missing.length ? `库外已核名次留空：${missing.join('、')}。` : null,
        specialNotes[season],
        year >= 1996 && year <= 2007
          ? '只记年度全国冠军，开幕/闭幕阶段不另授冠；阶段与资格赛排名不直接作为全国季军。'
          : null,
        year >= 2008 ? '本年度两个正式短赛冠军各2分，次数不减；亚季军仍为1.6/1分。' : null
      ]
        .filter(Boolean)
        .join(' '),
      standings: ranked.flatMap((names, i) =>
        names.flatMap((sourceName, order) =>
          clubNames[sourceName]
            ? [
                {
                  placement: placements[i],
                  clubName: clubNames[sourceName],
                  standingOrder: order,
                  remark: `来源队名${sourceName}；${season}全国最终${labels[i]}${names.length > 1 ? '（并列）' : ''}。`
                }
              ]
            : []
        )
      )
    };
  });
