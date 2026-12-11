import assert from 'node:assert/strict';
import { PrismaClient } from '@prisma/client';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaClient();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');

// 用户指定的城市 UID、中文名及国家归属；仅修正这些城市与雷东多的出生地、发色。
const citySeeds = [
  { uid: '3100011', name: '阿德罗格', countryUid: '1649', countryName: '阿根廷' },
  { uid: '100090', name: '斯旺西', countryUid: '801', countryName: '威尔士' },
  { uid: '103195', name: '香港', countryUid: '111', countryName: '中国香港' },
  {
    uid: '1300142',
    name: '莫斯塔尔',
    countryUid: '759',
    countryName: '波斯尼亚和黑塞哥维那'
  },
  { uid: '1300576', name: '布达佩斯', countryUid: '773', countryName: '匈牙利' },
  { uid: '1301073', name: '莫斯科', countryUid: '791', countryName: '俄罗斯' },
  { uid: '1301309', name: '加的夫', countryUid: '801', countryName: '威尔士' }
];

async function main() {
  await prisma.$transaction(
    async (tx) => {
      const players = await tx.player.findMany({ where: { uid: '41011442' } });
      assert.equal(players.length, 1, '雷东多 UID 必须唯一');
      const player = players[0];
      assert.equal(player.chineseName, '费尔南多·雷东多');
      const hairColor = await tx.hairColor.findUniqueOrThrow({ where: { code: '3' } });
      assert.ok(['深棕色/咖啡色', '咖啡色'].includes(hairColor.name));

      const cities = new Map<
        string,
        { id: string; uid: string; name: string; countryId: string | null }
      >();
      for (const seed of citySeeds) {
        const countries = await tx.country.findMany({ where: { uid: seed.countryUid } });
        assert.equal(countries.length, 1, `${seed.countryName} UID 必须唯一`);
        const country = countries[0];
        assert.equal(country.name, seed.countryName);
        const matches = await tx.city.findMany({
          where: { OR: [{ uid: seed.uid }, { name: seed.name }] }
        });
        assert.ok(matches.length <= 1, `${seed.name} 的名称或 UID 存在冲突`);
        const existing = matches[0];
        if (existing) {
          assert.equal(existing.uid, seed.uid);
          assert.equal(existing.name, seed.name);
          assert.ok(
            !existing.countryId || existing.countryId === country.id,
            `${seed.name} 已关联其他国家，停止覆盖`
          );
        }
        if (validateOnly) continue;

        if (!verifyOnly) {
          if (existing) {
            if (existing.countryId !== country.id) {
              await tx.city.update({ where: { id: existing.id }, data: { countryId: country.id } });
            }
          } else {
            assert.equal(seed.uid, '3100011', '只允许新增阿德罗格');
            await tx.city.create({
              data: {
                importKey: `manual:city:${country.id}:${seed.uid}:${seed.name}`,
                uid: seed.uid,
                name: seed.name,
                countryId: country.id
              }
            });
          }
        }
        const saved = await tx.city.findFirstOrThrow({ where: { uid: seed.uid } });
        assert.equal(saved.countryId, country.id, `${seed.name} 国家关联回读不一致`);
        cities.set(seed.uid, saved);
      }

      if (validateOnly) {
        console.log('预检通过：7 座城市、雷东多及发色配置。');
        return;
      }

      const birthCity = cities.get('3100011');
      assert.ok(birthCity);
      const data = {
        birthCityId: birthCity.id,
        birthCityUid: birthCity.uid,
        birthCity: birthCity.name,
        birthCountryId: birthCity.countryId,
        hairColorId: hairColor.id,
        hairColor: hairColor.name
      };
      if (!verifyOnly) await tx.player.update({ where: { id: player.id }, data });
      const saved = await tx.player.findUniqueOrThrow({ where: { id: player.id } });
      for (const [key, value] of Object.entries(data)) {
        assert.equal(saved[key as keyof typeof saved], value, `${key} 回读不一致`);
      }
      const changedFields = new Set([...Object.keys(data), 'updatedAt']);
      for (const key of Object.keys(player) as Array<keyof typeof player>) {
        if (!changedFields.has(key)) assert.deepEqual(saved[key], player[key], `${key} 不应改动`);
      }

      console.log(
        JSON.stringify(
          {
            mode: verifyOnly ? '回读通过' : '修改完成',
            cities: [...cities.values()].map(({ uid, name, countryId }) => ({
              uid,
              name,
              countryId
            })),
            player: { uid: saved.uid, chineseName: saved.chineseName, ...data }
          },
          null,
          2
        )
      );
    },
    { timeout: 15000 }
  );
}

await runSeed(prisma, main);
