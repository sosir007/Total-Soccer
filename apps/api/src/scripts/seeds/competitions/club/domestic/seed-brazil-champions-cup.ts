import {
  CompetitionScopeType,
  CompetitionTargetType,
  LifecycleStatus,
  PrismaClient
} from '@prisma/client';
import {
  runCompetitionPatchSeed,
  runCompetitionSeed,
  runSeed
} from '../../../../helpers/competition-seed.js';
import { CONFEDERATION_SEEDS, pickSeedCountries } from '../../../../helpers/seed-data.js';
import { BRAZIL_CHAMPIONS_CUP_RESULTS } from '../../../../data/competition-results/club/domestic/brazil-champions-cup.js';
import { BRAZIL_CHAMPIONS_CUP_PATCHES } from '../../../../data/competition-patches/club/domestic/brazil-champions-cup.js';

const prisma = new PrismaClient();

async function main() {
  const profile = {
    name: '巴西冠军杯',
    englishName: 'Copa dos Campeões',
    shortName: '巴西冠军杯',
    alias: 'Brazilian Champions Cup',
    externalUrl: 'https://en.wikipedia.org/wiki/Copa_dos_Campe%C3%B5es',
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.COUNTRY,
    category: '国内',
    level: '二级',
    format: '杯赛',
    description:
      '巴西足协组织的全国性杯赛，2000-2002 共举办三届，主要由地区赛事优胜球队参加，冠军取得次年南美解放者杯资格。',
    lifecycleStatus: LifecycleStatus.DISCONTINUED,
    dataComplete: false,
    dataUpdatedAt: new Date('2026-12-02T00:00:00.000Z'),
    dataRemark:
      '三届已录库内球队冠亚军及四强，含派桑杜 2002 冠军；2001 四强科里蒂巴未入库。无季军争夺赛。',
    enabled: true,
    includeInStats: true,
    sortOrder: 16513
  };
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['巴西']),
    competition: {
      code: 'BRAZIL_CHAMPIONS_CUP',
      primaryCountryName: '巴西',
      create: { code: 'BRAZIL_CHAMPIONS_CUP', ...profile },
      update: profile
    },
    scope: { countryNames: ['巴西'] },
    editions: BRAZIL_CHAMPIONS_CUP_RESULTS,
    buildStandings: () => [],
    expected: { editions: 0, standings: 0 },
    completedMessage: 'Brazil Champions Cup profile completed.'
  });

  if (
    process.argv.includes('--validate-only') &&
    !(await prisma.competition.findUnique({ where: { code: 'BRAZIL_CHAMPIONS_CUP' } }))
  ) {
    console.log('新赛事尚未建库；创建后需执行届次与球队引用预检。');
    return;
  }
  await runCompetitionPatchSeed({
    prisma,
    patches: BRAZIL_CHAMPIONS_CUP_PATCHES,
    expected: { editions: 3, standings: 11 },
    completedMessage: 'Brazil Champions Cup: 3 editions / 11 existing-club standings completed.'
  });
}

void runSeed(prisma, main);
