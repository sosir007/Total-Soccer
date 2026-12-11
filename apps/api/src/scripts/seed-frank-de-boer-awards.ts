import assert from 'node:assert/strict';
import { withEsmScoringNote } from '../award-rules/esm-award-policy.js';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hb500a2knm1nz989evk';
const uid = '354';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const seeds = [
  {
    code: 'FIFA_WORLD_CUP_ALL_STAR_TEAM',
    category: '世界杯二级阵容奖',
    scopeType: 'WORLD',
    rule: 'WORLD_CUP_LEVEL_2_XI_SELECTED',
    competitionCode: 'FIFA_WORLD_CUP',
    year: 1998,
    season: null,
    editionName: '1998年',
    score: 6,
    url: 'https://en.wikipedia.org/wiki/FIFA_World_Cup_awards#All-Star_Team',
    remark:
      '荷兰，1998世界杯全明星阵容后卫，名单明确为Frank de Boer；不与1994届或罗纳德·德波尔混淆。2026-12-11用户确认按世界杯二级阵容奖6分录入，绑定1998世界杯。原始报道存档：https://web.archive.org/web/20020222210354/http://sportsillustrated.cnn.com/soccer/world/events/1998/worldcup/news/1998/07/10/wcup_allstars/；存档本轮未直读，已交叉核对球员条目与奖项名单。'
  },
  {
    code: 'UEFA_EURO_TEAM_OF_THE_TOURNAMENT',
    category: '洲际杯二级阵容奖',
    scopeType: 'CONFEDERATION',
    rule: 'CONFEDERATION_CUP_LEVEL_2_XI_SELECTED',
    competitionCode: 'UEFA_EURO',
    year: 2000,
    season: null,
    editionName: '2000年',
    score: 5,
    url: 'https://en.wikipedia.org/wiki/UEFA_Euro_2000#Awards',
    remark:
      '荷兰，2000欧洲杯技术小组22人赛事最佳阵容包含Frank de Boer，不把22人名单误当成只有11人。2026-12-11用户确认复用洲际杯二级阵容奖5分，绑定2000欧洲杯。UEFA历史名单存档：https://web.archive.org/web/20130602045322/http://www.uefa.com/uefaeuro/finals/history/memories/newsid=1627525.html；本轮存档访问超时，已核对赛事名单及球员条目，不声称已直读该存档。'
  },
  {
    code: 'ESM_TEAM_OF_THE_SEASON',
    category: '附加分',
    scopeType: 'MEDIA',
    rule: 'MEDIA_EXTRA_WHITELIST_SELECTED',
    competitionCode: null,
    year: 1996,
    season: '1995-96',
    editionName: '1995-96',
    score: 1,
    url: 'https://www.rsssf.org/miscellaneous/esm-xi.html#9596',
    remark: withEsmScoringNote(
      '阿贾克斯，1995-96赛季ESM年度最佳阵容后卫，RSSSF的Season XI明确列F.de Boer；不录月度阵容，不混同R.de Boer。2026-12-11用户确认沿用现有ESM分类为空、仅展示0分的口径，不新增媒体附加分或改变其他球员计分。'
    )
  }
];
const include = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  const before = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
  assert.equal(before.uid, uid);
  assert.equal(before.chineseName, '弗兰克·德波尔');
  assert.equal(before.englishName, 'Frank de Boer');
  const service = new PlayersService(prisma);
  const baseline = (await service.findHonorSummary({ keyword: uid })).items.find(
    (r) => r.id === playerId
  );
  assert.ok(baseline);
  const result = await prisma.$transaction(
    async (tx) => {
      const recipients = await tx.awardRecipient.findMany({
        where: { playerId },
        include: { edition: { include: { award: true } } },
        orderBy: { id: 'asc' }
      });
      assert.ok(
        recipients.every((r) =>
          seeds.some((s) => s.code === r.edition.award.code && s.year === r.edition.year)
        ),
        '存在本轮以外奖项，停止以保护人工记录'
      );
      let created = 0;
      let addedScore = 0;
      for (const seed of seeds) {
        const award = await tx.award.findUniqueOrThrow({ where: { code: seed.code } });
        assert.equal(award.enabled, true);
        assert.equal(award.targetType, 'PLAYER');
        assert.equal(award.scopeType, seed.scopeType);
        assert.equal(award.category, seed.category);
        const competition = seed.competitionCode
          ? await tx.competition.findUniqueOrThrow({
              where: { code: seed.competitionCode },
              include: { editions: { where: { year: seed.year } } }
            })
          : null;
        assert.equal(award.competitionId, competition?.id ?? null);
        if (competition) assert.equal(competition.editions.length, 1);
        const competitionEditionId = competition?.editions[0].id ?? null;
        if (seed.rule) {
          const rule = await tx.awardRule.findUniqueOrThrow({ where: { code: seed.rule } });
          assert.equal(rule.enabled, true);
          assert.equal(rule.category, seed.category);
          assert.equal(rule.baseScore * rule.coefficient, seed.score);
          assert.equal(rule.rank, null);
          assert.equal(rule.topAward, false);
        }
        const editions = await tx.awardEdition.findMany({
          where: { awardId: award.id, OR: [{ name: seed.editionName }, { year: seed.year }] }
        });
        assert.ok(editions.length <= 1, `${seed.code}同届奖项重复`);
        let edition = editions[0];
        if (edition) {
          assert.equal(edition.name, seed.editionName);
          assert.equal(edition.year, seed.year);
          assert.equal(edition.season, seed.season);
          assert.equal(edition.competitionEditionId, competitionEditionId);
        } else if (verifyOnly) assert.fail(`${seed.code}缺奖项届次`);
        else if (!validateOnly)
          edition = await tx.awardEdition.create({
            data: {
              awardId: award.id,
              name: seed.editionName,
              year: seed.year,
              season: seed.season,
              competitionEditionId,
              externalUrl: seed.url,
              remark: seed.remark
            }
          });
        const data = {
          playerId,
          targetType: 'PLAYER' as const,
          rank: null,
          placement: '入选',
          clubId: null,
          countryId: null,
          externalUrl: seed.url,
          remark: seed.remark
        };
        const existing = recipients.find(
          (r) => r.edition.award.code === seed.code && r.edition.year === seed.year
        );
        if (existing) {
          assert.ok(edition);
          assert.equal(existing.editionId, edition.id);
          for (const key of Object.keys(data) as Array<keyof typeof data>)
            assert.equal(existing[key], data[key], '不覆盖人工获奖记录');
        } else if (verifyOnly) assert.fail(`${seed.code}缺本人获奖记录`);
        else if (!validateOnly) {
          assert.ok(edition);
          await tx.awardRecipient.create({ data: { ...data, editionId: edition.id } });
          created += 1;
          addedScore += seed.score;
        }
        assert.deepEqual(
          await tx.award.findUniqueOrThrow({ where: { id: award.id } }),
          award,
          '不得更改共享奖项本体'
        );
        if (editions[0])
          assert.deepEqual(
            await tx.awardEdition.findUniqueOrThrow({ where: { id: editions[0].id } }),
            editions[0],
            '不得更改已有共享届次'
          );
      }
      const savedRecipients = await tx.awardRecipient.findMany({
        where: { playerId },
        include: { edition: { include: { award: true } } },
        orderBy: { id: 'asc' }
      });
      assert.equal(savedRecipients.length, recipients.length + created);
      if (!validateOnly) assert.equal(savedRecipients.length, 3);
      for (const row of recipients)
        assert.deepEqual(
          savedRecipients.find((r) => r.id === row.id),
          row
        );
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({ where: { id: playerId }, include }),
        before,
        '不得修改经历、团队荣誉、成就、PA和参考评分'
      );
      console.log(
        `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：3项个人奖项，新增${created}条。`
      );
      return { addedScore, created };
    },
    { timeout: 30000 }
  );
  if (validateOnly) return;

  const summary = (await service.findHonorSummary({ keyword: uid })).items.find(
    (r) => r.id === playerId
  );
  const list = (await service.findHonorListSummary({ keyword: uid })).items.find(
    (r) => r.id === playerId
  );
  const detail = await service.findOne(playerId);
  assert.ok(summary && list);
  assert.equal(summary.awardCount, 3);
  assert.equal(summary.awardCount, baseline.awardCount + result.created);
  assert.equal(
    Math.round((summary.awardScore - baseline.awardScore) * 100),
    result.addedScore * 100
  );
  assert.equal(summary.personalAwardScore, 12);
  assert.equal(summary.teamHonorScore, baseline.teamHonorScore);
  assert.equal(summary.teamHonorCount, before.teamHonors.length);
  assert.equal(summary.achievementScore, baseline.achievementScore);
  assert.equal(detail.personalHonors.length, 3);
  assert.equal(detail.honorScore, summary.totalScore);
  assert.equal(list.totalScore, summary.totalScore);
  assert.equal(detail.pa, before.pa);
  const scoreDetails = Object.values(summary.scoreDetails).flat();
  for (const seed of seeds) {
    const record = detail.personalHonors.find(
      (r) => r.edition.award.code === seed.code && r.edition.year === seed.year
    );
    assert.ok(record);
    assert.equal(record.rank, null);
    assert.equal(record.placement, '入选');
    assert.equal(record.isScoring, seed.score > 0);
    const scores = scoreDetails.filter(
      (d) =>
        d.competitionName === (record.edition.award.shortName ?? record.edition.award.name) &&
        d.label.includes(seed.season ?? String(seed.year))
    );
    if (seed.score) {
      assert.equal(scores.length, 1);
      assert.equal(scores[0].score, seed.score);
    } else assert.equal(scores.length, 0);
  }
  assert.match(list.cells.continentalAward.text, /ESM/);
  const cache = { awardCount: summary.awardCount, honorScore: summary.awardScore };
  if (
    !verifyOnly &&
    (before.awardCount !== cache.awardCount || before.honorScore !== cache.honorScore)
  )
    await prisma.player.update({ where: { id: playerId }, data: cache });
  const saved = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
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
    '只允许更新奖项统计缓存'
  );
  console.log(
    JSON.stringify({
      awards: 3,
      personalAwardScore: summary.personalAwardScore,
      teamHonorScore: summary.teamHonorScore,
      totalScore: summary.totalScore,
      pa: saved.pa,
      scoring: { worldCup1998: 6, euro2000: 5, esm1995_96: 1 }
    })
  );
}

void runSeed(prisma, main);
