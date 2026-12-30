import assert from 'node:assert/strict';
import { AwardScopeType, AwardTargetType, type Prisma } from '@prisma/client';
import { AwardsService } from '../awards/awards.service.js';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf2gjs300ijknqccr7urjwa';
const code = 'SFWA_FOOTBALLER_OF_THE_YEAR';
const season = '1976-77';
const source = 'https://www.rsssf.org/miscellaneous/scotpoy.html';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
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
  assert.equal(before.uid, '9000000006');
  assert.equal(before.chineseName, '丹尼·麦格雷恩');
  assert.equal(before.englishName, 'Danny McGrain');
  const created = { awards: 0, editions: 0, recipients: 0 };
  await prisma.$transaction(
    async (tx) => {
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({ where: { id: playerId }, include }),
        before,
        '预检后球员数据改变，停止'
      );
      const rules = await tx.awardRule.findMany({ orderBy: { id: 'asc' } });
      const rule = rules.find((row) => row.code === 'LEAGUE_TOP_LEVEL_1_OVERALL_WINNER');
      assert.ok(rule?.enabled && !rule.topAward);
      assert.equal(rule.scopeType, AwardScopeType.LEAGUE);
      assert.equal(rule.category, '国联一级综合奖');
      assert.equal(rule.baseScore * rule.coefficient, 3);
      const competition = await tx.competition.findUniqueOrThrow({
        where: { code: 'SCOTLAND_PREMIERSHIP' }
      });
      const editions = await tx.competitionEdition.findMany({
        where: { competitionId: competition.id, season }
      });
      assert.equal(editions.length, 1);
      const competitionEdition = editions[0];
      assert.equal(competitionEdition.year, 1977);
      const clubs = await tx.club.findMany({ where: { uid: '1569', name: '凯尔特人' } });
      assert.equal(clubs.length, 1);
      assert.equal(
        before.careers.filter(
          (row) =>
            row.careerType === 'CLUB' &&
            row.clubId === clubs[0].id &&
            row.startSeason &&
            row.endSeason &&
            row.startSeason <= season &&
            row.endSeason >= season
        ).length,
        1
      );
      const data: Prisma.AwardUncheckedCreateInput = {
        code,
        name: '苏格兰足球记者协会年度最佳球员',
        englishName: 'SFWA Footballer of the Year',
        shortName: 'SFWA年度最佳球员',
        externalUrl: source,
        targetType: AwardTargetType.PLAYER,
        scopeType: AwardScopeType.LEAGUE,
        category: '国联一级综合奖',
        level: '综合奖项',
        competitionId: competition.id,
        enabled: true,
        sortOrder: 7140,
        dataComplete: false,
        dataRemark: '仅录麦格雷恩1976-77赛季获奖，不代表历届名单完整；1974世界杯队集体表彰未录。',
        description:
          '由苏格兰足球记者协会评选、评价苏格兰联赛赛季表现的年度最佳球员奖，不限苏格兰国籍；与英格兰FWA及PFA Scotland奖分别建档。用户确认按国联一级综合奖基础3分，乘对应联赛质量系数，苏格兰0.5后为1.5分；不归媒体附加奖，不计顶级奖项数。'
      };
      const awardsBefore = await tx.award.findMany({ orderBy: { id: 'asc' } });
      assert.ok(
        !awardsBefore.some(
          (row) =>
            row.code !== code &&
            (row.name === data.name ||
              row.englishName === data.englishName ||
              /SFWA/i.test(row.code))
        ),
        '已有同义奖项，停止重复创建'
      );
      let award = awardsBefore.find((row) => row.code === code);
      if (!award && verifyOnly) assert.fail('奖项本体缺失');
      if (!award && !validateOnly) {
        award = await tx.award.create({ data });
        created.awards += 1;
      }
      if (award) {
        for (const key of [
          'name',
          'englishName',
          'targetType',
          'scopeType',
          'category',
          'level',
          'competitionId',
          'enabled'
        ] as const)
          assert.equal(award[key], data[key], `不覆盖人工定义：${key}`);
        const matches = await tx.awardEdition.findMany({
          where: { awardId: award.id, OR: [{ name: season }, { season }, { year: 1977 }] }
        });
        assert.ok(matches.length <= 1, '届次重复');
        let edition = matches[0];
        if (!edition && verifyOnly) assert.fail('获奖届次缺失');
        if (!edition && !validateOnly) {
          edition = await tx.awardEdition.create({
            data: {
              awardId: award.id,
              name: season,
              season,
              year: 1977,
              competitionEditionId: competitionEdition.id,
              externalUrl: source,
              remark:
                'RSSSF名单1977 Daniel McGrain (Celtic)，对应1976-77赛季；不是1974世界杯全队的集体获奖。'
            }
          });
          created.editions += 1;
        }
        if (edition) {
          assert.equal(edition.season, season);
          assert.equal(edition.year, 1977);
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
            assert.equal(saved.placement, '获奖');
            assert.equal(saved.rank, null);
            assert.equal(saved.clubId, null);
            assert.equal(saved.countryId, null);
          } else if (verifyOnly) assert.fail('获奖记录缺失');
          else if (!validateOnly) {
            await tx.awardRecipient.create({
              data: {
                editionId: edition.id,
                targetType: AwardTargetType.PLAYER,
                playerId,
                placement: '获奖',
                rank: null,
                externalUrl: source,
                remark:
                  '用户确认个人1976-77赛季SFWA年度最佳球员，所属凯尔特人；复用国联一级综合奖3×苏格兰系数0.5=1.5分，不改PA，不录1974集体表彰。'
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
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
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
      assert.deepEqual(
        await tx.competition.findUniqueOrThrow({ where: { id: competition.id } }),
        competition
      );
      assert.deepEqual(
        await tx.competitionEdition.findUniqueOrThrow({ where: { id: competitionEdition.id } }),
        competitionEdition
      );
    },
    { timeout: 30000 }
  );
  console.log(
    `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：${JSON.stringify(created)}`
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
  assert.equal(summary.personalAwardScore, 1.5);
  assert.equal(summary.teamHonorCount, 31);
  assert.equal(summary.teamHonorScore, 54.1);
  assert.equal(summary.totalScore, 55.6);
  assert.equal(detail.honorScore, summary.totalScore);
  assert.equal(list.totalScore, summary.totalScore);
  assert.equal(detail.topAwardCount, 0);
  assert.equal(detail.pa, before.pa);
  const recipient = detail.personalHonors.find((row) => row.edition.award.code === code);
  assert.ok(recipient?.isScoring);
  assert.equal(recipient.edition.season, season);
  assert.equal(recipient.edition.award.scopeType, AwardScopeType.LEAGUE);
  assert.equal(recipient.edition.award.competition?.code, 'SCOTLAND_PREMIERSHIP');
  assert.equal(summary.scoreDetails.domesticLeagueAward.length, 1);
  assert.equal(summary.scoreDetails.domesticLeagueAward[0].score, 1.5);
  assert.match(list.cells.domesticLeagueAward.text, /SFWA|记者协会/);
  const awardDetail = await new AwardsService(prisma).findOne(recipient.edition.award.id);
  assert.equal(awardDetail.score, 1.5);
  const cache = { awardCount: summary.awardCount, honorScore: summary.totalScore };
  if (
    !verifyOnly &&
    (before.awardCount !== cache.awardCount || before.honorScore !== cache.honorScore)
  )
    await prisma.player.update({ where: { id: playerId }, data: cache });
  const after = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
  assert.deepEqual(
    { ...after, awardRecipients: before.awardRecipients, updatedAt: before.updatedAt },
    { ...before, ...cache },
    '仅新增确认奖项并更新分数缓存，保留球队荣誉、经历、成就、其他资料和全部PA字段'
  );
  console.log(JSON.stringify({ ...cache, personalAwardScore: 1.5, pa: after.pa }, null, 2));
}

void runSeed(prisma, main);
