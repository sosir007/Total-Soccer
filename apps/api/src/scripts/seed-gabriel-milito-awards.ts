import assert from 'node:assert/strict';
import { AwardScopeType as Scope, AwardTargetType, type AwardEdition } from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbt00aqknm16wuxr4vc';
const uid = '3100476';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));

const seeds = [
  {
    code: 'ARGENTINE_FOOTBALLER_OF_THE_YEAR',
    name: '阿根廷足球先生',
    scope: Scope.COUNTRY,
    category: '国家一级综合奖',
    rule: 'COUNTRY_ANNUAL_LEVEL_1_OVERALL_RANK_1',
    rank: 1,
    placement: '第一名',
    score: 2,
    source: 'https://www.rsssf.org/miscellaneous/arg-poy.html',
    remark:
      '用户确认录入2002年阿根廷足球先生。RSSSF历届获奖表列Gabriel Alejandro Milito、CA Independiente；阿根廷体育记者协会Olimpia de Plata足球分项，不是综合体育Olimpia de Oro，也不是阿根廷足协官方奖。复用国家一级综合奖第一名2分，不乘阿甲系数，不计顶级奖项数。'
  },
  {
    code: 'SOUTH_AMERICAN_TEAM_OF_THE_YEAR',
    name: '南美年度最佳阵容',
    scope: Scope.CONFEDERATION,
    category: '洲际二级阵容奖',
    rule: 'CONFEDERATION_ANNUAL_LEVEL_2_XI_SELECTED',
    rank: null,
    placement: '入选',
    score: 4,
    source: 'https://www.rsssf.org/miscellaneous/sam-toy.html',
    remark:
      '用户确认录入2002年南美年度最佳阵容。RSSSF完整名单列D: Gabriel MILITO [Argentina / Independiente]，后卫，当年阵型3-4-3；由乌拉圭《El País》评选，不表述为南美足联直接授奖。沿用洲际二级阵容奖4分，不乘国家或联赛系数；结果为入选，不虚构排名票分，不与南美足球先生第六名混淆，不计顶级奖项数。'
  }
];
// 临时清单收尾后的未录事项：Premio Chamigo 2002仅有短视频线索，未核清颁奖主体、
// 范围及独立获奖依据，暂不录；线索入口https://es.wikipedia.org/wiki/Gabriel_Milito。
// Konex、国米2010年个人奖及三冠容易与哥哥Diego Milito混淆，不归给Gabriel。
// 未取得永久球衣退役、看台命名、官方历史阵容或名人堂的可靠本人依据，不补造。
// 传记、球迷歌曲、昵称及队长履历不另计成就；教练荣誉也不混入球员荣誉。
// 人物页https://en.wikipedia.org/wiki/Gabriel_Milito；退役回顾：
// https://www.infobae.com/2012/06/12/652954-gabriel-milito-un-crack-los-elegantes-que-dice-adios-la-camiseta-sus-amores/
const achievements = [
  {
    name: '南美足球先生第六名',
    season: '2002',
    score: 0,
    isScoring: false,
    sortOrder: 10,
    externalUrl: 'https://www.rsssf.org/miscellaneous/sampoy02.html',
    remark:
      '用户确认作为0分个人成就展示。RSSSF完整票表列2002年乌拉圭《El País》南美足球先生第六名，Gabriel MILITO、阿根廷、Independiente，25票分；票分不是项目荣誉积分。不按前三名计分，不新建可能误匹配第一名规则的AwardRecipient，与2002南美年度最佳阵容是不同评选结果。'
  },
  {
    name: '在独立竞技主场举行告别纪念赛',
    season: '2013',
    score: 0,
    isScoring: false,
    sortOrder: 20,
    externalUrl:
      'https://www.infobae.com/2013/12/26/1533258-en-una-noche-pura-emocion-gabriel-milito-se-despidio-del-futbol-la-cancha-independiente/',
    remark:
      '用户确认作为0分生涯纪念成就展示。Infobae于2013-12-26刊载的同期报道确认，在解放者美洲球场，独立竞技2002冠军班底对阵米利托之友，收益用于Villa Domínico青训设施；组织方为Imagen Deportiva，不直接写成俱乐部主办。仅按2013年展示，不把刊载日期直接当比赛日期；正式退役仍为2012年，不当作正式比赛冠军、名人堂或永久球衣退役，不采用报道未逐项核实的16冠汇总。'
  }
];
const codes = seeds.map((seed) => seed.code);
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
  const before = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
  assert.equal(before.uid, uid);
  assert.equal(before.chineseName, '加布里埃尔·米利托');
  assert.equal(before.englishName, 'Gabriel Milito');
  assert.equal(before.teamHonors.length, 12, '先保留已确认的7冠5亚');

  const result = await prisma.$transaction(
    async (tx) => {
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({ where: { id: playerId }, include }),
        before,
        '预检后资料发生变化，停止覆盖'
      );
      const awardsBefore = await tx.award.findMany({ orderBy: { id: 'asc' } });
      const editionsBefore = await tx.awardEdition.findMany({
        where: { award: { code: { in: codes } } },
        orderBy: { id: 'asc' }
      });
      const recipientsBefore = await tx.awardRecipient.findMany({
        where: { edition: { award: { code: { in: codes } } } },
        orderBy: { id: 'asc' }
      });
      const rulesBefore = await tx.awardRule.findMany({ orderBy: { id: 'asc' } });
      const confederations = await tx.confederation.findMany({
        where: { code: 'CONMEBOL' }
      });
      assert.equal(confederations.length, 1, '南美足联必须唯一匹配');
      const confederation = confederations[0];
      const argentina = await tx.country.findFirstOrThrow({
        where: { uid: '1649', name: '阿根廷' }
      });
      const created = { editions: 0, recipients: 0, achievements: 0 };
      const targetIds: string[] = [];
      for (const seed of seeds) {
        const label = `${seed.code}/2002`;
        const award = awardsBefore.find((row) => row.code === seed.code);
        assert.ok(award, `${label}必须复用现有奖项`);
        assert.equal(award.name, seed.name, label);
        assert.equal(award.targetType, AwardTargetType.PLAYER, label);
        assert.equal(award.scopeType, seed.scope, label);
        assert.equal(award.category, seed.category, label);
        assert.equal(award.enabled, true, label);
        assert.equal(award.competitionId, null, label);
        assert.equal(award.countryId, seed.scope === Scope.COUNTRY ? argentina.id : null, label);
        assert.equal(
          award.confederationId,
          seed.scope === Scope.CONFEDERATION ? confederation.id : null,
          label
        );
        const rule = rulesBefore.find((row) => row.code === seed.rule);
        assert.ok(rule?.enabled && !rule.topAward, label);
        assert.equal(rule.scopeType, seed.scope, label);
        assert.equal(rule.category, seed.category, label);
        assert.equal(rule.rank, seed.rank, label);
        assert.equal(rule.baseScore * rule.coefficient, seed.score, label);

        const matches = editionsBefore.filter(
          (row) =>
            row.awardId === award.id &&
            (row.year === 2002 || row.name === '2002年' || row.name === '2002')
        );
        assert.ok(matches.length <= 1, `${label}届次必须唯一`);
        let edition: AwardEdition | undefined = matches[0];
        if (!edition && verifyOnly) assert.fail(`${label}届次缺失`);
        if (!edition && !validateOnly) {
          edition = await tx.awardEdition.create({
            data: {
              awardId: award.id,
              name: '2002年',
              year: 2002,
              externalUrl: seed.source,
              remark: '本次仅补入加布里埃尔·米利托的确认记录，不表示该届所有入选者或候选人完整。'
            }
          });
          created.editions += 1;
        }
        if (!edition) continue;
        assert.equal(edition.year, 2002, label);
        assert.equal(edition.season, null, label);
        assert.equal(edition.month, null, label);
        assert.equal(edition.competitionEditionId, null, label);
        const data = {
          playerId,
          editionId: edition.id,
          targetType: AwardTargetType.PLAYER,
          rank: seed.rank,
          placement: seed.placement,
          externalUrl: seed.source,
          remark: seed.remark
        };
        let recipient = before.awardRecipients.find((row) => row.editionId === edition.id);
        if (!recipient && verifyOnly) assert.fail(`${label}本人记录缺失`);
        if (!recipient && !validateOnly) {
          recipient = await tx.awardRecipient.create({ data });
          created.recipients += 1;
        }
        if (recipient) {
          for (const key of Object.keys(data) as Array<keyof typeof data>)
            assert.equal(recipient[key], data[key], `${label}保留人工修改并停止：${key}`);
          assert.equal(recipient.countryId, null, label);
          assert.equal(recipient.clubId, null, label);
          targetIds.push(recipient.id);
        }
      }
      assert.ok(
        before.awardRecipients.every((row) => targetIds.includes(row.id)),
        '存在清单外奖项，停止以避免覆盖'
      );
      for (const data of achievements) {
        const matches = before.honors.filter((row) => row.name === data.name);
        assert.ok(matches.length <= 1, `${data.name}不得重复`);
        if (matches[0]) {
          for (const key of Object.keys(data) as Array<keyof typeof data>)
            assert.equal(matches[0][key], data[key], `${data.name}保留人工修改并停止：${key}`);
        } else if (verifyOnly) assert.fail(`${data.name}尚未录入`);
        else if (!validateOnly) {
          await tx.playerHonor.create({ data: { playerId, ...data } });
          created.achievements += 1;
        }
      }
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.deepEqual(
        { ...after, awardRecipients: before.awardRecipients, honors: before.honors },
        before,
        '只增加确认的两项奖项及两项0分成就'
      );
      assert.equal(
        after.awardRecipients.length,
        before.awardRecipients.length + created.recipients
      );
      assert.equal(after.honors.length, before.honors.length + created.achievements);
      for (const row of before.honors)
        assert.deepEqual(
          after.honors.find((honor) => honor.id === row.id),
          row
        );
      assert.deepEqual(await tx.award.findMany({ orderBy: { id: 'asc' } }), awardsBefore);
      assert.deepEqual(await tx.awardRule.findMany({ orderBy: { id: 'asc' } }), rulesBefore);
      assert.deepEqual(
        await tx.awardEdition.findMany({
          where: { id: { in: editionsBefore.map((row) => row.id) } },
          orderBy: { id: 'asc' }
        }),
        editionsBefore,
        '不覆盖既有奖项届次'
      );
      assert.deepEqual(
        await tx.awardRecipient.findMany({
          where: { id: { in: recipientsBefore.map((row) => row.id) } },
          orderBy: { id: 'asc' }
        }),
        recipientsBefore,
        '不修改本人或其他球员的既有获奖记录'
      );
      if (validateOnly) return { created, summary: null };

      assert.equal(after.awardRecipients.length, 2);
      assert.equal(new Set(targetIds).size, 2);
      const service = new PlayersService(tx as unknown as PrismaService);
      const summary = (await service.findHonorSummary({ keyword: uid })).items.find(
        (row) => row.id === playerId
      );
      assert.ok(summary);
      assert.equal(summary.awardCount, 2);
      assert.equal(summary.personalAwardScore, 6);
      assert.equal(summary.achievementScore, 0);
      assert.equal(summary.teamHonorCount, 12);
      assert.equal(summary.teamHonorScore, 50.56);
      assert.equal(summary.totalScore, 56.56);
      const details = Object.values(summary.scoreDetails).flat();
      for (const seed of seeds) {
        const rows = details.filter(
          (row) => row.competitionName === seed.name && row.label === '2002'
        );
        assert.equal(rows.length, 1, seed.code);
        assert.equal(rows[0].score, seed.score, seed.code);
      }
      const cache = { awardCount: 2, topAwardCount: 0, honorScore: summary.totalScore };
      if (
        !verifyOnly &&
        Object.entries(cache).some(([key, value]) => after[key as keyof typeof cache] !== value)
      )
        await tx.player.update({ where: { id: playerId }, data: cache });
      const saved = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.deepEqual(
        {
          ...saved,
          awardRecipients: before.awardRecipients,
          honors: before.honors,
          updatedAt: before.updatedAt
        },
        { ...before, ...cache },
        '仅新增确认奖项和0分成就并核对缓存，PA、评定、经历、团队奖杯及其他资料不变'
      );
      return { created, summary };
    },
    { timeout: 30000 }
  );
  if (!validateOnly) {
    const service = new PlayersService(prisma);
    const detail = await service.findOne(playerId);
    const list = (await service.findHonorListSummary({ keyword: uid })).items.find(
      (row) => row.id === playerId
    );
    assert.ok(list);
    assert.equal(detail.honorScore, 56.56);
    assert.equal(list.totalScore, 56.56);
    assert.equal(list.awardScore, 6);
    assert.equal(list.teamHonorScore, 50.56);
    assert.equal(detail.pa, before.pa);
    assert.equal(detail.teamHonors.length, 12);
    assert.equal(detail.personalHonors.length, 2);
    assert.equal(detail.honors.length, before.honors.length + result.created.achievements);
    for (const data of achievements) {
      const rows = detail.honors.filter((row) => row.name === data.name);
      assert.equal(rows.length, 1, data.name);
      for (const key of Object.keys(data) as Array<keyof typeof data>)
        assert.equal(rows[0][key], data[key], data.name);
      assert.ok(!JSON.stringify(list.cells).includes(data.name), '0分成就不进入计分荣誉清单');
    }
    for (const seed of seeds) {
      const records = detail.personalHonors.filter((row) => row.edition.award.code === seed.code);
      assert.equal(records.length, 1, seed.code);
      assert.equal(records[0].edition.year, 2002, seed.code);
      assert.equal(records[0].rank, seed.rank, seed.code);
      assert.equal(records[0].placement, seed.placement, seed.code);
      assert.equal(records[0].isScoring, true, seed.code);
      assert.ok(JSON.stringify(list.cells).includes(seed.name), seed.code);
    }
  }
  console.log(
    JSON.stringify(
      {
        mode: validateOnly ? '预检' : verifyOnly ? '回读' : '录入',
        created: result.created,
        target: seeds.map(({ name, rank, placement, score }) => ({
          name,
          year: 2002,
          rank,
          placement,
          score
        })),
        displayOnlyAchievements: achievements.map(({ name, season, score, isScoring }) => ({
          name,
          season,
          score,
          isScoring
        })),
        ...(result.summary
          ? {
              personalAwardScore: result.summary.personalAwardScore,
              teamHonorScore: result.summary.teamHonorScore,
              totalScore: result.summary.totalScore
            }
          : {}),
        pa: before.pa
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
