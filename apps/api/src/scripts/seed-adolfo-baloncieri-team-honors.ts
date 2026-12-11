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
const playerId = 'cmqf2gjuq00llknqcohr038tz';
const keyword = 'Adolfo Baloncieri';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const wiki = 'https://it.wikipedia.org/wiki/Adolfo_Baloncieri';
const olympedia = 'https://www.olympedia.org/athletes/25989';
const seeds = [
  {
    id: 'cmsedr2l40035kn1gh0chv4oy',
    code: 'ITALY_SERIE_A',
    period: '1927-28',
    placement: Placement.CHAMPION,
    clubUid: '1174',
    score: 8,
    evidence: `个人荣誉表及逐季出场确认冠军，沿用库内意大利顶级联赛历史口径。1926-27冠军被撤销，不录入、不计分，也不重复记为连冠。${wiki}`
  },
  {
    id: 'cmsfjzdei004nkn47sdtecem2',
    code: 'ITALY_SERIE_A',
    period: '1928-29',
    placement: Placement.RUNNER_UP,
    clubUid: '1174',
    score: 3.2,
    evidence:
      '本人该季有实际出场及进球。都灵A组第一后进入全国冠军决赛，最终加赛负博洛尼亚，关联全国亚军，不将分组第一另记冠军。https://it.wikipedia.org/wiki/Foot_Ball_Club_Torino_1928-1929'
  },
  {
    id: 'cmtgkaxxt0009kneho2cfzzsk',
    code: 'CENTRAL_EUROPEAN_INTERNATIONAL_CUP',
    period: '1927-30',
    placement: Placement.CHAMPION,
    clubUid: null,
    score: 2,
    evidence: `个人荣誉表确认本届冠军，1928-10-14对瑞士等本届比赛有本人出场及进球；用完整season匹配，不错配1931-32。${wiki}；https://en.wikipedia.org/wiki/Adolfo_Baloncieri；https://en.wikipedia.org/wiki/1927%E2%80%9330_Central_European_International_Cup`
  },
  {
    id: 'cmtbawnzw000zknj6ct0slqzj',
    code: 'OLYMPIC_MENS_FOOTBALL',
    period: '1928',
    placement: Placement.THIRD_PLACE,
    clubUid: null,
    score: 3.6,
    evidence: `本人作为意大利队长参赛获铜牌，关联现有成年国家队经历，不另建国奥重复累计。沿用历史奥运计分。${olympedia}；https://en.wikipedia.org/wiki/Adolfo_Baloncieri`
  },
  {
    id: 'cmtbawnzs000oknj6qj8fvit7',
    code: 'OLYMPIC_MENS_FOOTBALL',
    period: '1920',
    placement: Placement.FOURTH_PLACE,
    clubUid: null,
    score: 2.4,
    evidence: `本人实际参赛，Olympedia列意大利最终第4，沿用库内名次及现有规则计分。殿军没有奖牌，不写作铜牌，不推定1924第5为殿军。${olympedia}`
  }
];

async function main() {
  const service = new PlayersService(prisma);
  const baseline = await service.findOne(playerId);
  await prisma.$transaction(
    async (tx) => {
      const protectedSnapshot = () =>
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
      const player = await protectedSnapshot();
      assert.equal(player.chineseName, '阿道夫·巴隆切里');
      assert.equal(player.englishName, keyword);
      const country = await tx.country.findUniqueOrThrow({ where: { id: player.countryId! } });
      assert.equal(country.uid, '776');
      assert.equal(country.name, '意大利');
      const before = await tx.playerTeamHonor.findMany({ where: { playerId } });
      assert.ok(
        before.every((row) => seeds.some((seed) => seed.id === row.standingId)),
        '发现清单外荣誉，停止'
      );
      const query = {
        where: { id: { in: seeds.map((seed) => seed.id) } },
        include: { club: true, country: true, edition: { include: { competition: true } } },
        orderBy: { id: 'asc' as const }
      };
      const standings = await tx.competitionStanding.findMany(query);
      assert.equal(standings.length, 5);
      let created = 0;
      for (const seed of seeds) {
        const standing = standings.find((row) => row.id === seed.id)!;
        assert.equal(standing.edition.competition.code, seed.code);
        assert.equal(standing.edition.competition.includeInStats, true);
        assert.equal(standing.placement, seed.placement);
        if (seed.period.includes('-')) assert.equal(standing.edition.season, seed.period);
        else assert.equal(standing.edition.year, Number(seed.period));
        if (seed.clubUid) {
          assert.equal(standing.club?.uid, seed.clubUid);
          assert.equal(standing.club?.name, '都灵');
          assert.equal(standing.club?.countryId, country.id);
          assert.equal(standing.countryId, null);
        } else {
          assert.equal(standing.countryId, country.id);
          assert.equal(standing.clubId, null);
        }
        const careers = player.careers.filter((career) =>
          seed.clubUid
            ? career.careerType === 'CLUB' && career.clubId === standing.clubId
            : career.careerType === 'COUNTRY' && career.countryId === country.id
        );
        assert.equal(careers.length, 1);
        const career = careers[0];
        if (seed.clubUid)
          assert.ok(seed.period >= career.startSeason! && seed.period <= career.endSeason!);
        else
          assert.ok(
            standing.edition.year! >= career.startYear! && standing.edition.year! <= career.endYear!
          );
        const data = {
          playerId,
          standingId: seed.id,
          careerId: career.id,
          status: PlayerTeamHonorStatus.CONFIRMED,
          sourceType: PlayerTeamHonorSourceType.IMPORT,
          isScoring: true,
          remark: `2026-12-10用户确认本轮5条团队荣誉；国家队均归意大利成年队。${seed.evidence}`
        };
        const existing = before.find((row) => row.standingId === seed.id);
        if (existing)
          for (const [key, value] of Object.entries(data))
            assert.equal(existing[key as keyof typeof existing], value, `不覆盖人工荣誉：${key}`);
        else if (verifyOnly) assert.fail(`缺少${seed.code}/${seed.period}`);
        else if (!validateOnly) {
          await tx.playerTeamHonor.create({ data });
          created += 1;
        }
      }
      assert.deepEqual(await protectedSnapshot(), player, '不得改变资料、经历、奖项、成就或PA');
      assert.deepEqual(await tx.competitionStanding.findMany(query), standings, '不得修改赛事结果');
      const after = await tx.playerTeamHonor.findMany({ where: { playerId } });
      assert.equal(after.length, before.length + created);
      for (const row of before)
        assert.deepEqual(
          after.find((item) => item.id === row.id),
          row
        );
      if (!validateOnly) assert.equal(after.length, 5);
      console.log(
        `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：5条团队荣誉，新增${created}条。`
      );
    },
    { timeout: 30000 }
  );
  if (validateOnly) return;
  const detail = await service.findOne(playerId);
  const summary = (await service.findHonorSummary({ keyword })).items;
  const list = (await service.findHonorListSummary({ keyword })).items;
  assert.equal(summary.length, 1);
  assert.equal(list.length, 1);
  const row = summary[0];
  assert.equal(detail.teamHonors.length, 5);
  assert.equal(row.teamHonorCount, 5);
  assert.equal(list[0].teamHonorCount, 5);
  assert.equal(row.teamHonorScore, 19.2);
  assert.equal(list[0].teamHonorScore, 19.2);
  assert.equal(detail.honorScore, row.totalScore);
  assert.equal(row.totalScore, 19.2);
  assert.equal(row.personalAwardScore, 0);
  assert.equal(row.achievementScore, 0);
  assert.equal(detail.pa, baseline.pa);
  const details = Object.values(row.scoreDetails).flat();
  assert.equal(details.length, 5);
  for (const seed of seeds) {
    const item = details.find((entry) => entry.label === seed.period);
    assert.ok(item);
    assert.equal(item.score, seed.score);
    assert.equal(item.sourceName, seed.clubUid ? '都灵' : '意大利');
  }
  assert.deepEqual(
    [Placement.CHAMPION, Placement.RUNNER_UP, Placement.THIRD_PLACE, Placement.FOURTH_PLACE].map(
      (placement) => seeds.filter((seed) => seed.placement === placement).length
    ),
    [2, 1, 1, 1]
  );
  console.log(
    JSON.stringify(
      {
        teamHonorCount: row.teamHonorCount,
        teamHonorScore: row.teamHonorScore,
        totalScore: row.totalScore,
        pa: detail.pa,
        details
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
