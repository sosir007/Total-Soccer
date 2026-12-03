import {
  CompetitionScopeType,
  CompetitionTargetType,
  LifecycleStatus,
  PrismaClient
} from '@prisma/client';
import {
  runCompetitionPatchSeed,
  runCompetitionSeed,
  runSeed,
  type SeedClub,
  type SeedCompetitionPatch
} from './competition-seed.js';
import { CONFEDERATION_SEEDS, pickSeedCountries } from './seed-data.js';

type MexicoSecondTierSeed = {
  code: string;
  name: string;
  englishName: string;
  shortName: string;
  alias: string;
  externalUrl: string;
  lifecycleStatus: LifecycleStatus;
  description: string;
  dataRemark: string;
  sortOrder: number;
  clubs: SeedClub[];
  patches: SeedCompetitionPatch[];
  expected: { editions: number; standings: number };
};

export async function runMexicoSecondTierSeed(config: MexicoSecondTierSeed) {
  const prisma = new PrismaClient();
  await runSeed(prisma, async () => {
    const validateOnly = process.argv.includes('--validate-only');
    for (const club of config.clubs) {
      const matches = await prisma.club.findMany({
        where: { OR: [{ uid: club.uid }, { name: club.name }] },
        select: { uid: true, name: true }
      });
      if (matches.length !== 1 || matches[0].uid !== club.uid || matches[0].name !== club.name) {
        throw new Error(`现有俱乐部缺失或UID/名称冲突：${club.name}（${club.uid}）。`);
      }
    }
    const profile = {
      name: config.name,
      englishName: config.englishName,
      shortName: config.shortName,
      alias: config.alias,
      externalUrl: config.externalUrl,
      targetType: CompetitionTargetType.CLUB,
      scopeType: CompetitionScopeType.COUNTRY,
      category: '国内',
      level: '二级',
      format: '联赛',
      lifecycleStatus: config.lifecycleStatus,
      description: config.description,
      dataComplete: false,
      dataUpdatedAt: new Date('2026-12-02T00:00:00.000Z'),
      dataRemark: config.dataRemark,
      enabled: true,
      includeInStats: true,
      sortOrder: config.sortOrder
    };
    // 资料建档与名次补丁分开，重跑时保留名次ID及已关联的球员荣誉。
    await runCompetitionSeed({
      prisma,
      confederations: CONFEDERATION_SEEDS,
      countries: pickSeedCountries(['墨西哥']),
      clubs: validateOnly ? config.clubs : [],
      competition: {
        code: config.code,
        primaryCountryName: '墨西哥',
        create: { code: config.code, ...profile },
        update: profile,
        forceProfileFields: true
      },
      scope: { countryNames: ['墨西哥'] },
      editions: validateOnly ? config.patches : [],
      buildStandings: (edition) => edition.standings,
      expected: validateOnly ? config.expected : { editions: 0, standings: 0 },
      allowPartialStandings: true,
      validateOnly,
      completedMessage: `${config.name}赛事资料已建立。`
    });
    if (validateOnly) return;
    await runCompetitionPatchSeed({
      prisma,
      patches: config.patches,
      expected: config.expected,
      completedMessage: `${config.name}：${config.expected.editions}届 / ${config.expected.standings}条库内球队荣誉录入完成。`
    });
  });
}
