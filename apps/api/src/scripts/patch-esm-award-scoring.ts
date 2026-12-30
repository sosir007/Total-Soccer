import assert from 'node:assert/strict';
import { ESM_SCORING_NOTE, withEsmScoringNote } from '../award-rules/esm-award-policy.js';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const code = 'ESM_TEAM_OF_THE_SEASON';
const expected: Record<string, string[]> = {
  '65025628': ['1994-95'],
  '41043865': ['1995-96', '2008-09'],
  '354': ['1995-96'],
  '41011442': ['1997-98'],
  '2004697': ['2004-05', '2005-06', '2009-10'],
  '108658': ['2008-09']
};
const snapshotInclude = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  const award = await prisma.award.findUniqueOrThrow({ where: { code } });
  assert.equal(award.targetType, 'PLAYER');
  assert.equal(award.competitionId, null);
  assert.ok(award.enabled);
  const oldPolicy = award.scopeType === 'CONFEDERATION' && award.category === null;
  assert.ok(oldPolicy || (award.scopeType === 'MEDIA' && award.category === '附加分'));
  if (verifyOnly) assert.equal(oldPolicy, false, 'ESM计分政策尚未更新');
  const rule = await prisma.awardRule.findUniqueOrThrow({
    where: { code: 'MEDIA_EXTRA_WHITELIST_SELECTED' }
  });
  assert.equal(rule.scopeType, 'MEDIA');
  assert.equal(rule.category, '附加分');
  assert.equal(rule.baseScore * rule.coefficient, 1);
  assert.equal(rule.enabled, true);
  assert.equal(rule.topAward, false);
  const records = await prisma.awardRecipient.findMany({
    where: { edition: { awardId: award.id } },
    include: { edition: true, player: { select: { uid: true } } },
    orderBy: { id: 'asc' }
  });
  assert.equal(records.length, 9);
  for (const [uid, seasons] of Object.entries(expected)) {
    assert.deepEqual(
      records
        .filter((r) => r.player?.uid === uid)
        .map((r) => r.edition.season)
        .sort(),
      [...seasons].sort()
    );
  }
  assert.ok(
    records.every(
      (r) =>
        r.targetType === 'PLAYER' &&
        r.rank === null &&
        r.placement === '入选' &&
        r.playerId &&
        r.edition.month === null &&
        r.edition.competitionEditionId === null
    )
  );
  const before = await prisma.player.findMany({
    where: { uid: { in: Object.keys(expected) } },
    include: snapshotInclude
  });
  assert.equal(before.length, 6);
  const service = new PlayersService(prisma);
  const summaries = new Map();
  for (const player of before) {
    const summary = (await service.findHonorSummary({ keyword: player.uid! })).items.find(
      (r) => r.id === player.id
    );
    assert.ok(summary);
    summaries.set(player.id, summary);
  }
  if (validateOnly) {
    console.log('预检通过：ESM6人9条，每次入选1分；仅更新媒体计分，不修改PA。');
    return;
  }
  if (!verifyOnly) {
    await prisma.$transaction(async (tx) => {
      await tx.award.update({
        where: { id: award.id },
        data: {
          level: '阵容奖项',
          scopeType: 'MEDIA',
          category: '附加分',
          description:
            '欧洲体育媒体联盟（ESM）评选的欧洲联赛年度最佳阵容，自1994-95赛季开始。按赛季表现评选，非欧足联官方阵容。媒体附加奖每次入选1分，不另录月度阵容。',
          dataUpdatedAt: new Date('2026-12-11T00:00:00Z'),
          dataRemark: `仅录入当前确认的6名球员9次年度入选，不代表历届完整。${ESM_SCORING_NOTE}`
        }
      });
      for (const r of records) {
        if (r.remark !== withEsmScoringNote(r.remark))
          await tx.awardRecipient.update({
            where: { id: r.id },
            data: { remark: withEsmScoringNote(r.remark) }
          });
      }
      for (const edition of new Map(records.map((r) => [r.edition.id, r.edition])).values()) {
        if (edition.remark && !edition.remark.includes(ESM_SCORING_NOTE))
          await tx.awardEdition.update({
            where: { id: edition.id },
            data: { remark: withEsmScoringNote(edition.remark) }
          });
      }
    });
  }
  const report = [];
  for (const player of before) {
    const summary = (await service.findHonorSummary({ keyword: player.uid! })).items.find(
      (r) => r.id === player.id
    );
    assert.ok(summary);
    const previous = summaries.get(player.id)!;
    const added = oldPolicy ? expected[player.uid!].length : 0;
    assert.equal(Math.round((summary.totalScore - previous.totalScore) * 100), added * 100);
    assert.equal(
      Math.round((summary.personalAwardScore - previous.personalAwardScore) * 100),
      added * 100
    );
    assert.equal(summary.awardCount, previous.awardCount);
    assert.equal(summary.teamHonorScore, previous.teamHonorScore);
    assert.equal(summary.achievementScore, previous.achievementScore);
    const detail = await service.findOne(player.id);
    const esm = detail.personalHonors.filter((r) => r.edition.award.code === code);
    assert.equal(esm.length, expected[player.uid!].length);
    assert.ok(
      esm.every(
        (r) =>
          r.isScoring &&
          r.rank === null &&
          r.placement === '入选' &&
          r.edition.award.scopeType === 'MEDIA'
      )
    );
    const scoreDetails = Object.values(summary.scoreDetails)
      .flat()
      .filter((d) => d.competitionName === award.shortName);
    assert.equal(scoreDetails.length, esm.length);
    assert.ok(scoreDetails.every((d) => d.score === 1));
    const list = (await service.findHonorListSummary({ keyword: player.uid! })).items.find(
      (r) => r.id === player.id
    );
    assert.ok(list);
    assert.equal(list.totalScore, summary.totalScore);
    if (['354', '41043865', '65025628', '2004697'].includes(player.uid!))
      assert.match(list.cells.continentalAward.text, /ESM/);
    if (['41011442', '108658'].includes(player.uid!))
      assert.doesNotMatch(list.cells.continentalAward.text, /ESM/);
    const cache = { awardCount: summary.awardCount, honorScore: summary.awardScore };
    if (
      !verifyOnly &&
      (player.awardCount !== cache.awardCount || player.honorScore !== cache.honorScore)
    )
      await prisma.player.update({ where: { id: player.id }, data: cache });
    const saved = await prisma.player.findUniqueOrThrow({
      where: { id: player.id },
      include: snapshotInclude
    });
    assert.equal(saved.awardCount, cache.awardCount);
    assert.equal(saved.honorScore, cache.honorScore);
    assert.equal(saved.topAwardCount, player.topAwardCount);
    const normalizedRecipients = saved.awardRecipients.map((r) => {
      const original = player.awardRecipients.find((old) => old.id === r.id)!;
      if (records.some((esm) => esm.id === r.id))
        return { ...r, remark: original.remark, updatedAt: original.updatedAt };
      return r;
    });
    assert.deepEqual(
      {
        ...saved,
        awardRecipients: normalizedRecipients,
        awardCount: player.awardCount,
        honorScore: player.honorScore,
        updatedAt: player.updatedAt
      },
      player,
      '不得修改PA、经历、其他奖项、团队荣誉、成就或评定'
    );
    report.push({
      name: player.chineseName,
      selections: esm.length,
      added,
      total: summary.totalScore,
      pa: saved.pa
    });
  }
  const afterRecords = await prisma.awardRecipient.findMany({
    where: { edition: { awardId: award.id } },
    orderBy: { id: 'asc' }
  });
  assert.deepEqual(
    afterRecords.map((r) => r.id),
    records.map((r) => r.id)
  );
  console.log(JSON.stringify({ policy: 'ESM每次入选1分', report }));
}

void runSeed(prisma, main);
