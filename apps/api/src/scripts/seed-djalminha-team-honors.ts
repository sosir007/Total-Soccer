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
const playerId = 'cmqf03hbj00agknm1wiuzq21r';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
const wiki = 'https://en.wikipedia.org/wiki/Djalminha';
type Seed = {
  uid: string;
  code: string;
  year: number;
  period: string;
  placement: Placement;
  evidence: string;
  country?: boolean;
};
const seeds: Seed[] = [
  {
    uid: '322',
    code: 'CAMPEONATO_CARIOCA',
    year: 1991,
    period: '1991',
    placement: Placement.CHAMPION,
    evidence:
      'Flaestatistica比赛名单确认本人参加1991里约州锦标赛：1991-12-02对坎普格兰德首发，1991-11-18对圣克里斯托旺替补登场。两场分别属于该届Taça Rio阶段，不额外重复录入阶段冠军。https://flaestatistica.com.br/jogos/flamengo-campo-grande-02-12-1991 ；https://flaestatistica.com.br/jogos/flamengo-sao-cristovao-18-11-1991 ；整届冠军：https://www.rsssf.org/tablesr/rio91.html'
  },
  {
    uid: '322',
    code: 'BRAZIL_CUP',
    year: 1990,
    period: '1990',
    placement: Placement.CHAMPION,
    evidence: '本人荣誉表及逐季统计，本届7场1球。'
  },
  {
    uid: '322',
    code: 'BRAZIL_SERIE_A',
    year: 1992,
    period: '1992',
    placement: Placement.CHAMPION,
    evidence: '本人荣誉表及逐季统计，本季联赛7场。'
  },
  {
    uid: '325',
    code: 'BRAZIL_SERIE_A',
    year: 1994,
    period: '1994',
    placement: Placement.THIRD_PLACE,
    evidence:
      '本季联赛3场3球，租借清水前已参赛；球队最终第三名。https://en.wikipedia.org/wiki/1994_Campeonato_Brasileiro_S%C3%A9rie_A'
  },
  {
    uid: '329',
    code: 'CAMPEONATO_PAULISTA',
    year: 1996,
    period: '1996',
    placement: Placement.CHAMPION,
    evidence: '帕尔梅拉斯官方人物档案列明冠军；https://www.palmeiras.com.br/craques/djalminha/'
  },
  {
    uid: '329',
    code: 'BRAZIL_CUP',
    year: 1996,
    period: '1996',
    placement: Placement.RUNNER_UP,
    evidence: '本人荣誉表及逐季统计，本届7场5球。'
  },
  {
    uid: '1705',
    code: 'SPAIN_LA_LIGA',
    year: 2000,
    period: '1999-00',
    placement: Placement.CHAMPION,
    evidence: '本人荣誉表及逐季统计，本季联赛31场10球。'
  },
  {
    uid: '1705',
    code: 'SPAIN_SUPER_CUP',
    year: 2000,
    period: '2000',
    placement: Placement.CHAMPION,
    evidence: '本人荣誉表列明2000西班牙超级杯冠军。'
  },
  {
    uid: '1705',
    code: 'SPAIN_COPA_DEL_REY',
    year: 2002,
    period: '2001-02',
    placement: Placement.CHAMPION,
    evidence: '本人荣誉表及逐季统计，本届杯赛6场。'
  },
  {
    uid: '1705',
    code: 'SPAIN_SUPER_CUP',
    year: 2002,
    period: '2002',
    placement: Placement.CHAMPION,
    evidence:
      '首回合2002-08-18第79分钟替补出场，属于租借前拉科第一段；https://en.wikipedia.org/wiki/2002_Supercopa_de_Espa%C3%B1a'
  },
  {
    uid: '1705',
    code: 'SPAIN_LA_LIGA',
    year: 2001,
    period: '2000-01',
    placement: Placement.RUNNER_UP,
    evidence:
      '本季联赛21场9球，球队最终第二名。https://en.wikipedia.org/wiki/2000%E2%80%9301_La_Liga'
  },
  {
    uid: '1705',
    code: 'SPAIN_LA_LIGA',
    year: 2002,
    period: '2001-02',
    placement: Placement.RUNNER_UP,
    evidence:
      '本季联赛18场1球，球队最终第二名。https://en.wikipedia.org/wiki/2001%E2%80%9302_La_Liga'
  },
  {
    uid: '1705',
    code: 'SPAIN_LA_LIGA',
    year: 2004,
    period: '2003-04',
    placement: Placement.THIRD_PLACE,
    evidence:
      '租借回归后本季联赛11场2球，球队最终第三名，绑定拉科第二段。https://en.wikipedia.org/wiki/2003%E2%80%9304_La_Liga'
  },
  {
    uid: '152',
    code: 'AUSTRIA_BUNDESLIGA',
    year: 2003,
    period: '2002-03',
    placement: Placement.CHAMPION,
    evidence: '本人荣誉表及逐季统计，本季联赛10场2球；奥地利杯0场不录。'
  },
  {
    uid: '1651',
    country: true,
    code: 'COPA_AMERICA',
    year: 1997,
    period: '1997',
    placement: Placement.CHAMPION,
    evidence: '巴西正式参赛名单13号，比赛记录包括对哥斯达黎加、墨西哥和秘鲁。'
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

function seasonStart(season: string) {
  assert.match(season, /^\d{4}(?:-\d{2}(?:\d{2})?)?$/);
  return Number(season.slice(0, 4));
}

async function main() {
  assert.equal(seeds.length, 15);
  assert.deepEqual(
    [Placement.CHAMPION, Placement.RUNNER_UP, Placement.THIRD_PLACE].map(
      (placement) => seeds.filter((row) => row.placement === placement).length
    ),
    [10, 3, 2]
  );
  const before = await prisma.player.findUniqueOrThrow({
    where: { id: playerId },
    include: snapshotInclude
  });
  assert.equal(before.uid, '7749188');
  assert.ok(before.chineseName.includes('德贾明哈'));
  const standingIds = await prisma.$transaction(
    async (tx) => {
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({
          where: { id: playerId },
          include: snapshotInclude
        }),
        before
      );
      const existing = await tx.playerTeamHonor.findMany({ where: { playerId } });
      const prepared = [];
      for (const seed of seeds) {
        const label = `${seed.uid}/${seed.code}/${seed.period}`;
        const matches = await tx.competitionStanding.findMany({
          where: {
            placement: seed.placement,
            ...(seed.country
              ? { country: { uid: seed.uid }, clubId: null }
              : { club: { uid: seed.uid }, countryId: null }),
            edition: { year: seed.year, competition: { code: seed.code } }
          },
          include: { edition: { include: { competition: true } } }
        });
        assert.equal(matches.length, 1, `${label}须唯一匹配已有名次`);
        const standing = matches[0];
        assert.equal(standing.edition.competition.includeInStats, true);
        if (seed.period.includes('-')) {
          assert.ok(standing.edition.season, label);
          assert.equal(seasonStart(standing.edition.season), seasonStart(seed.period), label);
        }
        const careers = before.careers.filter((career) => {
          if (seed.country)
            return (
              career.careerType === 'COUNTRY' &&
              career.nationalTeamLevel === 'SENIOR' &&
              career.countryId === standing.countryId &&
              seed.year >= career.startYear! &&
              seed.year <= career.endYear!
            );
          if (
            career.careerType !== 'CLUB' ||
            career.clubId !== standing.clubId ||
            !career.startSeason ||
            !career.endSeason
          )
            return false;
          if (!seed.period.includes('-'))
            return seed.year >= career.startYear! && seed.year <= career.endYear!;
          const start = seasonStart(seed.period);
          return start >= seasonStart(career.startSeason) && start <= seasonStart(career.endSeason);
        });
        assert.equal(careers.length, 1, `${label}须唯一匹配效力段`);
        const data = {
          playerId,
          standingId: standing.id,
          careerId: careers[0].id,
          sourceType: PlayerTeamHonorSourceType.IMPORT,
          status: PlayerTeamHonorStatus.CONFIRMED,
          isScoring: true,
          remark: `用户确认奖杯清单；俱乐部按本人参赛口径。${seed.evidence} ${wiki}`
        };
        const saved = existing.find((row) => row.standingId === standing.id);
        if (saved) {
          assert.equal(saved.careerId, data.careerId, label);
          assert.equal(saved.status, data.status, label);
          assert.equal(saved.isScoring, true, label);
        }
        if (verifyOnly) assert.ok(saved, `${label}缺失`);
        prepared.push({ standing, data, saved });
      }
      const ids = prepared.map((row) => row.standing.id);
      assert.equal(new Set(ids).size, seeds.length);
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
      if (!validateOnly) assert.equal(after.length, seeds.length);
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({
          where: { id: playerId },
          include: snapshotInclude
        }),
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
  assert.equal(detail.teamHonors.length, seeds.length);
  assert.equal(summary.teamHonorCount, seeds.length);
  assert.equal(list.teamHonorCount, seeds.length);
  assert.equal(summary.teamHonorScore, list.teamHonorScore);
  assert.equal(summary.teamHonorScore, 44.79);
  assert.equal(summary.totalScore, 50.04);
  assert.equal(summary.personalAwardScore, 5.25);
  assert.equal(summary.achievementScore, 0);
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
  assert.equal(breakdown.length, seeds.length);
  assert.ok(breakdown.every((row) => row.score > 0));
  assert.deepEqual(
    [Placement.CHAMPION, Placement.RUNNER_UP, Placement.THIRD_PLACE].map(
      (placement) => detail.teamHonors.filter((row) => row.standing.placement === placement).length
    ),
    [10, 3, 2]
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
