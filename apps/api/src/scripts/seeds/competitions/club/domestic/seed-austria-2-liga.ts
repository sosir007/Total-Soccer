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
  AUSTRIA_2_LIGA_CLUBS,
  AUSTRIA_2_LIGA_CODE,
  AUSTRIA_2_LIGA_PATCHES,
  AUSTRIA_2_LIGA_URL
} from '../../../../data/competition-results/club/domestic/austria-2-liga.js';

const prisma = new PrismaClient();

async function main() {
  const validateOnly = process.argv.includes('--validate-only');
  for (const club of AUSTRIA_2_LIGA_CLUBS) {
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
    name: '奥地利足球乙级联赛',
    shortName: '奥乙',
    englishName: 'Austrian Football Second League',
    alias:
      '2. Liga、2. Division、2. Bundesliga、Erste Division、Erste Liga、Nationalliga、ADMIRAL 2. Liga',
    externalUrl: AUSTRIA_2_LIGA_URL,
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.COUNTRY,
    category: '国内',
    level: '二级',
    format: '联赛',
    lifecycleStatus: LifecycleStatus.CURRENT,
    description:
      '1974-75重建的奥地利全国第二级别联赛，历经Nationalliga、2. Division、Erste Division与Erste Liga等名称，2018-19起称2. Liga。1985-93实行一、二级混合升降级附加赛，阶段名次与正式二级荣誉分开核对。',
    dataComplete: false,
    dataUpdatedAt: new Date('2026-12-03T00:00:00.000Z'),
    dataRemark:
      '1974-75至2025-26共52届，仅关联库内两队4冠1亚1季共6条。44个普通赛季取最终前三；1985-86至1992-93混合附加赛时期名次待核留空，1990-91老林茨仅确认附加赛第一并升级，撤下此前冠军关联，不计分。库外球队不新增，二队及列弗宁不归母队。蓝白林茨沿用用户确认的老FC林茨历史合并备注；1974年前历史第二级别暂不并入。奥地利系数0.5后冠军1分、亚军0.4分、季军0.25分，每季单冠不折半。',
    enabled: true,
    includeInStats: true,
    sortOrder: 7553
  };
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['奥地利']),
    clubs: validateOnly ? AUSTRIA_2_LIGA_CLUBS : [],
    competition: {
      code: AUSTRIA_2_LIGA_CODE,
      primaryCountryName: '奥地利',
      create: { code: AUSTRIA_2_LIGA_CODE, ...profile },
      update: profile,
      forceProfileFields: true
    },
    scope: { countryNames: ['奥地利'] },
    editions: validateOnly ? AUSTRIA_2_LIGA_PATCHES : [],
    buildStandings: (edition) => edition.standings,
    expected: validateOnly ? { editions: 52, standings: 6 } : { editions: 0, standings: 0 },
    allowPartialStandings: true,
    validateOnly,
    completedMessage: '奥地利足球乙级联赛赛事资料已建立。'
  });
  if (validateOnly) return;
  // 补丁仅增改名次，需精确撤下此前误关联的争议冠军。
  await prisma.$transaction(async (tx) => {
    const disputed = await tx.competitionStanding.findMany({
      where: {
        edition: { competition: { code: AUSTRIA_2_LIGA_CODE }, name: '1990-91' },
        club: { uid: '137962', name: '蓝白林茨' },
        placement: CompetitionStandingPlacement.CHAMPION
      },
      select: { id: true, _count: { select: { playerTeamHonors: true } } }
    });
    if (disputed.some((row) => row._count.playerTeamHonors > 0)) {
      throw new Error('1990-91争议冠军存在球员关联，需先核对球员荣誉后再撤下。');
    }
    await tx.competitionStanding.deleteMany({
      where: { id: { in: disputed.map((row) => row.id) } }
    });
  });
  await runCompetitionPatchSeed({
    prisma,
    patches: AUSTRIA_2_LIGA_PATCHES,
    expected: { editions: 52, standings: 6 },
    completedMessage: '奥乙52届 / 库内两队6条已核实冠亚季军荣誉录入完成。'
  });
}

void runSeed(prisma, main);
