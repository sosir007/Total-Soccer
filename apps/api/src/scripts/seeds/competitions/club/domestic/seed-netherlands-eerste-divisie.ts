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
  NETHERLANDS_EERSTE_DIVISIE_CLUBS,
  NETHERLANDS_EERSTE_DIVISIE_CODE,
  NETHERLANDS_EERSTE_DIVISIE_PATCHES,
  NETHERLANDS_EERSTE_DIVISIE_URL
} from '../../../../data/competition-results/club/domestic/netherlands-eerste-divisie.js';

const prisma = new PrismaClient();

async function main() {
  const validateOnly = process.argv.includes('--validate-only');
  const clubs = await prisma.club.findMany({
    where: { uid: { in: NETHERLANDS_EERSTE_DIVISIE_CLUBS.map((club) => club.uid!) } },
    select: { uid: true, name: true }
  });
  for (const expected of NETHERLANDS_EERSTE_DIVISIE_CLUBS) {
    const matches = clubs.filter((club) => club.uid === expected.uid);
    if (matches.length !== 1 || matches[0].name !== expected.name) {
      throw new Error(`Expected one existing club: ${expected.uid} / ${expected.name}`);
    }
  }

  const profile = {
    name: '荷兰足球乙级联赛',
    englishName: 'Eerste Divisie',
    shortName: '荷乙',
    alias:
      '荷兰乙级联赛、Keuken Kampioen Divisie、Jupiler League、Gouden Gids Divisie、Toto Divisie',
    externalUrl: NETHERLANDS_EERSTE_DIVISIE_URL,
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.COUNTRY,
    category: '国内',
    level: '二级',
    format: '联赛',
    description:
      '1956-57 创办的荷兰全国第二级联赛，历史冠名归入同一赛事。按赛季最终积分榜录前三名，阶段冠军及升级附加赛不改写冠亚季军，二队成绩不转给母队。使用国内二级联赛及荷兰系数 0.65，无规模或频率换算。',
    lifecycleStatus: LifecycleStatus.CURRENT,
    dataComplete: false,
    dataUpdatedAt: new Date('2026-11-26T00:00:00.000Z'),
    dataRemark:
      '截至 2025-26 已补库内四家一线队 14 届 / 15 条（4 冠、6 亚、5 季）；含用户确认计入乌德勒支的 1964-65 亚军。库外球队及二队名次留空。Alkmaar ’54 的 1956-57 A 组亚军、1959-60 B 组冠军暂不并入 AZ；2019-20 中止，不建正常荣誉；2026-27 进行中。',
    enabled: true,
    includeInStats: true,
    sortOrder: 7840
  };

  // 实际写入使用 patch，保留已有名次 ID 和球员关联；不新建或修改俱乐部。
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['荷兰']),
    clubs: validateOnly ? NETHERLANDS_EERSTE_DIVISIE_CLUBS : [],
    competition: {
      code: NETHERLANDS_EERSTE_DIVISIE_CODE,
      primaryCountryName: '荷兰',
      create: { code: NETHERLANDS_EERSTE_DIVISIE_CODE, ...profile },
      update: profile
    },
    scope: { countryNames: ['荷兰'] },
    editions: validateOnly ? NETHERLANDS_EERSTE_DIVISIE_PATCHES : [],
    buildStandings: (edition) => edition.standings,
    expected: validateOnly ? { editions: 14, standings: 15 } : { editions: 0, standings: 0 },
    allowPartialStandings: true,
    validateOnly,
    completedMessage: '荷兰足球乙级联赛赛事本体已建立。'
  });
  if (validateOnly) return;

  await runCompetitionPatchSeed({
    prisma,
    patches: NETHERLANDS_EERSTE_DIVISIE_PATCHES,
    expected: { editions: 14, standings: 15 },
    completedMessage: '荷兰足球乙级联赛录入完成：14 届 / 15 条荣誉。'
  });
}

void runSeed(prisma, main);
