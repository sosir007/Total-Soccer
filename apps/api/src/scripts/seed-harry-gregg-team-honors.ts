import assert from 'node:assert/strict';
import { PlayerTeamHonorSourceType, PlayerTeamHonorStatus } from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hb900a6knm1aez0c0gv';
const keyword = 'Harry Gregg';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const source =
  'https://www.mufcinfo.com/manupag/a-z_player_archive/a-z_player_archive_pages/gregg_harry.html';
const seeds = [
  {
    id: 'cmtmq7axd00zdknjtp3hptpw0',
    code: 'ENGLAND_FA_CUP',
    season: '1957-58',
    evidence:
      '当届8场，1958-05-03决赛0-2博尔顿首发；北爱尔兰足协明确记其获得亚军奖牌。https://www.irishfa.com/news/2020/may/ni-hall-of-fame-harry-gregg'
  },
  {
    id: 'cmtiij34g00u1kn21pr66b92a',
    code: 'ENGLAND_FIRST_DIVISION',
    season: '1958-59',
    evidence: '当季联赛41场，关联曼联全国顶级联赛亚军，非现代英超。'
  },
  {
    id: 'cmtiij39d00xxkn21n53leyfr',
    code: 'ENGLAND_FIRST_DIVISION',
    season: '1963-64',
    evidence: '当季联赛25场，关联曼联全国顶级联赛亚军，非现代英超。'
  }
];

async function main() {
  const service = new PlayersService(prisma);
  await prisma.$transaction(async (tx) => {
    const snapshot = () =>
      tx.player.findUniqueOrThrow({
        where: { id: playerId },
        include: {
          careers: { orderBy: { id: 'asc' } },
          awardRecipients: { orderBy: { id: 'asc' } },
          honors: { orderBy: { id: 'asc' } },
          paEvaluation: true,
          paAdjustmentEntries: { orderBy: { id: 'asc' } }
        }
      });
    const before = await snapshot();
    assert.equal(before.uid, '41000550');
    assert.equal(before.chineseName, '哈里·格雷格');
    assert.equal(before.englishName, keyword);
    const existing = await tx.playerTeamHonor.findMany({ where: { playerId } });
    assert.ok(
      existing.every((row) => seeds.some((seed) => seed.id === row.standingId)),
      '发现清单外荣誉，停止，不覆盖人工录入'
    );
    const query = {
      where: { id: { in: seeds.map((seed) => seed.id) } },
      include: { club: true, edition: { include: { competition: true } } },
      orderBy: { id: 'asc' as const }
    };
    const standings = await tx.competitionStanding.findMany(query);
    assert.equal(standings.length, 3);
    let created = 0;
    for (const seed of seeds) {
      const standing = standings.find((row) => row.id === seed.id)!;
      assert.equal(standing.placement, 'RUNNER_UP');
      assert.equal(standing.club?.uid, '680');
      assert.equal(standing.club?.name, '曼彻斯特联');
      assert.equal(standing.countryId, null);
      assert.equal(standing.edition.season, seed.season);
      assert.equal(standing.edition.competition.code, seed.code);
      assert.equal(standing.edition.competition.includeInStats, true);
      const careers = before.careers.filter(
        (row) => row.careerType === 'CLUB' && row.clubId === standing.clubId
      );
      assert.equal(careers.length, 1);
      const career = careers[0];
      assert.ok(seed.season >= career.startSeason! && seed.season <= career.endSeason!);
      const data = {
        playerId,
        standingId: seed.id,
        careerId: career.id,
        status: PlayerTeamHonorStatus.CONFIRMED,
        sourceType: PlayerTeamHonorSourceType.IMPORT,
        isScoring: true,
        remark: `2026-12-10用户确认仅录三条曼联亚军，采用足协无俱乐部冠军荣誉口径，明确排除1962-63足总杯冠军；其他冠军、四强及国家队候选本次不录，不改其他球员的归属规则。${seed.evidence}逐季出场来源：${source}`
      };
      const matches = existing.filter((row) => row.standingId === seed.id);
      assert.ok(matches.length <= 1, '不得重复录入');
      if (matches[0]) {
        for (const [key, value] of Object.entries(data))
          assert.equal(matches[0][key as keyof (typeof matches)[0]], value, '保留人工荣誉');
      } else if (verifyOnly) assert.fail(`缺少${seed.season}荣誉`);
      else if (!validateOnly) {
        await tx.playerTeamHonor.create({ data });
        created += 1;
      }
    }
    const after = await tx.playerTeamHonor.findMany({ where: { playerId } });
    assert.equal(after.length, existing.length + created);
    for (const row of existing)
      assert.deepEqual(
        after.find((item) => item.id === row.id),
        row
      );
    if (!validateOnly) assert.equal(after.length, 3);
    assert.deepEqual(await snapshot(), before, '不得修改经历、基本资料、PA、奖项及成就');
    assert.deepEqual(await tx.competitionStanding.findMany(query), standings, '不得修改赛事名次');
    console.log(
      `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过，新增${created}条亚军。`
    );
  });
  if (validateOnly) return;
  const detail = await service.findOne(playerId);
  const summaryRows = (await service.findHonorSummary({ keyword })).items;
  const listRows = (await service.findHonorListSummary({ keyword })).items;
  assert.equal(summaryRows.length, 1);
  assert.equal(listRows.length, 1);
  const summary = summaryRows[0];
  assert.equal(detail.teamHonors.length, 3);
  assert.equal(summary.teamHonorCount, 3);
  assert.equal(listRows[0].teamHonorCount, 3);
  assert.equal(summary.teamHonorScore, listRows[0].teamHonorScore);
  assert.equal(detail.honorScore, summary.totalScore);
  assert.ok(summary.teamHonorScore > 0);
  const details = Object.values(summary.scoreDetails).flat();
  const teamDetails = details.filter((row) => seeds.some((seed) => seed.season === row.label));
  assert.equal(teamDetails.length, 3);
  assert.ok(teamDetails.every((row) => row.sourceName === '曼彻斯特联' && row.score > 0));
  console.log(
    JSON.stringify(
      {
        teamHonorCount: summary.teamHonorCount,
        teamHonorScore: summary.teamHonorScore,
        totalScore: summary.totalScore,
        pa: detail.pa,
        details: teamDetails
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
