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
  MEXICO_SUPERCOPA_MX_CLUBS,
  MEXICO_SUPERCOPA_MX_CODE,
  MEXICO_SUPERCOPA_MX_PATCHES,
  MEXICO_SUPERCOPA_MX_URL
} from '../../../../data/competition-results/club/domestic/mexico-supercopa-mx.js';

const prisma = new PrismaClient();

async function main() {
  const validateOnly = process.argv.includes('--validate-only');
  for (const club of MEXICO_SUPERCOPA_MX_CLUBS) {
    const matches = await prisma.club.findMany({
      where: { OR: [{ uid: club.uid }, { name: club.name }] },
      select: { uid: true, name: true }
    });
    if (matches.length !== 1 || matches[0].uid !== club.uid || matches[0].name !== club.name) {
      throw new Error(`现有俱乐部缺失或UID/名称冲突：${club.name}（${club.uid}）。`);
    }
  }
  const profile = {
    name: '墨西哥超级杯',
    englishName: 'Supercopa MX',
    shortName: '墨超杯',
    alias: '墨西哥杯超级杯',
    externalUrl: MEXICO_SUPERCOPA_MX_URL,
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.COUNTRY,
    category: '国内',
    level: '三级',
    format: '杯赛',
    lifecycleStatus: LifecycleStatus.DISCONTINUED,
    description:
      '2014至2019年举办的墨西哥杯超级杯，原由两个短赛季的杯赛冠军争夺，部分年份按规则由其他球队替补。2014两回合，其后单场；与墨西哥冠军杯和墨西哥联赛超级杯独立。',
    dataComplete: false,
    dataUpdatedAt: new Date('2026-12-02T00:00:00.000Z'),
    dataRemark:
      '六届关联库内八队五冠五亚共十条。2016亚军韦拉克鲁斯、2017冠军克雷塔罗未入库，名次留空。国内三级杯赛，墨西哥系数0.5后冠军0.5分、亚军0.25分，不作短赛季折半。',
    enabled: true,
    includeInStats: true,
    sortOrder: 3796
  };
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['墨西哥']),
    clubs: validateOnly ? MEXICO_SUPERCOPA_MX_CLUBS : [],
    competition: {
      code: MEXICO_SUPERCOPA_MX_CODE,
      primaryCountryName: '墨西哥',
      create: { code: MEXICO_SUPERCOPA_MX_CODE, ...profile },
      update: profile,
      forceProfileFields: true
    },
    scope: { countryNames: ['墨西哥'] },
    editions: validateOnly ? MEXICO_SUPERCOPA_MX_PATCHES : [],
    buildStandings: (edition) => edition.standings,
    expected: validateOnly ? { editions: 6, standings: 10 } : { editions: 0, standings: 0 },
    allowPartialStandings: true,
    validateOnly,
    completedMessage: '墨西哥超级杯赛事资料已建立。'
  });
  if (validateOnly) return;
  await runCompetitionPatchSeed({
    prisma,
    patches: MEXICO_SUPERCOPA_MX_PATCHES,
    expected: { editions: 6, standings: 10 },
    completedMessage: '墨西哥超级杯六届 / 库内八队十条冠亚军荣誉录入完成。'
  });
}

void runSeed(prisma, main);
