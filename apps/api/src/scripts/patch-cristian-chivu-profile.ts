import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbr00aoknm10vle8q6z';
const apply = process.argv.includes('--apply');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(apply && verifyOnly), '写入和回读模式不能同时使用');
assert.ok(!(apply && process.argv.includes('--validate-only')), '写入和预检模式不能同时使用');

const staffRoles = '主教练、足球评论员、欧足联技术观察员';
const evaluation = {
  coreEvaluation: '2010年国米三冠王成员、三次意甲冠军、2002年荷兰金鞋奖得主，兼任左后卫与中后卫',
  playerPositioning: '欧洲一流后卫，阿贾克斯及罗马尼亚国家队前队长，国米三冠王重要成员',
  teamContribution: '阿贾克斯、罗马的后防主力，国米三冠王时期的重要防线成员，具备出球与定位球能力'
};
const previous = {
  staffRoles: '主教练',
  coreEvaluation: '欧冠三冠王、荷甲 / 意甲冠军、荷兰金靴、多面手顶级后卫',
  playerPositioning: '世界级球星，豪门绝对核心与领袖，金球奖名单常客级别',
  teamContribution: '意甲顶级强队的战术核心，欧洲最抢手的后卫之一'
};
const include = {
  careers: { orderBy: { id: 'asc' as const } },
  nationalities: { orderBy: { countryId: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

// 仅更新用户确认的四项文字；不修改PA、基础数值、经历或荣誉关联。
// 人物履历：https://en.wikipedia.org/wiki/Cristian_Chivu
// 官方生涯：https://www.inter.it/en/news/cristian-chivu-new-inter-head-coach
// 荷兰金鞋为最佳球员奖：https://en.wikipedia.org/wiki/Dutch_Footballer_of_the_Year
async function main() {
  await prisma.$transaction(
    async (tx) => {
      const before = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.equal(before.uid, '7200103');
      assert.equal(before.chineseName, '克里斯蒂安·齐沃');
      assert.equal(before.englishName, 'Cristian Chivu');
      assert.ok(before.paEvaluation, '只更新现有PA评定，不新建');
      assert.ok(
        [previous.staffRoles, staffRoles].includes(before.staffRoles ?? ''),
        '担任过职位已变化，停止覆盖'
      );
      for (const key of Object.keys(evaluation) as Array<keyof typeof evaluation>) {
        assert.ok(
          [previous[key], evaluation[key]].includes(before.paEvaluation[key] ?? ''),
          `${key}已变化，停止覆盖`
        );
      }

      if (!apply && !verifyOnly) {
        console.log(
          JSON.stringify(
            {
              mode: 'validate-only',
              name: before.chineseName,
              before: {
                staffRoles: before.staffRoles,
                ...Object.fromEntries(
                  Object.keys(evaluation).map((key) => [
                    key,
                    before.paEvaluation![key as keyof typeof evaluation]
                  ])
                )
              },
              after: { staffRoles, ...evaluation }
            },
            null,
            2
          )
        );
        return;
      }

      if (apply) {
        if (before.staffRoles !== staffRoles)
          await tx.player.update({ where: { id: playerId }, data: { staffRoles } });
        if (
          Object.entries(evaluation).some(
            ([key, value]) => before.paEvaluation![key as keyof typeof evaluation] !== value
          )
        )
          await tx.playerPaEvaluation.update({ where: { playerId }, data: evaluation });
      }

      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.ok(after.paEvaluation);
      assert.deepEqual(
        after,
        {
          ...before,
          staffRoles,
          updatedAt: after.updatedAt,
          paEvaluation: {
            ...before.paEvaluation,
            ...evaluation,
            updatedAt: after.paEvaluation.updatedAt
          }
        },
        '仅修改指定四项文字，其他基础资料、关联、经历、荣誉及PA保持原状'
      );
    },
    { isolationLevel: 'Serializable', timeout: 30000 }
  );

  if (!apply && !verifyOnly) return;
  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.staffRoles, staffRoles);
  for (const key of Object.keys(evaluation) as Array<keyof typeof evaluation>)
    assert.equal(detail.paEvaluation?.[key], evaluation[key]);
  console.log(
    JSON.stringify(
      {
        mode: verifyOnly ? 'verify-only' : 'applied',
        name: detail.chineseName,
        staffRoles: detail.staffRoles,
        ...evaluation,
        scopeCheck: '指定四项修改及详情服务回读通过，其他数据保持原状'
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
