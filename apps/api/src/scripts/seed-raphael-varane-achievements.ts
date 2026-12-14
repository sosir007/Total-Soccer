import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const uid = '85075627';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const authorization = '2026-12-14用户确认仅展示0分，不增加奖项数、不调整PA。';
const achievements = [
  {
    name: '入选《马卡报》读者评选皇马历史最佳外援阵容',
    season: '2013',
    externalUrl: 'https://www.marca.com/2013/04/11/en/football/real_madrid/1365709938.html',
    remark:
      '2013-04-11 MARCA.com读者票选，瓦拉内在后卫投票中获得13.8%。已直读原文；不是皇马官方历史阵容、世界历史最佳阵容或年度阵容。与雷东多已录同份名单沿用仅展示口径。',
    sortOrder: 10
  },
  {
    name: '同年夺得欧洲冠军联赛与世界杯冠军',
    season: '2018',
    externalUrl:
      'https://www.realmadrid.com/en-US/the-club/history/football-legends/raphael-varane',
    remark:
      '皇马官方传奇档案确认2018年5月随皇马获得欧冠、7月随法国获得世界杯。球员国家队经历记载世界杯7场踢满全部时间。作为生涯里程碑合并一条，两个冠军已在团队荣誉计分，不另加冠军组合分，不宣称历史首位或未经限定的历史第几人。补充来源：https://en.wikipedia.org/wiki/Rapha%C3%ABl_Varane#International_career',
    sortOrder: 11
  },
  {
    name: '2018年度世界个人奖项排名：金球奖第7、FIFA年度最佳第9',
    season: '2018',
    externalUrl: 'https://en.wikipedia.org/wiki/2018_Ballon_d%27Or',
    remark:
      '已分别核对2018金球奖第7名121票分、The Best FIFA男足最佳球员第9名3.45%。两项排名合并一条，仅展示，不建立获奖记录或把第7、第9当作计分名次。FIFA排名来源：https://en.wikipedia.org/wiki/The_Best_FIFA_Football_Awards_2018',
    sortOrder: 12
  },
  {
    name: '法国荣誉军团骑士勋章',
    season: '2018',
    externalUrl: 'https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000037909703',
    remark:
      'Chevalier de la Légion d’honneur，法国国家荣誉，非足球竞技奖项。按人物荣誉表记2018；法令日期2018-12-31，公报公布2019-01-01，不当作实际授勋仪式日期。已核人物荣誉表及法令引用信息；法令官网本轮出现访问验证，未直读名单正文，保留该来源限制。补充来源：https://en.wikipedia.org/wiki/Rapha%C3%ABl_Varane#Honours',
    sortOrder: 13
  }
].map((row) => ({ ...row, remark: `${authorization}${row.remark}`, score: 0, isScoring: false }));
const snapshotInclude = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  const players = await prisma.player.findMany({ where: { uid }, include: snapshotInclude });
  assert.equal(players.length, 1, '瓦拉内UID必须唯一');
  const before = players[0];
  assert.equal(before.chineseName, '拉斐尔·瓦拉内');
  assert.equal(before.englishName, 'Raphaël Varane');
  const playerId = before.id;
  const service = new PlayersService(prisma);
  const getSummary = async () => {
    const row = (await service.findHonorSummary({ keyword: uid })).items.find(
      (r) => r.id === playerId
    );
    assert.ok(row);
    return row;
  };
  const baseline = await getSummary();
  const created = await prisma.$transaction(
    async (tx) => {
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({ where: { id: playerId }, include: snapshotInclude }),
        before,
        '球员资料已发生变化，停止以保护人工修改'
      );
      let count = 0;
      for (const achievement of achievements) {
        const matches = before.honors.filter((row) => row.name === achievement.name);
        assert.ok(matches.length <= 1, `成就重复：${achievement.name}`);
        if (matches[0]) {
          for (const key of Object.keys(achievement) as Array<keyof typeof achievement>)
            assert.equal(
              matches[0][key],
              achievement[key],
              `不覆盖人工成就：${achievement.name}/${key}`
            );
        } else if (verifyOnly) assert.fail(`缺少成就：${achievement.name}`);
        else if (!validateOnly) {
          await tx.playerHonor.create({ data: { playerId, ...achievement } });
          count += 1;
        }
      }
      const after = await tx.player.findUniqueOrThrow({
        where: { id: playerId },
        include: snapshotInclude
      });
      assert.equal(after.honors.length, before.honors.length + count);
      for (const honor of before.honors)
        assert.deepEqual(
          after.honors.find((row) => row.id === honor.id),
          honor
        );
      assert.deepEqual(
        { ...after, honors: before.honors },
        before,
        '不得修改资料、经历、奖杯、奖项和PA'
      );
      return count;
    },
    { timeout: 20000 }
  );
  const summary = await getSummary();
  assert.deepEqual(summary, baseline, '仅展示成就不得改变计分与演算统计');
  if (!validateOnly) {
    const detail = await service.findOne(playerId);
    const rows = detail.honors.filter((row) => achievements.some((seed) => seed.name === row.name));
    assert.equal(rows.length, 4);
    assert.ok(rows.every((row) => row.score === 0 && row.isScoring === false));
    assert.equal(detail.teamHonors.length, before.teamHonors.length);
    assert.equal(detail.personalHonors.length, before.awardRecipients.length);
    assert.equal(detail.pa, before.pa);
    assert.equal(detail.honorScore, summary.totalScore);
    const list = (await service.findHonorListSummary({ keyword: uid })).items.find(
      (row) => row.id === playerId
    );
    assert.ok(list);
    assert.equal(list.totalScore, summary.totalScore);
    assert.equal(list.achievementCount, summary.achievementCount);
  }
  console.log(
    JSON.stringify({
      mode: validateOnly ? '预检' : verifyOnly ? '回读' : '录入',
      created,
      achievements: achievements.map(({ name, season, score, isScoring }) => ({
        name,
        season,
        score,
        isScoring
      })),
      totalScore: summary.totalScore,
      achievementScore: summary.achievementScore,
      pa: summary.pa
    })
  );
}

void runSeed(prisma, main);
