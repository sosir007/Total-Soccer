export type SeedRegistryItem = {
  key: string;
  file: string;
  dataFiles: string[];
  label: string;
  dataKind: 'competition-results' | 'competition-patches';
  target: 'national-team' | 'club';
  scope: 'global' | 'confederation' | 'domestic' | 'custom';
};

export const COMPETITION_SEEDS: SeedRegistryItem[] = [
  {
    key: 'nigeria-super-cup',
    label: '尼日利亚超级杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-nigeria-super-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/nigeria-super-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'nigeria-fa-cup',
    label: '尼日利亚足协杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-nigeria-fa-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/nigeria-fa-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'nigeria-premier-league',
    label: '尼日利亚足球超级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-nigeria-premier-league.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/nigeria-premier-league.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'paraguay-millington-drake-cup',
    label: '米林顿·德雷克杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-paraguay-millington-drake-cup.ts',
    dataFiles: [
      'src/scripts/data/competition-results/club/domestic/paraguay-millington-drake-cup.ts'
    ],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'paraguay-republic-cup',
    label: '巴拉圭共和国锦标赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-paraguay-republic-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/paraguay-republic-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'paraguay-super-cup',
    label: '巴拉圭超级杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-paraguay-super-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/paraguay-super-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'paraguay-cup',
    label: '巴拉圭杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-paraguay-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/paraguay-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'paraguay-primera-division',
    label: '巴拉圭足球甲级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-paraguay-primera-division.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/paraguay-primera-division.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'arab-super-cup',
    label: '阿拉伯超级杯',
    file: 'src/scripts/seeds/competitions/club/global/seed-arab-super-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/global/arab-super-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'custom'
  },
  {
    key: 'arab-cup-winners-cup',
    label: '阿拉伯杯优胜者杯',
    file: 'src/scripts/seeds/competitions/club/global/seed-arab-cup-winners-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/global/arab-cup-winners-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'custom'
  },
  {
    key: 'arab-club-champions-cup',
    label: '阿拉伯俱乐部冠军杯',
    file: 'src/scripts/seeds/competitions/club/global/seed-arab-club-champions-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/global/arab-club-champions-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'custom'
  },
  {
    key: 'afro-asian-club-championship',
    label: '亚非俱乐部锦标赛',
    file: 'src/scripts/seeds/competitions/club/global/seed-afro-asian-club-championship.ts',
    dataFiles: ['src/scripts/data/competition-results/club/global/afro-asian-club-championship.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'global'
  },
  {
    key: 'caf-super-cup',
    label: '非洲足联超级杯',
    file: 'src/scripts/seeds/competitions/club/confederation/seed-caf-super-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/confederation/caf-super-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'confederation'
  },
  {
    key: 'caf-champions-league',
    label: '非洲足联冠军联赛',
    file: 'src/scripts/seeds/competitions/club/confederation/seed-caf-champions-league.ts',
    dataFiles: ['src/scripts/data/competition-results/club/confederation/caf-champions-league.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'confederation'
  },
  {
    key: 'watney-cup',
    label: '沃特尼杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-watney-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/watney-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'texaco-cup',
    label: '德士古杯',
    file: 'src/scripts/seeds/competitions/club/confederation/seed-texaco-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/confederation/texaco-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'custom'
  },
  {
    key: 'yugoslav-second-league',
    label: '南斯拉夫足球乙级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-yugoslav-second-league.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/yugoslav-second-league.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'morocco-elite-cup',
    label: '摩洛哥精英杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-morocco-elite-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/morocco-elite-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'morocco-independence-cup',
    label: '摩洛哥独立杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-morocco-independence-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/morocco-independence-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'morocco-super-cup',
    label: '摩洛哥超级杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-morocco-super-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/morocco-super-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'morocco-throne-cup',
    label: '摩洛哥王座杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-morocco-throne-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/morocco-throne-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'morocco-botola-pro',
    label: '摩洛哥足球超级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-morocco-botola-pro.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/morocco-botola-pro.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'world-cup',
    label: '国际足联世界杯',
    file: 'src/scripts/seeds/competitions/national-team/global/seed-world-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/national-team/global/world-cup.ts'],
    dataKind: 'competition-results',
    target: 'national-team',
    scope: 'global'
  },
  {
    key: 'euro',
    label: '欧洲足球锦标赛',
    file: 'src/scripts/seeds/competitions/national-team/confederation/seed-euro.ts',
    dataFiles: ['src/scripts/data/competition-results/national-team/confederation/euro.ts'],
    dataKind: 'competition-results',
    target: 'national-team',
    scope: 'confederation'
  },
  {
    key: 'asian-cup',
    label: '亚足联亚洲杯',
    file: 'src/scripts/seeds/competitions/national-team/confederation/seed-asian-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/national-team/confederation/asian-cup.ts'],
    dataKind: 'competition-results',
    target: 'national-team',
    scope: 'confederation'
  },
  {
    key: 'copa-america',
    label: '美洲杯',
    file: 'src/scripts/seeds/competitions/national-team/confederation/seed-copa-america.ts',
    dataFiles: ['src/scripts/data/competition-results/national-team/confederation/copa-america.ts'],
    dataKind: 'competition-results',
    target: 'national-team',
    scope: 'confederation'
  },
  {
    key: 'africa-cup',
    label: '非洲国家杯',
    file: 'src/scripts/seeds/competitions/national-team/confederation/seed-africa-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/national-team/confederation/africa-cup.ts'],
    dataKind: 'competition-results',
    target: 'national-team',
    scope: 'confederation'
  },
  {
    key: 'african-games-mens-football',
    label: '非洲运动会男子足球赛',
    file: 'src/scripts/seeds/competitions/national-team/confederation/seed-african-games-mens-football.ts',
    dataFiles: [
      'src/scripts/data/competition-results/national-team/confederation/african-games-mens-football.ts'
    ],
    dataKind: 'competition-results',
    target: 'national-team',
    scope: 'confederation'
  },
  {
    key: 'wafu-nations-cup',
    label: '西非足联国家杯',
    file: 'src/scripts/seeds/competitions/national-team/confederation/seed-wafu-nations-cup.ts',
    dataFiles: [
      'src/scripts/data/competition-results/national-team/confederation/wafu-nations-cup.ts'
    ],
    dataKind: 'competition-results',
    target: 'national-team',
    scope: 'confederation'
  },
  {
    key: 'african-nations-championship',
    label: '非洲国家足球锦标赛',
    file: 'src/scripts/seeds/competitions/national-team/confederation/seed-african-nations-championship.ts',
    dataFiles: [
      'src/scripts/data/competition-results/national-team/confederation/african-nations-championship.ts'
    ],
    dataKind: 'competition-results',
    target: 'national-team',
    scope: 'confederation'
  },
  {
    key: 'gold-cup',
    label: '中北美及加勒比海金杯赛',
    file: 'src/scripts/seeds/competitions/national-team/confederation/seed-gold-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/national-team/confederation/gold-cup.ts'],
    dataKind: 'competition-results',
    target: 'national-team',
    scope: 'confederation'
  },
  {
    key: 'ofc-nations-cup',
    label: '大洋洲国家杯',
    file: 'src/scripts/seeds/competitions/national-team/confederation/seed-ofc-nations-cup.ts',
    dataFiles: [
      'src/scripts/data/competition-results/national-team/confederation/ofc-nations-cup.ts'
    ],
    dataKind: 'competition-results',
    target: 'national-team',
    scope: 'confederation'
  },
  {
    key: 'confederations-cup',
    label: '国际足联联合会杯',
    file: 'src/scripts/seeds/competitions/national-team/global/seed-confederations-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/national-team/global/confederations-cup.ts'],
    dataKind: 'competition-results',
    target: 'national-team',
    scope: 'global'
  },
  {
    key: 'olympic-mens-football',
    label: '奥运会男子足球赛',
    file: 'src/scripts/seeds/competitions/national-team/global/seed-olympic-mens-football.ts',
    dataFiles: [
      'src/scripts/data/competition-results/national-team/global/olympic-mens-football.ts'
    ],
    dataKind: 'competition-results',
    target: 'national-team',
    scope: 'global'
  },
  {
    key: 'panamerican-championship',
    label: '泛美锦标赛',
    file: 'src/scripts/seeds/competitions/national-team/global/seed-panamerican-championship.ts',
    dataFiles: [
      'src/scripts/data/competition-results/national-team/global/panamerican-championship.ts'
    ],
    dataKind: 'competition-results',
    target: 'national-team',
    scope: 'global'
  },
  {
    key: 'fifa-arab-cup',
    label: '国际足联阿拉伯杯',
    file: 'src/scripts/seeds/competitions/national-team/global/seed-fifa-arab-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/national-team/global/fifa-arab-cup.ts'],
    dataKind: 'competition-results',
    target: 'national-team',
    scope: 'custom'
  },
  {
    key: 'afro-asian-cup-of-nations',
    label: '非亚国家杯',
    file: 'src/scripts/seeds/competitions/national-team/global/seed-afro-asian-cup-of-nations.ts',
    dataFiles: [
      'src/scripts/data/competition-results/national-team/global/afro-asian-cup-of-nations.ts'
    ],
    dataKind: 'competition-results',
    target: 'national-team',
    scope: 'custom'
  },
  {
    key: 'finalissima',
    label: '南美洲-欧洲冠军杯',
    file: 'src/scripts/seeds/competitions/national-team/global/seed-finalissima.ts',
    dataFiles: ['src/scripts/data/competition-results/national-team/global/finalissima.ts'],
    dataKind: 'competition-results',
    target: 'national-team',
    scope: 'custom'
  },
  {
    key: 'uefa-nations-league',
    label: '欧洲国家联赛',
    file: 'src/scripts/seeds/competitions/national-team/global/seed-uefa-nations-league.ts',
    dataFiles: ['src/scripts/data/competition-results/national-team/global/uefa-nations-league.ts'],
    dataKind: 'competition-results',
    target: 'national-team',
    scope: 'custom'
  },
  {
    key: 'concacaf-nations-league',
    label: '中北美洲及加勒比海国家联赛',
    file: 'src/scripts/seeds/competitions/national-team/global/seed-concacaf-nations-league.ts',
    dataFiles: [
      'src/scripts/data/competition-results/national-team/global/concacaf-nations-league.ts'
    ],
    dataKind: 'competition-results',
    target: 'national-team',
    scope: 'custom'
  },
  {
    key: 'nafc-championship',
    label: '北美足球锦标赛',
    file: 'src/scripts/seeds/competitions/national-team/global/seed-nafc-championship.ts',
    dataFiles: ['src/scripts/data/competition-results/national-team/global/nafc-championship.ts'],
    dataKind: 'competition-results',
    target: 'national-team',
    scope: 'custom'
  },
  {
    key: 'north-american-nations-cup',
    label: '北美国家杯',
    file: 'src/scripts/seeds/competitions/national-team/global/seed-north-american-nations-cup.ts',
    dataFiles: [
      'src/scripts/data/competition-results/national-team/global/north-american-nations-cup.ts'
    ],
    dataKind: 'competition-results',
    target: 'national-team',
    scope: 'custom'
  },
  {
    key: 'arab-games-mens-football',
    label: '阿拉伯运动会男子足球赛',
    file: 'src/scripts/seeds/competitions/national-team/global/seed-arab-games-mens-football.ts',
    dataFiles: [
      'src/scripts/data/competition-results/national-team/global/arab-games-mens-football.ts'
    ],
    dataKind: 'competition-results',
    target: 'national-team',
    scope: 'custom'
  },
  {
    key: 'mediterranean-games-mens-football',
    label: '地中海运动会男子足球赛',
    file: 'src/scripts/seeds/competitions/national-team/global/seed-mediterranean-games-mens-football.ts',
    dataFiles: [
      'src/scripts/data/competition-results/national-team/global/mediterranean-games-mens-football.ts'
    ],
    dataKind: 'competition-results',
    target: 'national-team',
    scope: 'custom'
  },
  {
    key: 'pan-american-games-mens-football',
    label: '泛美运动会男子足球赛',
    file: 'src/scripts/seeds/competitions/national-team/global/seed-pan-american-games-mens-football.ts',
    dataFiles: [
      'src/scripts/data/competition-results/national-team/global/pan-american-games-mens-football.ts'
    ],
    dataKind: 'competition-results',
    target: 'national-team',
    scope: 'custom'
  },
  {
    key: 'central-american-caribbean-games-mens-football',
    label: '中美洲和加勒比海运动会男子足球赛',
    file: 'src/scripts/seeds/competitions/national-team/global/seed-central-american-caribbean-games-mens-football.ts',
    dataFiles: [
      'src/scripts/data/competition-results/national-team/global/central-american-caribbean-games-mens-football.ts'
    ],
    dataKind: 'competition-results',
    target: 'national-team',
    scope: 'custom'
  },
  {
    key: 'central-european-international-cup',
    label: '中欧国际杯',
    file: 'src/scripts/seeds/competitions/national-team/global/seed-central-european-international-cup.ts',
    dataFiles: [
      'src/scripts/data/competition-results/national-team/global/central-european-international-cup.ts'
    ],
    dataKind: 'competition-results',
    target: 'national-team',
    scope: 'custom'
  },
  {
    key: 'balkan-cup',
    label: '巴尔干杯',
    file: 'src/scripts/seeds/competitions/national-team/global/seed-balkan-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/national-team/global/balkan-cup.ts'],
    dataKind: 'competition-results',
    target: 'national-team',
    scope: 'custom'
  },
  {
    key: 'british-home-championship',
    label: '英国本土锦标赛',
    file: 'src/scripts/seeds/competitions/national-team/global/seed-british-home-championship.ts',
    dataFiles: [
      'src/scripts/data/competition-results/national-team/global/british-home-championship.ts'
    ],
    dataKind: 'competition-results',
    target: 'national-team',
    scope: 'custom'
  },
  {
    key: 'nordic-football-championship',
    label: '北欧足球锦标赛',
    file: 'src/scripts/seeds/competitions/national-team/global/seed-nordic-football-championship.ts',
    dataFiles: [
      'src/scripts/data/competition-results/national-team/global/nordic-football-championship.ts'
    ],
    dataKind: 'competition-results',
    target: 'national-team',
    scope: 'custom'
  },
  {
    key: 'fifa-club-world-cup',
    label: '国际足联俱乐部世界杯',
    file: 'src/scripts/seeds/competitions/club/global/seed-fifa-club-world-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/global/fifa-club-world-cup.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'global'
  },
  {
    key: 'fifa-intercontinental-cup',
    label: '国际足联洲际杯',
    file: 'src/scripts/seeds/competitions/club/global/seed-fifa-intercontinental-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/global/fifa-intercontinental-cup.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'global'
  },
  {
    key: 'european-south-american-cup',
    label: '欧洲/南美洲杯',
    file: 'src/scripts/seeds/competitions/club/global/seed-european-south-american-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/global/european-south-american-cup.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'global'
  },
  {
    key: 'intercontinental-champions-supercup',
    label: '洲际冠军超级杯',
    file: 'src/scripts/seeds/competitions/club/global/seed-intercontinental-champions-supercup.ts',
    dataFiles: [
      'src/scripts/data/competition-results/club/global/intercontinental-champions-supercup.ts'
    ],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'global'
  },
  {
    key: 'copa-interamericana',
    label: '美洲洲际杯',
    file: 'src/scripts/seeds/competitions/club/global/seed-copa-interamericana.ts',
    dataFiles: ['src/scripts/data/competition-results/club/global/copa-interamericana.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'global'
  },
  {
    key: 'uefa-conmebol-club-challenge',
    label: '欧足联-南美足联俱乐部挑战赛',
    file: 'src/scripts/seeds/competitions/club/global/seed-uefa-conmebol-club-challenge.ts',
    dataFiles: ['src/scripts/data/competition-results/club/global/uefa-conmebol-club-challenge.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'global'
  },
  {
    key: 'j-league-cup-copa-sudamericana-championship',
    label: 'J联赛杯/南美杯锦标赛',
    file: 'src/scripts/seeds/competitions/club/global/seed-j-league-cup-copa-sudamericana-championship.ts',
    dataFiles: [
      'src/scripts/data/competition-results/club/global/j-league-cup-copa-sudamericana-championship.ts'
    ],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'global'
  },
  {
    key: 'pan-pacific-championship',
    label: '泛太平洋锦标赛',
    file: 'src/scripts/seeds/competitions/club/global/seed-pan-pacific-championship.ts',
    dataFiles: ['src/scripts/data/competition-results/club/global/pan-pacific-championship.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'global'
  },
  {
    key: 'uefa-champions-league',
    label: '欧洲冠军联赛',
    file: 'src/scripts/seeds/competitions/club/confederation/seed-uefa-champions-league.ts',
    dataFiles: ['src/scripts/data/competition-results/club/confederation/uefa-champions-league.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'confederation'
  },
  {
    key: 'concacaf-champions-cup',
    label: '中北美洲及加勒比海冠军杯',
    file: 'src/scripts/seeds/competitions/club/confederation/seed-concacaf-champions-cup.ts',
    dataFiles: [
      'src/scripts/data/competition-results/club/confederation/concacaf-champions-cup.ts'
    ],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'confederation'
  },
  {
    key: 'concacaf-giants-cup',
    label: '中北美洲及加勒比海巨人杯',
    file: 'src/scripts/seeds/competitions/club/confederation/seed-concacaf-giants-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/confederation/concacaf-giants-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'confederation'
  },
  {
    key: 'uefa-europa-league',
    label: '欧足联欧洲联赛',
    file: 'src/scripts/seeds/competitions/club/confederation/seed-uefa-europa-league.ts',
    dataFiles: ['src/scripts/data/competition-results/club/confederation/uefa-europa-league.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'confederation'
  },
  {
    key: 'uefa-conference-league',
    label: '欧足联协会联赛',
    file: 'src/scripts/seeds/competitions/club/confederation/seed-uefa-conference-league.ts',
    dataFiles: [
      'src/scripts/data/competition-results/club/confederation/uefa-conference-league.ts'
    ],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'confederation'
  },
  {
    key: 'afc-champions-league-elite',
    label: '亚足联冠军精英联赛',
    file: 'src/scripts/seeds/competitions/club/confederation/seed-afc-champions-league-elite.ts',
    dataFiles: [
      'src/scripts/data/competition-results/club/confederation/afc-champions-league-elite.ts'
    ],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'confederation'
  },
  {
    key: 'african-cup-winners-cup',
    label: '非洲优胜者杯',
    file: 'src/scripts/seeds/competitions/club/confederation/seed-african-cup-winners-cup.ts',
    dataFiles: [
      'src/scripts/data/competition-results/club/confederation/african-cup-winners-cup.ts'
    ],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'confederation'
  },
  {
    key: 'asian-cup-winners-cup',
    label: '亚洲优胜者杯',
    file: 'src/scripts/seeds/competitions/club/confederation/seed-asian-cup-winners-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/confederation/asian-cup-winners-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'confederation'
  },
  {
    key: 'asian-super-cup',
    label: '亚洲超级杯',
    file: 'src/scripts/seeds/competitions/club/confederation/seed-asian-super-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/confederation/asian-super-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'confederation'
  },
  {
    key: 'uefa-cup-winners-cup',
    label: '欧洲优胜者杯',
    file: 'src/scripts/seeds/competitions/club/confederation/seed-uefa-cup-winners-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/confederation/uefa-cup-winners-cup.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'confederation'
  },
  {
    key: 'inter-cities-fairs-cup',
    label: '国际城市博览会杯',
    file: 'src/scripts/seeds/competitions/club/confederation/seed-inter-cities-fairs-cup.ts',
    dataFiles: [
      'src/scripts/data/competition-results/club/confederation/inter-cities-fairs-cup.ts'
    ],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'confederation'
  },
  {
    key: 'latin-cup',
    label: '拉丁杯',
    file: 'src/scripts/seeds/competitions/club/confederation/seed-latin-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/confederation/latin-cup.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'custom'
  },
  {
    key: 'leagues-cup',
    label: '北美联赛杯',
    file: 'src/scripts/seeds/competitions/club/confederation/seed-leagues-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/confederation/leagues-cup.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'custom'
  },
  {
    key: 'campeones-cup',
    label: '冠军杯',
    file: 'src/scripts/seeds/competitions/club/confederation/seed-campeones-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/confederation/campeones-cup.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'custom'
  },
  {
    key: 'cup-of-the-alps',
    label: '阿尔卑斯杯',
    file: 'src/scripts/seeds/competitions/club/confederation/seed-cup-of-the-alps.ts',
    dataFiles: ['src/scripts/data/competition-results/club/confederation/cup-of-the-alps.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'custom'
  },
  {
    key: 'anglo-italian-league-cup',
    label: '英意联赛杯',
    file: 'src/scripts/seeds/competitions/club/confederation/seed-anglo-italian-league-cup.ts',
    dataFiles: [
      'src/scripts/data/competition-results/club/confederation/anglo-italian-league-cup.ts'
    ],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'custom'
  },
  {
    key: 'mitropa-cup',
    label: '米特罗帕杯',
    file: 'src/scripts/seeds/competitions/club/confederation/seed-mitropa-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/confederation/mitropa-cup.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'custom'
  },
  {
    key: 'balkans-cup',
    label: '巴尔干俱乐部杯',
    file: 'src/scripts/seeds/competitions/club/confederation/seed-balkans-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/confederation/balkans-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'custom'
  },
  {
    key: 'uefa-super-cup',
    label: '欧洲超级杯',
    file: 'src/scripts/seeds/competitions/club/confederation/seed-uefa-super-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/confederation/uefa-super-cup.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'confederation'
  },
  {
    key: 'conmebol-libertadores',
    label: '南美解放者杯',
    file: 'src/scripts/seeds/competitions/club/confederation/seed-conmebol-libertadores.ts',
    dataFiles: ['src/scripts/data/competition-results/club/confederation/conmebol-libertadores.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'confederation'
  },
  {
    key: 'supercopa-libertadores',
    label: '南美解放者超级杯',
    file: 'src/scripts/seeds/competitions/club/confederation/seed-supercopa-libertadores.ts',
    dataFiles: [
      'src/scripts/data/competition-results/club/confederation/supercopa-libertadores.ts'
    ],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'confederation'
  },
  {
    key: 'copa-conmebol',
    label: '南美足联杯（旧）',
    file: 'src/scripts/seeds/competitions/club/confederation/seed-copa-conmebol.ts',
    dataFiles: ['src/scripts/data/competition-results/club/confederation/copa-conmebol.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'confederation'
  },
  {
    key: 'copa-sudamericana',
    label: '南美足联杯',
    file: 'src/scripts/seeds/competitions/club/confederation/seed-copa-sudamericana.ts',
    dataFiles: ['src/scripts/data/competition-results/club/confederation/copa-sudamericana.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'confederation'
  },
  {
    key: 'copa-mercosur',
    label: '南方共同市场杯',
    file: 'src/scripts/seeds/competitions/club/confederation/seed-copa-mercosur.ts',
    dataFiles: ['src/scripts/data/competition-results/club/confederation/copa-mercosur.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'confederation'
  },
  {
    key: 'copa-merconorte',
    label: '北方共同市场杯',
    file: 'src/scripts/seeds/competitions/club/confederation/seed-copa-merconorte.ts',
    dataFiles: ['src/scripts/data/competition-results/club/confederation/copa-merconorte.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'confederation'
  },
  {
    key: 'recopa-sudamericana',
    label: '南美优胜者杯',
    file: 'src/scripts/seeds/competitions/club/confederation/seed-recopa-sudamericana.ts',
    dataFiles: ['src/scripts/data/competition-results/club/confederation/recopa-sudamericana.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'confederation'
  },
  {
    key: 'copa-de-oro',
    label: '南美金杯赛',
    file: 'src/scripts/seeds/competitions/club/confederation/seed-copa-de-oro.ts',
    dataFiles: ['src/scripts/data/competition-results/club/confederation/copa-de-oro.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'confederation'
  },
  {
    key: 'copa-master-de-conmebol',
    label: '南美足联大师杯',
    file: 'src/scripts/seeds/competitions/club/confederation/seed-copa-master-de-conmebol.ts',
    dataFiles: [
      'src/scripts/data/competition-results/club/confederation/copa-master-de-conmebol.ts'
    ],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'confederation'
  },
  {
    key: 'copa-master-de-supercopa',
    label: '南美解放者超级杯大师赛',
    file: 'src/scripts/seeds/competitions/club/confederation/seed-copa-master-de-supercopa.ts',
    dataFiles: [
      'src/scripts/data/competition-results/club/confederation/copa-master-de-supercopa.ts'
    ],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'confederation'
  },
  {
    key: 'brazil-serie-a',
    label: '巴西甲级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-brazil-serie-a.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/brazil-serie-a.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'argentine-primera-division',
    label: '阿根廷足球甲级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-argentine-primera-division.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/argentine-primera-division.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'argentine-primera-nacional',
    label: '阿根廷足球乙级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-argentine-primera-nacional.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/argentine-primera-nacional.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'argentine-cup',
    label: '阿根廷杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-argentine-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/argentine-cup.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'argentine-professional-league-cup',
    label: '阿根廷职业联赛杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-argentine-professional-league-cup.ts',
    dataFiles: [
      'src/scripts/data/competition-results/club/domestic/argentine-professional-league-cup.ts'
    ],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'argentine-professional-league-champions-trophy',
    label: '阿根廷职业联赛冠军杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-argentine-professional-league-champions-trophy.ts',
    dataFiles: [
      'src/scripts/data/competition-results/club/domestic/argentine-professional-league-champions-trophy.ts'
    ],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'argentine-super-cup',
    label: '阿根廷超级杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-argentine-super-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/argentine-super-cup.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'argentine-international-super-cup',
    label: '阿根廷国际超级杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-argentine-international-super-cup.ts',
    dataFiles: [
      'src/scripts/data/competition-results/club/domestic/argentine-international-super-cup.ts'
    ],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'spain-la-liga',
    label: '西班牙足球甲级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-spain-la-liga.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/spain-la-liga.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'premier-league',
    label: '英格兰足球超级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-premier-league.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/premier-league.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'fa-cup',
    label: '英格兰足总杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-fa-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/fa-cup.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'england-league-cup',
    label: '英格兰联赛杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-england-league-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/england-league-cup.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'england-community-shield',
    label: '英格兰社区盾杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-england-community-shield.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/england-community-shield.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'england-full-members-cup',
    label: '英格兰会员杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-england-full-members-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/england-full-members-cup.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'england-championship',
    label: '英格兰足球冠军联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-england-championship.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/england-championship.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'old-first-division',
    label: '英格兰足球甲级联赛（旧英甲）',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-old-first-division.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/old-first-division.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'old-second-division',
    label: '英格兰足球乙级联赛（旧英乙）',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-old-second-division.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/old-second-division.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'austria-2-liga',
    label: '奥地利足球乙级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-austria-2-liga.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/austria-2-liga.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'austria-super-cup',
    label: '奥地利超级杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-austria-super-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/austria-super-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'austria-cup',
    label: '奥地利杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-austria-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/austria-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'austria-bundesliga',
    label: '奥地利足球超级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-austria-bundesliga.ts',
    dataFiles: [
      'src/scripts/data/competition-results/club/domestic/austria-bundesliga.ts',
      'src/scripts/data/competition-results/club/domestic/austria-top-flight-shared.ts',
      'src/scripts/data/competition-results/club/domestic/austria-top-flight-rows.ts'
    ],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'austria-football-championship',
    label: '奥地利足球锦标赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-austria-football-championship.ts',
    dataFiles: [
      'src/scripts/data/competition-results/club/domestic/austria-football-championship.ts',
      'src/scripts/data/competition-results/club/domestic/austria-top-flight-shared.ts',
      'src/scripts/data/competition-results/club/domestic/austria-top-flight-rows.ts'
    ],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'netherlands-eredivisie',
    label: '荷兰足球甲级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-netherlands-eredivisie.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/netherlands-eredivisie.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'belgium-second-division',
    label: '比利时足球乙级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-belgium-second-division.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/belgium-second-division.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'belgium-challenger-pro-league',
    label: '比利时挑战者职业联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-belgium-challenger-pro-league.ts',
    dataFiles: [
      'src/scripts/data/competition-results/club/domestic/belgium-challenger-pro-league.ts'
    ],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'turkey-national-division',
    label: '土耳其全国联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-turkey-national-division.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/turkey-national-division.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'turkey-football-championship',
    label: '土耳其足球锦标赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-turkey-football-championship.ts',
    dataFiles: [
      'src/scripts/data/competition-results/club/domestic/turkey-football-championship.ts'
    ],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'turkey-prime-ministers-cup',
    label: '土耳其总理杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-turkey-prime-ministers-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/turkey-prime-ministers-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'turkey-second-division',
    label: '土耳其足球乙级联赛（旧）',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-turkey-second-division.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/turkey-second-division.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'turkey-first-league',
    label: '土耳其足球甲级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-turkey-first-league.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/turkey-first-league.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'turkey-super-cup',
    label: '土耳其超级杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-turkey-super-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/turkey-super-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'turkey-cup',
    label: '土耳其杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-turkey-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/turkey-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'turkey-super-lig',
    label: '土耳其足球超级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-turkey-super-lig.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/turkey-super-lig.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'belgium-super-cup',
    label: '比利时超级杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-belgium-super-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/belgium-super-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'belgium-cup',
    label: '比利时杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-belgium-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/belgium-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'portugal-cup',
    label: '葡萄牙杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-portugal-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/portugal-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'portugal-league-cup',
    label: '葡萄牙联赛杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-portugal-league-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/portugal-league-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'portugal-super-cup',
    label: '葡萄牙超级杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-portugal-super-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/portugal-super-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'portugal-primeira-liga',
    label: '葡萄牙足球超级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-portugal-primeira-liga.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/portugal-primeira-liga.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'czechoslovak-cup',
    label: '捷克斯洛伐克杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-czechoslovak-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/czechoslovak-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'sweden-allsvenskan',
    label: '瑞典足球超级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-sweden-allsvenskan.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/sweden-allsvenskan.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'algeria-super-cup',
    label: '阿尔及利亚超级杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-algeria-super-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/algeria-super-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'algeria-cup',
    label: '阿尔及利亚杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-algeria-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/algeria-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'algeria-ligue-1',
    label: '阿尔及利亚足球甲级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-algeria-ligue-1.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/algeria-ligue-1.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'swiss-super-league',
    label: '瑞士足球超级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-swiss-super-league.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/swiss-super-league.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'swiss-cup',
    label: '瑞士杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-swiss-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/swiss-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'swiss-league-cup',
    label: '瑞士联赛杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-swiss-league-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/swiss-league-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'swiss-super-cup',
    label: '瑞士超级杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-swiss-super-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/swiss-super-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'swiss-challenge-league',
    label: '瑞士足球挑战联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-swiss-challenge-league.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/swiss-challenge-league.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'sweden-superettan',
    label: '瑞典足球超甲级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-sweden-superettan.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/sweden-superettan.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'sweden-football-championship',
    label: '瑞典足球锦标赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-sweden-football-championship.ts',
    dataFiles: [
      'src/scripts/data/competition-results/club/domestic/sweden-football-championship.ts'
    ],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'sweden-cup',
    label: '瑞典杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-sweden-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/sweden-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'sweden-super-cup',
    label: '瑞典超级杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-sweden-super-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/sweden-super-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'serbian-cup',
    label: '塞尔维亚杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-serbian-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/serbian-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'greece-cup',
    label: '希腊杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-greece-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/greece-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'greece-super-cup',
    label: '希腊超级杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-greece-super-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/greece-super-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'greece-second-division',
    label: '希腊足球甲级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-greece-second-division.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/greece-second-division.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'chile-second-division',
    label: '智利足球乙级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-chile-second-division.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/chile-second-division.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'chile-champions-cup',
    label: '智利冠军杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-chile-champions-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/chile-champions-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'chile-republic-cup',
    label: '智利共和国杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-chile-republic-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/chile-republic-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'chile-super-cup',
    label: '智利超级杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-chile-super-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/chile-super-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'chile-cup',
    label: '智利杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-chile-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/chile-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'chile-primera-division',
    label: '智利足球甲级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-chile-primera-division.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/chile-primera-division.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'bosnia-second-leagues',
    label: '波黑联邦甲级联赛及塞族共和国甲级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-bosnia-second-leagues.ts',
    dataFiles: [
      'src/scripts/data/competition-results/club/domestic/bosnia-federation-first-league.ts',
      'src/scripts/data/competition-results/club/domestic/bosnia-republika-srpska-first-league.ts'
    ],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'bosnia-super-cup',
    label: '波斯尼亚和黑塞哥维那超级杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-bosnia-super-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/bosnia-super-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'bosnia-cup',
    label: '波斯尼亚和黑塞哥维那杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-bosnia-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/bosnia-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'bosnia-premier-league',
    label: '波斯尼亚和黑塞哥维那超级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-bosnia-premier-league.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/bosnia-premier-league.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'libya-premier-league',
    label: '利比亚足球超级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-libya-premier-league.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/libya-premier-league.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'libya-second-division',
    label: '利比亚足球乙级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-libya-second-division.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/libya-second-division.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'libya-cup',
    label: '利比亚杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-libya-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/libya-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'libya-super-cup',
    label: '利比亚超级杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-libya-super-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/libya-super-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'greece-super-league',
    label: '希腊足球超级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-greece-super-league.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/greece-super-league.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'serbian-superliga',
    label: '塞尔维亚超级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-serbian-superliga.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/serbian-superliga.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'serbia-montenegro-cup',
    label: '塞尔维亚和黑山杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-serbia-montenegro-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/serbia-montenegro-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'serbia-montenegro-first-league',
    label: '塞尔维亚和黑山甲级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-serbia-montenegro-first-league.ts',
    dataFiles: [
      'src/scripts/data/competition-results/club/domestic/serbia-montenegro-first-league.ts'
    ],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'yugoslav-super-cup',
    label: '南斯拉夫超级杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-yugoslav-super-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/yugoslav-super-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'yugoslav-cup',
    label: '南斯拉夫杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-yugoslav-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/yugoslav-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'croatian-second-football-league',
    label: '克罗地亚乙级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-croatian-second-football-league.ts',
    dataFiles: [
      'src/scripts/data/competition-results/club/domestic/croatian-second-football-league.ts'
    ],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'croatian-super-cup',
    label: '克罗地亚超级杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-croatian-super-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/croatian-super-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'croatian-cup',
    label: '克罗地亚杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-croatian-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/croatian-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'romanian-liga-i',
    label: '罗马尼亚甲级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-romanian-liga-i.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/romanian-liga-i.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'romanian-liga-ii',
    label: '罗马尼亚乙级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-romanian-liga-ii.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/romanian-liga-ii.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'romanian-cup',
    label: '罗马尼亚杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-romanian-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/romanian-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'romanian-super-cup',
    label: '罗马尼亚超级杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-romanian-super-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/romanian-super-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'croatian-first-football-league',
    label: '克罗地亚甲级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-croatian-first-football-league.ts',
    dataFiles: [
      'src/scripts/data/competition-results/club/domestic/croatian-first-football-league.ts'
    ],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'yugoslav-first-league',
    label: '南斯拉夫足球甲级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-yugoslav-first-league.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/yugoslav-first-league.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'czechoslovak-first-league',
    label: '捷克斯洛伐克甲级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-czechoslovak-first-league.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/czechoslovak-first-league.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'czech-first-league',
    label: '捷克足球甲级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-czech-first-league.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/czech-first-league.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'czech-second-league',
    label: '捷克足球乙级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-czech-second-league.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/czech-second-league.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'czech-cup',
    label: '捷克杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-czech-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/czech-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'czech-super-cup',
    label: '捷克超级杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-czech-super-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/czech-super-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'portugal-liga-2',
    label: '葡萄牙足球甲级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-portugal-liga-2.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/portugal-liga-2.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'san-marino-championship',
    label: '圣马力诺足球锦标赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-san-marino-championship.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/san-marino-championship.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'san-marino-cup',
    label: '圣马力诺泰坦杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-san-marino-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/san-marino-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'san-marino-super-cup',
    label: '圣马力诺超级杯（含联邦杯）',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-san-marino-super-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/san-marino-super-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'france-ligue-1',
    label: '法国足球甲级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-france-ligue-1.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/france-ligue-1.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'scotland-premiership',
    label: '苏格兰足球超级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-scotland-premiership.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/scotland-premiership.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'scotland-championship',
    label: '苏格兰足球冠军联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-scotland-championship.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/scotland-championship.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'scotland-cup',
    label: '苏格兰杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-scotland-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/scotland-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'scotland-league-cup',
    label: '苏格兰联赛杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-scotland-league-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/scotland-league-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'scotland-challenge-cup',
    label: '苏格兰挑战杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-scotland-challenge-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/scotland-challenge-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'japan-jsl-division-1',
    label: '日本足球甲级联赛（JSL）',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-japan-jsl-division-1.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/japan-jsl-division-1.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'japan-jsl-division-2',
    label: '日本足球乙级联赛（JSL）',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-japan-jsl-division-2.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/japan-jsl-division-2.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'japan-old-jfl',
    label: '日本足球联赛（旧JFL）',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-japan-old-jfl.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/japan-old-jfl.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'japan-jsl-cup',
    label: 'JSL联赛杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-japan-jsl-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/japan-jsl-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'japan-j1-league',
    label: '日本职业足球甲级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-japan-j1-league.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/japan-j1-league.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'qatar-stars-league',
    label: '卡塔尔星级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-qatar-stars-league.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/qatar-stars-league.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'qatar-sheikh-jassim-cup',
    label: '谢赫贾西姆杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-qatar-sheikh-jassim-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/qatar-sheikh-jassim-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'qatar-cup',
    label: '卡塔尔杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-qatar-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/qatar-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'qatar-second-division',
    label: '卡塔尔足球甲级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-qatar-second-division.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/qatar-second-division.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'qatar-emir-cup',
    label: '卡塔尔埃米尔杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-qatar-emir-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/qatar-emir-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'qatar-qsl-cup',
    label: '卡塔尔明星杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-qatar-qsl-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/qatar-qsl-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'japan-j2-league',
    label: '日本职业足球乙级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-japan-j2-league.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/japan-j2-league.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'japan-league-cup',
    label: '日本联赛杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-japan-league-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/japan-league-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'japan-super-cup',
    label: '日本超级杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-japan-super-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/japan-super-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'japan-emperors-cup',
    label: '日本天皇杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-japan-emperors-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/japan-emperors-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'france-ligue-2',
    label: '法国足球乙级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-france-ligue-2.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/france-ligue-2.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'france-super-cup',
    label: '法国超级杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-france-super-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/france-super-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'france-cup',
    label: '法国杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-france-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/france-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'france-league-cup',
    label: '法国联赛杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-france-league-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/france-league-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'belgium-pro-league',
    label: '比利时足球甲级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-belgium-pro-league.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/belgium-pro-league.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'uruguay-primera-division',
    label: '乌拉圭足球甲级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-uruguay-primera-division.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/uruguay-primera-division.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'uruguay-segunda-division',
    label: '乌拉圭足球乙级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-uruguay-segunda-division.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/uruguay-segunda-division.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'uruguay-cup',
    label: '乌拉圭杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-uruguay-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/uruguay-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'uruguay-liguilla',
    label: '乌拉圭联赛杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-uruguay-liguilla.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/uruguay-liguilla.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'uruguay-super-cup',
    label: '乌拉圭超级杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-uruguay-super-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/uruguay-super-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'mexico-liga-mx',
    label: '墨西哥超级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-mexico-liga-mx.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/mexico-liga-mx.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'mexico-copa-mx',
    label: '墨西哥杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-mexico-copa-mx.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/mexico-copa-mx.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'mexico-campeon-de-campeones',
    label: '墨西哥冠军杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-mexico-campeon-de-campeones.ts',
    dataFiles: [
      'src/scripts/data/competition-results/club/domestic/mexico-campeon-de-campeones.ts'
    ],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'mexico-supercopa-mx',
    label: '墨西哥超级杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-mexico-supercopa-mx.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/mexico-supercopa-mx.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'mexico-liga-mx-supercup',
    label: '墨西哥联赛超级杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-mexico-liga-mx-supercup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/mexico-liga-mx-supercup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'mexico-segunda-division',
    label: '墨西哥足球乙级联赛（旧墨乙）',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-mexico-segunda-division.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/mexico-segunda-division.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'mexico-ascenso-mx',
    label: '墨西哥升甲联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-mexico-ascenso-mx.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/mexico-ascenso-mx.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'mexico-liga-expansion',
    label: '墨西哥扩展联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-mexico-liga-expansion.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/mexico-liga-expansion.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'netherlands-eerste-divisie',
    label: '荷兰足球乙级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-netherlands-eerste-divisie.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/netherlands-eerste-divisie.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'netherlands-football-championship',
    label: '荷兰足球锦标赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-netherlands-football-championship.ts',
    dataFiles: [
      'src/scripts/data/competition-results/club/domestic/netherlands-football-championship.ts'
    ],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'netherlands-knvb-cup',
    label: '荷兰杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-netherlands-knvb-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/netherlands-knvb-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'netherlands-super-cup',
    label: '荷兰超级杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-netherlands-super-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/netherlands-super-cup.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'germany-bundesliga',
    label: '德国足球甲级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-germany-bundesliga.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/germany-bundesliga.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'germany-2-bundesliga',
    label: '德国足球乙级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-germany-2-bundesliga.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/germany-2-bundesliga.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'german-football-championship',
    label: '德国足球锦标赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-german-football-championship.ts',
    dataFiles: [
      'src/scripts/data/competition-results/club/domestic/german-football-championship.ts'
    ],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'dfb-pokal',
    label: '德国足协杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-dfb-pokal.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/dfb-pokal.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'german-league-cup',
    label: '德国联赛杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-german-league-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/german-league-cup.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'german-super-cup',
    label: '德国超级杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-german-super-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/german-super-cup.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'spain-segunda-division',
    label: '西班牙足球乙级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-spain-segunda-division.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/spain-segunda-division.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'italy-serie-a',
    label: '意大利足球甲级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-italy-serie-a.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/italy-serie-a.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'italy-serie-b',
    label: '意大利足球乙级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-italy-serie-b.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/italy-serie-b.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'italy-coppa-italia',
    label: '意大利杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-italy-coppa-italia.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/italy-coppa-italia.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'italy-super-cup',
    label: '意大利超级杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-italy-super-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/italy-super-cup.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'spain-copa-del-rey',
    label: '西班牙国王杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-spain-copa-del-rey.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/spain-copa-del-rey.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'spain-super-cup',
    label: '西班牙超级杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-spain-super-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/spain-super-cup.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'spain-league-cup',
    label: '西班牙联赛杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-spain-league-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/spain-league-cup.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'brazil-serie-b',
    label: '巴西乙级联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-brazil-serie-b.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/brazil-serie-b.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'brazil-cup',
    label: '巴西杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-brazil-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/brazil-cup.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'brazil-champions-cup',
    label: '巴西冠军杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-brazil-champions-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/brazil-champions-cup.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'brazil-super-cup',
    label: '巴西超级杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-brazil-super-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/brazil-super-cup.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'campeonato-paulista',
    label: '保利斯塔锦标赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-campeonato-paulista.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/campeonato-paulista.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'campeonato-paranaense',
    label: '巴拉纳州锦标赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-campeonato-paranaense.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/campeonato-paranaense.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'campeonato-carioca',
    label: '里约热内卢州锦标赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-campeonato-carioca.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/campeonato-carioca.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'torneio-rio-sao-paulo',
    label: '里约-圣保罗锦标赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-torneio-rio-sao-paulo.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/torneio-rio-sao-paulo.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'north-american-soccer-league',
    label: '北美足球联赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-north-american-soccer-league.ts',
    dataFiles: [
      'src/scripts/data/competition-results/club/domestic/north-american-soccer-league.ts'
    ],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'mls-cup',
    label: '美国职业足球大联盟杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-mls-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/mls-cup.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'mls-supporters-shield',
    label: '美国大联盟支持者盾',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-mls-supporters-shield.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/mls-supporters-shield.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'us-open-cup',
    label: '美国公开杯',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-us-open-cup.ts',
    dataFiles: ['src/scripts/data/competition-results/club/domestic/us-open-cup.ts'],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'mls-eastern-conference-playoffs',
    label: '美国职业足球大联盟东区季后赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-mls-eastern-conference-playoffs.ts',
    dataFiles: [
      'src/scripts/data/competition-results/club/domestic/mls-eastern-conference-playoffs.ts'
    ],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'mls-western-conference-playoffs',
    label: '美国职业足球大联盟西区季后赛',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-mls-western-conference-playoffs.ts',
    dataFiles: [
      'src/scripts/data/competition-results/club/domestic/mls-western-conference-playoffs.ts'
    ],
    dataKind: 'competition-results',
    target: 'club',
    scope: 'domestic'
  },
  {
    key: 'club-patches',
    label: '俱乐部部分荣誉补录',
    file: 'src/scripts/seeds/competitions/club/domestic/seed-club-patches.ts',
    dataFiles: ['src/scripts/data/competition-patches/club/domestic/index.ts'],
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic'
  }
];
