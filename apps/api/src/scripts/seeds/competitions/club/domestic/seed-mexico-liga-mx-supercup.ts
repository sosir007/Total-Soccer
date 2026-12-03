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
  MEXICO_LIGA_MX_SUPERCUP_CLUBS,
  MEXICO_LIGA_MX_SUPERCUP_CODE,
  MEXICO_LIGA_MX_SUPERCUP_PATCHES,
  MEXICO_LIGA_MX_SUPERCUP_URL
} from '../../../../data/competition-results/club/domestic/mexico-liga-mx-supercup.js';

const prisma = new PrismaClient();

async function main() {
  const validateOnly = process.argv.includes('--validate-only');
  for (const club of MEXICO_LIGA_MX_SUPERCUP_CLUBS) {
    const matches = await prisma.club.findMany({
      where: { OR: [{ uid: club.uid }, { name: club.name }] },
      select: { uid: true, name: true }
    });
    if (matches.length !== 1 || matches[0].uid !== club.uid || matches[0].name !== club.name) {
      throw new Error(`现有俱乐部缺失或UID/名称冲突：${club.name}（${club.uid}）。`);
    }
  }
  const profile = {
    name: '墨西哥联赛超级杯',
    englishName: 'Supercopa de la Liga MX',
    shortName: '墨联超杯',
    alias: 'Liga MX Supercup',
    externalUrl: MEXICO_LIGA_MX_SUPERCUP_URL,
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.COUNTRY,
    category: '国内',
    level: '三级',
    format: '杯赛',
    lifecycleStatus: LifecycleStatus.CURRENT,
    description:
      '2022年创办。球队包揽同周期联赛两冠、直接获墨西哥冠军杯时另办的联赛超级杯。独立于Supercopa MX及墨西哥冠军杯，仅为实际举办届次记录荣誉。',
    dataComplete: true,
    dataUpdatedAt: new Date('2026-12-02T00:00:00.000Z'),
    dataRemark:
      '2022、2024两届关联库内四队两冠两亚共四条。2022阿特拉斯与2024美洲的直接授冠军杯另行保留。国内三级杯赛，墨西哥系数0.5后冠军0.5分、亚军0.25分，不作短赛季折半。',
    enabled: true,
    includeInStats: true,
    sortOrder: 3797
  };
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['墨西哥']),
    clubs: validateOnly ? MEXICO_LIGA_MX_SUPERCUP_CLUBS : [],
    competition: {
      code: MEXICO_LIGA_MX_SUPERCUP_CODE,
      primaryCountryName: '墨西哥',
      create: { code: MEXICO_LIGA_MX_SUPERCUP_CODE, ...profile },
      update: profile,
      forceProfileFields: true
    },
    scope: { countryNames: ['墨西哥'] },
    editions: validateOnly ? MEXICO_LIGA_MX_SUPERCUP_PATCHES : [],
    buildStandings: (edition) => edition.standings,
    expected: validateOnly ? { editions: 2, standings: 4 } : { editions: 0, standings: 0 },
    validateOnly,
    completedMessage: '墨西哥联赛超级杯赛事资料已建立。'
  });
  if (validateOnly) return;
  await runCompetitionPatchSeed({
    prisma,
    patches: MEXICO_LIGA_MX_SUPERCUP_PATCHES,
    expected: { editions: 2, standings: 4 },
    completedMessage: '墨西哥联赛超级杯两届 / 库内四队四条冠亚军荣誉录入完成。'
  });
}

void runSeed(prisma, main);
