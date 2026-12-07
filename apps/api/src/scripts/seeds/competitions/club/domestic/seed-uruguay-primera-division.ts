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
  URUGUAY_PRIMERA_DIVISION_CLUBS,
  URUGUAY_PRIMERA_DIVISION_CODE,
  URUGUAY_PRIMERA_DIVISION_PATCHES,
  URUGUAY_PRIMERA_DIVISION_URL
} from '../../../../data/competition-results/club/domestic/uruguay-primera-division.js';

const prisma = new PrismaClient();
const expected = { editions: 123, standings: 237 };

async function main() {
  const validateOnly = process.argv.includes('--validate-only');
  for (const club of URUGUAY_PRIMERA_DIVISION_CLUBS) {
    const matches = await prisma.club.findMany({
      where: { OR: [{ uid: club.uid }, { name: club.name }] },
      select: { uid: true, name: true, countryRef: { select: { name: true } } }
    });
    if (
      matches.length !== 1 ||
      matches[0].uid !== club.uid ||
      matches[0].name !== club.name ||
      matches[0].countryRef?.name !== '乌拉圭'
    ) {
      throw new Error(`现有乌拉圭俱乐部缺失或UID/名称冲突：${club.name}（${club.uid}）。`);
    }
  }

  const profile = {
    name: '乌拉圭足球甲级联赛',
    englishName: 'Liga AUF Uruguaya',
    shortName: '乌甲',
    alias:
      '乌拉圭甲级联赛、Uruguayan Primera División、Campeonato Uruguayo、Liga Profesional de Primera División',
    externalUrl: URUGUAY_PRIMERA_DIVISION_URL,
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.COUNTRY,
    category: '国内',
    level: '一级',
    format: '联赛',
    lifecycleStatus: LifecycleStatus.CURRENT,
    description:
      '乌拉圭足球协会主办的顶级联赛，1900创办、1932职业化，业余和职业时代统一建档。仅取赛季最终荣誉，不把开幕赛、闭幕赛、中间赛或资格赛冠军重复作为乌甲总冠军；CURCC荣誉按通行队史连续口径关联佩纳罗尔并注明时名。',
    dataComplete: false,
    dataUpdatedAt: new Date('2026-12-07T00:00:00.000Z'),
    dataRemark:
      '1900-2026共123届，库内四队108冠93亚36季共237条，库外名次留空。1911国民实际第五；1947亚军未授予，亚季留空。停赛和未完赛年份、FUF平行赛事及1926临时委员会赛事不并入。2015-16和2016分别记录且冠军分各乘1/2；普通冠亚季为4/1.6/1分。不新增球队，不自动关联球员。',
    enabled: true,
    includeInStats: true,
    sortOrder: 16570
  };
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['乌拉圭']),
    clubs: validateOnly ? URUGUAY_PRIMERA_DIVISION_CLUBS : [],
    competition: {
      code: URUGUAY_PRIMERA_DIVISION_CODE,
      primaryCountryName: '乌拉圭',
      create: { code: URUGUAY_PRIMERA_DIVISION_CODE, ...profile },
      update: profile,
      forceProfileFields: true
    },
    scope: { countryNames: ['乌拉圭'] },
    editions: validateOnly ? URUGUAY_PRIMERA_DIVISION_PATCHES : [],
    buildStandings: (edition) => edition.standings,
    expected: validateOnly ? expected : { editions: 0, standings: 0 },
    allowPartialStandings: true,
    validateOnly,
    completedMessage: '乌拉圭足球甲级联赛赛事资料已建立。'
  });
  if (validateOnly) return;

  await runCompetitionPatchSeed({
    prisma,
    patches: URUGUAY_PRIMERA_DIVISION_PATCHES,
    expected,
    completedMessage: '乌甲123届 / 库内四队237条冠亚季军荣誉录入完成。'
  });

  // UID1918属于乌拉圭Danubio，旧导入英文名Dunarea误用了罗马尼亚队名。
  const danubio = await prisma.club.findFirstOrThrow({
    where: { uid: '1918', name: '多瑙河' },
    select: { id: true, englishName: true }
  });
  if (danubio.englishName === 'Dunarea') {
    await prisma.club.update({ where: { id: danubio.id }, data: { englishName: 'Danubio' } });
  }
}

void runSeed(prisma, main);
