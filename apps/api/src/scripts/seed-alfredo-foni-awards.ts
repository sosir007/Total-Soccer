import assert from 'node:assert/strict';
import { AwardScopeType, AwardTargetType } from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf2gjs800irknqc6pvm7002';
const uid = '9000000007';
const code = 'FIFA_WORLD_CUP_ALL_STAR_TEAM';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly), '预检和回读模式不能同时使用');
const source = 'https://www.olympedia.org/athletes/26050';
const remark =
  '用户确认录入1938年世界杯历史最佳阵容，右后卫；复用世界杯二级阵容奖入选规则计6分，不计顶级奖项数。同届不同来源合并为一次入选，不另建同名成就。Olympedia人物正文明确记载入选；意大利语人物页亦列此荣誉并引用Sporting99，其1938完整名单含福尼。Sporting99与人物页存在引用关系，不算两份独立原始证据。另一套1938非官方名单只列拉瓦、多明戈斯·达吉亚两名后卫，没有福尼；保留名单分歧，尚未核清原始评选主体与日期，不表述为1938年FIFA技术研究组现场正式授奖或官方追授。来源：https://www.olympedia.org/athletes/26050 ；https://football.sporting99.com/fifa-world-cup-all-star-team.html ；https://it.wikipedia.org/wiki/Alfredo_Foni#Individuale ；分歧名单：https://en.wikipedia.org/wiki/FIFA_World_Cup_awards#All-Star_Team_and_Dream_Team';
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
  assert.equal(before.chineseName, '阿尔弗雷多·福尼');
  assert.equal(before.englishName, 'Alfredo Foni');
  assert.equal(before.teamHonors.length, 9, '保留已确认的5冠2亚2季');
  assert.equal(before.honors.length, 0, '出现其他成就时先复核范围');
  const result = await prisma.$transaction(
    async (tx) => {
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({ where: { id: playerId }, include }),
        before,
        '预检后资料变化，停止录入'
      );
      const award = await tx.award.findUniqueOrThrow({ where: { code } });
      assert.equal(award.name, '国际足联世界杯最佳阵容');
      assert.equal(award.targetType, AwardTargetType.PLAYER);
      assert.equal(award.scopeType, AwardScopeType.WORLD);
      assert.equal(award.category, '世界杯二级阵容奖');
      assert.equal(award.enabled, true);
      assert.equal(award.countryId, null);
      assert.equal(award.confederationId, null);
      const rule = await tx.awardRule.findUniqueOrThrow({
        where: { code: 'WORLD_CUP_LEVEL_2_XI_SELECTED' }
      });
      assert.equal(rule.enabled, true);
      assert.equal(rule.topAward, false);
      assert.equal(rule.scopeType, award.scopeType);
      assert.equal(rule.category, award.category);
      assert.equal(rule.rank, null);
      assert.equal(rule.placement, null);
      assert.equal(rule.baseScore * rule.coefficient, 6);
      const events = await tx.competitionEdition.findMany({
        where: { competition: { code: 'FIFA_WORLD_CUP' }, year: 1938 },
        include: { competition: true }
      });
      assert.equal(events.length, 1, '1938世界杯赛事届次必须唯一');
      const event = events[0];
      assert.equal(award.competitionId, event.competitionId);
      assert.equal(event.competition.enabled, true);
      assert.equal(event.competition.includeInStats, true);
      const italy = await tx.country.findMany({ where: { uid: '776', name: '意大利' } });
      assert.equal(italy.length, 1);
      assert.equal(before.countryId, italy[0].id);
      const careers = before.careers.filter(
        (row) =>
          row.careerType === 'COUNTRY' &&
          row.countryId === italy[0].id &&
          row.nationalTeamLevel === 'SENIOR'
      );
      assert.equal(careers.length, 1);
      assert.ok(careers[0].startYear! <= 1938 && careers[0].endYear! >= 1938);

      const editionsBefore = await tx.awardEdition.findMany({
        where: { awardId: award.id },
        orderBy: { id: 'asc' }
      });
      const recipientsBefore = await tx.awardRecipient.findMany({
        where: { edition: { awardId: award.id } },
        orderBy: { id: 'asc' }
      });
      const matches = editionsBefore.filter(
        (row) =>
          row.year === 1938 ||
          row.name === '1938年' ||
          row.name === '1938' ||
          row.season === '1938' ||
          row.competitionEditionId === event.id
      );
      assert.ok(matches.length <= 1, '1938最佳阵容届次不得重复');
      const created = { editions: 0, recipients: 0 };
      let edition = matches[0];
      if (!edition && verifyOnly) assert.fail('1938最佳阵容届次尚未录入');
      if (!edition && !validateOnly) {
        edition = await tx.awardEdition.create({
          data: {
            awardId: award.id,
            competitionEditionId: event.id,
            name: '1938年',
            year: 1938,
            season: null,
            month: null,
            externalUrl: source,
            remark:
              '1938世界杯历史全明星阵容；早期名单存在不同版本，具体来源和分歧见个人记录。本次仅补用户确认的福尼，不表示该届完整名单已录，也不表述为当年FIFA技术研究组正式授奖。'
          }
        });
        created.editions += 1;
      }
      let recipientId: string | undefined;
      if (edition) {
        assert.equal(edition.year, 1938);
        assert.equal(edition.season, null);
        assert.equal(edition.month, null);
        assert.equal(edition.competitionEditionId, event.id);
        const data = {
          playerId,
          editionId: edition.id,
          targetType: AwardTargetType.PLAYER,
          rank: null,
          placement: '入选',
          clubId: null,
          countryId: null,
          externalUrl: source,
          remark
        };
        let recipient = before.awardRecipients.find((row) => row.editionId === edition.id);
        if (!recipient && verifyOnly) assert.fail('福尼1938世界杯最佳阵容记录尚未录入');
        if (!recipient && !validateOnly) {
          recipient = await tx.awardRecipient.create({ data });
          created.recipients += 1;
        }
        if (recipient) {
          for (const key of Object.keys(data) as Array<keyof typeof data>)
            assert.equal(recipient[key], data[key], `保留人工维护并停止：${key}`);
          recipientId = recipient.id;
        }
      }
      assert.ok(
        before.awardRecipients.every((row) => row.id === recipientId),
        '出现清单外个人奖项，停止以免误改'
      );
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.deepEqual(
        { ...after, awardRecipients: before.awardRecipients },
        before,
        '只新增一条个人奖项'
      );
      assert.equal(
        after.awardRecipients.length,
        before.awardRecipients.length + created.recipients
      );
      for (const row of before.awardRecipients)
        assert.deepEqual(
          after.awardRecipients.find((item) => item.id === row.id),
          row
        );
      assert.deepEqual(await tx.award.findUniqueOrThrow({ where: { code } }), award);
      assert.deepEqual(await tx.awardRule.findUniqueOrThrow({ where: { id: rule.id } }), rule);
      assert.deepEqual(
        await tx.competitionEdition.findUniqueOrThrow({
          where: { id: event.id },
          include: { competition: true }
        }),
        event,
        '不修改世界杯赛事或届次'
      );
      assert.deepEqual(
        await tx.awardEdition.findMany({
          where: { id: { in: editionsBefore.map((row) => row.id) } },
          orderBy: { id: 'asc' }
        }),
        editionsBefore,
        '不修改既有奖项届次'
      );
      assert.deepEqual(
        await tx.awardRecipient.findMany({
          where: { id: { in: recipientsBefore.map((row) => row.id) } },
          orderBy: { id: 'asc' }
        }),
        recipientsBefore,
        '不修改本人或其他球员已有获奖记录'
      );
      if (validateOnly) return { created, editionId: edition?.id, summary: null };

      assert.equal(after.awardRecipients.length, 1);
      const service = new PlayersService(tx as unknown as PrismaService);
      const summary = (await service.findHonorSummary({ keyword: uid })).items.find(
        (row) => row.id === playerId
      );
      assert.ok(summary);
      assert.equal(summary.awardCount, 1);
      assert.equal(summary.personalAwardScore, 6);
      assert.equal(summary.achievementScore, 0);
      assert.equal(summary.teamHonorCount, 9);
      assert.equal(summary.teamHonorScore, 62);
      assert.equal(summary.totalScore, 68);
      const scores = Object.values(summary.scoreDetails)
        .flat()
        .filter(
          (row) => row.competitionName === (award.shortName ?? award.name) && row.label === '1938'
        );
      assert.equal(scores.length, 1);
      assert.equal(scores[0].score, 6);
      const cache = { awardCount: 1, topAwardCount: 0, honorScore: summary.totalScore };
      if (
        !verifyOnly &&
        Object.entries(cache).some(([key, value]) => after[key as keyof typeof cache] !== value)
      )
        await tx.player.update({ where: { id: playerId }, data: cache });
      const saved = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.deepEqual(
        { ...saved, awardRecipients: before.awardRecipients, updatedAt: before.updatedAt },
        { ...before, ...cache },
        '仅新增奖项并同步计分缓存，PA、评定、经历、奖杯、成就和基础资料不变'
      );
      return { created, editionId: edition!.id, summary };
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
    assert.equal(detail.honorScore, 68);
    assert.equal(list.totalScore, 68);
    assert.equal(list.awardCount, 1);
    assert.equal(list.awardScore, 6);
    assert.equal(list.teamHonorCount, 9);
    assert.equal(list.teamHonorScore, 62);
    assert.equal(detail.pa, before.pa);
    assert.equal(detail.teamHonors.length, 9);
    assert.equal(detail.honors.length, 0);
    assert.equal(detail.personalHonors.length, 1);
    const recipient = detail.personalHonors[0];
    assert.equal(recipient.edition.award.code, code);
    assert.equal(recipient.edition.year, 1938);
    assert.equal(recipient.editionId, result.editionId);
    assert.equal(recipient.rank, null);
    assert.equal(recipient.placement, '入选');
    assert.equal(recipient.isScoring, true);
    assert.equal(recipient.externalUrl, source);
    assert.equal(recipient.remark, remark);
    assert.match(list.cells.worldCupAward.text, /1938.*最佳阵容/, '世界杯列内省略重复前缀');
  }
  console.log(
    JSON.stringify(
      {
        mode: validateOnly ? '预检' : verifyOnly ? '回读' : '录入',
        created: result.created,
        editionId: result.editionId ?? null,
        award: '1938年世界杯最佳阵容',
        placement: '入选',
        score: 6,
        ...(result.summary
          ? {
              personalAwardScore: result.summary.personalAwardScore,
              teamHonorCount: result.summary.teamHonorCount,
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
