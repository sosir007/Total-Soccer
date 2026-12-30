import { inferAwardType } from '../awards/award-type.js';
import assert from 'node:assert/strict';
import { AwardScopeType, AwardTargetType, LifecycleStatus } from '@prisma/client';
import { DEFAULT_AWARD_RULES } from '../award-rules/default-award-rules.js';
import { withEsmScoringNote } from '../award-rules/esm-award-policy.js';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const uid = '41011442';
const cupCode = 'FIFA_CONFEDERATIONS_CUP_GOLDEN_BALL';
const ruleCode = 'COUNTRY_GLOBAL_LEVEL_2_OVERALL_RANK_1';
const category = '国家队国际二级赛事综合奖';
const snapshotInclude = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};
const seeds = [
  {
    code: cupCode,
    name: '国际足联联合会杯金球奖',
    scopeType: AwardScopeType.WORLD,
    category,
    editionName: '1992年',
    season: null,
    year: 1992,
    rank: 1,
    placement: '金球奖',
    score: 3,
    source: 'https://www.rsssf.org/miscellaneous/fifa-awards.html#confed',
    remark:
      '阿根廷，1992法赫德国王杯（联合会杯前身）最佳球员，RSSSF获奖名单列Fernando Redondo；不是世界杯金球。2026-12-09用户确认基础3分，绑定1992赛事届次，当前完整系数为1；不自动补银球、铜球。'
  },
  {
    code: 'UEFA_CLUB_FOOTBALLER_OF_THE_YEAR',
    name: '欧足联年度最佳俱乐部球员',
    scopeType: AwardScopeType.CONFEDERATION,
    category: '洲际一级综合奖',
    editionName: '1999-00赛季',
    season: '1999-00',
    year: 2000,
    rank: 1,
    placement: '年度最佳球员',
    score: 4,
    source: 'https://en.wikipedia.org/wiki/UEFA_Club_Footballer_of_the_Year',
    remark:
      '皇家马德里1999-00赛季表现，2000年颁奖。不是France Football金球奖；欧冠最佳球员/MVP同源描述不拆成第二个奖，也不推定获得最佳中场。2026-12-09用户确认复用既有洲际一级综合奖4分，不因颁奖时已去米兰改变表现归属。'
  },
  {
    code: 'ESM_TEAM_OF_THE_SEASON',
    name: 'ESM年度最佳阵容',
    scopeType: AwardScopeType.MEDIA,
    category: '附加分',
    editionName: '1997-98',
    season: '1997-98',
    year: 1998,
    rank: null,
    placement: '入选',
    score: 1,
    source: 'https://en.wikipedia.org/wiki/European_Sports_Media#1990s',
    remark: withEsmScoringNote(
      '皇家马德里，1997-98赛季ESM年度最佳阵容中场。2026-12-09用户确认沿用现有奖项仅展示0分，不改分类、不新增媒体附加规则；入选不设第一名。'
    )
  }
];

async function main() {
  const service = new PlayersService(prisma);
  const baseline = (await service.findHonorSummary({ keyword: uid })).items;
  assert.equal(baseline.length, 1);
  const result = await prisma.$transaction(
    async (tx) => {
      const players = await tx.player.findMany({ where: { uid }, include: snapshotInclude });
      assert.equal(players.length, 1, '雷东多UID必须唯一');
      const player = players[0];
      assert.equal(player.chineseName, '费尔南多·雷东多');
      assert.equal(player.englishName, 'Fernando Redondo');
      const ruleData = DEFAULT_AWARD_RULES.find((rule) => rule.code === ruleCode);
      assert.ok(ruleData);
      let rule = await tx.awardRule.findUnique({ where: { code: ruleCode } });
      if (!rule && !validateOnly && !verifyOnly)
        rule = await tx.awardRule.create({ data: ruleData });
      if (verifyOnly) assert.ok(rule, '联合会杯3分规则缺失');
      if (rule) {
        for (const key of [
          'scopeType',
          'category',
          'rank',
          'baseScore',
          'coefficient',
          'topAward',
          'enabled'
        ] as const)
          assert.equal(rule[key], ruleData[key], `规则冲突：${key}`);
        assert.equal(rule.placement, null);
      }
      const uefaRule = await tx.awardRule.findUniqueOrThrow({
        where: { code: 'CONFEDERATION_ANNUAL_LEVEL_1_OVERALL_RANK_1' }
      });
      assert.equal(uefaRule.baseScore * uefaRule.coefficient, 4);
      assert.ok(uefaRule.enabled && !uefaRule.topAward);
      const cup = await tx.competition.findUniqueOrThrow({
        where: { code: 'FIFA_CONFEDERATIONS_CUP' },
        include: { editions: { where: { year: 1992 } } }
      });
      assert.equal(cup.editions.length, 1);
      assert.equal(cup.targetType, 'COUNTRY');
      assert.equal(cup.level, '二级');
      const confederations = await tx.confederation.findMany({ where: { code: 'UEFA' } });
      assert.equal(confederations.length, 1, '欧足联必须唯一');
      const uefa = confederations[0];
      let created = 0;
      let addedScore = 0;
      const targetIds = [];
      for (const seed of seeds) {
        let award = await tx.award.findUnique({ where: { code: seed.code } });
        if (!award && seed.code === cupCode) {
          const aliases = await tx.award.findMany({
            where: {
              targetType: AwardTargetType.PLAYER,
              competitionId: cup.id,
              name: { contains: '金球' }
            }
          });
          assert.equal(aliases.length, 0, '发现其他联合会杯金球奖本体，先确认同义关系');
          if (!validateOnly && !verifyOnly)
            award = await tx.award.create({
              data: {
                code: cupCode,
                name: seed.name,
                englishName: 'FIFA Confederations Cup Golden Ball',
                shortName: '联合会杯金球奖',
                externalUrl: seed.source,
                targetType: AwardTargetType.PLAYER,
                scopeType: seed.scopeType,
                category,
                level: inferAwardType({
                  name: seed.name,
                  category,
                  targetType: AwardTargetType.PLAYER
                }),
                competitionId: cup.id,
                lifecycleStatus: LifecycleStatus.DISCONTINUED,
                enabled: true,
                sortOrder: 2600,
                description:
                  '联合会杯及前身法赫德国王杯最佳球员奖。用户确认基础3分，绑定赛事届次计分，不计顶级奖项数。',
                dataComplete: false,
                dataRemark:
                  '仅补雷东多1992年金球奖，不代表历届完整；不自动补银球、铜球或其他专项奖。'
              }
            });
        } else assert.ok(award, `已有奖项本体缺失：${seed.code}`);
        if (verifyOnly) assert.ok(award, `${seed.code}本体未录入`);
        if (award) {
          assert.equal(award.name, seed.name);
          assert.equal(award.scopeType, seed.scopeType);
          assert.equal(award.category, seed.category);
          assert.equal(award.targetType, AwardTargetType.PLAYER);
          assert.equal(award.competitionId, seed.code === cupCode ? cup.id : null);
          assert.equal(award.confederationId, seed.code === cupCode ? null : uefa.id);
          assert.ok(award.enabled);
        }
        const competitionEditionId = seed.code === cupCode ? cup.editions[0].id : null;
        const matches = award
          ? await tx.awardEdition.findMany({
              where: { awardId: award.id, OR: [{ year: seed.year }, { name: seed.editionName }] }
            })
          : [];
        assert.ok(matches.length <= 1, `${seed.code}同年届次必须唯一`);
        let edition = matches[0];
        if (!edition && award && !validateOnly && !verifyOnly)
          edition = await tx.awardEdition.create({
            data: {
              awardId: award.id,
              name: seed.editionName,
              year: seed.year,
              season: seed.season,
              competitionEditionId,
              externalUrl: seed.source,
              remark: seed.remark
            }
          });
        if (verifyOnly) assert.ok(edition, `${seed.code}届次未录入`);
        if (edition) {
          assert.equal(edition.year, seed.year);
          assert.equal(edition.season, seed.season);
          assert.equal(edition.competitionEditionId, competitionEditionId);
        }
        let recipient = edition
          ? await tx.awardRecipient.findUnique({
              where: {
                editionId_targetType_playerId: {
                  editionId: edition.id,
                  targetType: AwardTargetType.PLAYER,
                  playerId: player.id
                }
              }
            })
          : null;
        if (!recipient && edition && !validateOnly && !verifyOnly) {
          recipient = await tx.awardRecipient.create({
            data: {
              editionId: edition.id,
              targetType: AwardTargetType.PLAYER,
              playerId: player.id,
              rank: seed.rank,
              placement: seed.placement,
              externalUrl: seed.source,
              remark: seed.remark
            }
          });
          created += 1;
          addedScore += seed.score;
        }
        if (verifyOnly) assert.ok(recipient, `${seed.code}本人获奖记录未录入`);
        if (recipient) {
          assert.equal(recipient.rank, seed.rank);
          assert.equal(recipient.placement, seed.placement);
          assert.equal(recipient.clubId, null);
          assert.equal(recipient.countryId, null);
          targetIds.push(recipient.id);
        }
      }
      const saved = await tx.player.findUniqueOrThrow({
        where: { id: player.id },
        include: snapshotInclude
      });
      assert.deepEqual({ ...saved, awardRecipients: player.awardRecipients }, player);
      assert.equal(saved.awardRecipients.length, player.awardRecipients.length + created);
      for (const recipient of player.awardRecipients)
        assert.deepEqual(
          saved.awardRecipients.find((row) => row.id === recipient.id),
          recipient
        );
      if (!validateOnly) assert.equal(new Set(targetIds).size, 3);
      console.log(
        `${verifyOnly ? '回读' : validateOnly ? '预检' : '录入'}通过：雷东多3条奖项，新增${created}条；队内最佳不录，经历、奖杯、成就、PA未改。`
      );
      return { player, created, addedScore };
    },
    { timeout: 30000 }
  );
  if (validateOnly) return;
  const row = (await service.findHonorSummary({ keyword: uid })).items[0];
  const detail = await service.findOne(result.player.id);
  const list = (await service.findHonorListSummary({ keyword: uid })).items[0];
  assert.equal(row.awardCount, baseline[0].awardCount + result.created);
  assert.equal(
    Math.round((row.awardScore - baseline[0].awardScore) * 100),
    result.addedScore * 100
  );
  assert.equal(row.teamHonorScore, baseline[0].teamHonorScore);
  assert.equal(row.teamHonorCount, baseline[0].teamHonorCount);
  assert.equal(row.achievementScore, baseline[0].achievementScore);
  assert.equal(list.totalScore, row.totalScore);
  assert.equal(detail.honorScore, row.totalScore);
  const scoreDetails = Object.values(row.scoreDetails).flat();
  for (const seed of seeds) {
    const records = detail.personalHonors.filter(
      (r) => r.edition.award.code === seed.code && r.edition.year === seed.year
    );
    assert.equal(records.length, 1);
    assert.equal(records[0].isScoring, seed.score > 0);
    const scored = scoreDetails.filter(
      (d) =>
        d.competitionName === (records[0].edition.award.shortName ?? seed.name) &&
        d.label.includes(seed.season ?? String(seed.year))
    );
    if (seed.score) {
      assert.equal(scored.length, 1);
      assert.equal(scored[0].score, seed.score);
    } else assert.equal(scored.length, 0);
  }
  assert.match(list.cells.otherCountryAward.text, /1992.*联合会杯金球/);
  assert.match(list.cells.continentalAward.text, /1999-00.*欧足联/);
  assert.doesNotMatch(JSON.stringify(list.cells), /ESM/);
  const cache = { awardCount: row.awardCount, honorScore: row.awardScore };
  if (!verifyOnly) await prisma.player.update({ where: { id: result.player.id }, data: cache });
  const saved = await prisma.player.findUniqueOrThrow({ where: { id: result.player.id } });
  for (const [key, value] of Object.entries(cache))
    assert.equal(saved[key as keyof typeof saved], value);
  assert.equal(saved.pa, result.player.pa);
  assert.equal(saved.topAwardCount, result.player.topAwardCount);
  console.log(
    JSON.stringify(
      {
        awardCount: row.awardCount,
        personalAwardScore: row.personalAwardScore,
        teamHonorScore: row.teamHonorScore,
        totalScore: row.totalScore,
        pa: saved.pa,
        scoring: { confederationsGoldenBall: 3, uefaPlayer: 4, esm: 1 }
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
