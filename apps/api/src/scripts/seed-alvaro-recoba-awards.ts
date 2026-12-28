import assert from 'node:assert/strict';
import type { AwardEdition } from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbw00auknm1ki0zu4wv';
const verifyOnly = process.argv.includes('--verify-only');
const pais =
  'https://www.elpais.com.uy/ovacion/multideportivo/recoba-sera-protagonista-en-la-fiesta-de-premiacion';
const observador =
  'https://www.elobservador.com.uy/futbol/repaso-historico-todos-los-ganadores-la-encuesta-futbolx100-1996-2024-recoba-leo-fernandez-n5976115';
const scorer = 'https://www.rsssf.org/tablesu/urutops.html';
const definitions = [
  {
    code: 'EL_PAIS_URUGUAY_DOMESTIC_PLAYER_OF_THE_YEAR',
    name: '《国家报》乌拉圭国内年度最佳球员',
    category: '国联一级综合奖',
    scopeType: 'LEAGUE' as const,
    source: pais,
    periods: ['2012'],
    expected: 1.5
  },
  {
    code: 'EL_OBSERVADOR_URUGUAY_PLAYER_OF_THE_SEASON',
    name: '《观察家报》乌拉圭联赛最佳球员',
    category: '国联一级综合奖',
    scopeType: 'LEAGUE' as const,
    source: observador,
    periods: ['1996', '2011-12'],
    expected: 1.5
  },
  {
    code: 'EL_OBSERVADOR_URUGUAY_ATTACKING_MIDFIELDER_OF_THE_SEASON',
    name: '《观察家报》乌拉圭联赛赛季最佳进攻中场',
    category: '国联二级专项奖',
    scopeType: 'LEAGUE' as const,
    source: observador,
    periods: ['2011-12'],
    expected: 0.5
  },
  {
    code: 'EL_OBSERVADOR_URUGUAY_TEAM_OF_THE_SEASON',
    name: '《观察家报》乌拉圭联赛赛季最佳阵容',
    category: '国联二级阵容奖',
    scopeType: 'LEAGUE' as const,
    source: observador,
    periods: ['2011-12'],
    expected: 1
  },
  {
    code: 'URUGUAY_LIGUILLA_TOP_SCORER',
    name: '乌拉圭联赛杯最佳射手',
    category: '国杯一级奖',
    scopeType: 'CLUB' as const,
    source: scorer,
    periods: ['1996'],
    expected: 0.5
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
      assert.equal(before.uid, '707710');
      assert.equal(before.englishName, 'Álvaro Recoba');
      assert.equal(before.teamHonors.length, 21);
      assert.equal(before.pa, 166);
      const rules = await tx.awardRule.findMany({ orderBy: { id: 'asc' } });
      const country = await tx.country.findFirstOrThrow({ where: { uid: '1657', name: '乌拉圭' } });
      const savedIds: string[] = [];
      for (const [index, def] of definitions.entries()) {
        const competition = await tx.competition.findUniqueOrThrow({
          where: {
            code: def.scopeType === 'CLUB' ? 'URUGUAY_LIGUILLA' : 'URUGUAY_PRIMERA_DIVISION'
          }
        });
        const data = {
          name: def.name,
          scopeType: def.scopeType,
          category: def.category,
          countryId: country.id,
          competitionId: competition.id,
          externalUrl: def.source,
          description:
            def.scopeType === 'CLUB'
              ? 'Liguilla Pre-Libertadores最佳射手；1996年雷科巴6球。'
              : '乌拉圭国内联赛球员评选；《观察家报》原评选名Fútbolx100，非足协奖；《国家报》为独立媒体自然年度评选。',
          dataComplete: false,
          dataRemark: '仅补雷科巴已核实的获奖记录，不代表历届完整。',
          enabled: true,
          sortOrder: 8500 + index
        };
        let award = await tx.award.findUnique({ where: { code: def.code } });
        if (!award) {
          assert.ok(!verifyOnly);
          award = await tx.award.create({ data: { code: def.code, ...data } });
        }
        for (const [key, value] of Object.entries(data))
          assert.deepEqual(award[key as keyof typeof award], value, key);
        for (const period of def.periods) {
          const crossYear = period.includes('-');
          const year = crossYear ? Number(period.slice(0, 4)) + 1 : Number(period);
          const compEdition =
            crossYear || def.scopeType === 'CLUB' || period === '1996'
              ? await tx.competitionEdition.findFirstOrThrow({
                  where: {
                    competitionId: competition.id,
                    ...(crossYear ? { season: period } : { year })
                  }
                })
              : null;
          const editionData = {
            year,
            season: crossYear ? period : null,
            competitionEditionId: compEdition?.id ?? null,
            externalUrl: def.source,
            remark:
              '用户确认：国内联赛奖乘0.5；同赛季专项奖与最佳阵容并存折半；2012自然年度独立于2011-12赛季。'
          };
          let edition: AwardEdition | null = await tx.awardEdition.findUnique({
            where: { awardId_name: { awardId: award.id, name: period } }
          });
          if (!edition) {
            assert.ok(!verifyOnly);
            edition = await tx.awardEdition.create({
              data: { awardId: award.id, name: period, ...editionData }
            });
          }
          for (const [key, value] of Object.entries(editionData))
            assert.deepEqual(edition[key as keyof typeof edition], value, key);
          const recipientData = {
            playerId,
            editionId: edition.id,
            targetType: 'PLAYER' as const,
            rank: def.category.includes('阵容') ? null : 1,
            placement: def.category.includes('阵容') ? '入选' : '第一名',
            externalUrl: def.source,
            remark:
              def.scopeType === 'CLUB'
                ? '1996年6球，RSSSF及国民历史统计委员会记录确认。'
                : '主办方原文确认；Fútbolx100是《观察家报》记者评选，不是赛事。仅录已核实结果，未录1997阶段金靴或队内射手排名。'
          };
          const existing = await tx.awardRecipient.findUnique({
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
            const row = await tx.awardRecipient.create({ data: recipientData });
            savedIds.push(row.id);
          } else {
            for (const [key, value] of Object.entries(recipientData))
              assert.deepEqual(existing[key as keyof typeof existing], value, key);
            savedIds.push(existing.id);
          }
        }
      }
      const service = new PlayersService(tx as unknown as PrismaService);
      const summary = (await service.findHonorSummary({ keyword: '707710' })).items.find(
        (r) => r.id === playerId
      )!;
      assert.ok(summary);
      assert.equal(summary.awardCount, 6);
      assert.equal(summary.personalAwardScore, 6.5);
      assert.equal(summary.teamHonorScore, 60.7);
      assert.equal(summary.totalScore, 67.2);
      const cache = { awardCount: 6, topAwardCount: 0, honorScore: summary.totalScore };
      if (!verifyOnly) await tx.player.update({ where: { id: playerId }, data: cache });
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.equal(after.awardRecipients.length, 6);
      assert.ok(after.awardRecipients.every((r) => savedIds.includes(r.id)));
      assert.deepEqual(
        { ...after, awardRecipients: before.awardRecipients, updatedAt: before.updatedAt },
        { ...before, ...cache }
      );
      assert.deepEqual(await tx.awardRule.findMany({ orderBy: { id: 'asc' } }), rules);
      console.log(
        JSON.stringify(
          {
            mode: verifyOnly ? 'verified' : 'applied',
            awards: summary.awardCount,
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
  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.personalHonors.length, 6);
  assert.equal(detail.teamHonors.length, 21);
  assert.equal(detail.pa, 166);
  assert.equal(detail.honorScore, 67.2);
}
void runSeed(prisma, main);
