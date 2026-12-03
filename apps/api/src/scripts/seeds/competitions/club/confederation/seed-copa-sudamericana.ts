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
  buildCopaSudamericanaStandings,
  COPA_SUDAMERICANA_REQUIRED_CLUBS,
  COPA_SUDAMERICANA_RESULTS
} from '../../../../data/competition-results/club/confederation/copa-sudamericana.js';

const prisma = new PrismaClient();

function getCopaSudamericanaEditionUrl(year: number) {
  return `https://en.wikipedia.org/wiki/${year}_Copa_Sudamericana`;
}

function getResultYear(year: number | undefined) {
  if (year === undefined) {
    throw new Error('Copa Sudamericana edition year is required to build external URL.');
  }

  return year;
}

async function main() {
  const validateOnly = process.argv.includes('--validate-only');
  const pendingUids = new Set(['88', '419', '317', '104750']);
  for (const club of COPA_SUDAMERICANA_REQUIRED_CLUBS) {
    const matches = await prisma.club.findMany({
      where: { OR: [{ uid: club.uid }, { name: club.name }] },
      select: { uid: true, name: true }
    });
    if (validateOnly && !matches.length && pendingUids.has(club.uid!)) continue;
    if (matches.length !== 1 || matches[0].uid !== club.uid || matches[0].name !== club.name) {
      throw new Error(
        `俱乐部缺失或UID/名称冲突：${club.name}（${club.uid}）；请先运行seed-sudamericana-clubs。`
      );
    }
  }
  const patches = COPA_SUDAMERICANA_RESULTS.map((result) => ({
    ...result,
    competitionCode: 'COPA_SUDAMERICANA',
    standingMode: result.standingMode!,
    externalUrl: getCopaSudamericanaEditionUrl(getResultYear(result.year)),
    standings: buildCopaSudamericanaStandings(result)
  }));
  const profile = {
    name: '南美足联杯',
    englishName: 'Copa Sudamericana',
    shortName: '南美杯',
    alias: null,
    externalUrl: 'https://en.wikipedia.org/wiki/Copa_Sudamericana',
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.CONFEDERATION,
    category: '洲际',
    level: '二级',
    format: '杯赛',
    description: '南美足联现行二级俱乐部洲际杯赛，2002年创办；与1992-1999年的Copa CONMEBOL独立。',
    lifecycleStatus: LifecycleStatus.CURRENT,
    dataComplete: false,
    dataUpdatedAt: new Date('2026-12-02T00:00:00.000Z'),
    dataRemark:
      '2002-2026共25届，库内31队25冠、20亚共45条；2004玻利瓦尔、2010戈亚斯、2012蒂格雷、2013庞特普雷塔、2019阿根廷科隆未入库，亚军留空。只录冠亚军，无季殿军；一年一届不作折半。',
    enabled: true,
    includeInStats: true,
    sortOrder: 62
  };
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries([
      '阿根廷',
      '巴西',
      '智利',
      '哥伦比亚',
      '厄瓜多尔',
      '墨西哥',
      '秘鲁'
    ]),
    clubs: validateOnly ? COPA_SUDAMERICANA_REQUIRED_CLUBS : [],
    competition: {
      code: 'COPA_SUDAMERICANA',
      primaryConfederationCode: 'CONMEBOL',
      create: {
        code: 'COPA_SUDAMERICANA',
        ...profile
      },
      update: {
        ...profile,
        countryId: null
      },
      forceProfileFields: true
    },
    scope: {
      confederationCodes: ['CONMEBOL']
    },
    editions: validateOnly ? patches : [],
    buildStandings: (edition) => edition.standings,
    expected: validateOnly ? { editions: 25, standings: 45 } : { editions: 0, standings: 0 },
    allowPartialStandings: true,
    validateOnly,
    completedMessage: '南美足联杯赛事资料已更新。'
  });
  if (validateOnly) return;

  await runCompetitionPatchSeed({
    prisma,
    patches,
    expected: { editions: 25, standings: 45 },
    completedMessage: '南美足联杯25届、45条冠亚军荣誉录入完成，保留原届次和荣誉关联ID。'
  });
}

void runSeed(prisma, main);
