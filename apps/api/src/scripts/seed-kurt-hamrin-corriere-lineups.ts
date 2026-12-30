import assert from 'node:assert/strict';
import {
  AwardScopeType,
  AwardTargetType,
  LifecycleStatus,
  type AwardEdition
} from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hdr00cmknm1eumjhnrt';
const code = 'CORRIERE_DELLO_SPORT_SERIE_A_TEAM_OF_THE_YEAR';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const records = [
  { season: '1957-58', year: 1958, date: '1958-05-28', issue: 126, page: 3, points: '241' },
  { season: '1958-59', year: 1959, date: '1959-06-10', issue: 135, page: 5, points: '226.5' },
  { season: '1959-60', year: 1960, date: '1960-06-08', issue: 136, page: 4, points: '260.5' },
  { season: '1961-62', year: 1962, date: '1962-04-19', issue: 93, page: 7, points: '66' },
  { season: '1963-64', year: 1964, date: '1964-06-03', issue: 130, page: 3, points: '218' },
  { season: '1965-66', year: 1966, date: '1966-05-24', issue: 119, page: 2, points: null }
].map((row) => ({
  ...row,
  clubUid: row.year === 1958 ? '1154' : '1129',
  clubName: row.year === 1958 ? '帕多瓦' : '佛罗伦萨',
  url: `http://dlib.coninet.it/view_foto_inside.php?tipo=o&id=0040_${row.year}_${row.issue}_${String(row.page).padStart(4, '0')}`
}));
const awardData = {
  level: '阵容奖项',
  code,
  name: '《罗马体育报》意甲年度最佳阵容',
  englishName: 'Corriere dello Sport Serie A Team of the Year',
  shortName: '罗马体育报意甲年度阵容',
  externalUrl: 'https://en.wikipedia.org/wiki/Kurt_Hamrin#Honours',
  targetType: AwardTargetType.PLAYER,
  scopeType: AwardScopeType.MEDIA,
  category: '附加分',
  lifecycleStatus: LifecycleStatus.DISCONTINUED,
  sortOrder: 11125,
  enabled: true,
  description:
    '按《Corriere dello Sport》赛季结束时的分位置评分/评选榜首整理的历史媒体阵容记录；人物资料通称意甲年度最佳阵容，原表部分年份另含多面手分类，不宣称为AIC或意甲官方颁发的十一人奖项。与《Guerin Sportivo》阵容独立。2026-12-17用户确认按媒体附加奖每次入选1分，不乘国内质量系数、不计顶级奖项数。',
  dataComplete: false,
  dataUpdatedAt: new Date('2026-12-17T00:00:00.000Z'),
  dataRemark:
    '已逐页核实哈姆林1958、1959、1960、1962、1964、1966六期原刊的右边锋第一记录，实际赛季1957-58、1958-59、1959-60、1961-62、1963-64、1965-66。1958归帕多瓦，其余归佛罗伦萨。仅录本人的六次，不表示各届或历届获奖名单完整；创停办年份未确认，历史项目按停办归档。'
};
const snapshotInclude = {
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
    include: snapshotInclude
  });
  assert.equal(baseline.uid, '93026448');
  assert.equal(baseline.englishName, 'Kurt Hamrin');
  await prisma.$transaction(
    async (tx) => {
      const awardsBefore = await tx.award.findMany({ orderBy: { id: 'asc' } });
      const editionsBefore = await tx.awardEdition.findMany({ orderBy: { id: 'asc' } });
      const recipientsBefore = await tx.awardRecipient.findMany({ orderBy: { id: 'asc' } });
      const rulesBefore = await tx.awardRule.findMany({ orderBy: { id: 'asc' } });
      const rule = rulesBefore.find((row) => row.code === 'MEDIA_EXTRA_WHITELIST_SELECTED');
      assert.ok(rule?.enabled && !rule.topAward);
      assert.equal(rule.scopeType, AwardScopeType.MEDIA);
      assert.equal(rule.category, '附加分');
      assert.equal(rule.baseScore * rule.coefficient, 1);
      assert.equal(rule.rank, null);
      assert.equal(rule.placement, null);
      const prepared = [];
      for (const record of records) {
        const clubs = await tx.club.findMany({
          where: { uid: record.clubUid, name: record.clubName }
        });
        assert.equal(clubs.length, 1);
        const careers = baseline.careers.filter(
          (career) =>
            career.careerType === 'CLUB' &&
            career.startSeason &&
            career.endSeason &&
            record.season >= career.startSeason &&
            record.season <= career.endSeason
        );
        assert.equal(careers.length, 1, `${record.season}须唯一匹配已核实经历`);
        assert.equal(careers[0].clubId, clubs[0].id, `${record.season}球队与原刊不符`);
        prepared.push(record);
      }
      let createdAwards = 0;
      let createdRecipients = 0;
      let award = awardsBefore.find((row) => row.code === code);
      if (!award) {
        assert.ok(
          !awardsBefore.some(
            (row) => row.name === awardData.name || row.englishName === awardData.englishName
          ),
          '发现同名本体，停止重复创建'
        );
        if (verifyOnly) assert.fail('缺少罗马体育报奖项本体');
        if (!validateOnly) {
          award = await tx.award.create({ data: awardData });
          createdAwards += 1;
        }
      }
      if (award) {
        assert.equal(award.scopeType, awardData.scopeType);
        assert.equal(award.category, awardData.category);
        assert.equal(award.targetType, awardData.targetType);
        assert.equal(award.enabled, true);
        assert.equal(award.competitionId, null, '媒体附加奖不得套用赛事质量系数');
        assert.equal(award.countryId, null);
        assert.equal(award.confederationId, null);
        for (const record of prepared) {
          const matches: AwardEdition[] = await tx.awardEdition.findMany({
            where: {
              awardId: award.id,
              OR: [{ year: record.year }, { season: record.season }, { name: record.season }]
            }
          });
          assert.ok(matches.length <= 1, `${record.season}不得重复届次`);
          let edition = matches[0];
          const evidence = `原刊${record.date}第${record.issue}期第${record.page}页，赛季位置榜ALI DESTRE第一：Hamrin (${record.clubName})${record.points ? `，原表${record.points}分` : ''}；原报评分不是本系统分值。对应${record.season}赛季，通行来源年份${record.year}。`;
          if (!edition && verifyOnly) assert.fail(`${record.season}缺少奖项届次`);
          if (!edition && !validateOnly)
            edition = await tx.awardEdition.create({
              data: {
                awardId: award.id,
                name: record.season,
                year: record.year,
                season: record.season,
                competitionEditionId: null,
                externalUrl: record.url,
                remark: `${evidence}仅补哈姆林，不表示本届名单完整。`
              }
            });
          if (!edition) continue;
          assert.equal(edition.year, record.year);
          assert.equal(edition.season, record.season);
          assert.equal(edition.competitionEditionId, null);
          const saved = await tx.awardRecipient.findUnique({
            where: {
              editionId_targetType_playerId: {
                editionId: edition.id,
                targetType: AwardTargetType.PLAYER,
                playerId
              }
            }
          });
          if (saved) {
            assert.equal(saved.rank, null);
            assert.equal(saved.placement, '入选');
            assert.equal(saved.clubId, null);
            assert.equal(saved.countryId, null);
          } else if (verifyOnly) assert.fail(`${record.season}缺少本人入选`);
          else if (!validateOnly) {
            await tx.awardRecipient.create({
              data: {
                editionId: edition.id,
                targetType: AwardTargetType.PLAYER,
                playerId,
                rank: null,
                placement: '入选',
                externalUrl: record.url,
                remark: `2026-12-17用户确认录入六次媒体阵容，每次1分。${evidence}按赛季归${record.clubName}经历，不按转会自然年猜测球队；不是《Guerin Sportivo》或AIC阵容，不宣称颁发独立官方奖杯。`
              }
            });
            createdRecipients += 1;
          }
        }
      }
      const afterAwards = await tx.award.findMany({ orderBy: { id: 'asc' } });
      const afterEditions = await tx.awardEdition.findMany({ orderBy: { id: 'asc' } });
      const afterRecipients = await tx.awardRecipient.findMany({ orderBy: { id: 'asc' } });
      for (const [before, after] of [
        [awardsBefore, afterAwards],
        [editionsBefore, afterEditions],
        [recipientsBefore, afterRecipients]
      ] as const)
        for (const row of before)
          assert.deepEqual(
            after.find((item) => item.id === row.id),
            row,
            '保留既有人工数据'
          );
      assert.equal(afterAwards.length, awardsBefore.length + createdAwards);
      assert.equal(afterRecipients.length, recipientsBefore.length + createdRecipients);
      assert.deepEqual(await tx.awardRule.findMany({ orderBy: { id: 'asc' } }), rulesBefore);
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({ where: { id: playerId }, include: snapshotInclude }),
        baseline,
        '不改变基本资料、经历、奖杯、成就和PA'
      );
      console.log(
        `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：新增${createdAwards}个本体、${createdRecipients}条入选。`
      );
    },
    { timeout: 30000 }
  );
  if (validateOnly) return;
  const service = new PlayersService(prisma);
  const detail = await service.findOne(playerId);
  const summary = (await service.findHonorSummary({ keyword: 'Kurt Hamrin' })).items.find(
    (row) => row.id === playerId
  );
  const list = (await service.findHonorListSummary({ keyword: 'Kurt Hamrin' })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(summary && list);
  const recipients = detail.personalHonors.filter((row) => row.edition.award.code === code);
  assert.equal(recipients.length, 6);
  assert.equal(detail.personalHonors.length, 10);
  assert.equal(summary.awardCount, 10);
  assert.equal(summary.personalAwardScore, 13);
  assert.equal(summary.teamHonorScore, 86.9);
  assert.equal(summary.totalScore, 99.9);
  assert.equal(summary.scores.mediaAward, 6);
  assert.equal(list.totalScore, 99.9);
  assert.equal(detail.honorScore, 99.9);
  assert.equal(detail.pa, baseline.pa);
  const media = summary.scoreDetails.mediaAward.filter(
    (row) => row.competitionName === awardData.shortName
  );
  assert.equal(media.length, 6);
  for (const record of records) {
    const recipient = recipients.find((row) => row.edition.season === record.season);
    assert.ok(recipient?.isScoring);
    assert.equal(recipient.rank, null);
    assert.equal(recipient.placement, '入选');
    assert.equal(recipient.edition.year, record.year);
    const scores = media.filter((row) => row.label === record.season);
    assert.equal(scores.length, 1);
    assert.equal(scores[0].score, 1);
  }
  // 国内联赛栏已有计分最佳射手时，清单沿用普通奖优先；详情与计分仍保留六次媒体阵容。
  assert.ok(!list.cells.domesticLeagueAward.text.includes(awardData.shortName));
  assert.ok(list.cells.domesticLeagueAward.text.includes('最佳射手'));
  if (!verifyOnly)
    await prisma.player.update({
      where: { id: playerId },
      data: { awardCount: summary.awardCount, honorScore: summary.awardScore }
    });
  const saved = await prisma.player.findUniqueOrThrow({
    where: { id: playerId },
    include: snapshotInclude
  });
  assert.equal(saved.awardCount, 10);
  assert.equal(saved.honorScore, 13);
  assert.deepEqual(
    {
      ...saved,
      awardCount: baseline.awardCount,
      honorScore: baseline.honorScore,
      updatedAt: baseline.updatedAt
    },
    baseline
  );
  console.log(
    JSON.stringify({
      records: records.map((row) => ({ season: row.season, club: row.clubName, score: 1 })),
      awardCount: summary.awardCount,
      personalAwardScore: summary.personalAwardScore,
      teamHonorScore: summary.teamHonorScore,
      totalScore: summary.totalScore,
      pa: saved.pa
    })
  );
}

void runSeed(prisma, main);
