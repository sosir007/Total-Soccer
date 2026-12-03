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
  buildCopaInteramericanaStandings,
  COPA_INTERAMERICANA_REQUIRED_CLUBS,
  COPA_INTERAMERICANA_RESULTS,
  planCopaInteramericanaEditionMigration
} from '../../../../data/competition-results/club/global/copa-interamericana.js';

const prisma = new PrismaClient();
const code = 'COPA_INTERAMERICANA';

async function main() {
  const validateOnly = process.argv.includes('--validate-only');
  for (const club of COPA_INTERAMERICANA_REQUIRED_CLUBS) {
    const matches = await prisma.club.findMany({
      where: { OR: [{ uid: club.uid }, { name: club.name }] },
      select: { uid: true, name: true }
    });
    if (matches.length !== 1 || matches[0].uid !== club.uid || matches[0].name !== club.name) {
      throw new Error(`库内俱乐部缺失或UID/名称冲突：${club.name}（${club.uid}）。`);
    }
  }
  const patches = COPA_INTERAMERICANA_RESULTS.map((result) => ({
    ...result,
    competitionCode: code,
    standingMode: result.standingMode!,
    standings: buildCopaInteramericanaStandings(result)
  }));
  const profile = {
    name: '美洲洲际杯',
    englishName: 'Copa Interamericana',
    externalUrl: 'https://en.wikipedia.org/wiki/Copa_Interamericana',
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.GLOBAL,
    category: '国际',
    level: '四级',
    format: '杯赛',
    description:
      '南美足联与中北美及加勒比海足联的跨足联俱乐部赛事，1968至1998共18届，首届于1969年举行。通常由两足联冠军参加，部分届次由替补球队参加。',
    lifecycleStatus: LifecycleStatus.DISCONTINUED,
    dataComplete: false,
    dataUpdatedAt: new Date('2026-12-02T00:00:00.000Z'),
    dataRemark:
      '按所属届次归档1968-1998共18届，库内22队18冠14亚共32条；1974穆尼斯帕尔、1979 FAS、1985国防军、1994卡塔吉内斯未入库，亚军留空。实际比赛年份见备注，只有冠亚军，按国际四级杯赛2/1分计分。',
    enabled: true,
    includeInStats: true,
    sortOrder: 4
  };
  const seedProfile = async (client: PrismaClient, checkOnly: boolean) =>
    runCompetitionSeed({
      prisma: client,
      confederations: CONFEDERATION_SEEDS,
      countries: pickSeedCountries([
        '阿根廷',
        '巴西',
        '智利',
        '哥伦比亚',
        '哥斯达黎加',
        '墨西哥',
        '巴拉圭',
        '美国',
        '乌拉圭',
        '洪都拉斯'
      ]),
      clubs: checkOnly ? COPA_INTERAMERICANA_REQUIRED_CLUBS : [],
      competition: {
        code,
        create: { code, ...profile },
        update: { ...profile, confederationId: null, countryId: null },
        forceProfileFields: true
      },
      scope: { confederationCodes: ['CONMEBOL', 'CONCACAF'] },
      editions: checkOnly ? patches : [],
      buildStandings: (edition) => edition.standings,
      expected: checkOnly ? { editions: 18, standings: 32 } : { editions: 0, standings: 0 },
      allowPartialStandings: true,
      validateOnly: checkOnly,
      completedMessage: '美洲洲际杯赛事资料已更新。'
    });
  await seedProfile(prisma, true);

  if (validateOnly) {
    const competition = await prisma.competition.findUnique({
      where: { code },
      include: {
        editions: { include: { standings: { include: { club: { select: { uid: true } } } } } }
      }
    });
    const plan = planCopaInteramericanaEditionMigration(competition?.editions ?? []);
    if (competition) {
      await runCompetitionPatchSeed({
        prisma,
        patches: patches.map((patch) => ({
          ...patch,
          name: plan.find((item) => item.toName === patch.name)?.fromName ?? patch.name
        })),
        expected: { editions: 18, standings: 32 },
        validateOnly: true,
        completedMessage: '美洲洲际杯预检完成。'
      });
    }
    console.log(
      `美洲洲际杯预检通过，需调整${plan.filter((item) => item.fromName !== item.toName).length}个届次名称。`
    );
    return;
  }

  await prisma.$transaction(
    async (tx) => {
      const competition = await tx.competition.findUnique({
        where: { code },
        include: {
          editions: { include: { standings: { include: { club: { select: { uid: true } } } } } }
        }
      });
      const plan = planCopaInteramericanaEditionMigration(competition?.editions ?? []);
      const renames = plan.filter((item) => item.fromName !== item.toName);
      // 两阶段改名避免相邻届次占用目标名称；只更新届次，不重建名次或球员关联。
      for (const item of renames) {
        await tx.competitionEdition.update({
          where: { id: item.id },
          data: { name: `__interamericana_${item.id}` }
        });
      }
      for (const item of renames) {
        await tx.competitionEdition.update({ where: { id: item.id }, data: { name: item.toName } });
      }
      // 两个seed helper仅使用模型代理，因此可以共用本事务客户端。
      const client = tx as PrismaClient;
      await seedProfile(client, false);
      await runCompetitionPatchSeed({
        prisma: client,
        patches,
        expected: { editions: 18, standings: 32 },
        completedMessage: '美洲洲际杯18届32条冠亚军录入完成，已统一所属届次并保留原始关联ID。'
      });
    },
    { timeout: 60000, isolationLevel: 'Serializable' }
  );
}

void runSeed(prisma, main);
