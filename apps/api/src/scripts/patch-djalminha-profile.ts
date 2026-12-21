import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));

const playerUid = '7749188';
const positions = 'AMC 20、AML 20、ML 17';
const staffRoles = '足球评论员';
const retirementDate = Date.parse('2005-02-22T00:00:00.000Z');
// 用户确认：城市据帕尔梅拉斯官方档案，退役日据2005-02-22的UOL报道；
// 西班牙国籍按已确认的资料库口径补关联，不改代表国家。
// https://www.palmeiras.com.br/craques/djalminha/
// https://www.uol.com.br/esporte/futebol/ultimas/2005/02/22/ult59u91422.jhtm
const include = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  nationalities: { orderBy: { countryId: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  await prisma.$transaction(async (tx) => {
    const matches = await tx.player.findMany({
      where: { uid: playerUid },
      include
    });
    assert.equal(matches.length, 1, '球员UID必须唯一匹配');
    const before = matches[0];
    assert.equal(before.chineseName, '德贾明哈（Djalminha）');

    const santos = await tx.city.findFirstOrThrow({
      where: { uid: '102508', name: '桑托斯' }
    });
    const spain = await tx.country.findFirstOrThrow({
      where: { uid: '796', name: '西班牙' }
    });
    const brazil = await tx.country.findFirstOrThrow({
      where: { uid: '1651', name: '巴西' }
    });
    assert.equal(santos.countryId, before.birthCountryId);
    assert.equal(santos.countryId, brazil.id);
    assert.equal(before.countryId, brazil.id);
    assert.ok(before.nationalities.some((row) => row.countryId === brazil.id));
    assert.ok([null, '桑托斯', '圣保罗'].includes(before.birthCity));
    assert.ok([null, retirementDate].includes(before.retirementDate));
    assert.ok([null, 2005].includes(before.retirementYear));
    assert.ok([null, staffRoles].includes(before.staffRoles));
    assert.ok(['AMC、AML（双20）ML', positions].includes(before.positions ?? ''));
    assert.ok([null, 55].includes(before.age));

    const playerData = {
      age: null,
      birthCityUid: santos.uid,
      birthCity: santos.name,
      birthCityId: santos.id,
      retirementDate,
      retirementYear: null,
      retired: true,
      staffRoles,
      positions
    };

    if (validateOnly) {
      console.log('预检通过：出生城市、退役日期、职位、国籍关联和位置字段可安全修复。');
      return;
    }
    if (!verifyOnly) {
      await tx.player.update({ where: { id: before.id }, data: playerData });
      await tx.playerNationality.upsert({
        where: { playerId_countryId: { playerId: before.id, countryId: spain.id } },
        create: { playerId: before.id, countryId: spain.id },
        update: {}
      });
    }

    const after = await tx.player.findUniqueOrThrow({
      where: { id: before.id },
      include
    });
    assert.equal(after.age, null);
    assert.equal(after.birthCityUid, santos.uid);
    assert.equal(after.birthCity, santos.name);
    assert.equal(after.birthCityId, santos.id);
    assert.equal(after.retirementDate, retirementDate);
    assert.equal(after.retirementYear, null);
    assert.equal(after.retired, true);
    assert.equal(after.staffRoles, staffRoles);
    assert.equal(after.positions, positions);
    assert.ok(after.nationalities.some((row) => row.countryId === spain.id));
    assert.deepEqual(
      after.nationalities.map((row) => row.countryId).sort(),
      [...new Set([...before.nationalities.map((row) => row.countryId), spain.id])].sort()
    );
    for (const row of before.nationalities)
      assert.deepEqual(
        after.nationalities.find((item) => item.countryId === row.countryId),
        row
      );
    assert.deepEqual(
      { ...after, nationalities: before.nationalities, updatedAt: before.updatedAt },
      { ...before, ...playerData },
      '除指定字段和西班牙国籍关联外，不得修改其他资料、经历、荣誉或PA'
    );
    assert.equal(after.teamHonors.length, before.teamHonors.length);
    assert.equal(after.awardRecipients.length, before.awardRecipients.length);
    assert.equal(after.honors.length, before.honors.length);
    assert.deepEqual(after.careers, before.careers);
    console.log(`${verifyOnly ? '回读' : '写入'}通过：德贾明哈基础资料修复完成。`);
  });

  if (validateOnly) return;
  const detail = await new PlayersService(prisma).findOne(
    (await prisma.player.findFirstOrThrow({ where: { uid: playerUid }, select: { id: true } })).id
  );
  assert.equal(detail.age, null);
  assert.equal(detail.birthCity, '桑托斯');
  assert.equal(detail.retirementDate, retirementDate);
  assert.equal(detail.retirementYear, null);
  assert.equal(detail.staffRoles, staffRoles);
  assert.equal(detail.positions, positions);
  assert.ok(detail.nationalities.some((row) => row.country.uid === '796'));
  assert.equal(detail.country?.uid, '1651');
  console.log(
    JSON.stringify(
      {
        chineseName: detail.chineseName,
        age: detail.age,
        birthCity: detail.birthCity,
        retirementDate: '2005-02-22',
        retirementYear: detail.retirementYear,
        staffRoles: detail.staffRoles,
        nationalityUids: detail.nationalities.map((row) => row.country.uid),
        positions: detail.positions,
        pa: detail.pa,
        honorScore: detail.honorScore
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
