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
  CONCACAF_GIANTS_CUP_CLUBS,
  CONCACAF_GIANTS_CUP_CODE,
  CONCACAF_GIANTS_CUP_PATCHES,
  CONCACAF_GIANTS_CUP_URL
} from '../../../../data/competition-results/club/confederation/concacaf-giants-cup.js';

const prisma = new PrismaClient();

async function main() {
  const validateOnly = process.argv.includes('--validate-only');
  for (const club of CONCACAF_GIANTS_CUP_CLUBS) {
    const matches = await prisma.club.findMany({
      where: { OR: [{ uid: club.uid }, { name: club.name }] },
      select: { uid: true, name: true }
    });
    if (matches.length !== 1 || matches[0].uid !== club.uid || matches[0].name !== club.name) {
      throw new Error(`现有俱乐部缺失或UID/名称冲突：${club.name}（${club.uid}）。`);
    }
  }

  const profile = {
    name: '中北美洲及加勒比海巨人杯',
    englishName: 'CONCACAF Giants Cup',
    shortName: '中北美巨人杯',
    alias: 'Copa de Gigantes、FC Giants Cup、中北美洲及加勒比海足球协会巨人杯',
    externalUrl: CONCACAF_GIANTS_CUP_URL,
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.CONFEDERATION,
    category: '洲际',
    level: '三级',
    format: '杯赛',
    lifecycleStatus: LifecycleStatus.DISCONTINUED,
    description:
      '中北美足联主办的正式俱乐部邀请赛事，2001年仅举办一届，12队来自8个会员协会，主要依据国内联赛上座率邀请。为替代优胜者杯而设，与中北美冠军杯独立；本项目保守按洲际三级杯赛计分，非官方等级认定。',
    dataComplete: false,
    dataUpdatedAt: new Date('2026-12-03T00:00:00.000Z'),
    dataRemark:
      '2001一届，库内三队冠亚季军已关联；危地马拉通讯队未入库，殿军留空。决赛美洲2-0华盛顿联，季军赛萨普里萨3-1通讯（RSSSF）。中北美足联系数0.55后冠军2.2分、亚军1.1分，季殿军不计分，不作频率或规模折减，不自动关联球员。',
    enabled: true,
    includeInStats: true,
    sortOrder: 42
  };
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['墨西哥', '美国', '哥斯达黎加']),
    clubs: validateOnly ? CONCACAF_GIANTS_CUP_CLUBS : [],
    competition: {
      code: CONCACAF_GIANTS_CUP_CODE,
      primaryConfederationCode: 'CONCACAF',
      create: { code: CONCACAF_GIANTS_CUP_CODE, ...profile },
      update: { ...profile, countryId: null },
      forceProfileFields: true
    },
    scope: { confederationCodes: ['CONCACAF'] },
    editions: validateOnly ? CONCACAF_GIANTS_CUP_PATCHES : [],
    buildStandings: (edition) => edition.standings,
    expected: validateOnly ? { editions: 1, standings: 3 } : { editions: 0, standings: 0 },
    allowPartialStandings: true,
    validateOnly,
    completedMessage: '中北美巨人杯赛事资料已建立。'
  });
  if (validateOnly) return;
  await runCompetitionPatchSeed({
    prisma,
    patches: CONCACAF_GIANTS_CUP_PATCHES,
    expected: { editions: 1, standings: 3 },
    completedMessage: '中北美巨人杯2001届 / 库内三队冠亚季军录入完成，殿军球队未入库。'
  });
}

void runSeed(prisma, main);
