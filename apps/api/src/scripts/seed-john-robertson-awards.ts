import { inferAwardType } from '../awards/award-type.js';
import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';
const prisma = new PrismaService();
const playerId = 'cmqf03hc400b2knm13mjdti6p';
const verifyOnly = process.argv.includes('--verify-only');
const source = 'https://en.wikipedia.org/wiki/PFA_Team_of_the_Year_(1970s)';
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
      assert.equal(before.uid, '41060410');
      assert.equal(before.pa, 164);
      assert.equal(before.teamHonors.length, 15);
      const championship = await tx.competition.findUniqueOrThrow({
        where: { code: 'ENGLAND_CHAMPIONSHIP' }
      });
      const definition = {
        name: 'PFA英格兰第二级别联赛年度最佳阵容',
        englishName: 'PFA English Second Tier Team of the Year',
        shortName: 'PFA英格兰第二级别联赛年度最佳阵容',
        scopeType: 'LEAGUE' as const,
        targetType: 'PLAYER' as const,
        category: '国联二级阵容奖',
        level: inferAwardType({
          name: 'PFA英格兰第二级别联赛年度最佳阵容',
          targetType: 'PLAYER' as const,
          category: '国联二级阵容奖'
        }),
        competitionId: championship.id,
        externalUrl: source,
        description:
          '统一英格兰第二级别PFA阵容：1973-74至1991-92旧英乙、1992-93至2003-04第二级别英甲、2004-05起英冠。各届关联实际赛季；1992-93起沿用库内英冠历史体系。不包含顶级或第三级别。沿用国联二级阵容奖基础2分及实际赛事系数。',
        dataComplete: false,
        dataRemark: '目前仅录1976-77罗伯逊，不代表完整获奖名单。',
        enabled: true,
        sortOrder: 7221
      };
      let lower = await tx.award.findUnique({
        where: { code: 'PFA_ENGLISH_SECOND_TIER_TEAM_OF_THE_YEAR' }
      });
      if (!lower) {
        assert.ok(!verifyOnly);
        lower = await tx.award.create({
          data: { code: 'PFA_ENGLISH_SECOND_TIER_TEAM_OF_THE_YEAR', ...definition }
        });
      }
      for (const [k, v] of Object.entries(definition))
        assert.deepEqual(lower[k as keyof typeof lower], v);
      const club = await tx.club.findFirstOrThrow({ where: { uid: '692' } });
      assert.ok(before.careers.some((c) => c.clubId === club.id && c.startSeason === '1970-71'));
      const ids: string[] = [];
      for (const [code, competitionCode, season, year] of [
        ['PFA_ENGLISH_SECOND_TIER_TEAM_OF_THE_YEAR', 'ENGLAND_SECOND_DIVISION', '1976-77', 1977],
        ['PFA_ENGLISH_TOP_FLIGHT_TEAM_OF_THE_YEAR', 'ENGLAND_FIRST_DIVISION', '1977-78', 1978]
      ] as const) {
        const award = await tx.award.findUniqueOrThrow({ where: { code } });
        assert.equal(award.category, '国联二级阵容奖');
        const ce = await tx.competitionEdition.findMany({
          where: { competition: { code: competitionCode }, season }
        });
        assert.equal(ce.length, 1);
        let edition = await tx.awardEdition.findUnique({
          where: { awardId_name: { awardId: award.id, name: season } }
        });
        if (!edition) {
          assert.ok(!verifyOnly);
          edition = await tx.awardEdition.create({
            data: {
              awardId: award.id,
              name: season,
              season,
              year,
              competitionEditionId: ce[0].id,
              externalUrl: source
            }
          });
        }
        assert.equal(edition.competitionEditionId, ce[0].id);
        assert.equal(edition.season, season);
        assert.equal(edition.year, year);
        const data = {
          editionId: edition.id,
          targetType: 'PLAYER' as const,
          playerId,
          rank: null,
          placement: '入选',
          externalUrl: source,
          remark:
            '用户确认；诺丁汉森林时期入选，绑定实际联赛级别与赛季，不与同名1964年出生球员混同。'
        };
        const old = await tx.awardRecipient.findUnique({
          where: {
            editionId_targetType_playerId: { editionId: edition.id, targetType: 'PLAYER', playerId }
          }
        });
        if (old) {
          for (const [k, v] of Object.entries(data))
            assert.deepEqual(old[k as keyof typeof old], v);
          ids.push(old.id);
        } else {
          assert.ok(!verifyOnly);
          ids.push((await tx.awardRecipient.create({ data })).id);
        }
      }
      assert.ok(before.awardRecipients.every((r) => ids.includes(r.id)));
      const summary = (
        await new PlayersService(tx as unknown as PrismaService).findHonorSummary({
          keyword: '41060410'
        })
      ).items.find((p) => p.id === playerId);
      assert.ok(summary);
      assert.equal(summary.awardCount, 2);
      assert.equal(summary.teamHonorScore, 55.7);
      if (!verifyOnly)
        await tx.player.update({
          where: { id: playerId },
          data: { honorScore: summary.totalScore, awardCount: 2 }
        });
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.equal(after.awardRecipients.length, 2);
      assert.equal(after.honorScore, summary.totalScore);
      assert.deepEqual(
        { ...after, awardRecipients: before.awardRecipients, updatedAt: before.updatedAt },
        { ...before, honorScore: summary.totalScore, awardCount: 2 }
      );
      console.log(
        JSON.stringify(
          {
            mode: verifyOnly ? '回读' : '录入',
            personalAwardScore: summary.personalAwardScore,
            totalScore: summary.totalScore,
            pa: after.pa,
            details: summary.scoreDetails
          },
          null,
          2
        )
      );
    },
    { timeout: 30000 }
  );
}
void runSeed(prisma, main);
