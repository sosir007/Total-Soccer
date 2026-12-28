import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';
import { resolveTurkishClubName } from '../../../turkish-club-seeds.js';
import { TURKEY_SUPER_LIG_CLUBS } from './turkey-super-lig.js';

export const TURKEY_SECOND_DIVISION_CODE = 'TURKEY_SECOND_DIVISION';
export const TURKEY_SECOND_DIVISION_URL = 'https://en.wikipedia.org/wiki/TFF_2._Lig#League_history';
export const TURKEY_SECOND_DIVISION_CLUBS = TURKEY_SUPER_LIG_CLUBS;
export const TURKEY_SECOND_DIVISION_METADATA: CompetitionDataMetadata = {
  competitionCode: TURKEY_SECOND_DIVISION_CODE,
  name: '土耳其足球乙级联赛（旧）',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    {
      label: '第二级别历届冠军；2005年后第三栏为升级附加赛胜者',
      url: 'https://www.rsssf.org/tablest/turk2champ.html'
    },
    { label: '逐季最终积分榜及分组沿革', url: TURKEY_SECOND_DIVISION_URL },
    { label: '开塞利两队2004年交换名称', url: 'https://en.wikipedia.org/wiki/Kayseri_Erciyesspor' }
  ],
  notes: [
    '1963-64至2000-01共38季、历史独立分组后78届；1965-66及1992-93起只取最终升级组，不录首阶段、分类组或升级附加赛名次。',
    '只关联库内球队，不新增赛事、不自动关联球员；保留来源队名，库外名次留空。青年联合Oftaş、Bursaspor B等二队或独立球队成绩不转母队。',
    '按用户确认的实体沿革，2004年前Kayserispor成绩归阿辛耶斯堡UID8481880，2004年前Erciyesspor成绩归现开塞利体育UID1875；保留历史队名。',
    '国内二级联赛实际冠亚季1/0.4/0.25分。独立赛区的冠军按该季全部官方组冠军数分摊，包含库外冠军，亚季军及次数不折减。',
    '1965-66按最终升级组Eskişehirspor、Altınordu、Bursaspor排序：埃斯基谢希尔冠军、布尔萨季军；来源概述将两支升级队同列冠军，保留分歧说明，不重复录首阶段或另造并列冠军。',
    '1973-74特拉布宗红组冠军与宗古尔达克白组冠军分别保留；组间点球赛负者不降为总亚军。'
  ]
};

const FINAL_ROWS: Array<
  [
    season: string,
    group: string | null,
    share: number | null,
    champion: string,
    runnerUp: string,
    third: string
  ]
> = [
  ['1963-64', null, null, 'Şekerspor', 'Adana Demirspor', 'Beylerbeyi'],
  ['1964-65', null, null, 'Vefa', 'Bursaspor', 'Çukurova İdman Yurdu'],
  ['1965-66', null, null, 'Eskişehirspor', 'Altınordu', 'Bursaspor'],
  ['1966-67', '红', 2, 'Mersin İdman Yurdu', 'Beykoz', 'Sarıyer'],
  ['1966-67', '白', 2, 'Bursaspor', 'Samsunspor', 'Kütahyaspor'],
  ['1967-68', '红', 2, 'İstanbulspor', 'Denizlispor', 'Zonguldakspor'],
  ['1967-68', '白', 2, 'İzmirspor', 'Samsunspor', 'Balıkesirspor'],
  ['1968-69', '红', 2, 'MKE Ankaragücü', 'Denizlispor', 'Orduspor'],
  ['1968-69', '白', 2, 'Samsunspor', 'Boluspor', 'Kütahyaspor'],
  ['1969-70', '红', 2, 'Karşıyaka', 'Adanaspor', 'Denizlispor'],
  ['1969-70', '白', 2, 'Boluspor', 'Balıkesirspor', 'Kütahyaspor'],
  ['1970-71', '红', 2, 'Adanaspor', 'İzmirspor', 'Orduspor'],
  ['1970-71', '白', 2, 'Giresunspor', 'Balıkesirspor', 'Şekerspor'],
  ['1971-72', '红', 2, 'PTT', 'Trabzonspor', 'Orduspor'],
  ['1971-72', '白', 2, 'Şekerspor', 'Sivasspor', 'Adana Demirspor'],
  ['1972-73', '红', 2, 'Kayserispor', 'Trabzonspor', 'Gaziantepspor'],
  ['1972-73', '白', 2, 'Adana Demirspor', 'Sivasspor', 'Zonguldakspor'],
  ['1973-74', '红', 2, 'Trabzonspor', 'Sakaryaspor', 'Gaziantepspor'],
  ['1973-74', '白', 2, 'Zonguldakspor', 'Şekerspor', 'Tirespor'],
  ['1974-75', '红', 2, 'Orduspor', 'Gaziantepspor', 'Mersin İdman Yurdu'],
  ['1974-75', '白', 2, 'Balıkesirspor', 'Şekerspor', 'Ankara Demirspor'],
  ['1975-76', '红', 2, 'Mersin İdman Yurdu', 'Kayserispor', 'MKE Kırıkkalespor'],
  ['1975-76', '白', 2, 'Samsunspor', 'Aydınspor', 'İskenderunspor'],
  ['1976-77', '红', 2, 'Diyarbakırspor', 'Kayserispor', 'Sarıyer'],
  ['1976-77', '白', 2, 'MKE Ankaragücü', 'Aydınspor', 'Altınordu'],
  ['1977-78', '红', 2, 'MKE Kırıkkalespor', 'Gaziantepspor', 'Düzcespor'],
  ['1977-78', '白', 2, 'Göztepe', 'Rizespor', 'Şekerspor'],
  ['1978-79', '红', 2, 'Gaziantepspor', 'Kayserispor', 'Antalyaspor'],
  ['1978-79', '白', 2, 'Rizespor', 'MKE Ankaragücü', 'Şekerspor'],
  ['1979-80', 'A', 2, 'Mersin İdman Yurdu', 'Boluspor', 'Samsunspor'],
  ['1979-80', 'B', 2, 'Kocaelispor', 'Düzcespor', 'Antalyaspor'],
  ['1980-81', 'A', 3, 'Göztepe', 'Karşıyaka', 'Altınordu'],
  ['1980-81', 'B', 3, 'Sakaryaspor', 'MKE Ankaragücü', 'Sarıyer'],
  ['1980-81', 'C', 3, 'Diyarbakırspor', 'Samsunspor', 'Erzurumspor'],
  ['1981-82', 'A', 4, 'Sarıyer', 'Düzcespor', 'Üsküdar Anadolu'],
  ['1981-82', 'B', 4, 'Antalyaspor', 'Karşıyaka', 'İzmirspor'],
  ['1981-82', 'C', 4, 'Mersin İdman Yurdu', 'Kayserispor', 'Gençlerbirliği'],
  ['1981-82', 'D', 4, 'Samsunspor', 'Rizespor', 'Erzurumspor'],
  ['1982-83', 'A', 4, 'Karagümrük', 'Üsküdar Anadolu', 'Edirnespor'],
  ['1982-83', 'B', 4, 'Denizlispor', 'Karşıyaka', 'Altınordu'],
  ['1982-83', 'C', 4, 'Gençlerbirliği', 'Eskişehirspor', 'Kayserispor'],
  ['1982-83', 'D', 4, 'Orduspor', 'İskenderunspor', 'Malatyaspor'],
  ['1983-84', 'A', 3, 'Eskişehirspor', 'Karşıyaka', 'Samsunspor'],
  ['1983-84', 'B', 3, 'Altay', 'Mersin İdman Yurdu', 'Altınordu'],
  ['1983-84', 'C', 3, 'Malatyaspor', 'İskenderunspor', 'Diyarbakırspor'],
  ['1984-85', 'A', 3, 'Rizespor', 'Diyarbakırspor', 'Gaziantepspor'],
  ['1984-85', 'B', 3, 'Kayserispor', 'Konyaspor', 'Göztepe'],
  ['1984-85', 'C', 3, 'Samsunspor', 'Karşıyaka', 'PTT'],
  ['1985-86', 'A', 3, 'Diyarbakırspor', 'Adana Demirspor', 'İskenderunspor'],
  ['1985-86', 'B', 3, 'Boluspor', 'Tarsus İdman Yurdu Erkutspor', 'Yeni Afyonspor'],
  ['1985-86', 'C', 3, 'Antalyaspor', 'Adanaspor', 'PTT'],
  ['1986-87', 'A', 3, 'Adana Demirspor', 'Kahramanmaraşspor', 'Kayserispor'],
  ['1986-87', 'B', 3, 'Karşıyaka', 'İzmirspor', 'PTT'],
  ['1986-87', 'C', 3, 'Sakaryaspor', 'Konyaspor', 'Bakırköyspor'],
  ['1987-88', 'A', 3, 'Adanaspor', 'Petrol Ofisi', 'Çarşambaspor'],
  ['1987-88', 'B', 3, 'Kahramanmaraşspor', 'Antalyaspor', 'Sönmez Filamentspor'],
  ['1987-88', 'C', 3, 'Konyaspor', 'Zeytinburnuspor', 'Bakırköyspor'],
  ['1988-89', 'A', 3, 'Gençlerbirliği', 'Orduspor', 'Gaziantepspor'],
  ['1988-89', 'B', 3, 'Bursaspor B', 'Bakırköyspor', 'İnegölspor'],
  ['1988-89', 'C', 3, 'Zeytinburnuspor', 'Denizlispor', 'Kuşadasıspor'],
  ['1989-90', 'A', 3, 'Bakırköyspor', 'Eyüpspor', 'Rizespor'],
  ['1989-90', 'B', 3, 'Aydınspor', 'Göztepe', 'Antalyaspor'],
  ['1989-90', 'C', 3, 'Gaziantepspor', 'Petrol Ofisi', 'Mersin İdman Yurdu'],
  ['1990-91', 'A', 3, 'Samsunspor', 'Kocaelispor', 'Eskişehirspor'],
  ['1990-91', 'B', 3, 'Altay', 'Göztepe', 'Denizlispor'],
  ['1990-91', 'C', 3, 'Adana Demirspor', 'Malatyaspor', 'Mersin İdman Yurdu'],
  ['1991-92', 'A', 3, 'Kocaelispor', 'Zeytinburnuspor', 'Düzce Doğsanspor'],
  ['1991-92', 'B', 3, 'Karşıyaka', 'Antalyaspor', 'Denizlispor'],
  ['1991-92', 'C', 3, 'Kayserispor', 'Petrol Ofisi', 'Adanaspor'],
  ['1992-93', null, null, 'Samsunspor', 'Zeytinburnuspor', 'DÇ Karabükspor'],
  ['1993-94', null, null, 'Petrol Ofisi', 'Denizlispor', 'Vanspor'],
  ['1994-95', null, null, 'Karşıyaka', 'İstanbulspor', 'Eskişehirspor'],
  ['1995-96', null, null, 'Çanakkale Dardanelspor', 'Sarıyer', 'KDÇ Karabükspor'],
  ['1996-97', null, null, 'KDÇ Karabükspor', 'Kayserispor', 'Zonguldakspor'],
  ['1997-98', null, null, 'Erzurumspor', 'Adanaspor', 'Denizlispor'],
  ['1998-99', null, null, 'Vanspor', 'Denizlispor', 'Göztepe'],
  ['1999-2000', null, null, 'Yimpaş Yozgatspor', 'Siirt Jetpaspor', 'Çaykur Rizespor'],
  ['2000-01', null, null, 'Göztepe', 'Diyarbakırspor', 'Konyaspor']
];
export const TURKEY_SECOND_DIVISION_PATCHES: SeedCompetitionPatch[] = FINAL_ROWS.map(
  ([season, group, share, ...sources]) => {
    const start = Number(season.slice(0, 4));
    const year = start + 1;
    const names = sources.map((source) =>
      resolveTurkishClubName(
        source === 'Çukurova İdman Yurdu' ? 'Mersin İdman Yurdu' : source,
        year
      )
    );
    const known = new Set(TURKEY_SECOND_DIVISION_CLUBS.map((club) => club.name));
    const placements = [
      CompetitionStandingPlacement.CHAMPION,
      CompetitionStandingPlacement.RUNNER_UP,
      CompetitionStandingPlacement.THIRD_PLACE
    ];
    return {
      competitionCode: TURKEY_SECOND_DIVISION_CODE,
      name: `${season}${group ? ` ${group}组` : ''}`,
      season,
      year,
      quantity: null,
      standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
      championShare: share,
      championGroupKey: share ? `${TURKEY_SECOND_DIVISION_CODE}:${season}` : null,
      externalUrl: `https://tr.wikipedia.org/wiki/${start}-${start === 1999 ? '2000' : String(year).slice(-2)}_T%C3%BCrkiye_2._Futbol_Ligi`,
      remark: [
        `${group ? `${group}组` : '最终升级组'}最终前三：${sources.join('、')}。`,
        group
          ? `该季${share}个组冠军按1/${share}分摊冠军分；次数及亚季军不折减。`
          : '按最终完整积分榜，首阶段、分类组和升级附加赛不另记荣誉。',
        start === 1965
          ? '1965-66来源概述将两支升级队同列冠军；按最终升级组Eskişehirspor第一、Altınordu第二、Bursaspor第三，不另造并列冠军。'
          : null,
        start === 1973
          ? '特拉布宗与宗古尔达克均为组冠军，组间点球赛不取消红组冠军或改记总亚军。'
          : null,
        start === 1988 && group === 'B' ? 'Bursaspor B为二队，冠军不转布尔萨一线队。' : null,
        start === 1997 ? '伊斯坦布尔BB首阶段第三、分类组第一均不记全国前三。' : null,
        sources.some((source) => source === 'Kayserispor')
          ? '来源时名Kayserispor，按2004年前实体沿革归阿辛耶斯堡UID8481880。'
          : null,
        '库外名次留空，不自动关联球员。'
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((clubName, index) =>
        known.has(clubName)
          ? [
              {
                placement: placements[index],
                clubName,
                remark: `${group ? `${group}组` : '最终升级组'}最终${['冠军', '亚军', '季军'][index]}；来源名${sources[index]}。${group && index > 0 ? '非全国统一亚季军。' : ''}`
              }
            ]
          : []
      )
    };
  }
);
