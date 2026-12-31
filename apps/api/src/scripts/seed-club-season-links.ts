import { PrismaClient } from '@prisma/client';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaClient();
const validateOnly = process.argv.includes('--validate-only');
const selectedUids = new Set(
  process.argv.filter((arg) => arg.startsWith('--uid=')).map((arg) => arg.slice('--uid='.length))
);

const SANTOS_UID = '335';
const PALMEIRAS_UID = '329';
const AC_MILAN_UID = '1099';
const INTER_MILAN_UID = '1135';
const REAL_MADRID_UID = '1736';
const SAARBRUCKEN_UID = '949';
const KAISERSLAUTERN_UID = '945';
const BAYERN_MUNICH_UID = '915';
const REAL_ZARAGOZA_UID = '1749';
const LA_GALAXY_UID = '1907';
const LIVERPOOL_UID = '676';
const WEST_HAM_UNITED_UID = '735';
const CHELSEA_UID = '630';
const MANCHESTER_CITY_UID = '679';
const NEW_YORK_CITY_FC_UID = '72041885';
const HUDDERSFIELD_TOWN_UID = '664';
const TORINO_UID = '1174';
const MANCHESTER_UNITED_UID = '680';
const SOUTHAMPTON_UID = '713';
const BLACKBURN_ROVERS_UID = '612';
const NEWCASTLE_UNITED_UID = '688';
const JUVENTUS_UID = '1139';
const FULHAM_UID = '654';
const AJAX_UID = '992';
const BLAU_WEISS_LINZ_UID = '137962';
const PUMAS_UNAM_UID = '1260';
const CLUB_AMERICA_UID = '1253';
const FC_DALLAS_UID = '1905';
const ATLANTE_UID = '102356';
const CELAYA_UID = '51008732';
const ATLETICO_MADRID_UID = '1687';
const RAYO_VALLECANO_UID = '1729';
const TRABZONSPOR_UID = '1879';
const BEVEREN_UID = '539089';
const LIERSE_UID = '18008817';
const NACIONAL_UID = '1921';
const TENERIFE_UID = '1680';
const MARSEILLE_UID = '866';
const DONCASTER_ROVERS_UID = '646';
const EVERTON_UID = '650';
const LEICESTER_CITY_UID = '673';
const TOTTENHAM_HOTSPUR_UID = '728';
const NAGOYA_GRAMPUS_UID = '1191';
const COMO_UID = '1123';
const RANGERS_UID = '1570';
const GALATASARAY_UID = '1871';
const AL_RAYYAN_UID = '3400801';
const LENS_UID = '871';
const BENFICA_UID = '1487';
const FLAMENGO_UID = '322';
const ROMA_UID = '1100';
const GENOA_UID = '1132';
const MURATA_UID = '1301133';
const GUARANI_UID = '325';
const NEWELLS_OLD_BOYS_UID = '91';
const STOKE_CITY_UID = '721';
const RIO_BRANCO_ES_UID = '9000000004';
const SAO_PAULO_UID = '337';
const KASHIWA_REYSOL_UID = '1190';
const GREMIO_UID = '324';
const BAYER_LEVERKUSEN_UID = '901';
const VARDAR_UID = '1239';
const RED_STAR_BELGRADE_UID = '1955';
const FORTUNA_DUSSELDORF_UID = '921';
const SUNDERLAND_UID = '722';
const MALAGA_UID = '2096';
const MAINZ_05_UID = '918';
const VALENCIA_UID = '1775';
const CHRISTCHURCH_UNITED_UID = '432278';
const SHIMIZU_S_PULSE_UID = '1194';
const SWANSEA_CITY_UID = '724';
const DARLINGTON_UID = '29130446';
const FALKIRK_UID = '1563';
const CARDIFF_CITY_UID = '625';
const PANATHINAIKOS_UID = '983';
const HANNOVER_96_UID = '927';
const LAZIO_UID = '1140';
const DEPORTIVO_LA_CORUNA_UID = '1705';
const AUSTRIA_VIENNA_UID = '152';
const VELEZ_SARSFIELD_UID = '98';
const RACING_CLUB_UID = '93';
const LOKOMOTIVE_LEIPZIG_UID = '3600077';
const PISA_UID = '2215';
const RACING_FRANCE_UID = '85036458';
const PORTO_UID = '1478';
const NA_HUSSEIN_DEY_UID = '5360150';
const CELTIC_UID = '1569';
const HAMILTON_ACADEMICAL_UID = '1572';
const SHEFFIELD_WEDNESDAY_UID = '709';
const BRADFORD_CITY_UID = '616';
const BURNLEY_UID = '622';
const TORQUAY_UNITED_UID = '727';
const MIDDLESBROUGH_UID = '685';
const HAJDUK_SPLIT_UID = '433';
const INDEPENDIENTE_UID = '89';
const RESITA_UID = '57131211';
const UNIVERSITATEA_CRAIOVA_1948_UID = '57170797';
const DANUBIO_UID = '1918';
const FENERBAHCE_UID = '1870';
const ISTANBUL_BASAKSEHIR_UID = '130343';
const VENEZIA_UID = '1179';
const PANIONIOS_UID = '984';
const PARIS_SAINT_GERMAIN_UID = '868';
const GAMBA_OSAKA_UID = '1186';
const TOKYO_VERDY_UID = '1196';
const VISSEL_KOBE_UID = '106844';
const CAGLIARI_UID = '1114';
const PARMA_UID = '1156';
const SAINT_ETIENNE_UID = '828';
const PARTIZAN_BELGRADE_UID = '1952';
const VELEZ_MOSTAR_UID = '1300163';
const NOTTINGHAM_FOREST_UID = '692';
const DERBY_COUNTY_UID = '645';
const BORUSSIA_DORTMUND_UID = '907';
const SCHALKE_04_UID = '920';
const FC_UTRECHT_UID = '1010';
const FEYENOORD_UID = '1013';

const FC_UTRECHT_SEASON_LINKS = [
  {
    year: 1999,
    season: '1998-99',
    externalUrl: 'https://en.wikipedia.org/wiki/1998%E2%80%9399_Eredivisie',
    remark: '赛事赛季页'
  },
  {
    year: 2000,
    season: '1999-00',
    externalUrl: 'https://en.wikipedia.org/wiki/1999%E2%80%932000_Eredivisie',
    remark: '赛事赛季页'
  },
  {
    year: 2001,
    season: '2000-01',
    externalUrl: 'https://en.wikipedia.org/wiki/2000%E2%80%9301_FC_Utrecht_season',
    remark: '球队赛季页'
  },
  {
    year: 2002,
    season: '2001-02',
    externalUrl: 'https://en.wikipedia.org/wiki/2001%E2%80%9302_Eredivisie',
    remark: '赛事赛季页'
  },
  {
    year: 2003,
    season: '2002-03',
    externalUrl: 'https://en.wikipedia.org/wiki/2002%E2%80%9303_Eredivisie',
    remark: '赛事赛季页'
  }
] as const;

const FEYENOORD_SEASON_LINKS = [
  {
    year: 2004,
    season: '2003-04',
    externalUrl: 'https://en.wikipedia.org/wiki/2003%E2%80%9304_Feyenoord_season',
    remark: '球队赛季页'
  },
  {
    year: 2005,
    season: '2004-05',
    externalUrl: 'https://en.wikipedia.org/wiki/2004%E2%80%9305_Feyenoord_season',
    remark: '球队赛季页'
  },
  {
    year: 2006,
    season: '2005-06',
    externalUrl: 'https://en.wikipedia.org/wiki/2005%E2%80%9306_Feyenoord_season',
    remark: '球队赛季页'
  },
  {
    year: 2016,
    season: '2015-16',
    externalUrl: 'https://en.wikipedia.org/wiki/2015%E2%80%9316_Feyenoord_season',
    remark: '球队赛季页'
  },
  {
    year: 2017,
    season: '2016-17',
    externalUrl: 'https://en.wikipedia.org/wiki/2016%E2%80%9317_Feyenoord_season',
    remark: '球队赛季页'
  }
] as const;

const BORUSSIA_DORTMUND_SEASON_LINKS = [
  {
    year: 2001,
    season: '2000-01',
    externalUrl: 'https://en.wikipedia.org/wiki/2000%E2%80%9301_Bundesliga',
    remark: '赛事赛季页'
  },
  {
    year: 2002,
    season: '2001-02',
    externalUrl: 'https://en.wikipedia.org/wiki/2001%E2%80%9302_Bundesliga',
    remark: '赛事赛季页'
  },
  {
    year: 2003,
    season: '2002-03',
    externalUrl: 'https://en.wikipedia.org/wiki/2002%E2%80%9303_Bundesliga',
    remark: '赛事赛季页'
  },
  {
    year: 2004,
    season: '2003-04',
    externalUrl: 'https://en.wikipedia.org/wiki/2003%E2%80%9304_Bundesliga',
    remark: '赛事赛季页'
  },
  {
    year: 2005,
    season: '2004-05',
    externalUrl: 'https://en.wikipedia.org/wiki/2004%E2%80%9305_Bundesliga',
    remark: '赛事赛季页'
  },
  {
    year: 2006,
    season: '2005-06',
    externalUrl: 'https://en.wikipedia.org/wiki/2005%E2%80%9306_Bundesliga',
    remark: '赛事赛季页'
  },
  {
    year: 2007,
    season: '2006-07',
    externalUrl: 'https://en.wikipedia.org/wiki/2006%E2%80%9307_Bundesliga',
    remark: '赛事赛季页'
  }
] as const;

const SCHALKE_04_SEASON_LINKS = [
  {
    year: 2010,
    season: '2009-10',
    externalUrl: 'https://en.wikipedia.org/wiki/2009%E2%80%9310_FC_Schalke_04_season',
    remark: '球队赛季页'
  },
  {
    year: 2011,
    season: '2010-11',
    externalUrl: 'https://en.wikipedia.org/wiki/2010%E2%80%9311_FC_Schalke_04_season',
    remark: '球队赛季页'
  },
  {
    year: 2012,
    season: '2011-12',
    externalUrl: 'https://en.wikipedia.org/wiki/2011%E2%80%9312_FC_Schalke_04_season',
    remark: '球队赛季页'
  },
  {
    year: 2013,
    season: '2012-13',
    externalUrl: 'https://en.wikipedia.org/wiki/2012%E2%80%9313_FC_Schalke_04_season',
    remark: '球队赛季页'
  },
  {
    year: 2014,
    season: '2013-14',
    externalUrl: 'https://en.wikipedia.org/wiki/2013%E2%80%9314_FC_Schalke_04_season',
    remark: '球队赛季页'
  },
  {
    year: 2015,
    season: '2014-15',
    externalUrl: 'https://en.wikipedia.org/wiki/2014%E2%80%9315_FC_Schalke_04_season',
    remark: '球队赛季页'
  },
  {
    year: 2016,
    season: '2015-16',
    externalUrl: 'https://en.wikipedia.org/wiki/2015%E2%80%9316_FC_Schalke_04_season',
    remark: '球队赛季页'
  }
] as const;

const NOTTINGHAM_FOREST_SEASON_LINKS = [
  {
    year: 1971,
    season: '1970-71',
    externalUrl: 'https://en.wikipedia.org/wiki/1970%E2%80%9371_Football_League',
    remark: '赛事赛季页'
  },
  {
    year: 1972,
    season: '1971-72',
    externalUrl: 'https://en.wikipedia.org/wiki/1971%E2%80%9372_Football_League',
    remark: '赛事赛季页'
  },
  {
    year: 1973,
    season: '1972-73',
    externalUrl: 'https://en.wikipedia.org/wiki/1972%E2%80%9373_Football_League',
    remark: '赛事赛季页'
  },
  {
    year: 1974,
    season: '1973-74',
    externalUrl: 'https://en.wikipedia.org/wiki/1973%E2%80%9374_Football_League',
    remark: '赛事赛季页'
  },
  {
    year: 1975,
    season: '1974-75',
    externalUrl: 'https://en.wikipedia.org/wiki/1974%E2%80%9375_Football_League',
    remark: '赛事赛季页'
  },
  {
    year: 1976,
    season: '1975-76',
    externalUrl: 'https://en.wikipedia.org/wiki/1975%E2%80%9376_Football_League',
    remark: '赛事赛季页'
  },
  {
    year: 1977,
    season: '1976-77',
    externalUrl: 'https://en.wikipedia.org/wiki/1976%E2%80%9377_Football_League',
    remark: '赛事赛季页'
  },
  {
    year: 1978,
    season: '1977-78',
    externalUrl: 'https://en.wikipedia.org/wiki/1977%E2%80%9378_Football_League',
    remark: '赛事赛季页'
  },
  {
    year: 1979,
    season: '1978-79',
    externalUrl: 'https://en.wikipedia.org/wiki/1978%E2%80%9379_Football_League',
    remark: '赛事赛季页'
  },
  {
    year: 1980,
    season: '1979-80',
    externalUrl: 'https://en.wikipedia.org/wiki/1979%E2%80%9380_Football_League',
    remark: '赛事赛季页'
  },
  {
    year: 1981,
    season: '1980-81',
    externalUrl: 'https://en.wikipedia.org/wiki/1980%E2%80%9381_Football_League',
    remark: '赛事赛季页'
  },
  {
    year: 1982,
    season: '1981-82',
    externalUrl: 'https://en.wikipedia.org/wiki/1981%E2%80%9382_Football_League',
    remark: '赛事赛季页'
  },
  {
    year: 1983,
    season: '1982-83',
    externalUrl: 'https://en.wikipedia.org/wiki/1982%E2%80%9383_Football_League',
    remark: '赛事赛季页'
  },
  {
    year: 1986,
    season: '1985-86',
    externalUrl: 'https://en.wikipedia.org/wiki/1985%E2%80%9386_Football_League',
    remark: '赛事赛季页'
  }
] as const;

const DERBY_COUNTY_SEASON_LINKS = [
  {
    year: 1984,
    season: '1983-84',
    externalUrl: 'https://en.wikipedia.org/wiki/1983%E2%80%9384_Football_League',
    remark: '赛事赛季页'
  },
  {
    year: 1985,
    season: '1984-85',
    externalUrl: 'https://en.wikipedia.org/wiki/1984%E2%80%9385_Football_League',
    remark: '赛事赛季页'
  }
] as const;

const SAINT_ETIENNE_SEASON_LINKS = [
  {
    year: 1973,
    season: '1972-73',
    externalUrl: 'https://en.wikipedia.org/wiki/1972%E2%80%9373_French_Division_1',
    remark: '赛事赛季页'
  },
  {
    year: 1974,
    season: '1973-74',
    externalUrl: 'https://en.wikipedia.org/wiki/1973%E2%80%9374_French_Division_1',
    remark: '赛事赛季页'
  },
  {
    year: 1975,
    season: '1974-75',
    externalUrl: 'https://en.wikipedia.org/wiki/1974%E2%80%9375_French_Division_1',
    remark: '赛事赛季页'
  },
  {
    year: 1976,
    season: '1975-76',
    externalUrl: 'https://en.wikipedia.org/wiki/1975%E2%80%9376_French_Division_1',
    remark: '赛事赛季页'
  },
  {
    year: 1977,
    season: '1976-77',
    externalUrl: 'https://en.wikipedia.org/wiki/1976%E2%80%9377_French_Division_1',
    remark: '赛事赛季页'
  },
  {
    year: 1978,
    season: '1977-78',
    externalUrl: 'https://en.wikipedia.org/wiki/1977%E2%80%9378_French_Division_1',
    remark: '赛事赛季页'
  },
  {
    year: 1979,
    season: '1978-79',
    externalUrl: 'https://en.wikipedia.org/wiki/1978%E2%80%9379_French_Division_1',
    remark: '赛事赛季页'
  },
  {
    year: 1980,
    season: '1979-80',
    externalUrl: 'https://en.wikipedia.org/wiki/1979%E2%80%9380_French_Division_1',
    remark: '赛事赛季页'
  },
  {
    year: 1981,
    season: '1980-81',
    externalUrl: 'https://en.wikipedia.org/wiki/1980%E2%80%9381_French_Division_1',
    remark: '赛事赛季页'
  }
] as const;

const PARTIZAN_BELGRADE_SEASON_LINKS = [
  {
    year: 1965,
    season: '1964-65',
    externalUrl: 'https://en.wikipedia.org/wiki/1964%E2%80%9365_Yugoslav_First_League',
    remark: '赛事赛季页'
  },
  {
    year: 1966,
    season: '1965-66',
    externalUrl: 'https://en.wikipedia.org/wiki/1965%E2%80%9366_Yugoslav_First_League',
    remark: '赛事赛季页'
  },
  {
    year: 1967,
    season: '1966-67',
    externalUrl: 'https://en.wikipedia.org/wiki/1966%E2%80%9367_Yugoslav_First_League',
    remark: '赛事赛季页'
  },
  {
    year: 1968,
    season: '1967-68',
    externalUrl: 'https://en.wikipedia.org/wiki/1967%E2%80%9368_Yugoslav_First_League',
    remark: '赛事赛季页'
  },
  {
    year: 1969,
    season: '1968-69',
    externalUrl: 'https://en.wikipedia.org/wiki/1968%E2%80%9369_Yugoslav_First_League',
    remark: '赛事赛季页'
  },
  {
    year: 1970,
    season: '1969-70',
    externalUrl: 'https://en.wikipedia.org/wiki/1969%E2%80%9370_Yugoslav_First_League',
    remark: '赛事赛季页'
  },
  {
    year: 1971,
    season: '1970-71',
    externalUrl: 'https://en.wikipedia.org/wiki/1970%E2%80%9371_Yugoslav_First_League',
    remark: '赛事赛季页'
  },
  {
    year: 1972,
    season: '1971-72',
    externalUrl: 'https://en.wikipedia.org/wiki/1971%E2%80%9372_Yugoslav_First_League',
    remark: '赛事赛季页'
  }
] as const;

const VELEZ_MOSTAR_SEASON_LINKS = [
  {
    year: 1961,
    season: '1960-61',
    externalUrl: 'https://en.wikipedia.org/wiki/1960%E2%80%9361_Yugoslav_First_League',
    remark: '赛事赛季页'
  },
  {
    year: 1962,
    season: '1961-62',
    externalUrl: 'https://en.wikipedia.org/wiki/1961%E2%80%9362_Yugoslav_First_League',
    remark: '赛事赛季页'
  },
  {
    year: 1963,
    season: '1962-63',
    externalUrl: 'https://en.wikipedia.org/wiki/1962%E2%80%9363_Yugoslav_First_League',
    remark: '赛事赛季页'
  },
  {
    year: 1964,
    season: '1963-64',
    externalUrl: 'https://en.wikipedia.org/wiki/1963%E2%80%9364_Yugoslav_First_League',
    remark: '赛事赛季页'
  }
] as const;

const PARIS_SAINT_GERMAIN_SEASON_LINKS = [
  {
    year: 1991,
    season: '1990-91',
    externalUrl: 'https://en.wikipedia.org/wiki/1990%E2%80%9391_French_Division_1',
    remark: '赛事赛季页'
  },
  {
    year: 1992,
    season: '1991-92',
    externalUrl: 'https://en.wikipedia.org/wiki/1991%E2%80%9392_French_Division_1',
    remark: '赛事赛季页'
  },
  {
    year: 1995,
    season: '1994-95',
    externalUrl: 'https://en.wikipedia.org/wiki/1994%E2%80%9395_French_Division_1',
    remark: '赛事赛季页'
  },
  {
    year: 1997,
    season: '1996-97',
    externalUrl: 'https://en.wikipedia.org/wiki/1996%E2%80%9397_French_Division_1',
    remark: '赛事赛季页'
  },
  {
    year: 2012,
    season: '2011-12',
    externalUrl: 'https://en.wikipedia.org/wiki/2011%E2%80%9312_Paris_Saint-Germain_F.C._season',
    remark: '球队赛季页'
  },
  {
    year: 2013,
    season: '2012-13',
    externalUrl: 'https://en.wikipedia.org/wiki/2012%E2%80%9313_Paris_Saint-Germain_F.C._season',
    remark: '球队赛季页'
  }
] as const;

const GAMBA_OSAKA_SEASON_LINKS = [
  {
    year: 1997,
    season: '1997',
    externalUrl: 'https://en.wikipedia.org/wiki/1997_Gamba_Osaka_season',
    remark: '球队赛季页'
  },
  {
    year: 1998,
    season: '1998',
    externalUrl: 'https://en.wikipedia.org/wiki/1998_Gamba_Osaka_season',
    remark: '球队赛季页'
  },
  {
    year: 1999,
    season: '1999',
    externalUrl: 'https://en.wikipedia.org/wiki/1999_Gamba_Osaka_season',
    remark: '球队赛季页'
  },
  {
    year: 2000,
    season: '2000',
    externalUrl: 'https://en.wikipedia.org/wiki/2000_Gamba_Osaka_season',
    remark: '球队赛季页'
  },
  {
    year: 2001,
    season: '2001',
    externalUrl: 'https://en.wikipedia.org/wiki/2001_Gamba_Osaka_season',
    remark: '球队赛季页'
  }
] as const;

const TOKYO_VERDY_SEASON_LINKS = [
  {
    year: 2003,
    season: '2003',
    externalUrl: 'https://en.wikipedia.org/wiki/2003_Tokyo_Verdy_1969_season',
    remark: '球队赛季页'
  },
  {
    year: 2004,
    season: '2004',
    externalUrl: 'https://en.wikipedia.org/wiki/2004_Tokyo_Verdy_1969_season',
    remark: '球队赛季页'
  }
] as const;

const VISSEL_KOBE_SEASON_LINKS = [
  {
    year: 2004,
    season: '2004',
    externalUrl: 'https://en.wikipedia.org/wiki/2004_Vissel_Kobe_season',
    remark: '球队赛季页'
  }
] as const;

const CAGLIARI_SEASON_LINKS = [
  {
    year: 1999,
    season: '1998-99',
    externalUrl: 'https://en.wikipedia.org/wiki/1998%E2%80%9399_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 2000,
    season: '1999-00',
    externalUrl: 'https://en.wikipedia.org/wiki/1999%E2%80%932000_Serie_A',
    remark: '赛事赛季页'
  }
] as const;

const PARMA_SEASON_LINKS = [
  {
    year: 2001,
    season: '2000-01',
    externalUrl: 'https://en.wikipedia.org/wiki/2000%E2%80%9301_Parma_AC_season',
    remark: '球队赛季页'
  },
  {
    year: 2002,
    season: '2001-02',
    externalUrl: 'https://en.wikipedia.org/wiki/2001%E2%80%9302_Serie_A',
    remark: '赛事赛季页'
  }
] as const;

const FENERBAHCE_SEASON_LINKS = [
  {
    year: 2007,
    season: '2006-07',
    externalUrl: 'https://en.wikipedia.org/wiki/2006%E2%80%9307_S%C3%BCper_Lig',
    remark: '赛事赛季页'
  },
  {
    year: 2008,
    season: '2007-08',
    externalUrl: 'https://en.wikipedia.org/wiki/2007%E2%80%9308_Fenerbah%C3%A7e_S.K._season',
    remark: '球队赛季页'
  },
  {
    year: 2009,
    season: '2008-09',
    externalUrl: 'https://en.wikipedia.org/wiki/2008%E2%80%9309_Fenerbah%C3%A7e_S.K._season',
    remark: '球队赛季页'
  },
  {
    year: 2010,
    season: '2009-10',
    externalUrl: 'https://en.wikipedia.org/wiki/2009%E2%80%9310_Fenerbah%C3%A7e_S.K._season',
    remark: '球队赛季页'
  },
  {
    year: 2011,
    season: '2010-11',
    externalUrl: 'https://en.wikipedia.org/wiki/2010%E2%80%9311_Fenerbah%C3%A7e_S.K._season',
    remark: '球队赛季页'
  },
  {
    year: 2012,
    season: '2011-12',
    externalUrl: 'https://en.wikipedia.org/wiki/2011%E2%80%9312_Fenerbah%C3%A7e_S.K._season',
    remark: '球队赛季页'
  },
  {
    year: 2013,
    season: '2012-13',
    externalUrl: 'https://en.wikipedia.org/wiki/2012%E2%80%9313_Fenerbah%C3%A7e_S.K._season',
    remark: '球队赛季页'
  },
  {
    year: 2014,
    season: '2013-14',
    externalUrl: 'https://en.wikipedia.org/wiki/2013%E2%80%9314_Fenerbah%C3%A7e_S.K._season',
    remark: '球队赛季页'
  },
  {
    year: 2015,
    season: '2014-15',
    externalUrl: 'https://en.wikipedia.org/wiki/2014%E2%80%9315_Fenerbah%C3%A7e_S.K._season',
    remark: '球队赛季页'
  },
  {
    year: 2020,
    season: '2019-20',
    externalUrl: 'https://en.wikipedia.org/wiki/2019%E2%80%9320_Fenerbah%C3%A7e_S.K._season',
    remark: '球队赛季页'
  }
] as const;

const ISTANBUL_BASAKSEHIR_SEASON_LINKS = [
  {
    year: 2016,
    season: '2015-16',
    externalUrl: 'https://en.wikipedia.org/wiki/2015%E2%80%9316_S%C3%BCper_Lig',
    remark: '赛事赛季页'
  },
  {
    year: 2017,
    season: '2016-17',
    externalUrl:
      'https://en.wikipedia.org/wiki/2016%E2%80%9317_%C4%B0stanbul_Ba%C5%9Fak%C5%9Fehir_F.K._season',
    remark: '球队赛季页'
  },
  {
    year: 2018,
    season: '2017-18',
    externalUrl: 'https://en.wikipedia.org/wiki/2017%E2%80%9318_S%C3%BCper_Lig',
    remark: '赛事赛季页'
  },
  {
    year: 2019,
    season: '2018-19',
    externalUrl:
      'https://en.wikipedia.org/wiki/2018%E2%80%9319_%C4%B0stanbul_Ba%C5%9Fak%C5%9Fehir_F.K._season',
    remark: '球队赛季页'
  }
] as const;

const VENEZIA_SEASON_LINKS = [
  {
    year: 1999,
    season: '1998-99',
    externalUrl: 'https://en.wikipedia.org/wiki/1998%E2%80%9399_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 2003,
    season: '2002-03',
    externalUrl: 'https://en.wikipedia.org/wiki/2002%E2%80%9303_Serie_B',
    remark: '赛事赛季页'
  }
] as const;

const PANIONIOS_SEASON_LINKS = [
  {
    year: 2009,
    season: '2008-09',
    externalUrl: 'https://en.wikipedia.org/wiki/2008%E2%80%9309_Super_League_Greece',
    remark: '赛事赛季页'
  },
  {
    year: 2010,
    season: '2009-10',
    externalUrl: 'https://en.wikipedia.org/wiki/2009%E2%80%9310_Super_League_Greece',
    remark: '赛事赛季页'
  }
] as const;

const DANUBIO_SEASON_LINKS = [
  {
    year: 1994,
    season: '1994',
    externalUrl: 'https://en.wikipedia.org/wiki/1994_Uruguayan_Primera_Divisi%C3%B3n',
    remark: '赛事赛季页'
  },
  {
    year: 1995,
    season: '1995',
    externalUrl: 'https://en.wikipedia.org/wiki/1995_Uruguayan_Primera_Divisi%C3%B3n',
    remark: '赛事赛季页'
  },
  {
    year: 2010,
    season: '2009-10',
    externalUrl:
      'https://en.wikipedia.org/wiki/2009%E2%80%9310_Uruguayan_Primera_Divisi%C3%B3n_season',
    remark: '赛事赛季页'
  },
  {
    year: 2011,
    season: '2010-11',
    externalUrl:
      'https://en.wikipedia.org/wiki/2010%E2%80%9311_Uruguayan_Primera_Divisi%C3%B3n_season',
    remark: '赛事赛季页'
  }
] as const;

const UNIVERSITATEA_CRAIOVA_1948_SEASON_LINKS = [
  {
    year: 1999,
    season: '1998-99',
    externalUrl: 'https://en.wikipedia.org/wiki/1998%E2%80%9399_Divizia_A',
    remark: '赛事赛季页；旧FC克拉约瓦大学最终第十三名，按项目归属关联本档案。'
  },
  {
    year: 2000,
    season: '1999-00',
    externalUrl: 'https://en.wikipedia.org/wiki/1999%E2%80%932000_Divizia_A',
    remark: '赛事赛季页；旧FC克拉约瓦大学最终第十三名，按项目归属关联本档案。'
  }
] as const;

const RESITA_SEASON_LINKS = [
  {
    year: 1997,
    season: '1996-97',
    externalUrl: 'https://en.wikipedia.org/wiki/1996%E2%80%9397_Divizia_B',
    remark: '赛事赛季页；雷希察为第二组冠军并升级。'
  },
  {
    year: 1998,
    season: '1997-98',
    externalUrl: 'https://en.wikipedia.org/wiki/1997%E2%80%9398_Divizia_A',
    remark: '赛事赛季页；雷希察最终第七名。'
  }
] as const;

const INDEPENDIENTE_SEASON_LINKS = [
  {
    year: 1998,
    season: '1997-98',
    externalUrl: 'https://en.wikipedia.org/wiki/1997%E2%80%9398_Argentine_Primera_Divisi%C3%B3n',
    remark: '赛事赛季页；含独立竞技，分别列Apertura及Clausura。'
  },
  {
    year: 1999,
    season: '1998-99',
    externalUrl: 'https://en.wikipedia.org/wiki/1998%E2%80%9399_Argentine_Primera_Divisi%C3%B3n',
    remark: '赛事赛季页；含独立竞技，分别列Apertura及Clausura。'
  },
  {
    year: 2000,
    season: '1999-00',
    externalUrl: 'https://en.wikipedia.org/wiki/1999%E2%80%932000_Argentine_Primera_Divisi%C3%B3n',
    remark: '赛事赛季页；含独立竞技，分别列Apertura及Clausura。'
  },
  {
    year: 2001,
    season: '2000-01',
    externalUrl: 'https://en.wikipedia.org/wiki/2000%E2%80%9301_Argentine_Primera_Divisi%C3%B3n',
    remark: '赛事赛季页；含独立竞技，分别列Apertura及Clausura。'
  },
  {
    year: 2002,
    season: '2001-02',
    externalUrl: 'https://en.wikipedia.org/wiki/2001%E2%80%9302_Argentine_Primera_Divisi%C3%B3n',
    remark: '赛事赛季页；含独立竞技，分别列Apertura及Clausura。'
  },
  {
    year: 2003,
    season: '2002-03',
    externalUrl: 'https://en.wikipedia.org/wiki/2002%E2%80%9303_Argentine_Primera_Divisi%C3%B3n',
    remark: '赛事赛季页；独立竞技为Apertura 2002冠军，不合并为全年唯一冠军。'
  },
  {
    year: 2012,
    season: '2011-12',
    externalUrl:
      'https://en.wikipedia.org/wiki/2011%E2%80%9312_Club_Atl%C3%A9tico_Independiente_season',
    remark: '俱乐部单季页；含Gabriel Milito阵容及队长标注。'
  }
] as const;

const MIDDLESBROUGH_SEASON_LINKS = [
  {
    year: 1997,
    season: '1996-97',
    externalUrl: 'https://en.wikipedia.org/wiki/1996%E2%80%9397_Middlesbrough_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 1998,
    season: '1997-98',
    externalUrl: 'https://en.wikipedia.org/wiki/1997%E2%80%9398_Middlesbrough_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 1999,
    season: '1998-99',
    externalUrl: 'https://en.wikipedia.org/wiki/1998%E2%80%9399_Middlesbrough_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2000,
    season: '1999-00',
    externalUrl: 'https://en.wikipedia.org/wiki/1999%E2%80%932000_Middlesbrough_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2001,
    season: '2000-01',
    externalUrl: 'https://en.wikipedia.org/wiki/2000%E2%80%9301_Middlesbrough_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2002,
    season: '2001-02',
    externalUrl: 'https://en.wikipedia.org/wiki/2001%E2%80%9302_Middlesbrough_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2003,
    season: '2002-03',
    externalUrl: 'https://en.wikipedia.org/wiki/2002%E2%80%9303_Middlesbrough_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2004,
    season: '2003-04',
    externalUrl: 'https://en.wikipedia.org/wiki/2003%E2%80%9304_Middlesbrough_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2005,
    season: '2004-05',
    externalUrl: 'https://en.wikipedia.org/wiki/2004%E2%80%9305_Middlesbrough_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2006,
    season: '2005-06',
    externalUrl: 'https://en.wikipedia.org/wiki/2005%E2%80%9306_Middlesbrough_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2007,
    season: '2006-07',
    externalUrl: 'https://en.wikipedia.org/wiki/2006%E2%80%9307_Middlesbrough_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2008,
    season: '2007-08',
    externalUrl: 'https://en.wikipedia.org/wiki/2007%E2%80%9308_Middlesbrough_F.C._season',
    remark: '俱乐部单季页'
  }
] as const;

const HAJDUK_SPLIT_SEASON_LINKS = [
  {
    year: 1988,
    season: '1987-88',
    externalUrl: 'https://en.wikipedia.org/wiki/1987%E2%80%9388_NK_Hajduk_Split_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1989,
    season: '1988-89',
    externalUrl: 'https://en.wikipedia.org/wiki/1988%E2%80%9389_NK_Hajduk_Split_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1990,
    season: '1989-90',
    externalUrl: 'https://en.wikipedia.org/wiki/1989%E2%80%9390_NK_Hajduk_Split_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1991,
    season: '1990-91',
    externalUrl: 'https://en.wikipedia.org/wiki/1990%E2%80%9391_NK_Hajduk_Split_season',
    remark: '俱乐部单季页'
  }
] as const;

const SHEFFIELD_WEDNESDAY_SEASON_LINKS = [
  {
    year: 1993,
    season: '1992-93',
    externalUrl: 'https://en.wikipedia.org/wiki/1992%E2%80%9393_Sheffield_Wednesday_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 1994,
    season: '1993-94',
    externalUrl: 'https://en.wikipedia.org/wiki/1993%E2%80%9394_Sheffield_Wednesday_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 1995,
    season: '1994-95',
    externalUrl: 'https://en.wikipedia.org/wiki/1994%E2%80%9395_Sheffield_Wednesday_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 1996,
    season: '1995-96',
    externalUrl: 'https://en.wikipedia.org/wiki/1995%E2%80%9396_Sheffield_Wednesday_F.C._season',
    remark: '俱乐部单季页'
  }
] as const;

const BRADFORD_CITY_SEASON_LINKS = [
  {
    year: 1997,
    season: '1996-97',
    externalUrl: 'https://en.wikipedia.org/wiki/1996%E2%80%9397_Bradford_City_A.F.C._season',
    remark: '俱乐部单季页'
  }
] as const;

const BURNLEY_SEASON_LINKS = [
  {
    year: 1998,
    season: '1997-98',
    externalUrl: 'https://en.wikipedia.org/wiki/1997%E2%80%9398_Burnley_F.C._season',
    remark: '俱乐部单季页'
  }
] as const;

const TORQUAY_UNITED_SEASON_LINKS = [
  {
    year: 1999,
    season: '1998-99',
    externalUrl: 'https://www.rsssf.org/engpaul/FLA/1998-99.html',
    sourceName: 'RSSSF',
    remark: '英格兰联赛赛季资料；用户提供的托基联单季维基页面不存在，使用本页Third Division积分榜。'
  }
] as const;

const CELTIC_SEASON_LINKS = [
  {
    year: 1971,
    season: '1970-71',
    externalUrl: 'https://en.wikipedia.org/wiki/1970%E2%80%9371_in_Scottish_football',
    remark: '苏格兰足球赛季综述页'
  },
  {
    year: 1972,
    season: '1971-72',
    externalUrl: 'https://en.wikipedia.org/wiki/1971%E2%80%9372_in_Scottish_football',
    remark: '苏格兰足球赛季综述页'
  },
  {
    year: 1973,
    season: '1972-73',
    externalUrl: 'https://en.wikipedia.org/wiki/1972%E2%80%9373_in_Scottish_football',
    remark: '苏格兰足球赛季综述页'
  },
  {
    year: 1974,
    season: '1973-74',
    externalUrl: 'https://en.wikipedia.org/wiki/1973%E2%80%9374_in_Scottish_football',
    remark: '苏格兰足球赛季综述页'
  },
  {
    year: 1975,
    season: '1974-75',
    externalUrl: 'https://en.wikipedia.org/wiki/1974%E2%80%9375_in_Scottish_football',
    remark: '苏格兰足球赛季综述页'
  },
  {
    year: 1976,
    season: '1975-76',
    externalUrl: 'https://en.wikipedia.org/wiki/1975%E2%80%9376_in_Scottish_football',
    remark: '苏格兰足球赛季综述页'
  },
  {
    year: 1977,
    season: '1976-77',
    externalUrl: 'https://en.wikipedia.org/wiki/1976%E2%80%9377_in_Scottish_football',
    remark: '苏格兰足球赛季综述页'
  },
  {
    year: 1978,
    season: '1977-78',
    externalUrl: 'https://en.wikipedia.org/wiki/1977%E2%80%9378_in_Scottish_football',
    remark: '苏格兰足球赛季综述页'
  },
  {
    year: 1979,
    season: '1978-79',
    externalUrl: 'https://en.wikipedia.org/wiki/1978%E2%80%9379_in_Scottish_football',
    remark: '苏格兰足球赛季综述页'
  },
  {
    year: 1980,
    season: '1979-80',
    externalUrl: 'https://en.wikipedia.org/wiki/1979%E2%80%9380_in_Scottish_football',
    remark: '苏格兰足球赛季综述页'
  },
  {
    year: 1981,
    season: '1980-81',
    externalUrl: 'https://en.wikipedia.org/wiki/1980%E2%80%9381_in_Scottish_football',
    remark: '苏格兰足球赛季综述页'
  },
  {
    year: 1982,
    season: '1981-82',
    externalUrl: 'https://en.wikipedia.org/wiki/1981%E2%80%9382_in_Scottish_football',
    remark: '苏格兰足球赛季综述页'
  },
  {
    year: 1983,
    season: '1982-83',
    externalUrl: 'https://en.wikipedia.org/wiki/1982%E2%80%9383_in_Scottish_football',
    remark: '苏格兰足球赛季综述页'
  },
  {
    year: 1984,
    season: '1983-84',
    externalUrl: 'https://en.wikipedia.org/wiki/1983%E2%80%9384_in_Scottish_football',
    remark: '苏格兰足球赛季综述页'
  },
  {
    year: 1985,
    season: '1984-85',
    externalUrl: 'https://en.wikipedia.org/wiki/1984%E2%80%9385_in_Scottish_football',
    remark: '苏格兰足球赛季综述页'
  },
  {
    year: 1986,
    season: '1985-86',
    externalUrl: 'https://en.wikipedia.org/wiki/1985%E2%80%9386_in_Scottish_football',
    remark: '苏格兰足球赛季综述页'
  },
  {
    year: 1987,
    season: '1986-87',
    externalUrl: 'https://en.wikipedia.org/wiki/1986%E2%80%9387_in_Scottish_football',
    remark: '苏格兰足球赛季综述页'
  },
  {
    year: 2010,
    season: '2009-10',
    externalUrl: 'https://en.wikipedia.org/wiki/2009%E2%80%9310_Celtic_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2025,
    season: '2024-25',
    externalUrl: 'https://en.wikipedia.org/wiki/2024%E2%80%9325_Celtic_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2026,
    season: '2025-26',
    externalUrl: 'https://en.wikipedia.org/wiki/2025%E2%80%9326_Celtic_F.C._season',
    remark: '俱乐部单季页'
  }
];

const HAMILTON_ACADEMICAL_SEASON_LINKS = [
  {
    year: 1988,
    season: '1987-88',
    externalUrl: 'https://en.wikipedia.org/wiki/1987%E2%80%9388_in_Scottish_football',
    remark: '苏格兰足球赛季综述页'
  }
];

const RACING_FRANCE_SEASON_LINKS = [
  {
    year: 1984,
    season: '1983-84',
    externalUrl: 'https://en.wikipedia.org/wiki/1983%E2%80%9384_French_Division_2',
    remark: '联赛赛季页'
  },
  {
    year: 1985,
    season: '1984-85',
    externalUrl: 'https://en.wikipedia.org/wiki/1984%E2%80%9385_French_Division_1',
    remark: '联赛赛季页'
  }
];

const PORTO_SEASON_LINKS = [
  {
    year: 1986,
    season: '1985-86',
    externalUrl: 'https://en.wikipedia.org/wiki/1985%E2%80%9386_Primeira_Liga',
    remark: '联赛赛季页'
  },
  {
    year: 1987,
    season: '1986-87',
    externalUrl: 'https://en.wikipedia.org/wiki/1986%E2%80%9387_Primeira_Liga',
    remark: '联赛赛季页'
  },
  {
    year: 1988,
    season: '1987-88',
    externalUrl: 'https://en.wikipedia.org/wiki/1987%E2%80%9388_Primeira_Liga',
    remark: '联赛赛季页'
  },
  {
    year: 1989,
    season: '1988-89',
    externalUrl: 'https://en.wikipedia.org/wiki/1988%E2%80%9389_Primeira_Liga',
    remark: '联赛赛季页'
  },
  {
    year: 1990,
    season: '1989-90',
    externalUrl: 'https://en.wikipedia.org/wiki/1989%E2%80%9390_Primeira_Liga',
    remark: '联赛赛季页'
  },
  {
    year: 1991,
    season: '1990-91',
    externalUrl: 'https://en.wikipedia.org/wiki/1990%E2%80%9391_Primeira_Divis%C3%A3o',
    remark: '联赛赛季页'
  },
  {
    year: 2017,
    season: '2016-17',
    externalUrl: 'https://en.wikipedia.org/wiki/2016%E2%80%9317_FC_Porto_season',
    remark: '俱乐部单季页'
  }
];

const NA_HUSSEIN_DEY_SEASON_LINKS = [
  {
    year: 1979,
    season: '1978-79',
    externalUrl: 'https://en.wikipedia.org/wiki/1978%E2%80%9379_Algerian_Championnat_National',
    remark: '联赛赛季页'
  },
  {
    year: 1980,
    season: '1979-80',
    externalUrl: 'https://en.wikipedia.org/wiki/1979%E2%80%9380_Algerian_Championnat_National',
    remark: '联赛赛季页'
  },
  {
    year: 1981,
    season: '1980-81',
    externalUrl: 'https://en.wikipedia.org/wiki/1980%E2%80%9381_Algerian_Championnat_National',
    remark: '联赛赛季页'
  },
  {
    year: 1982,
    season: '1981-82',
    externalUrl: 'https://en.wikipedia.org/wiki/1981%E2%80%9382_Algerian_Championnat_National',
    remark: '联赛赛季页'
  },
  {
    year: 1983,
    season: '1982-83',
    externalUrl: 'https://en.wikipedia.org/wiki/1982%E2%80%9383_Algerian_Championnat_National',
    remark: '联赛赛季页'
  }
];

const VELEZ_SARSFIELD_SEASON_LINKS = [
  {
    year: 1988,
    season: '1987-88',
    externalUrl: 'https://en.wikipedia.org/wiki/1987%E2%80%9388_Argentine_Primera_Divisi%C3%B3n',
    remark: '联赛赛季页'
  },
  {
    year: 1989,
    season: '1988-89',
    externalUrl: 'https://en.wikipedia.org/wiki/1988%E2%80%9389_Argentine_Primera_Divisi%C3%B3n',
    remark: '联赛赛季页'
  },
  {
    year: 1990,
    season: '1989-90',
    externalUrl: 'https://en.wikipedia.org/wiki/1989%E2%80%9390_Argentine_Primera_Divisi%C3%B3n',
    remark: '联赛赛季页'
  }
];

const RACING_CLUB_SEASON_LINKS = [
  {
    year: 2005,
    season: '2004-05',
    externalUrl: 'https://en.wikipedia.org/wiki/2004%E2%80%9305_Argentine_Primera_Divisi%C3%B3n',
    remark: '联赛赛季页'
  },
  {
    year: 2006,
    season: '2005-06',
    externalUrl: 'https://en.wikipedia.org/wiki/2005%E2%80%9306_Argentine_Primera_Divisi%C3%B3n',
    remark: '联赛赛季页'
  }
];

const LOKOMOTIVE_LEIPZIG_SEASON_LINKS = [
  {
    year: 1994,
    season: '1993-94',
    externalUrl: 'https://en.wikipedia.org/wiki/1993%E2%80%9394_VfB_Leipzig_season',
    remark: '俱乐部单季页；当时名称为VfB Leipzig'
  }
];

const PISA_SEASON_LINKS = [
  {
    year: 1991,
    season: '1990-91',
    externalUrl: 'https://en.wikipedia.org/wiki/1990%E2%80%9391_Serie_A',
    remark: '联赛赛季页'
  },
  {
    year: 1992,
    season: '1991-92',
    externalUrl: 'https://en.wikipedia.org/wiki/1991%E2%80%9392_Serie_B',
    remark: '联赛赛季页'
  }
];

const AUSTRIA_VIENNA_SEASON_LINKS = [
  {
    year: 2003,
    season: '2002-03',
    externalUrl: 'https://en.wikipedia.org/wiki/2002%E2%80%9303_Austrian_Football_Bundesliga',
    remark: '联赛赛季页'
  }
];

const DEPORTIVO_LA_CORUNA_SEASON_LINKS = [
  {
    year: 1998,
    season: '1997-98',
    externalUrl: 'https://en.wikipedia.org/wiki/1997%E2%80%9398_La_Liga',
    remark: '联赛赛季页'
  },
  {
    year: 1999,
    season: '1998-99',
    externalUrl: 'https://en.wikipedia.org/wiki/1998%E2%80%9399_La_Liga',
    remark: '联赛赛季页'
  },
  {
    year: 2000,
    season: '1999-00',
    externalUrl: 'https://en.wikipedia.org/wiki/1999%E2%80%932000_La_Liga',
    remark: '联赛赛季页'
  },
  {
    year: 2001,
    season: '2000-01',
    externalUrl: 'https://en.wikipedia.org/wiki/2000%E2%80%9301_La_Liga',
    remark: '联赛赛季页'
  },
  {
    year: 2002,
    season: '2001-02',
    externalUrl: 'https://en.wikipedia.org/wiki/2001%E2%80%9302_La_Liga',
    remark: '联赛赛季页'
  },
  {
    year: 2004,
    season: '2003-04',
    externalUrl: 'https://en.wikipedia.org/wiki/2003%E2%80%9304_La_Liga',
    remark: '联赛赛季页'
  }
];

const LAZIO_SEASON_LINKS = [
  {
    year: 1994,
    season: '1993-94',
    externalUrl: 'https://en.wikipedia.org/wiki/1993%E2%80%9394_SS_Lazio_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1995,
    season: '1994-95',
    externalUrl: 'https://en.wikipedia.org/wiki/1994%E2%80%9395_SS_Lazio_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1996,
    season: '1995-96',
    externalUrl: 'https://en.wikipedia.org/wiki/1995%E2%80%9396_SS_Lazio_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1998,
    season: '1997-98',
    externalUrl: 'https://en.wikipedia.org/wiki/1997%E2%80%9398_SS_Lazio_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1999,
    season: '1998-99',
    externalUrl: 'https://en.wikipedia.org/wiki/1998%E2%80%9399_SS_Lazio_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2000,
    season: '1999-00',
    externalUrl: 'https://en.wikipedia.org/wiki/1999%E2%80%932000_SS_Lazio_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2001,
    season: '2000-01',
    externalUrl: 'https://en.wikipedia.org/wiki/2000%E2%80%9301_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 2002,
    season: '2001-02',
    externalUrl: 'https://en.wikipedia.org/wiki/2001%E2%80%9302_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 2003,
    season: '2002-03',
    externalUrl: 'https://en.wikipedia.org/wiki/2002%E2%80%9303_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 2004,
    season: '2003-04',
    externalUrl: 'https://en.wikipedia.org/wiki/2003%E2%80%9304_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 2005,
    season: '2004-05',
    externalUrl: 'https://en.wikipedia.org/wiki/2004%E2%80%9305_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 2006,
    season: '2005-06',
    externalUrl: 'https://en.wikipedia.org/wiki/2005%E2%80%9306_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 2007,
    season: '2006-07',
    externalUrl: 'https://en.wikipedia.org/wiki/2006%E2%80%9307_Serie_A',
    remark: '赛事赛季页'
  }
] as const;

const SUNDERLAND_SEASON_LINKS = [
  {
    year: 1997,
    season: '1996-97',
    externalUrl: 'https://en.wikipedia.org/wiki/1996%E2%80%9397_Sunderland_A.F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2002,
    season: '2001-02',
    externalUrl: 'https://en.wikipedia.org/wiki/2001%E2%80%9302_FA_Premier_League',
    remark: '赛事赛季页'
  }
] as const;

const MALAGA_SEASON_LINKS = [
  {
    year: 2013,
    season: '2012-13',
    externalUrl: 'https://en.wikipedia.org/wiki/2012%E2%80%9313_M%C3%A1laga_CF_season',
    remark: '俱乐部单季页'
  }
] as const;

const MAINZ_05_SEASON_LINKS = [
  {
    year: 2006,
    season: '2005-06',
    externalUrl: 'https://en.wikipedia.org/wiki/2005%E2%80%9306_Bundesliga',
    remark: '赛事赛季页'
  }
] as const;

const VALENCIA_SEASON_LINKS = [
  {
    year: 1988,
    season: '1987-88',
    externalUrl: 'https://en.wikipedia.org/wiki/1987%E2%80%9388_La_Liga',
    remark: '赛事赛季页'
  }
] as const;

const CHRISTCHURCH_UNITED_SEASON_LINKS = [
  {
    year: 1995,
    season: '1995',
    externalUrl: 'https://en.wikipedia.org/wiki/1995_New_Zealand_Superclub_League',
    remark: '赛事赛季页'
  }
] as const;

const SHIMIZU_S_PULSE_SEASON_LINKS = [
  {
    year: 1994,
    season: '1994',
    externalUrl: 'https://en.wikipedia.org/wiki/1994_Shimizu_S-Pulse_season',
    remark: '俱乐部单季页'
  }
] as const;

const SWANSEA_CITY_SEASON_LINKS = [
  {
    year: 1996,
    season: '1995-96',
    externalUrl: 'https://en.wikipedia.org/wiki/1995%E2%80%9396_Football_League',
    remark: '赛事赛季页；Second Division为当时英格兰第三级别'
  }
] as const;

const DARLINGTON_SEASON_LINKS = [
  {
    year: 2006,
    season: '2005-06',
    externalUrl: 'https://en.wikipedia.org/wiki/2005%E2%80%9306_Football_League',
    remark: '赛事赛季页'
  }
] as const;

const FALKIRK_SEASON_LINKS = [
  {
    year: 2007,
    season: '2006-07',
    externalUrl: 'https://en.wikipedia.org/wiki/2006%E2%80%9307_Falkirk_F.C._season',
    remark: '俱乐部单季页'
  }
] as const;

const CARDIFF_CITY_SEASON_LINKS = [
  {
    year: 2008,
    season: '2007-08',
    externalUrl: 'https://en.wikipedia.org/wiki/2007%E2%80%9308_Cardiff_City_F.C._season',
    remark: '俱乐部单季页'
  }
] as const;

const PANATHINAIKOS_SEASON_LINKS = [
  {
    year: 2017,
    season: '2016-17',
    externalUrl: 'https://en.wikipedia.org/wiki/2016%E2%80%9317_Panathinaikos_F.C._season',
    remark: '俱乐部单季页'
  }
] as const;

const HANNOVER_96_SEASON_LINKS = [
  {
    year: 2011,
    season: '2010-11',
    externalUrl: 'https://en.wikipedia.org/wiki/2010%E2%80%9311_Hannover_96_season',
    remark: '俱乐部单季页'
  }
] as const;

const VARDAR_SEASON_LINKS = [
  {
    year: 1983,
    season: '1982-83',
    externalUrl: 'https://en.wikipedia.org/wiki/1982%E2%80%9383_Yugoslav_First_League',
    remark: '赛事赛季页'
  },
  {
    year: 1984,
    season: '1983-84',
    externalUrl: 'https://en.wikipedia.org/wiki/1983%E2%80%9384_Yugoslav_First_League',
    remark: '赛事赛季页'
  },
  {
    year: 1985,
    season: '1984-85',
    externalUrl: 'https://en.wikipedia.org/wiki/1984%E2%80%9385_Yugoslav_First_League',
    remark: '赛事赛季页'
  },
  {
    year: 1986,
    season: '1985-86',
    externalUrl: 'https://en.wikipedia.org/wiki/1985%E2%80%9386_Yugoslav_First_League',
    remark: '赛事赛季页'
  },
  {
    year: 1987,
    season: '1986-87',
    externalUrl: 'https://en.wikipedia.org/wiki/1986%E2%80%9387_Yugoslav_First_League',
    remark: '赛事赛季页'
  },
  {
    year: 1988,
    season: '1987-88',
    externalUrl: 'https://en.wikipedia.org/wiki/1987%E2%80%9388_Yugoslav_First_League',
    remark: '赛事赛季页'
  }
] as const;

const RED_STAR_BELGRADE_SEASON_LINKS = [
  {
    year: 1989,
    season: '1988-89',
    externalUrl: 'https://en.wikipedia.org/wiki/1988%E2%80%9389_Yugoslav_First_League',
    remark: '赛事赛季页'
  },
  {
    year: 1990,
    season: '1989-90',
    externalUrl: 'https://en.wikipedia.org/wiki/1989%E2%80%9390_Yugoslav_First_League',
    remark: '赛事赛季页'
  },
  {
    year: 1991,
    season: '1990-91',
    externalUrl: 'https://en.wikipedia.org/wiki/1990%E2%80%9391_Yugoslav_First_League',
    remark: '赛事赛季页'
  },
  {
    year: 1992,
    season: '1991-92',
    externalUrl: 'https://en.wikipedia.org/wiki/1991%E2%80%9392_Yugoslav_First_League',
    remark: '赛事赛季页'
  }
] as const;

const FORTUNA_DUSSELDORF_SEASON_LINKS = [
  {
    year: 1996,
    season: '1995-96',
    externalUrl: 'https://en.wikipedia.org/wiki/1995%E2%80%9396_Fortuna_D%C3%BCsseldorf_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2013,
    season: '2012-13',
    externalUrl: 'https://en.wikipedia.org/wiki/2012%E2%80%9313_Bundesliga',
    remark: '赛事赛季页'
  }
] as const;

const GREMIO_SEASON_LINKS = [
  {
    year: 1994,
    season: '1994',
    externalUrl: 'https://en.wikipedia.org/wiki/1994_Campeonato_Brasileiro_S%C3%A9rie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1995,
    season: '1995',
    externalUrl: 'https://en.wikipedia.org/wiki/1995_Campeonato_Brasileiro_S%C3%A9rie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1996,
    season: '1996',
    externalUrl: 'https://en.wikipedia.org/wiki/1996_Campeonato_Brasileiro_S%C3%A9rie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1997,
    season: '1997',
    externalUrl: 'https://en.wikipedia.org/wiki/1997_Campeonato_Brasileiro_S%C3%A9rie_A',
    remark: '赛事赛季页'
  }
] as const;

const BAYER_LEVERKUSEN_SEASON_LINKS = [
  {
    year: 1998,
    season: '1997-98',
    externalUrl: 'https://en.wikipedia.org/wiki/1997%E2%80%9398_Bundesliga',
    remark: '赛事赛季页'
  },
  {
    year: 1999,
    season: '1998-99',
    externalUrl: 'https://en.wikipedia.org/wiki/1998%E2%80%9399_Bundesliga',
    remark: '赛事赛季页'
  },
  {
    year: 2000,
    season: '1999-00',
    externalUrl: 'https://en.wikipedia.org/wiki/1999%E2%80%932000_Bundesliga',
    remark: '赛事赛季页'
  }
] as const;

const ROMA_SEASON_LINKS = [
  {
    year: 1988,
    season: '1987-88',
    externalUrl: 'https://en.wikipedia.org/wiki/1987%E2%80%9388_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1989,
    season: '1988-89',
    externalUrl: 'https://en.wikipedia.org/wiki/1988%E2%80%9389_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1991,
    season: '1990-91',
    externalUrl: 'https://en.wikipedia.org/wiki/1990%E2%80%9391_AS_Roma_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1992,
    season: '1991-92',
    externalUrl: 'https://en.wikipedia.org/wiki/1991%E2%80%9392_AS_Roma_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1993,
    season: '1992-93',
    externalUrl: 'https://en.wikipedia.org/wiki/1992%E2%80%9393_AS_Roma_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1994,
    season: '1993-94',
    externalUrl: 'https://en.wikipedia.org/wiki/1993%E2%80%9394_AS_Roma_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1995,
    season: '1994-95',
    externalUrl: 'https://en.wikipedia.org/wiki/1994%E2%80%9395_AS_Roma_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1996,
    season: '1995-96',
    externalUrl: 'https://en.wikipedia.org/wiki/1995%E2%80%9396_AS_Roma_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1997,
    season: '1996-97',
    externalUrl: 'https://en.wikipedia.org/wiki/1996%E2%80%9397_AS_Roma_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1998,
    season: '1997-98',
    externalUrl: 'https://en.wikipedia.org/wiki/1997%E2%80%9398_AS_Roma_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1999,
    season: '1998-99',
    externalUrl: 'https://en.wikipedia.org/wiki/1998%E2%80%9399_AS_Roma_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2000,
    season: '1999-00',
    externalUrl: 'https://en.wikipedia.org/wiki/1999%E2%80%932000_AS_Roma_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2001,
    season: '2000-01',
    externalUrl: 'https://en.wikipedia.org/wiki/2000%E2%80%9301_AS_Roma_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2002,
    season: '2001-02',
    externalUrl: 'https://en.wikipedia.org/wiki/2001%E2%80%9302_AS_Roma_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2003,
    season: '2002-03',
    externalUrl: 'https://en.wikipedia.org/wiki/2002%E2%80%9303_AS_Roma_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2004,
    season: '2003-04',
    externalUrl: 'https://en.wikipedia.org/wiki/2003%E2%80%9304_AS_Roma_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2005,
    season: '2004-05',
    externalUrl: 'https://en.wikipedia.org/wiki/2004%E2%80%9305_AS_Roma_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2006,
    season: '2005-06',
    externalUrl: 'https://en.wikipedia.org/wiki/2005%E2%80%9306_AS_Roma_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2007,
    season: '2006-07',
    externalUrl: 'https://en.wikipedia.org/wiki/2006%E2%80%9307_AS_Roma_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2008,
    season: '2007-08',
    externalUrl: 'https://en.wikipedia.org/wiki/2007%E2%80%9308_AS_Roma_season',
    remark: '俱乐部单季页'
  }
] as const;

const GENOA_SEASON_LINKS = [
  {
    year: 2004,
    season: '2003-04',
    externalUrl: 'https://en.wikipedia.org/wiki/2003%E2%80%9304_Serie_B',
    remark: '赛事赛季页'
  }
] as const;

const MURATA_SEASON_LINKS = [
  {
    year: 2008,
    season: '2007-08',
    externalUrl: 'https://en.wikipedia.org/wiki/2007%E2%80%9308_Campionato_Sammarinese_di_Calcio',
    remark: '赛事赛季页'
  },
  {
    year: 2009,
    season: '2008-09',
    externalUrl: 'https://en.wikipedia.org/wiki/2008%E2%80%9309_Campionato_Sammarinese_di_Calcio',
    remark: '赛事赛季页'
  }
] as const;

const BENFICA_SEASON_LINKS = [
  {
    year: 1990,
    season: '1989-90',
    externalUrl: 'https://en.wikipedia.org/wiki/1989%E2%80%9390_S.L._Benfica_season',
    remark: '俱乐部单季页'
  }
] as const;

const FLAMENGO_SEASON_LINKS = [
  {
    year: 1985,
    season: '1985',
    externalUrl: 'https://en.wikipedia.org/wiki/1985_Campeonato_Brasileiro_S%C3%A9rie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1986,
    season: '1986',
    externalUrl: 'https://en.wikipedia.org/wiki/1986_Campeonato_Brasileiro_S%C3%A9rie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1987,
    season: '1987',
    externalUrl: 'https://en.wikipedia.org/wiki/1987_Campeonato_Brasileiro_S%C3%A9rie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1988,
    season: '1988',
    externalUrl: 'https://en.wikipedia.org/wiki/1988_Campeonato_Brasileiro_S%C3%A9rie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1989,
    season: '1989',
    externalUrl: 'https://en.wikipedia.org/wiki/1989_Campeonato_Brasileiro_S%C3%A9rie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1990,
    season: '1990',
    externalUrl: 'https://en.wikipedia.org/wiki/1990_Campeonato_Brasileiro_S%C3%A9rie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1991,
    season: '1991',
    externalUrl: 'https://en.wikipedia.org/wiki/1991_Campeonato_Brasileiro_S%C3%A9rie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1992,
    season: '1992',
    externalUrl: 'https://en.wikipedia.org/wiki/1992_Campeonato_Brasileiro_S%C3%A9rie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1993,
    season: '1993',
    externalUrl: 'https://en.wikipedia.org/wiki/1993_Campeonato_Brasileiro_S%C3%A9rie_A',
    remark: '赛事赛季页'
  }
] as const;

const LENS_SEASON_LINKS = [
  {
    year: 2011,
    season: '2010-11',
    externalUrl: 'https://en.wikipedia.org/wiki/2010%E2%80%9311_Ligue_1',
    remark: '赛事赛季页'
  }
] as const;

const RANGERS_SEASON_LINKS = [
  {
    year: 2004,
    season: '2003-04',
    externalUrl: 'https://en.wikipedia.org/wiki/2003%E2%80%9304_Rangers_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2008,
    season: '2007-08',
    externalUrl: 'https://en.wikipedia.org/wiki/2007%E2%80%9308_Rangers_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2009,
    season: '2008-09',
    externalUrl: 'https://en.wikipedia.org/wiki/2008%E2%80%9309_Rangers_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2010,
    season: '2009-10',
    externalUrl: 'https://en.wikipedia.org/wiki/2009%E2%80%9310_Rangers_F.C._season',
    remark: '俱乐部单季页'
  }
] as const;

const GALATASARAY_SEASON_LINKS = [
  {
    year: 1997,
    season: '1996-97',
    externalUrl: 'https://en.wikipedia.org/wiki/1996%E2%80%9397_Galatasaray_S.K._season',
    remark: '俱乐部单季页'
  },
  {
    year: 1998,
    season: '1997-98',
    externalUrl: 'https://en.wikipedia.org/wiki/1997%E2%80%9398_Galatasaray_S.K._season',
    remark: '俱乐部单季页'
  },
  {
    year: 1999,
    season: '1998-99',
    externalUrl: 'https://en.wikipedia.org/wiki/1998%E2%80%9399_Galatasaray_S.K._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2000,
    season: '1999-00',
    externalUrl: 'https://en.wikipedia.org/wiki/1999%E2%80%932000_Galatasaray_S.K._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2001,
    season: '2000-01',
    externalUrl: 'https://en.wikipedia.org/wiki/2000%E2%80%9301_Galatasaray_S.K._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2004,
    season: '2003-04',
    externalUrl: 'https://en.wikipedia.org/wiki/2003%E2%80%9304_Galatasaray_S.K._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2007,
    season: '2006-07',
    externalUrl: 'https://en.wikipedia.org/wiki/2006%E2%80%9307_S%C3%BCper_Lig',
    remark: '赛事赛季页'
  }
] as const;

const AL_RAYYAN_SEASON_LINKS = [
  {
    year: 2005,
    season: '2004-05',
    externalUrl: 'https://en.wikipedia.org/wiki/2004%E2%80%9305_Qatar_Stars_League',
    remark: '赛事赛季页'
  }
] as const;

const COMO_SEASON_LINKS = [
  {
    year: 2025,
    season: '2024-25',
    externalUrl: 'https://en.wikipedia.org/wiki/2024%E2%80%9325_Como_1907_season',
    remark: '俱乐部单季页'
  }
] as const;

const EVERTON_SEASON_LINKS = [
  {
    year: 1986,
    season: '1985-86',
    externalUrl: 'https://en.wikipedia.org/wiki/1985%E2%80%9386_Everton_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2003,
    season: '2002-03',
    externalUrl: 'https://en.wikipedia.org/wiki/2002%E2%80%9303_Everton_F.C._season',
    remark: '俱乐部单季页'
  }
] as const;

const LEICESTER_CITY_SEASON_LINKS = [
  {
    year: 1979,
    season: '1978-79',
    externalUrl: 'https://en.wikipedia.org/wiki/1978%E2%80%9379_Football_League',
    remark: '赛事赛季页'
  },
  {
    year: 1980,
    season: '1979-80',
    externalUrl: 'https://en.wikipedia.org/wiki/1979%E2%80%9380_Football_League',
    remark: '赛事赛季页'
  },
  {
    year: 1981,
    season: '1980-81',
    externalUrl: 'https://en.wikipedia.org/wiki/1980%E2%80%9381_Football_League',
    remark: '赛事赛季页'
  },
  {
    year: 1982,
    season: '1981-82',
    externalUrl: 'https://en.wikipedia.org/wiki/1981%E2%80%9382_Football_League',
    remark: '赛事赛季页'
  },
  {
    year: 1983,
    season: '1982-83',
    externalUrl: 'https://en.wikipedia.org/wiki/1982%E2%80%9383_Leicester_City_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 1984,
    season: '1983-84',
    externalUrl: 'https://en.wikipedia.org/wiki/1983%E2%80%9384_Leicester_City_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 1985,
    season: '1984-85',
    externalUrl: 'https://en.wikipedia.org/wiki/1984%E2%80%9385_Leicester_City_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2012,
    season: '2011-12',
    externalUrl: 'https://en.wikipedia.org/wiki/2011%E2%80%9312_Leicester_City_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2013,
    season: '2012-13',
    externalUrl: 'https://en.wikipedia.org/wiki/2012%E2%80%9313_Leicester_City_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2014,
    season: '2013-14',
    externalUrl: 'https://en.wikipedia.org/wiki/2013%E2%80%9314_Leicester_City_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2015,
    season: '2014-15',
    externalUrl: 'https://en.wikipedia.org/wiki/2014%E2%80%9315_Leicester_City_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2016,
    season: '2015-16',
    externalUrl: 'https://en.wikipedia.org/wiki/2015%E2%80%9316_Leicester_City_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2017,
    season: '2016-17',
    externalUrl: 'https://en.wikipedia.org/wiki/2016%E2%80%9317_Leicester_City_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2018,
    season: '2017-18',
    externalUrl: 'https://en.wikipedia.org/wiki/2017%E2%80%9318_Leicester_City_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2019,
    season: '2018-19',
    externalUrl: 'https://en.wikipedia.org/wiki/2018%E2%80%9319_Leicester_City_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2020,
    season: '2019-20',
    externalUrl: 'https://en.wikipedia.org/wiki/2019%E2%80%9320_Leicester_City_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2021,
    season: '2020-21',
    externalUrl: 'https://en.wikipedia.org/wiki/2020%E2%80%9321_Leicester_City_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2022,
    season: '2021-22',
    externalUrl: 'https://en.wikipedia.org/wiki/2021%E2%80%9322_Leicester_City_F.C._season',
    remark: '俱乐部单季页'
  }
] as const;

const TOTTENHAM_HOTSPUR_SEASON_LINKS = [
  {
    year: 1986,
    season: '1985-86',
    externalUrl: 'https://en.wikipedia.org/wiki/1985%E2%80%9386_Football_League',
    remark:
      '赛事赛季页；用户提供的俱乐部单季链接带action=edit&redlink=1缺页标记，改用对应联赛赛季页；本次在线读取超时，未完成正文复核'
  },
  {
    year: 1987,
    season: '1986-87',
    externalUrl: 'https://en.wikipedia.org/wiki/1986%E2%80%9387_Tottenham_Hotspur_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 1988,
    season: '1987-88',
    externalUrl: 'https://en.wikipedia.org/wiki/1987%E2%80%9388_Football_League',
    remark:
      '赛事赛季页；用户提供的俱乐部单季链接带action=edit&redlink=1缺页标记，改用对应联赛赛季页；本次在线读取超时，未完成正文复核'
  },
  {
    year: 1989,
    season: '1988-89',
    externalUrl: 'https://en.wikipedia.org/wiki/1988%E2%80%9389_Tottenham_Hotspur_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 1990,
    season: '1989-90',
    externalUrl: 'https://en.wikipedia.org/wiki/1989%E2%80%9390_Tottenham_Hotspur_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 1991,
    season: '1990-91',
    externalUrl: 'https://en.wikipedia.org/wiki/1990%E2%80%9391_Tottenham_Hotspur_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 1992,
    season: '1991-92',
    externalUrl: 'https://en.wikipedia.org/wiki/1991%E2%80%9392_Tottenham_Hotspur_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2003,
    season: '2002-03',
    externalUrl: 'https://en.wikipedia.org/wiki/2002%E2%80%9303_Tottenham_Hotspur_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2004,
    season: '2003-04',
    externalUrl: 'https://en.wikipedia.org/wiki/2003%E2%80%9304_Tottenham_Hotspur_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2005,
    season: '2004-05',
    externalUrl: 'https://en.wikipedia.org/wiki/2004%E2%80%9305_Tottenham_Hotspur_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2006,
    season: '2005-06',
    externalUrl: 'https://en.wikipedia.org/wiki/2005%E2%80%9306_Tottenham_Hotspur_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2007,
    season: '2006-07',
    externalUrl: 'https://en.wikipedia.org/wiki/2006%E2%80%9307_Tottenham_Hotspur_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2008,
    season: '2007-08',
    externalUrl: 'https://en.wikipedia.org/wiki/2007%E2%80%9308_Tottenham_Hotspur_F.C._season',
    remark: '俱乐部单季页'
  }
] as const;

const NAGOYA_GRAMPUS_SEASON_LINKS = [
  {
    year: 1993,
    season: '1993',
    externalUrl: 'https://en.wikipedia.org/wiki/1993_Nagoya_Grampus_Eight_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1994,
    season: '1994',
    externalUrl: 'https://en.wikipedia.org/wiki/1994_Nagoya_Grampus_Eight_season',
    remark: '俱乐部单季页'
  }
] as const;

const MARSEILLE_SEASON_LINKS = [
  {
    year: 1990,
    season: '1989-90',
    externalUrl: 'https://en.wikipedia.org/wiki/1989%E2%80%9390_Olympique_de_Marseille_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1991,
    season: '1990-91',
    externalUrl: 'https://en.wikipedia.org/wiki/1990%E2%80%9391_Olympique_de_Marseille_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1992,
    season: '1991-92',
    externalUrl: 'https://en.wikipedia.org/wiki/1991%E2%80%9392_Olympique_de_Marseille_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1993,
    season: '1992-93',
    externalUrl: 'https://en.wikipedia.org/wiki/1992%E2%80%9393_Olympique_de_Marseille_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1994,
    season: '1993-94',
    externalUrl: 'https://en.wikipedia.org/wiki/1993%E2%80%9394_French_Division_1',
    remark: '赛事赛季页'
  }
] as const;

const REAL_MADRID_SEASON_LINKS = [
  {
    year: 1986,
    season: '1985-86',
    externalUrl: 'https://en.wikipedia.org/wiki/1985%E2%80%9386_Real_Madrid_CF_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1987,
    season: '1986-87',
    externalUrl: 'https://en.wikipedia.org/wiki/1986%E2%80%9387_Real_Madrid_CF_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1988,
    season: '1987-88',
    externalUrl: 'https://en.wikipedia.org/wiki/1987%E2%80%9388_Real_Madrid_CF_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1989,
    season: '1988-89',
    externalUrl: 'https://en.wikipedia.org/wiki/1988%E2%80%9389_Real_Madrid_CF_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1990,
    season: '1989-90',
    externalUrl: 'https://en.wikipedia.org/wiki/1989%E2%80%9390_Real_Madrid_CF_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1991,
    season: '1990-91',
    externalUrl: 'https://en.wikipedia.org/wiki/1990%E2%80%9391_Real_Madrid_CF_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1992,
    season: '1991-92',
    externalUrl: 'https://en.wikipedia.org/wiki/1991%E2%80%9392_Real_Madrid_CF_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1995,
    season: '1994-95',
    externalUrl: 'https://en.wikipedia.org/wiki/1994%E2%80%9395_Real_Madrid_CF_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1996,
    season: '1995-96',
    externalUrl: 'https://en.wikipedia.org/wiki/1995%E2%80%9396_Real_Madrid_CF_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1997,
    season: '1996-97',
    externalUrl: 'https://en.wikipedia.org/wiki/1996%E2%80%9397_Real_Madrid_CF_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1998,
    season: '1997-98',
    externalUrl: 'https://en.wikipedia.org/wiki/1997%E2%80%9398_Real_Madrid_CF_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1999,
    season: '1998-99',
    externalUrl: 'https://en.wikipedia.org/wiki/1998%E2%80%9399_Real_Madrid_CF_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2000,
    season: '1999-00',
    externalUrl: 'https://en.wikipedia.org/wiki/1999%E2%80%932000_Real_Madrid_CF_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2007,
    season: '2006-07',
    externalUrl: 'https://en.wikipedia.org/wiki/2006%E2%80%9307_La_Liga',
    remark: '赛事赛季页'
  },
  {
    year: 2008,
    season: '2007-08',
    externalUrl: 'https://en.wikipedia.org/wiki/2007%E2%80%9308_La_Liga',
    remark: '赛事赛季页'
  },
  {
    year: 2009,
    season: '2008-09',
    externalUrl: 'https://en.wikipedia.org/wiki/2008%E2%80%9309_La_Liga',
    remark: '赛事赛季页'
  },
  {
    year: 2010,
    season: '2009-10',
    externalUrl: 'https://en.wikipedia.org/wiki/2009%E2%80%9310_La_Liga',
    remark: '赛事赛季页'
  },
  {
    year: 2012,
    season: '2011-12',
    externalUrl: 'https://en.wikipedia.org/wiki/2011%E2%80%9312_Real_Madrid_CF_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2013,
    season: '2012-13',
    externalUrl: 'https://en.wikipedia.org/wiki/2012%E2%80%9313_Real_Madrid_CF_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2014,
    season: '2013-14',
    externalUrl: 'https://en.wikipedia.org/wiki/2013%E2%80%9314_Real_Madrid_CF_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2015,
    season: '2014-15',
    externalUrl: 'https://en.wikipedia.org/wiki/2014%E2%80%9315_Real_Madrid_CF_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2016,
    season: '2015-16',
    externalUrl: 'https://en.wikipedia.org/wiki/2015%E2%80%9316_Real_Madrid_CF_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2017,
    season: '2016-17',
    externalUrl: 'https://en.wikipedia.org/wiki/2016%E2%80%9317_Real_Madrid_CF_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2018,
    season: '2017-18',
    externalUrl: 'https://en.wikipedia.org/wiki/2017%E2%80%9318_Real_Madrid_CF_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2019,
    season: '2018-19',
    externalUrl: 'https://en.wikipedia.org/wiki/2018%E2%80%9319_Real_Madrid_CF_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2020,
    season: '2019-20',
    externalUrl: 'https://en.wikipedia.org/wiki/2019%E2%80%9320_Real_Madrid_CF_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2021,
    season: '2020-21',
    externalUrl: 'https://en.wikipedia.org/wiki/2020%E2%80%9321_Real_Madrid_CF_season',
    remark: '俱乐部单季页'
  }
] as const;

const SANTOS_SEASON_LINKS = [
  {
    year: 1956,
    season: '1956',
    externalUrl: 'https://en.wikipedia.org/wiki/1956_Santos_FC_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1957,
    season: '1957',
    externalUrl: 'https://en.wikipedia.org/wiki/1957_Santos_FC_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1958,
    season: '1958',
    externalUrl: 'https://en.wikipedia.org/wiki/1958_Santos_FC_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1959,
    season: '1959',
    externalUrl: 'https://en.wikipedia.org/wiki/1959_in_Brazilian_football',
    remark: '巴西足球年度页'
  },
  {
    year: 1960,
    season: '1960',
    externalUrl: 'https://en.wikipedia.org/wiki/1960_in_Brazilian_football',
    remark: '巴西足球年度页'
  },
  {
    year: 1961,
    season: '1961',
    externalUrl: 'https://en.wikipedia.org/wiki/1961_Santos_FC_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1962,
    season: '1962',
    externalUrl: 'https://en.wikipedia.org/wiki/1962_in_Brazilian_football',
    remark: '巴西足球年度页'
  },
  {
    year: 1963,
    season: '1963',
    externalUrl: 'https://en.wikipedia.org/wiki/1963_in_Brazilian_football',
    remark: '巴西足球年度页'
  },
  {
    year: 1964,
    season: '1964',
    externalUrl: 'https://en.wikipedia.org/wiki/1964_in_Brazilian_football',
    remark: '巴西足球年度页'
  },
  {
    year: 1965,
    season: '1965',
    externalUrl: 'https://en.wikipedia.org/wiki/1965_in_Brazilian_football',
    remark: '巴西足球年度页'
  },
  {
    year: 1966,
    season: '1966',
    externalUrl: 'https://en.wikipedia.org/wiki/1966_in_Brazilian_football',
    remark: '巴西足球年度页'
  },
  {
    year: 1967,
    season: '1967',
    externalUrl: 'https://en.wikipedia.org/wiki/1967_in_Brazilian_football',
    remark: '巴西足球年度页'
  },
  {
    year: 1968,
    season: '1968',
    externalUrl: 'https://en.wikipedia.org/wiki/1968_in_Brazilian_football',
    remark: '巴西足球年度页'
  },
  {
    year: 1969,
    season: '1969',
    externalUrl: 'https://en.wikipedia.org/wiki/1969_in_Brazilian_football',
    remark: '巴西足球年度页'
  },
  {
    year: 1970,
    season: '1970',
    externalUrl: 'https://en.wikipedia.org/wiki/1970_in_Brazilian_football',
    remark: '巴西足球年度页'
  },
  {
    year: 1971,
    season: '1971',
    externalUrl: 'https://en.wikipedia.org/wiki/1971_in_Brazilian_football',
    remark: '巴西足球年度页'
  },
  {
    year: 1972,
    season: '1972',
    externalUrl: 'https://en.wikipedia.org/wiki/1972_in_Brazilian_football',
    remark: '巴西足球年度页'
  },
  {
    year: 1973,
    season: '1973',
    externalUrl: 'https://en.wikipedia.org/wiki/1973_in_Brazilian_football',
    remark: '巴西足球年度页'
  },
  {
    year: 1974,
    season: '1974',
    externalUrl: 'https://en.wikipedia.org/wiki/1974_in_Brazilian_football',
    remark: '巴西足球年度页'
  },
  {
    year: 1997,
    season: '1997',
    externalUrl: 'https://en.wikipedia.org/wiki/1997_Campeonato_Brasileiro_S%C3%A9rie_A',
    remark: '赛事赛季页'
  },
  {
    year: 2009,
    season: '2009',
    externalUrl: 'https://en.wikipedia.org/wiki/2009_Campeonato_Brasileiro_S%C3%A9rie_A',
    remark: '赛事赛季页'
  },
  {
    year: 2018,
    season: '2018',
    externalUrl: 'https://en.wikipedia.org/wiki/2018_Santos_FC_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2019,
    season: '2019',
    externalUrl: 'https://en.wikipedia.org/wiki/2019_Santos_FC_season',
    remark: '俱乐部单季页'
  }
] as const;

const PALMEIRAS_SEASON_LINKS = [
  {
    year: 1996,
    season: '1996',
    externalUrl: 'https://en.wikipedia.org/wiki/1996_Campeonato_Brasileiro_S%C3%A9rie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1997,
    season: '1997',
    externalUrl: 'https://en.wikipedia.org/wiki/1997_Campeonato_Brasileiro_S%C3%A9rie_A',
    remark: '赛事赛季页'
  }
] as const;

const AC_MILAN_SEASON_LINKS = [
  {
    year: 1978,
    season: '1977-78',
    externalUrl: 'https://en.wikipedia.org/wiki/1977%E2%80%9378_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1979,
    season: '1978-79',
    externalUrl: 'https://en.wikipedia.org/wiki/1978%E2%80%9379_AC_Milan_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1980,
    season: '1979-80',
    externalUrl: 'https://en.wikipedia.org/wiki/1979%E2%80%9380_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1981,
    season: '1980-81',
    externalUrl: 'https://en.wikipedia.org/wiki/1980%E2%80%9381_Serie_B',
    remark: '赛事赛季页'
  },
  {
    year: 1982,
    season: '1981-82',
    externalUrl: 'https://en.wikipedia.org/wiki/1981%E2%80%9382_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1983,
    season: '1982-83',
    externalUrl: 'https://en.wikipedia.org/wiki/1982%E2%80%9383_Serie_B',
    remark: '赛事赛季页'
  },
  {
    year: 1984,
    season: '1983-84',
    externalUrl: 'https://en.wikipedia.org/wiki/1983%E2%80%9384_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1985,
    season: '1984-85',
    externalUrl: 'https://en.wikipedia.org/wiki/1984%E2%80%9385_AC_Milan_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1986,
    season: '1985-86',
    externalUrl: 'https://en.wikipedia.org/wiki/1985%E2%80%9386_AC_Milan_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1987,
    season: '1986-87',
    externalUrl: 'https://en.wikipedia.org/wiki/1986%E2%80%9387_AC_Milan_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1988,
    season: '1987-88',
    externalUrl: 'https://en.wikipedia.org/wiki/1987%E2%80%9388_AC_Milan_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1989,
    season: '1988-89',
    externalUrl: 'https://en.wikipedia.org/wiki/1988%E2%80%9389_AC_Milan_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1990,
    season: '1989-90',
    externalUrl: 'https://en.wikipedia.org/wiki/1989%E2%80%9390_AC_Milan_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1991,
    season: '1990-91',
    externalUrl: 'https://en.wikipedia.org/wiki/1990%E2%80%9391_AC_Milan_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1992,
    season: '1991-92',
    externalUrl: 'https://en.wikipedia.org/wiki/1991%E2%80%9392_AC_Milan_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1993,
    season: '1992-93',
    externalUrl: 'https://en.wikipedia.org/wiki/1992%E2%80%9393_AC_Milan_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1994,
    season: '1993-94',
    externalUrl: 'https://en.wikipedia.org/wiki/1993%E2%80%9394_AC_Milan_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1995,
    season: '1994-95',
    externalUrl: 'https://en.wikipedia.org/wiki/1994%E2%80%9395_AC_Milan_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1996,
    season: '1995-96',
    externalUrl: 'https://en.wikipedia.org/wiki/1995%E2%80%9396_AC_Milan_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1997,
    season: '1996-97',
    externalUrl: 'https://en.wikipedia.org/wiki/1996%E2%80%9397_AC_Milan_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2001,
    season: '2000-01',
    externalUrl: 'https://en.wikipedia.org/wiki/2000%E2%80%9301_A.C._Milan_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2002,
    season: '2001-02',
    externalUrl: 'https://en.wikipedia.org/wiki/2001%E2%80%9302_A.C._Milan_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2003,
    season: '2002-03',
    externalUrl: 'https://en.wikipedia.org/wiki/2002%E2%80%9303_A.C._Milan_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2004,
    season: '2003-04',
    externalUrl: 'https://en.wikipedia.org/wiki/2003%E2%80%9304_A.C._Milan_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2008,
    season: '2007-08',
    externalUrl: 'https://en.wikipedia.org/wiki/2007%E2%80%9308_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 2009,
    season: '2008-09',
    externalUrl: 'https://en.wikipedia.org/wiki/2008%E2%80%9309_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 2010,
    season: '2009-10',
    externalUrl: 'https://en.wikipedia.org/wiki/2009%E2%80%9310_AC_Milan_season',
    remark: '俱乐部单季页'
  }
] as const;

const INTER_MILAN_SEASON_LINKS = [
  {
    year: 1961,
    season: '1960-61',
    externalUrl: 'https://en.wikipedia.org/wiki/1960%E2%80%9361_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1962,
    season: '1961-62',
    externalUrl: 'https://en.wikipedia.org/wiki/1961%E2%80%9362_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1963,
    season: '1962-63',
    externalUrl: 'https://en.wikipedia.org/wiki/1962%E2%80%9363_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1964,
    season: '1963-64',
    externalUrl: 'https://en.wikipedia.org/wiki/1963%E2%80%9364_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1965,
    season: '1964-65',
    externalUrl: 'https://en.wikipedia.org/wiki/1964%E2%80%9365_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1966,
    season: '1965-66',
    externalUrl: 'https://en.wikipedia.org/wiki/1965%E2%80%9366_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1967,
    season: '1966-67',
    externalUrl: 'https://en.wikipedia.org/wiki/1966%E2%80%9367_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1968,
    season: '1967-68',
    externalUrl: 'https://en.wikipedia.org/wiki/1967%E2%80%9368_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1969,
    season: '1968-69',
    externalUrl: 'https://en.wikipedia.org/wiki/1968%E2%80%9369_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1970,
    season: '1969-70',
    externalUrl: 'https://en.wikipedia.org/wiki/1969%E2%80%9370_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1971,
    season: '1970-71',
    externalUrl: 'https://en.wikipedia.org/wiki/1970%E2%80%9371_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1972,
    season: '1971-72',
    externalUrl: 'https://en.wikipedia.org/wiki/1971%E2%80%9372_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1973,
    season: '1972-73',
    externalUrl: 'https://en.wikipedia.org/wiki/1972%E2%80%9373_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1974,
    season: '1973-74',
    externalUrl: 'https://en.wikipedia.org/wiki/1973%E2%80%9374_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1975,
    season: '1974-75',
    externalUrl: 'https://en.wikipedia.org/wiki/1974%E2%80%9375_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1976,
    season: '1975-76',
    externalUrl: 'https://en.wikipedia.org/wiki/1975%E2%80%9376_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1977,
    season: '1976-77',
    externalUrl: 'https://en.wikipedia.org/wiki/1976%E2%80%9377_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1978,
    season: '1977-78',
    externalUrl: 'https://en.wikipedia.org/wiki/1977%E2%80%9378_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1989,
    season: '1988-89',
    externalUrl: 'https://en.wikipedia.org/wiki/1988%E2%80%9389_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1990,
    season: '1989-90',
    externalUrl: 'https://en.wikipedia.org/wiki/1989%E2%80%9390_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1991,
    season: '1990-91',
    externalUrl: 'https://en.wikipedia.org/wiki/1990%E2%80%9391_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1992,
    season: '1991-92',
    externalUrl: 'https://en.wikipedia.org/wiki/1991%E2%80%9392_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1993,
    season: '1992-93',
    externalUrl: 'https://en.wikipedia.org/wiki/1992%E2%80%9393_Inter_Milan_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1994,
    season: '1993-94',
    externalUrl: 'https://en.wikipedia.org/wiki/1993%E2%80%9394_Inter_Milan_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1995,
    season: '1994-95',
    externalUrl: 'https://en.wikipedia.org/wiki/1994%E2%80%9395_Inter_Milan_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1998,
    season: '1997-98',
    externalUrl: 'https://en.wikipedia.org/wiki/1997%E2%80%9398_Inter_Milan_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1999,
    season: '1998-99',
    externalUrl: 'https://en.wikipedia.org/wiki/1998%E2%80%9399_Inter_Milan_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2000,
    season: '1999-00',
    externalUrl: 'https://en.wikipedia.org/wiki/1999%E2%80%932000_Inter_Milan_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2001,
    season: '2000-01',
    externalUrl: 'https://en.wikipedia.org/wiki/2000%E2%80%9301_Inter_Milan_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2002,
    season: '2001-02',
    externalUrl: 'https://en.wikipedia.org/wiki/2001%E2%80%9302_Inter_Milan_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2003,
    season: '2002-03',
    externalUrl: 'https://en.wikipedia.org/wiki/2002%E2%80%9303_Inter_Milan_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2004,
    season: '2003-04',
    externalUrl: 'https://en.wikipedia.org/wiki/2003%E2%80%9304_Inter_Milan_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2005,
    season: '2004-05',
    externalUrl: 'https://en.wikipedia.org/wiki/2004%E2%80%9305_Inter_Milan_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2006,
    season: '2005-06',
    externalUrl: 'https://en.wikipedia.org/wiki/2005%E2%80%9306_Inter_Milan_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2007,
    season: '2006-07',
    externalUrl: 'https://en.wikipedia.org/wiki/2006%E2%80%9307_Inter_Milan_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2008,
    season: '2007-08',
    externalUrl: 'https://en.wikipedia.org/wiki/2007%E2%80%9308_Inter_Milan_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2009,
    season: '2008-09',
    externalUrl: 'https://en.wikipedia.org/wiki/2008%E2%80%9309_Inter_Milan_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2010,
    season: '2009-10',
    externalUrl: 'https://en.wikipedia.org/wiki/2009%E2%80%9310_Inter_Milan_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2011,
    season: '2010-11',
    externalUrl: 'https://en.wikipedia.org/wiki/2010%E2%80%9311_Inter_Milan_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2012,
    season: '2011-12',
    externalUrl: 'https://en.wikipedia.org/wiki/2011%E2%80%9312_Inter_Milan_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2013,
    season: '2012-13',
    externalUrl: 'https://en.wikipedia.org/wiki/2012%E2%80%9313_Inter_Milan_season',
    remark: '俱乐部单季页'
  }
] as const;

const LA_GALAXY_SEASON_LINKS = [
  {
    year: 2011,
    season: '2011',
    externalUrl: 'https://en.wikipedia.org/wiki/2011_Los_Angeles_Galaxy_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2012,
    season: '2012',
    externalUrl: 'https://en.wikipedia.org/wiki/2012_Los_Angeles_Galaxy_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2013,
    season: '2013',
    externalUrl: 'https://en.wikipedia.org/wiki/2013_Los_Angeles_Galaxy_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2014,
    season: '2014',
    externalUrl: 'https://en.wikipedia.org/wiki/2014_LA_Galaxy_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2015,
    season: '2015',
    externalUrl: 'https://en.wikipedia.org/wiki/2015_LA_Galaxy_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2016,
    season: '2016',
    externalUrl: 'https://en.wikipedia.org/wiki/2016_LA_Galaxy_season',
    remark: '俱乐部单季页'
  }
] as const;

const LIVERPOOL_SEASON_LINKS = [
  {
    year: 1999,
    season: '1998-99',
    externalUrl: 'https://en.wikipedia.org/wiki/1998%E2%80%9399_Liverpool_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2000,
    season: '1999-00',
    externalUrl: 'https://en.wikipedia.org/wiki/1999%E2%80%932000_Liverpool_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2001,
    season: '2000-01',
    externalUrl: 'https://en.wikipedia.org/wiki/2000%E2%80%9301_Liverpool_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2002,
    season: '2001-02',
    externalUrl: 'https://en.wikipedia.org/wiki/2001%E2%80%9302_Liverpool_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2003,
    season: '2002-03',
    externalUrl: 'https://en.wikipedia.org/wiki/2002%E2%80%9303_Liverpool_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2004,
    season: '2003-04',
    externalUrl: 'https://en.wikipedia.org/wiki/2003%E2%80%9304_Liverpool_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2005,
    season: '2004-05',
    externalUrl: 'https://en.wikipedia.org/wiki/2004%E2%80%9305_Liverpool_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2006,
    season: '2005-06',
    externalUrl: 'https://en.wikipedia.org/wiki/2005%E2%80%9306_Liverpool_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2007,
    season: '2006-07',
    externalUrl: 'https://en.wikipedia.org/wiki/2006%E2%80%9307_Liverpool_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2008,
    season: '2007-08',
    externalUrl: 'https://en.wikipedia.org/wiki/2007%E2%80%9308_Liverpool_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2009,
    season: '2008-09',
    externalUrl: 'https://en.wikipedia.org/wiki/2008%E2%80%9309_Liverpool_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2010,
    season: '2009-10',
    externalUrl: 'https://en.wikipedia.org/wiki/2009%E2%80%9310_Liverpool_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2011,
    season: '2010-11',
    externalUrl: 'https://en.wikipedia.org/wiki/2010%E2%80%9311_Liverpool_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2012,
    season: '2011-12',
    externalUrl: 'https://en.wikipedia.org/wiki/2011%E2%80%9312_Liverpool_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2013,
    season: '2012-13',
    externalUrl: 'https://en.wikipedia.org/wiki/2012%E2%80%9313_Liverpool_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2014,
    season: '2013-14',
    externalUrl: 'https://en.wikipedia.org/wiki/2013%E2%80%9314_Liverpool_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2015,
    season: '2014-15',
    externalUrl: 'https://en.wikipedia.org/wiki/2014%E2%80%9315_Liverpool_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2016,
    season: '2015-16',
    externalUrl: 'https://en.wikipedia.org/wiki/2015%E2%80%9316_Liverpool_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2017,
    season: '2016-17',
    externalUrl: 'https://en.wikipedia.org/wiki/2016%E2%80%9317_Liverpool_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2018,
    season: '2017-18',
    externalUrl: 'https://en.wikipedia.org/wiki/2017%E2%80%9318_Liverpool_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2019,
    season: '2018-19',
    externalUrl: 'https://en.wikipedia.org/wiki/2018%E2%80%9319_Liverpool_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2020,
    season: '2019-20',
    externalUrl: 'https://en.wikipedia.org/wiki/2019%E2%80%9320_Liverpool_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2021,
    season: '2020-21',
    externalUrl: 'https://en.wikipedia.org/wiki/2020%E2%80%9321_Liverpool_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2022,
    season: '2021-22',
    externalUrl: 'https://en.wikipedia.org/wiki/2021%E2%80%9322_Liverpool_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2023,
    season: '2022-23',
    externalUrl: 'https://en.wikipedia.org/wiki/2022%E2%80%9323_Liverpool_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2024,
    season: '2023-24',
    externalUrl: 'https://en.wikipedia.org/wiki/2023%E2%80%9324_Liverpool_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2025,
    season: '2024-25',
    externalUrl: 'https://en.wikipedia.org/wiki/2024%E2%80%9325_Liverpool_F.C._season',
    remark: '俱乐部单季页'
  }
] as const;

const WEST_HAM_UNITED_SEASON_LINKS = [
  {
    year: 1996,
    season: '1995-96',
    externalUrl: 'https://en.wikipedia.org/wiki/1995%E2%80%9396_West_Ham_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 1997,
    season: '1996-97',
    externalUrl: 'https://en.wikipedia.org/wiki/1996%E2%80%9397_West_Ham_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 1998,
    season: '1997-98',
    externalUrl: 'https://en.wikipedia.org/wiki/1997%E2%80%9398_West_Ham_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 1999,
    season: '1998-99',
    externalUrl: 'https://en.wikipedia.org/wiki/1998%E2%80%9399_West_Ham_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2000,
    season: '1999-00',
    externalUrl: 'https://en.wikipedia.org/wiki/1999%E2%80%932000_West_Ham_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2001,
    season: '2000-01',
    externalUrl: 'https://en.wikipedia.org/wiki/2000%E2%80%9301_West_Ham_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2011,
    season: '2010-11',
    externalUrl: 'https://en.wikipedia.org/wiki/2010%E2%80%9311_West_Ham_United_F.C._season',
    remark: '俱乐部单季页'
  }
] as const;

const CHELSEA_SEASON_LINKS = [
  {
    year: 2002,
    season: '2001-02',
    externalUrl: 'https://en.wikipedia.org/wiki/2001%E2%80%9302_Chelsea_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2003,
    season: '2002-03',
    externalUrl: 'https://en.wikipedia.org/wiki/2002%E2%80%9303_Chelsea_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2004,
    season: '2003-04',
    externalUrl: 'https://en.wikipedia.org/wiki/2003%E2%80%9304_Chelsea_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2005,
    season: '2004-05',
    externalUrl: 'https://en.wikipedia.org/wiki/2004%E2%80%9305_Chelsea_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2006,
    season: '2005-06',
    externalUrl: 'https://en.wikipedia.org/wiki/2005%E2%80%9306_Chelsea_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2007,
    season: '2006-07',
    externalUrl: 'https://en.wikipedia.org/wiki/2006%E2%80%9307_Chelsea_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2008,
    season: '2007-08',
    externalUrl: 'https://en.wikipedia.org/wiki/2007%E2%80%9308_Chelsea_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2009,
    season: '2008-09',
    externalUrl: 'https://en.wikipedia.org/wiki/2008%E2%80%9309_Chelsea_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2010,
    season: '2009-10',
    externalUrl: 'https://en.wikipedia.org/wiki/2009%E2%80%9310_Chelsea_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2011,
    season: '2010-11',
    externalUrl: 'https://en.wikipedia.org/wiki/2010%E2%80%9311_Chelsea_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2012,
    season: '2011-12',
    externalUrl: 'https://en.wikipedia.org/wiki/2011%E2%80%9312_Chelsea_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2013,
    season: '2012-13',
    externalUrl: 'https://en.wikipedia.org/wiki/2012%E2%80%9313_Chelsea_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2014,
    season: '2013-14',
    externalUrl: 'https://en.wikipedia.org/wiki/2013%E2%80%9314_Chelsea_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2015,
    season: '2014-15',
    externalUrl: 'https://en.wikipedia.org/wiki/2014%E2%80%9315_Chelsea_F.C._season',
    remark: '俱乐部单季页'
  }
] as const;

const MANCHESTER_CITY_SEASON_LINKS = [
  {
    year: 1960,
    season: '1959-60',
    externalUrl: 'https://en.wikipedia.org/wiki/1959%E2%80%9360_Football_League#First_Division',
    remark: '赛事赛季页'
  },
  {
    year: 1961,
    season: '1960-61',
    externalUrl: 'https://en.wikipedia.org/wiki/1960%E2%80%9361_Football_League#First_Division',
    remark: '赛事赛季页'
  },
  {
    year: 1974,
    season: '1973-74',
    externalUrl: 'https://en.wikipedia.org/wiki/1973%E2%80%9374_Football_League#First_Division',
    remark: '赛事赛季页'
  },
  {
    year: 2006,
    season: '2005-06',
    externalUrl: 'https://en.wikipedia.org/wiki/2005%E2%80%9306_Manchester_City_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2007,
    season: '2006-07',
    externalUrl: 'https://en.wikipedia.org/wiki/2006%E2%80%9307_Manchester_City_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2008,
    season: '2007-08',
    externalUrl: 'https://en.wikipedia.org/wiki/2007%E2%80%9308_Manchester_City_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2009,
    season: '2008-09',
    externalUrl: 'https://en.wikipedia.org/wiki/2008%E2%80%9309_Manchester_City_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2015,
    season: '2014-15',
    externalUrl: 'https://en.wikipedia.org/wiki/2014%E2%80%9315_Manchester_City_F.C._season',
    remark: '俱乐部单季页'
  }
] as const;

const NEW_YORK_CITY_FC_SEASON_LINKS = [
  {
    year: 2015,
    season: '2015',
    externalUrl: 'https://en.wikipedia.org/wiki/2015_New_York_City_FC_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2016,
    season: '2016',
    externalUrl: 'https://en.wikipedia.org/wiki/2016_New_York_City_FC_season',
    remark: '俱乐部单季页'
  }
] as const;

const SAARBRUCKEN_SEASON_LINKS = [
  {
    year: 1981,
    season: '1980-81',
    externalUrl: 'https://en.wikipedia.org/wiki/1980%E2%80%9381_2._Bundesliga',
    remark: '赛事赛季页'
  }
] as const;

const KAISERSLAUTERN_SEASON_LINKS = [
  {
    year: 1982,
    season: '1981-82',
    externalUrl: 'https://en.wikipedia.org/wiki/1981%E2%80%9382_Bundesliga',
    remark: '赛事赛季页'
  },
  {
    year: 1983,
    season: '1982-83',
    externalUrl: 'https://en.wikipedia.org/wiki/1982%E2%80%9383_Bundesliga',
    remark: '赛事赛季页'
  },
  {
    year: 1984,
    season: '1983-84',
    externalUrl: 'https://en.wikipedia.org/wiki/1983%E2%80%9384_Bundesliga',
    remark: '赛事赛季页'
  },
  {
    year: 1985,
    season: '1984-85',
    externalUrl: 'https://en.wikipedia.org/wiki/1984%E2%80%9385_Bundesliga',
    remark: '赛事赛季页'
  },
  {
    year: 1986,
    season: '1985-86',
    externalUrl: 'https://en.wikipedia.org/wiki/1985%E2%80%9386_Bundesliga',
    remark: '赛事赛季页'
  },
  {
    year: 1994,
    season: '1993-94',
    externalUrl: 'https://en.wikipedia.org/wiki/1993%E2%80%9394_Bundesliga',
    remark: '赛事赛季页'
  },
  {
    year: 1995,
    season: '1994-95',
    externalUrl: 'https://en.wikipedia.org/wiki/1994%E2%80%9395_Bundesliga',
    remark: '赛事赛季页'
  },
  {
    year: 1996,
    season: '1995-96',
    externalUrl: 'https://en.wikipedia.org/wiki/1995%E2%80%9396_Bundesliga',
    remark: '赛事赛季页'
  },
  {
    year: 1997,
    season: '1996-97',
    externalUrl: 'https://en.wikipedia.org/wiki/1996%E2%80%9397_2._Bundesliga',
    remark: '赛事赛季页'
  },
  {
    year: 1998,
    season: '1997-98',
    externalUrl: 'https://en.wikipedia.org/wiki/1997%E2%80%9398_Bundesliga',
    remark: '赛事赛季页'
  }
] as const;

const BAYERN_MUNICH_SEASON_LINKS = [
  {
    year: 1983,
    season: '1982-83',
    externalUrl: 'https://en.wikipedia.org/wiki/1982%E2%80%9383_Bundesliga',
    remark: '赛事赛季页'
  },
  {
    year: 1984,
    season: '1983-84',
    externalUrl: 'https://en.wikipedia.org/wiki/1983%E2%80%9384_Bundesliga',
    remark: '赛事赛季页'
  },
  {
    year: 1985,
    season: '1984-85',
    externalUrl: 'https://en.wikipedia.org/wiki/1984%E2%80%9385_Bundesliga',
    remark: '赛事赛季页'
  },
  {
    year: 1986,
    season: '1985-86',
    externalUrl: 'https://en.wikipedia.org/wiki/1985%E2%80%9386_Bundesliga',
    remark: '赛事赛季页'
  },
  {
    year: 1987,
    season: '1986-87',
    externalUrl: 'https://en.wikipedia.org/wiki/1986%E2%80%9387_Bundesliga',
    remark: '赛事赛季页'
  },
  {
    year: 1988,
    season: '1987-88',
    externalUrl: 'https://en.wikipedia.org/wiki/1987%E2%80%9388_Bundesliga',
    remark: '赛事赛季页'
  },
  {
    year: 2010,
    season: '2009-10',
    externalUrl: 'https://en.wikipedia.org/wiki/2009%E2%80%9310_FC_Bayern_Munich_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2011,
    season: '2010-11',
    externalUrl: 'https://en.wikipedia.org/wiki/2010%E2%80%9311_FC_Bayern_Munich_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2012,
    season: '2011-12',
    externalUrl: 'https://en.wikipedia.org/wiki/2011%E2%80%9312_FC_Bayern_Munich_season',
    remark: '俱乐部单季页'
  }
] as const;

const REAL_ZARAGOZA_SEASON_LINKS = [
  {
    year: 1993,
    season: '1992-93',
    externalUrl: 'https://en.wikipedia.org/wiki/1992%E2%80%9393_La_Liga',
    remark: '赛事赛季页'
  },
  {
    year: 2004,
    season: '2003-04',
    externalUrl: 'https://en.wikipedia.org/wiki/2003%E2%80%9304_La_Liga',
    remark: '赛事赛季页'
  },
  {
    year: 2005,
    season: '2004-05',
    externalUrl: 'https://en.wikipedia.org/wiki/2004%E2%80%9305_Real_Zaragoza_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2006,
    season: '2005-06',
    externalUrl: 'https://en.wikipedia.org/wiki/2005%E2%80%9306_Real_Zaragoza_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2007,
    season: '2006-07',
    externalUrl: 'https://en.wikipedia.org/wiki/2006%E2%80%9307_Real_Zaragoza_season',
    remark: '俱乐部单季页'
  }
] as const;

const HUDDERSFIELD_TOWN_SEASON_LINKS = [
  {
    year: 1957,
    season: '1956-57',
    externalUrl: 'https://en.wikipedia.org/wiki/1956%E2%80%9357_Huddersfield_Town_A.F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 1958,
    season: '1957-58',
    externalUrl: 'https://en.wikipedia.org/wiki/1957%E2%80%9358_Huddersfield_Town_A.F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 1959,
    season: '1958-59',
    externalUrl: 'https://en.wikipedia.org/wiki/1958%E2%80%9359_Huddersfield_Town_A.F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 1960,
    season: '1959-60',
    externalUrl: 'https://en.wikipedia.org/wiki/1959%E2%80%9360_Huddersfield_Town_A.F.C._season',
    remark: '俱乐部单季页'
  }
] as const;

const TORINO_SEASON_LINKS = [
  {
    year: 1962,
    season: '1961-62',
    externalUrl: 'https://en.wikipedia.org/wiki/1961%E2%80%9362_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 2008,
    season: '2007-08',
    externalUrl: 'https://en.wikipedia.org/wiki/2007%E2%80%9308_Serie_A',
    remark: '赛事赛季页'
  }
] as const;

const MANCHESTER_UNITED_SEASON_LINKS = [
  {
    year: 1958,
    season: '1957-58',
    externalUrl: 'https://en.wikipedia.org/wiki/1957%E2%80%9358_Manchester_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 1959,
    season: '1958-59',
    externalUrl: 'https://en.wikipedia.org/wiki/1958%E2%80%9359_Manchester_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 1960,
    season: '1959-60',
    externalUrl: 'https://en.wikipedia.org/wiki/1959%E2%80%9360_Manchester_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 1961,
    season: '1960-61',
    externalUrl: 'https://en.wikipedia.org/wiki/1960%E2%80%9361_Manchester_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 1962,
    season: '1961-62',
    externalUrl: 'https://en.wikipedia.org/wiki/1961%E2%80%9362_Manchester_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 1963,
    season: '1962-63',
    externalUrl: 'https://en.wikipedia.org/wiki/1962%E2%80%9363_Manchester_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 1964,
    season: '1963-64',
    externalUrl: 'https://en.wikipedia.org/wiki/1963%E2%80%9364_Manchester_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 1965,
    season: '1964-65',
    externalUrl: 'https://en.wikipedia.org/wiki/1964%E2%80%9365_Manchester_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 1966,
    season: '1965-66',
    externalUrl: 'https://en.wikipedia.org/wiki/1965%E2%80%9366_Manchester_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 1967,
    season: '1966-67',
    externalUrl: 'https://en.wikipedia.org/wiki/1966%E2%80%9367_Manchester_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 1968,
    season: '1967-68',
    externalUrl: 'https://en.wikipedia.org/wiki/1967%E2%80%9368_Manchester_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 1969,
    season: '1968-69',
    externalUrl: 'https://en.wikipedia.org/wiki/1968%E2%80%9369_Manchester_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 1970,
    season: '1969-70',
    externalUrl: 'https://en.wikipedia.org/wiki/1969%E2%80%9370_Manchester_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 1971,
    season: '1970-71',
    externalUrl: 'https://en.wikipedia.org/wiki/1970%E2%80%9371_Manchester_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 1972,
    season: '1971-72',
    externalUrl: 'https://en.wikipedia.org/wiki/1971%E2%80%9372_Manchester_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 1973,
    season: '1972-73',
    externalUrl: 'https://en.wikipedia.org/wiki/1972%E2%80%9373_Manchester_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2005,
    season: '2004-05',
    externalUrl: 'https://en.wikipedia.org/wiki/2004%E2%80%9305_Manchester_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2006,
    season: '2005-06',
    externalUrl: 'https://en.wikipedia.org/wiki/2005%E2%80%9306_Manchester_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2007,
    season: '2006-07',
    externalUrl: 'https://en.wikipedia.org/wiki/2006%E2%80%9307_Manchester_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2008,
    season: '2007-08',
    externalUrl: 'https://en.wikipedia.org/wiki/2007%E2%80%9308_Manchester_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2009,
    season: '2008-09',
    externalUrl: 'https://en.wikipedia.org/wiki/2008%E2%80%9309_Manchester_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2010,
    season: '2009-10',
    externalUrl: 'https://en.wikipedia.org/wiki/2009%E2%80%9310_Manchester_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2011,
    season: '2010-11',
    externalUrl: 'https://en.wikipedia.org/wiki/2010%E2%80%9311_Manchester_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2022,
    season: '2021-22',
    externalUrl: 'https://en.wikipedia.org/wiki/2021%E2%80%9322_Manchester_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2023,
    season: '2022-23',
    externalUrl: 'https://en.wikipedia.org/wiki/2022%E2%80%9323_Manchester_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2024,
    season: '2023-24',
    externalUrl: 'https://en.wikipedia.org/wiki/2023%E2%80%9324_Manchester_United_F.C._season',
    remark: '俱乐部单季页'
  }
] as const;

const SOUTHAMPTON_SEASON_LINKS = [
  {
    year: 1988,
    season: '1987-88',
    externalUrl: 'https://en.wikipedia.org/wiki/1987%E2%80%9388_Southampton_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 1989,
    season: '1988-89',
    externalUrl: 'https://en.wikipedia.org/wiki/1988%E2%80%9389_Southampton_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 1990,
    season: '1989-90',
    externalUrl: 'https://en.wikipedia.org/wiki/1989%E2%80%9390_Southampton_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 1991,
    season: '1990-91',
    externalUrl: 'https://en.wikipedia.org/wiki/1990%E2%80%9391_Southampton_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 1992,
    season: '1991-92',
    externalUrl: 'https://en.wikipedia.org/wiki/1991%E2%80%9392_Southampton_F.C._season',
    remark: '俱乐部单季页'
  }
] as const;

const BLACKBURN_ROVERS_SEASON_LINKS = [
  {
    year: 1993,
    season: '1992-93',
    externalUrl: 'https://en.wikipedia.org/wiki/1992%E2%80%9393_Blackburn_Rovers_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 1994,
    season: '1993-94',
    externalUrl: 'https://en.wikipedia.org/wiki/1993%E2%80%9394_Blackburn_Rovers_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 1995,
    season: '1994-95',
    externalUrl: 'https://en.wikipedia.org/wiki/1994%E2%80%9395_Blackburn_Rovers_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 1996,
    season: '1995-96',
    externalUrl: 'https://en.wikipedia.org/wiki/1995%E2%80%9396_Blackburn_Rovers_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2005,
    season: '2004-05',
    externalUrl: 'https://en.wikipedia.org/wiki/2004%E2%80%9305_Blackburn_Rovers_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2006,
    season: '2005-06',
    externalUrl: 'https://en.wikipedia.org/wiki/2005%E2%80%9306_Blackburn_Rovers_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2007,
    season: '2006-07',
    externalUrl: 'https://en.wikipedia.org/wiki/2006%E2%80%9307_Blackburn_Rovers_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2008,
    season: '2007-08',
    externalUrl: 'https://en.wikipedia.org/wiki/2007%E2%80%9308_Blackburn_Rovers_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2009,
    season: '2008-09',
    externalUrl: 'https://en.wikipedia.org/wiki/2008%E2%80%9309_Blackburn_Rovers_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2010,
    season: '2009-10',
    externalUrl: 'https://en.wikipedia.org/wiki/2009%E2%80%9310_Blackburn_Rovers_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2011,
    season: '2010-11',
    externalUrl: 'https://en.wikipedia.org/wiki/2010%E2%80%9311_Blackburn_Rovers_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2012,
    season: '2011-12',
    externalUrl: 'https://en.wikipedia.org/wiki/2011%E2%80%9312_Blackburn_Rovers_F.C._season',
    remark: '俱乐部单季页'
  }
] as const;

const NEWCASTLE_UNITED_SEASON_LINKS = [
  {
    year: 1981,
    season: '1980-81',
    externalUrl: 'https://en.wikipedia.org/wiki/1980%E2%80%9381_Football_League#Second_Division',
    remark: '赛事赛季页（原英乙联赛；俱乐部单季页不存在）'
  },
  {
    year: 1982,
    season: '1981-82',
    externalUrl: 'https://en.wikipedia.org/wiki/1981%E2%80%9382_Football_League#Second_Division',
    remark: '赛事赛季页（原英乙联赛；俱乐部单季页不存在）'
  },
  {
    year: 1983,
    season: '1982-83',
    externalUrl: 'https://en.wikipedia.org/wiki/1982%E2%80%9383_Football_League#Second_Division',
    remark: '赛事赛季页（原英乙联赛；俱乐部单季页不存在）'
  },
  {
    year: 1984,
    season: '1983-84',
    externalUrl: 'https://en.wikipedia.org/wiki/1983%E2%80%9384_Newcastle_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 1985,
    season: '1984-85',
    externalUrl: 'https://en.wikipedia.org/wiki/1984%E2%80%9385_Newcastle_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 1997,
    season: '1996-97',
    externalUrl: 'https://en.wikipedia.org/wiki/1996%E2%80%9397_Newcastle_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 1998,
    season: '1997-98',
    externalUrl: 'https://en.wikipedia.org/wiki/1997%E2%80%9398_Newcastle_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 1999,
    season: '1998-99',
    externalUrl: 'https://en.wikipedia.org/wiki/1998%E2%80%9399_Newcastle_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2000,
    season: '1999-00',
    externalUrl: 'https://en.wikipedia.org/wiki/1999%E2%80%932000_Newcastle_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2001,
    season: '2000-01',
    externalUrl: 'https://en.wikipedia.org/wiki/2000%E2%80%9301_Newcastle_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2002,
    season: '2001-02',
    externalUrl: 'https://en.wikipedia.org/wiki/2001%E2%80%9302_Newcastle_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2003,
    season: '2002-03',
    externalUrl: 'https://en.wikipedia.org/wiki/2002%E2%80%9303_Newcastle_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2004,
    season: '2003-04',
    externalUrl: 'https://en.wikipedia.org/wiki/2003%E2%80%9304_Newcastle_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2005,
    season: '2004-05',
    externalUrl: 'https://en.wikipedia.org/wiki/2004%E2%80%9305_Newcastle_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2006,
    season: '2005-06',
    externalUrl: 'https://en.wikipedia.org/wiki/2005%E2%80%9306_Newcastle_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2007,
    season: '2006-07',
    externalUrl: 'https://en.wikipedia.org/wiki/2006%E2%80%9307_Newcastle_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2008,
    season: '2007-08',
    externalUrl: 'https://en.wikipedia.org/wiki/2007%E2%80%9308_Newcastle_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2009,
    season: '2008-09',
    externalUrl: 'https://en.wikipedia.org/wiki/2008%E2%80%9309_Newcastle_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2010,
    season: '2009-10',
    externalUrl: 'https://en.wikipedia.org/wiki/2009%E2%80%9310_Newcastle_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2011,
    season: '2010-11',
    externalUrl: 'https://en.wikipedia.org/wiki/2010%E2%80%9311_Newcastle_United_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2012,
    season: '2011-12',
    externalUrl: 'https://en.wikipedia.org/wiki/2011%E2%80%9312_Newcastle_United_F.C._season',
    remark: '俱乐部单季页'
  }
] as const;

const JUVENTUS_SEASON_LINKS = [
  {
    year: 1992,
    season: '1991-92',
    externalUrl: 'https://en.wikipedia.org/wiki/1991%E2%80%9392_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1993,
    season: '1992-93',
    externalUrl: 'https://en.wikipedia.org/wiki/1992%E2%80%9393_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1994,
    season: '1993-94',
    externalUrl: 'https://en.wikipedia.org/wiki/1993%E2%80%9394_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1995,
    season: '1994-95',
    externalUrl: 'https://en.wikipedia.org/wiki/1994%E2%80%9395_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1996,
    season: '1995-96',
    externalUrl: 'https://en.wikipedia.org/wiki/1995%E2%80%9396_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1997,
    season: '1996-97',
    externalUrl: 'https://en.wikipedia.org/wiki/1996%E2%80%9397_Juventus_FC_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1998,
    season: '1997-98',
    externalUrl: 'https://en.wikipedia.org/wiki/1997%E2%80%9398_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1999,
    season: '1998-99',
    externalUrl: 'https://en.wikipedia.org/wiki/1998%E2%80%9399_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 2000,
    season: '1999-00',
    externalUrl: 'https://en.wikipedia.org/wiki/1999%E2%80%932000_Juventus_FC_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2001,
    season: '2000-01',
    externalUrl: 'https://en.wikipedia.org/wiki/2000%E2%80%9301_Juventus_FC_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2005,
    season: '2004-05',
    externalUrl: 'https://en.wikipedia.org/wiki/2004%E2%80%9305_Serie_A',
    remark: '赛事赛季页'
  },
  {
    year: 2006,
    season: '2005-06',
    externalUrl: 'https://en.wikipedia.org/wiki/2005%E2%80%9306_Serie_A',
    remark: '赛事赛季页'
  }
] as const;

const FULHAM_SEASON_LINKS = [
  {
    year: 2002,
    season: '2001-02',
    externalUrl: 'https://en.wikipedia.org/wiki/2001%E2%80%9302_Fulham_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2003,
    season: '2002-03',
    externalUrl: 'https://en.wikipedia.org/wiki/2002%E2%80%9303_FA_Premier_League',
    remark: '赛事赛季页'
  },
  {
    year: 2004,
    season: '2003-04',
    externalUrl: 'https://en.wikipedia.org/wiki/2003%E2%80%9304_Fulham_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2005,
    season: '2004-05',
    externalUrl: 'https://en.wikipedia.org/wiki/2004%E2%80%9305_Fulham_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2006,
    season: '2005-06',
    externalUrl: 'https://en.wikipedia.org/wiki/2005%E2%80%9306_Fulham_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2007,
    season: '2006-07',
    externalUrl: 'https://en.wikipedia.org/wiki/2006%E2%80%9307_Fulham_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2008,
    season: '2007-08',
    externalUrl: 'https://en.wikipedia.org/wiki/2007%E2%80%9308_Fulham_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2009,
    season: '2008-09',
    externalUrl: 'https://en.wikipedia.org/wiki/2008%E2%80%9309_Fulham_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2010,
    season: '2009-10',
    externalUrl: 'https://en.wikipedia.org/wiki/2009%E2%80%9310_Fulham_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2011,
    season: '2010-11',
    externalUrl: 'https://en.wikipedia.org/wiki/2010%E2%80%9311_Fulham_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2012,
    season: '2011-12',
    externalUrl: 'https://en.wikipedia.org/wiki/2011%E2%80%9312_Fulham_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2013,
    season: '2012-13',
    externalUrl: 'https://en.wikipedia.org/wiki/2012%E2%80%9313_Fulham_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2014,
    season: '2013-14',
    externalUrl: 'https://en.wikipedia.org/wiki/2013%E2%80%9314_Fulham_F.C._season',
    remark: '俱乐部单季页'
  },
  {
    year: 2015,
    season: '2014-15',
    externalUrl: 'https://en.wikipedia.org/wiki/2014%E2%80%9315_Fulham_F.C._season',
    remark: '俱乐部单季页'
  }
] as const;

const AJAX_SEASON_LINKS = [
  {
    year: 1989,
    season: '1988-89',
    externalUrl: 'https://en.wikipedia.org/wiki/1988%E2%80%9389_Eredivisie',
    remark: '赛事赛季页'
  },
  {
    year: 1990,
    season: '1989-90',
    externalUrl: 'https://en.wikipedia.org/wiki/1989%E2%80%9390_Eredivisie',
    remark: '赛事赛季页'
  },
  {
    year: 1991,
    season: '1990-91',
    externalUrl: 'https://en.wikipedia.org/wiki/1990%E2%80%9391_Eredivisie',
    remark: '赛事赛季页'
  },
  {
    year: 1992,
    season: '1991-92',
    externalUrl: 'https://en.wikipedia.org/wiki/1991%E2%80%9392_Eredivisie',
    remark: '赛事赛季页'
  },
  {
    year: 1993,
    season: '1992-93',
    externalUrl: 'https://en.wikipedia.org/wiki/1992%E2%80%9393_Eredivisie',
    remark: '赛事赛季页'
  },
  {
    year: 1994,
    season: '1993-94',
    externalUrl: 'https://en.wikipedia.org/wiki/1993%E2%80%9394_Eredivisie',
    remark: '赛事赛季页'
  },
  {
    year: 1995,
    season: '1994-95',
    externalUrl: 'https://en.wikipedia.org/wiki/1994%E2%80%9395_AFC_Ajax_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1996,
    season: '1995-96',
    externalUrl: 'https://en.wikipedia.org/wiki/1995%E2%80%9396_AFC_Ajax_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1997,
    season: '1996-97',
    externalUrl: 'https://en.wikipedia.org/wiki/1996%E2%80%9397_Eredivisie',
    remark: '赛事赛季页'
  },
  {
    year: 1998,
    season: '1997-98',
    externalUrl: 'https://en.wikipedia.org/wiki/1997%E2%80%9398_Eredivisie',
    remark: '赛事赛季页'
  },
  {
    year: 1999,
    season: '1998-99',
    externalUrl: 'https://en.wikipedia.org/wiki/1998%E2%80%9399_AFC_Ajax_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2000,
    season: '1999-00',
    externalUrl: 'https://en.wikipedia.org/wiki/1999%E2%80%932000_AFC_Ajax_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2001,
    season: '2000-01',
    externalUrl: 'https://en.wikipedia.org/wiki/2000%E2%80%9301_AFC_Ajax_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2002,
    season: '2001-02',
    externalUrl: 'https://en.wikipedia.org/wiki/2001%E2%80%9302_AFC_Ajax_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2003,
    season: '2002-03',
    externalUrl: 'https://en.wikipedia.org/wiki/2002%E2%80%9303_AFC_Ajax_season',
    remark: '俱乐部单季页'
  }
] as const;

const BLAU_WEISS_LINZ_SEASON_LINKS = [
  {
    year: 1996,
    season: '1995-96',
    externalUrl:
      'https://de.wikipedia.org/wiki/%C3%96sterreichische_Fu%C3%9Fballmeisterschaft_1995/96#Zweite_Leistungsstufe_%E2%80%93_2._Division',
    remark: '赛事赛季页（二级联赛）；时名FC Linz，沿用库内历史合并口径'
  }
] as const;

const PUMAS_UNAM_SEASON_LINKS = [
  {
    year: 1977,
    season: '1976-77',
    externalUrl:
      'https://en.wikipedia.org/wiki/1976%E2%80%9377_Mexican_Primera_Divisi%C3%B3n_season',
    remark: '赛事赛季页'
  },
  {
    year: 1978,
    season: '1977-78',
    externalUrl:
      'https://en.wikipedia.org/wiki/1977%E2%80%9378_Mexican_Primera_Divisi%C3%B3n_season',
    remark: '赛事赛季页'
  },
  {
    year: 1979,
    season: '1978-79',
    externalUrl:
      'https://en.wikipedia.org/wiki/1978%E2%80%9379_Mexican_Primera_Divisi%C3%B3n_season',
    remark: '赛事赛季页'
  },
  {
    year: 1980,
    season: '1979-80',
    externalUrl:
      'https://en.wikipedia.org/wiki/1979%E2%80%9380_Mexican_Primera_Divisi%C3%B3n_season',
    remark: '赛事赛季页'
  },
  {
    year: 1981,
    season: '1980-81',
    externalUrl:
      'https://en.wikipedia.org/wiki/1980%E2%80%9381_Mexican_Primera_Divisi%C3%B3n_season',
    remark: '赛事赛季页'
  }
] as const;

const CLUB_AMERICA_SEASON_LINKS = [
  {
    year: 1993,
    season: '1992-93',
    externalUrl: 'https://en.wikipedia.org/wiki/1992%E2%80%9393_Club_Am%C3%A9rica_season',
    remark: '俱乐部单季页'
  }
] as const;

const FC_DALLAS_SEASON_LINKS = [
  {
    year: 1996,
    season: '1996',
    externalUrl: 'https://en.wikipedia.org/wiki/1996_Dallas_Burn_season',
    remark: '俱乐部单季页；时名Dallas Burn'
  }
] as const;

const ATLANTE_SEASON_LINKS = [
  {
    year: 1995,
    season: '1994-95',
    externalUrl: 'https://en.wikipedia.org/wiki/1994%E2%80%9395_Atlante_F.C._season',
    remark: '俱乐部单季页'
  }
] as const;

const CELAYA_SEASON_LINKS = [
  {
    year: 1997,
    season: '1996-97',
    externalUrl: 'https://en.wikipedia.org/wiki/1996%E2%80%9397_Atletico_Celaya_season',
    remark: '俱乐部单季页；时名Atlético Celaya，沿用库内历史合并口径'
  }
] as const;

const ATLETICO_MADRID_SEASON_LINKS = [
  {
    year: 1982,
    season: '1981-82',
    externalUrl: 'https://en.wikipedia.org/wiki/1981%E2%80%9382_Atl%C3%A9tico_Madrid_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1983,
    season: '1982-83',
    externalUrl: 'https://en.wikipedia.org/wiki/1982%E2%80%9383_Atl%C3%A9tico_Madrid_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1984,
    season: '1983-84',
    externalUrl: 'https://en.wikipedia.org/wiki/1983%E2%80%9384_Atl%C3%A9tico_Madrid_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1985,
    season: '1984-85',
    externalUrl: 'https://en.wikipedia.org/wiki/1984%E2%80%9385_Atl%C3%A9tico_Madrid_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1995,
    season: '1994-95',
    externalUrl: 'https://en.wikipedia.org/wiki/1994%E2%80%9395_Atl%C3%A9tico_Madrid_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1996,
    season: '1995-96',
    externalUrl: 'https://en.wikipedia.org/wiki/1995%E2%80%9396_Atl%C3%A9tico_Madrid_season',
    remark: '俱乐部单季页'
  },
  {
    year: 1997,
    season: '1996-97',
    externalUrl: 'https://en.wikipedia.org/wiki/1996%E2%80%9397_Atl%C3%A9tico_Madrid_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2004,
    season: '2003-04',
    externalUrl: 'https://en.wikipedia.org/wiki/2003%E2%80%9304_Atl%C3%A9tico_Madrid_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2005,
    season: '2004-05',
    externalUrl: 'https://en.wikipedia.org/wiki/2004%E2%80%9305_Atl%C3%A9tico_Madrid_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2017,
    season: '2016-17',
    externalUrl: 'https://en.wikipedia.org/wiki/2016%E2%80%9317_Atl%C3%A9tico_Madrid_season',
    remark: '俱乐部单季页'
  }
] as const;

const RAYO_VALLECANO_SEASON_LINKS = [
  {
    year: 1994,
    season: '1993-94',
    externalUrl: 'https://en.wikipedia.org/wiki/1993%E2%80%9394_Rayo_Vallecano_season',
    remark: '俱乐部单季页'
  }
] as const;

const TRABZONSPOR_SEASON_LINKS = [
  {
    year: 1990,
    season: '1989-90',
    externalUrl: 'https://en.wikipedia.org/wiki/1989%E2%80%9390_1.Lig',
    remark: '赛事赛季页'
  }
] as const;

const BEVEREN_SEASON_LINKS = [
  {
    year: 1972,
    season: '1971-72',
    externalUrl: 'https://en.wikipedia.org/wiki/1971%E2%80%9372_Belgian_First_Division',
    remark: '赛事赛季页；历史KSK贝弗伦，沿用库内已确认的队史合并口径'
  },
  {
    year: 1974,
    season: '1973-74',
    externalUrl: 'https://en.wikipedia.org/wiki/1973%E2%80%9374_Belgian_First_Division',
    remark: '赛事赛季页；历史KSK贝弗伦，沿用库内已确认的队史合并口径'
  },
  {
    year: 1975,
    season: '1974-75',
    externalUrl: 'https://en.wikipedia.org/wiki/1974%E2%80%9375_Belgian_First_Division',
    remark: '赛事赛季页；历史KSK贝弗伦，沿用库内已确认的队史合并口径'
  },
  {
    year: 1976,
    season: '1975-76',
    externalUrl: 'https://en.wikipedia.org/wiki/1975%E2%80%9376_Belgian_First_Division',
    remark: '赛事赛季页；历史KSK贝弗伦，沿用库内已确认的队史合并口径'
  },
  {
    year: 1977,
    season: '1976-77',
    externalUrl: 'https://en.wikipedia.org/wiki/1976%E2%80%9377_Belgian_First_Division',
    remark: '赛事赛季页；历史KSK贝弗伦，沿用库内已确认的队史合并口径'
  },
  {
    year: 1978,
    season: '1977-78',
    externalUrl: 'https://en.wikipedia.org/wiki/1977%E2%80%9378_Belgian_First_Division',
    remark: '赛事赛季页；历史KSK贝弗伦，沿用库内已确认的队史合并口径'
  },
  {
    year: 1979,
    season: '1978-79',
    externalUrl: 'https://en.wikipedia.org/wiki/1978%E2%80%9379_Belgian_First_Division',
    remark: '赛事赛季页；历史KSK贝弗伦，沿用库内已确认的队史合并口径'
  },
  {
    year: 1980,
    season: '1979-80',
    externalUrl: 'https://en.wikipedia.org/wiki/1979%E2%80%9380_Belgian_First_Division',
    remark: '赛事赛季页；历史KSK贝弗伦，沿用库内已确认的队史合并口径'
  },
  {
    year: 1981,
    season: '1980-81',
    externalUrl: 'https://en.wikipedia.org/wiki/1980%E2%80%9381_Belgian_First_Division',
    remark: '赛事赛季页；历史KSK贝弗伦，沿用库内已确认的队史合并口径'
  },
  {
    year: 1982,
    season: '1981-82',
    externalUrl: 'https://en.wikipedia.org/wiki/1981%E2%80%9382_Belgian_First_Division',
    remark: '赛事赛季页；历史KSK贝弗伦，沿用库内已确认的队史合并口径'
  }
] as const;

const LIERSE_SEASON_LINKS = [
  {
    year: 1989,
    season: '1988-89',
    externalUrl: 'https://en.wikipedia.org/wiki/1988%E2%80%9389_Belgian_First_Division',
    remark: '赛事赛季页；对应1906年成立的旧利尔斯'
  }
] as const;

const NACIONAL_SEASON_LINKS = [
  {
    year: 1996,
    season: '1996',
    externalUrl: 'https://en.wikipedia.org/wiki/1996_Uruguayan_Primera_Divisi%C3%B3n',
    remark: '赛事赛季页'
  },
  {
    year: 1997,
    season: '1997',
    externalUrl: 'https://en.wikipedia.org/wiki/1997_Uruguayan_Primera_Divisi%C3%B3n',
    remark: '赛事赛季页'
  },
  {
    year: 2012,
    season: '2011-12',
    externalUrl:
      'https://en.wikipedia.org/wiki/2011%E2%80%9312_Uruguayan_Primera_Divisi%C3%B3n_season',
    remark: '赛事赛季页'
  },
  {
    year: 2013,
    season: '2012-13',
    externalUrl:
      'https://en.wikipedia.org/wiki/2012%E2%80%9313_Uruguayan_Primera_Divisi%C3%B3n_season',
    remark: '赛事赛季页'
  },
  {
    year: 2014,
    season: '2013-14',
    externalUrl:
      'https://en.wikipedia.org/wiki/2013%E2%80%9314_Uruguayan_Primera_Divisi%C3%B3n_season',
    remark: '赛事赛季页'
  },
  {
    year: 2015,
    season: '2014-15',
    externalUrl:
      'https://en.wikipedia.org/wiki/2014%E2%80%9315_Uruguayan_Primera_Divisi%C3%B3n_season',
    remark: '赛事赛季页'
  }
] as const;

const TENERIFE_SEASON_LINKS = [
  {
    year: 1991,
    season: '1990-91',
    externalUrl: 'https://en.wikipedia.org/wiki/1990%E2%80%9391_La_Liga',
    remark: '赛事赛季页'
  },
  {
    year: 1992,
    season: '1991-92',
    externalUrl: 'https://en.wikipedia.org/wiki/1991%E2%80%9392_La_Liga',
    remark: '赛事赛季页'
  },
  {
    year: 1993,
    season: '1992-93',
    externalUrl: 'https://en.wikipedia.org/wiki/1992%E2%80%9393_La_Liga',
    remark: '赛事赛季页'
  },
  {
    year: 1994,
    season: '1993-94',
    externalUrl: 'https://en.wikipedia.org/wiki/1993%E2%80%9394_La_Liga',
    remark: '赛事赛季页'
  }
] as const;

const DONCASTER_ROVERS_SEASON_LINKS = [
  {
    year: 1953,
    season: '1952-53',
    externalUrl: 'https://en.wikipedia.org/wiki/1952%E2%80%9353_in_English_football',
    remark: '英格兰足球赛季综述页'
  },
  {
    year: 1954,
    season: '1953-54',
    externalUrl: 'https://en.wikipedia.org/wiki/1953%E2%80%9354_in_English_football',
    remark: '英格兰足球赛季综述页'
  },
  {
    year: 1955,
    season: '1954-55',
    externalUrl: 'https://en.wikipedia.org/wiki/1954%E2%80%9355_in_English_football',
    remark: '英格兰足球赛季综述页'
  },
  {
    year: 1956,
    season: '1955-56',
    externalUrl: 'https://en.wikipedia.org/wiki/1955%E2%80%9356_in_English_football',
    remark: '英格兰足球赛季综述页'
  },
  {
    year: 1957,
    season: '1956-57',
    externalUrl: 'https://en.wikipedia.org/wiki/1956%E2%80%9357_in_English_football',
    remark: '英格兰足球赛季综述页'
  },
  {
    year: 1958,
    season: '1957-58',
    externalUrl: 'https://en.wikipedia.org/wiki/1957%E2%80%9358_in_English_football',
    remark: '英格兰足球赛季综述页'
  }
] as const;

const GUARANI_SEASON_LINKS = [
  {
    year: 1978,
    season: '1978',
    externalUrl: 'https://en.wikipedia.org/wiki/1978_Campeonato_Brasileiro_S%C3%A9rie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1979,
    season: '1979',
    externalUrl: 'https://en.wikipedia.org/wiki/1979_Campeonato_Brasileiro_S%C3%A9rie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1980,
    season: '1980',
    externalUrl: 'https://en.wikipedia.org/wiki/1980_Campeonato_Brasileiro_S%C3%A9rie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1981,
    season: '1981',
    externalUrl: 'https://en.wikipedia.org/wiki/1981_Campeonato_Brasileiro_S%C3%A9rie_B',
    remark: '赛事赛季页：1981年巴乙（瓜拉尼当届冠军）'
  },
  {
    year: 1982,
    season: '1982',
    externalUrl: 'https://en.wikipedia.org/wiki/1982_Campeonato_Brasileiro_S%C3%A9rie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1993,
    season: '1993',
    externalUrl: 'https://en.wikipedia.org/wiki/1993_Campeonato_Brasileiro_S%C3%A9rie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1994,
    season: '1994',
    externalUrl: 'https://en.wikipedia.org/wiki/1994_Campeonato_Brasileiro_S%C3%A9rie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1995,
    season: '1995',
    externalUrl: 'https://en.wikipedia.org/wiki/1995_Campeonato_Brasileiro_S%C3%A9rie_A',
    remark: '赛事赛季页'
  }
] as const;

const NEWELLS_OLD_BOYS_SEASON_LINKS = [
  {
    year: 1994,
    season: '1993-94',
    externalUrl: 'https://en.wikipedia.org/wiki/1993%E2%80%9394_Argentine_Primera_Divisi%C3%B3n',
    remark: '赛事赛季页'
  }
] as const;

const STOKE_CITY_SEASON_LINKS = [
  {
    year: 1967,
    season: '1966-67',
    externalUrl: 'https://en.wikipedia.org/wiki/1966%E2%80%9367_Stoke_City_F.C._season',
    remark: '俱乐部单季页'
  }
] as const;

const RIO_BRANCO_ES_SEASON_LINKS = [
  {
    year: 2005,
    season: '2005',
    externalUrl:
      'https://ge.globo.com/es/futebol/times/rio-branco-es/noticia/ha-13-anos-rio-branco-es-quebrava-jejum-e-conquistava-a-serie-b-capixaba.ghtml',
    sourceName: 'ge / GloboEsporte',
    remark: '圣埃斯皮里图州乙级联赛赛季回顾；2005年巴丙页面的Rio Branco-SP为另一支同名球队'
  }
] as const;

const SAO_PAULO_SEASON_LINKS = [
  {
    year: 1983,
    season: '1983',
    externalUrl: 'https://en.wikipedia.org/wiki/1983_Campeonato_Brasileiro_S%C3%A9rie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1984,
    season: '1984',
    externalUrl: 'https://en.wikipedia.org/wiki/1984_Campeonato_Brasileiro_S%C3%A9rie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1985,
    season: '1985',
    externalUrl: 'https://en.wikipedia.org/wiki/1985_Campeonato_Brasileiro_S%C3%A9rie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1986,
    season: '1986',
    externalUrl: 'https://en.wikipedia.org/wiki/1986_Campeonato_Brasileiro_S%C3%A9rie_A',
    remark: '赛事赛季页'
  },
  {
    year: 1987,
    season: '1987',
    externalUrl: 'https://en.wikipedia.org/wiki/1987_Campeonato_Brasileiro_S%C3%A9rie_A',
    remark: '赛事赛季页'
  },
  {
    year: 2003,
    season: '2003',
    externalUrl: 'https://en.wikipedia.org/wiki/2003_S%C3%A3o_Paulo_FC_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2004,
    season: '2004',
    externalUrl: 'https://en.wikipedia.org/wiki/2004_S%C3%A3o_Paulo_FC_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2005,
    season: '2005',
    externalUrl: 'https://en.wikipedia.org/wiki/2005_S%C3%A3o_Paulo_FC_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2006,
    season: '2006',
    externalUrl: 'https://en.wikipedia.org/wiki/2006_S%C3%A3o_Paulo_FC_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2016,
    season: '2016',
    externalUrl: 'https://en.wikipedia.org/wiki/2016_S%C3%A3o_Paulo_FC_season',
    remark: '俱乐部单季页'
  },
  {
    year: 2017,
    season: '2017',
    externalUrl: 'https://en.wikipedia.org/wiki/2017_S%C3%A3o_Paulo_FC_season',
    remark: '俱乐部单季页'
  }
] as const;

const KASHIWA_REYSOL_SEASON_LINKS = [
  {
    year: 1993,
    season: '1993',
    externalUrl: 'https://en.wikipedia.org/wiki/1993_Japan_Football_League',
    remark: '赛事赛季页'
  },
  {
    year: 1994,
    season: '1994',
    externalUrl: 'https://en.wikipedia.org/wiki/1994_Japan_Football_League',
    remark: '赛事赛季页'
  },
  {
    year: 1995,
    season: '1995',
    externalUrl: 'https://en.wikipedia.org/wiki/1995_J.League',
    remark: '赛事赛季页'
  },
  {
    year: 1996,
    season: '1996',
    externalUrl: 'https://en.wikipedia.org/wiki/1996_J.League',
    remark: '赛事赛季页'
  }
] as const;

const CLUB_SEASON_LINK_SEEDS = [
  { uid: FC_UTRECHT_UID, links: FC_UTRECHT_SEASON_LINKS },
  { uid: FEYENOORD_UID, links: FEYENOORD_SEASON_LINKS },
  { uid: BORUSSIA_DORTMUND_UID, links: BORUSSIA_DORTMUND_SEASON_LINKS },
  { uid: SCHALKE_04_UID, links: SCHALKE_04_SEASON_LINKS },
  { uid: NOTTINGHAM_FOREST_UID, links: NOTTINGHAM_FOREST_SEASON_LINKS },
  { uid: DERBY_COUNTY_UID, links: DERBY_COUNTY_SEASON_LINKS },
  { uid: SAINT_ETIENNE_UID, links: SAINT_ETIENNE_SEASON_LINKS },
  { uid: PARTIZAN_BELGRADE_UID, links: PARTIZAN_BELGRADE_SEASON_LINKS },
  { uid: VELEZ_MOSTAR_UID, links: VELEZ_MOSTAR_SEASON_LINKS },
  { uid: PARIS_SAINT_GERMAIN_UID, links: PARIS_SAINT_GERMAIN_SEASON_LINKS },
  { uid: GAMBA_OSAKA_UID, links: GAMBA_OSAKA_SEASON_LINKS },
  { uid: TOKYO_VERDY_UID, links: TOKYO_VERDY_SEASON_LINKS },
  { uid: VISSEL_KOBE_UID, links: VISSEL_KOBE_SEASON_LINKS },
  { uid: CAGLIARI_UID, links: CAGLIARI_SEASON_LINKS },
  { uid: PARMA_UID, links: PARMA_SEASON_LINKS },
  { uid: FENERBAHCE_UID, links: FENERBAHCE_SEASON_LINKS },
  { uid: ISTANBUL_BASAKSEHIR_UID, links: ISTANBUL_BASAKSEHIR_SEASON_LINKS },
  { uid: VENEZIA_UID, links: VENEZIA_SEASON_LINKS },
  { uid: PANIONIOS_UID, links: PANIONIOS_SEASON_LINKS },
  { uid: DANUBIO_UID, links: DANUBIO_SEASON_LINKS },
  { uid: UNIVERSITATEA_CRAIOVA_1948_UID, links: UNIVERSITATEA_CRAIOVA_1948_SEASON_LINKS },
  { uid: RESITA_UID, links: RESITA_SEASON_LINKS },
  { uid: INDEPENDIENTE_UID, links: INDEPENDIENTE_SEASON_LINKS },
  { uid: MIDDLESBROUGH_UID, links: MIDDLESBROUGH_SEASON_LINKS },
  { uid: HAJDUK_SPLIT_UID, links: HAJDUK_SPLIT_SEASON_LINKS },
  { uid: SHEFFIELD_WEDNESDAY_UID, links: SHEFFIELD_WEDNESDAY_SEASON_LINKS },
  { uid: BRADFORD_CITY_UID, links: BRADFORD_CITY_SEASON_LINKS },
  { uid: BURNLEY_UID, links: BURNLEY_SEASON_LINKS },
  { uid: TORQUAY_UNITED_UID, links: TORQUAY_UNITED_SEASON_LINKS },
  { uid: CELTIC_UID, links: CELTIC_SEASON_LINKS },
  { uid: HAMILTON_ACADEMICAL_UID, links: HAMILTON_ACADEMICAL_SEASON_LINKS },
  { uid: RACING_FRANCE_UID, links: RACING_FRANCE_SEASON_LINKS },
  { uid: PORTO_UID, links: PORTO_SEASON_LINKS },
  { uid: NA_HUSSEIN_DEY_UID, links: NA_HUSSEIN_DEY_SEASON_LINKS },
  { uid: VELEZ_SARSFIELD_UID, links: VELEZ_SARSFIELD_SEASON_LINKS },
  { uid: RACING_CLUB_UID, links: RACING_CLUB_SEASON_LINKS },
  { uid: LOKOMOTIVE_LEIPZIG_UID, links: LOKOMOTIVE_LEIPZIG_SEASON_LINKS },
  { uid: PISA_UID, links: PISA_SEASON_LINKS },
  { uid: AUSTRIA_VIENNA_UID, links: AUSTRIA_VIENNA_SEASON_LINKS },
  { uid: DEPORTIVO_LA_CORUNA_UID, links: DEPORTIVO_LA_CORUNA_SEASON_LINKS },
  { uid: LAZIO_UID, links: LAZIO_SEASON_LINKS },
  { uid: SUNDERLAND_UID, links: SUNDERLAND_SEASON_LINKS },
  { uid: MALAGA_UID, links: MALAGA_SEASON_LINKS },
  { uid: MAINZ_05_UID, links: MAINZ_05_SEASON_LINKS },
  { uid: VALENCIA_UID, links: VALENCIA_SEASON_LINKS },
  { uid: CHRISTCHURCH_UNITED_UID, links: CHRISTCHURCH_UNITED_SEASON_LINKS },
  { uid: SHIMIZU_S_PULSE_UID, links: SHIMIZU_S_PULSE_SEASON_LINKS },
  { uid: SWANSEA_CITY_UID, links: SWANSEA_CITY_SEASON_LINKS },
  { uid: DARLINGTON_UID, links: DARLINGTON_SEASON_LINKS },
  { uid: FALKIRK_UID, links: FALKIRK_SEASON_LINKS },
  { uid: CARDIFF_CITY_UID, links: CARDIFF_CITY_SEASON_LINKS },
  { uid: PANATHINAIKOS_UID, links: PANATHINAIKOS_SEASON_LINKS },
  { uid: HANNOVER_96_UID, links: HANNOVER_96_SEASON_LINKS },
  {
    uid: SANTOS_UID,
    links: SANTOS_SEASON_LINKS
  },
  {
    uid: PALMEIRAS_UID,
    links: PALMEIRAS_SEASON_LINKS
  },
  {
    uid: AC_MILAN_UID,
    links: AC_MILAN_SEASON_LINKS
  },
  {
    uid: INTER_MILAN_UID,
    links: INTER_MILAN_SEASON_LINKS
  },
  {
    uid: REAL_MADRID_UID,
    links: REAL_MADRID_SEASON_LINKS
  },
  {
    uid: LA_GALAXY_UID,
    links: LA_GALAXY_SEASON_LINKS
  },
  {
    uid: LIVERPOOL_UID,
    links: LIVERPOOL_SEASON_LINKS
  },
  {
    uid: WEST_HAM_UNITED_UID,
    links: WEST_HAM_UNITED_SEASON_LINKS
  },
  {
    uid: CHELSEA_UID,
    links: CHELSEA_SEASON_LINKS
  },
  {
    uid: MANCHESTER_CITY_UID,
    links: MANCHESTER_CITY_SEASON_LINKS
  },
  {
    uid: NEW_YORK_CITY_FC_UID,
    links: NEW_YORK_CITY_FC_SEASON_LINKS
  },
  {
    uid: SAARBRUCKEN_UID,
    links: SAARBRUCKEN_SEASON_LINKS
  },
  {
    uid: KAISERSLAUTERN_UID,
    links: KAISERSLAUTERN_SEASON_LINKS
  },
  {
    uid: BAYERN_MUNICH_UID,
    links: BAYERN_MUNICH_SEASON_LINKS
  },
  {
    uid: REAL_ZARAGOZA_UID,
    links: REAL_ZARAGOZA_SEASON_LINKS
  },
  {
    uid: HUDDERSFIELD_TOWN_UID,
    links: HUDDERSFIELD_TOWN_SEASON_LINKS
  },
  {
    uid: TORINO_UID,
    links: TORINO_SEASON_LINKS
  },
  {
    uid: MANCHESTER_UNITED_UID,
    links: MANCHESTER_UNITED_SEASON_LINKS
  },
  {
    uid: SOUTHAMPTON_UID,
    links: SOUTHAMPTON_SEASON_LINKS
  },
  {
    uid: BLACKBURN_ROVERS_UID,
    links: BLACKBURN_ROVERS_SEASON_LINKS
  },
  {
    uid: NEWCASTLE_UNITED_UID,
    links: NEWCASTLE_UNITED_SEASON_LINKS
  },
  {
    uid: JUVENTUS_UID,
    links: JUVENTUS_SEASON_LINKS
  },
  {
    uid: FULHAM_UID,
    links: FULHAM_SEASON_LINKS
  },
  {
    uid: AJAX_UID,
    links: AJAX_SEASON_LINKS
  },
  {
    uid: BLAU_WEISS_LINZ_UID,
    links: BLAU_WEISS_LINZ_SEASON_LINKS
  },
  {
    uid: PUMAS_UNAM_UID,
    links: PUMAS_UNAM_SEASON_LINKS
  },
  {
    uid: CLUB_AMERICA_UID,
    links: CLUB_AMERICA_SEASON_LINKS
  },
  {
    uid: FC_DALLAS_UID,
    links: FC_DALLAS_SEASON_LINKS
  },
  {
    uid: ATLANTE_UID,
    links: ATLANTE_SEASON_LINKS
  },
  {
    uid: CELAYA_UID,
    links: CELAYA_SEASON_LINKS
  },
  {
    uid: ATLETICO_MADRID_UID,
    links: ATLETICO_MADRID_SEASON_LINKS
  },
  {
    uid: RAYO_VALLECANO_UID,
    links: RAYO_VALLECANO_SEASON_LINKS
  },
  {
    uid: TRABZONSPOR_UID,
    links: TRABZONSPOR_SEASON_LINKS
  },
  {
    uid: BEVEREN_UID,
    links: BEVEREN_SEASON_LINKS
  },
  {
    uid: LIERSE_UID,
    links: LIERSE_SEASON_LINKS
  },
  {
    uid: NACIONAL_UID,
    links: NACIONAL_SEASON_LINKS
  },
  {
    uid: TENERIFE_UID,
    links: TENERIFE_SEASON_LINKS
  },
  {
    uid: DONCASTER_ROVERS_UID,
    links: DONCASTER_ROVERS_SEASON_LINKS
  },
  {
    uid: MARSEILLE_UID,
    links: MARSEILLE_SEASON_LINKS
  },
  {
    uid: EVERTON_UID,
    links: EVERTON_SEASON_LINKS
  },
  {
    uid: LEICESTER_CITY_UID,
    links: LEICESTER_CITY_SEASON_LINKS
  },
  {
    uid: TOTTENHAM_HOTSPUR_UID,
    links: TOTTENHAM_HOTSPUR_SEASON_LINKS
  },
  {
    uid: NAGOYA_GRAMPUS_UID,
    links: NAGOYA_GRAMPUS_SEASON_LINKS
  },
  {
    uid: COMO_UID,
    links: COMO_SEASON_LINKS
  },
  {
    uid: RANGERS_UID,
    links: RANGERS_SEASON_LINKS
  },
  {
    uid: GALATASARAY_UID,
    links: GALATASARAY_SEASON_LINKS
  },
  {
    uid: AL_RAYYAN_UID,
    links: AL_RAYYAN_SEASON_LINKS
  },
  {
    uid: LENS_UID,
    links: LENS_SEASON_LINKS
  },
  {
    uid: BENFICA_UID,
    links: BENFICA_SEASON_LINKS
  },
  {
    uid: FLAMENGO_UID,
    links: FLAMENGO_SEASON_LINKS
  },
  {
    uid: ROMA_UID,
    links: ROMA_SEASON_LINKS
  },
  {
    uid: GENOA_UID,
    links: GENOA_SEASON_LINKS
  },
  {
    uid: MURATA_UID,
    links: MURATA_SEASON_LINKS
  },
  {
    uid: GUARANI_UID,
    links: GUARANI_SEASON_LINKS
  },
  {
    uid: NEWELLS_OLD_BOYS_UID,
    links: NEWELLS_OLD_BOYS_SEASON_LINKS
  },
  {
    uid: STOKE_CITY_UID,
    links: STOKE_CITY_SEASON_LINKS
  },
  {
    uid: RIO_BRANCO_ES_UID,
    links: RIO_BRANCO_ES_SEASON_LINKS
  },
  {
    uid: SAO_PAULO_UID,
    links: SAO_PAULO_SEASON_LINKS
  },
  {
    uid: KASHIWA_REYSOL_UID,
    links: KASHIWA_REYSOL_SEASON_LINKS
  },
  {
    uid: GREMIO_UID,
    links: GREMIO_SEASON_LINKS
  },
  {
    uid: BAYER_LEVERKUSEN_UID,
    links: BAYER_LEVERKUSEN_SEASON_LINKS
  },
  {
    uid: VARDAR_UID,
    links: VARDAR_SEASON_LINKS
  },
  {
    uid: RED_STAR_BELGRADE_UID,
    links: RED_STAR_BELGRADE_SEASON_LINKS
  },
  {
    uid: FORTUNA_DUSSELDORF_UID,
    links: FORTUNA_DUSSELDORF_SEASON_LINKS
  }
] as const;

async function main() {
  const seeds = selectedUids.size
    ? CLUB_SEASON_LINK_SEEDS.filter((seed) => selectedUids.has(seed.uid))
    : CLUB_SEASON_LINK_SEEDS;
  const unknownUids = [...selectedUids].filter((uid) => !seeds.some((seed) => seed.uid === uid));
  if (unknownUids.length) {
    throw new Error(`Unknown club UID: ${unknownUids.join(', ')}.`);
  }

  const clubs = await prisma.club.findMany({
    where: { uid: { in: seeds.map((seed) => seed.uid) } },
    select: { id: true, name: true, uid: true }
  });
  const clubByUid = new Map(clubs.map((club) => [club.uid, club]));

  const missingUid = seeds.find((seed) => !clubByUid.has(seed.uid))?.uid;
  if (missingUid) {
    throw new Error(`Club UID ${missingUid} not found.`);
  }

  if (validateOnly) {
    for (const seed of seeds) {
      const club = clubByUid.get(seed.uid)!;
      const existingCount = await prisma.clubSeasonLink.count({
        where: { clubId: club.id }
      });
      console.log(
        `validate-only passed: club=${club.name} (${club.uid}), targetLinks=${seed.links.length}, existingLinks=${existingCount}`
      );
    }
    return;
  }

  for (const seed of seeds) {
    const club = clubByUid.get(seed.uid)!;

    for (const [index, link] of seed.links.entries()) {
      const sourceName = 'sourceName' in link ? link.sourceName : 'Wikipedia';
      await prisma.clubSeasonLink.upsert({
        where: {
          clubId_season: {
            clubId: club.id,
            season: link.season
          }
        },
        create: {
          clubId: club.id,
          year: link.year,
          season: link.season,
          externalUrl: link.externalUrl,
          sourceName,
          remark: link.remark,
          sortOrder: index + 1
        },
        update: {
          year: link.year,
          externalUrl: link.externalUrl,
          sourceName,
          remark: link.remark,
          sortOrder: index + 1
        }
      });
    }

    console.log(`Seeded ${seed.links.length} club season links for ${club.name} (${club.uid}).`);
  }
}

void runSeed(prisma, main);
