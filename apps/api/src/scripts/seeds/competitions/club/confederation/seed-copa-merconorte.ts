import {
  CompetitionScopeType,
  CompetitionTargetType,
  LifecycleStatus,
  PrismaClient
} from '@prisma/client';
import { runCompetitionSeed, runSeed } from '../../../../helpers/competition-seed.js';
import { withStandingMode } from '../../../../helpers/competition-results.js';
import { CONFEDERATION_SEEDS, pickSeedCountries } from '../../../../helpers/seed-data.js';
import {
  buildCopaMerconorteStandings,
  COPA_MERCONORTE_REQUIRED_CLUBS,
  COPA_MERCONORTE_RESULTS
} from '../../../../data/competition-results/club/confederation/copa-merconorte.js';

const prisma = new PrismaClient();
const description =
  '南美足联于 1998 至 2001 年举办的区域俱乐部邀请赛事，与南方共同市场杯并行；后期邀请中北美足联俱乐部参加。本项目按洲际三级杯赛计分，非官方级别认定。';
const dataUpdatedAt = new Date('2026-11-30T00:00:00.000Z');
const dataRemark =
  '1998 至 2001 四届资料已录，库内四家俱乐部共 5 条冠亚军（3 冠、2 亚）；缺百万富翁的 2000 亚军、2001 冠军及埃梅莱克的 2001 亚军，2001 届暂无 standings。';

async function main() {
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['哥伦比亚']),
    clubs: COPA_MERCONORTE_REQUIRED_CLUBS,
    competition: {
      code: 'COPA_MERCONORTE',
      primaryConfederationCode: 'CONMEBOL',
      create: {
        code: 'COPA_MERCONORTE',
        name: '北方共同市场杯',
        englishName: 'Copa Merconorte',
        externalUrl: 'https://en.wikipedia.org/wiki/Copa_Merconorte',
        targetType: CompetitionTargetType.CLUB,
        scopeType: CompetitionScopeType.CONFEDERATION,
        category: '洲际',
        level: '三级',
        format: '杯赛',
        description,
        lifecycleStatus: LifecycleStatus.DISCONTINUED,
        dataComplete: false,
        dataUpdatedAt,
        dataRemark,
        enabled: true,
        includeInStats: true,
        sortOrder: 63
      },
      update: {
        name: '北方共同市场杯',
        englishName: 'Copa Merconorte',
        externalUrl: 'https://en.wikipedia.org/wiki/Copa_Merconorte',
        targetType: CompetitionTargetType.CLUB,
        scopeType: CompetitionScopeType.CONFEDERATION,
        category: '洲际',
        level: '三级',
        format: '杯赛',
        description,
        countryId: null,
        lifecycleStatus: LifecycleStatus.DISCONTINUED,
        dataComplete: false,
        dataUpdatedAt,
        dataRemark,
        enabled: true,
        includeInStats: true,
        sortOrder: 63
      }
    },
    scope: {
      confederationCodes: ['CONMEBOL']
    },
    editions: withStandingMode(
      COPA_MERCONORTE_RESULTS.map((result) => ({
        ...result,
        externalUrl: `https://en.wikipedia.org/wiki/${result.year}_Copa_Merconorte`
      }))
    ),
    buildStandings: buildCopaMerconorteStandings,
    expected: {
      editions: 4,
      standings: 5
    },
    allowPartialStandings: true,
    completedMessage: 'Copa Merconorte seed completed.'
  });
}

void runSeed(prisma, main);
