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
import { withStandingMode } from '../../../../helpers/competition-results.js';
import { CONFEDERATION_SEEDS, pickSeedCountries } from '../../../../helpers/seed-data.js';
import {
  buildEnglandFullMembersCupStandings,
  ENGLAND_FULL_MEMBERS_CUP_CLUBS,
  ENGLAND_FULL_MEMBERS_CUP_CODE,
  ENGLAND_FULL_MEMBERS_CUP_RESULTS,
  ENGLAND_FULL_MEMBERS_CUP_URL
} from '../../../../data/competition-results/club/domestic/england-full-members-cup.js';

const prisma = new PrismaClient();

async function main() {
  const validateOnly = process.argv.includes('--validate-only');
  const clubs = await prisma.club.findMany({
    where: { uid: { in: ENGLAND_FULL_MEMBERS_CUP_CLUBS.map((club) => club.uid!) } },
    select: { uid: true, name: true }
  });
  for (const expected of ENGLAND_FULL_MEMBERS_CUP_CLUBS) {
    const matches = clubs.filter((club) => club.uid === expected.uid);
    if (matches.length !== 1 || matches[0].name !== expected.name) {
      throw new Error(`Expected one existing club: ${expected.uid} / ${expected.name}`);
    }
  }

  const profile = {
    name: '英格兰会员杯',
    englishName: "Full Members' Cup",
    shortName: '会员杯',
    alias: 'Full Members Cup、Simod Cup、Zenith Data Systems Cup、英格兰正式会员杯',
    externalUrl: ENGLAND_FULL_MEMBERS_CUP_URL,
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.COUNTRY,
    category: '其他',
    level: '二级',
    format: '杯赛',
    description:
      '英格兰足球联赛于 1985-86 至 1991-92 举办的附加杯赛，面向当时甲级、乙级球队；共七届。本系统按俱乐部其他二级杯赛计分，冠军 1 分、亚军 0.5 分，不作频率或规模换算。',
    lifecycleStatus: LifecycleStatus.DISCONTINUED,
    dataComplete: true,
    dataUpdatedAt: new Date('2026-11-25T00:00:00.000Z'),
    dataRemark: '1985-86 至 1991-92 七届冠亚军完整录入，共 14 条结果；十一家俱乐部均复用库内实体。',
    enabled: true,
    includeInStats: true,
    sortOrder: 7650
  };

  // Validate all data without writes; normal runs create the definition first, then patch results.
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['英格兰']),
    clubs: validateOnly ? ENGLAND_FULL_MEMBERS_CUP_CLUBS : [],
    competition: {
      code: ENGLAND_FULL_MEMBERS_CUP_CODE,
      primaryCountryName: '英格兰',
      create: { code: ENGLAND_FULL_MEMBERS_CUP_CODE, ...profile },
      update: profile
    },
    scope: { countryNames: ['英格兰'] },
    editions: validateOnly ? withStandingMode(ENGLAND_FULL_MEMBERS_CUP_RESULTS) : [],
    buildStandings: buildEnglandFullMembersCupStandings,
    expected: validateOnly ? { editions: 7, standings: 14 } : { editions: 0, standings: 0 },
    validateOnly,
    completedMessage: 'England Full Members Cup definition seeded.'
  });

  if (validateOnly) return;

  // Patches retain standing IDs so reruns preserve player honors linked to the final.
  await runCompetitionPatchSeed({
    prisma,
    patches: withStandingMode(ENGLAND_FULL_MEMBERS_CUP_RESULTS).map((result) => ({
      ...result,
      competitionCode: ENGLAND_FULL_MEMBERS_CUP_CODE,
      standings: buildEnglandFullMembersCupStandings(result)
    })),
    expected: { editions: 7, standings: 14 },
    completedMessage: 'England Full Members Cup seed completed: 7 editions / 14 standings.'
  });
}

void runSeed(prisma, main);
