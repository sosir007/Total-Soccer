import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';
import { resolveTurkishClubName } from '../../../turkish-club-seeds.js';
import { TURKEY_SUPER_LIG_CLUBS } from './turkey-super-lig.js';

export const TURKEY_FIRST_LEAGUE_CODE = 'TURKEY_FIRST_LEAGUE';
export const TURKEY_FIRST_LEAGUE_URL = 'https://en.wikipedia.org/wiki/TFF_1._Lig';
export const TURKEY_FIRST_LEAGUE_CLUBS = TURKEY_SUPER_LIG_CLUBS;
export const TURKEY_FIRST_LEAGUE_METADATA: CompetitionDataMetadata = {
  competitionCode: TURKEY_FIRST_LEAGUE_CODE,
  name: '土耳其足球甲级联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    {
      label: '第二级别历届冠军；2005年后第三栏为升级附加赛胜者',
      url: 'https://www.rsssf.org/tablest/turk2champ.html'
    },
    { label: '逐季最终积分榜及分组沿革', url: TURKEY_FIRST_LEAGUE_URL },
    { label: '开塞利两队2004年交换名称', url: 'https://en.wikipedia.org/wiki/Kayseri_Erciyesspor' }
  ],
  notes: [
    '2001-02至2025-26共25届，按最终常规联赛积分榜前三；升级附加赛胜者不改记季军，2026-27未完赛不录。',
    '只关联库内球队，不新增赛事、不自动关联球员；保留来源队名，库外名次留空。青年联合Oftaş、Bursaspor B等二队或独立球队成绩不转母队。',
    '按用户确认的实体沿革，2004年前Kayserispor成绩归阿辛耶斯堡UID8481880，2004年前Erciyesspor成绩归现开塞利体育UID1875；保留历史队名。',
    '国内二级联赛实际冠亚季1/0.4/0.25分；每届单冠，无频率、规模或冠军分摊。',
    'RSSSF第二级别冠军汇总表自2005年起第三栏是附加赛胜者，不能据此认定季军；2006-07马拉蒂亚、2007-08萨卡里亚、2012-13的1461 Trabzon等按完整终榜。1461 Trabzon不归特拉布宗，Yeni Malatyaspor不归旧马拉蒂亚，Gaziantep BB不归Gaziantepspor。',
    '2003-04来源名Erciyesspor的亚军归现开塞利体育；2004-05季军及2012-13冠军归阿辛耶斯堡。'
  ]
};

const FINAL_ROWS: Array<[season: string, champion: string, runnerUp: string, third: string]> = [
  ['2001-02', 'Altay', 'Elazığspor', 'Adanaspor'],
  ['2002-03', 'Konyaspor', 'Çaykur Rizespor', 'Akçaabat Sebatspor'],
  ['2003-04', 'Sakaryaspor', 'Erciyesspor', 'Ankaraspor'],
  ['2004-05', 'Sivasspor', 'Manisaspor', 'Kayseri Erciyesspor'],
  ['2005-06', 'Bursaspor', 'Antalyaspor', 'Altay'],
  ['2006-07', 'Gençlerbirliği Oftaşspor', 'İstanbul BB', 'Malatyaspor'],
  ['2007-08', 'Kocaelispor', 'Antalyaspor', 'Sakaryaspor'],
  ['2008-09', 'Manisaspor', 'Diyarbakırspor', 'Boluspor'],
  ['2009-10', 'Kardemir Karabükspor', 'Bucaspor', 'Adanaspor'],
  ['2010-11', 'Mersin İdman Yurdu', 'Samsunspor', 'Gaziantep BB'],
  ['2011-12', 'Akhisar Belediye Gençlik ve Spor', 'Elazığspor', 'Çaykur Rizespor'],
  ['2012-13', 'Kayseri Erciyesspor', 'Çaykur Rizespor', '1461 Trabzon'],
  ['2013-14', 'İstanbul BB', 'Balıkesirspor', 'Orduspor'],
  ['2014-15', 'Kayserispor', 'Osmanlıspor', 'Alanyaspor'],
  ['2015-16', 'Adanaspor', 'Kardemir Karabükspor', 'Alanyaspor'],
  ['2016-17', 'Sivasspor', 'Yeni Malatyaspor', 'Eskişehirspor'],
  ['2017-18', 'Çaykur Rizespor', 'MKE Ankaragücü', 'Boluspor'],
  ['2018-19', 'Denizlispor', 'Gençlerbirliği', 'Hatayspor'],
  ['2019-20', 'Hatayspor', 'BB Erzurumspor', 'Adana Demirspor'],
  ['2020-21', 'Adana Demirspor', 'Giresunspor', 'Samsunspor'],
  ['2021-22', 'MKE Ankaragücü', 'Ümraniyespor', 'Bandırmaspor'],
  ['2022-23', 'Samsunspor', 'Çaykur Rizespor', 'Pendikspor'],
  ['2023-24', 'Eyüpspor', 'Göztepe', 'Sakaryaspor'],
  ['2024-25', 'Kocaelispor', 'Gençlerbirliği', 'Fatih Karagümrük'],
  ['2025-26', 'BB Erzurumspor', 'Amed Sportif', 'Esenler Erokspor']
];
export const TURKEY_FIRST_LEAGUE_PATCHES: SeedCompetitionPatch[] = FINAL_ROWS.map(
  ([season, ...sources]) => {
    const year = Number(season.slice(0, 4)) + 1;
    const names = sources.map((source) =>
      source === 'İstanbul BB' ? '伊斯坦布尔巴萨克赛尔' : resolveTurkishClubName(source, year)
    );
    const known = new Set(TURKEY_FIRST_LEAGUE_CLUBS.map((club) => club.name));
    const placements = [
      CompetitionStandingPlacement.CHAMPION,
      CompetitionStandingPlacement.RUNNER_UP,
      CompetitionStandingPlacement.THIRD_PLACE
    ];
    return {
      competitionCode: TURKEY_FIRST_LEAGUE_CODE,
      name: season,
      season,
      year,
      quantity: null,
      standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
      championShare: null,
      championGroupKey: null,
      externalUrl: `https://www.rsssf.org/tablest/tur${year < 2010 ? String(year).slice(-2) : year}.html`,
      remark: [
        `最终常规联赛前三：${sources.join('、')}。`,
        '升级附加赛胜者不改写联赛前三；库外名次留空，不自动关联球员。',
        year === 2004
          ? '亚军来源名Erciyesspor，按2004年交换名称前实体归现开塞利体育UID1875。'
          : null,
        year === 2007
          ? 'Gençlerbirliği Oftaşspor是独立球队，不归青年联合；马拉蒂亚为联赛季军，升级附加赛冠军Kasımpaşa不改记第三。'
          : null,
        year === 2013
          ? '1461 Trabzon为联赛第三，不归特拉布宗；科尼亚为附加赛胜者、联赛第六，不记季军。'
          : null,
        year === 2017 ? 'Yeni Malatyaspor独立于旧Malatyaspor，亚军不归本批马拉蒂亚体育。' : null,
        year === 2011 ? 'Gaziantep BB独立于Gaziantepspor，季军不归本批加济安泰普体育。' : null
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((clubName, index) =>
        known.has(clubName)
          ? [
              {
                placement: placements[index],
                clubName,
                remark: `最终联赛${['冠军', '亚军', '季军'][index]}；来源名${sources[index]}。`
              }
            ]
          : []
      )
    };
  }
);
