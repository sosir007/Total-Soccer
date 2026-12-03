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
import { AUSTRIA_LINZ_HISTORY_REMARK } from '../data/competition-results/club/domestic/austria-top-flight-shared.js';

type AustriaTopFlightSeed = {
  code: string;
  name: string;
  shortName: string;
  englishName: string;
  alias: string;
  url: string;
  modern: boolean;
  clubs: SeedClub[];
  patches: SeedCompetitionPatch[];
  expected: { editions: number; standings: number };
};

export async function runAustriaTopFlightSeed(config: AustriaTopFlightSeed) {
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
      shortName: config.shortName,
      englishName: config.englishName,
      alias: config.alias,
      externalUrl: config.url,
      targetType: CompetitionTargetType.CLUB,
      scopeType: CompetitionScopeType.COUNTRY,
      category: '国内',
      level: '一级',
      format: '联赛',
      lifecycleStatus: config.modern ? LifecycleStatus.CURRENT : LifecycleStatus.DISCONTINUED,
      description: config.modern
        ? '1974-75起的奥地利最高级别职业联赛，中文亦称奥甲；1993年前部分时期称1. Division。与1911起的历史锦标赛分阶段建档，采用最终争冠组前三名，不把常规赛榜首或阶段第一另记冠军。'
        : '1911-12至1973-74奥地利历史顶级联赛，包含第一等级、第一联赛、国家联赛等阶段；早期主要由维也纳球队参加。德奥合并时期地区冠军按通行奥地利历史统计记录，与德国全国锦标赛头衔独立；1944-45未完赛不授冠。',
      dataComplete: false,
      dataUpdatedAt: new Date('2026-12-03T00:00:00.000Z'),
      dataRemark: `${config.modern ? '1974-75至2025-26共52届，库内五队94条' : '1911-12至1973-74共62个已完赛届次，库内四队82条'}冠亚季军荣誉。库外名次留空；老FC林茨按用户确认历史合并口径归蓝白林茨UID137962并逐届注明时名，非官方实体继承认定。萨尔茨堡沿用既有库内分段，不迁移旧荣誉。默认国家系数0.5后冠军4分、亚军1.6分、季军1分，不折半。`,
      enabled: true,
      includeInStats: true,
      sortOrder: config.modern ? 7550 : 7551
    };
    await runCompetitionSeed({
      prisma,
      confederations: CONFEDERATION_SEEDS,
      countries: pickSeedCountries(['奥地利']),
      clubs: validateOnly ? config.clubs : [],
      competition: {
        code: config.code,
        primaryCountryName: '奥地利',
        create: { code: config.code, ...profile },
        update: profile,
        forceProfileFields: true
      },
      scope: { countryNames: ['奥地利'] },
      editions: validateOnly ? config.patches : [],
      buildStandings: (edition) => edition.standings,
      expected: validateOnly ? config.expected : { editions: 0, standings: 0 },
      allowPartialStandings: true,
      validateOnly,
      completedMessage: `${config.name}赛事资料已建立。`
    });
    if (validateOnly) return;

    const linz = await prisma.club.findFirstOrThrow({ where: { uid: '137962', name: '蓝白林茨' } });
    const remark = linz.remark?.includes(AUSTRIA_LINZ_HISTORY_REMARK)
      ? linz.remark
      : [linz.remark, AUSTRIA_LINZ_HISTORY_REMARK].filter(Boolean).join('\n');
    // 原外链指向另一家2013年成立的球队，只修正这一已确认错误链接。
    const externalUrl =
      linz.externalUrl === 'https://en.wikipedia.org/wiki/FC_Stahl_Linz_(2013)'
        ? 'https://en.wikipedia.org/wiki/FC_Blau-Wei%C3%9F_Linz'
        : linz.externalUrl;
    if (remark !== linz.remark || externalUrl !== linz.externalUrl) {
      await prisma.club.update({ where: { id: linz.id }, data: { remark, externalUrl } });
    }
    await runCompetitionPatchSeed({
      prisma,
      patches: config.patches,
      expected: config.expected,
      completedMessage: `${config.name}：${config.expected.editions}届 / ${config.expected.standings}条荣誉录入完成。`
    });
  });
}
