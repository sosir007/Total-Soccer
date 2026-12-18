import assert from 'node:assert/strict';
import { AwardTargetType } from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbd00aaknm1egfx9eik';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
const seeds = [
  {
    code: 'ITALY_SERIE_A_PLAYER_OF_THE_YEAR',
    scopeType: 'LEAGUE',
    category: '国联一级综合奖',
    year: 1997,
    season: '1996-97',
    name: '1996-97',
    rank: 1,
    placement: '获奖',
    score: 3,
    rule: 'LEAGUE_TOP_LEVEL_1_OVERALL_RANK_1',
    competitionCode: 'ITALY_SERIE_A',
    source: 'https://www.rsssf.org/miscellaneous/italpoy.html',
    evidence:
      "尤文图斯，1996-97金盖林奖Guerin d'Oro，与Gianluca Pagliuca、Lilian Thuram共享；复用库内意甲年度最佳球员，不另建金盖林同义本体，不误作AIC最佳球员；沿用现有国联一级综合奖3分，不套团队并列冠军分摊。"
  },
  ...['1996-97', '1997-98'].map((season, index) => ({
    code: 'ESM_TEAM_OF_THE_SEASON',
    scopeType: 'MEDIA',
    category: '附加分',
    year: 1997 + index,
    season,
    name: season,
    rank: null,
    placement: '入选',
    score: 1,
    rule: 'MEDIA_EXTRA_WHITELIST_SELECTED',
    competitionCode: null,
    source: `https://www.rsssf.org/miscellaneous/esm-xi.html#${index ? '9798' : '9697'}`,
    evidence: `尤文图斯，${season}年度Season XI门将Peruzzi，非月度阵容；按现行媒体附加奖每次1分，不计顶级奖项数，不把最佳阵容写成第一名。`
  })),
  {
    code: 'IFFHS_WORLD_BEST_GOALKEEPER',
    scopeType: 'WORLD',
    category: '国际二级门将专项奖',
    year: 1997,
    season: null,
    name: '1997年',
    rank: 2,
    placement: '第二名',
    score: 3,
    rule: 'WORLD_ANNUAL_LEVEL_2_GOALKEEPER_RANK_2',
    competitionCode: null,
    source: 'https://www.rsssf.org/miscellaneous/iffhs-gkoy97.html',
    evidence:
      '1997自然年世界最佳门将第二名，57票；第一名Chilavert61票，第三名Schmeichel53票。复用IFFHS年度世界最佳门将，6乘第二名系数0.5为3分；ESM是媒体附加阵容，不触发国际阵容与专项的组合折半。'
  }
];
const snapshotInclude = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  nationalities: { orderBy: { countryId: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  assert.equal(seeds.length, 4);
  const before = await prisma.player.findUniqueOrThrow({
    where: { id: playerId },
    include: snapshotInclude
  });
  assert.equal(before.uid, '41043784');
  assert.equal(before.chineseName, '安吉洛·佩鲁济');
  assert.equal(before.englishName, 'Angelo Peruzzi');
  const missingAwardBefore = await prisma.award.findUnique({
    where: { code: 'ITALY_SERIE_A_GOALKEEPER_OF_THE_YEAR' }
  });
  await prisma.$transaction(
    async (tx) => {
      const existing = await tx.awardRecipient.findMany({ where: { playerId } });
      let created = 0;
      const matchedIds: string[] = [];
      for (const seed of seeds) {
        const label = `${seed.code}/${seed.name}`;
        const award = await tx.award.findUniqueOrThrow({ where: { code: seed.code } });
        assert.equal(award.targetType, AwardTargetType.PLAYER);
        assert.equal(award.enabled, true);
        assert.equal(award.scopeType, seed.scopeType);
        assert.equal(award.category, seed.category);
        if (seed.code === 'ITALY_SERIE_A_PLAYER_OF_THE_YEAR')
          assert.equal(award.englishName, "Guerin d'Oro");
        const rule = await tx.awardRule.findUniqueOrThrow({ where: { code: seed.rule } });
        assert.equal(rule.enabled, true);
        assert.equal(rule.category, seed.category);
        assert.equal(rule.scopeType, seed.scopeType);
        assert.equal(rule.rank, seed.rank);
        assert.equal(rule.baseScore * rule.coefficient, seed.score);
        assert.equal(rule.topAward, false);
        let competitionEditionId: string | null = null;
        if (seed.competitionCode) {
          const competition = await tx.competition.findUniqueOrThrow({
            where: { code: seed.competitionCode }
          });
          assert.equal(award.competitionId, competition.id);
          const editions = await tx.competitionEdition.findMany({
            where: { competitionId: competition.id, season: seed.season }
          });
          assert.equal(editions.length, 1, `${label}赛事届次必须唯一`);
          competitionEditionId = editions[0].id;
        } else assert.equal(award.competitionId, null);
        const editions = await tx.awardEdition.findMany({
          where: {
            awardId: award.id,
            OR: [
              { name: seed.name },
              { year: seed.year },
              ...(seed.season ? [{ season: seed.season }] : [])
            ]
          }
        });
        assert.ok(editions.length <= 1, `${label}不得重复建届次`);
        let edition = editions[0];
        const priorRecipients = edition
          ? await tx.awardRecipient.findMany({ where: { editionId: edition.id } })
          : [];
        if (verifyOnly) assert.ok(edition, `${label}缺少届次`);
        if (!edition && !validateOnly && !verifyOnly) {
          edition = await tx.awardEdition.create({
            data: {
              awardId: award.id,
              name: seed.name,
              year: seed.year,
              season: seed.season,
              competitionEditionId,
              externalUrl: seed.source,
              remark: '2026-12-18仅补佩鲁济本人获奖记录，不表示本届完整获奖名单已录齐。'
            }
          });
        }
        if (edition) {
          assert.equal(edition.year, seed.year, label);
          assert.equal(edition.season, seed.season, label);
          assert.equal(edition.month, null, label);
          assert.equal(edition.competitionEditionId, competitionEditionId, label);
          const data = {
            editionId: edition.id,
            targetType: AwardTargetType.PLAYER,
            playerId,
            clubId: null,
            countryId: null,
            rank: seed.rank,
            placement: seed.placement,
            externalUrl: seed.source,
            remark: `2026-12-18用户确认先录已有本体的4条个人奖项；不新增AIC最佳门将，不改奖杯、经历、成就或PA。${seed.evidence}`
          };
          const saved = existing.find((row) => row.editionId === edition.id);
          if (saved) {
            for (const key of ['targetType', 'rank', 'placement', 'clubId', 'countryId'] as const)
              assert.equal(saved[key], data[key], `${label}不覆盖人工记录`);
            matchedIds.push(saved.id);
          } else if (verifyOnly) assert.fail(`${label}缺少本人获奖记录`);
          else if (!validateOnly) {
            const row = await tx.awardRecipient.create({ data });
            matchedIds.push(row.id);
            created += 1;
          }
        }
        assert.deepEqual(await tx.award.findUniqueOrThrow({ where: { id: award.id } }), award);
        assert.deepEqual(await tx.awardRule.findUniqueOrThrow({ where: { id: rule.id } }), rule);
        if (editions[0])
          assert.deepEqual(
            await tx.awardEdition.findUniqueOrThrow({ where: { id: editions[0].id } }),
            editions[0]
          );
        for (const row of priorRecipients)
          assert.deepEqual(
            await tx.awardRecipient.findUniqueOrThrow({ where: { id: row.id } }),
            row
          );
      }
      const after = await tx.awardRecipient.findMany({ where: { playerId } });
      assert.equal(after.length, existing.length + created);
      for (const row of existing)
        assert.deepEqual(
          after.find((item) => item.id === row.id),
          row
        );
      if (!validateOnly) {
        assert.equal(new Set(matchedIds).size, 4);
        assert.equal(after.length, 4, '发现清单外个人奖项，停止以保护人工记录');
      }
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({
          where: { id: playerId },
          include: snapshotInclude
        }),
        before,
        '不得修改球员资料、经历、奖杯、成就或PA'
      );
      assert.deepEqual(
        await tx.award.findUnique({
          where: { code: 'ITALY_SERIE_A_GOALKEEPER_OF_THE_YEAR' }
        }),
        missingAwardBefore,
        '本轮不新增AIC最佳门将本体'
      );
      console.log(
        `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过，新增${created}条。`
      );
    },
    { timeout: 30000 }
  );
  if (validateOnly) return;
  const service = new PlayersService(prisma);
  const detail = await service.findOne(playerId);
  const summary = (await service.findHonorSummary({ keyword: 'Angelo Peruzzi' })).items.find(
    (row) => row.id === playerId
  );
  const list = (await service.findHonorListSummary({ keyword: 'Angelo Peruzzi' })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(summary && list);
  assert.equal(summary.awardCount, 4);
  assert.equal(summary.personalAwardScore, 8);
  assert.equal(summary.teamHonorCount, 25);
  assert.equal(summary.teamHonorScore, 103.6);
  assert.equal(summary.totalScore, 111.6);
  assert.equal(detail.honorScore, summary.totalScore);
  assert.equal(list.totalScore, summary.totalScore);
  assert.equal(detail.pa, before.pa);
  const breakdown = Object.values(summary.scoreDetails).flat();
  for (const seed of seeds) {
    const records = detail.personalHonors.filter(
      (row) => row.edition.award.code === seed.code && row.edition.year === seed.year
    );
    assert.equal(records.length, 1);
    assert.equal(records[0].isScoring, true);
    assert.equal(records[0].rank, seed.rank);
    assert.equal(records[0].placement, seed.placement);
    const award = records[0].edition.award;
    const scores = breakdown.filter(
      (row) =>
        row.competitionName === (award.shortName ?? award.name) &&
        row.label.includes(seed.season ?? String(seed.year))
    );
    assert.equal(scores.length, 1);
    assert.equal(scores[0].score, seed.score);
  }
  const cache = { awardCount: summary.awardCount, honorScore: summary.awardScore };
  if (
    !verifyOnly &&
    (before.awardCount !== cache.awardCount || before.honorScore !== cache.honorScore)
  )
    await prisma.player.update({ where: { id: playerId }, data: cache });
  const saved = await prisma.player.findUniqueOrThrow({
    where: { id: playerId },
    include: snapshotInclude
  });
  assert.equal(saved.awardCount, cache.awardCount);
  assert.equal(saved.honorScore, cache.honorScore);
  assert.deepEqual(
    {
      ...saved,
      awardCount: before.awardCount,
      honorScore: before.honorScore,
      updatedAt: before.updatedAt
    },
    before,
    '只允许更新本人奖项统计缓存'
  );
  console.log(
    JSON.stringify(
      {
        awards: summary.awardCount,
        personalAwardScore: summary.personalAwardScore,
        teamHonorScore: summary.teamHonorScore,
        totalScore: summary.totalScore,
        pa: saved.pa,
        records: seeds.map((seed) => ({
          award: seed.code,
          period: seed.name,
          placement: seed.placement,
          score: seed.score
        }))
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
