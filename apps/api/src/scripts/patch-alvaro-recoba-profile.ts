import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbw00auknm1ki0zu4wv';
const verifyOnly = process.argv.includes('--verify-only');
// 用户确认只记录退役年份2015；2016-03-31为告别赛，不推定精确退役日期。
// https://www.transfermarkt.com/alvaro-recoba/profil/spieler/5796
// https://en.wikipedia.org/wiki/Álvaro_Recoba
const profile = {
  retirementDate: null,
  retirementYear: 2015,
  staffRoles: '主教练、助理教练'
};
const evaluation = {
  coreEvaluation: '以左脚远射、任意球和创造力著称的乌拉圭攻击手，国际米兰代表性技术型球员之一。',
  playerPositioning:
    '技术出众的前腰、影锋，可兼任左边锋；国米重要攻击手，生涯表现受伤病与稳定性影响。',
  teamContribution:
    '为国际米兰出场261次、攻入72球；1999年租借威尼斯期间帮助球队保级；回归国民后帮助球队夺得2011–12、2014–15赛季乌拉圭联赛冠军，并在2012年争冠决赛中攻入制胜球。'
};
const previous = {
  coreEvaluation: '意甲历史最强左脚之一，远射与任意球的终极艺术家，梅阿查永久的宠儿',
  playerPositioning: '才华横溢的世界级球星，但非绝对核心',
  teamContribution: '令人惊叹的超级替补或轮换主力，能凭一己之力改变比赛，但无法保证稳定的赛季输出'
};
const include = {
  nationalities: { orderBy: { countryId: 'asc' as const } },
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};
async function main() {
  await prisma.$transaction(async (tx) => {
    const before = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
    assert.equal(before.uid, '707710');
    assert.equal(before.englishName, 'Álvaro Recoba');
    assert.equal(before.retirementDate, null);
    assert.ok(before.retirementYear === null || before.retirementYear === 2015);
    assert.ok(['主教练', profile.staffRoles].includes(before.staffRoles ?? ''));
    assert.ok(before.paEvaluation);
    for (const key of Object.keys(evaluation) as Array<keyof typeof evaluation>)
      assert.ok([previous[key], evaluation[key]].includes(before.paEvaluation[key] ?? ''), key);
    if (!verifyOnly) {
      await tx.player.update({ where: { id: playerId }, data: profile });
      await tx.playerPaEvaluation.update({ where: { playerId }, data: evaluation });
    }
    const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
    assert.ok(after.paEvaluation);
    assert.deepEqual(
      { ...after, updatedAt: before.updatedAt, paEvaluation: before.paEvaluation },
      { ...before, ...profile },
      '仅修改退役年份和职位，保留其余资料、经历和荣誉'
    );
    assert.deepEqual(
      { ...after.paEvaluation, updatedAt: before.paEvaluation.updatedAt },
      { ...before.paEvaluation, ...evaluation },
      '仅修改三项评价文案，保留PA及来源评分'
    );
  });
  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.retirementYear, 2015);
  assert.equal(detail.retirementDate, null);
  assert.equal(detail.staffRoles, profile.staffRoles);
  for (const key of Object.keys(evaluation) as Array<keyof typeof evaluation>)
    assert.equal(detail.paEvaluation?.[key], evaluation[key]);
  console.log(
    JSON.stringify(
      {
        mode: verifyOnly ? 'verified' : 'applied',
        name: detail.chineseName,
        ...profile,
        ...evaluation,
        pa: detail.pa
      },
      null,
      2
    )
  );
}
void runSeed(prisma, main);
