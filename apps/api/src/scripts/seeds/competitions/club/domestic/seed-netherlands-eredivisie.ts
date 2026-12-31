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
import {
  NETHERLANDS_EREDIVISIE_CLUBS,
  NETHERLANDS_EREDIVISIE_CODE,
  NETHERLANDS_EREDIVISIE_PATCHES,
  NETHERLANDS_EREDIVISIE_URL
} from '../../../../data/competition-results/club/domestic/netherlands-eredivisie.js';

const prisma = new PrismaClient();

async function main() {
  const validateOnly = process.argv.includes('--validate-only');
  const clubs = await prisma.club.findMany({
    where: { uid: { in: NETHERLANDS_EREDIVISIE_CLUBS.map((club) => club.uid!) } },
    select: { uid: true, name: true }
  });
  for (const expected of NETHERLANDS_EREDIVISIE_CLUBS) {
    const matches = clubs.filter((club) => club.uid === expected.uid);
    if (matches.length !== 1 || matches[0].name !== expected.name) {
      throw new Error(`Expected one existing club: ${expected.uid} / ${expected.name}`);
    }
  }

  // 旧数据把费耶诺德的常规联赛第三名误记为季军；真正季军格罗宁根尚未入库。
  const obsoleteStandings = await prisma.competitionStanding.findMany({
    where: {
      edition: {
        competition: { code: NETHERLANDS_EREDIVISIE_CODE },
        name: '2005-06'
      },
      placement: CompetitionStandingPlacement.THIRD_PLACE,
      club: { uid: '1013', name: '费耶诺德' }
    },
    select: { id: true, _count: { select: { playerTeamHonors: true } } }
  });
  if (obsoleteStandings.some((standing) => standing._count.playerTeamHonors > 0)) {
    throw new Error('2005-06 费耶诺德旧季军记录已关联球员奖杯，须先核对个人归属。');
  }

  const profile = {
    name: '荷兰足球甲级联赛',
    englishName: 'Eredivisie',
    shortName: '荷甲',
    alias: '荷兰甲级联赛、荷兰足球顶级联赛',
    externalUrl: NETHERLANDS_EREDIVISIE_URL,
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.COUNTRY,
    category: '国内',
    level: '一级',
    format: '联赛',
    description:
      '1956-57 创立的荷兰全国顶级职业联赛。只补库内俱乐部官方最终前三名；2005-06 至 2007-08 包含欧战资格附加赛结果。2019-20 中止未授冠军，不录正常冠亚季军。使用国内一级联赛及荷兰系数 0.65。',
    lifecycleStatus: LifecycleStatus.CURRENT,
    dataComplete: false,
    dataUpdatedAt: new Date('2026-11-26T00:00:00.000Z'),
    dataRemark:
      '1956-57 至 2025-26 已补库内七家俱乐部前三名，录入 68 届 / 183 条；含用户确认计入乌德勒支的 1957-58 冠军。库外球队留空。2005-06、2007-08 已按附加赛后的官方最终排名修正；2005-06 季军格罗宁根未入库。1958-59 无库内前三；2019-20 中止无冠军；2026-27 进行中。',
    enabled: true,
    includeInStats: true,
    sortOrder: 7840
  };

  // 先校验全部数据；实际执行只建立赛事本体，再用 patch 保留名次 ID 和球员关联。
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['荷兰']),
    clubs: validateOnly ? NETHERLANDS_EREDIVISIE_CLUBS : [],
    competition: {
      code: NETHERLANDS_EREDIVISIE_CODE,
      primaryCountryName: '荷兰',
      create: { code: NETHERLANDS_EREDIVISIE_CODE, ...profile },
      update: profile
    },
    scope: { countryNames: ['荷兰'] },
    editions: validateOnly ? NETHERLANDS_EREDIVISIE_PATCHES : [],
    buildStandings: (edition) => edition.standings,
    expected: validateOnly ? { editions: 68, standings: 183 } : { editions: 0, standings: 0 },
    allowPartialStandings: true,
    validateOnly,
    completedMessage: '荷兰足球甲级联赛赛事本体已建立。'
  });
  if (validateOnly) return;

  // 通用 seed 保留已有说明；本次仅纠正计分名次口径的描述。
  await prisma.competition.update({
    where: { code: NETHERLANDS_EREDIVISIE_CODE },
    data: { description: profile.description }
  });

  await runCompetitionPatchSeed({
    prisma,
    patches: NETHERLANDS_EREDIVISIE_PATCHES,
    expected: { editions: 68, standings: 183 },
    completedMessage: '荷兰足球甲级联赛名次补录完成。'
  });

  // Patch 只补写非空项；单独撤下已确认错误且未关联球员奖杯的旧季军。
  if (obsoleteStandings.length) {
    const removed = await prisma.competitionStanding.deleteMany({
      where: {
        id: { in: obsoleteStandings.map((standing) => standing.id) },
        club: { uid: '1013', name: '费耶诺德' },
        playerTeamHonors: { none: {} }
      }
    });
    if (removed.count !== obsoleteStandings.length) {
      throw new Error('2005-06 旧季军记录状态已变更，请核对后重试。');
    }
  }
  console.log('荷兰足球甲级联赛录入完成：68 届 / 182 条荣誉。');
}

void runSeed(prisma, main);
