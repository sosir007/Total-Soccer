import { LifecycleStatus } from '@prisma/client';
import { runMexicoSecondTierSeed } from '../../../../helpers/mexico-second-tier-seed.js';
import {
  MEXICO_SEGUNDA_DIVISION_CLUBS,
  MEXICO_SEGUNDA_DIVISION_CODE,
  MEXICO_SEGUNDA_DIVISION_PATCHES,
  MEXICO_SEGUNDA_DIVISION_URL
} from '../../../../data/competition-results/club/domestic/mexico-segunda-division.js';

void runMexicoSecondTierSeed({
  code: MEXICO_SEGUNDA_DIVISION_CODE,
  name: '墨西哥足球乙级联赛（旧墨乙）',
  englishName: 'Mexican Segunda División (1950–1994)',
  shortName: '旧墨乙',
  alias: 'Segunda División de México、墨西哥旧乙级联赛',
  externalUrl: MEXICO_SEGUNDA_DIVISION_URL,
  lifecycleStatus: LifecycleStatus.DISCONTINUED,
  description:
    '墨西哥1950年至1994年的全国第二级别联赛历史阶段。1994年Primera División A创立后，原Segunda División降为第三级别，后续三级历史不计入本赛事。1970年特别锦标赛和1969-70常规赛分别保留。',
  dataRemark:
    '1950-51至1993-94共45届，只关联现有球队冠亚军，缺失球队名次留空；不推定季殿军。1970 México冠军制革工人联盟、亚军普埃布拉，升级附加赛不重复计冠。国内二级联赛，墨西哥系数0.5后单冠1分、亚军0.4分，多冠军周期只分摊冠军。',
  sortOrder: 3793,
  clubs: MEXICO_SEGUNDA_DIVISION_CLUBS,
  patches: MEXICO_SEGUNDA_DIVISION_PATCHES,
  expected: { editions: 45, standings: 26 }
});
