import {
  CompetitionScopeType,
  CompetitionTargetType,
  LifecycleStatus,
  PrismaClient
} from '@prisma/client';
import { runCompetitionSeed, runSeed } from '../../../../helpers/competition-seed.js';
import { withStandingMode } from '../../../../helpers/competition-results.js';
import { CONFEDERATION_SEEDS, pickSeedCountries } from '../../../../helpers/seed-data.js';
import {
  buildJLeagueCupCopaSudamericanaChampionshipStandings,
  J_LEAGUE_CUP_COPA_SUDAMERICANA_CHAMPIONSHIP_REQUIRED_CLUBS,
  J_LEAGUE_CUP_COPA_SUDAMERICANA_CHAMPIONSHIP_RESULTS
} from '../../../../data/competition-results/club/global/j-league-cup-copa-sudamericana-championship.js';

const prisma = new PrismaClient();
const code = 'J_LEAGUE_CUP_COPA_SUDAMERICANA_CHAMPIONSHIP';
const profile = {
  name: 'J联赛杯/南美杯锦标赛',
  englishName: 'J.League Cup / Copa Sudamericana Championship',
  shortName: '骏河银行杯',
  alias: 'Suruga Bank Championship、骏河银行锦标赛',
  externalUrl: 'https://en.wikipedia.org/wiki/J.League_Cup_/_Copa_Sudamericana_Championship',
  targetType: CompetitionTargetType.CLUB,
  scopeType: CompetitionScopeType.GLOBAL,
  category: '国际',
  level: '四级',
  format: '杯赛',
  description:
    '日本足协、J联赛与南美足联组织的跨洲冠军对抗赛，由上一年度J联赛杯冠军与南美杯冠军在日本单场决胜。2008至2018年称骏河银行杯，2019年更名；共实际举办12届，2020年起未再举办，2023年终止。',
  lifecycleStatus: LifecycleStatus.DISCONTINUED,
  dataComplete: false,
  dataUpdatedAt: new Date('2026-12-01T00:00:00.000Z'),
  dataRemark:
    '2008至2019共12届，已关联库内俱乐部10冠、11亚；缺2010冠军FC东京、2011冠军磐田喜悦和2019亚军湘南海洋，不新建这些俱乐部，缺项史实保留在届次备注。',
  enabled: true,
  includeInStats: true,
  sortOrder: 6
};

async function main() {
  // 仅允许新增用户指定的两队，其余球队必须先在库内且 UID、名称一一对应。
  for (const club of J_LEAGUE_CUP_COPA_SUDAMERICANA_CHAMPIONSHIP_REQUIRED_CLUBS) {
    const matches = await prisma.club.findMany({
      where: { OR: [{ uid: club.uid }, { name: club.name }] },
      select: { uid: true, name: true }
    });
    const canCreate = club.uid === '107303' || club.uid === '1185';
    if (
      matches.length > 1 ||
      (!matches.length && !canCreate) ||
      matches.some((match) => match.uid !== club.uid || match.name !== club.name)
    ) {
      throw new Error(`俱乐部不存在或 UID/名称冲突，请先核对：${club.name}（${club.uid}）。`);
    }
  }

  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['日本', '阿根廷', '巴西', '厄瓜多尔', '智利', '哥伦比亚']),
    clubs: J_LEAGUE_CUP_COPA_SUDAMERICANA_CHAMPIONSHIP_REQUIRED_CLUBS,
    competition: {
      code,
      create: { code, ...profile },
      update: { ...profile, confederationId: null, countryId: null }
    },
    scope: { confederationCodes: ['AFC', 'CONMEBOL'] },
    editions: withStandingMode(J_LEAGUE_CUP_COPA_SUDAMERICANA_CHAMPIONSHIP_RESULTS),
    buildStandings: buildJLeagueCupCopaSudamericanaChampionshipStandings,
    expected: { editions: 12, standings: 21 },
    allowPartialStandings: true,
    completedMessage: 'J.League Cup / Copa Sudamericana Championship seed completed.'
  });
}

void runSeed(prisma, main);
