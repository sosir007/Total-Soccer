import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';
const prisma = new PrismaService();
const playerId = 'cmqf03heg00daknm1lrv35qjg';
const verifyOnly = process.argv.includes('--verify-only');
const swissSource = 'https://de.wikipedia.org/wiki/Fussballer_des_Jahres_(Schweiz)';
const rows = [
  {
    code: 'SWISS_FOOTBALLER_OF_THE_YEAR',
    name: '瑞士足球先生',
    year: 1993,
    scope: 'LEAGUE' as const,
    category: '国联一级综合奖',
    competition: 'SWISS_SUPER_LEAGUE',
    season: '1992-93',
    score: 1.5,
    source: swissSource,
    remark: '1993旧年度球员奖，获奖时草蜢；与1999国家队年度最佳为不同评选。'
  },
  {
    code: 'SWISS_NATIONAL_PLAYER_OF_THE_YEAR',
    name: '瑞士国家队年度最佳球员',
    year: 1999,
    scope: 'COUNTRY' as const,
    category: '国家一级综合奖',
    competition: null,
    season: null,
    score: 2,
    source: swissSource,
    remark: 'Credit Suisse Player of the Year 1999，国家队个人综合奖，不挂德国联赛或凯泽俱乐部奖。'
  },
  {
    code: 'KICKER_GERMANY_MIDFIELDER_OF_THE_YEAR',
    name: '踢球者年度最佳中场',
    year: 1998,
    scope: 'LEAGUE' as const,
    category: '国联二级专项奖',
    competition: 'GERMANY_BUNDESLIGA',
    season: '1997-98',
    score: 2,
    source: 'https://de.wikipedia.org/wiki/Kicker_des_Jahres',
    remark: 'kicker年度位置评选中场栏1998为斯福扎；不是德国足球先生、半年评级或年度最佳阵容。'
  }
];
const achievement = {
  name: 'Sportschau月度最佳进球',
  season: '1997年10月',
  score: 0,
  isScoring: false,
  sortOrder: 50,
  externalUrl:
    'https://www.sportschau.de/tor-des-monats/archiv/chronik90er/oktober1997tdm-sp-100.html',
  remark:
    '官方档案确认1997年10月28日德国杯凯泽斯劳滕对拜仁，第25分钟任意球扳为1–1，最终1–2；用户确认0分成就展示，不另建计分奖。'
};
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
      assert.equal(before.uid, '7929');
      assert.equal(before.pa, 160);
      assert.equal(before.teamHonors.length, 19);
      const rules = await tx.awardRule.findMany({ orderBy: { id: 'asc' } });
      const oldAwards = await tx.award.findMany({ orderBy: { id: 'asc' } });
      const oldEditions = await tx.awardEdition.findMany({ orderBy: { id: 'asc' } });
      for (const row of rows) {
        const competition = row.competition
          ? await tx.competition.findUniqueOrThrow({ where: { code: row.competition } })
          : null;
        const country = await tx.country.findFirstOrThrow({
          where: {
            name:
              row.scope === 'COUNTRY'
                ? '瑞士'
                : row.competition === 'SWISS_SUPER_LEAGUE'
                  ? '瑞士'
                  : '德国'
          }
        });
        let award = await tx.award.findUnique({ where: { code: row.code } });
        if (!award) {
          assert.ok(!verifyOnly);
          award = await tx.award.create({
            data: {
              code: row.code,
              name: row.name,
              shortName: row.name,
              targetType: 'PLAYER',
              scopeType: row.scope,
              category: row.category,
              level: row.category.includes('专项') ? '专项奖项' : '综合奖项',
              competitionId: competition?.id ?? null,
              countryId: country.id,
              externalUrl: row.source,
              description: row.remark,
              dataComplete: false,
              dataRemark: '仅补斯福扎用户确认记录，历届名单未补齐。'
            }
          });
        }
        assert.equal(award.category, row.category);
        assert.equal(award.scopeType, row.scope);
        assert.equal(award.competitionId, competition?.id ?? null);
        let compEditionId: string | null = null;
        if (competition && row.season) {
          const found = await tx.competitionEdition.findMany({
            where: {
              competitionId: competition.id,
              season: { in: [row.season, `${row.season.slice(0, 4)}-${row.year}`] }
            }
          });
          assert.equal(found.length, 1);
          compEditionId = found[0].id;
        }
        const editions = await tx.awardEdition.findMany({
          where: { awardId: award.id, year: row.year }
        });
        assert.ok(editions.length <= 1);
        let edition = editions[0];
        if (!edition) {
          assert.ok(!verifyOnly);
          edition = await tx.awardEdition.create({
            data: {
              awardId: award.id,
              name: `${row.year}年`,
              year: row.year,
              season: row.season,
              competitionEditionId: compEditionId,
              externalUrl: row.source,
              remark: row.remark
            }
          });
        }
        assert.equal(edition.competitionEditionId, compEditionId);
        assert.equal(edition.season, row.season);
        const data = {
          playerId,
          editionId: edition.id,
          targetType: 'PLAYER' as const,
          rank: 1,
          placement: '第一名',
          externalUrl: row.source,
          remark: row.remark + '用户确认录入，不改PA。'
        };
        const existing = await tx.awardRecipient.findUnique({
          where: {
            editionId_targetType_playerId: { editionId: edition.id, targetType: 'PLAYER', playerId }
          }
        });
        if (existing) {
          for (const [key, value] of Object.entries(data))
            assert.deepEqual(existing[key as keyof typeof existing], value);
        } else {
          assert.ok(!verifyOnly);
          await tx.awardRecipient.create({ data });
        }
      }
      const existing = before.honors.filter(
        (h) => h.name === achievement.name && h.season === achievement.season
      );
      assert.ok(existing.length <= 1);
      if (existing[0]) {
        for (const [key, value] of Object.entries(achievement))
          assert.deepEqual(existing[0][key as keyof typeof achievement], value);
      } else {
        assert.ok(!verifyOnly);
        await tx.playerHonor.create({ data: { playerId, ...achievement } });
      }
      const summary = (
        await new PlayersService(tx as unknown as PrismaService).findHonorSummary({
          keyword: '7929'
        })
      ).items.find((p) => p.id === playerId)!;
      assert.ok(summary);
      assert.equal(summary.awardCount, 3);
      assert.equal(summary.personalAwardScore, 5.5);
      assert.equal(summary.teamHonorScore, 72);
      assert.equal(summary.achievementScore, 0);
      assert.equal(summary.totalScore, 77.5);
      const details = Object.values(summary.scoreDetails).flat();
      for (const row of rows)
        assert.equal(
          details.filter((d) => d.competitionName === row.name && d.score === row.score).length,
          1
        );
      const cache = { awardCount: 3, topAwardCount: 0, honorScore: summary.totalScore };
      if (!verifyOnly) await tx.player.update({ where: { id: playerId }, data: cache });
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.equal(after.awardRecipients.length, 3);
      assert.equal(after.honors.length, 1);
      assert.deepEqual(
        {
          ...after,
          awardRecipients: before.awardRecipients,
          honors: before.honors,
          updatedAt: before.updatedAt
        },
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
            achievementCount: 1,
            personalAwardScore: summary.personalAwardScore,
            totalScore: after.honorScore,
            pa: after.pa,
            details: rows.map((r) => ({ name: r.name, year: r.year, score: r.score }))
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
  assert.equal(detail.honors.length, 1);
  assert.equal(detail.pa, 160);
  assert.equal(detail.honorScore, 77.5);
}
void runSeed(prisma, main);
