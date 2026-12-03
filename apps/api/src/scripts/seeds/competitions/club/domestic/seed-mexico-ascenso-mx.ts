import { LifecycleStatus } from '@prisma/client';
import { runMexicoSecondTierSeed } from '../../../../helpers/mexico-second-tier-seed.js';
import {
  MEXICO_ASCENSO_MX_CLUBS,
  MEXICO_ASCENSO_MX_CODE,
  MEXICO_ASCENSO_MX_PATCHES,
  MEXICO_ASCENSO_MX_URL
} from '../../../../data/competition-results/club/domestic/mexico-ascenso-mx.js';

void runMexicoSecondTierSeed({
  code: MEXICO_ASCENSO_MX_CODE,
  name: '墨西哥升甲联赛',
  englishName: 'Ascenso MX',
  shortName: '墨西哥升甲',
  alias: 'Primera División A、Liga de Ascenso、墨西哥甲A联赛',
  externalUrl: MEXICO_ASCENSO_MX_URL,
  lifecycleStatus: LifecycleStatus.DISCONTINUED,
  description:
    '1994年设立的墨西哥第二级别联赛，历经Primera División A、Liga de Ascenso、Ascenso MX名称，2020年由扩展联赛接替。1996年起每跨年周期通常分两个短赛季，各有联赛冠军；年度升级决赛另属升级资格判定，不重复算普通联赛冠军。',
  dataRemark:
    '1994-95至2019 Apertura共49个已授冠届次；2020 Clausura取消无冠军。只关联库内俱乐部最终冠亚军；二队不归一队。1994-95塞拉亚竞技按用户确认映射塞拉亚。二级联赛墨西哥系数0.5后完整冠军1分、两冠周期各0.5分、亚军0.4分；2019-20只有一个有效冠军。',
  sortOrder: 3794,
  clubs: MEXICO_ASCENSO_MX_CLUBS,
  patches: MEXICO_ASCENSO_MX_PATCHES,
  expected: { editions: 49, standings: 28 }
});
