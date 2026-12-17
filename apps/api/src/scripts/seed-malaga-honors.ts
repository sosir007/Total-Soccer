import assert from 'node:assert/strict';
import { PrismaClient } from '@prisma/client';
import {
  SPAIN_SEGUNDA_DIVISION_PATCHES,
  SPAIN_SEGUNDA_DIVISION_PATCH_METADATA
} from './data/competition-patches/club/domestic/spain-segunda-division.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaClient();
const targets = SPAIN_SEGUNDA_DIVISION_PATCHES.flatMap((patch) =>
  patch.standings.filter((row) => row.clubName === '马拉加').map((row) => ({ patch, row }))
);

function validateInput() {
  assert.deepEqual(
    targets.map(({ patch, row }) => [patch.name, row.placement, row.standingOrder]),
    [
      ['1998-99', 'CHAMPION', 1],
      ['2007-08', 'RUNNER_UP', 1],
      ['2018-19', 'THIRD_PLACE', 1]
    ],
    '现马拉加只应包含这三条西乙名次，不得混入旧CD Málaga'
  );
}

async function preflight() {
  const clubs = await prisma.club.findMany({
    where: { OR: [{ uid: '2096' }, { name: '马拉加' }] }
  });
  assert.equal(clubs.length, 1, '请先创建马拉加，且UID及名称必须唯一');
  const club = clubs[0];
  assert.equal(club.uid, '2096');
  assert.equal(club.name, '马拉加');
  const country = await prisma.country.findUniqueOrThrow({ where: { id: club.countryId! } });
  assert.equal(country.name, '西班牙');
  const federation = await prisma.confederation.findUniqueOrThrow({
    where: { id: club.federationId! }
  });
  assert.equal(federation.code, 'UEFA');
  const competition = await prisma.competition.findUniqueOrThrow({
    where: { code: 'SPAIN_SEGUNDA_DIVISION' },
    include: {
      editions: {
        where: { name: { in: targets.map(({ patch }) => patch.name!) } },
        include: {
          standings: { include: { club: true, _count: { select: { playerTeamHonors: true } } } }
        }
      }
    }
  });
  const entries = targets.map(({ patch, row }) => {
    const edition = competition.editions.find((item) => item.name === patch.name);
    assert.ok(edition, `${patch.name}届次必须已存在`);
    assert.equal(edition.standingMode, patch.standingMode);
    assert.equal(edition.externalUrl, patch.externalUrl);
    const matches = edition.standings.filter((item) => item.placement === row.placement);
    assert.ok(matches.length <= 1, `${patch.name}名次重复，停止写入`);
    const existing = matches[0];
    if (existing) {
      assert.equal(existing.standingOrder, row.standingOrder);
      assert.equal(existing.countryId, null);
      if (existing.clubId !== club.id) {
        assert.equal(existing.club?.name, row.replacesClubName, `${patch.name}名次被其他球队占用`);
        assert.equal(existing.club?.uid, '1726', '只允许更正皇家马略卡的误记名次');
        assert.equal(existing._count.playerTeamHonors, 0, '有关联球员荣誉，停止更正归属');
      }
    }
    return { patch, row, edition, existing };
  });
  return { club, competition, entries };
}

async function verify() {
  const { club, entries } = await preflight();
  for (const { patch, edition, existing } of entries) {
    assert.equal(existing?.clubId, club.id, `${patch.name}尚未补齐`);
    assert.equal(edition.remark, patch.remark);
  }
  const count = await prisma.competitionStanding.count({ where: { clubId: club.id } });
  assert.equal(count, 3);
  console.log('回读通过：马拉加UID2096，西乙1998-99冠军、2007-08亚军、2018-19季军，共三条。');
}

async function main() {
  validateInput();
  if (process.argv.includes('--validate-only')) {
    console.log('静态校验通过：现马拉加三条名次与旧CD Málaga完全分开。');
    return;
  }
  if (process.argv.includes('--verify-only')) return verify();
  const { club, competition, entries } = await preflight();
  if (process.argv.includes('--preflight-only')) {
    console.log('数据库预检通过：仅新增两条名次、更正一条无球员关联的误记名次。');
    return;
  }
  await prisma.$transaction(async (tx) => {
    for (const { patch, row, edition, existing } of entries) {
      const current = await tx.competitionStanding.findMany({
        where: { editionId: edition.id, placement: row.placement },
        include: { _count: { select: { playerTeamHonors: true } } }
      });
      assert.equal(current.length, existing ? 1 : 0, '预检后名次记录发生变化');
      if (existing) {
        assert.equal(current[0].id, existing.id);
        assert.equal(current[0].clubId, existing.clubId);
        if (existing.clubId !== club.id) {
          assert.equal(current[0]._count.playerTeamHonors, 0);
          await tx.competitionStanding.update({
            where: { id: existing.id },
            data: { clubId: club.id }
          });
        }
      } else {
        await tx.competitionStanding.create({
          data: {
            editionId: edition.id,
            placement: row.placement,
            standingOrder: row.standingOrder,
            clubId: club.id,
            remark: row.remark
          }
        });
      }
      if (edition.remark !== patch.remark) {
        await tx.competitionEdition.update({
          where: { id: edition.id },
          data: { remark: patch.remark }
        });
      }
    }
    const note = SPAIN_SEGUNDA_DIVISION_PATCH_METADATA.notes!.find((item) =>
      item.startsWith('2026-12-17')
    )!;
    if (!competition.dataRemark?.includes(note)) {
      await tx.competition.update({
        where: { id: competition.id },
        data: {
          dataRemark: [competition.dataRemark, note].filter(Boolean).join(' '),
          dataUpdatedAt: new Date('2026-12-17T00:00:00Z')
        }
      });
    }
  });
  await verify();
}

void runSeed(prisma, main);
