import assert from 'node:assert/strict';
import {
  CompetitionStandingPlacement as Placement,
  PlayerTeamHonorSourceType,
  PlayerTeamHonorStatus
} from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbb00a8knm1sblarzr6';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
const wiki = 'https://en.wikipedia.org/wiki/Darko_Pan%C4%8Dev';
type Seed = {
  uid: string;
  team: string;
  code: string;
  period: string;
  placement: Placement;
  evidence: string;
};
const seeds: Seed[] = [
  ...(
    [
      ['YUGOSLAV_FIRST_LEAGUE', '1989-90', Placement.CHAMPION, '本人联赛32场25球'],
      ['YUGOSLAV_FIRST_LEAGUE', '1990-91', Placement.CHAMPION, '本人联赛32场34球'],
      [
        'YUGOSLAV_FIRST_LEAGUE',
        '1991-92',
        Placement.CHAMPION,
        '本人联赛25球并获该届最佳射手；出场次数来源有差异，不影响参赛归属'
      ],
      ['YUGOSLAV_CUP', '1989-90', Placement.CHAMPION, '本人该届杯赛8场8球'],
      [
        'UEFA_CHAMPIONS_LEAGUE',
        '1990-91',
        Placement.CHAMPION,
        '本人该届9场5球，决赛点球大战罚入制胜点球；https://www.uefa.com/news-media/news/01ee-0f862c12c49a-25efd41f45e7-1000--macedonian-pride-in-pancev/'
      ],
      [
        'EUROPEAN_SOUTH_AMERICAN_CUP',
        '1991',
        Placement.CHAMPION,
        '决赛首发并打入1球，红星3-0科洛科洛；https://www.uefa.com/news-media/news/01ee-0f862c12c49a-25efd41f45e7-1000--macedonian-pride-in-pancev/'
      ],
      ['YUGOSLAV_CUP', '1990-91', Placement.RUNNER_UP, '本人该届杯赛7场6球'],
      ['YUGOSLAV_CUP', '1991-92', Placement.RUNNER_UP, '本人该届杯赛9场4球'],
      [
        'UEFA_SUPER_CUP',
        '1991',
        Placement.RUNNER_UP,
        '1991-11-19对曼联首发9号中锋，红星0-1告负；https://en.wikipedia.org/wiki/1991_European_Super_Cup'
      ]
    ] as const
  ).map(([code, period, placement, evidence]) => ({
    uid: '1955',
    team: '贝尔格莱德红星',
    code,
    period,
    placement,
    evidence
  })),
  {
    uid: '1135',
    team: '国际米兰',
    code: 'ITALY_SERIE_A',
    period: '1992-93',
    placement: Placement.RUNNER_UP,
    evidence: '本人联赛12场1球，绑定租借莱比锡前的第一次国米经历'
  }
];
const snapshotInclude = {
  careers: { orderBy: { id: 'asc' as const } },
  nationalities: { orderBy: { countryId: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  assert.equal(seeds.length, 10);
  assert.deepEqual(
    [Placement.CHAMPION, Placement.RUNNER_UP, Placement.THIRD_PLACE].map(
      (placement) => seeds.filter((row) => row.placement === placement).length
    ),
    [6, 4, 0]
  );
  const before = await prisma.player.findUniqueOrThrow({
    where: { id: playerId },
    include: snapshotInclude
  });
  assert.equal(before.uid, '2010289');
  assert.equal(before.chineseName, '达尔科·潘采夫');
  const standingIds = await prisma.$transaction(
    async (tx) => {
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({ where: { id: playerId }, include: snapshotInclude }),
        before
      );
      const existing = await tx.playerTeamHonor.findMany({ where: { playerId } });
      const prepared = [];
      for (const seed of seeds) {
        const label = `${seed.team}/${seed.code}/${seed.period}`;
        const matches = await tx.competitionStanding.findMany({
          where: {
            placement: seed.placement,
            club: { uid: seed.uid, name: seed.team },
            countryId: null,
            edition: {
              competition: { code: seed.code },
              ...(seed.period.includes('-')
                ? { season: seed.period }
                : { year: Number(seed.period) })
            }
          },
          include: { edition: { include: { competition: true } } }
        });
        assert.equal(matches.length, 1, `${label}须唯一匹配已有名次`);
        const standing = matches[0];
        assert.equal(standing.edition.competition.includeInStats, true);
        const careers = before.careers.filter((career) => {
          if (
            career.careerType !== 'CLUB' ||
            career.clubId !== standing.clubId ||
            !career.startSeason ||
            !career.endSeason
          )
            return false;
          return seed.period.includes('-')
            ? seed.period >= career.startSeason && seed.period <= career.endSeason
            : Number(seed.period) >= career.startYear! && Number(seed.period) <= career.endYear!;
        });
        assert.equal(careers.length, 1, `${label}须唯一匹配效力段`);
        const data = {
          playerId,
          standingId: standing.id,
          careerId: careers[0].id,
          sourceType: PlayerTeamHonorSourceType.IMPORT,
          status: PlayerTeamHonorStatus.CONFIRMED,
          isScoring: true,
          remark: `用户确认6冠4亚，按本人参赛归属。${seed.evidence}。${wiki}`
        };
        const saved = existing.find((row) => row.standingId === standing.id);
        if (saved) {
          assert.equal(saved.careerId, data.careerId, label);
          assert.equal(saved.status, data.status, label);
          assert.equal(saved.isScoring, true, label);
        }
        if (verifyOnly) assert.ok(saved, `${label}缺失`);
        prepared.push({ standing, saved, data });
      }
      const ids = prepared.map((row) => row.standing.id);
      assert.equal(new Set(ids).size, 10);
      assert.ok(
        existing.every((row) => ids.includes(row.standingId)),
        '存在清单外荣誉，停止'
      );
      let created = 0;
      if (!validateOnly && !verifyOnly)
        for (const row of prepared) {
          if (row.saved) continue;
          await tx.playerTeamHonor.create({ data: row.data });
          created += 1;
        }
      const after = await tx.playerTeamHonor.findMany({ where: { playerId } });
      assert.equal(after.length, existing.length + created);
      for (const row of existing)
        assert.deepEqual(
          after.find((item) => item.id === row.id),
          row
        );
      if (!validateOnly) assert.equal(after.length, 10);
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({ where: { id: playerId }, include: snapshotInclude }),
        before
      );
      for (const row of prepared)
        assert.deepEqual(
          await tx.competitionStanding.findUniqueOrThrow({
            where: { id: row.standing.id },
            include: { edition: { include: { competition: true } } }
          }),
          row.standing
        );
      console.log(
        `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过，新增${created}条。`
      );
      return ids;
    },
    { timeout: 30000 }
  );
  if (validateOnly) return;
  const service = new PlayersService(prisma);
  const detail = await service.findOne(playerId);
  const summary = (await service.findHonorSummary({ keyword: before.uid })).items.find(
    (row) => row.id === playerId
  );
  const list = (await service.findHonorListSummary({ keyword: before.uid })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(summary && list);
  assert.equal(detail.teamHonors.length, 10);
  assert.equal(summary.teamHonorCount, 10);
  assert.equal(list.teamHonorCount, 10);
  assert.equal(summary.teamHonorScore, list.teamHonorScore);
  assert.equal(detail.honorScore, summary.totalScore);
  assert.equal(detail.pa, before.pa);
  assert.ok(
    detail.teamHonors.every(
      (row) => standingIds.includes(row.standingId) && row.careerId && row.isScoring
    )
  );
  const breakdown = Object.entries(summary.scoreDetails)
    .filter(([key]) => key.endsWith('Trophy'))
    .flatMap(([, rows]) => rows);
  assert.equal(breakdown.length, 10);
  assert.ok(breakdown.every((row) => row.score > 0));
  assert.deepEqual(
    [Placement.CHAMPION, Placement.RUNNER_UP, Placement.THIRD_PLACE].map(
      (placement) => detail.teamHonors.filter((row) => row.standing.placement === placement).length
    ),
    [6, 4, 0]
  );
  if (verifyOnly) assert.equal(before.honorScore, summary.totalScore, '持久化荣誉分须一致');
  else if (before.honorScore !== summary.totalScore)
    await prisma.player.update({
      where: { id: playerId },
      data: { honorScore: summary.totalScore }
    });
  const saved = await prisma.player.findUniqueOrThrow({
    where: { id: playerId },
    include: snapshotInclude
  });
  assert.deepEqual(
    { ...saved, honorScore: before.honorScore, updatedAt: before.updatedAt },
    before,
    '除荣誉分缓存外不改球员资料及其他关联'
  );
  console.log(
    JSON.stringify(
      {
        count: detail.teamHonors.length,
        teamHonorScore: summary.teamHonorScore,
        personalAwardScore: summary.personalAwardScore,
        achievementScore: summary.achievementScore,
        totalScore: summary.totalScore,
        pa: detail.pa,
        breakdown: breakdown.map((row) => ({
          team: row.sourceName,
          competition: row.competitionName,
          period: row.label,
          placement: row.placementLabel,
          score: row.score
        }))
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
