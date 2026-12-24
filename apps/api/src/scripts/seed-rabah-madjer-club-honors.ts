import assert from 'node:assert/strict';
import { CompetitionStandingPlacement, PrismaClient } from '@prisma/client';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaClient();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));

const rows = [
  ['FRANCE_LIGUE_2', '1979-80', '图尔', 'RUNNER_UP'],
  ['FRANCE_LIGUE_2', '1983-84', '图尔', 'CHAMPION'],
  ['QATAR_STARS_LEAGUE', '1972-73', '卡塔尔体育', 'CHAMPION'],
  ['QATAR_STARS_LEAGUE', '1976-77', '卡塔尔体育', 'CHAMPION'],
  ['QATAR_STARS_LEAGUE', '1984-85', '卡塔尔体育', 'RUNNER_UP'],
  ['QATAR_STARS_LEAGUE', '1991-92', '卡塔尔体育', 'RUNNER_UP'],
  ['QATAR_STARS_LEAGUE', '2001-02', '卡塔尔体育', 'RUNNER_UP'],
  ['QATAR_STARS_LEAGUE', '2002-03', '卡塔尔体育', 'CHAMPION'],
  ['QATAR_STARS_LEAGUE', '2003-04', '卡塔尔体育', 'RUNNER_UP'],
  ['QATAR_STARS_LEAGUE', '2005-06', '卡塔尔体育', 'RUNNER_UP'],
  ['QATAR_EMIR_CUP', '1973-74', '卡塔尔体育', 'CHAMPION'],
  ['QATAR_EMIR_CUP', '1975-76', '卡塔尔体育', 'CHAMPION'],
  ['QATAR_EMIR_CUP', '1980-81', '卡塔尔体育', 'RUNNER_UP'],
  ['QATAR_EMIR_CUP', '1988-89', '卡塔尔体育', 'RUNNER_UP'],
  ['QATAR_EMIR_CUP', '2000-01', '卡塔尔体育', 'RUNNER_UP'],
  ['QATAR_EMIR_CUP', '2003-04', '卡塔尔体育', 'RUNNER_UP'],
  ['QATAR_EMIR_CUP', '2023-24', '卡塔尔体育', 'RUNNER_UP'],
  ['QATAR_CUP', '2002', '卡塔尔体育', 'CHAMPION'],
  ['QATAR_CUP', '2004', '卡塔尔体育', 'CHAMPION'],
  ['QATAR_CUP', '2006', '卡塔尔体育', 'RUNNER_UP'],
  ['QATAR_CUP', '2009', '卡塔尔体育', 'CHAMPION'],
  ['QATAR_SHEIKH_JASSIM_CUP', '1983-84', '卡塔尔体育', 'CHAMPION'],
  ['QATAR_SHEIKH_JASSIM_CUP', '1984-85', '卡塔尔体育', 'CHAMPION'],
  ['QATAR_SHEIKH_JASSIM_CUP', '1987-88', '卡塔尔体育', 'CHAMPION'],
  ['QATAR_SHEIKH_JASSIM_CUP', '1995-96', '卡塔尔体育', 'CHAMPION'],
  ['QATAR_SHEIKH_JASSIM_CUP', '2002-03', '卡塔尔体育', 'RUNNER_UP'],
  ['QATAR_SHEIKH_JASSIM_CUP', '2004-05', '卡塔尔体育', 'RUNNER_UP'],
  ['QATAR_QSL_CUP', '2013-14', '卡塔尔体育', 'CHAMPION']
] as const;

const placementMap = {
  CHAMPION: CompetitionStandingPlacement.CHAMPION,
  RUNNER_UP: CompetitionStandingPlacement.RUNNER_UP
} as const;

async function main() {
  const clubs = await prisma.club.findMany({ where: { name: { in: ['图尔', '卡塔尔体育'] } } });
  assert.equal(clubs.length, 2, '图尔和卡塔尔体育必须先入库');
  const clubByName = new Map(clubs.map((club) => [club.name, club]));
  assert.equal(clubByName.size, 2);
  assert.equal(clubByName.get('图尔')!.country, '法国');
  assert.equal(clubByName.get('卡塔尔体育')!.country, '卡塔尔');
  assert.equal(rows.length, 28);
  const codes = [...new Set(rows.map(([code]) => code))];
  const competitions = await prisma.competition.findMany({
    where: { code: { in: codes } },
    include: { editions: true }
  });
  assert.equal(competitions.length, codes.length, '赛事本体不完整，不创建新赛事');
  const prepared = rows.map(([code, editionName, clubName, placement]) => {
    const competition = competitions.find((item) => item.code === code)!;
    const edition = competition.editions.find((item) => item.name === editionName);
    assert.ok(edition, `${code}/${editionName}届次不存在`);
    const club = clubByName.get(clubName)!;
    assert.ok(edition.externalUrl, '必须保留赛事已有来源链接');
    const supplement = `补录：${clubName}本届${placement === 'CHAMPION' ? '冠军' : '亚军'}已关联；原备注中该队未入库的描述为补录前状态。`;
    return {
      code,
      editionName,
      editionId: edition.id,
      clubId: club.id,
      clubName,
      placement: placementMap[placement],
      editionRemark: edition.remark?.includes(supplement)
        ? edition.remark
        : [edition.remark, supplement].filter(Boolean).join(' '),
      remark: `补关联库内已有赛事名次；${clubName === '卡塔尔体育' ? 'Al-Esteqlal为该俱乐部1981年前历史名称，Qatar FC/Qatar SC为同队来源名。' : '来源名次为图尔，按现有法乙历史名次关联。'}来源：${edition.externalUrl}`
    };
  });
  for (const item of prepared) {
    const existing = await prisma.competitionStanding.findMany({
      where: { editionId: item.editionId, placement: item.placement }
    });
    assert.ok(existing.length <= 1, '目标名次重复');
    if (existing[0]) {
      assert.equal(
        existing[0].clubId,
        item.clubId,
        `${item.code}/${item.editionName}已有其他球队占据该名次`
      );
      assert.equal(existing[0].standingOrder, 0);
    }
  }
  if (validateOnly) {
    console.log(`预检通过：待关联${prepared.length}条已有赛事名次，不创建赛事。`);
    return;
  }
  if (!verifyOnly) {
    await prisma.$transaction(
      async (tx) => {
        const before = await tx.competitionStanding.findMany({ orderBy: { id: 'asc' } });
        const playerHonors = await tx.playerTeamHonor.count();
        for (const item of prepared) {
          const existing = await tx.competitionStanding.findFirst({
            where: { editionId: item.editionId, placement: item.placement, standingOrder: 0 }
          });
          if (!existing)
            await tx.competitionStanding.create({
              data: {
                editionId: item.editionId,
                placement: item.placement,
                standingOrder: 0,
                clubId: item.clubId,
                remark: item.remark
              }
            });
          else assert.equal(existing.clubId, item.clubId, '名次在预检后发生变化');
          const edition = await tx.competitionEdition.findUniqueOrThrow({
            where: { id: item.editionId }
          });
          if (edition.remark !== item.editionRemark)
            await tx.competitionEdition.update({
              where: { id: item.editionId },
              data: { remark: item.editionRemark }
            });
        }
        assert.equal(await tx.playerTeamHonor.count(), playerHonors, '不自动向球员授予荣誉');
        assert.deepEqual(
          await tx.competitionStanding.findMany({
            where: { id: { in: before.map((row) => row.id) } },
            orderBy: { id: 'asc' }
          }),
          before,
          '所有已有名次必须原样保留'
        );
      },
      { timeout: 30000 }
    );
  }
  for (const item of prepared) {
    const saved = await prisma.competitionStanding.findFirst({
      where: { editionId: item.editionId, placement: item.placement, standingOrder: 0 }
    });
    assert.equal(saved?.clubId, item.clubId);
    assert.equal(
      (await prisma.competitionEdition.findUniqueOrThrow({ where: { id: item.editionId } })).remark,
      item.editionRemark
    );
  }
  console.log(
    `${verifyOnly ? '回读' : '录入'}通过：图尔1冠1亚2条、卡塔尔体育13冠13亚26条，共${prepared.length}条赛事荣誉关联。`
  );
}

void runSeed(prisma, main);
