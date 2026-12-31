import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const verifyOnly = process.argv.includes('--verify-only');
const playerId = 'cmqf03hc700b6knm1650jjkpj';
const source = 'https://en.wikipedia.org/wiki/Dutch_Footballer_of_the_Year';
const rows = [
  {
    code: 'NETHERLANDS_GOLDEN_SHOE',
    year: 2003,
    season: '2002-03',
    team: '乌德勒支',
    score: 1.95,
    source,
    remark: '2003荷兰金鞋综合最佳球员奖；乌德勒支2002-03赛季，不是射手奖。'
  },
  {
    code: 'NETHERLANDS_GOLDEN_SHOE',
    year: 2006,
    season: '2005-06',
    team: '费耶诺德',
    score: 1.95,
    source,
    remark: '2006年金鞋与荷兰足球先生合并，同一奖项只录一次。'
  },
  {
    code: 'NETHERLANDS_EREDIVISIE_TOP_SCORER',
    year: 2005,
    season: '2004-05',
    team: '费耶诺德',
    score: 1.3,
    source: 'https://en.wikipedia.org/wiki/2004%E2%80%9305_Eredivisie',
    remark: '2004-05荷甲最佳射手，29球。'
  }
];
const include = {
  careers: true,
  teamHonors: true,
  awardRecipients: true,
  honors: true,
  paEvaluation: true,
  paAdjustmentEntries: true
};

async function main() {
  await prisma.$transaction(
    async (tx) => {
      const before = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.equal(before.uid, '3700138');
      assert.equal(before.pa, 162);
      assert.equal(before.teamHonors.length, 21);
      const rules = await tx.awardRule.findMany({ orderBy: { id: 'asc' } });
      const competition = await tx.competition.findUniqueOrThrow({
        where: { code: 'NETHERLANDS_EREDIVISIE' }
      });
      const oldAwards = await tx.award.findMany({ orderBy: { id: 'asc' } });
      const oldEditions = await tx.awardEdition.findMany({ orderBy: { id: 'asc' } });
      const ids: string[] = [];
      for (const row of rows) {
        let award = await tx.award.findUnique({ where: { code: row.code } });
        if (!award) {
          assert.ok(!verifyOnly);
          assert.equal(row.code, 'NETHERLANDS_EREDIVISIE_TOP_SCORER');
          award = await tx.award.create({
            data: {
              code: row.code,
              name: '荷甲最佳射手',
              englishName: 'Eredivisie Top Scorer',
              shortName: '荷甲最佳射手',
              targetType: 'PLAYER',
              scopeType: 'LEAGUE',
              category: '国联二级专项奖',
              level: '专项奖项',
              competitionId: competition.id,
              countryId: competition.countryId,
              externalUrl: row.source,
              description:
                '荷兰顶级联赛赛季最佳射手，按联赛进球统计；国联二级专项奖乘荷兰联赛系数。',
              dataComplete: false,
              dataRemark: '仅录入库伊特2004-05赛季确认记录，历届名单未补齐。',
              sortOrder: 7141
            }
          });
        }
        assert.equal(award.competitionId, competition.id);
        assert.equal(award.scopeType, 'LEAGUE');
        assert.equal(
          award.category,
          row.code === 'NETHERLANDS_GOLDEN_SHOE' ? '国联一级综合奖' : '国联二级专项奖'
        );
        const editions = await tx.competitionEdition.findMany({
          where: {
            competitionId: competition.id,
            season: { in: [row.season, `${row.season.slice(0, 4)}-${row.year}`] }
          }
        });
        assert.equal(editions.length, 1);
        const found = await tx.awardEdition.findMany({
          where: { awardId: award.id, OR: [{ year: row.year }, { season: row.season }] }
        });
        assert.ok(found.length <= 1);
        let edition = found[0];
        if (!edition) {
          assert.ok(!verifyOnly);
          edition = await tx.awardEdition.create({
            data: {
              awardId: award.id,
              name: row.code === 'NETHERLANDS_GOLDEN_SHOE' ? `${row.year}年` : row.season,
              year: row.year,
              season: row.season,
              competitionEditionId: editions[0].id,
              externalUrl: row.source,
              remark: row.remark
            }
          });
        }
        assert.equal(edition.competitionEditionId, editions[0].id);
        assert.equal(edition.season, row.season);
        const career = before.careers.filter(
          (c) =>
            c.careerType === 'CLUB' &&
            Number(c.startSeason?.slice(0, 4)) <= Number(row.season.slice(0, 4)) &&
            Number(c.endSeason?.slice(0, 4)) >= Number(row.season.slice(0, 4))
        );
        assert.equal(career.length, 1);
        const club = await tx.club.findUniqueOrThrow({ where: { id: career[0].clubId! } });
        assert.equal(club.name, row.team);
        const data = {
          editionId: edition.id,
          playerId,
          targetType: 'PLAYER' as const,
          rank: 1,
          placement: '第一名',
          externalUrl: row.source,
          remark: `${row.team}，${row.remark}用户确认录入，保持PA不变。`
        };
        let recipient = await tx.awardRecipient.findUnique({
          where: {
            editionId_targetType_playerId: { editionId: edition.id, targetType: 'PLAYER', playerId }
          }
        });
        if (!recipient) {
          assert.ok(!verifyOnly);
          recipient = await tx.awardRecipient.create({ data });
        }
        for (const [key, value] of Object.entries(data))
          assert.deepEqual(recipient[key as keyof typeof recipient], value);
        ids.push(recipient.id);
      }
      const service = new PlayersService(tx as unknown as PrismaService);
      const summary = (await service.findHonorSummary({ keyword: '3700138' })).items.find(
        (p) => p.id === playerId
      )!;
      assert.ok(summary);
      assert.equal(summary.awardCount, 3);
      assert.equal(summary.personalAwardScore, 5.2);
      assert.equal(summary.teamHonorScore, 65.01);
      assert.equal(summary.totalScore, 70.21);
      const details = Object.values(summary.scoreDetails).flat();
      assert.equal(
        details.filter((d) => d.competitionName === '荷兰金鞋奖' && d.score === 1.95).length,
        2
      );
      assert.equal(
        details.filter((d) => d.competitionName === '荷甲最佳射手' && d.score === 1.3).length,
        1
      );
      const cache = { awardCount: 3, topAwardCount: 0, honorScore: summary.totalScore };
      if (!verifyOnly) await tx.player.update({ where: { id: playerId }, data: cache });
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.equal(after.awardRecipients.length, 3);
      assert.ok(after.awardRecipients.every((r) => ids.includes(r.id)));
      assert.deepEqual(
        { ...after, awardRecipients: before.awardRecipients, updatedAt: before.updatedAt },
        { ...before, ...cache }
      );
      assert.deepEqual(await tx.awardRule.findMany({ orderBy: { id: 'asc' } }), rules);
      assert.deepEqual(
        await tx.award.findMany({
          where: { id: { in: oldAwards.map((a) => a.id) } },
          orderBy: { id: 'asc' }
        }),
        oldAwards
      );
      assert.deepEqual(
        await tx.awardEdition.findMany({
          where: { id: { in: oldEditions.map((e) => e.id) } },
          orderBy: { id: 'asc' }
        }),
        oldEditions
      );
      console.log(
        JSON.stringify(
          {
            mode: verifyOnly ? '回读' : '录入',
            awards: 3,
            personalAwardScore: summary.personalAwardScore,
            totalScore: summary.totalScore,
            pa: after.pa,
            rows
          },
          null,
          2
        )
      );
    },
    { timeout: 30000 }
  );
  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.personalHonors.length, 3);
  assert.equal(detail.pa, 162);
  assert.equal(detail.honorScore, 70.21);
}
void runSeed(prisma, main);
