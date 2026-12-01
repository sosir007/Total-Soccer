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
import {
  CAMPEONATO_PARANAENSE_CODE,
  CAMPEONATO_PARANAENSE_PATCHES,
  CAMPEONATO_PARANAENSE_URL
} from '../../../../data/competition-results/club/domestic/campeonato-paranaense.js';

const prisma = new PrismaClient();

async function main() {
  const validateOnly = process.argv.includes('--validate-only');
  const clubs = await prisma.club.findMany({
    where: { uid: '107206', name: '巴拉纳竞技' },
    select: { id: true }
  });
  if (clubs.length !== 1) throw new Error('需要唯一的现有巴拉纳竞技俱乐部（UID 107206）。');

  const profile = {
    name: '巴拉纳州锦标赛',
    englishName: 'Campeonato Paranaense',
    shortName: '巴拉纳州锦标赛',
    alias: 'Paranaense、巴拉那州锦标赛',
    externalUrl: CAMPEONATO_PARANAENSE_URL,
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.COUNTRY,
    category: '国内',
    level: '二级',
    format: '联赛',
    description:
      '巴西巴拉纳州顶级联赛；系统复用巴西州级联赛的俱乐部国内二级联赛计分映射，并非全国第二级联赛。',
    lifecycleStatus: LifecycleStatus.CURRENT,
    dataComplete: false,
    dataUpdatedAt: new Date('2026-11-30T00:00:00.000Z'),
    dataRemark:
      '本批仅补巴拉纳竞技 1968 亚军、1970 冠军，共 2 届 / 2 条；其余年份及名次待补，科里蒂巴未入库。',
    enabled: true,
    includeInStats: true,
    sortOrder: 16518
  };

  // 届次结果使用 patch，重跑时保留 standing ID 和球员荣誉关联。
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['巴西']),
    clubs: validateOnly ? [{ uid: '107206', name: '巴拉纳竞技' }] : [],
    competition: {
      code: CAMPEONATO_PARANAENSE_CODE,
      primaryCountryName: '巴西',
      create: { code: CAMPEONATO_PARANAENSE_CODE, ...profile },
      update: profile
    },
    scope: { countryNames: ['巴西'] },
    editions: validateOnly ? CAMPEONATO_PARANAENSE_PATCHES : [],
    buildStandings: (edition) => edition.standings,
    expected: validateOnly ? { editions: 2, standings: 2 } : { editions: 0, standings: 0 },
    allowPartialStandings: true,
    validateOnly,
    completedMessage: '巴拉纳州锦标赛赛事本体已建立。'
  });
  if (
    validateOnly &&
    !(await prisma.competition.findUnique({ where: { code: CAMPEONATO_PARANAENSE_CODE } }))
  ) {
    return;
  }

  await runCompetitionPatchSeed({
    prisma,
    patches: CAMPEONATO_PARANAENSE_PATCHES,
    expected: { editions: 2, standings: 2 },
    validateOnly,
    completedMessage: '巴拉纳州锦标赛：2 届 / 2 条巴拉纳竞技荣誉录入完成。'
  });
}

void runSeed(prisma, main);
