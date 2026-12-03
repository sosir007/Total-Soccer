import assert from 'node:assert/strict';
import { PlayerCareerType, PrismaClient } from '@prisma/client';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaClient();
const validateOnly = process.argv.includes('--validate-only');

async function main() {
  await prisma.$transaction(async (tx) => {
    const maradonaMatches = await tx.player.findMany({
      where: { uid: '5626211', englishName: 'Diego Maradona' },
      select: { id: true }
    });
    const lampardMatches = await tx.player.findMany({
      where: { uid: '2004697', englishName: 'Frank Lampard' },
      select: { id: true }
    });
    assert.equal(maradonaMatches.length, 1, '马拉多纳 UID/姓名必须唯一匹配');
    assert.equal(lampardMatches.length, 1, '兰帕德 UID/姓名必须唯一匹配');
    const maradona = maradonaMatches[0];
    const lampard = lampardMatches[0];

    const bocaCareers = await tx.playerCareer.findMany({
      where: {
        playerId: maradona.id,
        careerType: PlayerCareerType.CLUB,
        club: { uid: '82', name: '博卡青年' },
        startYear: 1981,
        endYear: 1982
      }
    });
    const swanseaClubs = await tx.club.findMany({
      where: { uid: '724', englishName: 'Swansea City' },
      select: { id: true }
    });
    assert.equal(bocaCareers.length, 1, '首次博卡经历必须唯一匹配');
    assert.equal(swanseaClubs.length, 1, '斯旺西城 UID/英文名必须唯一匹配');
    const swansea = swanseaClubs[0];
    const swanseaCareers = await tx.playerCareer.findMany({
      where: { playerId: lampard.id, careerType: PlayerCareerType.CLUB, clubId: swansea.id }
    });
    assert.ok(swanseaCareers.length <= 1, '斯旺西租借经历不能重复');
    const existing = swanseaCareers[0];
    if (existing) {
      assert.equal(existing.startYear, 1995);
      assert.equal(existing.endYear, 1996);
    }

    console.log(
      `租借补录核对：马拉多纳博卡1981-1982；兰帕德斯旺西1995-1996${existing ? '已存在' : '待新增'}。`
    );
    if (validateOnly) return;

    const boca = bocaCareers[0];
    const bocaSource = 'https://es.wikipedia.org/wiki/Diego_Maradona';
    if (!boca.isLoan || !boca.remark?.includes(bocaSource)) {
      await tx.playerCareer.update({
        where: { id: boca.id },
        data: {
          isLoan: true,
          remark: boca.remark?.includes(bocaSource)
            ? boca.remark
            : [boca.remark, `1981年首次加盟博卡为一年半租借。来源：${bocaSource}`]
                .filter(Boolean)
                .join('\n')
        }
      });
    }

    if (existing) {
      if (!existing.isLoan) {
        await tx.playerCareer.update({ where: { id: existing.id }, data: { isLoan: true } });
      }
    } else {
      const aggregate = await tx.playerCareer.aggregate({
        where: { playerId: lampard.id },
        _max: { sortOrder: true }
      });
      await tx.playerCareer.create({
        data: {
          playerId: lampard.id,
          careerType: PlayerCareerType.CLUB,
          clubId: swansea.id,
          startYear: 1995,
          endYear: 1996,
          startSeason: '1995-96',
          endSeason: '1995-96',
          appearances: 11,
          goals: 1,
          position: 'MC',
          showInProfile: true,
          isLoan: true,
          isRepresentative: false,
          isLegend: false,
          sortOrder: (aggregate._max.sortOrder ?? -1) + 1,
          remark:
            '1995年10月至1996年1月由西汉姆联租借至斯旺西城。正式赛事11场1球，其中联赛9场1球、英格兰联赛锦标赛2场0球。来源：https://en.wikipedia.org/wiki/Frank_Lampard#Career_statistics ；https://www.bbc.co.uk/sport/football/16656702 。曼城2014-2015为直接签约，不标租借：https://www.bbc.com/sport/football/30647043 。'
        }
      });
    }
  });
}

void runSeed(prisma, main);
