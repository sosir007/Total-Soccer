import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf2gjrj00htknqc9pg5iias';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const externalUrl = 'https://en.wikipedia.org/wiki/Virginio_Rosetta';
const profileNote =
  '2026-12-10基础资料核对并经用户确认：去世日期采用1975-03-29，依据英语维基及Olympedia；意大利语维基注明地方登记亦为29日，部分资料另记31日。' +
  '出生日期保留通行的1902-02-25，意大利语维基另据地方登记记为02-24，保留异说。' +
  '身高保留172cm（意大利语维基）；英语维基及Olympedia记170cm。体重采用Olympedia的71kg，原69kg未找到核实依据。' +
  '发色按原录入的浅棕色修正字典关联，实际发色尚未独立核实。常用脚沿用原资料“右”，关联Right preferred，不推定只能使用右脚；未独立核实。' +
  '原“退役巨星”按现有字典拆为球员类型“巨星”及已退役状态，不构成新的PA评定。' +
  '来源：https://en.wikipedia.org/wiki/Virginio_Rosetta ；https://it.wikipedia.org/wiki/Virginio_Rosetta ；https://www.olympedia.org/athletes/26115';
const include = {
  nationalities: { orderBy: { countryId: 'asc' as const } },
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  const before = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
  assert.equal(before.chineseName, '维尔吉尼奥·罗塞塔');
  assert.equal(before.englishName, 'Virginio Rosetta');
  assert.equal(before.countryUid, '776');
  assert.equal(before.birthDate, Date.parse('1902-02-25T00:00:00.000Z'));
  assert.equal(before.height, 172);
  assert.equal(before.retired, true);
  assert.equal(before.deceased, true);
  const [hair, foot, playerType] = await Promise.all([
    prisma.hairColor.findUniqueOrThrow({ where: { code: '2' } }),
    prisma.preferredFoot.findUniqueOrThrow({ where: { code: '2' } }),
    prisma.playerType.findUniqueOrThrow({ where: { code: '巨星' } })
  ]);
  assert.equal(hair.name, '浅棕色');
  assert.equal(foot.name, 'Right preferred');
  assert.equal(playerType.name, '巨星');
  const data = {
    deathDate: Date.parse('1975-03-29T00:00:00.000Z'),
    weight: 71,
    hairColor: hair.name,
    hairColorId: hair.id,
    preferredFootId: foot.id,
    playerType: playerType.name,
    playerTypeId: playerType.id,
    externalUrl,
    remark: before.remark?.includes(profileNote)
      ? before.remark
      : [before.remark, profileNote].filter(Boolean).join('\n')
  };
  const originalValues = {
    deathDate: Date.parse('1975-03-31T00:00:00.000Z'),
    weight: 69,
    hairColor: '浅棕色1',
    hairColorId: 'cmqf2gjl50024knqc3ctgy63z',
    preferredFootId: null,
    playerType: '退役巨星',
    playerTypeId: null,
    externalUrl: null
  };
  for (const key of Object.keys(originalValues) as Array<keyof typeof originalValues>) {
    assert.ok(
      before[key] === originalValues[key] || before[key] === data[key],
      `发现未预期的人工修改，停止覆盖：${key}`
    );
  }
  if (validateOnly) {
    console.log('预检通过：仅修正罗塞塔基础字段及字典关联，保留出生日期、身高、经历、荣誉和PA。');
    return;
  }
  if (verifyOnly) {
    for (const key of Object.keys(data) as Array<keyof typeof data>)
      assert.equal(before[key], data[key]);
  } else {
    const backup = join(tmpdir(), `virginio-rosetta-profile-${Date.now()}.json`);
    await writeFile(backup, JSON.stringify(before, null, 2), { flag: 'wx', mode: 0o600 });
    console.log(`修改前备份：${backup}`);
    await prisma.$transaction(async (tx) => {
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({ where: { id: playerId }, include }),
        before,
        '预检后数据有变化，停止覆盖'
      );
      const after = await tx.player.update({ where: { id: playerId }, data, include });
      assert.deepEqual(
        {
          ...after,
          ...Object.fromEntries(
            Object.keys(data).map((key) => [key, before[key as keyof typeof data]])
          ),
          updatedAt: before.updatedAt
        },
        before,
        '不得改动其他基础资料、经历、荣誉、国籍及PA'
      );
    });
  }
  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.deathDate, data.deathDate);
  assert.equal(detail.weight, 71);
  assert.equal(detail.height, 172);
  assert.equal(detail.hairColorRef?.name, '浅棕色');
  assert.equal(detail.preferredFootRef?.name, 'Right preferred');
  assert.equal(detail.playerTypeRef?.name, '巨星');
  assert.equal(detail.retired, true);
  assert.equal(detail.externalUrl, externalUrl);
  assert.equal(detail.pa, before.pa);
  assert.equal(detail.foot, before.foot);
  console.log(
    JSON.stringify(
      {
        mode: verifyOnly ? '回读' : '修改完成',
        name: detail.chineseName,
        birthDate: new Date(detail.birthDate!).toISOString().slice(0, 10),
        deathDate: new Date(detail.deathDate!).toISOString().slice(0, 10),
        height: detail.height,
        weight: detail.weight,
        hairColor: detail.hairColorRef?.name,
        foot: detail.foot,
        preferredFoot: detail.preferredFootRef?.name,
        playerType: detail.playerTypeRef?.name,
        retired: detail.retired,
        externalUrl: detail.externalUrl,
        pa: detail.pa
      },
      null,
      2
    )
  );
}

runSeed(prisma, main);
