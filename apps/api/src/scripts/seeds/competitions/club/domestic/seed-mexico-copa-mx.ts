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
  MEXICO_COPA_MX_CLUBS,
  MEXICO_COPA_MX_CODE,
  MEXICO_COPA_MX_PATCHES,
  MEXICO_COPA_MX_URL
} from '../../../../data/competition-results/club/domestic/mexico-copa-mx.js';

const prisma = new PrismaClient();

async function main() {
  const validateOnly = process.argv.includes('--validate-only');
  for (const club of MEXICO_COPA_MX_CLUBS) {
    const matches = await prisma.club.findMany({
      where: { OR: [{ uid: club.uid }, { name: club.name }] },
      select: { uid: true, name: true }
    });
    if (matches.length !== 1 || matches[0].uid !== club.uid || matches[0].name !== club.name) {
      throw new Error(`现有俱乐部缺失或UID/名称冲突：${club.name}（${club.uid}）。`);
    }
  }

  const profile = {
    name: '墨西哥杯',
    englishName: 'Copa MX',
    shortName: '墨西哥杯',
    alias: 'Copa México、Copa Presidente、Mexican Cup',
    externalUrl: MEXICO_COPA_MX_URL,
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.COUNTRY,
    category: '国内',
    level: '一级',
    format: '杯赛',
    lifecycleStatus: LifecycleStatus.DISCONTINUED,
    description:
      '墨西哥全国性杯赛，1932年创办；本库先记录1942-43起职业时代。2012年复办后每年度周期分开幕杯与闭幕杯，2019-20恢复整季一届，自2020年后未举办。',
    dataComplete: false,
    dataUpdatedAt: new Date('2026-12-02T00:00:00.000Z'),
    dataRemark:
      '职业时代1942-43至2019-20共56届，关联库内17队46冠、40亚共86条；15家未入库球队的名次留空。未录业余时代，不推定季殿军。2012-13至2018-19两杯冠军分摊，2019-20单杯不分摊。',
    enabled: true,
    includeInStats: true,
    sortOrder: 3791
  };
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['墨西哥']),
    clubs: validateOnly ? MEXICO_COPA_MX_CLUBS : [],
    competition: {
      code: MEXICO_COPA_MX_CODE,
      primaryCountryName: '墨西哥',
      create: { code: MEXICO_COPA_MX_CODE, ...profile },
      update: profile,
      forceProfileFields: true
    },
    scope: { countryNames: ['墨西哥'] },
    editions: validateOnly ? MEXICO_COPA_MX_PATCHES : [],
    buildStandings: (edition) => edition.standings,
    expected: validateOnly ? { editions: 56, standings: 86 } : { editions: 0, standings: 0 },
    allowPartialStandings: true,
    validateOnly,
    completedMessage: '墨西哥杯赛事资料已建立。'
  });
  if (validateOnly) return;

  await runCompetitionPatchSeed({
    prisma,
    patches: MEXICO_COPA_MX_PATCHES,
    expected: { editions: 56, standings: 86 },
    completedMessage: '墨西哥杯56届 / 库内17队86条冠亚军荣誉录入完成。'
  });
}

void runSeed(prisma, main);
