import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03he200cuknm1t0sfrd39';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
const data = { staffRoles: '助理教练', weight: 82 };
const positioning = '世界级防守型中场，兼具拦截、组织与攻防衔接能力，巅峰期为罗马和尤文图斯主力。';
const include = {
  careers: { orderBy: { id: 'asc' as const } },
  nationalities: { orderBy: { countryId: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

// 用户确认只改职位、体重及定位；国籍争议保留，不修改国籍关系。
// 职位：https://www.uol.com.br/esporte/futebol/ultimas-noticias/2013/05/21/auxiliar-emerson-deixa-o-gremio-para-se-concentrar-em-projeto-em-pelotas.htm
// 体重：https://web.archive.org/web/20020408234400/http://www.asromacalcio.it/sito-ufficiale/squadra/rosa99-00/emerson.html
async function main() {
  await prisma.$transaction(async (tx) => {
    const before = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
    assert.equal(before.uid, '41039859');
    assert.equal(before.englishName, 'Émerson Ferreira da Rosa');
    assert.equal(before.chineseName, '埃默森（Émerson）');
    assert.ok(before.paEvaluation, '保留现有PA评定，不新建');
    assert.ok([null, data.staffRoles].includes(before.staffRoles), '职位已变更，停止覆盖');
    assert.ok([84, data.weight].includes(before.weight ?? 0), '体重已变更，停止覆盖');
    assert.ok(
      ['世界级全能中场，豪门核心', positioning].includes(
        before.paEvaluation.playerPositioning ?? ''
      ),
      '球员定位已变更，停止覆盖'
    );
    if (validateOnly) {
      console.log(
        JSON.stringify(
          {
            mode: '预检',
            before: {
              staffRoles: before.staffRoles,
              weight: before.weight,
              playerPositioning: before.paEvaluation.playerPositioning
            },
            after: { ...data, playerPositioning: positioning }
          },
          null,
          2
        )
      );
      return;
    }
    if (!verifyOnly) {
      if (before.staffRoles !== data.staffRoles || before.weight !== data.weight)
        await tx.player.update({ where: { id: playerId }, data });
      if (before.paEvaluation.playerPositioning !== positioning)
        await tx.playerPaEvaluation.update({
          where: { playerId },
          data: { playerPositioning: positioning }
        });
    }
    const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
    assert.ok(after.paEvaluation);
    assert.deepEqual(
      after,
      {
        ...before,
        ...data,
        updatedAt: after.updatedAt,
        paEvaluation: {
          ...before.paEvaluation,
          playerPositioning: positioning,
          updatedAt: after.paEvaluation.updatedAt
        }
      },
      '仅修改三个指定字段，国籍、球队、经历、荣誉及PA必须保持不变'
    );
  });
  if (validateOnly) return;
  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.staffRoles, data.staffRoles);
  assert.equal(detail.weight, data.weight);
  assert.equal(detail.paEvaluation?.playerPositioning, positioning);
  console.log(
    JSON.stringify(
      {
        mode: verifyOnly ? '回读' : '修改',
        chineseName: detail.chineseName,
        staffRoles: detail.staffRoles,
        weight: detail.weight,
        playerPositioning: detail.paEvaluation?.playerPositioning,
        nationality: detail.nationality,
        pa: detail.pa
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
