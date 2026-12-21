import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03he200cuknm1t0sfrd39';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
const names = ['巴西', '德国', '意大利'];
const nationality = names.join('、');
const include = {
  nationalities: { orderBy: { countryId: 'asc' as const } },
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

// 用户确认按足球资料口径补齐三项国籍，不改变代表国家。
// 德国：德转详细资料列巴西、德国，未取得原始入籍文件。
// https://www.transfermarkt.it/-/profil/spieler/70
// 意大利：罗马官方2000-10-24公告明确记载宣誓取得意大利国籍。
// https://web.archive.org/web/20010627053836/http://www.asromacalcio.it/sito-ufficiale/news/articolo131.html
async function main() {
  await prisma.$transaction(async (tx) => {
    const before = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
    assert.equal(before.uid, '41039859');
    assert.equal(before.englishName, 'Émerson Ferreira da Rosa');
    assert.ok(['巴西', nationality].includes(before.nationality ?? ''), '国籍文字已变化，停止覆盖');
    const countries = await tx.country.findMany({ where: { name: { in: names } } });
    const ids = names.map((name) => {
      const matches = countries.filter((row) => row.name === name);
      assert.equal(matches.length, 1, `${name}国家记录必须唯一匹配`);
      return matches[0].id;
    });
    assert.equal(before.countryId, ids[0], '代表国家必须仍为巴西');
    assert.ok(before.nationalities.some((row) => row.countryId === ids[0]));
    assert.ok(
      before.nationalities.every((row) => ids.includes(row.countryId)),
      '发现其他国籍，停止'
    );
    if (validateOnly) {
      console.log(
        JSON.stringify({ mode: '预检', before: before.nationality, after: nationality }, null, 2)
      );
      return;
    }
    if (!verifyOnly) {
      for (const countryId of ids) {
        await tx.playerNationality.upsert({
          where: { playerId_countryId: { playerId, countryId } },
          create: { playerId, countryId },
          update: {}
        });
      }
      if (before.nationality !== nationality)
        await tx.player.update({ where: { id: playerId }, data: { nationality } });
    }
    const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
    assert.deepEqual(after.nationalities.map((row) => row.countryId).sort(), [...ids].sort());
    for (const existing of before.nationalities)
      assert.deepEqual(
        after.nationalities.find((row) => row.countryId === existing.countryId),
        existing
      );
    assert.deepEqual(
      { ...after, nationalities: before.nationalities, updatedAt: before.updatedAt },
      { ...before, nationality },
      '只能修改国籍文字和关联，其他资料、代表国家、经历、荣誉及PA不得变化'
    );
  });
  if (validateOnly) return;
  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.nationality, nationality);
  assert.deepEqual(detail.nationalities.map((row) => row.country.name).sort(), [...names].sort());
  assert.equal(detail.country?.name, '巴西');
  console.log(
    JSON.stringify(
      {
        mode: verifyOnly ? '回读' : '修改',
        chineseName: detail.chineseName,
        nationality: detail.nationality,
        linkedCountries: detail.nationalities.map((row) => row.country.name),
        representedCountry: detail.country?.name,
        pa: detail.pa
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
