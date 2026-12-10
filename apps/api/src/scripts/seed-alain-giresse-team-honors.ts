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
const uid = '403445';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const fff = 'https://www.fff.fr/equipe-nationale/joueur/9778-giresse-alain/fiche.html';
const wiki = 'https://en.wikipedia.org/wiki/Alain_Giresse#Career_statistics';

type Seed = {
  id: string;
  code: string;
  period: string;
  placement: Placement;
  clubUid?: string;
  evidence: string;
};
const seeds: Seed[] = [
  {
    id: 'cmxfvwyvd009xknwazsnumfqj',
    code: 'FRANCE_LIGUE_1',
    period: '1983-84',
    placement: Placement.CHAMPION,
    clubUid: '851',
    evidence: `法国足协列1984冠军，逐季资料确认本人出场。${fff}；${wiki}`
  },
  {
    id: 'cmxfvwyvj00a5knwasokcrbmz',
    code: 'FRANCE_LIGUE_1',
    period: '1984-85',
    placement: Placement.CHAMPION,
    clubUid: '851',
    evidence: `法国足协列1985冠军，逐季资料确认本人出场。${fff}；${wiki}`
  },
  {
    id: 'cmxfy2728009vkn0u0a220x18',
    code: 'FRANCE_CUP',
    period: '1985-86',
    placement: Placement.CHAMPION,
    clubUid: '851',
    evidence:
      '1986决赛代表波尔多首发、担任队长并攻入加时制胜球，不同时关联马赛该届亚军。https://en.wikipedia.org/wiki/1986_Coupe_de_France_final'
  },
  {
    id: 'cmtjojuii0026knt6ez2g2d3g',
    code: 'CUP_OF_THE_ALPS',
    period: '1980',
    placement: Placement.CHAMPION,
    clubUid: '851',
    evidence: `法国足协列项，RSSSF决赛首发有Giresse，波尔多3-0尼姆。${fff}；https://www.rsssf.org/tablesa/alpi80.html`
  },
  {
    id: 'cmru2ejuh001aknzb8rwyt140',
    code: 'UEFA_EURO',
    period: '1984',
    placement: Placement.CHAMPION,
    evidence: `本人参加1984欧洲杯并夺冠，法国足协列入个人履历。${fff}`
  },
  {
    id: 'cmsftvhrb000akn1monra7pe3',
    code: 'FINALISSIMA',
    period: '1985',
    placement: Placement.CHAMPION,
    evidence: `法国足协列1985洲际国家杯冠军，沿用南美洲-欧洲冠军杯，不另建阿特米奥·弗兰基杯。${fff}`
  },
  {
    id: 'cmxfvwyv8009rknwaiz6ydb2h',
    code: 'FRANCE_LIGUE_1',
    period: '1982-83',
    placement: Placement.RUNNER_UP,
    clubUid: '851',
    evidence: `最终联赛亚军，当季本人有出场；与同赛事冠军并存的隐藏仅为荣誉清单展示规则。${wiki}`
  },
  {
    id: 'cmxfvwyv3009dknwawap5d5rf',
    code: 'FRANCE_LIGUE_1',
    period: '1980-81',
    placement: Placement.THIRD_PLACE,
    clubUid: '851',
    evidence: `最终联赛第三，本人当季有出场。${wiki}`
  },
  {
    id: 'cmxfvwyvp00ahknwaxfvbsj1k',
    code: 'FRANCE_LIGUE_1',
    period: '1985-86',
    placement: Placement.THIRD_PLACE,
    clubUid: '851',
    evidence: `最终联赛第三，本人当季有出场；不继承转会后的波尔多荣誉。${wiki}`
  },
  {
    id: 'cmtjojui4001bknt699mqey3s',
    code: 'CUP_OF_THE_ALPS',
    period: '1972',
    placement: Placement.RUNNER_UP,
    clubUid: '851',
    evidence:
      '决赛波尔多2-7尼姆，首发Giresse并于第20分钟进球。https://www.rsssf.org/tablesa/alpi72.html'
  },
  {
    id: 'cmxfy6q230035kn6y0hny2mkl',
    code: 'FRANCE_SUPER_CUP',
    period: '1985',
    placement: Placement.RUNNER_UP,
    clubUid: '851',
    evidence:
      '1985-12-18决赛波尔多1-1摩纳哥，点球7-8，首发有Giresse。1986届实际1987年举行，本人已离队，不关联。https://www.rsssf.org/tablesf/fransupcup-det.html'
  },
  {
    id: 'cmxfvwyvs00anknwaf47i5zp1',
    code: 'FRANCE_LIGUE_1',
    period: '1986-87',
    placement: Placement.RUNNER_UP,
    clubUid: '866',
    evidence: `马赛最终联赛亚军，当季本人有出场。${wiki}`
  },
  {
    id: 'cmxfy272d00a3kn0u5wel4q5p',
    code: 'FRANCE_CUP',
    period: '1986-87',
    placement: Placement.RUNNER_UP,
    clubUid: '866',
    evidence:
      '1987决赛代表马赛首发，0-2波尔多，确认当届亚军。https://en.wikipedia.org/wiki/1987_Coupe_de_France_final'
  },
  {
    id: 'cmrtzht4b002bkn6xz509edwc',
    code: 'FIFA_WORLD_CUP',
    period: '1986',
    placement: Placement.THIRD_PLACE,
    evidence: `本人参加该届世界杯，包括对西德半决赛；未参加三四名赛不影响该届球队最终季军。${fff}；${wiki}`
  },
  {
    id: 'cmrtzht4a0026kn6xep7lp7sp',
    code: 'FIFA_WORLD_CUP',
    period: '1982',
    placement: Placement.FOURTH_PLACE,
    evidence: `本人参加该届世界杯，包括对西德半决赛；关联法国最终殿军，不推定为季军。${wiki}`
  }
];

async function main() {
  const playerId = await prisma.$transaction(
    async (tx) => {
      const players = await tx.player.findMany({ where: { uid } });
      assert.equal(players.length, 1);
      const player = players[0];
      assert.equal(player.chineseName, '阿兰·吉雷瑟');
      assert.equal(player.englishName, 'Alain Giresse');
      const protectedSnapshot = async () => ({
        player: await tx.player.findUniqueOrThrow({ where: { id: player.id } }),
        careers: await tx.playerCareer.findMany({
          where: { playerId: player.id },
          orderBy: { id: 'asc' }
        }),
        awards: await tx.awardRecipient.findMany({
          where: { playerId: player.id },
          orderBy: { id: 'asc' }
        }),
        achievements: await tx.playerHonor.findMany({
          where: { playerId: player.id },
          orderBy: { id: 'asc' }
        }),
        pa: await tx.playerPaEvaluation.findUnique({ where: { playerId: player.id } }),
        adjustments: await tx.playerPaAdjustmentEntry.findMany({
          where: { playerId: player.id },
          orderBy: { id: 'asc' }
        })
      });
      const snapshot = await protectedSnapshot();
      const before = await tx.playerTeamHonor.findMany({ where: { playerId: player.id } });
      const standings = await tx.competitionStanding.findMany({
        where: { id: { in: seeds.map((seed) => seed.id) } },
        include: { club: true, country: true, edition: { include: { competition: true } } },
        orderBy: { id: 'asc' }
      });
      assert.equal(standings.length, 15);
      assert.deepEqual(
        ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE', 'FOURTH_PLACE'].map(
          (p) => seeds.filter((seed) => seed.placement === p).length
        ),
        [6, 5, 3, 1]
      );
      const prepared = seeds.map((seed) => {
        const standing = standings.find((row) => row.id === seed.id)!;
        assert.equal(standing.placement, seed.placement);
        assert.equal(standing.edition.competition.code, seed.code);
        assert.equal(standing.edition.competition.includeInStats, true);
        if (seed.period.includes('-')) assert.equal(standing.edition.season, seed.period);
        else assert.equal(standing.edition.year, Number(seed.period));
        if (seed.clubUid) assert.equal(standing.club?.uid, seed.clubUid);
        else assert.equal(standing.country?.uid, '769');
        const careers = snapshot.careers.filter((career) =>
          seed.clubUid
            ? career.careerType === 'CLUB' && career.clubId === standing.clubId
            : career.careerType === 'COUNTRY' && career.countryId === standing.countryId
        );
        assert.equal(careers.length, 1, `${seed.code}/${seed.period}经历不唯一`);
        const career = careers[0];
        assert.ok(career.startSeason && career.endSeason);
        if (seed.period.includes('-')) {
          assert.ok(seed.period >= career.startSeason && seed.period <= career.endSeason);
        } else {
          assert.ok(
            Number(seed.period) >= career.startYear! && Number(seed.period) <= career.endYear!
          );
        }
        const existing = before.find((honor) => honor.standingId === seed.id);
        if (existing) {
          assert.equal(existing.careerId, career.id, '不覆盖人工经历关联');
          assert.equal(existing.status, 'CONFIRMED');
          assert.equal(existing.isScoring, true);
        }
        if (verifyOnly) assert.ok(existing, `${seed.code}/${seed.period}未录入`);
        return { seed, career, existing };
      });
      let created = 0;
      if (!validateOnly && !verifyOnly)
        for (const { seed, career, existing } of prepared) {
          if (existing) continue;
          await tx.playerTeamHonor.create({
            data: {
              playerId: player.id,
              standingId: seed.id,
              careerId: career.id,
              status: PlayerTeamHonorStatus.CONFIRMED,
              sourceType: PlayerTeamHonorSourceType.IMPORT,
              isScoring: true,
              remark: `2026-12-10用户确认录入6冠5亚3季1殿。${seed.evidence}`
            }
          });
          created += 1;
        }
      assert.deepEqual(await protectedSnapshot(), snapshot, '不得改动经历、个人奖项、成就或PA');
      assert.deepEqual(
        await tx.competitionStanding.findMany({
          where: { id: { in: seeds.map((seed) => seed.id) } },
          include: { club: true, country: true, edition: { include: { competition: true } } },
          orderBy: { id: 'asc' }
        }),
        standings,
        '不得改动赛事名次'
      );
      const after = await tx.playerTeamHonor.findMany({ where: { playerId: player.id } });
      assert.equal(after.length, before.length + created);
      for (const row of before)
        assert.deepEqual(
          after.find((saved) => saved.id === row.id),
          row
        );
      if (!validateOnly)
        assert.equal(
          after.filter((row) => seeds.some((seed) => seed.id === row.standingId)).length,
          15
        );
      console.log(
        `${validateOnly ? '预检通过' : verifyOnly ? '回读通过' : '录入完成'}：吉雷瑟15条团队荣誉，6冠5亚3季1殿；新增${created}条。`
      );
      return player.id;
    },
    { timeout: 30000 }
  );
  if (validateOnly) return;
  const service = new PlayersService(prisma);
  const detail = await service.findOne(playerId);
  const summary = await service.findHonorSummary({ keyword: uid });
  const list = await service.findHonorListSummary({ keyword: uid });
  assert.equal(summary.items.length, 1);
  assert.equal(list.items.length, 1);
  const row = summary.items[0];
  assert.equal(detail.teamHonors.length, 15);
  assert.equal(row.teamHonorCount, 15);
  assert.equal(list.items[0].teamHonorCount, 15);
  assert.equal(list.items[0].teamHonorScore, row.teamHonorScore);
  assert.equal(detail.honorScore, row.totalScore);
  assert.ok(row.teamHonorScore > 0);
  console.log(
    JSON.stringify({
      teamHonorCount: row.teamHonorCount,
      teamHonorScore: row.teamHonorScore,
      awardCount: row.awardCount,
      achievementScore: row.achievementScore,
      pa: detail.pa,
      scoreDetails: row.scoreDetails
    })
  );
}

void runSeed(prisma, main);
