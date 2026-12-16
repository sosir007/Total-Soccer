import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { ClubsService } from '../clubs/clubs.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
// 2026-12-15全库盘点：只补自然年经历的空字段，不重新推定已有赛季或年中转会。
const patches = [
  {
    id: 'cmrvj30v90000kneop4c77s1z',
    player: '贝利（Pelé）',
    club: '桑托斯',
    start: 1956,
    end: 1974
  },
  {
    id: 'cmrvj30v90001kneo9ddx8rne',
    player: '贝利（Pelé）',
    club: '纽约宇宙',
    start: 1975,
    end: 1977
  },
  {
    id: 'cmsmv6p630008knyj402gx0uv',
    player: '迭戈·马拉多纳',
    club: '阿根廷青年人',
    start: 1976,
    end: 1981
  },
  {
    id: 'cmtr08qbs0006knxlkhve83zh',
    player: '史蒂文·杰拉德',
    club: '洛杉矶银河',
    start: 2015,
    end: 2016
  },
  {
    id: 'cmx338x3y0006kn10w9ukp60x',
    player: '贾尔马·桑托斯',
    club: '葡萄牙人',
    start: 1948,
    end: 1959
  },
  {
    id: 'cmx338x3y0007kn10v9f0z1jj',
    player: '贾尔马·桑托斯',
    club: '帕尔梅拉斯',
    start: 1959,
    end: 1968
  },
  {
    id: 'cmx338x3y0009kn1075jyj4re',
    player: '贾尔马·桑托斯',
    club: '巴拉纳竞技',
    start: 1969,
    end: 1970
  },
  {
    id: 'cmu132cc1000hkn61mzy7h4t3',
    player: '弗兰克·兰帕德',
    club: '纽约城FC',
    start: 2015,
    end: 2016
  }
];
const include = {
  player: { select: { chineseName: true } },
  club: { select: { name: true, country: true } }
};

async function main() {
  const before = await prisma.playerCareer.findMany({ orderBy: { id: 'asc' } });
  const clubCareers = before.filter((row) => row.careerType === 'CLUB');
  assert.equal(clubCareers.length, 96, '俱乐部经历总数有变，请重新盘点');
  const playerIds = [...new Set(clubCareers.map((row) => row.playerId))];
  const players = new PlayersService(prisma);
  const scoreBefore = await players.findHonorSummary({ pageSize: '1000' });
  const profileBefore = await prisma.player.findMany({
    where: { id: { in: playerIds } },
    orderBy: { id: 'asc' },
    include: {
      paEvaluation: true,
      paAdjustmentEntries: { orderBy: { id: 'asc' } },
      teamHonors: { orderBy: { id: 'asc' } },
      honors: { orderBy: { id: 'asc' } },
      awardRecipients: { orderBy: { id: 'asc' } }
    }
  });
  let updated = 0;
  await prisma.$transaction(
    async (tx) => {
      assert.deepEqual(
        await tx.playerCareer.findMany({ orderBy: { id: 'asc' } }),
        before,
        '经历已被修改，停止'
      );
      for (const row of clubCareers.filter((row) => !row.startSeason || !row.endSeason))
        assert.ok(
          patches.some((patch) => patch.id === row.id),
          `未纳入清单的缺失经历：${row.id}`
        );
      for (const patch of patches) {
        const row = await tx.playerCareer.findUniqueOrThrow({ where: { id: patch.id }, include });
        assert.equal(row.careerType, 'CLUB');
        assert.equal(row.player.chineseName, patch.player);
        assert.equal(row.club?.name, patch.club);
        assert.ok(['巴西', '美国', '阿根廷'].includes(row.club?.country ?? ''));
        assert.equal(row.startYear, patch.start);
        assert.equal(row.endYear, patch.end);
        assert.ok(
          !row.startSeason || row.startSeason === String(patch.start),
          '不覆盖已有开始赛季'
        );
        assert.ok(!row.endSeason || row.endSeason === String(patch.end), '不覆盖已有结束赛季');
        if (verifyOnly) {
          assert.equal(row.startSeason, String(patch.start));
          assert.equal(row.endSeason, String(patch.end));
        } else if (!validateOnly && (!row.startSeason || !row.endSeason)) {
          await tx.playerCareer.update({
            where: { id: row.id },
            data: { startSeason: String(patch.start), endSeason: String(patch.end) }
          });
          updated++;
        }
      }
      if (!validateOnly) {
        const after = await tx.playerCareer.findMany({ orderBy: { id: 'asc' } });
        assert.equal(after.length, before.length);
        for (const [index, row] of after.entries()) {
          const original = before[index];
          const patch = patches.find((patch) => patch.id === row.id);
          if (patch) {
            assert.equal(row.startSeason, String(patch.start));
            assert.equal(row.endSeason, String(patch.end));
            assert.deepEqual(
              {
                ...row,
                startSeason: original.startSeason,
                endSeason: original.endSeason,
                updatedAt: original.updatedAt
              },
              original
            );
          } else assert.deepEqual(row, original, '不得修改其他经历（含国家队）');
        }
        assert.ok(
          after
            .filter((row) => row.careerType === 'CLUB')
            .every((row) => row.startSeason && row.endSeason)
        );
      }
    },
    { timeout: 30000 }
  );
  assert.deepEqual(
    await prisma.player.findMany({
      where: { id: { in: playerIds } },
      orderBy: { id: 'asc' },
      include: {
        paEvaluation: true,
        paAdjustmentEntries: { orderBy: { id: 'asc' } },
        teamHonors: { orderBy: { id: 'asc' } },
        honors: { orderBy: { id: 'asc' } },
        awardRecipients: { orderBy: { id: 'asc' } }
      }
    }),
    profileBefore,
    '不得修改球员资料、PA和荣誉'
  );
  assert.deepEqual(
    await players.findHonorSummary({ pageSize: '1000' }),
    scoreBefore,
    '不得改变荣誉计分'
  );
  if (!validateOnly) {
    const clubs = new ClubsService(prisma, new CatalogStatsService(prisma));
    const affectedClubIds = [
      ...new Set(
        clubCareers
          .filter((row) => patches.some((patch) => patch.id === row.id))
          .map((row) => row.clubId!)
      )
    ];
    for (const clubId of affectedClubIds) {
      const detail = await clubs.findOne(clubId);
      const expected = clubCareers.filter((row) => row.clubId === clubId && row.showInClubProfile);
      const lines = detail.careerTimeline.flatMap((group) => group.items);
      for (const row of expected) {
        const line = lines.find((line) => line.player.id === row.playerId);
        assert.ok(line, '球队时间线必须包含展示的经历');
        const saved = await prisma.playerCareer.findUniqueOrThrow({ where: { id: row.id } });
        assert.ok(
          line.careerPeriods?.some(
            (period) =>
              period.startSeason === saved.startSeason && period.endSeason === saved.endSeason
          ),
          '时间线必须携带回填后的赛季'
        );
      }
    }
  }
  console.log(
    JSON.stringify({
      mode: validateOnly ? '预检' : verifyOnly ? '回读' : '录入',
      clubCareers: clubCareers.length,
      players: playerIds.length,
      updated,
      patches
    })
  );
}

void runSeed(prisma, main);
