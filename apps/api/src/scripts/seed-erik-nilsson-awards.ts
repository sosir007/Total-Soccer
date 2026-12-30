import { inferAwardType } from '../awards/award-type.js';
import assert from 'node:assert/strict';
import { AwardScopeType as Scope, AwardTargetType, LifecycleStatus } from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf2gjrw00ibknqcr5fyzoze';
const keyword = 'Erik Nilsson';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
const seeds = [
  {
    code: 'SWEDEN_GULDBOLLEN',
    name: '瑞典足球先生',
    englishName: 'Guldbollen',
    shortName: '瑞典足球先生',
    scope: Scope.COUNTRY,
    category: '国家一级综合奖',
    rule: 'COUNTRY_ANNUAL_LEVEL_1_OVERALL_RANK_1',
    rank: 1,
    placement: '获奖',
    score: 2,
    url: 'https://olympicteamsweden.se/idrottare/idrottare/e/erik-nilsson.html',
    evidence:
      '瑞典奥委会明确1950年Guldbollen获奖者为Erik Nilsson，瑞典足协历届名单官方检索摘要亦列1950 Erik Nilsson, Malmö FF。国家年度最佳瑞典男足球员奖，亦译瑞典金球奖，不是瑞超最佳球员或欧洲金球奖，不按国内联赛系数折减，不拆两个译名重复计分。'
  },
  {
    code: 'FIFA_WORLD_CUP_ALL_STAR_TEAM',
    name: '国际足联世界杯最佳阵容',
    englishName: 'FIFA World Cup All-Star Team',
    shortName: '世界杯最佳阵容',
    scope: Scope.WORLD,
    category: '世界杯二级阵容奖',
    rule: 'WORLD_CUP_LEVEL_2_XI_SELECTED',
    rank: null,
    placement: '入选',
    score: 6,
    url: 'https://www.fifamuseum.com/es/explorar/fifamuseumplus/blog/Playing-in-a-World-C',
    evidence:
      'FIFA博物馆Playing in a World Cup before and after a World War明确写Nilsson was also named in the FIFA All Star team at the 1950 tournament。采用官方历史回顾支持的1950世界杯最佳阵容，不宣称当届现代TSG现场颁发奖杯，不混为历史最佳阵容或年度阵容。'
  }
];
const protectedInclude = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  nationalities: { orderBy: { countryId: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  const baseline = await prisma.player.findUniqueOrThrow({
    where: { id: playerId },
    include: protectedInclude
  });
  assert.equal(baseline.uid, '9000000005');
  assert.equal(baseline.englishName, keyword);
  assert.equal(baseline.teamHonors.length, 19);
  await prisma.$transaction(
    async (tx) => {
      const awardsBefore = await tx.award.findMany({ orderBy: { id: 'asc' } });
      const editionsBefore = await tx.awardEdition.findMany({ orderBy: { id: 'asc' } });
      const recipientsBefore = await tx.awardRecipient.findMany({ orderBy: { id: 'asc' } });
      const rules = await tx.awardRule.findMany({ orderBy: { id: 'asc' } });
      const countries = await tx.country.findMany({ where: { uid: '797', name: '瑞典' } });
      assert.equal(countries.length, 1);
      const country = countries[0];
      const events = await tx.competitionEdition.findMany({
        where: { competition: { code: 'FIFA_WORLD_CUP' }, year: 1950 }
      });
      assert.equal(events.length, 1);
      const career = baseline.careers.filter(
        (row) => row.careerType === 'COUNTRY' && row.countryId === country.id
      );
      assert.equal(career.length, 1);
      assert.ok(career[0].startYear! <= 1950 && career[0].endYear! >= 1950);
      let createdAwards = 0;
      let createdEditions = 0;
      let createdRecipients = 0;
      for (const seed of seeds) {
        const rule = rules.find((row) => row.code === seed.rule);
        assert.ok(rule?.enabled && !rule.topAward);
        assert.equal(rule.scopeType, seed.scope);
        assert.equal(rule.category, seed.category);
        assert.equal(rule.rank, seed.rank);
        assert.equal(rule.baseScore * rule.coefficient, seed.score);
        let award = awardsBefore.find((row) => row.code === seed.code);
        if (!award) {
          assert.equal(seed.code, 'SWEDEN_GULDBOLLEN', '须复用已有世界杯阵容奖');
          assert.ok(
            !awardsBefore.some(
              (row) =>
                row.name === seed.name ||
                row.englishName === seed.englishName ||
                row.name === '瑞典金球奖'
            ),
            '不得重复创建同一奖项'
          );
          if (verifyOnly) assert.fail('缺少瑞典足球先生本体');
          if (!validateOnly) {
            award = await tx.award.create({
              data: {
                code: seed.code,
                name: seed.name,
                englishName: seed.englishName,
                shortName: seed.shortName,
                targetType: AwardTargetType.PLAYER,
                scopeType: seed.scope,
                category: seed.category,
                level: inferAwardType({
                  name: seed.name,
                  targetType: AwardTargetType.PLAYER,
                  category: seed.category
                }),
                countryId: country.id,
                competitionId: null,
                confederationId: null,
                lifecycleStatus: LifecycleStatus.CURRENT,
                externalUrl: seed.url,
                description:
                  '瑞典金球奖（Guldbollen），瑞典年度最佳男子足球运动员奖；按国家一级综合奖2分，不套瑞超联赛质量系数，不归媒体附加奖。',
                dataComplete: false,
                dataUpdatedAt: new Date('2026-12-17T00:00:00.000Z'),
                dataRemark: '仅录用户确认的1950年埃里克·尼尔森，不代表历届获奖名单完整。',
                enabled: true,
                sortOrder: 8120
              }
            });
            createdAwards += 1;
          }
        }
        if (!award) continue;
        assert.equal(award.scopeType, seed.scope);
        assert.equal(award.category, seed.category);
        assert.equal(award.targetType, AwardTargetType.PLAYER);
        assert.equal(award.countryId, seed.scope === Scope.COUNTRY ? country.id : null);
        assert.equal(
          award.competitionId,
          seed.scope === Scope.WORLD ? events[0].competitionId : null
        );
        assert.ok(award.enabled);
        const matches = editionsBefore.filter(
          (row) => row.awardId === award.id && (row.year === 1950 || row.name === '1950')
        );
        assert.ok(matches.length <= 1);
        let edition = matches[0];
        if (!edition && verifyOnly) assert.fail(`缺少${seed.name}1950届`);
        if (!edition && !validateOnly) {
          edition = await tx.awardEdition.create({
            data: {
              awardId: award.id,
              name: '1950',
              year: 1950,
              season: null,
              competitionEditionId: seed.scope === Scope.WORLD ? events[0].id : null,
              externalUrl: seed.url,
              remark: `${seed.evidence}本次仅补尼尔森，不标记名单完整。`
            }
          });
          createdEditions += 1;
        }
        if (!edition) continue;
        assert.equal(edition.year, 1950);
        assert.equal(
          edition.competitionEditionId,
          seed.scope === Scope.WORLD ? events[0].id : null
        );
        const data = {
          editionId: edition.id,
          targetType: AwardTargetType.PLAYER,
          playerId,
          clubId: null,
          countryId: null,
          rank: seed.rank,
          placement: seed.placement,
          externalUrl: seed.url,
          remark: `2026-12-17用户确认录入1950两项个人奖，分别2分及6分；不计顶级奖项数。${seed.evidence}`
        };
        const saved = recipientsBefore.filter(
          (row) => row.editionId === edition.id && row.playerId === playerId
        );
        assert.ok(saved.length <= 1);
        if (saved[0]) {
          for (const key of Object.keys(data) as Array<keyof typeof data>)
            assert.equal(saved[0][key], data[key], '不覆盖已有人工获奖记录');
        } else if (verifyOnly) assert.fail(`${seed.name}获奖记录缺失`);
        else if (!validateOnly) {
          await tx.awardRecipient.create({ data });
          createdRecipients += 1;
        }
      }
      const awardsAfter = await tx.award.findMany({ orderBy: { id: 'asc' } });
      const editionsAfter = await tx.awardEdition.findMany({ orderBy: { id: 'asc' } });
      const recipientsAfter = await tx.awardRecipient.findMany({ orderBy: { id: 'asc' } });
      for (const [before, after] of [
        [awardsBefore, awardsAfter],
        [editionsBefore, editionsAfter],
        [recipientsBefore, recipientsAfter]
      ] as const)
        for (const row of before)
          assert.deepEqual(
            after.find((item) => item.id === row.id),
            row
          );
      assert.equal(awardsAfter.length, awardsBefore.length + createdAwards);
      assert.equal(editionsAfter.length, editionsBefore.length + createdEditions);
      assert.equal(recipientsAfter.length, recipientsBefore.length + createdRecipients);
      assert.deepEqual(await tx.awardRule.findMany({ orderBy: { id: 'asc' } }), rules);
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({ where: { id: playerId }, include: protectedInclude }),
        baseline
      );
      console.log(
        `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：新增${createdAwards}个本体、${createdEditions}个届次、${createdRecipients}条获奖。`
      );
    },
    { timeout: 30000 }
  );
  if (validateOnly) return;
  const service = new PlayersService(prisma);
  const detail = await service.findOne(playerId);
  const summary = (await service.findHonorSummary({ keyword })).items.find(
    (row) => row.id === playerId
  );
  const list = (await service.findHonorListSummary({ keyword })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(summary && list);
  assert.equal(detail.personalHonors.length, 2);
  assert.equal(summary.awardCount, 2);
  assert.equal(summary.personalAwardScore, 8);
  assert.equal(summary.teamHonorScore, 60.7);
  assert.equal(summary.totalScore, 68.7);
  assert.equal(list.totalScore, 68.7);
  assert.equal(list.awardCount, 2);
  assert.equal(detail.honorScore, 68.7);
  assert.equal(detail.pa, baseline.pa);
  const scores = Object.values(summary.scoreDetails).flat();
  for (const seed of seeds) {
    const recipient = detail.personalHonors.filter((row) => row.edition.award.code === seed.code);
    assert.equal(recipient.length, 1);
    assert.equal(recipient[0].placement, seed.placement);
    assert.equal(recipient[0].rank, seed.rank);
    assert.equal(recipient[0].isScoring, true);
    const score = scores.filter(
      (row) => row.competitionName === seed.shortName && row.label === '1950'
    );
    assert.equal(score.length, 1);
    assert.equal(score[0].score, seed.score);
  }
  if (!verifyOnly)
    await prisma.player.update({
      where: { id: playerId },
      data: {
        awardCount: summary.awardCount,
        honorScore: summary.awardScore
      }
    });
  const after = await prisma.player.findUniqueOrThrow({
    where: { id: playerId },
    include: protectedInclude
  });
  assert.equal(after.awardCount, 2);
  assert.equal(after.honorScore, summary.awardScore);
  assert.deepEqual(
    {
      ...after,
      awardCount: baseline.awardCount,
      honorScore: baseline.honorScore,
      updatedAt: baseline.updatedAt
    },
    baseline
  );
  console.log(
    JSON.stringify(
      { personalAwardScore: 8, teamHonorScore: 60.7, totalScore: 68.7, pa: after.pa },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
