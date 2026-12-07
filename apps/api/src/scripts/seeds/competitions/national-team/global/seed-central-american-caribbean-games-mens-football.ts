import {
  CompetitionScopeType,
  CompetitionTargetType,
  LifecycleStatus,
  PrismaClient
} from '@prisma/client';
import { runCompetitionSeed, runSeed } from '../../../../helpers/competition-seed.js';
import { withStandingMode } from '../../../../helpers/competition-results.js';
import { CONFEDERATION_SEEDS } from '../../../../helpers/seed-data.js';
import {
  CENTRAL_AMERICAN_CARIBBEAN_GAMES_MENS_FOOTBALL_RESULTS,
  HISTORICAL_COUNTRIES,
  REQUIRED_COUNTRIES,
  buildCentralAmericanCaribbeanGamesMensFootballStandings
} from '../../../../data/competition-results/national-team/global/central-american-caribbean-games-mens-football.js';

const prisma = new PrismaClient();
const CODE = 'CENTRAL_AMERICAN_CARIBBEAN_GAMES_MENS_FOOTBALL';

async function main() {
  for (const country of [...REQUIRED_COUNTRIES, ...HISTORICAL_COUNTRIES]) {
    const matches = await prisma.country.findMany({
      where:
        country.uid === '-'
          ? { name: country.name }
          : { OR: [{ uid: country.uid }, { name: country.name }] },
      select: { uid: true, name: true }
    });
    if (
      matches.length !== 1 ||
      matches[0].uid !== country.uid ||
      matches[0].name !== country.name
    ) {
      throw new Error(`现有国家队缺失或UID/名称冲突：${country.name}（${country.uid}）。`);
    }
  }

  if (
    await prisma.playerTeamHonor.count({
      where: { standing: { edition: { competition: { code: CODE } } } }
    })
  ) {
    throw new Error('中美洲和加勒比海运动会男足已有球员奖杯关联，须逐人核实并保留关联后再更新。');
  }

  const profile = {
    name: '中美洲和加勒比海运动会男子足球赛',
    englishName: "Football at the Central American and Caribbean Games – Men's tournament",
    shortName: '中美洲和加勒比海运动会男足',
    alias: '中美洲及加勒比海运动会男子足球赛、Central American and Caribbean Games football',
    externalUrl:
      'https://en.wikipedia.org/wiki/Football_at_the_Central_American_and_Caribbean_Games',
    targetType: CompetitionTargetType.COUNTRY,
    scopeType: CompetitionScopeType.CUSTOM,
    category: '其他',
    level: null,
    format: '杯赛',
    description:
      '中美洲和加勒比海运动会男子足球项目，1930年起举办，也有哥伦比亚、委内瑞拉等代表队参加；经历成年、业余及青年队阶段。独立于中美洲运动会男足，仅展示，不设置计分级别，不纳入国家队荣誉统计和积分。',
    lifecycleStatus: LifecycleStatus.CURRENT,
    dataComplete: false,
    dataUpdatedAt: new Date('2026-12-04T00:00:00.000Z'),
    dataRemark:
      '1930-2026共23届91条（23冠23亚23季22殿），全部仅展示。1950按通行奖牌表保留荷属安的列斯冠军、危地马拉亚军、洪都拉斯季军，殿军认定待核留空；1970按判罚后最终榜哥伦比亚季军、委内瑞拉第四；1993古巴季军、牙买加第四。1926无男足、2010男足取消不建最终荣誉；各届说明参赛性质，不自动关联球员。',
    enabled: true,
    includeInStats: false,
    sortOrder: 78
  };

  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS.filter((item) =>
      ['CONCACAF', 'CONMEBOL'].includes(item.code)
    ),
    countries: REQUIRED_COUNTRIES,
    historicalCountries: HISTORICAL_COUNTRIES,
    competition: {
      code: CODE,
      create: { code: CODE, ...profile },
      update: { ...profile, countryId: null, confederationId: null }
    },
    scope: { confederationCodes: ['CONCACAF', 'CONMEBOL'] },
    editions: withStandingMode(CENTRAL_AMERICAN_CARIBBEAN_GAMES_MENS_FOOTBALL_RESULTS),
    buildStandings: buildCentralAmericanCaribbeanGamesMensFootballStandings,
    expected: { editions: 23, standings: 91 },
    completedMessage:
      '中美洲和加勒比海运动会男足23届91条名次录入完成，全部仅展示、不计分；1950殿军待核留空。'
  });
}

void runSeed(prisma, main);
