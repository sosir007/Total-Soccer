export const AFRICA_CUP_FAIR_PLAY_CODE = 'AFRICA_CUP_FAIR_PLAY_AWARD';
export const AFRICA_CUP_FAIR_PLAY_URL =
  'https://en.wikipedia.org/wiki/Africa_Cup_of_Nations_awards#Fair_Play_Award';
export const AFRICA_CUP_FAIR_PLAY_COVERAGE =
  '按用户确认的2012—2025届名单收录7届7条、6国；2013维基标为未颁发，不创建获奖记录，尚无官方未颁发公告交叉确认。1957—2010范围及创办年份未查明，不标全历史完整。2012、2017依维基及其CAF引用线索，未读到官方旧公告原文；其余逐届注明CAF或媒体来源。';

export const AFRICA_CUP_FAIR_PLAY_COUNTRIES = [
  { uid: '24', name: '科特迪瓦' },
  { uid: '53', name: '民主刚果' },
  { uid: '16', name: '埃及' },
  { uid: '41', name: '塞内加尔' },
  { uid: '45', name: '南非' },
  { uid: '34', name: '摩洛哥' }
] as const;

export const AFRICA_CUP_FAIR_PLAY_RESULTS = [
  {
    year: 2012,
    country: '科特迪瓦',
    externalUrl: 'https://en.wikipedia.org/wiki/2012_Africa_Cup_of_Nations#Awards',
    remark:
      '维基总表与当届奖项段落一致；引用CAF 2012-02-12《Orange CAN 2012 Awards》，旧公告原文未读取。原始线索：http://www.cafonline.com/competition/african-cup-of-nations_2012/news/13144-orange-can-2012-awards.html 。科特迪瓦团队奖不与Jean-Jacques Gosso个人公平竞赛球员奖混合。'
  },
  {
    year: 2015,
    country: '民主刚果',
    externalUrl:
      'https://www.cafonline.com/afcon2025/news/atsu-ayew-win-mvp-and-top-scorer-awards/',
    remark:
      'CAF 2015-02-08《Atsu, Ayew win MVP and top scorer awards》明确DR Congo won the Fair Play prize。正文已核实，按2015届归档；文内另列Kwesi Appiah个人公平竞赛球员奖，不混录为加纳团队奖。'
  },
  {
    year: 2017,
    country: '埃及',
    externalUrl: 'https://en.wikipedia.org/wiki/2017_Africa_Cup_of_Nations#Awards',
    remark:
      '维基总表与当届奖项段落一致，Fair Play prize为埃及；当届页面引用CAF 2017-02-06《Bassogog named Total Man of the Competition》。官方旧公告原文未读取，保留维基来源层级。原始线索：http://www.cafonline.com/en-US/NewsCenter/News/NewsDetails?id=auMqtAj3SdstqcMlrNnjPQ%3d%3d 。'
  },
  {
    year: 2019,
    country: '塞内加尔',
    externalUrl:
      'https://www.cafonline.com/afcon2025/news/bennacer-named-total-man-of-the-competition-m-bolhi-continental-best-goalkeeper/',
    remark:
      'CAF 2019-07-19颁奖公告明确Fair Play: Senegal，正文已核实。URL含afcon2025目录，正文内容与发布日期为2019，归档为2019届。'
  },
  {
    year: 2021,
    country: '塞内加尔',
    externalUrl:
      'https://www.cafonline.com/caf-african-nations-championship/news/senegal-win-totalenergies-chan-group-stage-fair-play-award/',
    remark:
      '2021届实际于2022举行，仍归档为2021。CAF 2023-01-26文章末段明确回顾塞内加尔获得2021非洲杯公平竞赛奖，正文已核实；只引用该段，不将文章主奖CHAN小组赛公平竞赛奖或另提CAF年度颁奖礼奖重复计为本奖。'
  },
  {
    year: 2023,
    country: '南非',
    externalUrl:
      'https://www.cafonline.com/afcon2025/news/south-africa-win-air-cote-d-ivoire-fair-play-award/',
    remark:
      '2023届实际于2024举行，仍归档为2023。CAF 2024-02-11专文确认南非获Air Côte d’Ivoire Fair Play Award，正文已核实。Air Côte d’Ivoire为官方奖冠名，与同届季军分别记录，不增加奖牌。'
  },
  {
    year: 2025,
    country: '摩洛哥',
    externalUrl:
      'https://www.espn.com/soccer/story/_/id/47657904/morocco-given-fair-play-award-chaotic-afcon-final-explained',
    remark:
      '2025届于2025—2026举行，仍归档为2025。维基总表与ESPN 2026-01-19颁奖报道一致，ESPN明确CAF授予摩洛哥团队公平竞赛奖，正文已核实。采用获奖事实，不因冠军归属争议或判决推定本奖被更改。'
  }
] as const;
