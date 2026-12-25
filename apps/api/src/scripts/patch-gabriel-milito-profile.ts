import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));

const nationalityNames = ['阿根廷', '意大利'];
const nationality = nationalityNames.join('、');
const originalEvaluation = {
  coreEvaluation: '巴萨梦三欧冠冠军主力，阿根廷国家队主力',
  playerPositioning: '五大联赛强队主力/豪门轮换级别',
  teamContribution: '铁血“元帅”，盯人凶悍，精神属性顶级，梦三功臣'
};
const evaluation = {
  coreEvaluation: '独立竞技与萨拉戈萨主力中卫，阿根廷国脚；巴萨首季主力，长期伤停后转为轮换。',
  playerPositioning: '西甲主力中卫，巴萨首季主力、伤后轮换。',
  teamContribution:
    '独立竞技与萨拉戈萨后防重要成员，随萨拉戈萨夺得2004年国王杯；巴萨时期因伤出场受限。'
};
const evaluationKeys = Object.keys(evaluation) as Array<keyof typeof evaluation>;
const include = {
  nationalities: { orderBy: { countryId: 'asc' as const } },
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

// 用户确认仅修改核心定评、国籍、球队贡献、球员定位；代表国家保留阿根廷。
// https://en.wikipedia.org/wiki/Gabriel_Milito
// https://en.wikipedia.org/wiki/2010%E2%80%9311_FC_Barcelona_season
// 意大利护照：https://www.20minutos.es/deportes/noticia/milito-asegura-zaragoza-248113/0/
async function main() {
  const playerId = await prisma.$transaction(
    async (tx) => {
      const players = await tx.player.findMany({ where: { uid: '3100476' }, include });
      assert.equal(players.length, 1, '米利托UID必须唯一匹配');
      const before = players[0];
      assert.equal(before.chineseName, '加布里埃尔·米利托');
      assert.equal(before.englishName, 'Gabriel Milito');
      assert.ok(before.paEvaluation, '使用现有PA评定，不得新建');
      for (const key of evaluationKeys)
        assert.ok(
          [originalEvaluation[key], evaluation[key]].includes(before.paEvaluation[key] ?? ''),
          `${key}已变化，停止覆盖`
        );
      assert.ok(['阿根廷', nationality].includes(before.nationality ?? ''), '国籍文字已变化');

      const countries = await tx.country.findMany({
        where: { name: { in: nationalityNames } }
      });
      const countryIds = nationalityNames.map((name) => {
        const matches = countries.filter((country) => country.name === name);
        assert.equal(matches.length, 1, `${name}必须唯一匹配现有国家`);
        return matches[0].id;
      });
      assert.equal(before.countryId, countryIds[0], '代表国家必须仍为阿根廷');
      assert.equal(before.representedCountry, '阿根廷');
      assert.ok(before.nationalities.some((row) => row.countryId === countryIds[0]));
      assert.ok(
        before.nationalities.every((row) => countryIds.includes(row.countryId)),
        '发现其他国籍，停止覆盖'
      );

      if (validateOnly) {
        console.log(
          JSON.stringify(
            {
              mode: '预检',
              before: {
                nationality: before.nationality,
                ...Object.fromEntries(evaluationKeys.map((key) => [key, before.paEvaluation![key]]))
              },
              after: { nationality, ...evaluation }
            },
            null,
            2
          )
        );
        return before.id;
      }

      if (!verifyOnly) {
        if (before.nationality !== nationality)
          await tx.player.update({ where: { id: before.id }, data: { nationality } });
        for (const countryId of countryIds)
          await tx.playerNationality.upsert({
            where: { playerId_countryId: { playerId: before.id, countryId } },
            create: { playerId: before.id, countryId },
            update: {}
          });
        if (evaluationKeys.some((key) => before.paEvaluation![key] !== evaluation[key]))
          await tx.playerPaEvaluation.update({
            where: { playerId: before.id },
            data: evaluation
          });
      }

      const after = await tx.player.findUniqueOrThrow({ where: { id: before.id }, include });
      assert.ok(after.paEvaluation);
      assert.deepEqual(
        after.nationalities.map((row) => row.countryId).sort(),
        [...countryIds].sort()
      );
      for (const row of before.nationalities)
        assert.deepEqual(
          after.nationalities.find((item) => item.countryId === row.countryId),
          row
        );
      assert.deepEqual(
        { ...after, nationalities: before.nationalities },
        {
          ...before,
          nationality,
          updatedAt: after.updatedAt,
          paEvaluation: {
            ...before.paEvaluation,
            ...evaluation,
            updatedAt: after.paEvaluation.updatedAt
          }
        },
        '仅允许修改四项指定资料及更新时间，其他基础资料、代表国家、球队、经历、荣誉和PA必须不变'
      );
      return before.id;
    },
    { isolationLevel: 'Serializable' }
  );
  if (validateOnly) return;

  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.nationality, nationality);
  assert.deepEqual(
    detail.nationalities.map((row) => row.country.name).sort(),
    [...nationalityNames].sort()
  );
  assert.equal(detail.country?.name, '阿根廷');
  for (const key of evaluationKeys) assert.equal(detail.paEvaluation?.[key], evaluation[key]);
  console.log(
    JSON.stringify(
      {
        mode: verifyOnly ? '回读' : '修改',
        chineseName: detail.chineseName,
        nationality: detail.nationality,
        representedCountry: detail.country?.name,
        ...evaluation,
        pa: detail.pa
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
