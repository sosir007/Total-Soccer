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
  NETHERLANDS_SUPER_CUP_CLUBS,
  NETHERLANDS_SUPER_CUP_CODE,
  NETHERLANDS_SUPER_CUP_PATCHES,
  NETHERLANDS_SUPER_CUP_URL
} from '../../../../data/competition-results/club/domestic/netherlands-super-cup.js';

const prisma = new PrismaClient();

async function main() {
  const validateOnly = process.argv.includes('--validate-only');
  const clubs = await prisma.club.findMany({
    where: { uid: { in: NETHERLANDS_SUPER_CUP_CLUBS.map((club) => club.uid!) } },
    select: { uid: true, name: true }
  });
  for (const expected of NETHERLANDS_SUPER_CUP_CLUBS) {
    const matches = clubs.filter((club) => club.uid === expected.uid);
    if (matches.length !== 1 || matches[0].name !== expected.name) {
      throw new Error(`Expected one existing club: ${expected.uid} / ${expected.name}`);
    }
  }

  const profile = {
    name: '荷兰超级杯',
    englishName: 'Johan Cruyff Shield',
    shortName: '荷超杯',
    alias:
      '约翰·克鲁伊夫盾、克鲁伊夫盾、Johan Cruijff Schaal、Dutch Super Cup、Dutch Supercup、PTT Telecom Cup',
    externalUrl: NETHERLANDS_SUPER_CUP_URL,
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.COUNTRY,
    category: '国内',
    level: '三级',
    format: '杯赛',
    description:
      '荷兰足协主办的单场超级杯，由联赛冠军与杯赛冠军争冠，双冠时联赛亚军递补。1949 年首办，1991 年恢复，1996 年起称约翰·克鲁伊夫盾；历史名称归入同一赛事。采用比赛自然年，2020 年取消。使用国内三级杯赛及荷兰系数 0.65，无规模或频率换算。',
    lifecycleStatus: LifecycleStatus.CURRENT,
    dataComplete: false,
    dataUpdatedAt: new Date('2026-11-26T00:00:00.000Z'),
    dataRemark:
      '1991-2026 已补库内六家俱乐部 35 届 / 63 条荣誉（34 冠、29 亚）；2020 年取消，不建正常荣誉。1949 年两队、2014 年冠军 PEC Zwolle 及部分历届亚军未入库，名次留空；不按 1996 年改名拆分赛事。',
    enabled: true,
    includeInStats: true,
    sortOrder: 7840
  };

  // 实际写入使用 patch，保留已有名次 ID 和球员关联；不新建或修改俱乐部。
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['荷兰']),
    clubs: validateOnly ? NETHERLANDS_SUPER_CUP_CLUBS : [],
    competition: {
      code: NETHERLANDS_SUPER_CUP_CODE,
      primaryCountryName: '荷兰',
      create: { code: NETHERLANDS_SUPER_CUP_CODE, ...profile },
      update: profile
    },
    scope: { countryNames: ['荷兰'] },
    editions: validateOnly ? NETHERLANDS_SUPER_CUP_PATCHES : [],
    buildStandings: (edition) => edition.standings,
    expected: validateOnly ? { editions: 35, standings: 63 } : { editions: 0, standings: 0 },
    allowPartialStandings: true,
    validateOnly,
    completedMessage: '荷兰超级杯赛事本体已建立。'
  });
  if (validateOnly) return;

  await runCompetitionPatchSeed({
    prisma,
    patches: NETHERLANDS_SUPER_CUP_PATCHES,
    expected: { editions: 35, standings: 63 },
    completedMessage: '荷兰超级杯录入完成：35 届 / 63 条荣誉。'
  });
}

void runSeed(prisma, main);
