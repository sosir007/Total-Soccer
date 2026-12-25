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
const playerId = 'cmqf03hbr00aoknm10vle8q6z';
const uid = '7200103';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));

const wiki = 'https://en.wikipedia.org/wiki/Cristian_Chivu';
const official = 'https://www.inter.it/en/news/cristian-chivu-new-inter-head-coach';
type Seed = {
  uid: string;
  team: string;
  careerStartYear: number;
  code: string;
  year: number;
  placement: Placement;
  evidence: string;
  season?: string;
  country?: boolean;
};
const seeds: Seed[] = [];
function add(
  uid: string,
  team: string,
  careerStartYear: number,
  code: string,
  years: number[],
  placement: Placement
) {
  for (const year of years)
    seeds.push({
      uid,
      team,
      careerStartYear,
      code,
      year,
      placement,
      evidence: `用户确认本轮28项范围；冠军依据个人荣誉名单，补充亚季军依据球队最终名次及参赛资料，经用户确认归属。${wiki}；${official}。2008意超杯本人未出场，个人荣誉名单与国米官方列入冠军，按本次用户确认收录，不推广为未出场自动有资格规则。`
    });
}
add('57131211', '雷希察', 1997, 'ROMANIAN_LIGA_II', [1997], Placement.CHAMPION);
add('992', '阿贾克斯', 1999, 'NETHERLANDS_EREDIVISIE', [2002], Placement.CHAMPION);
add('992', '阿贾克斯', 1999, 'NETHERLANDS_KNVB_CUP', [2002], Placement.CHAMPION);
add('992', '阿贾克斯', 1999, 'NETHERLANDS_SUPER_CUP', [2002], Placement.CHAMPION);
add('1100', '罗马', 2003, 'ITALY_COPPA_ITALIA', [2007], Placement.CHAMPION);
add('1135', '国际米兰', 2007, 'ITALY_SERIE_A', [2008, 2009, 2010], Placement.CHAMPION);
add('1135', '国际米兰', 2007, 'ITALY_COPPA_ITALIA', [2010, 2011], Placement.CHAMPION);
add('1135', '国际米兰', 2007, 'ITALY_SUPER_CUP', [2008, 2010], Placement.CHAMPION);
add('1135', '国际米兰', 2007, 'UEFA_CHAMPIONS_LEAGUE', [2010], Placement.CHAMPION);
add('1135', '国际米兰', 2007, 'FIFA_CLUB_WORLD_CUP', [2010], Placement.CHAMPION);
add('992', '阿贾克斯', 1999, 'NETHERLANDS_EREDIVISIE', [2001], Placement.THIRD_PLACE);
add('992', '阿贾克斯', 1999, 'NETHERLANDS_EREDIVISIE', [2003], Placement.RUNNER_UP);
add('1100', '罗马', 2003, 'ITALY_SERIE_A', [2004, 2006, 2007], Placement.RUNNER_UP);
add('1100', '罗马', 2003, 'ITALY_COPPA_ITALIA', [2005, 2006], Placement.RUNNER_UP);
add('1100', '罗马', 2003, 'ITALY_SUPER_CUP', [2006], Placement.RUNNER_UP);
add('1135', '国际米兰', 2007, 'ITALY_COPPA_ITALIA', [2008], Placement.RUNNER_UP);
add('1135', '国际米兰', 2007, 'ITALY_SUPER_CUP', [2007, 2009, 2011], Placement.RUNNER_UP);
add('1135', '国际米兰', 2007, 'UEFA_SUPER_CUP', [2010], Placement.RUNNER_UP);
add('1135', '国际米兰', 2007, 'ITALY_SERIE_A', [2011], Placement.RUNNER_UP);
const include = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  nationalities: { orderBy: { countryId: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};
const placements = [Placement.CHAMPION, Placement.RUNNER_UP, Placement.THIRD_PLACE];

async function main() {
  assert.equal(seeds.length, 28);
  assert.deepEqual(
    placements.map((placement) => seeds.filter((seed) => seed.placement === placement).length),
    [14, 13, 1]
  );
  const before = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
  assert.equal(before.uid, uid);
  assert.equal(before.chineseName, '克里斯蒂安·齐沃');
  assert.equal(before.englishName, 'Cristian Chivu');
  assert.equal(before.careers.length, 6);

  const result = await prisma.$transaction(
    async (tx) => {
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({ where: { id: playerId }, include }),
        before,
        '预检后资料发生变化，停止覆盖'
      );
      const prepared = [];
      for (const seed of seeds) {
        const label = `${seed.team}/${seed.code}/${seed.season ?? seed.year}/${seed.placement}`;
        const standings = await tx.competitionStanding.findMany({
          where: {
            placement: seed.placement,
            ...(seed.country
              ? { country: { uid: seed.uid, name: seed.team }, clubId: null }
              : { club: { uid: seed.uid, name: seed.team }, countryId: null }),
            edition: {
              competition: { code: seed.code },
              year: seed.year,
              ...(seed.season ? { season: seed.season } : {})
            }
          },
          include: { edition: { include: { competition: true } } }
        });
        assert.equal(standings.length, 1, `${label}必须唯一匹配已有名次`);
        const standing = standings[0];
        assert.equal(standing.edition.competition.enabled, true, label);
        assert.equal(standing.edition.competition.includeInStats, true, label);
        if (seed.code === 'ARGENTINE_PRIMERA_DIVISION')
          assert.equal(standing.edition.championShare, 2, label);
        const careers = before.careers.filter(
          (career) =>
            career.startYear === seed.careerStartYear &&
            (seed.country
              ? career.careerType === 'COUNTRY' &&
                career.nationalTeamLevel === 'SENIOR' &&
                career.countryId === standing.countryId
              : career.careerType === 'CLUB' && career.clubId === standing.clubId)
        );
        assert.equal(careers.length, 1, `${label}必须唯一匹配对应效力段`);
        const career = careers[0];
        assert.ok(career.startYear && career.endYear);
        assert.ok(seed.year >= career.startYear && seed.year <= career.endYear, label);
        if (seed.season?.includes('-')) {
          assert.ok(career.startSeason && career.endSeason);
          assert.ok(seed.season >= career.startSeason && seed.season <= career.endSeason, label);
        }
        const data = {
          playerId,
          standingId: standing.id,
          careerId: career.id,
          sourceType: PlayerTeamHonorSourceType.IMPORT,
          status: PlayerTeamHonorStatus.CONFIRMED,
          isScoring: true,
          remark: `用户确认28项团队荣誉（14冠13亚1季），按个人荣誉及本人参赛记录归属；2008意超杯按用户单独确认收录，其他范围外项目不录入。${seed.evidence}`
        };
        const existing = before.teamHonors.find((row) => row.standingId === standing.id);
        if (existing)
          for (const key of Object.keys(data) as Array<keyof typeof data>)
            assert.equal(existing[key], data[key], `${label}不覆盖人工维护：${key}`);
        if (verifyOnly) assert.ok(existing, `${label}尚未录入`);
        prepared.push({ standing, data, existing });
      }
      const ids = prepared.map((row) => row.standing.id);
      assert.equal(new Set(ids).size, seeds.length);
      assert.ok(
        before.teamHonors.every((row) => ids.includes(row.standingId)),
        '存在清单外已有荣誉，停止核对'
      );
      let created = 0;
      if (!validateOnly && !verifyOnly)
        for (const row of prepared)
          if (!row.existing) {
            await tx.playerTeamHonor.create({ data: row.data });
            created += 1;
          }
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.deepEqual({ ...after, teamHonors: before.teamHonors }, before, '只增加确认荣誉关联');
      assert.equal(after.teamHonors.length, before.teamHonors.length + created);
      for (const existing of before.teamHonors)
        assert.deepEqual(
          after.teamHonors.find((row) => row.id === existing.id),
          existing
        );
      if (!validateOnly) assert.equal(after.teamHonors.length, seeds.length);
      assert.deepEqual(
        await tx.competitionStanding.findMany({
          where: { id: { in: ids } },
          include: { edition: { include: { competition: true } } },
          orderBy: { id: 'asc' }
        }),
        prepared.map((row) => row.standing).sort((a, b) => a.id.localeCompare(b.id)),
        '不修改赛事、届次或球队名次'
      );
      return { created, ids };
    },
    { timeout: 30000 }
  );
  console.log(
    `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：新增${result.created}条，目标28条。`
  );
  if (validateOnly) return;

  const service = new PlayersService(prisma);
  const detail = await service.findOne(playerId);
  const summary = (await service.findHonorSummary({ keyword: uid })).items.find(
    (row) => row.id === playerId
  );
  const list = (await service.findHonorListSummary({ keyword: uid })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(summary && list);
  assert.equal(detail.teamHonors.length, seeds.length);
  assert.equal(summary.teamHonorCount, seeds.length);
  assert.equal(list.teamHonorCount, summary.teamHonorCount);
  assert.equal(list.teamHonorScore, summary.teamHonorScore);
  assert.equal(list.totalScore, summary.totalScore);
  assert.equal(detail.honorScore, summary.totalScore);
  assert.equal(detail.pa, before.pa);
  assert.equal(detail.personalHonors.length, before.awardRecipients.length);
  assert.equal(detail.honors.length, before.honors.length);
  assert.ok(
    detail.teamHonors.every(
      (row) =>
        row.careerId &&
        result.ids.includes(row.standingId) &&
        row.status === 'CONFIRMED' &&
        row.isScoring &&
        row.competitionChampionScore !== null
    )
  );
  assert.deepEqual(
    placements.map(
      (placement) => detail.teamHonors.filter((row) => row.standing.placement === placement).length
    ),
    [14, 13, 1]
  );
  const breakdown = Object.entries(summary.scoreDetails)
    .filter(([key]) => key.endsWith('Trophy'))
    .flatMap(([, rows]) => rows)
    .filter((row) => row.placementLabel);
  assert.equal(breakdown.length, seeds.length);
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
      '更新分数缓存前再次校验资料未发生额外修改'
    );
    if (!verifyOnly && current.honorScore !== summary.totalScore)
      await tx.player.update({ where: { id: playerId }, data: { honorScore: summary.totalScore } });
    const saved = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
    assert.deepEqual(
      { ...saved, teamHonors: before.teamHonors, updatedAt: before.updatedAt },
      { ...before, honorScore: summary.totalScore },
      '仅新增荣誉及更新分数缓存，PA、评定、经历、奖项、成就和基础资料不变'
    );
  });
  console.log(
    JSON.stringify(
      {
        mode: verifyOnly ? '回读' : '录入',
        count: detail.teamHonors.length,
        champions: 14,
        runnersUp: 13,
        thirdPlaces: 1,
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
