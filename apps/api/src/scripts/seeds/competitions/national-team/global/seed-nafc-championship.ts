import {
  CompetitionScopeType,
  CompetitionTargetType,
  LifecycleStatus,
  PrismaClient
} from '@prisma/client';
import { runCompetitionSeed, runSeed } from '../../../../helpers/competition-seed.js';
import {
  buildCompetitionResultStandings,
  withStandingMode
} from '../../../../helpers/competition-results.js';
import { CONFEDERATION_SEEDS } from '../../../../helpers/seed-data.js';
import {
  NAFC_CHAMPIONSHIP_RESULTS,
  REQUIRED_COUNTRIES
} from '../../../../data/competition-results/national-team/global/nafc-championship.js';

const prisma = new PrismaClient();

async function main() {
  for (const country of REQUIRED_COUNTRIES) {
    const matches = await prisma.country.findMany({
      where: { OR: [{ uid: country.uid }, { name: country.name }] },
      select: { uid: true, name: true }
    });
    if (
      matches.length !== 1 ||
      matches[0].uid !== country.uid ||
      matches[0].name !== country.name
    ) {
      throw new Error(`现有国家队缺失或UID/名称冲突：${country.name}（${country.uid}）。`);
    }
  }

  const profile = {
    name: '北美足球锦标赛',
    englishName: 'NAFC Championship',
    shortName: '北美锦标赛',
    alias: '北美足联锦标赛、North American Championship',
    externalUrl:
      'https://en.wikipedia.org/wiki/North_American_Football_Confederation#NAFC_Championship',
    targetType: CompetitionTargetType.COUNTRY,
    scopeType: CompetitionScopeType.CUSTOM,
    category: '其他',
    level: '二级',
    format: '杯赛',
    description:
      '旧北美足联NAFC主办的成年男子国家队区域锦标赛，1947、1949两届均由墨西哥、古巴、美国三队参加。按国家队其他二级杯赛计分，与金杯赛、1990-91北美国家杯独立；历史足联归属在备注说明，范围关联其后继中北美足联。',
    lifecycleStatus: LifecycleStatus.DISCONTINUED,
    dataComplete: true,
    dataUpdatedAt: new Date('2026-12-04T00:00:00.000Z'),
    dataRemark:
      '1947、1949两届三队循环赛，六条冠亚季军已完整录入，无殿军。冠军2分、亚军1分、季军0.6分，不额外乘足联系数或频率、规模系数。1947提前结束但NAFC正式宣布冠军；1949兼作世界杯预选赛，不另计出线奖杯。只登记停办赛事，不自动关联球员。',
    enabled: true,
    includeInStats: true,
    sortOrder: 75
  };

  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS.filter((item) => item.code === 'CONCACAF'),
    countries: REQUIRED_COUNTRIES,
    competition: {
      code: 'NAFC_CHAMPIONSHIP',
      create: { code: 'NAFC_CHAMPIONSHIP', ...profile },
      update: { ...profile, countryId: null, confederationId: null }
    },
    scope: { confederationCodes: ['CONCACAF'] },
    editions: withStandingMode(NAFC_CHAMPIONSHIP_RESULTS),
    buildStandings: buildCompetitionResultStandings,
    expected: { editions: 2, standings: 6 },
    completedMessage: '北美足球锦标赛1947、1949两届 / 三支国家队冠亚季军录入完成。'
  });
}

void runSeed(prisma, main);
