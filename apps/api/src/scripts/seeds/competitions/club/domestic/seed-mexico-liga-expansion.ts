import { LifecycleStatus } from '@prisma/client';
import { runMexicoSecondTierSeed } from '../../../../helpers/mexico-second-tier-seed.js';
import {
  MEXICO_LIGA_EXPANSION_CLUBS,
  MEXICO_LIGA_EXPANSION_CODE,
  MEXICO_LIGA_EXPANSION_PATCHES,
  MEXICO_LIGA_EXPANSION_URL
} from '../../../../data/competition-results/club/domestic/mexico-liga-expansion.js';

void runMexicoSecondTierSeed({
  code: MEXICO_LIGA_EXPANSION_CODE,
  name: '墨西哥扩展联赛',
  englishName: 'Liga de Expansión MX',
  shortName: '墨西哥扩展',
  alias: 'Liga BBVA Expansión MX、墨西哥发展联赛',
  externalUrl: MEXICO_LIGA_EXPANSION_URL,
  lifecycleStatus: LifecycleStatus.CURRENT,
  description:
    '2020年接替Ascenso MX创办的墨西哥第二级别职业联赛。每跨年周期通常分开幕赛与闭幕赛，首两届名为Guard1anes。联赛短赛季冠军和该级别Campeón de Campeones超级杯分别统计，本赛事不包含后者。',
  dataRemark:
    '2020 Guard1anes至2026 Apertura已完赛13届；只关联库内球队冠亚军，不新增缺失球队，不合并塔帕蒂奥二队与瓜达拉哈拉一队。国内二级联赛，墨西哥系数0.5后单冠1分，完整两冠周期每冠0.5分，亚军0.4分。2026-27闭幕赛未完成，后续需同步重算本周期开幕赛分摊。',
  sortOrder: 3795,
  clubs: MEXICO_LIGA_EXPANSION_CLUBS,
  patches: MEXICO_LIGA_EXPANSION_PATCHES,
  expected: { editions: 13, standings: 13 }
});
