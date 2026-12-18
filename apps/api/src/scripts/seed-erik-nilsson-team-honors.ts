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
const playerId = 'cmqf2gjrw00ibknqcr5fyzoze';
const keyword = 'Erik Nilsson';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
const source = 'https://en.wikipedia.org/wiki/Erik_Nilsson';
const stats = 'https://www.national-football-teams.com/player/18434/Erik_Nilsson.html';
const olympic = 'https://olympicteamsweden.se/idrottare/idrottare/e/erik-nilsson.html';
const seeds = [
  ...['1943-44', '1948-49', '1949-50', '1950-51', '1952-53'].map((period) => ({
    code: 'SWEDEN_ALLSVENSKAN',
    period,
    placement: Placement.CHAMPION,
    country: false,
    evidence:
      period === '1949-50'
        ? `按用户清单确认收录；NFT记本人联赛8场0球，瑞典语资料称因伤及场次不足未获个人冠军奖牌。本库采用参赛贡献口径，不称实际获奖牌，不按8场另作折减。${stats}；https://sv.wikipedia.org/wiki/Erik_Nilsson_(fotbollsspelare)`
        : `瑞典奥委会列本人联赛冠军，NFT对应各季均22场。${olympic}；${stats}`
  })),
  ...['1944', '1946', '1947', '1951', '1953'].map((period) => ({
    code: 'SWEDEN_CUP',
    period,
    placement: Placement.CHAMPION,
    country: false,
    evidence:
      period === '1953'
        ? `用户明确要求按其整理的1953瑞典杯冠军录入，英文人物荣誉表亦列此项。瑞典奥委会仅列1944、1946、1947、1951四冠；1953-07-26决赛无本人，早轮参赛未核实。本条按用户口径收录，不冒称已核实际参赛，不因决赛缺席断言整届未参赛；不延长联赛经历赛季。${source}；${olympic}；https://en.wikipedia.org/wiki/1953_Svenska_Cupen_final`
        : `瑞典奥委会明确列本人杯赛冠军；1951决赛阵容亦含本人。${olympic}；${source}；https://en.wikipedia.org/wiki/1951_Svenska_Cupen_final`
  })),
  ...['1945-46', '1947-48', '1951-52'].map((period) => ({
    code: 'SWEDEN_ALLSVENSKAN',
    period,
    placement: Placement.RUNNER_UP,
    country: false,
    evidence: `球队最终亚军，NFT三季分别22、22、20场联赛出场。${stats}`
  })),
  ...['1944-45', '1946-47'].map((period) => ({
    code: 'SWEDEN_ALLSVENSKAN',
    period,
    placement: Placement.THIRD_PLACE,
    country: false,
    evidence: `球队最终季军，NFT两季分别21、22场联赛出场。${stats}`
  })),
  {
    code: 'OLYMPIC_MENS_FOOTBALL',
    period: '1948',
    placement: Placement.CHAMPION,
    country: true,
    evidence: `瑞典奥委会及Olympedia确认本人参赛并获金牌，绑定当时成年队经历，不另造现代国奥经历。不是夺冠队长，1948队长为Birger Rosengren。${olympic}；https://www.olympedia.org/athletes/27271`
  },
  {
    code: 'OLYMPIC_MENS_FOOTBALL',
    period: '1952',
    placement: Placement.THIRD_PLACE,
    country: true,
    evidence: `瑞典奥委会及Olympedia确认本人参赛并获铜牌，属于当时成年国家队。${olympic}；https://www.olympedia.org/athletes/27271`
  },
  {
    code: 'FIFA_WORLD_CUP',
    period: '1938',
    placement: Placement.FOURTH_PLACE,
    country: true,
    evidence: `1938-06-19季军赛对巴西完成成年国家队首秀，本人有实际出场，瑞典最终第四。${olympic}；${stats}`
  },
  {
    code: 'FIFA_WORLD_CUP',
    period: '1950',
    placement: Placement.THIRD_PLACE,
    country: true,
    evidence: `本人担任队长并参加全部5场，瑞典最终第三；循环赛最终名次，不虚构单独季军赛。${olympic}；https://www.fifamuseum.com/es/explorar/fifamuseumplus/blog/Playing-in-a-World-C`
  }
];
const snapshotInclude = {
  careers: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  nationalities: { orderBy: { countryId: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  assert.equal(seeds.length, 19);
  assert.deepEqual(
    [Placement.CHAMPION, Placement.RUNNER_UP, Placement.THIRD_PLACE, Placement.FOURTH_PLACE].map(
      (placement) => seeds.filter((seed) => seed.placement === placement).length
    ),
    [11, 3, 4, 1]
  );
  const before = await prisma.player.findUniqueOrThrow({
    where: { id: playerId },
    include: snapshotInclude
  });
  assert.equal(before.uid, '9000000005');
  assert.equal(before.englishName, keyword);
  assert.equal(before.chineseName, '埃里克·尼尔森');
  const created = await prisma.$transaction(
    async (tx) => {
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({ where: { id: playerId }, include: snapshotInclude }),
        before,
        '数据变化时停止，不覆盖人工维护'
      );
      let count = 0;
      const standingIds = new Set<string>();
      for (const seed of seeds) {
        const standings = await tx.competitionStanding.findMany({
          where: {
            placement: seed.placement,
            ...(seed.country
              ? { country: { uid: '797', name: '瑞典' } }
              : { club: { uid: '1816', name: '马尔默' } }),
            edition: {
              competition: { code: seed.code },
              ...(seed.period.includes('-')
                ? { season: seed.period }
                : { year: Number(seed.period) })
            }
          },
          include: { edition: { include: { competition: true } } }
        });
        assert.equal(standings.length, 1, `${seed.code}/${seed.period}须唯一匹配已有球队荣誉`);
        const standing = standings[0];
        assert.equal(standing.edition.competition.includeInStats, true);
        standingIds.add(standing.id);
        const careers = before.careers.filter((row) =>
          seed.country
            ? row.careerType === 'COUNTRY' &&
              row.countryId === standing.countryId &&
              row.nationalTeamLevel === 'SENIOR'
            : row.careerType === 'CLUB' && row.clubId === standing.clubId
        );
        assert.equal(careers.length, 1);
        const career = careers[0];
        if (seed.period.includes('-')) {
          assert.ok(career.startSeason && career.endSeason);
          assert.ok(seed.period >= career.startSeason && seed.period <= career.endSeason);
        } else {
          assert.ok(
            standing.edition.year! >= career.startYear! && standing.edition.year! <= career.endYear!
          );
        }
        const data = {
          playerId,
          standingId: standing.id,
          careerId: career.id,
          sourceType: PlayerTeamHonorSourceType.IMPORT,
          status: PlayerTeamHonorStatus.CONFIRMED,
          isScoring: true,
          remark: `2026-12-17用户确认按其瑞超五冠、瑞典杯五冠清单录入，另补已核联赛三亚两季及国家队四项，共19条；1953杯冠采用用户口径，证据边界保留。${seed.evidence}`
        };
        const matches = before.teamHonors.filter((row) => row.standingId === standing.id);
        assert.ok(matches.length <= 1);
        if (matches[0]) {
          for (const key of Object.keys(data) as Array<keyof typeof data>)
            assert.equal(matches[0][key], data[key], '不覆盖人工维护荣誉');
        } else if (verifyOnly) assert.fail(`${seed.code}/${seed.period}尚未录入`);
        else if (!validateOnly) {
          await tx.playerTeamHonor.create({ data });
          count += 1;
        }
        assert.deepEqual(
          await tx.competitionStanding.findUniqueOrThrow({
            where: { id: standing.id },
            include: { edition: { include: { competition: true } } }
          }),
          standing,
          '不得改动球队名次及赛事'
        );
      }
      assert.equal(standingIds.size, 19);
      const after = await tx.player.findUniqueOrThrow({
        where: { id: playerId },
        include: snapshotInclude
      });
      assert.equal(after.teamHonors.length, before.teamHonors.length + count);
      for (const row of before.teamHonors)
        assert.deepEqual(
          after.teamHonors.find((item) => item.id === row.id),
          row
        );
      assert.deepEqual({ ...after, teamHonors: before.teamHonors }, before);
      if (!validateOnly)
        assert.equal(after.teamHonors.filter((row) => standingIds.has(row.standingId)).length, 19);
      return count;
    },
    { timeout: 30000 }
  );
  console.log(`${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：新增${created}条。`);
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
  assert.equal(detail.teamHonors.length, 19);
  assert.equal(summary.teamHonorCount, 19);
  assert.equal(list.teamHonorCount, 19);
  assert.equal(summary.teamHonorScore, 60.7);
  assert.equal(summary.teamHonorScore, list.teamHonorScore);
  assert.equal(detail.honorScore, summary.totalScore);
  assert.equal(detail.pa, before.pa);
  assert.equal(detail.personalHonors.length, before.awardRecipients.length);
  assert.equal(detail.honors.length, before.honors.length);
  const breakdown = Object.values(summary.scoreDetails).flat();
  assert.equal(
    breakdown.filter(
      (row) => row.placementLabel && ['冠军', '亚军', '季军', '殿军'].includes(row.placementLabel)
    ).length,
    19
  );
  console.log(
    JSON.stringify(
      {
        count: detail.teamHonors.length,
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
