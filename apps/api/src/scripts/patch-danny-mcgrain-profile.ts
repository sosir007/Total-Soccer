import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf2gjs300ijknqccr7urjwa';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
const staffRoles = '主教练、教练';
const evaluationData = {
  coreEvaluation: '苏格兰历史代表性边后卫，凯尔特人传奇队长，1970年代世界顶尖边后卫之一。',
  playerPositioning: '攻守兼备的右后卫，可兼任左后卫，凯尔特人长期主力及队长、苏格兰国脚。',
  teamContribution:
    '长期担任凯尔特人队长，带队赢得多项国内冠军；代表苏格兰参加1974、1982年世界杯，并曾10次担任国家队队长。'
};
const originalEvaluation = {
  coreEvaluation: '苏格兰史诗级后卫，凯尔特人传奇队长，公认 70 年代世界最强边后卫之一',
  playerPositioning: '世界级边后卫，豪门绝对主力，国家队队长级',
  teamContribution: '苏超霸主凯尔特人的旗帜，苏格兰足球黄金一代的领袖，欧洲足坛公认的顶级右后卫'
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

// 用户确认仅修改职位、惯用脚分类及三项评价，不补造脚力数值。
// https://en.wikipedia.org/wiki/Danny_McGrain
// https://www.celticfc.com/players/legends/danny-mcgrain/
// https://www.scottishfa.co.uk/en/teams/mens-team/danny-mcgrain
async function main() {
  await prisma.$transaction(async (tx) => {
    const before = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
    assert.equal(before.uid, '9000000006');
    assert.equal(before.chineseName, '丹尼·麦格雷恩');
    assert.equal(before.englishName, 'Danny McGrain');
    assert.ok(before.paEvaluation, '保留现有PA评定，不新建');
    assert.equal(before.foot, null, '脚力数值已被人工修改，停止');
    const rightOnly = await tx.preferredFoot.findUniqueOrThrow({ where: { code: '0' } });
    const rightPreferred = await tx.preferredFoot.findUniqueOrThrow({ where: { code: '2' } });
    assert.equal(rightPreferred.name, 'Right preferred');
    assert.ok([rightOnly.id, rightPreferred.id].includes(before.preferredFootId ?? ''));
    assert.ok(['教练', staffRoles].includes(before.staffRoles ?? ''), '不覆盖其他职位');
    for (const key of Object.keys(evaluationData) as Array<keyof typeof evaluationData>)
      assert.ok(
        [originalEvaluation[key], evaluationData[key]].includes(before.paEvaluation[key] ?? ''),
        `不覆盖人工修改的评价：${key}`
      );
    if (validateOnly) {
      console.log('预检通过：仅修改职位、惯用右脚关联及三项评价文字。');
      return;
    }
    const data = { staffRoles, preferredFootId: rightPreferred.id };
    if (!verifyOnly) {
      if (before.staffRoles !== staffRoles || before.preferredFootId !== rightPreferred.id)
        await tx.player.update({ where: { id: playerId }, data });
      if (
        Object.entries(evaluationData).some(
          ([key, value]) => before.paEvaluation![key as keyof typeof evaluationData] !== value
        )
      )
        await tx.playerPaEvaluation.update({ where: { playerId }, data: evaluationData });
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
          ...evaluationData,
          updatedAt: after.paEvaluation.updatedAt
        }
      },
      '链接、脚力数值、其他基础资料、球队经历、荣誉及所有PA数值和状态必须保持不变'
    );
  });
  if (validateOnly) return;
  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.staffRoles, staffRoles);
  assert.equal(detail.preferredFootRef?.code, '2');
  assert.equal(detail.foot, null);
  for (const key of Object.keys(evaluationData) as Array<keyof typeof evaluationData>)
    assert.equal(detail.paEvaluation?.[key], evaluationData[key]);
  console.log(
    JSON.stringify(
      {
        mode: verifyOnly ? '回读' : '修改',
        name: detail.chineseName,
        staffRoles: detail.staffRoles,
        preferredFoot: detail.preferredFootRef?.name,
        foot: detail.foot,
        ...evaluationData,
        externalUrl: detail.externalUrl,
        pa: detail.pa
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
