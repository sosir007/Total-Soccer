import {
  CompetitionScopeType,
  CompetitionTargetType,
  LifecycleStatus,
  PrismaClient
} from '@prisma/client';
import { runCompetitionSeed, runSeed } from '../../../../helpers/competition-seed.js';
import {
  buildCompetitionResultStandings,
  withStandingMode
} from '../../../../helpers/competition-results.js';
import { CONFEDERATION_SEEDS } from '../../../../helpers/seed-data.js';
import {
  CONCACAF_NATIONS_LEAGUE_RESULTS,
  REQUIRED_COUNTRIES
} from '../../../../data/competition-results/national-team/global/concacaf-nations-league.js';

const prisma = new PrismaClient();

async function main() {
  for (const country of REQUIRED_COUNTRIES) {
    const matches = await prisma.country.findMany({
      where: { OR: [{ uid: country.uid }, { name: country.name }] },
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

  const profile = {
    name: '中北美洲及加勒比海国家联赛',
    englishName: 'CONCACAF Nations League',
    shortName: '中北美国联',
    alias: '中北美及加勒比海国家联赛、Concacaf Nations League',
    externalUrl: 'https://en.wikipedia.org/wiki/CONCACAF_Nations_League',
    targetType: CompetitionTargetType.COUNTRY,
    scopeType: CompetitionScopeType.CUSTOM,
    category: '其他',
    level: '一级',
    format: '杯赛',
    description:
      '中北美足联官方成年男子国家队分级赛事，2019-20起举办，A级赛事决赛周产生总冠军。与欧国联统一按国家队其他一级杯赛计分，非金杯赛或B/C级赛事荣誉。',
    lifecycleStatus: LifecycleStatus.CURRENT,
    dataComplete: true,
    dataUpdatedAt: new Date('2026-12-04T00:00:00.000Z'),
    dataRemark:
      '截至2024-25届四届完赛赛事、七支库内国家队16条冠亚季殿军已完整录入。冠军3分、亚军1.5分、季军0.9分，殿军仅展示；不额外乘足联系数或频率、规模系数。首届2019-20决赛周延期至2021年举行；2026-27未完赛，不建最终荣誉。',
    enabled: true,
    includeInStats: true,
    sortOrder: 74
  };

  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS.filter((item) => item.code === 'CONCACAF'),
    countries: REQUIRED_COUNTRIES,
    competition: {
      code: 'CONCACAF_NATIONS_LEAGUE',
      create: { code: 'CONCACAF_NATIONS_LEAGUE', ...profile },
      update: { ...profile, countryId: null, confederationId: null }
    },
    scope: { confederationCodes: ['CONCACAF'] },
    editions: withStandingMode(
      CONCACAF_NATIONS_LEAGUE_RESULTS.map((result) => ({
        ...result,
        externalUrl: `https://en.wikipedia.org/wiki/${result.season!.replace('-', '%E2%80%93')}_CONCACAF_Nations_League`
      }))
    ),
    buildStandings: buildCompetitionResultStandings,
    expected: { editions: 4, standings: 16 },
    completedMessage: '中北美国联四届完赛赛事 / 七支国家队冠亚季殿军录入完成。'
  });
}

void runSeed(prisma, main);
