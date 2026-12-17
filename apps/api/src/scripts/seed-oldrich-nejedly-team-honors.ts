import assert from 'node:assert/strict';
import { PlayerTeamHonorSourceType, PlayerTeamHonorStatus } from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf2gju800l1knqcd8dhtec1';
const keyword = 'Oldřich Nejedlý';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const official = 'https://sparta.cz/cs/novinky/43849-pojmenoval-bych-ho-nejedlini';
const nft = 'https://www.national-football-teams.com/player/20157/Oldrich_Nejedly.html';
const league = 'https://www.rsssf.org/tablest/tsjslhist.html';
const seeds = [
  ...['1931-32', '1935-36', '1937-38', '1938-39'].map((period) => ({
    code: 'CZECHOSLOVAK_FIRST_LEAGUE',
    period,
    placement: 'CHAMPION' as const,
    score: 4,
    evidence: `斯巴达官方个人回顾明确列1932、1936、1938、1939四冠；1938-39沿用库内战时联赛统一口径，不重复建冠军。${official}；${league}`
  })),
  ...[
    ['1932-33', 19],
    ['1933-34', 14],
    ['1934-35', 21],
    ['1936-37', 15],
    ['1939-40', 17]
  ].map(([period, goals]) => ({
    code: 'CZECHOSLOVAK_FIRST_LEAGUE',
    period: String(period),
    placement: 'RUNNER_UP' as const,
    score: 1.6,
    evidence: `RSSSF最终榜确认斯巴达亚军；NFT展开完整20季后列本人该季联赛${goals}球，确认参赛。缺失出场数不补造，不据逐季数据改写已有187场162球汇总。${league}；${nft}`
  })),
  {
    code: 'MITROPA_CUP',
    period: '1935',
    placement: 'CHAMPION' as const,
    score: 1,
    evidence: `斯巴达官方个人回顾明确记本人1935米特罗帕杯冠军，沿用库内其他二级杯赛权重。${official}`
  },
  {
    code: 'MITROPA_CUP',
    period: '1936',
    placement: 'RUNNER_UP' as const,
    score: 0.5,
    evidence:
      '斯巴达决赛总比分0-1负奥地利维也纳；本届射手榜本人6球确认参加赛事，不将第三射手虚构为铜靴奖。https://en.wikipedia.org/wiki/1936_Mitropa_Cup；https://www.rsssf.org/tablesm/mit36.html'
  },
  {
    code: 'FIFA_WORLD_CUP',
    period: '1934',
    placement: 'RUNNER_UP' as const,
    score: 16,
    evidence: `斯巴达官方及世界杯记录确认本人参加1934年世界杯并获亚军，关联捷克斯洛伐克成年队，不另复制给捷克。${official}；https://en.wikipedia.org/wiki/1934_FIFA_World_Cup；${nft}`
  }
];

async function main() {
  const service = new PlayersService(prisma);
  const baseline = await service.findOne(playerId);
  await prisma.$transaction(
    async (tx) => {
      const snapshot = () =>
        tx.player.findUniqueOrThrow({
          where: { id: playerId },
          include: {
            careers: { orderBy: { id: 'asc' } },
            awardRecipients: { orderBy: { id: 'asc' } },
            honors: { orderBy: { id: 'asc' } },
            nationalities: { orderBy: { countryId: 'asc' } },
            paEvaluation: true,
            paAdjustmentEntries: { orderBy: { id: 'asc' } }
          }
        });
      const player = await snapshot();
      assert.equal(player.uid, '9000000003');
      assert.equal(player.chineseName, '奥尔德里希·内耶德里');
      assert.equal(player.englishName, keyword);
      const before = await tx.playerTeamHonor.findMany({ where: { playerId } });
      const query = {
        where: {
          OR: seeds.map((seed) => ({
            placement: seed.placement,
            ...(seed.code === 'FIFA_WORLD_CUP'
              ? { country: { uid: '585', name: '捷克斯洛伐克' } }
              : { club: { uid: '476', name: '布拉格斯巴达' } }),
            edition: {
              competition: { code: seed.code },
              ...(seed.period.includes('-')
                ? { season: seed.period }
                : { year: Number(seed.period) })
            }
          }))
        },
        include: { club: true, country: true, edition: { include: { competition: true } } },
        orderBy: { id: 'asc' as const }
      };
      const standings = await tx.competitionStanding.findMany(query);
      assert.equal(standings.length, 12, '必须匹配12条已有名次，不新建赛事结果');
      let created = 0;
      for (const seed of seeds) {
        const matches = standings.filter(
          (row) =>
            row.edition.competition.code === seed.code &&
            row.placement === seed.placement &&
            (seed.period.includes('-')
              ? row.edition.season === seed.period
              : row.edition.year === Number(seed.period))
        );
        assert.equal(matches.length, 1, `${seed.code}/${seed.period}名次必须唯一`);
        const standing = matches[0];
        assert.equal(standing.edition.competition.includeInStats, true);
        const careers = player.careers.filter((career) =>
          seed.code === 'FIFA_WORLD_CUP'
            ? career.careerType === 'COUNTRY' &&
              career.countryId === standing.countryId &&
              career.nationalTeamLevel === 'SENIOR'
            : career.careerType === 'CLUB' && career.clubId === standing.clubId
        );
        assert.equal(careers.length, 1, '必须关联唯一的对应球队经历');
        const career = careers[0];
        assert.ok(
          standing.edition.year! >= career.startYear! && standing.edition.year! <= career.endYear!
        );
        if (seed.code === 'CZECHOSLOVAK_FIRST_LEAGUE')
          assert.ok(seed.period >= career.startSeason! && seed.period <= career.endSeason!);
        const existing = before.find((row) => row.standingId === standing.id);
        if (existing) {
          assert.equal(existing.careerId, career.id, '不覆盖人工关联');
          assert.equal(existing.status, PlayerTeamHonorStatus.CONFIRMED);
          assert.equal(existing.isScoring, true);
        } else if (verifyOnly) assert.fail(`缺少${seed.code}/${seed.period}`);
        else if (!validateOnly) {
          await tx.playerTeamHonor.create({
            data: {
              playerId,
              standingId: standing.id,
              careerId: career.id,
              sourceType: PlayerTeamHonorSourceType.IMPORT,
              status: PlayerTeamHonorStatus.CONFIRMED,
              isScoring: true,
              remark: `2026-12-17用户确认12条球员奖杯（5冠7亚），不录个人奖项、成就或修改PA。${seed.evidence}`
            }
          });
          created += 1;
        }
      }
      const after = await tx.playerTeamHonor.findMany({ where: { playerId } });
      assert.equal(after.length, before.length + created);
      for (const row of before)
        assert.deepEqual(
          after.find((item) => item.id === row.id),
          row,
          '保留既有人工荣誉'
        );
      if (!validateOnly) {
        assert.equal(
          after.filter((row) => standings.some((item) => item.id === row.standingId)).length,
          12
        );
        assert.deepEqual(
          ['CHAMPION', 'RUNNER_UP'].map(
            (placement) => standings.filter((row) => row.placement === placement).length
          ),
          [5, 7]
        );
      }
      assert.deepEqual(await snapshot(), player, '不得改变球员资料、经历、奖项、成就、国籍或PA');
      assert.deepEqual(await tx.competitionStanding.findMany(query), standings, '不得改变赛事结果');
      console.log(
        `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过，新增${created}条。`
      );
    },
    { timeout: 30000 }
  );
  if (validateOnly) return;
  const detail = await service.findOne(playerId);
  const summaries = (await service.findHonorSummary({ keyword })).items;
  const lists = (await service.findHonorListSummary({ keyword })).items;
  assert.equal(summaries.length, 1);
  assert.equal(lists.length, 1);
  const summary = summaries[0];
  assert.equal(detail.teamHonors.length, 12);
  assert.equal(summary.teamHonorCount, 12);
  assert.equal(lists[0].teamHonorCount, 12);
  assert.equal(summary.teamHonorScore, 41.5);
  assert.equal(lists[0].teamHonorScore, 41.5);
  assert.equal(detail.honorScore, summary.totalScore);
  assert.equal(detail.pa, baseline.pa);
  assert.deepEqual(
    ['CHAMPION', 'RUNNER_UP'].map(
      (placement) => seeds.filter((seed) => seed.placement === placement).length
    ),
    [5, 7]
  );
  const details = [
    ...summary.scoreDetails.domesticLeagueTrophy,
    ...summary.scoreDetails.otherClubTrophy,
    ...summary.scoreDetails.worldCupTrophy
  ];
  assert.equal(details.length, 12);
  for (const seed of seeds) {
    const bucket =
      seed.code === 'CZECHOSLOVAK_FIRST_LEAGUE'
        ? summary.scoreDetails.domesticLeagueTrophy
        : seed.code === 'MITROPA_CUP'
          ? summary.scoreDetails.otherClubTrophy
          : summary.scoreDetails.worldCupTrophy;
    const matches = bucket.filter((row) => row.label === seed.period);
    assert.equal(matches.length, 1, `${seed.code}/${seed.period}计分明细必须唯一`);
    assert.equal(matches[0].score, seed.score);
  }
  console.log(
    JSON.stringify(
      { count: summary.teamHonorCount, score: summary.teamHonorScore, pa: detail.pa, details },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
