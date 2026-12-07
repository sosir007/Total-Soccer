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
  HISTORICAL_COUNTRIES,
  PAN_AMERICAN_GAMES_MENS_FOOTBALL_RESULTS,
  REQUIRED_COUNTRIES,
  buildPanAmericanGamesMensFootballStandings
} from '../../../../data/competition-results/national-team/global/pan-american-games-mens-football.js';

const prisma = new PrismaClient();
const CODE = 'PAN_AMERICAN_GAMES_MENS_FOOTBALL';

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

  const linkedPlayers = await prisma.playerTeamHonor.count({
    where: { standing: { edition: { competition: { code: CODE } } } }
  });
  if (linkedPlayers > 0) {
    throw new Error('泛美运动会男足已有球员奖杯关联，须逐人核实并保留关联后再更新赛事结果。');
  }

  const profile = {
    name: '泛美运动会男子足球赛',
    englishName: "Football at the Pan American Games – Men's tournament",
    shortName: '泛美运动会男足',
    alias: '泛美运动会足球赛男子组、Pan American Games football',
    externalUrl: 'https://en.wikipedia.org/wiki/Football_at_the_Pan_American_Games',
    targetType: CompetitionTargetType.COUNTRY,
    scopeType: CompetitionScopeType.CUSTOM,
    category: '其他',
    level: null,
    format: '杯赛',
    description:
      '泛美运动会男子足球项目，1951年起举办，美洲各国代表队参加；早期业余队及部分成年队、后来国奥或青年队等参赛口径不同。独立于泛美锦标赛，仅展示，不纳入国家队荣誉统计和积分，不设置计分级别，不套用其他杯赛或奥运分值。',
    lifecycleStatus: LifecycleStatus.CURRENT,
    dataComplete: true,
    dataUpdatedAt: new Date('2026-12-04T00:00:00.000Z'),
    dataRemark:
      '1951-2023共19届、75条最终名次：20冠18亚19季18殿，全部仅展示。1975巴西与墨西哥并列冠军无亚军；1983无殿军；1979据RSSSF逐场记录取实际9队。各届保留代表队性质说明，1955荷属安的列斯关联历史实体；不自动关联球员；2027未完赛不建最终荣誉。',
    enabled: true,
    includeInStats: false,
    sortOrder: 77
  };

  const editions = withStandingMode(PAN_AMERICAN_GAMES_MENS_FOOTBALL_RESULTS).map((result) => ({
    ...result,
    externalUrl: `https://en.wikipedia.org/wiki/Football_at_the_${result.year}_Pan_American_Games${(result.year ?? 0) >= 1999 ? '_%E2%80%93_Men%27s_tournament' : ''}`
  }));

  // 共享冠军校验要求恰好四条最终名次；1983仅三条，分批复用现有校验。
  for (const sharedChampions of [false, true]) {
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
      editions: editions.filter((result) => 'sharedChampions' in result === sharedChampions),
      buildStandings: buildPanAmericanGamesMensFootballStandings,
      allowSharedStandings: sharedChampions,
      expected: sharedChampions ? { editions: 1, standings: 4 } : { editions: 18, standings: 71 },
      completedMessage: sharedChampions
        ? '泛美运动会男足1975并列冠军录入完成，仅展示、不计分。'
        : '泛美运动会男足其余18届最终名次录入完成，仅展示、不计分。'
    });
  }
}

void runSeed(prisma, main);
