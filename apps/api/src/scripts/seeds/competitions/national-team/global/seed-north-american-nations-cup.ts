import {
  CompetitionScopeType,
  CompetitionTargetType,
  LifecycleStatus,
  PrismaClient
} from '@prisma/client';
import { runCompetitionSeed, runSeed } from '../../../../helpers/competition-seed.js';
import { withStandingMode } from '../../../../helpers/competition-results.js';
import { CONFEDERATION_SEEDS } from '../../../../helpers/seed-data.js';
import {
  NORTH_AMERICAN_NATIONS_CUP_RESULTS,
  REQUIRED_COUNTRIES,
  buildNorthAmericanNationsCupStandings
} from '../../../../data/competition-results/national-team/global/north-american-nations-cup.js';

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
    name: '北美国家杯',
    englishName: 'North American Nations Cup',
    shortName: '北美国家杯',
    alias: '1990-1991北美国家杯、Corona 3-Nations Cup（1990届）',
    externalUrl: 'https://en.wikipedia.org/wiki/North_American_Nations_Cup',
    targetType: CompetitionTargetType.COUNTRY,
    scopeType: CompetitionScopeType.CUSTOM,
    category: '其他',
    level: '二级',
    format: '杯赛',
    description:
      '1990、1991年加拿大、墨西哥、美国参加的北美区域国家队赛事，据RSSSF原为友谊赛事，后获中北美足联正式认定。与旧NAFC锦标赛、金杯赛独立，按国家队其他二级杯赛计分；1990美国派B队、1991墨西哥分组派队，球员归属须逐人核实。',
    lifecycleStatus: LifecycleStatus.DISCONTINUED,
    dataComplete: true,
    dataUpdatedAt: new Date('2026-12-04T00:00:00.000Z'),
    dataRemark:
      '1990、1991两届三队循环赛、六条冠亚季军已完整录入，无殿军；1992取消不建届次。冠亚季2/1/0.6分，不额外折算系数。1990美国B队季军按已确认的国家代表队口径关联美国并计0.6分，届次及名次备注明确B队；不自动关联球员。',
    enabled: true,
    includeInStats: true,
    sortOrder: 76
  };

  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS.filter((item) => item.code === 'CONCACAF'),
    countries: REQUIRED_COUNTRIES,
    competition: {
      code: 'NORTH_AMERICAN_NATIONS_CUP',
      create: { code: 'NORTH_AMERICAN_NATIONS_CUP', ...profile },
      update: { ...profile, countryId: null, confederationId: null }
    },
    scope: { confederationCodes: ['CONCACAF'] },
    editions: withStandingMode(NORTH_AMERICAN_NATIONS_CUP_RESULTS),
    buildStandings: buildNorthAmericanNationsCupStandings,
    expected: { editions: 2, standings: 6 },
    completedMessage: '北美国家杯1990、1991两届 / 三支国家队冠亚季军录入完成。'
  });
}

void runSeed(prisma, main);
