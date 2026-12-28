import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hc500b4knm181ap5wye';
const verifyOnly = process.argv.includes('--verify-only');
// User-approved profile corrections; citizenship follows the football database source.
// https://www.transfermarkt.com/patrick-mboma/profil/spieler/26415
// https://www.transfermarkt.com/patrick-mboma/profil/trainer/115179
// https://en.wikipedia.org/wiki/Patrick_Mboma
const profile = {
  nationality: '喀麦隆、法国',
  staffRoles: '俱乐部董事会成员'
};
const evaluation = {
  playerPositioning: '非洲顶尖前锋，喀麦隆国家队核心，曾在意甲及日本联赛有突出表现',
  coreEvaluation: '2000年非洲足球先生，喀麦隆两届非洲杯冠军及悉尼奥运金牌的重要前锋。',
  teamContribution:
    '帮助喀麦隆夺得2000、2002年非洲杯冠军及2000年奥运金牌；1997年以25球获J联赛金靴，1999–2000赛季以6球并列意大利杯最佳射手。'
};
const previous = {
  playerPositioning: '世界级球星，五大联赛豪门主力/核心，洲际级顶尖球员',
  coreEvaluation: '非洲冠军核心，非洲足球先生',
  teamContribution: null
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
    assert.equal(before.uid, '11103');
    assert.equal(before.englishName, 'Patrick Mboma');
    assert.ok(['喀麦隆', profile.nationality].includes(before.nationality ?? ''));
    assert.ok(before.staffRoles === null || before.staffRoles === profile.staffRoles);
    assert.ok(before.paEvaluation);
    for (const key of Object.keys(evaluation) as Array<keyof typeof evaluation>)
      assert.ok([previous[key], evaluation[key]].includes(before.paEvaluation[key]), key);
    const countries = await tx.country.findMany({ where: { name: { in: ['喀麦隆', '法国'] } } });
    const ids = ['喀麦隆', '法国'].map((name) => {
      const matches = countries.filter((c) => c.name === name);
      assert.equal(matches.length, 1);
      return matches[0].id;
    });
    assert.equal(before.countryId, ids[0]);
    assert.ok(before.nationalities.every((n) => ids.includes(n.countryId)));
    if (!verifyOnly) {
      for (const countryId of ids)
        await tx.playerNationality.upsert({
          where: { playerId_countryId: { playerId, countryId } },
          create: { playerId, countryId },
          update: {}
        });
      await tx.player.update({ where: { id: playerId }, data: profile });
      await tx.playerPaEvaluation.update({ where: { playerId }, data: evaluation });
    }
    const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
    assert.ok(after.paEvaluation);
    assert.deepEqual(after.nationalities.map((n) => n.countryId).sort(), [...ids].sort());
    for (const existing of before.nationalities)
      assert.deepEqual(
        after.nationalities.find((n) => n.countryId === existing.countryId),
        existing
      );
    assert.deepEqual(
      {
        ...after,
        updatedAt: before.updatedAt,
        nationalities: before.nationalities,
        paEvaluation: before.paEvaluation
      },
      { ...before, ...profile },
      'Only approved profile fields may change'
    );
    assert.deepEqual(
      { ...after.paEvaluation, updatedAt: before.paEvaluation.updatedAt },
      { ...before.paEvaluation, ...evaluation },
      'Preserve PA and all other evaluation fields'
    );
  });
  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.nationality, profile.nationality);
  assert.equal(detail.staffRoles, profile.staffRoles);
  assert.equal(detail.country?.name, '喀麦隆');
  assert.deepEqual(
    detail.nationalities.map((n) => n.country.name).sort(),
    ['喀麦隆', '法国'].sort()
  );
  for (const key of Object.keys(evaluation) as Array<keyof typeof evaluation>)
    assert.equal(detail.paEvaluation?.[key], evaluation[key]);
  console.log(
    JSON.stringify(
      {
        mode: verifyOnly ? 'verified' : 'applied',
        name: detail.chineseName,
        ...profile,
        ...evaluation,
        representedCountry: detail.country?.name,
        pa: detail.pa
      },
      null,
      2
    )
  );
}
void runSeed(prisma, main);
