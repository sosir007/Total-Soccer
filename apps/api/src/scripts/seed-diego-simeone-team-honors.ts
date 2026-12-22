import assert from 'node:assert/strict';
import {
  CompetitionStandingPlacement as Placement,
  NationalTeamLevel,
  PlayerCareerType,
  PlayerTeamHonorSourceType,
  PlayerTeamHonorStatus
} from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));

const wiki = 'https://en.wikipedia.org/wiki/Diego_Simeone';
const rsssf = 'https://www.rsssf.org/miscellaneous/simeone-intl.html';
const screenshot = 'codex-clipboard-e54ba1cc-e809-4576-8ef7-e66e6df5f1a3.png';

type HonorSeed = {
  team: string;
  uid?: string;
  country: boolean;
  nationalTeamLevel: NationalTeamLevel;
  code: string;
  period: string;
  placement: Placement;
  evidence: string;
};

const seeds: HonorSeed[] = [
  {
    team: '马德里竞技',
    uid: '1687',
    country: false,
    nationalTeamLevel: NationalTeamLevel.SENIOR,
    code: 'SPAIN_LA_LIGA',
    period: '1995-96',
    placement: Placement.CHAMPION,
    evidence: '本人该季联赛37场12球'
  },
  {
    team: '马德里竞技',
    uid: '1687',
    country: false,
    nationalTeamLevel: NationalTeamLevel.SENIOR,
    code: 'SPAIN_COPA_DEL_REY',
    period: '1995-96',
    placement: Placement.CHAMPION,
    evidence: '本人该季国王杯8场'
  },
  {
    team: '马德里竞技',
    uid: '1687',
    country: false,
    nationalTeamLevel: NationalTeamLevel.SENIOR,
    code: 'SPAIN_SUPER_CUP',
    period: '1996',
    placement: Placement.RUNNER_UP,
    evidence: '两回合均首发，总比分5-6负巴塞罗那'
  },
  {
    team: '国际米兰',
    uid: '1135',
    country: false,
    nationalTeamLevel: NationalTeamLevel.SENIOR,
    code: 'ITALY_SERIE_A',
    period: '1997-98',
    placement: Placement.RUNNER_UP,
    evidence: '本人该季联赛30场6球'
  },
  {
    team: '国际米兰',
    uid: '1135',
    country: false,
    nationalTeamLevel: NationalTeamLevel.SENIOR,
    code: 'UEFA_EUROPA_LEAGUE',
    period: '1997-98',
    placement: Placement.CHAMPION,
    evidence: '本人该届9场1球'
  },
  {
    team: '拉齐奥',
    uid: '1140',
    country: false,
    nationalTeamLevel: NationalTeamLevel.SENIOR,
    code: 'UEFA_SUPER_CUP',
    period: '1999',
    placement: Placement.CHAMPION,
    evidence: '对曼联决赛第84分钟替补出场'
  },
  {
    team: '拉齐奥',
    uid: '1140',
    country: false,
    nationalTeamLevel: NationalTeamLevel.SENIOR,
    code: 'ITALY_SERIE_A',
    period: '1999-00',
    placement: Placement.CHAMPION,
    evidence: '本人该季联赛28场5球'
  },
  {
    team: '拉齐奥',
    uid: '1140',
    country: false,
    nationalTeamLevel: NationalTeamLevel.SENIOR,
    code: 'ITALY_COPPA_ITALIA',
    period: '1999-00',
    placement: Placement.CHAMPION,
    evidence: '本人该季意大利杯7场2球'
  },
  {
    team: '拉齐奥',
    uid: '1140',
    country: false,
    nationalTeamLevel: NationalTeamLevel.SENIOR,
    code: 'ITALY_SUPER_CUP',
    period: '2000',
    placement: Placement.CHAMPION,
    evidence: '对国际米兰4-3一役首发'
  },
  {
    team: '拉齐奥',
    uid: '1140',
    country: false,
    nationalTeamLevel: NationalTeamLevel.SENIOR,
    code: 'ITALY_SERIE_A',
    period: '2000-01',
    placement: Placement.THIRD_PLACE,
    evidence: '本人该季联赛30场2球'
  },
  {
    team: '竞赛',
    uid: '93',
    country: false,
    nationalTeamLevel: NationalTeamLevel.SENIOR,
    code: 'ARGENTINE_PRIMERA_DIVISION',
    period: '2005 Clausura',
    placement: Placement.THIRD_PLACE,
    evidence: '本人效力竞赛期间参加该赛段，球队最终第三'
  },
  {
    team: '阿根廷',
    country: true,
    nationalTeamLevel: NationalTeamLevel.SENIOR,
    code: 'COPA_AMERICA',
    period: '1991',
    placement: Placement.CHAMPION,
    evidence: 'RSSSF列本届6场2球'
  },
  {
    team: '阿根廷',
    country: true,
    nationalTeamLevel: NationalTeamLevel.SENIOR,
    code: 'FIFA_CONFEDERATIONS_CUP',
    period: '1992',
    placement: Placement.CHAMPION,
    evidence: '两场均出场，并在决赛打进1球'
  },
  {
    team: '阿根廷',
    country: true,
    nationalTeamLevel: NationalTeamLevel.SENIOR,
    code: 'FINALISSIMA',
    period: '1993',
    placement: Placement.CHAMPION,
    evidence: '对丹麦出场，点球5-4获胜'
  },
  {
    team: '阿根廷',
    country: true,
    nationalTeamLevel: NationalTeamLevel.SENIOR,
    code: 'COPA_AMERICA',
    period: '1993',
    placement: Placement.CHAMPION,
    evidence: 'RSSSF列本届5场1球'
  },
  {
    team: '阿根廷',
    country: true,
    nationalTeamLevel: NationalTeamLevel.OLYMPIC,
    code: 'OLYMPIC_MENS_FOOTBALL',
    period: '1996',
    placement: Placement.RUNNER_UP,
    evidence: '超龄球员参加，6场1球；绑定隐藏奥运经历'
  }
];

const snapshotInclude = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  nationalities: { orderBy: { countryId: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

function isSeason(period: string) {
  return !/^\d+$/.test(period);
}

async function main() {
  assert.equal(seeds.length, 16);
  assert.deepEqual(
    [Placement.CHAMPION, Placement.RUNNER_UP, Placement.THIRD_PLACE].map(
      (placement) => seeds.filter((seed) => seed.placement === placement).length
    ),
    [11, 3, 2]
  );

  const players = await prisma.player.findMany({
    where: { uid: '707720' },
    include: snapshotInclude
  });
  assert.equal(players.length, 1, '西蒙尼UID必须唯一');
  const player = players[0];
  assert.equal(player.chineseName, '迭戈·西蒙尼');

  const clubs = await prisma.club.findMany({
    where: { uid: { in: seeds.flatMap((seed) => (seed.uid ? [seed.uid] : [])) } }
  });
  assert.equal(clubs.length, 4);
  const argentina = await prisma.country.findFirstOrThrow({ where: { name: '阿根廷' } });
  assert.equal(player.countryId, argentina.id);

  const existing = await prisma.playerTeamHonor.findMany({ where: { playerId: player.id } });
  const prepared = [] as Array<{
    seed: HonorSeed;
    standing: Awaited<ReturnType<typeof prisma.competitionStanding.findFirstOrThrow>>;
    career: (typeof player.careers)[number];
    saved?: (typeof existing)[number];
  }>;

  for (const seed of seeds) {
    const standings = await prisma.competitionStanding.findMany({
      where: {
        placement: seed.placement,
        ...(seed.country
          ? { country: { id: argentina.id }, clubId: null }
          : { club: { uid: seed.uid, name: seed.team }, countryId: null }),
        edition: {
          competition: { code: seed.code },
          ...(isSeason(seed.period) ? { season: seed.period } : { year: Number(seed.period) })
        }
      },
      include: { edition: { include: { competition: true } } }
    });
    assert.equal(standings.length, 1, `${seed.team}/${seed.code}/${seed.period}赛事名次须唯一`);
    const standing = standings[0];
    assert.equal(standing.edition.competition.includeInStats, true);

    const careerCandidates = player.careers.filter((career) => {
      if (career.careerType !== PlayerCareerType.CLUB && !seed.country) return false;
      if (career.careerType !== PlayerCareerType.COUNTRY && seed.country) return false;
      if (career.nationalTeamLevel !== seed.nationalTeamLevel) return false;
      if (seed.country) return career.countryId === argentina.id;
      return career.clubId === standing.clubId;
    });
    const careers = careerCandidates.filter((career) => {
      if (seed.country && seed.nationalTeamLevel === NationalTeamLevel.OLYMPIC)
        return career.startYear === 1996 && career.endYear === 1996;
      if (seed.country)
        return Number(seed.period) >= career.startYear! && Number(seed.period) <= career.endYear!;
      if (/^\d{4}-\d{2,4}$/.test(seed.period))
        return seed.period >= career.startSeason! && seed.period <= career.endSeason!;
      const year = Number.parseInt(seed.period, 10);
      return year >= career.startYear! && year <= career.endYear!;
    });
    assert.equal(careers.length, 1, `${seed.team}/${seed.period}经历绑定不唯一`);
    prepared.push({
      seed,
      standing,
      career: careers[0],
      saved: existing.find((row) => row.standingId === standing.id)
    });
  }

  assert.equal(new Set(prepared.map((row) => row.standing.id)).size, 16);
  assert.ok(
    existing.every((row) => prepared.some((item) => item.standing.id === row.standingId)),
    '存在清单外的团队荣誉，停止写入'
  );

  let created = 0;
  if (!validateOnly && !verifyOnly) {
    await prisma.$transaction(
      async (tx) => {
        const current = await tx.player.findUniqueOrThrow({
          where: { id: player.id },
          include: snapshotInclude
        });
        assert.deepEqual(current, player, '球员数据发生并发修改');
        for (const item of prepared) {
          if (item.saved) {
            assert.equal(item.saved.careerId, item.career.id);
            assert.equal(item.saved.isScoring, true);
            assert.equal(item.saved.status, PlayerTeamHonorStatus.CONFIRMED);
            continue;
          }
          await tx.playerTeamHonor.create({
            data: {
              playerId: player.id,
              standingId: item.standing.id,
              careerId: item.career.id,
              sourceType: PlayerTeamHonorSourceType.IMPORT,
              status: PlayerTeamHonorStatus.CONFIRMED,
              isScoring: true,
              remark: `2026-12-18用户确认录入16项奖杯（11冠3亚2季），按本人实际参赛绑定经历。来源：${wiki}；${rsssf}；截图：${screenshot}。${item.seed.evidence}。`
            }
          });
          created += 1;
        }
      },
      { timeout: 30000 }
    );
  } else if (verifyOnly) {
    assert.equal(prepared.filter((item) => !item.saved).length, 0, '存在未录入奖杯');
  }

  if (validateOnly) {
    console.log('预检通过：16项奖杯，11冠3亚2季；未写入。');
    return;
  }

  const service = new PlayersService(prisma);
  const detail = await service.findOne(player.id);
  const summary = (await service.findHonorSummary({ keyword: player.uid })).items.find(
    (row) => row.id === player.id
  );
  const list = (await service.findHonorListSummary({ keyword: player.uid })).items.find(
    (row) => row.id === player.id
  );
  assert.ok(summary && list);
  assert.equal(detail.teamHonors.length, 16);
  assert.equal(summary.teamHonorCount, 16);
  assert.equal(list.teamHonorCount, 16);
  assert.equal(summary.teamHonorScore, list.teamHonorScore);
  assert.equal(detail.pa, player.pa);
  assert.equal(detail.honorScore, summary.totalScore);
  assert.ok(detail.teamHonors.every((honor) => honor.isScoring));
  assert.deepEqual(
    [Placement.CHAMPION, Placement.RUNNER_UP, Placement.THIRD_PLACE].map(
      (placement) =>
        detail.teamHonors.filter((honor) => honor.standing.placement === placement).length
    ),
    [11, 3, 2]
  );
  if (verifyOnly) {
    assert.equal(player.honorScore, summary.totalScore, '持久化荣誉分须一致');
  } else if (player.honorScore !== summary.totalScore) {
    await prisma.player.update({
      where: { id: player.id },
      data: { honorScore: summary.totalScore }
    });
  }
  const after = await prisma.player.findUniqueOrThrow({
    where: { id: player.id },
    include: snapshotInclude
  });
  assert.deepEqual(
    {
      ...after,
      teamHonors: player.teamHonors,
      honorScore: player.honorScore,
      updatedAt: player.updatedAt
    },
    player,
    '不得改变经历、基础资料、PA、个人奖项及成就'
  );
  for (const item of prepared) {
    const saved = after.teamHonors.filter((honor) => honor.standingId === item.standing.id);
    assert.equal(saved.length, 1);
    assert.equal(saved[0].careerId, item.career.id);
    assert.equal(saved[0].status, PlayerTeamHonorStatus.CONFIRMED);
    assert.equal(saved[0].isScoring, true);
  }
  console.log(
    JSON.stringify(
      {
        created,
        teamHonorCount: detail.teamHonors.length,
        teamHonorScore: summary.teamHonorScore,
        personalAwardScore: summary.personalAwardScore,
        achievementScore: summary.achievementScore,
        totalScore: summary.totalScore,
        pa: detail.pa,
        placements: [Placement.CHAMPION, Placement.RUNNER_UP, Placement.THIRD_PLACE].map(
          (placement) => ({
            placement,
            count: detail.teamHonors.filter((honor) => honor.standing.placement === placement)
              .length
          })
        )
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
