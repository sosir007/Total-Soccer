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
const playerId = 'cmqf03he200cuknm1t0sfrd39';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
const wiki = 'https://en.wikipedia.org/wiki/Emerson_(footballer,_born_1976)';
const intl = 'https://www.rsssf.org/miscellaneous/br-emerson-intl.html';
type Seed = {
  uid: string;
  team: string;
  code: string;
  period: string;
  placement: Placement;
  evidence: string;
  country?: boolean;
};
const seeds: Seed[] = [
  ...(
    [
      ['BRAZIL_CUP', '1994', Placement.CHAMPION, '本届6场'],
      ['BRAZIL_CUP', '1995', Placement.RUNNER_UP, '本届1场，不要求决赛出场'],
      [
        'CONMEBOL_LIBERTADORES',
        '1995',
        Placement.CHAMPION,
        '本人荣誉列项及勒沃库森官方回顾均确认该冠'
      ],
      ['BRAZIL_SERIE_A', '1996', Placement.CHAMPION, '本季联赛25场5球'],
      [
        'RECOPA_SUDAMERICANA',
        '1996',
        Placement.CHAMPION,
        '4-1独立竞技，替补Ailton出场；https://en.wikipedia.org/wiki/1996_Recopa_Sudamericana'
      ],
      ['BRAZIL_CUP', '1997', Placement.CHAMPION, '本届7场，非当年巴甲荣誉']
    ] as const
  ).map(([code, period, placement, evidence]) => ({
    uid: '324',
    team: '格雷米奥',
    code,
    period,
    placement,
    evidence: `${evidence}。${wiki}`
  })),
  ...(
    [
      ['1997-98', Placement.THIRD_PLACE, '25场1球'],
      ['1998-99', Placement.RUNNER_UP, '28场5球'],
      ['1999-00', Placement.RUNNER_UP, '29场5球']
    ] as const
  ).map(([period, placement, evidence]) => ({
    uid: '901',
    team: '勒沃库森',
    code: 'GERMANY_BUNDESLIGA',
    period,
    placement,
    evidence: `本季联赛${evidence}。${wiki}`
  })),
  ...(
    [
      ['ITALY_SERIE_A', '2000-01', Placement.CHAMPION, '联赛13场3球'],
      ['ITALY_SERIE_A', '2001-02', Placement.RUNNER_UP, '联赛28场5球'],
      ['ITALY_COPPA_ITALIA', '2002-03', Placement.RUNNER_UP, '本届杯赛6场3球'],
      ['ITALY_SERIE_A', '2003-04', Placement.RUNNER_UP, '联赛33场3球']
    ] as const
  ).map(([code, period, placement, evidence]) => ({
    uid: '1100',
    team: '罗马',
    code,
    period,
    placement,
    evidence: `${evidence}。${wiki}`
  })),
  {
    uid: '1139',
    team: '尤文图斯',
    code: 'ITALY_SUPER_CUP',
    period: '2005',
    placement: Placement.RUNNER_UP,
    evidence: `2005-06其他赛事1场，脚注明确为意超。${wiki}`
  },
  {
    uid: '1736',
    team: '皇家马德里',
    code: 'SPAIN_LA_LIGA',
    period: '2006-07',
    placement: Placement.CHAMPION,
    evidence: `联赛28场1球。${wiki}`
  },
  {
    uid: '1099',
    team: 'AC米兰',
    code: 'UEFA_SUPER_CUP',
    period: '2007',
    placement: Placement.CHAMPION,
    evidence: `本人米兰首秀为3-1塞维利亚，赛事1场。${wiki}`
  },
  {
    uid: '1099',
    team: 'AC米兰',
    code: 'FIFA_CLUB_WORLD_CUP',
    period: '2007',
    placement: Placement.CHAMPION,
    evidence: `逐季表该赛事1场，人物荣誉列冠军。${wiki}`
  },
  {
    uid: '1099',
    team: 'AC米兰',
    code: 'ITALY_SERIE_A',
    period: '2008-09',
    placement: Placement.THIRD_PLACE,
    evidence: `本季联赛12场；4月解约不消除之前的参赛资格。${wiki}`
  },
  ...(
    [
      ['FIFA_WORLD_CUP', '1998', Placement.RUNNER_UP, '对丹麦、荷兰两场'],
      ['COPA_AMERICA', '1999', Placement.CHAMPION, '本届5场，含决赛，进1球'],
      ['FIFA_CONFEDERATIONS_CUP', '1999', Placement.RUNNER_UP, '本届4场，含3-4墨西哥决赛'],
      ['FIFA_CONFEDERATIONS_CUP', '2005', Placement.CHAMPION, '本届4场，含半决赛及4-1阿根廷决赛']
    ] as const
  ).map(([code, period, placement, evidence]) => ({
    uid: '1651',
    team: '巴西',
    country: true,
    code,
    period,
    placement,
    evidence: `${evidence}。${intl}`
  }))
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
  assert.equal(seeds.length, 22);
  assert.deepEqual(
    [Placement.CHAMPION, Placement.RUNNER_UP, Placement.THIRD_PLACE].map(
      (placement) => seeds.filter((row) => row.placement === placement).length
    ),
    [11, 9, 2]
  );
  const before = await prisma.player.findUniqueOrThrow({
    where: { id: playerId },
    include: snapshotInclude
  });
  assert.equal(before.uid, '41039859');
  assert.equal(before.englishName, 'Émerson Ferreira da Rosa');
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
            ...(seed.country
              ? { country: { uid: seed.uid, name: seed.team }, clubId: null }
              : { club: { uid: seed.uid, name: seed.team }, countryId: null }),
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
          if (seed.country)
            return (
              career.careerType === 'COUNTRY' &&
              career.nationalTeamLevel === 'SENIOR' &&
              career.countryId === standing.countryId &&
              Number(seed.period) >= career.startYear! &&
              Number(seed.period) <= career.endYear!
            );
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
        assert.equal(careers.length, 1, `${label}须匹配唯一效力段`);
        const data = {
          playerId,
          standingId: standing.id,
          careerId: careers[0].id,
          sourceType: PlayerTeamHonorSourceType.IMPORT,
          status: PlayerTeamHonorStatus.CONFIRMED,
          isScoring: true,
          remark: `2026-12-18用户确认22条奖杯（11冠9亚2季）。俱乐部按本人实际参赛；不录2001罗马意超、1995洲际杯、尤文撤销冠军及2002世界杯。${seed.evidence}`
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
      assert.equal(new Set(ids).size, 22);
      assert.ok(
        existing.every((row) => ids.includes(row.standingId)),
        '存在清单外人工荣誉，停止'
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
      if (!validateOnly) assert.equal(after.length, 22);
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
  assert.equal(detail.teamHonors.length, 22);
  assert.equal(summary.teamHonorCount, 22);
  assert.equal(list.teamHonorCount, 22);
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
  assert.equal(breakdown.length, 22);
  assert.ok(breakdown.every((row) => row.score > 0));
  assert.deepEqual(
    [Placement.CHAMPION, Placement.RUNNER_UP, Placement.THIRD_PLACE].map(
      (placement) => detail.teamHonors.filter((row) => row.standing.placement === placement).length
    ),
    [11, 9, 2]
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
