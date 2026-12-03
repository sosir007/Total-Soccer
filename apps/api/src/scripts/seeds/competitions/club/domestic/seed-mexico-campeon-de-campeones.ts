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
  MEXICO_CAMPEON_DE_CAMPEONES_CLUBS,
  MEXICO_CAMPEON_DE_CAMPEONES_CODE,
  MEXICO_CAMPEON_DE_CAMPEONES_PATCHES,
  MEXICO_CAMPEON_DE_CAMPEONES_URL
} from '../../../../data/competition-results/club/domestic/mexico-campeon-de-campeones.js';

const prisma = new PrismaClient();

async function main() {
  const validateOnly = process.argv.includes('--validate-only');
  for (const club of MEXICO_CAMPEON_DE_CAMPEONES_CLUBS) {
    const matches = await prisma.club.findMany({
      where: { OR: [{ uid: club.uid }, { name: club.name }] },
      select: { uid: true, name: true }
    });
    if (matches.length !== 1 || matches[0].uid !== club.uid || matches[0].name !== club.name) {
      throw new Error(`现有俱乐部缺失或UID/名称冲突：${club.name}（${club.uid}）。`);
    }
  }

  const profile = {
    name: '墨西哥冠军杯',
    englishName: 'Campeón de Campeones',
    shortName: '墨西哥冠军杯',
    alias: '墨西哥冠军之冠杯、Champion of Champions',
    externalUrl: MEXICO_CAMPEON_DE_CAMPEONES_URL,
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.COUNTRY,
    category: '国内',
    level: '三级',
    format: '杯赛',
    lifecycleStatus: LifecycleStatus.CURRENT,
    description:
      '墨西哥全国超级杯性质赛事，1942年创办，本库先录1943年起职业时代。早期由联赛冠军对杯赛冠军，2003年起改为联赛开幕赛冠军对闭幕赛冠军；官方直接授杯的年份只记冠军。与Supercopa MX、Supercopa de la Liga MX及Campeones Cup分别独立。',
    dataComplete: false,
    dataUpdatedAt: new Date('2026-12-02T00:00:00.000Z'),
    dataRemark:
      '1943至2026职业时代52届，关联库内14队44冠、36亚共80条，8家库外球队名次留空。7届直接授杯只录冠军；1942业余时代暂不录入，停办、2020取消及非官方头衔不录。国内三级杯赛，墨西哥默认系数0.5后冠军0.5分、亚军0.25分，不作短赛季折半。',
    enabled: true,
    includeInStats: true,
    sortOrder: 3792
  };
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['墨西哥']),
    clubs: validateOnly ? MEXICO_CAMPEON_DE_CAMPEONES_CLUBS : [],
    competition: {
      code: MEXICO_CAMPEON_DE_CAMPEONES_CODE,
      primaryCountryName: '墨西哥',
      create: { code: MEXICO_CAMPEON_DE_CAMPEONES_CODE, ...profile },
      update: profile,
      forceProfileFields: true
    },
    scope: { countryNames: ['墨西哥'] },
    editions: validateOnly ? MEXICO_CAMPEON_DE_CAMPEONES_PATCHES : [],
    buildStandings: (edition) => edition.standings,
    expected: validateOnly ? { editions: 52, standings: 80 } : { editions: 0, standings: 0 },
    allowPartialStandings: true,
    validateOnly,
    completedMessage: '墨西哥冠军杯赛事资料已建立。'
  });
  if (validateOnly) return;

  await runCompetitionPatchSeed({
    prisma,
    patches: MEXICO_CAMPEON_DE_CAMPEONES_PATCHES,
    expected: { editions: 52, standings: 80 },
    completedMessage: '墨西哥冠军杯52届 / 库内14队80条冠亚军荣誉录入完成。'
  });
}

void runSeed(prisma, main);
