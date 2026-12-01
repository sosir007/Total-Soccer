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
  buildCopaMercosurStandings,
  COPA_MERCOSUR_REQUIRED_CLUBS,
  COPA_MERCOSUR_RESULTS
} from '../../../../data/competition-results/club/confederation/copa-mercosur.js';

const prisma = new PrismaClient();
const description =
  '南美足联于 1998 至 2001 年举办的南部五国俱乐部邀请赛事，每届 20 队，与北方共同市场杯并行。本项目按洲际三级杯赛计分，非官方级别认定。';
const dataUpdatedAt = new Date('2026-11-30T00:00:00.000Z');
const dataRemark =
  '1998 至 2001 四届冠亚军已完整录入，共 8 条，均关联库内已有俱乐部；2001 届决赛次回合于 2002 年 1 月 24 日完成。';

async function main() {
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['阿根廷', '巴西']),
    clubs: COPA_MERCOSUR_REQUIRED_CLUBS,
    competition: {
      code: 'COPA_MERCOSUR',
      primaryConfederationCode: 'CONMEBOL',
      create: {
        code: 'COPA_MERCOSUR',
        name: '南方共同市场杯',
        englishName: 'Copa Mercosur',
        alias: 'Copa Mercosul',
        externalUrl: 'https://en.wikipedia.org/wiki/Copa_Mercosur',
        targetType: CompetitionTargetType.CLUB,
        scopeType: CompetitionScopeType.CONFEDERATION,
        category: '洲际',
        level: '三级',
        format: '杯赛',
        description,
        lifecycleStatus: LifecycleStatus.DISCONTINUED,
        dataComplete: true,
        dataUpdatedAt,
        dataRemark,
        enabled: true,
        includeInStats: true,
        sortOrder: 63
      },
      update: {
        name: '南方共同市场杯',
        englishName: 'Copa Mercosur',
        alias: 'Copa Mercosul',
        externalUrl: 'https://en.wikipedia.org/wiki/Copa_Mercosur',
        targetType: CompetitionTargetType.CLUB,
        scopeType: CompetitionScopeType.CONFEDERATION,
        category: '洲际',
        level: '三级',
        format: '杯赛',
        description,
        countryId: null,
        lifecycleStatus: LifecycleStatus.DISCONTINUED,
        dataComplete: true,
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
      COPA_MERCOSUR_RESULTS.map((result) => ({
        ...result,
        externalUrl: `https://en.wikipedia.org/wiki/${result.year}_Copa_Mercosur`
      }))
    ),
    buildStandings: buildCopaMercosurStandings,
    expected: {
      editions: 4,
      standings: 8
    },
    completedMessage: 'Copa Mercosur seed completed.'
  });
}

void runSeed(prisma, main);
