import { inferAwardType } from '../awards/award-type.js';
import assert from 'node:assert/strict';
import type { AwardEdition, AwardRecipient, AwardScopeType, Prisma } from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hc500b4knm181ap5wye';
const verifyOnly = process.argv.includes('--verify-only');
const secondary = 'https://kids.kiddle.co/Patrick_M%27Boma';
const definitions: Array<{
  code: string;
  name: string;
  scope: AwardScopeType;
  category: string;
  competition?: string;
  periods: string[];
  expected: number;
  source: string;
  evidence: string;
}> = [
  {
    code: 'CAF_AFRICAN_FOOTBALLER_OF_THE_YEAR',
    name: 'CAF非洲足球先生',
    scope: 'CONFEDERATION',
    category: '洲际一级综合奖',
    periods: ['2000'],
    expected: 4,
    source: 'https://www.rsssf.org/miscellaneous/afrpoy00.html',
    evidence: 'CAF官方主办版本，123分第一；不与法国足球或Afrique Football杂志版本混用。'
  },
  {
    code: 'BBC_AFRICAN_FOOTBALLER_OF_THE_YEAR',
    name: 'BBC非洲足球先生',
    scope: 'MEDIA',
    category: '附加分',
    periods: ['2000'],
    expected: 1,
    source: secondary,
    evidence:
      '用户确认按二手百科个人荣誉录入，BBC原始报道尚未取得；独立媒体奖，用户确认纳入媒体附加奖，每次1分。'
  },
  {
    code: 'JAPAN_J1_LEAGUE_TOP_SCORER',
    name: '日本职业足球甲级联赛最佳射手',
    scope: 'LEAGUE',
    category: '国联二级专项奖',
    competition: 'JAPAN_J1_LEAGUE',
    periods: ['1997'],
    expected: 0.5,
    source: 'https://www.rsssf.org/tablesj/jap97.html',
    evidence: '大阪钢巴25球年度第一，官方个人数据交叉支持；与同季最佳阵容并存，专项奖折半。'
  },
  {
    code: 'JAPAN_J1_LEAGUE_TEAM_OF_THE_YEAR',
    name: '日本职业足球甲级联赛最佳阵容',
    scope: 'LEAGUE',
    category: '国联二级阵容奖',
    competition: 'JAPAN_J1_LEAGUE',
    periods: ['1997'],
    expected: 1,
    source: secondary,
    evidence: '用户确认按二手百科个人荣誉录入，官方历届名单未取得；结果为入选。'
  },
  {
    code: 'ITALY_COPPA_ITALIA_TOP_SCORER',
    name: '意大利杯最佳射手',
    scope: 'CLUB',
    category: '国杯一级奖',
    competition: 'ITALY_COPPA_ITALIA',
    periods: ['1999-2000'],
    expected: 1,
    source: 'https://www.rsssf.org/tablesi/italcuptops.html',
    evidence: '卡利亚里6球，与弗拉基、卡恰、迪米凯莱四人并列第一；按既有规则不按并列人数分摊。'
  },
  {
    code: 'AFRICA_CUP_TOP_SCORER',
    name: '非洲国家杯最佳射手',
    scope: 'CONFEDERATION',
    category: '洲际杯二级专项奖',
    competition: 'AFRICA_CUP',
    periods: ['2002', '2004'],
    expected: 1.46,
    source: 'https://www.rsssf.org/tables/02a-scor.html',
    evidence:
      '2002年3球，与奥伦贝、阿加霍瓦三人并列；2004年4球，与卡努特、穆赫塔里、奥科查、桑托斯五人并列。后者来源https://www.rsssf.org/tables/04a-scor.html 。并列人数不分摊；每届基础5乘赛事系数0.2925，四舍五入1.46。'
  }
];
const include = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};
async function main() {
  await prisma.$transaction(
    async (tx) => {
      const before = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.equal(before.uid, '11103');
      assert.equal(before.pa, 164);
      assert.equal(before.teamHonors.length, 12);
      assert.equal(before.honors.length, 1);
      const rules = await tx.awardRule.findMany({ orderBy: { id: 'asc' } });
      const savedIds: string[] = [];
      const expectedRows: Array<{ name: string; expected: number }> = [];
      for (const [index, def] of definitions.entries()) {
        const competition = def.competition
          ? await tx.competition.findUniqueOrThrow({ where: { code: def.competition } })
          : null;
        const caf = await tx.confederation.findFirstOrThrow({ where: { code: 'CAF' } });
        const data = {
          level: inferAwardType({
            name: def.name,
            targetType: 'PLAYER' as const,
            category: def.category
          }),
          name: def.name,
          targetType: 'PLAYER' as const,
          scopeType: def.scope,
          category: def.category,
          competitionId: competition?.id ?? null,
          countryId: def.scope === 'LEAGUE' ? competition?.countryId : null,
          confederationId: def.scope === 'CONFEDERATION' ? caf.id : null,
          externalUrl: def.source,
          description: def.evidence,
          enabled: true,
          dataComplete: false,
          dataRemark: '仅补姆博马用户确认记录，不代表历届完整。',
          sortOrder: 8600 + index
        };
        let award = await tx.award.findUnique({ where: { code: def.code } });
        if (!award) {
          assert.ok(!verifyOnly);
          award = await tx.award.create({ data: { code: def.code, ...data } });
        }
        assert.equal(award.scopeType, def.scope);
        assert.equal(award.category, def.category);
        assert.equal(award.competitionId, competition?.id ?? null);
        for (const period of def.periods) {
          const year = period.includes('-') ? Number(period.slice(0, 4)) + 1 : Number(period);
          const compEdition = competition
            ? await tx.competitionEdition.findFirstOrThrow({
                where: { competitionId: competition.id, year }
              })
            : null;
          const source =
            period === '2004' ? 'https://www.rsssf.org/tables/04a-scor.html' : def.source;
          let edition: AwardEdition | null = await tx.awardEdition.findUnique({
            where: { awardId_name: { awardId: award.id, name: period } }
          });
          if (!edition) {
            assert.ok(!verifyOnly);
            edition = await tx.awardEdition.create({
              data: {
                awardId: award.id,
                name: period,
                year,
                season: period.includes('-') ? period : null,
                competitionEditionId: compEdition?.id ?? null,
                externalUrl: source,
                remark: def.evidence
              }
            });
          }
          assert.equal(edition.year, year);
          assert.equal(edition.competitionEditionId, compEdition?.id ?? null);
          const lineup = def.category.includes('阵容');
          const media = def.scope === 'MEDIA';
          const recipientData: Prisma.AwardRecipientUncheckedCreateInput = {
            editionId: edition.id,
            playerId,
            targetType: 'PLAYER' as const,
            rank: lineup || media ? null : 1,
            placement: lineup ? '入选' : media ? '获奖' : '第一名',
            externalUrl: source,
            remark: def.evidence
          };
          let existing: AwardRecipient | null = await tx.awardRecipient.findUnique({
            where: {
              editionId_targetType_playerId: {
                editionId: edition.id,
                targetType: 'PLAYER',
                playerId
              }
            }
          });
          if (!existing) {
            assert.ok(!verifyOnly);
            existing = await tx.awardRecipient.create({ data: recipientData });
          }
          for (const [key, value] of Object.entries(recipientData))
            assert.deepEqual(existing[key as keyof typeof existing], value);
          savedIds.push(existing.id);
          expectedRows.push({ name: award.shortName || award.name, expected: def.expected });
        }
      }
      const service = new PlayersService(tx as unknown as PrismaService);
      const summary = (await service.findHonorSummary({ keyword: '11103' })).items.find(
        (p) => p.id === playerId
      );
      assert.ok(summary);
      assert.equal(summary.awardCount, 7);
      assert.equal(summary.teamHonorScore, 36.23);
      assert.equal(summary.personalAwardScore, 10.43);
      assert.equal(summary.totalScore, 46.66);
      const details = Object.values(summary.scoreDetails).flat();
      for (const row of expectedRows)
        assert.ok(
          details.some((d) => d.competitionName === row.name && d.score === row.expected),
          `${row.name}分值不符`
        );
      const cache = {
        awardCount: summary.awardCount,
        topAwardCount: 0,
        honorScore: summary.totalScore
      };
      if (!verifyOnly) await tx.player.update({ where: { id: playerId }, data: cache });
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.equal(after.awardRecipients.length, 7);
      assert.ok(after.awardRecipients.every((r) => savedIds.includes(r.id)));
      assert.deepEqual(
        { ...after, awardRecipients: before.awardRecipients, updatedAt: before.updatedAt },
        { ...before, ...cache }
      );
      assert.deepEqual(await tx.awardRule.findMany({ orderBy: { id: 'asc' } }), rules);
      console.log(
        JSON.stringify(
          {
            mode: verifyOnly ? '回读' : '录入',
            awards: 7,
            personalScore: summary.personalAwardScore,
            totalScore: after.honorScore,
            pa: after.pa,
            details: expectedRows
          },
          null,
          2
        )
      );
    },
    { timeout: 30000 }
  );
  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.personalHonors.length, 7);
  assert.equal(detail.pa, 164);
  assert.equal(detail.honorScore, 46.66);
}
void runSeed(prisma, main);
