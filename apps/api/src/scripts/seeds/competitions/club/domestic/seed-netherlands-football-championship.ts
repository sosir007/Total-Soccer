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
  NETHERLANDS_FOOTBALL_CHAMPIONSHIP_CLUBS,
  NETHERLANDS_FOOTBALL_CHAMPIONSHIP_CODE,
  NETHERLANDS_FOOTBALL_CHAMPIONSHIP_PATCHES,
  NETHERLANDS_FOOTBALL_CHAMPIONSHIP_URL
} from '../../../../data/competition-results/club/domestic/netherlands-football-championship.js';

const prisma = new PrismaClient();

async function main() {
  const validateOnly = process.argv.includes('--validate-only');
  const clubs = await prisma.club.findMany({
    where: { uid: { in: NETHERLANDS_FOOTBALL_CHAMPIONSHIP_CLUBS.map((club) => club.uid!) } },
    select: { uid: true, name: true }
  });
  for (const expected of NETHERLANDS_FOOTBALL_CHAMPIONSHIP_CLUBS) {
    const matches = clubs.filter((club) => club.uid === expected.uid);
    if (matches.length !== 1 || matches[0].name !== expected.name) {
      throw new Error(`Expected one existing club: ${expected.uid} / ${expected.name}`);
    }
  }

  const profile = {
    name: '荷兰足球锦标赛',
    englishName: 'Netherlands Football League Championship',
    shortName: '荷兰锦标赛',
    alias: 'Dutch Football Championship、荷兰全国足球锦标赛',
    externalUrl: NETHERLANDS_FOOTBALL_CHAMPIONSHIP_URL,
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.COUNTRY,
    category: '国内',
    level: '一级',
    format: '联赛',
    description:
      '现代荷甲成立前的荷兰全国冠军赛，最后一届为 1955-56。只取全国决赛阶段可确认的库内球队前三名，不计地区名次；使用国内一级联赛及荷兰系数 0.65。',
    lifecycleStatus: LifecycleStatus.DISCONTINUED,
    dataComplete: false,
    dataUpdatedAt: new Date('2026-11-26T00:00:00.000Z'),
    dataRemark:
      '已核对库内五家俱乐部全国前三名，录入 29 届 / 43 条；含用户确认计入乌德勒支的 1953-54 亚军。库外球队留空。1939-40 战时冠军按通行累计计入；1944-45 停赛，不建荣誉。',
    enabled: true,
    includeInStats: true,
    sortOrder: 7840
  };

  // 先校验全部数据；实际执行只建立赛事本体，再用 patch 保留名次 ID 和球员关联。
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['荷兰']),
    clubs: validateOnly ? NETHERLANDS_FOOTBALL_CHAMPIONSHIP_CLUBS : [],
    competition: {
      code: NETHERLANDS_FOOTBALL_CHAMPIONSHIP_CODE,
      primaryCountryName: '荷兰',
      create: { code: NETHERLANDS_FOOTBALL_CHAMPIONSHIP_CODE, ...profile },
      update: profile
    },
    scope: { countryNames: ['荷兰'] },
    editions: validateOnly ? NETHERLANDS_FOOTBALL_CHAMPIONSHIP_PATCHES : [],
    buildStandings: (edition) => edition.standings,
    expected: validateOnly ? { editions: 29, standings: 43 } : { editions: 0, standings: 0 },
    allowPartialStandings: true,
    validateOnly,
    completedMessage: '荷兰足球锦标赛赛事本体已建立。'
  });
  if (validateOnly) return;

  await runCompetitionPatchSeed({
    prisma,
    patches: NETHERLANDS_FOOTBALL_CHAMPIONSHIP_PATCHES,
    expected: { editions: 29, standings: 43 },
    completedMessage: '荷兰足球锦标赛录入完成：29 届 / 43 条荣誉。'
  });
}

void runSeed(prisma, main);
