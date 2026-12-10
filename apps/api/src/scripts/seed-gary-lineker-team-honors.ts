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
const uid = '41043757';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const wiki = 'https://en.wikipedia.org/wiki/Gary_Lineker#Career_statistics';
const international = 'https://www.rsssf.org/miscellaneous/lineker-intlg.html';
type Seed = {
  id: string;
  code: string;
  period: string;
  placement: Placement;
  clubUid?: string;
  isScoring?: boolean;
  evidence: string;
};
const seeds: Seed[] = [
  {
    id: 'cmtlmpfyw01jzknig650k1lva',
    code: 'ENGLAND_SECOND_DIVISION',
    period: '1979-80',
    placement: Placement.CHAMPION,
    clubUid: '673',
    evidence: `个人荣誉表列冠军，本人该季联赛19场3球。${wiki}`
  },
  {
    id: 'cmtlmpg2601nbknigle03ao6e',
    code: 'ENGLAND_SECOND_DIVISION',
    period: '1982-83',
    placement: Placement.THIRD_PLACE,
    clubUid: '673',
    evidence: `球队最终第三，本人该季联赛40场26球。${wiki}`
  },
  {
    id: 'cmtqmmx9d01rlknlk31t9c1ax',
    code: 'ENGLAND_COMMUNITY_SHIELD',
    period: '1985',
    placement: Placement.CHAMPION,
    clubUid: '650',
    evidence:
      '埃弗顿2-0曼联，本人首发。不关联转会后1986社区盾。https://en.wikipedia.org/wiki/1985_FA_Charity_Shield'
  },
  {
    id: 'cmtiij3zk01fhkn21sw7m6czx',
    code: 'ENGLAND_FIRST_DIVISION',
    period: '1985-86',
    placement: Placement.RUNNER_UP,
    clubUid: '650',
    evidence: `球队最终亚军，本人联赛41场30球，不关联加盟前1984-85冠军。${wiki}`
  },
  {
    id: 'cmtmq7bq801r5knjteedtzrvo',
    code: 'ENGLAND_FA_CUP',
    period: '1985-86',
    placement: Placement.RUNNER_UP,
    clubUid: '650',
    evidence: '决赛1-3利物浦，本人首发并进球。https://en.wikipedia.org/wiki/1986_FA_Cup_final'
  },
  {
    id: 'cms8iac4300nlknlxmag8wwz4',
    code: 'SPAIN_LA_LIGA',
    period: '1986-87',
    placement: Placement.RUNNER_UP,
    clubUid: '1708',
    evidence: `球队最终亚军，本人当季有联赛出场，不将附加阶段另录冠军。${wiki}`
  },
  {
    id: 'cms8mdrzz00s5kn3zdgzpqyf0',
    code: 'SPAIN_COPA_DEL_REY',
    period: '1987-88',
    placement: Placement.CHAMPION,
    clubUid: '1708',
    evidence: `个人荣誉表列冠军，逐季表确认当届国王杯5场2球。${wiki}`
  },
  {
    id: 'cms8ptwhx00k3knf78nf5w8x6',
    code: 'SPAIN_SUPER_CUP',
    period: '1988',
    placement: Placement.RUNNER_UP,
    clubUid: '1708',
    evidence:
      '对皇马次回合46分钟替补登场，确认本人参与该届亚军。https://en.wikipedia.org/wiki/1988_Supercopa_de_Espa%C3%B1a'
  },
  {
    id: 'cmse46sqd003ekn82ovg9p9qe',
    code: 'UEFA_CUP_WINNERS_CUP',
    period: '1988-89',
    placement: Placement.CHAMPION,
    clubUid: '1708',
    evidence: `个人荣誉表列冠军，该届8场4球；不继承离队后1989欧洲超级杯亚军。${wiki}`
  },
  {
    id: 'cms8iac4s00ohknlxjm3l0hv0',
    code: 'SPAIN_LA_LIGA',
    period: '1988-89',
    placement: Placement.RUNNER_UP,
    clubUid: '1708',
    evidence: `球队最终亚军，本人联赛26场6球。${wiki}`
  },
  {
    id: 'cmtiij44i01j3kn21k36vtim8',
    code: 'ENGLAND_FIRST_DIVISION',
    period: '1989-90',
    placement: Placement.THIRD_PLACE,
    clubUid: '728',
    evidence: `球队最终第三，本人联赛38场24球。${wiki}`
  },
  {
    id: 'cmtmq7bvf01wzknjte0jdt7y9',
    code: 'ENGLAND_FA_CUP',
    period: '1990-91',
    placement: Placement.CHAMPION,
    clubUid: '728',
    evidence: '决赛2-1诺丁汉森林，本人首发。https://en.wikipedia.org/wiki/1991_FA_Cup_final'
  },
  {
    id: 'cmtqmmxf601z7knlkyc0p7zj6',
    code: 'ENGLAND_COMMUNITY_SHIELD',
    period: '1991',
    placement: Placement.CHAMPION,
    clubUid: '728',
    evidence:
      '共享冠军：热刺0-0阿森纳，本人首发。按当年规则共享盾牌，沿用届次championShare=2分摊计分，不另计亚军。https://en.wikipedia.org/wiki/1991_FA_Charity_Shield'
  },
  {
    id: 'cmrtzht4c002ikn6xj2fxj7q0',
    code: 'FIFA_WORLD_CUP',
    period: '1990',
    placement: Placement.FOURTH_PLACE,
    evidence: `本人7场4球且参加对意大利的季军赛，关联最终殿军。${international}`
  },
  {
    id: 'cmueym5yr00etknrygjzc8dnb',
    code: 'BRITISH_HOME_CHAMPIONSHIP',
    period: '1983-84',
    placement: Placement.THIRD_PLACE,
    isScoring: false,
    evidence: `仅展示不计分。1984-05-26对苏格兰1-1的成年队首秀属于该届，英格兰最终第三。库中year=1983、season=1983-84，不能因year早于国家队起年1984漏关联。${international}；https://en.wikipedia.org/wiki/1983%E2%80%9384_British_Home_Championship`
  }
];

async function main() {
  const service = new PlayersService(prisma);
  const baseline = (await service.findHonorSummary({ keyword: uid })).items;
  assert.equal(baseline.length, 1);
  const playerId = await prisma.$transaction(
    async (tx) => {
      const players = await tx.player.findMany({ where: { uid } });
      assert.equal(players.length, 1, '莱因克尔UID必须唯一');
      const player = players[0];
      assert.equal(player.chineseName, '加里·莱因克尔');
      assert.equal(player.englishName, 'Gary Lineker');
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
      const standingQuery = {
        where: { id: { in: seeds.map((seed) => seed.id) } },
        include: { club: true, country: true, edition: { include: { competition: true } } },
        orderBy: { id: 'asc' as const }
      };
      const standings = await tx.competitionStanding.findMany(standingQuery);
      assert.equal(standings.length, 15);
      assert.deepEqual(
        Object.values(Placement)
          .filter((p) => ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE', 'FOURTH_PLACE'].includes(p))
          .map((p) => seeds.filter((seed) => seed.placement === p).length),
        [6, 5, 3, 1]
      );
      const prepared = seeds.map((seed) => {
        const standing = standings.find((row) => row.id === seed.id)!;
        const isScoring = seed.isScoring ?? true;
        assert.equal(standing.placement, seed.placement);
        assert.equal(standing.edition.competition.code, seed.code);
        assert.equal(standing.edition.competition.includeInStats, isScoring);
        if (seed.period.includes('-')) assert.equal(standing.edition.season, seed.period);
        else assert.equal(standing.edition.year, Number(seed.period));
        if (seed.clubUid) assert.equal(standing.club?.uid, seed.clubUid);
        else assert.equal(standing.country?.uid, '765');
        const careers = snapshot.careers.filter((career) =>
          seed.clubUid
            ? career.careerType === 'CLUB' && career.clubId === standing.clubId
            : career.careerType === 'COUNTRY' && career.countryId === standing.countryId
        );
        assert.equal(careers.length, 1, `${seed.code}/${seed.period}经历不唯一`);
        const career = careers[0];
        assert.ok(career.startSeason && career.endSeason);
        if (seed.code === 'BRITISH_HOME_CHAMPIONSHIP') {
          assert.equal(career.startYear, 1984);
          assert.equal(standing.edition.season, '1983-84');
        } else if (seed.period.includes('-')) {
          assert.ok(seed.period >= career.startSeason && seed.period <= career.endSeason);
        } else {
          assert.ok(
            Number(seed.period) >= career.startYear! && Number(seed.period) <= career.endYear!
          );
        }
        if (seed.code === 'ENGLAND_COMMUNITY_SHIELD' && seed.period === '1991')
          assert.equal(standing.edition.championShare, 2);
        const existing = before.find((honor) => honor.standingId === seed.id);
        if (existing) {
          assert.equal(existing.careerId, career.id, '不覆盖人工经历关联');
          assert.equal(existing.status, 'CONFIRMED');
          assert.equal(existing.isScoring, isScoring);
        }
        if (verifyOnly) assert.ok(existing, `${seed.code}/${seed.period}未录入`);
        return { seed, career, existing, isScoring };
      });
      let created = 0;
      if (!validateOnly && !verifyOnly)
        for (const { seed, career, existing, isScoring } of prepared) {
          if (existing) continue;
          await tx.playerTeamHonor.create({
            data: {
              playerId: player.id,
              standingId: seed.id,
              careerId: career.id,
              status: PlayerTeamHonorStatus.CONFIRMED,
              sourceType: PlayerTeamHonorSourceType.IMPORT,
              isScoring,
              remark: `2026-12-10用户确认录入本轮15条团队荣誉。${seed.evidence}`
            }
          });
          created += 1;
        }
      assert.deepEqual(await protectedSnapshot(), snapshot, '不得改动经历、个人奖项、成就或PA');
      assert.deepEqual(
        await tx.competitionStanding.findMany(standingQuery),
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
      if (!validateOnly) {
        const target = after.filter((row) => seeds.some((seed) => seed.id === row.standingId));
        assert.equal(target.length, 15);
        assert.equal(target.filter((row) => row.isScoring).length, 14);
      }
      console.log(
        `${validateOnly ? '预检通过' : verifyOnly ? '回读通过' : '录入完成'}：15条团队荣誉（14条计分、1条仅展示），新增${created}条。`
      );
      return player.id;
    },
    { timeout: 30000 }
  );
  if (validateOnly) return;
  const detail = await service.findOne(playerId);
  const summary = (await service.findHonorSummary({ keyword: uid })).items;
  const list = (await service.findHonorListSummary({ keyword: uid })).items;
  assert.equal(summary.length, 1);
  assert.equal(list.length, 1);
  const row = summary[0];
  assert.equal(detail.teamHonors.length, 15);
  assert.equal(row.teamHonorCount, 14);
  assert.equal(list[0].teamHonorCount, 14);
  assert.equal(list[0].teamHonorScore, row.teamHonorScore);
  assert.equal(detail.honorScore, row.totalScore);
  assert.equal(row.personalAwardScore, baseline[0].personalAwardScore);
  assert.equal(row.achievementScore, baseline[0].achievementScore);
  assert.equal(row.pa, baseline[0].pa);
  const teamDetails = Object.values(row.scoreDetails)
    .flat()
    .filter((item) =>
      ['莱斯特城', '埃弗顿', '巴塞罗那', '托特纳姆热刺', '英格兰'].includes(item.sourceName ?? '')
    );
  assert.equal(teamDetails.length, 14);
  assert.ok(teamDetails.every((item) => item.score > 0));
  assert.ok(!teamDetails.some((item) => item.competitionName?.includes('本土锦标赛')));
  const shield = teamDetails.find(
    (item) => item.label === '1991' && item.competitionName?.includes('社区盾')
  );
  assert.ok(shield);
  assert.equal(shield.conversionCoefficient, 0.5);
  assert.equal(shield.score, 0.5);
  console.log(
    JSON.stringify(
      {
        teamHonorCount: row.teamHonorCount,
        teamHonorScore: row.teamHonorScore,
        personalAwardScore: row.personalAwardScore,
        achievementScore: row.achievementScore,
        totalScore: row.totalScore,
        pa: row.pa,
        teamDetails
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
