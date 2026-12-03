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
import { MANUAL_CLUB_SEEDS } from '../../../../data/manual-club-seeds.js';
import {
  MEXICO_LIGA_MX_CLUBS,
  MEXICO_LIGA_MX_CODE,
  MEXICO_LIGA_MX_HISTORICAL_NAMES,
  MEXICO_LIGA_MX_PATCHES,
  MEXICO_LIGA_MX_URL
} from '../../../../data/competition-results/club/domestic/mexico-liga-mx.js';

const prisma = new PrismaClient();

async function main() {
  const validateOnly = process.argv.includes('--validate-only');
  const tijuana = MANUAL_CLUB_SEEDS.find((club) => club.uid === '136021');
  if (!tijuana) throw new Error('蒂华纳手动俱乐部资料缺失。');
  for (const club of MEXICO_LIGA_MX_CLUBS) {
    const matches = await prisma.club.findMany({
      where: { OR: [{ uid: club.uid }, { name: club.name }] },
      select: { uid: true, name: true }
    });
    if (
      matches.length > 1 ||
      (!matches.length && club.uid !== tijuana.uid) ||
      matches.some((match) => match.uid !== club.uid || match.name !== club.name)
    ) {
      throw new Error(`俱乐部缺失或 UID/名称冲突：${club.name}（${club.uid}）。`);
    }
  }

  const profile = {
    name: '墨西哥超级联赛',
    englishName: 'Liga MX',
    shortName: '墨超',
    alias: '墨西哥足球超级联赛、Primera División de México、Liga Mayor',
    externalUrl: MEXICO_LIGA_MX_URL,
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.COUNTRY,
    category: '国内',
    level: '一级',
    format: '联赛',
    lifecycleStatus: LifecycleStatus.CURRENT,
    description:
      '墨西哥全国顶级职业联赛，自1943-44赛季起统一记录职业时代，2012年更名Liga MX。1996年起通常每个年度赛季周期分两个独立短赛，最终冠军由争冠阶段决定；短赛季分届展示并按官方冠军数量分摊冠军分。',
    dataComplete: false,
    dataUpdatedAt: new Date('2026-12-02T00:00:00.000Z'),
    dataRemark:
      '1943-44至2026 Clausura共114届已完赛赛事，关联库内18队104冠、101亚共205条；其余库外球队名次留空。本批仅录冠亚军，未推定季军或四强。2020 Clausura取消无冠军，2026 Apertura进行中。塞拉亚竞技映射塞拉亚，西班牙竞技映射内卡萨，保留时名备注。',
    enabled: true,
    includeInStats: true,
    sortOrder: 3790
  };
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['墨西哥']),
    clubs: validateOnly
      ? [...MEXICO_LIGA_MX_CLUBS.filter((club) => club.uid !== tijuana.uid), tijuana]
      : [tijuana],
    competition: {
      code: MEXICO_LIGA_MX_CODE,
      primaryCountryName: '墨西哥',
      create: { code: MEXICO_LIGA_MX_CODE, ...profile },
      update: profile,
      forceProfileFields: true
    },
    scope: { countryNames: ['墨西哥'] },
    editions: validateOnly ? MEXICO_LIGA_MX_PATCHES : [],
    buildStandings: (edition) => edition.standings,
    expected: validateOnly ? { editions: 114, standings: 205 } : { editions: 0, standings: 0 },
    allowPartialStandings: true,
    validateOnly,
    completedMessage: '墨西哥超级联赛赛事本体与蒂华纳已建立。'
  });
  if (validateOnly) return;

  await runCompetitionPatchSeed({
    prisma,
    patches: MEXICO_LIGA_MX_PATCHES,
    expected: { editions: 114, standings: 205 },
    completedMessage: '墨超114届 / 205条库内球队冠亚军补录完成。'
  });
  await prisma.club.updateMany({
    where: { uid: tijuana.uid, name: tijuana.name },
    data: { visibleInCatalog: false }
  });
  for (const [historicalName, mapping] of MEXICO_LIGA_MX_HISTORICAL_NAMES) {
    const club = await prisma.club.findFirstOrThrow({
      where: { uid: mapping.uid, name: mapping.name }
    });
    const names = new Set(
      (club.formerName ?? '')
        .split(/[、,，;；]/)
        .map((name) => name.trim())
        .filter(Boolean)
    );
    names.add(historicalName);
    names.add(mapping.englishName);
    await prisma.club.update({
      where: { id: club.id },
      data: { formerName: [...names].join('、') }
    });
  }
}

void runSeed(prisma, main);
