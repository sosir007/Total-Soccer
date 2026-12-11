import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf2gjuq00llknqcohr038tz';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const include = {
  careers: { orderBy: { id: 'asc' as const } },
  nationalities: { orderBy: { countryId: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  const before = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
  assert.equal(before.chineseName, '阿道夫·巴隆切里');
  assert.equal(before.englishName, 'Adolfo Baloncieri');
  const [cities, hair] = await Promise.all([
    prisma.city.findMany({ where: { uid: '459' }, include: { country: true } }),
    prisma.hairColor.findUniqueOrThrow({ where: { code: '5' } })
  ]);
  assert.equal(cities.length, 1, '城市UID必须唯一');
  const city = cities[0];
  assert.equal(city.name, '亚历山德里亚');
  assert.equal(city.country?.name, '意大利');
  assert.equal(city.country?.uid, '776');
  assert.ok(city.countryId);
  assert.equal(hair.name, '黑色');

  // 2026-12-10用户确认：生日1897-07-27，关联意大利亚历山德里亚459及黑色发色。
  // 生日来源：https://en.wikipedia.org/wiki/Adolfo_Baloncieri
  // https://www.olympedia.org/athletes/25989
  const data = {
    birthDate: Date.parse('1897-07-27T00:00:00.000Z'),
    birthCityId: city.id,
    birthCityUid: city.uid,
    birthCity: city.name,
    birthCountryId: city.countryId,
    hairColorId: hair.id,
    hairColor: hair.name
  };
  for (const key of Object.keys(data) as Array<keyof typeof data>) {
    assert.ok(
      before[key] === null || before[key] === data[key],
      `发现未预期的人工修改，停止覆盖：${key}`
    );
  }
  if (validateOnly) {
    console.log('预检通过：仅补齐巴隆切里出生日期、出生城市/国家和黑色发色关联。');
    return;
  }
  if (verifyOnly) {
    for (const key of Object.keys(data) as Array<keyof typeof data>)
      assert.equal(before[key], data[key]);
  } else if (
    Object.entries(data).some(([key, value]) => before[key as keyof typeof data] !== value)
  ) {
    const backup = join(tmpdir(), `adolfo-baloncieri-profile-${Date.now()}.json`);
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
        { ...after, updatedAt: before.updatedAt },
        { ...before, ...data },
        '不得更改其他基础资料、clubs、经历、荣誉、国籍及PA'
      );
    });
  }

  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.birthDate, data.birthDate);
  assert.equal(detail.birthCityRef?.id, city.id);
  assert.equal(detail.birthCityRef?.uid, '459');
  assert.equal(detail.birthCityRef?.country?.id, city.countryId);
  assert.equal(detail.birthCountry?.id, city.countryId);
  assert.equal(detail.hairColorRef?.id, hair.id);
  assert.equal(detail.hairColorRef?.name, '黑色');
  assert.equal(detail.clubs, before.clubs);
  assert.deepEqual(detail.profileClubNames, ['亚历山德里亚', '都灵', '科莫']);
  console.log(
    JSON.stringify(
      {
        mode: verifyOnly ? '回读通过' : '修改完成',
        name: detail.chineseName,
        birthDate: new Date(detail.birthDate!).toISOString().slice(0, 10),
        birthCity: detail.birthCityRef?.name,
        birthCityUid: detail.birthCityRef?.uid,
        birthCountry: detail.birthCountry?.name,
        hairColor: detail.hairColorRef?.name,
        profileClubNames: detail.profileClubNames,
        legacyClubs: detail.clubs
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
