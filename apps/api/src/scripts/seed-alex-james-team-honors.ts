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
const playerId = 'cmqf2gjub00l5knqc99caczgc';
const keyword = '9000000008';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));

const seeds = [
  ...['1930-31', '1932-33', '1933-34', '1934-35'].map((period) => ({
    code: 'ENGLAND_FIRST_DIVISION',
    period,
    placement: Placement.CHAMPION
  })),
  ...['1929-30', '1935-36'].map((period) => ({
    code: 'ENGLAND_FA_CUP',
    period,
    placement: Placement.CHAMPION
  })),
  ...['1931', '1933'].map((period) => ({
    code: 'ENGLAND_COMMUNITY_SHIELD',
    period,
    placement: Placement.CHAMPION
  })),
  { code: 'ENGLAND_FIRST_DIVISION', period: '1931-32', placement: Placement.RUNNER_UP },
  { code: 'ENGLAND_FA_CUP', period: '1931-32', placement: Placement.RUNNER_UP },
  { code: 'ENGLAND_FIRST_DIVISION', period: '1936-37', placement: Placement.THIRD_PLACE }
].map((s) => ({
  ...s,
  uid: '602',
  name: '阿森纳',
  country: false,
  evidence:
    '用户确认8冠2亚1季。1931-32足总杯决赛伤缺，不声称实物奖牌已核实。1936-37联赛实际参与。https://www.arsenal.com/feature/greatest-50-players-46.-alex-james-aFW5j8M6LbQM；https://en.wikipedia.org/wiki/Alex_James_(footballer)#Honours；https://en.wikipedia.org/wiki/1936%E2%80%9337_Arsenal_F.C._season'
}));

const placements = [
  Placement.CHAMPION,
  Placement.RUNNER_UP,
  Placement.THIRD_PLACE,
  Placement.FOURTH_PLACE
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
  assert.equal(seeds.length, 11);
  assert.deepEqual(
    placements.map((p) => seeds.filter((s) => s.placement === p).length),
    [8, 2, 1, 0]
  );
  const before = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
  assert.equal(before.uid, keyword);
  assert.equal(before.englishName, 'Alex James');
  assert.equal(before.chineseName, '阿莱克斯·詹姆斯');
  assert.equal(before.careers.length, 5);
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
                ? { season: seed.period }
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
            : row.careerType === 'CLUB' && row.clubId === standing.clubId
        );
        assert.equal(careers.length, 1, `${label}必须匹配唯一经历`);
        const career = careers[0];
        assert.ok(career.startSeason && career.endSeason);
        assert.ok(
          seed.period >= career.startSeason && seed.period <= career.endSeason,
          `${label}须在已核实赛季内`
        );
        const data = {
          playerId,
          standingId: standing.id,
          careerId: career.id,
          sourceType: PlayerTeamHonorSourceType.IMPORT,
          status: PlayerTeamHonorStatus.CONFIRMED,
          isScoring: true,
          remark: `用户确认11项奖杯名次（8冠2亚1季），国家队及地方杯暂不处理，个人奖项及成就另行确认。${seed.evidence}`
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
      assert.equal(new Set(ids).size, 11);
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
      if (!validateOnly) assert.equal(after.teamHonors.length, 11);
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
  assert.equal(detail.teamHonors.length, 11);
  assert.equal(summary.teamHonorCount, 11);
  assert.equal(list.teamHonorCount, 11);
  assert.ok(summary.teamHonorScore > 0);
  assert.equal(list.teamHonorScore, summary.teamHonorScore);
  assert.equal(detail.honorScore, summary.totalScore);
  assert.equal(detail.pa, before.pa);
  assert.equal(detail.personalHonors.length, before.awardRecipients.length);
  assert.equal(detail.honors.length, before.honors.length);
  assert.deepEqual(
    placements.map((p) => detail.teamHonors.filter((row) => row.standing.placement === p).length),
    [8, 2, 1, 0]
  );
  assert.equal(detail.teamHonors.filter((row) => row.standing.clubId).length, 11);
  assert.equal(detail.teamHonors.filter((row) => row.standing.countryId).length, 0);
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
  assert.equal(breakdown.length, 11);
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
        count: 11,
        champions: 8,
        runnersUp: 2,
        thirdPlaces: 1,
        fourthPlaces: 0,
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
