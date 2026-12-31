import { expansionAliases, syncExpansionSources } from '../../../club-expansion-sources.js';
import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const CAF_CHAMPIONS_LEAGUE_CODE = 'CAF_CHAMPIONS_LEAGUE';
export const CAF_CHAMPIONS_LEAGUE_URL = 'https://en.wikipedia.org/wiki/CAF_Champions_League';
export const CAF_CHAMPIONS_LEAGUE_METADATA: CompetitionDataMetadata = {
  competitionCode: CAF_CHAMPIONS_LEAGUE_CODE,
  name: '非洲足联冠军联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'confederation',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '赛事沿革与俱乐部累计冠亚军', url: CAF_CHAMPIONS_LEAGUE_URL },
    { label: 'RSSSF历届冠军及决赛结果', url: 'https://www.rsssf.org/tablesa/af1.html' },
    {
      label: '历届决赛：原始队名及跨年赛季',
      url: 'https://en.wikipedia.org/wiki/List_of_African_Cup_of_Champions_Clubs_and_CAF_Champions_League_finals'
    },
    {
      label: 'CAF官方：2025-26决赛日落总比分2-1 FAR Rabat',
      url: 'https://www.cafonline.com/caf-champions-league/news/sundowns-hold-off-far-rabat-to-win-second-totalenergies-caf-champions-league-title/'
    }
  ],
  notes: [
    '非足联CAF最高级别俱乐部赛事，1964年创办，首届1964-65，1997年由African Cup of Champions Clubs改为CAF Champions League，前后同一赛事连续统计。1964-65至2025-26共62届；2026-27未完赛不预录。',
    '仅关联当前库内11队34冠18亚共52条、412.8分；72个库外冠亚军名次在届次备注保留原始队名，不新增俱乐部、不自动关联球员奖杯，完整性标否。',
    '采用CLUB_CONTINENTAL_LEVEL_1_CUP，基础冠亚军16/8乘非足联系数0.6后为9.6/4.8分；不另套国家系数、频率、规模或冠军分摊。仅录最终冠亚军，不将半决赛负方推定为季殿军。',
    '首届保留1964-65，不另建1964或1965；1966至2018用自然年，2018与2018-19为不同届次，后续使用跨年赛季名称，year记录结束年。2020至2022单场决赛、2023起恢复两回合，均每届只记一次。',
    'TP Englebert两冠两亚归马赞姆贝，JE Tizi Ouzou的1981冠军归卡比利亚，Entente de Sétif的1988冠军归塞蒂夫；Raja Casablanca及ES Sahel等异名关联既有球队并保留来源名。Simba FC为乌干达队，不混入坦桑尼亚辛巴；Al-Hilal为苏丹恩图曼新月，不关联利比亚阿尔希拉。',
    '1967按CAF最终授冠记录TP Englebert冠军、Asante Kotoko亚军；2018-19决赛中断后按最终裁定ES Tunis冠军、Wydad AC亚军，不重复建重赛届次。各届全赛事参赛数尚未逐一核实，留空；不将决赛两队写成参赛数量。'
  ]
};

export const CAF_CHAMPIONS_LEAGUE_CLUBS: SeedClub[] = [
  { uid: '106756', name: '开罗国民', countryName: '埃及' },
  { uid: '106755', name: '扎马雷克', countryName: '埃及' },
  { uid: '5341691', name: '马赞姆贝', countryName: '民主刚果' },
  { uid: '1201001', name: '卡萨布兰卡维达德', countryName: '摩洛哥' },
  { uid: '1201011', name: '卡萨布兰卡拉贾', countryName: '摩洛哥' },
  { uid: '5340072', name: '卡比利亚', countryName: '阿尔及利亚' },
  { uid: '5340079', name: '塞蒂夫', countryName: '阿尔及利亚' },
  { uid: '131255', name: '沙希尔星', countryName: '突尼斯' },
  { uid: '5340073', name: '阿尔及尔穆卢迪亚', countryName: '阿尔及利亚' },
  { uid: '529013', name: '奥兰穆卢迪亚', countryName: '阿尔及利亚' },
  { uid: '5340080', name: 'USM阿尔及尔', countryName: '阿尔及利亚' }
];
export const CAF_CHAMPIONS_LEAGUE_EXPECTED = { editions: 62, standings: 52 };
export const CAF_CHAMPIONS_LEAGUE_EXPECTED_COUNTS: Record<string, [number, number]> = {
  开罗国民: [12, 5],
  扎马雷克: [5, 3],
  马赞姆贝: [5, 2],
  卡萨布兰卡维达德: [3, 3],
  卡萨布兰卡拉贾: [3, 1],
  卡比利亚: [2, 0],
  塞蒂夫: [2, 0],
  沙希尔星: [1, 2],
  阿尔及尔穆卢迪亚: [1, 0],
  奥兰穆卢迪亚: [0, 1],
  USM阿尔及尔: [0, 1]
};
export const CAF_CHAMPIONS_LEAGUE_EXPECTED_SCORES: Record<string, number> = {
  开罗国民: 139.2,
  扎马雷克: 62.4,
  马赞姆贝: 57.6,
  卡萨布兰卡维达德: 43.2,
  卡萨布兰卡拉贾: 33.6,
  卡比利亚: 19.2,
  塞蒂夫: 19.2,
  沙希尔星: 19.2,
  阿尔及尔穆卢迪亚: 9.6,
  奥兰穆卢迪亚: 4.8,
  USM阿尔及尔: 4.8
};
const SOURCE_CLUBS: Record<string, string> = {
  ...expansionAliases('CAF'),
  'Al Ahly': '开罗国民',
  'Zamalek SC': '扎马雷克',
  'TP Englebert': '马赞姆贝',
  'TP Mazembe': '马赞姆贝',
  'Wydad AC': '卡萨布兰卡维达德',
  'Raja Casablanca': '卡萨布兰卡拉贾',
  'JE Tizi Ouzou': '卡比利亚',
  'JS Kabylie': '卡比利亚',
  'Entente de Sétif': '塞蒂夫',
  'ES Sétif': '塞蒂夫',
  'ES Sahel': '沙希尔星',
  'Étoile du Sahel': '沙希尔星',
  'MC Alger': '阿尔及尔穆卢迪亚',
  'MC Oran': '奥兰穆卢迪亚',
  'USM Alger': 'USM阿尔及尔'
};

// 保留全部62届原始决赛队名，库外队只留来源，不能按相似名称关联。
export const CAF_CHAMPIONS_LEAGUE_FINALS: Array<
  [season: string, year: number, champion: string, runnerUp: string, note?: string]
> = [
  [
    '1964-65',
    1965,
    'Oryx Douala',
    'Stade Malien',
    '首届1964年开赛、1965年结束，单场决赛Oryx Douala 2-1 Stade Malien。'
  ],
  ['1966', 1966, "Stade d'Abidjan", 'Real Bamako'],
  [
    '1967',
    1967,
    'TP Englebert',
    'Asante Kotoko',
    '两回合均战平，Asante Kotoko未参加追加决胜赛，CAF授予TP Englebert冠军。'
  ],
  ['1968', 1968, 'TP Englebert', 'Étoile Filante'],
  ['1969', 1969, 'Ismaily', 'TP Englebert'],
  ['1970', 1970, 'Asante Kotoko', 'TP Englebert'],
  [
    '1971',
    1971,
    'Canon Yaoundé',
    'Asante Kotoko',
    '两回合各胜一场，追加决胜赛中断后最终授予Canon Yaoundé冠军。'
  ],
  ['1972', 1972, 'Hafia FC', 'Simba FC'],
  ['1973', 1973, 'Vita Club', 'Asante Kotoko'],
  ['1974', 1974, 'CARA Brazzaville', 'Ghazl El Mahalla'],
  ['1975', 1975, 'Hafia FC', 'Enugu Rangers'],
  ['1976', 1976, 'MC Alger', 'Hafia FC', '两回合各3-0，总比分3-3，MC Alger点球4-1获胜。'],
  ['1977', 1977, 'Hafia FC', 'Hearts of Oak'],
  ['1978', 1978, 'Canon Yaoundé', 'Hafia FC'],
  ['1979', 1979, 'Union Douala', 'Hearts of Oak'],
  ['1980', 1980, 'Canon Yaoundé', 'AS Bilima'],
  ['1981', 1981, 'JE Tizi Ouzou', 'Vita Club', 'JE Tizi Ouzou为JS Kabylie（卡比利亚）历史名称。'],
  ['1982', 1982, 'Al Ahly', 'Asante Kotoko'],
  ['1983', 1983, 'Asante Kotoko', 'Al Ahly'],
  ['1984', 1984, 'Zamalek SC', 'Shooting Stars'],
  ['1985', 1985, 'FAR Rabat', 'AS Bilima'],
  ['1986', 1986, 'Zamalek SC', 'Africa Sports'],
  ['1987', 1987, 'Al Ahly', 'Al-Hilal'],
  [
    '1988',
    1988,
    'Entente de Sétif',
    'Iwuanyanwu Nationale',
    'Entente de Sétif为ES Sétif（塞蒂夫）历史名称。'
  ],
  ['1989', 1989, 'Raja Casablanca', 'MC Oran', '总比分1-1，Raja Casablanca点球4-2获胜。'],
  ['1990', 1990, 'JS Kabylie', 'Nkana Red Devils', '总比分1-1，JS Kabylie点球5-3获胜。'],
  ['1991', 1991, 'Club Africain', 'SC Villa'],
  ['1992', 1992, 'Wydad AC', 'Al-Hilal'],
  ['1993', 1993, 'Zamalek SC', 'Asante Kotoko', '两回合均0-0，Zamalek点球7-6获胜。'],
  ['1994', 1994, 'ES Tunis', 'Zamalek SC'],
  ['1995', 1995, 'Orlando Pirates', 'ASEC Mimosas'],
  ['1996', 1996, 'Zamalek SC', 'Shooting Stars', '总比分3-3，Zamalek点球5-4获胜。'],
  [
    '1997',
    1997,
    'Raja Casablanca',
    'Obuasi Goldfields',
    '改用CAF Champions League名称，与此前非洲冠军俱乐部杯连续统计；Raja Casablanca点球5-4获胜。'
  ],
  ['1998', 1998, 'ASEC Mimosas', 'Dynamos FC'],
  ['1999', 1999, 'Raja Casablanca', 'ES Tunis', '两回合均0-0，Raja Casablanca点球4-3获胜。'],
  ['2000', 2000, 'Hearts of Oak', 'ES Tunis'],
  ['2001', 2001, 'Al Ahly', 'Mamelodi Sundowns'],
  ['2002', 2002, 'Zamalek SC', 'Raja Casablanca'],
  ['2003', 2003, 'Enyimba', 'Ismaily'],
  ['2004', 2004, 'Enyimba', 'ES Sahel', '总比分3-3，Enyimba点球5-3获胜。'],
  ['2005', 2005, 'Al Ahly', 'Étoile du Sahel'],
  ['2006', 2006, 'Al Ahly', 'CS Sfaxien'],
  ['2007', 2007, 'ES Sahel', 'Al Ahly'],
  ['2008', 2008, 'Al Ahly', 'Coton Sport'],
  ['2009', 2009, 'TP Mazembe', 'Heartland FC'],
  ['2010', 2010, 'TP Mazembe', 'ES Tunis'],
  ['2011', 2011, 'ES Tunis', 'Wydad AC'],
  ['2012', 2012, 'Al Ahly', 'ES Tunis'],
  ['2013', 2013, 'Al Ahly', 'Orlando Pirates'],
  ['2014', 2014, 'ES Sétif', 'AS Vita Club', '总比分3-3，ES Sétif凭客场进球夺冠。'],
  ['2015', 2015, 'TP Mazembe', 'USM Alger'],
  ['2016', 2016, 'Mamelodi Sundowns', 'Zamalek SC'],
  ['2017', 2017, 'Wydad AC', 'Al Ahly'],
  ['2018', 2018, 'ES Tunis', 'Al Ahly', '本届是2018自然年赛事，与其后的2018-19赛季分开。'],
  [
    '2018-19',
    2019,
    'ES Tunis',
    'Wydad AC',
    '第二回合中断后按最终裁定记ES Tunis冠军、Wydad AC亚军；仅一届，不重复登记重赛或处罚结果。'
  ],
  ['2019-20', 2020, 'Al Ahly', 'Zamalek SC', '单场决赛Al Ahly 2-1 Zamalek，仍属2019-20赛季。'],
  ['2020-21', 2021, 'Al Ahly', 'Kaizer Chiefs', '单场决赛Al Ahly 3-0 Kaizer Chiefs。'],
  ['2021-22', 2022, 'Wydad AC', 'Al Ahly', '单场决赛Wydad AC 2-0 Al Ahly。'],
  ['2022-23', 2023, 'Al Ahly', 'Wydad AC', '恢复两回合决赛，Al Ahly总比分3-2 Wydad AC。'],
  ['2023-24', 2024, 'Al Ahly', 'ES Tunis', 'Al Ahly总比分1-0 ES Tunis。'],
  ['2024-25', 2025, 'Pyramids', 'Mamelodi Sundowns', 'Pyramids总比分3-2 Mamelodi Sundowns。'],
  [
    '2025-26',
    2026,
    'Mamelodi Sundowns',
    'FAR Rabat',
    'Mamelodi Sundowns总比分2-1 FAR Rabat，2026-05-24完赛；2026-27未完赛不录。'
  ]
];
const placements = [CompetitionStandingPlacement.CHAMPION, CompetitionStandingPlacement.RUNNER_UP];
const labels = ['冠军', '亚军'];
export const CAF_CHAMPIONS_LEAGUE_PATCHES: SeedCompetitionPatch[] = CAF_CHAMPIONS_LEAGUE_FINALS.map(
  ([season, year, champion, runnerUp, note]) => {
    const names = [champion, runnerUp];
    const missing = names.flatMap((name, index) =>
      SOURCE_CLUBS[name] ? [] : [labels[index] + name]
    );
    const sourceSeason = season.replace('-', '–');
    const era = year <= 1996 ? 'African_Cup_of_Champions_Clubs' : 'CAF_Champions_League';
    return {
      competitionCode: CAF_CHAMPIONS_LEAGUE_CODE,
      name: season,
      season,
      year,
      quantity: null,
      host: null,
      externalUrl: 'https://en.wikipedia.org/wiki/' + sourceSeason + '_' + era,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championGroupKey: null,
      championShare: null,
      includeInStats: true,
      remark: [
        '冠军' + champion + '，亚军' + runnerUp + '。',
        note,
        missing.length ? '库外名次留空：' + missing.join('、') + '。' : null
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, index) =>
        SOURCE_CLUBS[name]
          ? [
              {
                placement: placements[index],
                clubName: SOURCE_CLUBS[name],
                remark: '来源名' + name + '。'
              }
            ]
          : []
      )
    };
  }
);

syncExpansionSources({
  patches: CAF_CHAMPIONS_LEAGUE_PATCHES,
  metadata: CAF_CHAMPIONS_LEAGUE_METADATA,
  clubs: CAF_CHAMPIONS_LEAGUE_CLUBS,
  expected: CAF_CHAMPIONS_LEAGUE_EXPECTED,
  counts: CAF_CHAMPIONS_LEAGUE_EXPECTED_COUNTS,
  scores: CAF_CHAMPIONS_LEAGUE_EXPECTED_SCORES,
  units: [9.6, 4.8]
});
