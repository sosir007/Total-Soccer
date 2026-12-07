import assert from 'node:assert/strict';
import { PlayerCareerType, PrismaClient } from '@prisma/client';
import { MANUAL_CLUB_SEEDS } from './data/manual-club-seeds.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaClient();

async function main() {
  const seed = MANUAL_CLUB_SEEDS.find((club) => club.name === '圣迭戈袜队');
  assert.ok(seed);
  const validateOnly = process.argv.includes('--validate-only');

  await prisma.$transaction(async (tx) => {
    const countries = await tx.country.findMany({ where: { name: seed.countryName } });
    const confederations = await tx.confederation.findMany({
      where: { code: seed.confederationCode }
    });
    const players = await tx.player.findMany({
      where: { uid: '5660995', chineseName: '乌戈·桑切斯', englishName: 'Hugo Sánchez' }
    });
    assert.equal(countries.length, 1, '美国实体必须唯一');
    assert.equal(confederations.length, 1, '中北美及加勒比海足联实体必须唯一');
    assert.equal(players.length, 1, '桑切斯UID及中英文名必须唯一匹配');
    const matches = await tx.club.findMany({
      where: { OR: [{ name: seed.name }, { externalUrl: seed.externalUrl }] }
    });
    assert.ok(matches.length <= 1, '圣迭戈袜队历史实体不能重复');
    const existing = matches[0];
    if (existing) {
      assert.equal(existing.uid, seed.uid);
      assert.equal(existing.name, seed.name);
      assert.equal(existing.englishName, seed.englishName);
    }
    const careers = existing
      ? await tx.playerCareer.findMany({
          where: {
            playerId: players[0].id,
            clubId: existing.id,
            careerType: PlayerCareerType.CLUB
          }
        })
      : [];
    assert.ok(careers.length <= 1, '桑切斯圣迭戈袜队经历不能重复');
    if (careers[0]) {
      assert.equal(careers[0].startYear, 1979);
      assert.equal(careers[0].endYear, 1980);
    }
    if (validateOnly) {
      console.log(
        `圣迭戈袜队核对通过；球队${existing ? '已存在' : '待新增'}，租借经历${careers.length ? '已存在' : '待新增'}。`
      );
      return;
    }

    const country = countries[0];
    const federation = confederations[0];
    const data = {
      uid: seed.uid,
      name: seed.name,
      englishName: seed.englishName,
      alias: seed.alias,
      externalUrl: seed.externalUrl,
      remark: seed.remark,
      exists: false,
      visibleInCatalog: false,
      countryId: country.id,
      countryUid: country.uid,
      country: country.name,
      federationId: federation.id,
      federation: federation.name
    };
    const club = existing
      ? await tx.club.update({ where: { id: existing.id }, data })
      : await tx.club.create({ data: { importKey: `manual-club:${seed.name}`, ...data } });

    if (!careers.length) {
      const order = await tx.playerCareer.aggregate({
        where: { playerId: players[0].id },
        _max: { sortOrder: true }
      });
      await tx.playerCareer.create({
        data: {
          playerId: players[0].id,
          careerType: PlayerCareerType.CLUB,
          clubId: club.id,
          startYear: 1979,
          endYear: 1980,
          startSeason: '1979',
          endSeason: '1980',
          position: 'ST',
          showInProfile: true,
          isLoan: true,
          sortOrder: (order._max.sortOrder ?? -1) + 1,
          remark:
            '1979、1980年夏季由墨西哥美洲狮短期租借参加室外NASL，非连续全年效力；赛季按自然年。出场/进球暂不填：维基信息框32场26球与NASL档案逐年常规赛统计（1979年10场6球、1980年9场7球）存在口径差异，全部正式比赛合计待核；助攻同样待核，不记0。来源：https://en.wikipedia.org/wiki/Hugo_S%C3%A1nchez#Pumas_UNAM ；https://nasljerseys.com/Players/S/Sanchez.Hugo.htm 。不自动关联球队室内或室外荣誉。'
        }
      });
    } else {
      await tx.playerCareer.update({ where: { id: careers[0].id }, data: { isLoan: true } });
    }
    console.log(`圣迭戈袜队（${club.id}）及桑切斯1979-1980租借经历已录入，未录荣誉。`);
  });
}

void runSeed(prisma, main);
