import assert from 'node:assert/strict';
import { AwardScopeType, AwardTargetType, type Prisma } from '@prisma/client';
import { AwardsService } from '../awards/awards.service.js';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const code = 'TROFEO_EFE';
const season = '1995-96';
const source =
  'https://agenciaefe.es/vinicius-recibe-el-trofeo-efe-a-mejor-jugador-iberoamericano-del-2023/';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
const snapshotInclude = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  nationalities: { orderBy: { countryId: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  const players = await prisma.player.findMany({
    where: { uid: '707720' },
    include: snapshotInclude
  });
  assert.equal(players.length, 1, '西蒙尼UID必须唯一');
  const before = players[0];
  const playerId = before.id;
  assert.equal(before.chineseName, '迭戈·西蒙尼');
  const created = { awards: 0, editions: 0, recipients: 0 };

  await prisma.$transaction(
    async (tx) => {
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({ where: { id: playerId }, include: snapshotInclude }),
        before,
        '球员数据发生并发修改'
      );
      const rules = await tx.awardRule.findMany({ orderBy: { id: 'asc' } });
      const rule = rules.find((row) => row.code === 'MEDIA_EXTRA_WHITELIST_SELECTED');
      assert.ok(rule?.enabled && !rule.topAward);
      assert.equal(rule.scopeType, AwardScopeType.MEDIA);
      assert.equal(rule.category, '附加分');
      assert.equal(rule.baseScore * rule.coefficient, 1);
      assert.equal(rule.rank, null);
      assert.equal(rule.placement, null);
      const competition = await tx.competition.findUniqueOrThrow({
        where: { code: 'SPAIN_LA_LIGA' }
      });
      const seasons = await tx.competitionEdition.findMany({
        where: { competitionId: competition.id, season }
      });
      assert.equal(seasons.length, 1);
      const competitionEdition = seasons[0];
      assert.equal(competitionEdition.year, 1996);
      const clubs = await tx.club.findMany({ where: { uid: '1687', name: '马德里竞技' } });
      assert.equal(clubs.length, 1);
      const careers = before.careers.filter(
        (row) =>
          row.careerType === 'CLUB' &&
          row.clubId === clubs[0].id &&
          row.startSeason &&
          row.endSeason &&
          row.startSeason <= season &&
          row.endSeason >= season
      );
      assert.equal(careers.length, 1, '须唯一匹配马竞第一段经历');

      const data: Prisma.AwardUncheckedCreateInput = {
        level: '综合奖项',
        code,
        name: 'EFE西甲最佳伊比利亚美洲球员',
        englishName: 'Trofeo EFE',
        shortName: 'EFE西甲最佳伊比利亚美洲球员',
        targetType: AwardTargetType.PLAYER,
        scopeType: AwardScopeType.MEDIA,
        category: '附加分',
        competitionId: competition.id,
        externalUrl: source,
        enabled: true,
        sortOrder: 11150,
        dataComplete: false,
        dataRemark: '仅录入西蒙尼1995-96赛季获奖，主办方历届名单明确列名；不表示历届资料已补齐。',
        description:
          '西班牙埃菲通讯社（Agencia EFE）主办的Trofeo EFE。此处录入其西甲时期的最佳伊比利亚美洲球员年度奖，不等同于西甲全体球员最佳奖；后期评选范围演变不得直接照搬本届口径。按用户确认纳入媒体附加奖，每次获奖1分，不计顶级奖项数；不包含教练奖、俱乐部奖及跨十年特别奖。'
      };
      const awardsBefore = await tx.award.findMany({ orderBy: { id: 'asc' } });
      assert.ok(
        !awardsBefore.some(
          (row) =>
            row.code !== code &&
            (row.name === data.name ||
              row.englishName === data.englishName ||
              /EFE|伊比利亚美洲/i.test(row.name))
        ),
        '存在同义奖项，停止重复创建'
      );
      let award = awardsBefore.find((row) => row.code === code);
      if (!award && verifyOnly) assert.fail('EFE奖项本体缺失');
      if (!award && !validateOnly) {
        award = await tx.award.create({ data });
        created.awards += 1;
      }
      if (award) {
        for (const key of [
          'name',
          'englishName',
          'shortName',
          'targetType',
          'scopeType',
          'category',
          'competitionId',
          'enabled'
        ] as const)
          assert.equal(award[key], data[key], '不覆盖已有不同奖项定义');
        const matches = await tx.awardEdition.findMany({
          where: { awardId: award.id, OR: [{ name: season }, { season }, { year: 1996 }] }
        });
        assert.ok(matches.length <= 1, '奖项届次不得重复');
        let edition = matches[0];
        if (!edition && verifyOnly) assert.fail('EFE1995-96届次缺失');
        if (!edition && !validateOnly) {
          edition = await tx.awardEdition.create({
            data: {
              awardId: award.id,
              name: season,
              season,
              year: 1996,
              competitionEditionId: competitionEdition.id,
              externalUrl: source,
              remark:
                'EFE主办方历届名单：1995-96 Diego Simeone (Argentina, Atlético de Madrid)。年度球员奖，不是2013年教练奖或跨十年特别奖。'
            }
          });
          created.editions += 1;
        }
        if (edition) {
          assert.equal(edition.season, season);
          assert.equal(edition.year, 1996);
          assert.equal(edition.competitionEditionId, competitionEdition.id);
          const saved = await tx.awardRecipient.findUnique({
            where: {
              editionId_targetType_playerId: {
                editionId: edition.id,
                targetType: AwardTargetType.PLAYER,
                playerId
              }
            }
          });
          if (saved) {
            assert.equal(saved.rank, null);
            assert.equal(saved.placement, '获奖');
            assert.equal(saved.clubId, null);
            assert.equal(saved.countryId, null);
          } else if (verifyOnly) assert.fail('西蒙尼EFE获奖记录缺失');
          else if (!validateOnly) {
            await tx.awardRecipient.create({
              data: {
                editionId: edition.id,
                playerId,
                targetType: AwardTargetType.PLAYER,
                rank: null,
                placement: '获奖',
                externalUrl: source,
                remark:
                  '用户确认录入1995-96赛季EFE西甲最佳伊比利亚美洲球员，归马德里竞技第一段经历。采用既有媒体附加奖规则计1分，不计顶级奖项数，不调整PA。'
              }
            });
            created.recipients += 1;
          }
        }
      }
      for (const row of awardsBefore)
        assert.deepEqual(await tx.award.findUniqueOrThrow({ where: { id: row.id } }), row);
      assert.equal(await tx.award.count(), awardsBefore.length + created.awards);
      assert.deepEqual(await tx.awardRule.findMany({ orderBy: { id: 'asc' } }), rules);
      const after = await tx.player.findUniqueOrThrow({
        where: { id: playerId },
        include: snapshotInclude
      });
      assert.equal(
        after.awardRecipients.length,
        before.awardRecipients.length + created.recipients
      );
      for (const row of before.awardRecipients)
        assert.deepEqual(
          after.awardRecipients.find((item) => item.id === row.id),
          row
        );
      assert.deepEqual({ ...after, awardRecipients: before.awardRecipients }, before);
      console.log(
        `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：${JSON.stringify(created)}`
      );
    },
    { timeout: 30000 }
  );
  if (validateOnly) return;

  const service = new PlayersService(prisma);
  const detail = await service.findOne(playerId);
  const summary = (await service.findHonorSummary({ keyword: before.uid })).items.find(
    (row) => row.id === playerId
  );
  const list = (await service.findHonorListSummary({ keyword: before.uid })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(summary && list);
  assert.equal(summary.awardCount, 1);
  assert.equal(summary.personalAwardScore, 1);
  assert.equal(summary.teamHonorCount, 16);
  assert.equal(summary.teamHonorScore, 64.22);
  assert.equal(summary.achievementScore, 0);
  assert.equal(summary.totalScore, 65.22);
  assert.equal(detail.honorScore, summary.totalScore);
  assert.equal(list.totalScore, summary.totalScore);
  assert.equal(detail.topAwardCount, 0);
  const recipient = detail.personalHonors.find((row) => row.edition.award.code === code);
  assert.ok(recipient?.isScoring);
  assert.equal(recipient.placement, '获奖');
  assert.equal(recipient.edition.season, season);
  assert.equal(recipient.edition.award.scopeType, AwardScopeType.MEDIA);
  assert.equal(recipient.edition.award.category, '附加分');
  assert.equal(recipient.edition.award.competition?.code, 'SPAIN_LA_LIGA');
  const score = summary.scoreDetails.domesticLeagueAward;
  assert.equal(score.length, 1);
  assert.equal(score[0].score, 1);
  assert.match(score[0].ruleName, /附加分白名单/);
  assert.match(list.cells.domesticLeagueAward.text, /EFE/);
  const awardDetail = await new AwardsService(prisma).findOne(recipient.edition.award.id);
  assert.equal(awardDetail.score, 1);
  const cache = { awardCount: summary.awardCount, honorScore: summary.totalScore };
  if (
    !verifyOnly &&
    (before.awardCount !== cache.awardCount || before.honorScore !== cache.honorScore)
  )
    await prisma.player.update({ where: { id: playerId }, data: cache });
  const after = await prisma.player.findUniqueOrThrow({
    where: { id: playerId },
    include: snapshotInclude
  });
  assert.equal(after.awardCount, cache.awardCount);
  assert.equal(after.honorScore, cache.honorScore);
  assert.deepEqual(
    {
      ...after,
      awardRecipients: before.awardRecipients,
      awardCount: before.awardCount,
      honorScore: before.honorScore,
      updatedAt: before.updatedAt
    },
    before,
    '不得改变基础资料、经历、奖杯、成就及PA'
  );
  console.log(JSON.stringify({ ...cache, personalAwardScore: 1, pa: after.pa, season }, null, 2));
}

void runSeed(prisma, main);
