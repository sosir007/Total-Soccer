import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
const staffRoles = '瓦尔达尔体育总监';
const evaluation = {
  coreEvaluation: '1990–91赛季欧洲金靴、1991年金球奖并列第二，红星欧冠与洲际杯夺冠的重要射手。',
  playerPositioning: '北马其顿代表性传奇中锋，巅峰期跻身欧洲顶尖射手行列，以禁区终结见长。',
  teamContribution:
    '瓦尔达尔成名射手、红星夺冠时期主力中锋；1991年欧冠决赛罚入制胜点球，洲际杯决赛取得进球。'
};
const previousEvaluation = {
  coreEvaluation: '1991 欧洲金靴，金球奖第二，红星队欧冠冠军英雄',
  playerPositioning: '世界顶级巨星，金球奖竞争者级别',
  teamContribution: '欧洲足坛最高效的终结者，冠军球队的锋线王牌'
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

// 用户确认仅修改职位及三项描述；依据为此前核对的球员资料、1991金球排名和UEFA专题。
// https://en.wikipedia.org/wiki/Darko_Pan%C4%8Dev
// https://en.wikipedia.org/wiki/1991_Ballon_d%27Or
// https://www.uefa.com/news-media/news/01ee-0f862c12c49a-25efd41f45e7-1000--macedonian-pride-in-pancev/
async function main() {
  const playerId = await prisma.$transaction(
    async (tx) => {
      const players = await tx.player.findMany({ where: { uid: '2010289' }, include });
      assert.equal(players.length, 1, '潘采夫UID必须唯一');
      const before = players[0];
      assert.equal(before.chineseName, '达尔科·潘采夫');
      assert.equal(before.englishName, 'Darko Pančev');
      assert.ok(before.paEvaluation, '不得新建或替换PA评定');
      assert.ok([null, staffRoles].includes(before.staffRoles), '职位已变更，停止覆盖');
      for (const key of Object.keys(evaluation) as Array<keyof typeof evaluation>) {
        assert.ok(
          [previousEvaluation[key], evaluation[key]].includes(before.paEvaluation[key] ?? ''),
          `${key}已变更，停止覆盖`
        );
      }
      if (validateOnly) {
        console.log(JSON.stringify({ mode: '预检', staffRoles, ...evaluation }, null, 2));
        return before.id;
      }
      if (!verifyOnly) {
        if (before.staffRoles !== staffRoles)
          await tx.player.update({ where: { id: before.id }, data: { staffRoles } });
        if (
          Object.entries(evaluation).some(
            ([key, value]) => before.paEvaluation![key as keyof typeof evaluation] !== value
          )
        )
          await tx.playerPaEvaluation.update({ where: { playerId: before.id }, data: evaluation });
      }
      const after = await tx.player.findUniqueOrThrow({ where: { id: before.id }, include });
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
        '仅允许修改四项文字及更新时间，不得修改惯用脚、PA、经历、荣誉和关联信息'
      );
      return before.id;
    },
    { isolationLevel: 'Serializable' }
  );
  if (validateOnly) return;
  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.staffRoles, staffRoles);
  for (const key of Object.keys(evaluation) as Array<keyof typeof evaluation>)
    assert.equal(detail.paEvaluation?.[key], evaluation[key]);
  console.log(
    JSON.stringify(
      {
        mode: verifyOnly ? '回读' : '修改',
        chineseName: detail.chineseName,
        staffRoles: detail.staffRoles,
        ...evaluation,
        pa: detail.pa,
        foot: detail.foot
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
