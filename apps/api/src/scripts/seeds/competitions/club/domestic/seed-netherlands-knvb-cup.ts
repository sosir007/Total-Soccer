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
  NETHERLANDS_KNVB_CUP_CLUBS,
  NETHERLANDS_KNVB_CUP_CODE,
  NETHERLANDS_KNVB_CUP_PATCHES,
  NETHERLANDS_KNVB_CUP_URL
} from '../../../../data/competition-results/club/domestic/netherlands-knvb-cup.js';

const prisma = new PrismaClient();

async function main() {
  const validateOnly = process.argv.includes('--validate-only');
  const clubs = await prisma.club.findMany({
    where: { uid: { in: NETHERLANDS_KNVB_CUP_CLUBS.map((club) => club.uid!) } },
    select: { uid: true, name: true }
  });
  for (const expected of NETHERLANDS_KNVB_CUP_CLUBS) {
    const matches = clubs.filter((club) => club.uid === expected.uid);
    if (matches.length !== 1 || matches[0].name !== expected.name) {
      throw new Error(`Expected one existing club: ${expected.uid} / ${expected.name}`);
    }
  }

  const profile = {
    name: '荷兰杯',
    englishName: 'KNVB Cup',
    shortName: '荷兰杯',
    alias:
      '荷兰足协杯、KNVB Beker、Dutch Cup、Amstel Cup、Gatorade Cup、TOTO KNVB Beker、Eurojackpot KNVB Beker',
    externalUrl: NETHERLANDS_KNVB_CUP_URL,
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.COUNTRY,
    category: '国内',
    level: '一级',
    format: '杯赛',
    description:
      '荷兰足协主办的全国性杯赛，首届为 1898-99；历次冠名归入同一赛事。只补库内俱乐部冠亚军，2019-20 决赛取消，无冠军或亚军。使用国内一级杯赛及荷兰系数 0.65，无规模或频率换算。',
    lifecycleStatus: LifecycleStatus.CURRENT,
    dataComplete: false,
    dataUpdatedAt: new Date('2026-11-26T00:00:00.000Z'),
    dataRemark:
      '截至 2025-26 已核对库内七家俱乐部，录入 67 届 / 91 条荣誉（57 冠、34 亚），库外球队留空。2019-20 决赛取消，不建正常荣誉；1997-98 季军赛不纳入本批冠亚军范围；2026-27 进行中。',
    enabled: true,
    includeInStats: true,
    sortOrder: 7840
  };

  // 实际写入使用 patch，保留已有名次 ID 和球员关联；不新建或修改俱乐部。
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['荷兰']),
    clubs: validateOnly ? NETHERLANDS_KNVB_CUP_CLUBS : [],
    competition: {
      code: NETHERLANDS_KNVB_CUP_CODE,
      primaryCountryName: '荷兰',
      create: { code: NETHERLANDS_KNVB_CUP_CODE, ...profile },
      update: profile
    },
    scope: { countryNames: ['荷兰'] },
    editions: validateOnly ? NETHERLANDS_KNVB_CUP_PATCHES : [],
    buildStandings: (edition) => edition.standings,
    expected: validateOnly ? { editions: 67, standings: 91 } : { editions: 0, standings: 0 },
    allowPartialStandings: true,
    validateOnly,
    completedMessage: '荷兰杯赛事本体已建立。'
  });
  if (validateOnly) return;

  await runCompetitionPatchSeed({
    prisma,
    patches: NETHERLANDS_KNVB_CUP_PATCHES,
    expected: { editions: 67, standings: 91 },
    completedMessage: '荷兰杯录入完成：67 届 / 91 条荣誉。'
  });
}

void runSeed(prisma, main);
