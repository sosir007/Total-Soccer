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
  AUSTRIA_CUP_CLUBS,
  AUSTRIA_CUP_CODE,
  AUSTRIA_CUP_PATCHES,
  AUSTRIA_CUP_URL
} from '../../../../data/competition-results/club/domestic/austria-cup.js';

const prisma = new PrismaClient();

async function main() {
  const validateOnly = process.argv.includes('--validate-only');
  for (const club of AUSTRIA_CUP_CLUBS) {
    const matches = await prisma.club.findMany({
      where: { OR: [{ uid: club.uid }, { name: club.name }] },
      select: { uid: true, name: true, countryRef: { select: { name: true } } }
    });
    if (
      matches.length !== 1 ||
      matches[0].uid !== club.uid ||
      matches[0].name !== club.name ||
      matches[0].countryRef?.name !== '奥地利'
    ) {
      throw new Error(`现有奥地利俱乐部缺失或UID/名称冲突：${club.name}（${club.uid}）。`);
    }
  }

  const profile = {
    name: '奥地利杯',
    englishName: 'Austrian Cup',
    shortName: '奥地利杯',
    alias: '奥地利足协杯、ÖFB-Cup、UNIQA ÖFB Cup、Wiener Cup',
    externalUrl: AUSTRIA_CUP_URL,
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.COUNTRY,
    category: '国内',
    level: '一级',
    format: '杯赛',
    lifecycleStatus: LifecycleStatus.CURRENT,
    description:
      '奥地利足球协会主办的全国性杯赛，1918-19首届，早期维也纳杯沿用同一历史。1930-31采用积分循环制，其他届次按最终决赛结果记录。1938-44德国杯、1945非官方解放杯及2007-08业余杯不并入。',
    dataComplete: false,
    dataUpdatedAt: new Date('2026-12-03T00:00:00.000Z'),
    dataRemark:
      '1918-19至2025-26共91届，关联库内五队50冠、35亚共85条；库外名次留空，仅冠亚军，不推定季殿军。蓝白林茨按用户确认历史合并口径关联老FC林茨1977-78、1993-94亚军并注明时名；萨尔茨堡沿用库内既有分段。国家系数0.5后冠军1.5分、亚军0.75分，不折半；不自动关联球员。',
    enabled: true,
    includeInStats: true,
    sortOrder: 7552
  };
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['奥地利']),
    clubs: validateOnly ? AUSTRIA_CUP_CLUBS : [],
    competition: {
      code: AUSTRIA_CUP_CODE,
      primaryCountryName: '奥地利',
      create: { code: AUSTRIA_CUP_CODE, ...profile },
      update: profile,
      forceProfileFields: true
    },
    scope: { countryNames: ['奥地利'] },
    editions: validateOnly ? AUSTRIA_CUP_PATCHES : [],
    buildStandings: (edition) => edition.standings,
    expected: validateOnly ? { editions: 91, standings: 85 } : { editions: 0, standings: 0 },
    allowPartialStandings: true,
    validateOnly,
    completedMessage: '奥地利杯赛事资料已建立。'
  });
  if (validateOnly) return;

  await runCompetitionPatchSeed({
    prisma,
    patches: AUSTRIA_CUP_PATCHES,
    expected: { editions: 91, standings: 85 },
    completedMessage: '奥地利杯91届 / 库内五队85条冠亚军荣誉录入完成。'
  });
}

void runSeed(prisma, main);
