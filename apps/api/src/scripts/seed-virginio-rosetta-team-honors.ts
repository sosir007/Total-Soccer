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
const playerId = 'cmqf2gjrj00htknqc9pg5iias';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const wiki = 'https://it.wikipedia.org/wiki/Virginio_Rosetta';
const international = 'https://www.rsssf.org/miscellaneous/rosetta-intl.html';
const seeds = [
  ...[
    ['cmsedr2k9002dkn1gccifjkz8', '1920-21'],
    ['cmsedr2kh002hkn1g8rbtstbp', '1921-22']
  ].map(([id, period]) => ({
    id,
    period,
    code: 'ITALY_SERIE_A',
    clubUid: '2218',
    clubName: '普罗韦尔切利',
    placement: Placement.CHAMPION,
    evidence: `个人荣誉表确认两届冠军，1921-22为CCI赛事，沿用库内championShare=2，不重复关联FIGC冠军。${wiki}`
  })),
  ...[
    ['cmsedr2ky0031kn1g9gx7t27m', '1925-26'],
    ['cmsedr2m2003lkn1g3pmyahoh', '1930-31'],
    ['cmsedr2mb003tkn1g3cbifvso', '1931-32'],
    ['cmsedr2mf0041kn1gyplln4mw', '1932-33'],
    ['cmsedr2mk0049kn1gajc9tkj6', '1933-34'],
    ['cmsedr2mo004hkn1ggc06ln3k', '1934-35']
  ].map(([id, period]) => ({
    id,
    period,
    code: 'ITALY_SERIE_A',
    clubUid: '1139',
    clubName: '尤文图斯',
    placement: Placement.CHAMPION,
    evidence: `个人荣誉表逐届列明冠军，尤文官方名人堂确认本人6次联赛冠军；1934-35不是1943-35。${wiki}；https://halloffame.juventus.com/en/hall-of-fame/virginio-rosetta`
  })),
  ...[
    ['cmsfjzdee004dkn473s1bt0wc', '1926-27'],
    ['cmwx89uup0001kn7nemyosp11', '1927-28'],
    ['cmsedr2lj003hkn1gsgvf6cf4', '1929-30']
  ].map(([id, period]) => ({
    id,
    period,
    code: 'ITALY_SERIE_A',
    clubUid: '1139',
    clubName: '尤文图斯',
    placement: Placement.THIRD_PLACE,
    evidence:
      period === '1927-28'
        ? '最终组尤文、亚历山德里亚同积16分并列第三，沿用DOUBLE_THIRD_PLACE分摊，不再次手工减半。本人该季名单及对都灵进球确认参赛。https://it.wikipedia.org/wiki/Divisione_Nazionale_1927-1928#Girone_finale；https://it.wikipedia.org/wiki/Foot-Ball_Club_Juventus_1927-1928'
        : `用户清单及逐季出场确认本人参加该季联赛，关联最终第三；1926-27不因都灵冠军被撤销而递补名次。https://www.national-football-teams.com/player/27973/Virginio_Rosetta.html；${wiki}`
  })),
  ...[
    {
      id: 'cmrtzht3f000fkn6xf2wujkiu',
      code: 'FIFA_WORLD_CUP',
      period: '1934',
      placement: Placement.CHAMPION,
      evidence: `个人荣誉表明确列世界杯冠军，1934-05-27对美国7-1为本人该届唯一出场并担任队长，不称决赛队长。${wiki}；${international}`
    },
    {
      id: 'cmtbawnzw000zknj6ct0slqzj',
      code: 'OLYMPIC_MENS_FOOTBALL',
      period: '1928',
      placement: Placement.THIRD_PLACE,
      evidence: `个人荣誉表列铜牌，逐场记录确认对法国、西班牙两场及乌拉圭的4次出场；未参加铜牌战不等于未参加赛事。沿用早期奥运计分。${wiki}；${international}`
    },
    {
      id: 'cmtbawnzs000oknj6qj8fvit7',
      code: 'OLYMPIC_MENS_FOOTBALL',
      period: '1920',
      placement: Placement.FOURTH_PLACE,
      evidence: `意大利最终第4，本人1920-08-31对挪威首秀出场。用户确认沿用现有规则计分，当前2.4分，不改为仅展示。https://en.wikipedia.org/wiki/Football_at_the_1920_Summer_Olympics；${international}`
    },
    {
      id: 'cmtgkaxxt0009kneho2cfzzsk',
      code: 'CENTRAL_EUROPEAN_INTERNATIONAL_CUP',
      period: '1927-30',
      placement: Placement.CHAMPION,
      evidence: `个人荣誉表及1928、1929年本届出场确认归属，按完整season匹配。${wiki}；${international}`
    },
    {
      id: 'cmtgkaxy0000fknehjw28vih7',
      code: 'CENTRAL_EUROPEAN_INTERNATIONAL_CUP',
      period: '1931-32',
      placement: Placement.RUNNER_UP,
      evidence: `个人荣誉表及1931-12-13、1932-02-14/03-20/05-08本届出场确认亚军。${wiki}；${international}`
    },
    {
      id: 'cmtgkaxy2000jkneh6tvcycwi',
      code: 'CENTRAL_EUROPEAN_INTERNATIONAL_CUP',
      period: '1933-35',
      placement: Placement.CHAMPION,
      evidence: `本人1933年4场及1934年1场本届比赛，虽国家队生涯止于1934年，仍实际参与完整届次冠军；不延长国家队经历至1935年。${wiki}；${international}`
    }
  ].map((seed) => ({ ...seed, clubUid: null, clubName: null }))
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
      assert.equal(player.chineseName, '维尔吉尼奥·罗塞塔');
      assert.equal(player.englishName, 'Virginio Rosetta');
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
      assert.equal(standings.length, 17);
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
          assert.equal(standing.club?.name, seed.clubName);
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
        if (seed.period === '1921-22') assert.equal(standing.edition.championShare, 2);
        if (seed.period === '1927-28')
          assert.equal(standing.edition.standingMode, 'DOUBLE_THIRD_PLACE');
        const existing = before.find((row) => row.standingId === seed.id);
        if (existing) {
          assert.equal(existing.careerId, career.id);
          assert.equal(existing.status, PlayerTeamHonorStatus.CONFIRMED);
          assert.equal(existing.isScoring, true);
        } else if (verifyOnly) assert.fail(`缺少${seed.code}/${seed.period}`);
        else if (!validateOnly) {
          await tx.playerTeamHonor.create({
            data: {
              playerId,
              standingId: seed.id,
              careerId: career.id,
              status: PlayerTeamHonorStatus.CONFIRMED,
              sourceType: PlayerTeamHonorSourceType.IMPORT,
              isScoring: true,
              remark: `2026-12-10用户确认本轮17条团队荣誉；国家队均关联意大利成年队经历。${seed.evidence}`
            }
          });
          created += 1;
        }
      }
      assert.deepEqual(await protectedSnapshot(), player, '不得改变球员资料、经历、奖项、成就或PA');
      assert.deepEqual(await tx.competitionStanding.findMany(query), standings, '不得修改赛事结果');
      const after = await tx.playerTeamHonor.findMany({ where: { playerId } });
      assert.equal(after.length, before.length + created);
      for (const row of before)
        assert.deepEqual(
          after.find((item) => item.id === row.id),
          row
        );
      if (!validateOnly) assert.equal(after.length, 17);
      console.log(
        `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：17条团队荣誉，新增${created}条。`
      );
    },
    { timeout: 30000 }
  );
  if (validateOnly) return;
  const detail = await service.findOne(playerId);
  const summary = (await service.findHonorSummary({ keyword: 'Virginio Rosetta' })).items;
  const list = (await service.findHonorListSummary({ keyword: 'Virginio Rosetta' })).items;
  assert.equal(summary.length, 1);
  assert.equal(list.length, 1);
  const row = summary[0];
  assert.equal(detail.teamHonors.length, 17);
  assert.equal(row.teamHonorCount, 17);
  assert.equal(list[0].teamHonorCount, 17);
  assert.equal(row.teamHonorScore, 108);
  assert.equal(list[0].teamHonorScore, 108);
  assert.equal(detail.honorScore, row.totalScore);
  assert.equal(row.totalScore, 108);
  assert.equal(row.personalAwardScore, 0);
  assert.equal(row.achievementScore, 0);
  assert.equal(detail.pa, baseline.pa);
  const details = Object.values(row.scoreDetails).flat();
  assert.equal(details.length, 17);
  for (const [period, score] of [
    ['1921-22', 4],
    ['1927-28', 1],
    ['1920', 2.4]
  ] as const)
    assert.equal(details.find((item) => item.label === period)?.score, score);
  assert.deepEqual(
    [Placement.CHAMPION, Placement.RUNNER_UP, Placement.THIRD_PLACE, Placement.FOURTH_PLACE].map(
      (placement) => seeds.filter((seed) => seed.placement === placement).length
    ),
    [11, 1, 4, 1]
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
