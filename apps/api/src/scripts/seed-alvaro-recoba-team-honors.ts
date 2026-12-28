import assert from 'node:assert/strict';
import {
  CompetitionStandingPlacement as Placement,
  PlayerTeamHonorSourceType,
  PlayerTeamHonorStatus,
  type Prisma
} from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbw00auknm1ki0zu4wv';
const keyword = '707710';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));

const seeds = [
  {
    uid: '1135',
    name: '国际米兰',
    code: 'UEFA_EUROPA_LEAGUE',
    period: '1997-98',
    placement: 'CHAMPION',
    country: false
  },
  {
    uid: '1135',
    name: '国际米兰',
    code: 'ITALY_SERIE_A',
    period: '2005-06',
    placement: 'CHAMPION',
    country: false
  },
  {
    uid: '1135',
    name: '国际米兰',
    code: 'ITALY_SERIE_A',
    period: '2006-07',
    placement: 'CHAMPION',
    country: false
  },
  {
    uid: '1135',
    name: '国际米兰',
    code: 'ITALY_COPPA_ITALIA',
    period: '2004-05',
    placement: 'CHAMPION',
    country: false
  },
  {
    uid: '1135',
    name: '国际米兰',
    code: 'ITALY_COPPA_ITALIA',
    period: '2005-06',
    placement: 'CHAMPION',
    country: false
  },
  {
    uid: '1135',
    name: '国际米兰',
    code: 'ITALY_SUPER_CUP',
    period: '2005',
    placement: 'CHAMPION',
    country: false
  },
  {
    uid: '1135',
    name: '国际米兰',
    code: 'ITALY_SUPER_CUP',
    period: '2006',
    placement: 'CHAMPION',
    country: false
  },
  {
    uid: '1921',
    name: '乌拉圭国民',
    code: 'URUGUAY_PRIMERA_DIVISION',
    period: '2011-12',
    placement: 'CHAMPION',
    country: false
  },
  {
    uid: '1921',
    name: '乌拉圭国民',
    code: 'URUGUAY_PRIMERA_DIVISION',
    period: '2014-15',
    placement: 'CHAMPION',
    country: false
  },
  {
    uid: '1921',
    name: '乌拉圭国民',
    code: 'URUGUAY_LIGUILLA',
    period: '1996',
    placement: 'CHAMPION',
    country: false
  },
  {
    uid: '1135',
    name: '国际米兰',
    code: 'ITALY_SERIE_A',
    period: '1997-98',
    placement: 'RUNNER_UP',
    country: false
  },
  {
    uid: '1135',
    name: '国际米兰',
    code: 'ITALY_SERIE_A',
    period: '2002-03',
    placement: 'RUNNER_UP',
    country: false
  },
  {
    uid: '1135',
    name: '国际米兰',
    code: 'ITALY_COPPA_ITALIA',
    period: '1999-00',
    placement: 'RUNNER_UP',
    country: false
  },
  {
    uid: '1135',
    name: '国际米兰',
    code: 'ITALY_COPPA_ITALIA',
    period: '2006-07',
    placement: 'RUNNER_UP',
    country: false
  },
  {
    uid: '1921',
    name: '乌拉圭国民',
    code: 'URUGUAY_PRIMERA_DIVISION',
    period: '1996',
    placement: 'RUNNER_UP',
    country: false
  },
  {
    uid: '1135',
    name: '国际米兰',
    code: 'ITALY_SERIE_A',
    period: '2001-02',
    placement: 'THIRD_PLACE',
    country: false
  },
  {
    uid: '1135',
    name: '国际米兰',
    code: 'ITALY_SERIE_A',
    period: '2004-05',
    placement: 'THIRD_PLACE',
    country: false
  },
  {
    uid: '1921',
    name: '乌拉圭国民',
    code: 'URUGUAY_PRIMERA_DIVISION',
    period: '2012-13',
    placement: 'THIRD_PLACE',
    country: false
  },
  {
    uid: '1921',
    name: '乌拉圭国民',
    code: 'URUGUAY_PRIMERA_DIVISION',
    period: '2013-14',
    placement: 'THIRD_PLACE',
    country: false
  },
  {
    uid: '1657',
    name: '乌拉圭',
    code: 'FIFA_CONFEDERATIONS_CUP',
    period: '1997',
    placement: 'FOURTH_PLACE',
    country: true
  },
  {
    uid: '1657',
    name: '乌拉圭',
    code: 'COPA_AMERICA',
    period: '2007',
    placement: 'FOURTH_PLACE',
    country: true
  }
].map((s) => ({
  ...s,
  placement: s.placement as Placement,
  evidence:
    '用户确认21项：10冠5亚4季2殿。1996联赛杯7场6球已核；2006超级杯未进决赛名单，国米官方个人档案明确列入。2013-14乌甲按最终名次为第三。https://atilio.uy/copa:126；https://www.rsssf.org/tablesu/uru96.html；https://www.inter.it/en/archivio_giocatore/G0535；https://www.rsssf.org/tablesu/uru2014.html'
}));

const placements = [
  Placement.CHAMPION,
  Placement.RUNNER_UP,
  Placement.THIRD_PLACE,
  Placement.FOURTH_PLACE,
  Placement.SEMI_FINALIST
];
const include = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  nationalities: { orderBy: { countryId: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  assert.equal(seeds.length, 21);
  assert.deepEqual(
    placements.map((p) => seeds.filter((s) => s.placement === p).length),
    [10, 5, 4, 2, 0]
  );
  const before = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
  assert.equal(before.uid, keyword);
  assert.equal(before.englishName, 'Álvaro Recoba');
  assert.equal(before.chineseName, '阿尔瓦罗·雷科巴');
  assert.equal(before.careers.length, 9);
  const result = await prisma.$transaction(
    async (tx) => {
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({ where: { id: playerId }, include }),
        before,
        '读取后资料发生变化，停止以免覆盖人工维护'
      );
      const prepared: Array<{
        standing: Prisma.CompetitionStandingGetPayload<{
          include: { edition: { include: { competition: true } } };
        }>;
        data: Prisma.PlayerTeamHonorUncheckedCreateInput;
        existing: (typeof before.teamHonors)[number] | undefined;
      }> = [];
      for (const seed of seeds) {
        const label = `${seed.name}/${seed.code}/${seed.period}/${seed.placement}`;
        const standings = await tx.competitionStanding.findMany({
          where: {
            placement: seed.placement,
            ...(seed.country
              ? { country: { uid: seed.uid, name: seed.name } }
              : { club: { uid: seed.uid, name: seed.name } }),
            edition: {
              competition: { code: seed.code },
              ...(seed.period.includes('-')
                ? {
                    season: {
                      in: [seed.period, seed.period === '1999-00' ? '1999-2000' : seed.period]
                    }
                  }
                : { year: Number(seed.period) })
            }
          },
          include: { edition: { include: { competition: true } } }
        });
        assert.equal(standings.length, 1, `${label}必须唯一匹配已有名次`);
        const standing = standings[0];
        assert.ok(
          standing.edition.competition.enabled && standing.edition.competition.includeInStats
        );
        const careers = before.careers.filter((row) =>
          seed.country
            ? row.careerType === 'COUNTRY' &&
              row.countryId === standing.countryId &&
              row.nationalTeamLevel === 'SENIOR'
            : row.careerType === 'CLUB' &&
              row.clubId === standing.clubId &&
              Number(seed.period.slice(0, 4)) >= Number(row.startSeason?.slice(0, 4)) &&
              Number(seed.period.slice(0, 4)) <= Number(row.endSeason?.slice(0, 4))
        );
        assert.equal(careers.length, 1, `${label}必须匹配唯一经历`);
        const career = careers[0];
        assert.ok(career.startSeason && career.endSeason);
        assert.ok(
          Number(seed.period.slice(0, 4)) >= Number(career.startSeason.slice(0, 4)) &&
            Number(seed.period.slice(0, 4)) <= Number(career.endSeason.slice(0, 4)),
          `${label}须在已核实赛季内`
        );
        const data = {
          playerId,
          standingId: standing.id,
          careerId: career.id,
          sourceType: PlayerTeamHonorSourceType.IMPORT,
          status: PlayerTeamHonorStatus.CONFIRMED,
          isScoring: true,
          remark: `用户确认21项（10冠5亚4季2殿），其他待核候选不扩录，个人奖项及成就另行确认。${seed.evidence}`
        };
        const existing = before.teamHonors.filter((row) => row.standingId === standing.id);
        assert.ok(existing.length <= 1, `${label}不得重复关联`);
        if (existing[0])
          for (const key of Object.keys(data) as Array<keyof typeof data>)
            assert.equal(existing[0][key], data[key], `${label}不覆盖人工修改：${key}`);
        if (verifyOnly) assert.ok(existing[0], `${label}尚未录入`);
        prepared.push({ standing, data, existing: existing[0] });
      }
      const ids = prepared.map((row) => row.standing.id);
      assert.equal(new Set(ids).size, 21);
      assert.ok(
        before.teamHonors.every((row) => ids.includes(row.standingId)),
        '发现清单外荣誉，先核对'
      );
      let created = 0;
      if (!validateOnly && !verifyOnly)
        for (const row of prepared)
          if (!row.existing) {
            await tx.playerTeamHonor.create({ data: row.data });
            created += 1;
          }
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.deepEqual({ ...after, teamHonors: before.teamHonors }, before, '仅新增奖杯关联');
      assert.equal(after.teamHonors.length, before.teamHonors.length + created);
      for (const row of before.teamHonors)
        assert.deepEqual(
          after.teamHonors.find((r) => r.id === row.id),
          row
        );
      if (!validateOnly) assert.equal(after.teamHonors.length, 21);
      assert.deepEqual(
        await tx.competitionStanding.findMany({
          where: { id: { in: ids } },
          include: { edition: { include: { competition: true } } },
          orderBy: { id: 'asc' }
        }),
        prepared.map((r) => r.standing).sort((a, b) => a.id.localeCompare(b.id)),
        '赛事、届次及球队名次保持不变'
      );
      return { created, ids };
    },
    { timeout: 30000 }
  );
  console.log(
    `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：新增${result.created}条。`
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
  assert.equal(detail.teamHonors.length, 21);
  assert.equal(summary.teamHonorCount, 21);
  assert.equal(list.teamHonorCount, 21);
  assert.ok(summary.teamHonorScore > 0);
  assert.equal(list.teamHonorScore, summary.teamHonorScore);
  assert.equal(detail.honorScore, summary.totalScore);
  assert.equal(detail.pa, before.pa);
  assert.equal(detail.personalHonors.length, before.awardRecipients.length);
  assert.equal(detail.honors.length, before.honors.length);
  assert.deepEqual(
    placements.map((p) => detail.teamHonors.filter((row) => row.standing.placement === p).length),
    [10, 5, 4, 2, 0]
  );
  assert.equal(detail.teamHonors.filter((row) => row.standing.clubId).length, 19);
  assert.equal(detail.teamHonors.filter((row) => row.standing.countryId).length, 2);
  assert.ok(
    detail.teamHonors.every(
      (row) =>
        row.careerId &&
        result.ids.includes(row.standingId) &&
        row.isScoring &&
        row.status === 'CONFIRMED'
    )
  );
  const breakdown = Object.entries(summary.scoreDetails)
    .filter(([key]) => key.endsWith('Trophy'))
    .flatMap(([, rows]) => rows)
    .filter((row) => row.placementLabel);
  assert.equal(breakdown.length, 21);
  assert.ok(breakdown.every((row) => row.score > 0));
  assert.equal(
    Math.round(breakdown.reduce((sum, row) => sum + row.score, 0) * 100) / 100,
    summary.teamHonorScore
  );

  await prisma.$transaction(async (tx) => {
    const current = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
    assert.deepEqual(
      { ...current, teamHonors: before.teamHonors },
      before,
      '写缓存前核对无额外修改'
    );
    if (!verifyOnly && current.honorScore !== summary.totalScore)
      await tx.player.update({ where: { id: playerId }, data: { honorScore: summary.totalScore } });
    const saved = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
    assert.deepEqual(
      { ...saved, teamHonors: before.teamHonors, updatedAt: before.updatedAt },
      { ...before, honorScore: summary.totalScore },
      '只增加确认奖杯和荣誉分缓存，基础资料、经历、PA、奖项及成就不变'
    );
  });
  console.log(
    JSON.stringify(
      {
        mode: verifyOnly ? '回读' : '录入',
        count: 21,
        champions: 10,
        runnersUp: 5,
        thirdPlaces: 4,
        fourthPlaces: 2,
        teamHonorScore: summary.teamHonorScore,
        totalScore: summary.totalScore,
        pa: detail.pa,
        breakdown: breakdown.map((row) => ({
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
