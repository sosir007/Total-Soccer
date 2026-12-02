import assert from 'node:assert/strict';
import { PrismaClient } from '@prisma/client';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaClient();
const validateOnly = process.argv.includes('--validate-only');
const uid = '40030289';
const madridSource =
  'https://www.realmadrid.com/en-US/the-club/history/football-legends/ricardo-zamora-martinez';
const barcelonaSource =
  'https://www.fcbarcelona.com/en/club/news/1231318/100-years-since-josep-samitier-and-ricardo-zamora-made-their-debuts';
const espanyolSource = 'https://www.periquito.cat/html/zamora.html';
const espanyolHistory = 'https://hallofameperico.com/2009/07/25/ricardo-zamora-martinez/';

const patches = [
  {
    clubUid: '1725',
    startYear: 1916,
    endYear: 1919,
    startSeason: '1915-16',
    endSeason: '1918-19',
    note: `赛季范围含1916年4月随一线队巡回友谊赛的首秀，正式赛事逐季记录从1916-17开始。来源：${espanyolHistory} 。原48场暂保留：正式赛事统计存在分歧，Periquito逐季记录为29场，西语维基对应记录为32场，尚未统一核准。`
  },
  {
    clubUid: '1708',
    startYear: 1919,
    endYear: 1922,
    startSeason: '1918-19',
    endSeason: '1921-22',
    note: `巴萨官方确认一线队首秀为1919-05-31友谊赛，故效力时间线含1918-19；正式赛事逐季记录为1919-20至1921-22。来源：${barcelonaSource} 。原38场暂保留：西语维基分项表为36场，俱乐部简介128场未区分正式与非正式比赛，不直接替换；正式比赛总场次仍待核准。`
  },
  {
    clubUid: '1725',
    startYear: 1922,
    endYear: 1930,
    startSeason: '1922-23',
    endSeason: '1929-30',
    note: `逐季档案在1922-23记有2场加泰罗尼亚锦标赛出场，效力年份仍为1922-1930；该季存在注册争议与部分比赛被取消的历史情况。来源：${espanyolSource} ；${espanyolHistory} 。原126场暂保留：逐季正式赛事合计与其他历史统计存在差异，尚未统一核准。`
  },
  {
    clubUid: '1736',
    startYear: 1930,
    endYear: 1936,
    startSeason: '1930-31',
    endSeason: '1935-36',
    appearances: 152,
    note: `皇马官方记录152场；正式赛事分项为西甲82场、国王杯30场、地区赛事40场。首季1930-31，最后一场为1936年杯赛决赛。来源：${madridSource} ；https://es.wikipedia.org/wiki/Ricardo_Zamora#Clubes 。`
  }
];

function appendNote(existing: string | null, note: string) {
  return existing?.includes(note) ? existing : [existing, note].filter(Boolean).join('\n');
}

async function main() {
  await prisma.$transaction(async (tx) => {
    const players = await tx.player.findMany({
      where: { uid },
      include: { careers: { include: { club: true } }, paEvaluation: true }
    });
    assert.equal(players.length, 1, '萨莫拉UID必须唯一');
    const player = players[0]!;
    assert.equal(player.chineseName, '里卡多·萨莫拉');
    const evaluation = player.paEvaluation;
    assert.ok(evaluation, '必须保留现有演算记录');
    const clubCareers = player.careers.filter((career) => career.careerType === 'CLUB');
    assert.equal(clubCareers.length, 4, '仅修正现有四段经历，不新增尼斯');

    for (const patch of patches) {
      const matches = clubCareers.filter(
        (career) =>
          career.club?.uid === patch.clubUid &&
          career.startYear === patch.startYear &&
          career.endYear === patch.endYear
      );
      assert.equal(matches.length, 1, `经历必须唯一：${patch.clubUid}/${patch.startYear}`);
      const career = matches[0]!;
      const data = {
        startSeason: patch.startSeason,
        endSeason: patch.endSeason,
        ...(patch.appearances !== undefined ? { appearances: patch.appearances } : {}),
        remark: appendNote(career.remark, patch.note)
      };
      if (!validateOnly) await tx.playerCareer.update({ where: { id: career.id }, data });
      console.log(JSON.stringify({ club: career.club!.name, ...data, validateOnly }));
    }

    const summaryNote =
      '出场统计核对：仅汇总当前保留的俱乐部经历，不含尼斯。皇马已核为全部正式比赛152场；西班牙人两段48/126场及巴萨38场因来源差异暂保留，尚未统一为全部正式比赛口径。因此俱乐部汇总为当前录入数合计，不能视为已核准的完整生涯正式比赛总场次。';
    const profileData = {
      deathDate: Date.UTC(1978, 8, 8),
      deceased: true,
      height: 181,
      remark: appendNote(player.remark, summaryNote)
    };
    const coreEvaluation = evaluation.coreEvaluation?.replace(
      '世界杯季军（1934）',
      '世界杯八强（1934）'
    );
    assert.ok(coreEvaluation?.includes('世界杯八强（1934）'));
    if (!validateOnly) {
      await tx.player.update({ where: { id: player.id }, data: profileData });
      await tx.playerPaEvaluation.update({
        where: { id: evaluation.id },
        data: { coreEvaluation }
      });
      const after = await tx.player.findUniqueOrThrow({
        where: { id: player.id },
        include: { careers: true, paEvaluation: true }
      });
      assert.equal(after.weight, player.weight);
      assert.equal(after.pa, player.pa);
      assert.equal(after.careers.length, player.careers.length);
      const beforeClub = clubCareers.find((career) => career.club?.uid === '1736')!;
      assert.equal(after.careers.find((career) => career.id === beforeClub.id)?.appearances, 152);
      for (const before of player.careers) {
        const saved = after.careers.find((career) => career.id === before.id)!;
        assert.equal(saved.startYear, before.startYear);
        assert.equal(saved.endYear, before.endYear);
        assert.equal(saved.isRepresentative, before.isRepresentative);
        assert.equal(saved.isLegend, before.isLegend);
        if (before.id !== beforeClub.id) assert.equal(saved.appearances, before.appearances);
      }
      const total = after.careers
        .filter((career) => career.careerType === 'CLUB')
        .reduce((sum, career) => sum + (career.appearances ?? 0), 0);
      console.log(JSON.stringify({ uid, height: after.height, weight: after.weight, total }));
    }
  });
}

void runSeed(prisma, main);
