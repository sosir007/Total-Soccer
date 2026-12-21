import {
  CompetitionScopeType,
  CompetitionStandingPlacement,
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
import { SPAIN_SEGUNDA_DIVISION_RESULTS } from '../../../../data/competition-results/club/domestic/spain-segunda-division.js';
import { SPAIN_SEGUNDA_DIVISION_PATCHES } from '../../../../data/competition-patches/club/domestic/spain-segunda-division.js';

const prisma = new PrismaClient();

async function main() {
  const validateOnly = process.argv.includes('--validate-only');
  const obsoleteStandings = await prisma.competitionStanding.findMany({
    where: {
      edition: { competition: { code: 'SPAIN_SEGUNDA_DIVISION' }, name: '1989-90' },
      placement: CompetitionStandingPlacement.THIRD_PLACE,
      club: { uid: '1725', name: '西班牙人' }
    },
    select: { id: true, _count: { select: { playerTeamHonors: true } } }
  });
  if (obsoleteStandings.some((standing) => standing._count.playerTeamHonors > 0)) {
    throw new Error('1989-90 西班牙人旧季军已关联球员奖杯，须先核对个人归属。');
  }

  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['西班牙']),
    competition: {
      code: 'SPAIN_SEGUNDA_DIVISION',
      primaryCountryName: '西班牙',
      create: {
        code: 'SPAIN_SEGUNDA_DIVISION',
        name: '西班牙足球乙级联赛',
        englishName: 'Segunda Division',
        shortName: '西乙',
        alias: '西班牙乙级联赛、LaLiga Hypermotion',
        externalUrl: 'https://en.wikipedia.org/wiki/Segunda_Divisi%C3%B3n',
        targetType: CompetitionTargetType.CLUB,
        scopeType: CompetitionScopeType.COUNTRY,
        category: '国内',
        level: '二级',
        format: '联赛',
        description:
          '西班牙第二级职业足球联赛，自 1929 年起举办，当前商业名为 LaLiga Hypermotion。',
        lifecycleStatus: LifecycleStatus.CURRENT,
        enabled: true,
        includeInStats: true,
        sortOrder: 7961
      },
      update: {
        name: '西班牙足球乙级联赛',
        englishName: 'Segunda Division',
        shortName: '西乙',
        alias: '西班牙乙级联赛、LaLiga Hypermotion',
        externalUrl: 'https://en.wikipedia.org/wiki/Segunda_Divisi%C3%B3n',
        targetType: CompetitionTargetType.CLUB,
        scopeType: CompetitionScopeType.COUNTRY,
        category: '国内',
        level: '二级',
        format: '联赛',
        description:
          '西班牙第二级职业足球联赛，自 1929 年起举办，当前商业名为 LaLiga Hypermotion。',
        lifecycleStatus: LifecycleStatus.CURRENT,
        enabled: true,
        includeInStats: true,
        sortOrder: 7961
      }
    },
    scope: {
      countryNames: ['西班牙']
    },
    editions: SPAIN_SEGUNDA_DIVISION_RESULTS,
    buildStandings: () => [],
    expected: {
      editions: 0,
      standings: 0
    },
    validateOnly,
    completedMessage: 'Spain Segunda Division seed completed.'
  });

  // 定向修复已核实的三届，保留其他赛季和既有名次 ID。
  await runCompetitionPatchSeed({
    prisma,
    patches: SPAIN_SEGUNDA_DIVISION_PATCHES.filter((patch) =>
      ['1940-41', '1962-63', '1989-90'].includes(patch.name ?? '')
    ),
    validateOnly,
    completedMessage: '拉科鲁尼亚西乙季军及西班牙人北组亚军、升级名次口径已修正。'
  });
  if (validateOnly) return;

  // 实际第三名为库内尚无的毕尔巴鄂竞技B队；patch 空项不会撤销旧记录。
  if (obsoleteStandings.length) {
    const removed = await prisma.competitionStanding.deleteMany({
      where: {
        id: { in: obsoleteStandings.map((standing) => standing.id) },
        edition: { competition: { code: 'SPAIN_SEGUNDA_DIVISION' }, name: '1989-90' },
        placement: CompetitionStandingPlacement.THIRD_PLACE,
        club: { uid: '1725', name: '西班牙人' },
        playerTeamHonors: { none: {} }
      }
    });
    if (removed.count !== obsoleteStandings.length) {
      throw new Error('1989-90 西班牙人旧季军记录状态已变更，请核对后重试。');
    }
    console.log(`已撤销 ${removed.count} 条西班牙人 1989-90 错误季军记录。`);
  }
}

void runSeed(prisma, main);
