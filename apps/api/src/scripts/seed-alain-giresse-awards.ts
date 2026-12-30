import { inferAwardType } from '../awards/award-type.js';
import assert from 'node:assert/strict';
import { AwardScopeType, AwardTargetType } from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const uid = '403445';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const frenchCode = 'FRANCE_FOOTBALL_FRENCH_PLAYER_OF_THE_YEAR';
const onze = 'https://www.rsssf.org/miscellaneous/onze-awards.html';
const french = 'https://www.rsssf.org/miscellaneous/franpoy.html';
const worldXI =
  'https://beyondthelastman.com/2014/03/10/eric-battys-world-xis-the-eighties-and-nineties/';
const snapshotInclude = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};
type AwardSeed = {
  code: string;
  scope: AwardScopeType;
  category: string | null;
  years: number[];
  rank: number | null;
  placement: string;
  source: string;
  remark: string;
};
const seeds: AwardSeed[] = [
  {
    code: 'BALLON_DOR',
    scope: AwardScopeType.WORLD,
    category: '国际一级综合奖',
    years: [1982],
    rank: 2,
    placement: '第二名',
    source: 'https://www.rsssf.org/miscellaneous/europa-poy82.html',
    remark:
      '1982金球奖第二名，第一为保罗·罗西；不同于Onze银奖，按现有第二名规则3分，不计顶级获奖次数。'
  },
  {
    code: frenchCode,
    scope: AwardScopeType.COUNTRY,
    category: '国家一级综合奖',
    years: [1982, 1983, 1987],
    rank: 1,
    placement: '年度最佳球员',
    source: french,
    remark:
      'France Football法国年度最佳球员，评法国球员而非法甲联赛所有球员；1982/1983为波尔多时期，1987为马赛时期，不与UNFP、Étoile d’Or或法国年度最佳运动员混同。用户确认国家一级综合奖每次2分，不套国内质量系数。'
  },
  {
    code: 'UEFA_EURO_TEAM_OF_THE_TOURNAMENT',
    scope: AwardScopeType.CONFEDERATION,
    category: '洲际杯二级阵容奖',
    years: [1984],
    rank: null,
    placement: '入选',
    source: 'https://www.rsssf.org/miscellaneous/euro-uefatot.html',
    remark: '1984欧洲杯赛事最佳阵容中场，关联当届欧洲杯；不是全年欧洲最佳阵容，不设第一名。'
  },
  {
    code: 'ONZE_DOR',
    scope: AwardScopeType.CONFEDERATION,
    category: '洲际一级综合奖',
    years: [1982],
    rank: 2,
    placement: '银奖',
    source: onze,
    remark:
      '1982 Onze d’Argent，罗西金奖、吉雷瑟银奖、法尔考铜奖；不是金球奖银球。2分，与本人同年Onze阵容仅取高分，两条记录保留。'
  },
  {
    code: 'ONZE_TEAM_OF_THE_YEAR',
    scope: AwardScopeType.MEDIA,
    category: '附加分',
    years: [1982, 1983, 1984],
    rank: null,
    placement: '入选',
    source: onze,
    remark:
      'Onze de Onze杂志年度阵容，复用既有媒体白名单1分。1982已有Onze银奖2分，阵容该年组合系数0；1983、1984各1分。非欧足联官方阵容，原整理“世界之光”统一为此奖。'
  },
  {
    code: 'WORLD_SOCCER_WORLD_XI',
    scope: AwardScopeType.WORLD,
    category: null,
    years: [1982, 1983, 1984, 1985, 1986],
    rank: null,
    placement: '入选',
    source: worldXI,
    remark:
      'Eric Batty在World Soccer的个人年度选阵，人物资料列1982-1986五次；原刊转载确认五次入选，1985图明确有Alain Giresse。沿用现有奖项仅展示0分，不改成官方世界阵容或新增媒体加分。https://en.wikipedia.org/wiki/Alain_Giresse#Honours ；https://beyondthelastman.com/wp-content/uploads/2014/01/1985-version-2.jpeg'
  }
];

async function main() {
  const service = new PlayersService(prisma);
  const baseline = (await service.findHonorSummary({ keyword: uid })).items[0];
  assert.ok(baseline);
  const result = await prisma.$transaction(
    async (tx) => {
      const players = await tx.player.findMany({ where: { uid }, include: snapshotInclude });
      assert.equal(players.length, 1);
      const player = players[0];
      assert.equal(player.chineseName, '阿兰·吉雷瑟');
      assert.equal(player.englishName, 'Alain Giresse');
      for (const [code, score] of [
        ['WORLD_ANNUAL_LEVEL_1_OVERALL_RANK_2', 3],
        ['COUNTRY_ANNUAL_LEVEL_1_OVERALL_RANK_1', 2],
        ['CONFEDERATION_CUP_LEVEL_2_XI_SELECTED', 5],
        ['CONFEDERATION_ANNUAL_LEVEL_1_OVERALL_RANK_2', 2],
        ['MEDIA_EXTRA_WHITELIST_SELECTED', 1]
      ] as const) {
        const rule = await tx.awardRule.findUniqueOrThrow({ where: { code } });
        assert.equal(rule.enabled, true);
        assert.equal(rule.baseScore * rule.coefficient, score);
        assert.equal(rule.topAward, false);
      }
      const france = await tx.country.findMany({ where: { uid: '769', name: '法国' } });
      assert.equal(france.length, 1);
      const cup = await tx.competition.findUniqueOrThrow({
        where: { code: 'UEFA_EURO' },
        include: { editions: { where: { year: 1984 } } }
      });
      assert.equal(cup.editions.length, 1);
      const protectedAwards = await tx.award.findMany({
        where: { code: { in: seeds.map((seed) => seed.code) } },
        orderBy: { id: 'asc' }
      });
      const protectedEditions = await tx.awardEdition.findMany({
        where: { award: { code: { in: seeds.map((seed) => seed.code) } } },
        orderBy: { id: 'asc' }
      });
      let created = 0;
      const targetIds: string[] = [];
      for (const seed of seeds) {
        let award = await tx.award.findUnique({ where: { code: seed.code } });
        if (!award && seed.code === frenchCode) {
          const aliases = await tx.award.findMany({
            where: {
              OR: [
                { name: { contains: '法国年度最佳' } },
                { englishName: { contains: 'French Footballer', mode: 'insensitive' } }
              ]
            }
          });
          assert.equal(aliases.length, 0, '发现法国年度奖同义实体，先核对');
          if (!validateOnly && !verifyOnly)
            award = await tx.award.create({
              data: {
                code: frenchCode,
                name: '法国年度最佳球员',
                englishName: 'France Football French Player of the Year',
                shortName: '法国年度最佳球员',
                externalUrl: french,
                targetType: AwardTargetType.PLAYER,
                scopeType: seed.scope,
                category: seed.category,
                level: inferAwardType({
                  name: '法国年度最佳球员',
                  targetType: AwardTargetType.PLAYER,
                  category: seed.category
                }),
                countryId: france[0].id,
                enabled: true,
                dataComplete: false,
                sortOrder: 8110,
                description:
                  'France Football评选法国球员年度最佳，不等于法甲最佳球员或UNFP奖。按国家一级综合奖2分计分，不乘法国联赛质量系数。',
                dataRemark: '2026-12-10仅补吉雷瑟1982、1983、1987三次获奖，非历届完整。'
              }
            });
        } else assert.ok(award, `缺少既有奖项本体${seed.code}`);
        if (verifyOnly) assert.ok(award);
        if (award) {
          assert.equal(award.scopeType, seed.scope);
          assert.equal(award.category, seed.category);
          assert.equal(award.targetType, 'PLAYER');
          assert.equal(award.enabled, true);
          assert.equal(
            award.competitionId,
            seed.code === 'UEFA_EURO_TEAM_OF_THE_TOURNAMENT' ? cup.id : null
          );
        }
        for (const year of seed.years) {
          const name = `${year}年`;
          const matches = award
            ? await tx.awardEdition.findMany({
                where: { awardId: award.id, OR: [{ year }, { name }] }
              })
            : [];
          assert.ok(matches.length <= 1, `${seed.code}/${year}届次重复`);
          let edition = matches[0];
          const competitionEditionId =
            seed.code === 'UEFA_EURO_TEAM_OF_THE_TOURNAMENT' ? cup.editions[0].id : null;
          if (!edition && award && !validateOnly && !verifyOnly)
            edition = await tx.awardEdition.create({
              data: {
                awardId: award.id,
                name,
                year,
                season: null,
                competitionEditionId,
                externalUrl: seed.source,
                remark: seed.remark
              }
            });
          if (verifyOnly) assert.ok(edition, `${seed.code}/${year}缺届次`);
          if (edition) {
            assert.equal(edition.year, year);
            assert.equal(edition.season, null);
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
                remark: `2026-12-10用户确认。${seed.remark}`
              }
            });
            created += 1;
          }
          if (verifyOnly) assert.ok(recipient, `${seed.code}/${year}缺获奖记录`);
          if (recipient) {
            assert.equal(recipient.rank, seed.rank);
            assert.equal(recipient.placement, seed.placement);
            assert.equal(recipient.clubId, null);
            assert.equal(recipient.countryId, null);
            targetIds.push(recipient.id);
          }
        }
      }
      const saved = await tx.player.findUniqueOrThrow({
        where: { id: player.id },
        include: snapshotInclude
      });
      assert.deepEqual(
        { ...saved, awardRecipients: player.awardRecipients },
        player,
        '不得改动奖杯、经历、成就或PA'
      );
      assert.equal(saved.awardRecipients.length, player.awardRecipients.length + created);
      for (const row of player.awardRecipients)
        assert.deepEqual(
          saved.awardRecipients.find((r) => r.id === row.id),
          row
        );
      for (const row of protectedAwards)
        assert.deepEqual(await tx.award.findUniqueOrThrow({ where: { id: row.id } }), row);
      for (const row of protectedEditions)
        assert.deepEqual(await tx.awardEdition.findUniqueOrThrow({ where: { id: row.id } }), row);
      if (!validateOnly) assert.equal(new Set(targetIds).size, 14);
      console.log(
        `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：吉雷瑟6类14条个人奖项，新增${created}条；现有奖项和届次均未改写。`
      );
      return player;
    },
    { timeout: 30000 }
  );
  if (validateOnly) return;
  const detail = await service.findOne(result.id);
  const row = (await service.findHonorSummary({ keyword: uid })).items[0];
  const list = (await service.findHonorListSummary({ keyword: uid })).items[0];
  assert.equal(detail.personalHonors.length, 14);
  assert.equal(row.awardCount, 14);
  assert.equal(row.personalAwardScore, 18);
  assert.equal(row.teamHonorScore, baseline.teamHonorScore);
  assert.equal(row.teamHonorCount, baseline.teamHonorCount);
  assert.equal(row.achievementScore, baseline.achievementScore);
  assert.equal(detail.honorScore, row.totalScore);
  assert.equal(list.totalScore, row.totalScore);
  assert.equal(detail.pa, result.pa);
  const world = detail.personalHonors.filter(
    (r) => r.edition.award.code === 'WORLD_SOCCER_WORLD_XI'
  );
  assert.equal(world.length, 5);
  assert.ok(world.every((r) => !r.isScoring));
  const scoreDetails = Object.values(row.scoreDetails).flat();
  const onzeScores = scoreDetails.filter((d) => /Onze/i.test(d.competitionName ?? ''));
  assert.equal(
    onzeScores.reduce((sum, d) => sum + d.score, 0),
    4
  );
  assert.doesNotMatch(JSON.stringify(list.cells), /世界足球/);
  if (!verifyOnly)
    await prisma.player.update({
      where: { id: result.id },
      data: { awardCount: row.awardCount, honorScore: row.awardScore }
    });
  console.log(
    JSON.stringify({
      awardCount: row.awardCount,
      personalAwardScore: row.personalAwardScore,
      teamHonorScore: row.teamHonorScore,
      totalScore: row.totalScore,
      pa: detail.pa,
      worldXI: '5条仅展示',
      onzeScore: 4,
      scoreDetails
    })
  );
}

void runSeed(prisma, main);
