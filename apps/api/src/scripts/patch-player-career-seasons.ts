import assert from 'node:assert/strict';
import { PrismaClient } from '@prisma/client';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaClient();
const validateOnly = process.argv.includes('--validate-only');

// 仅补充已核实的首末赛季，不改效力年份、生涯统计或荣誉关联。
const patches = [
  {
    uid: '7740170',
    clubUid: '1135',
    startYear: 1960,
    endYear: 1978,
    startSeason: '1960-61',
    endSeason: '1977-78',
    source: 'https://en.wikipedia.org/wiki/Giacinto_Facchetti#Career_statistics'
  },
  {
    uid: '41060321',
    clubUid: '1135',
    startYear: 1988,
    endYear: 1992,
    startSeason: '1988-89',
    endSeason: '1991-92',
    source: 'https://en.wikipedia.org/wiki/Andreas_Brehme#Career_statistics'
  },
  {
    uid: '52',
    clubUid: '1099',
    startYear: 1977,
    endYear: 1997,
    startSeason: '1977-78',
    endSeason: '1996-97',
    source: 'https://en.wikipedia.org/wiki/Franco_Baresi#Career_statistics'
  },
  {
    uid: '41043865',
    clubUid: '992',
    startYear: 1990,
    endYear: 1999,
    startSeason: '1990-91',
    endSeason: '1998-99',
    source: 'https://en.wikipedia.org/wiki/Edwin_van_der_Sar#Career_statistics'
  },
  {
    uid: '41043865',
    clubUid: '1139',
    startYear: 1999,
    endYear: 2001,
    startSeason: '1999-00',
    endSeason: '2000-01',
    source: 'https://en.wikipedia.org/wiki/Edwin_van_der_Sar#Career_statistics'
  },
  {
    uid: '41043865',
    clubUid: '654',
    startYear: 2001,
    endYear: 2005,
    startSeason: '2001-02',
    endSeason: '2004-05',
    source: 'https://en.wikipedia.org/wiki/Edwin_van_der_Sar#Career_statistics'
  },
  {
    uid: '41043865',
    clubUid: '680',
    startYear: 2005,
    endYear: 2011,
    startSeason: '2005-06',
    endSeason: '2010-11',
    source: 'https://en.wikipedia.org/wiki/Edwin_van_der_Sar#Career_statistics'
  },
  {
    uid: '41024067',
    clubUid: '680',
    startYear: 1962,
    endYear: 1973,
    startSeason: '1962-63',
    endSeason: '1972-73',
    source: 'https://en.wikipedia.org/wiki/Denis_Law#Career_statistics'
  },
  {
    uid: '5626211',
    clubUid: '82',
    startYear: 1981,
    endYear: 1982,
    startSeason: '1981',
    endSeason: '1981',
    source: 'https://en.wikipedia.org/wiki/Diego_Maradona#Career_statistics'
  },
  {
    uid: '5626211',
    clubUid: '82',
    startYear: 1995,
    endYear: 1997,
    startSeason: '1995-96',
    endSeason: '1997-98',
    source: 'https://en.wikipedia.org/wiki/Diego_Maradona#Career_statistics'
  },
  {
    uid: '5626211',
    clubUid: '1708',
    startYear: 1982,
    endYear: 1984,
    startSeason: '1982-83',
    endSeason: '1983-84',
    source: 'https://en.wikipedia.org/wiki/Diego_Maradona#Career_statistics'
  },
  {
    uid: '5626211',
    clubUid: '1150',
    startYear: 1984,
    endYear: 1991,
    startSeason: '1984-85',
    endSeason: '1990-91',
    source: 'https://en.wikipedia.org/wiki/Diego_Maradona#Career_statistics'
  },
  {
    uid: '5626211',
    clubUid: '1759',
    startYear: 1992,
    endYear: 1993,
    startSeason: '1992-93',
    endSeason: '1992-93',
    source: 'https://en.wikipedia.org/wiki/Diego_Maradona#Career_statistics'
  },
  {
    uid: '2004697',
    clubUid: '735',
    startYear: 1995,
    endYear: 2001,
    startSeason: '1995-96',
    endSeason: '2000-01',
    source: 'https://en.wikipedia.org/wiki/Frank_Lampard#Career_statistics'
  },
  {
    uid: '2004697',
    clubUid: '630',
    startYear: 2001,
    endYear: 2014,
    startSeason: '2001-02',
    endSeason: '2013-14',
    source: 'https://en.wikipedia.org/wiki/Frank_Lampard#Career_statistics'
  },
  {
    uid: '2004697',
    clubUid: '679',
    startYear: 2014,
    endYear: 2015,
    startSeason: '2014-15',
    endSeason: '2014-15',
    source: 'https://en.wikipedia.org/wiki/Frank_Lampard#Career_statistics'
  },
  {
    uid: '108658',
    clubUid: '676',
    startYear: 1998,
    endYear: 2015,
    startSeason: '1998-99',
    endSeason: '2014-15',
    source: 'https://en.wikipedia.org/wiki/Steven_Gerrard#Career_statistics'
  },
  {
    uid: '41024067',
    clubUid: '664',
    startYear: 1956,
    endYear: 1960,
    startSeason: '1956-57',
    endSeason: '1959-60',
    source: 'https://en.wikipedia.org/wiki/Denis_Law#Career_statistics'
  },
  {
    uid: '41024067',
    clubUid: '679',
    startYear: 1960,
    endYear: 1961,
    startSeason: '1959-60',
    endSeason: '1960-61',
    source: 'https://en.wikipedia.org/wiki/Denis_Law#Career_statistics'
  },
  {
    uid: '41024067',
    clubUid: '1174',
    startYear: 1961,
    endYear: 1962,
    startSeason: '1961-62',
    endSeason: '1961-62',
    source: 'https://en.wikipedia.org/wiki/Denis_Law#Career_statistics'
  },
  {
    uid: '41024067',
    clubUid: '679',
    startYear: 1973,
    endYear: 1974,
    startSeason: '1973-74',
    endSeason: '1974-75',
    source:
      'https://www.mancity.com/news/club-news/club-news/2019/city-dna/city-dna-21-denis-has-done-it'
  },
  {
    uid: '41060321',
    clubUid: '949',
    startYear: 1980,
    endYear: 1981,
    startSeason: '1980-81',
    endSeason: '1980-81',
    source: 'https://en.wikipedia.org/wiki/Andreas_Brehme#Career_statistics'
  },
  {
    uid: '41060321',
    clubUid: '945',
    startYear: 1981,
    endYear: 1986,
    startSeason: '1981-82',
    endSeason: '1985-86',
    source: 'https://en.wikipedia.org/wiki/Andreas_Brehme#Career_statistics'
  },
  {
    uid: '41060321',
    clubUid: '915',
    startYear: 1986,
    endYear: 1988,
    startSeason: '1986-87',
    endSeason: '1987-88',
    source: 'https://en.wikipedia.org/wiki/Andreas_Brehme#Career_statistics'
  },
  {
    uid: '41060321',
    clubUid: '1749',
    startYear: 1992,
    endYear: 1993,
    startSeason: '1992-93',
    endSeason: '1992-93',
    source: 'https://en.wikipedia.org/wiki/Andreas_Brehme#Career_statistics'
  },
  {
    uid: '41060321',
    clubUid: '945',
    startYear: 1993,
    endYear: 1998,
    startSeason: '1993-94',
    endSeason: '1997-98',
    source: 'https://en.wikipedia.org/wiki/Andreas_Brehme#Career_statistics'
  },
  {
    uid: '65025628',
    clubUid: '713',
    startYear: 1988,
    endYear: 1992,
    startSeason: '1987-88',
    endSeason: '1991-92',
    source: 'https://en.wikipedia.org/wiki/Alan_Shearer#Career_statistics'
  },
  {
    uid: '65025628',
    clubUid: '612',
    startYear: 1992,
    endYear: 1996,
    startSeason: '1992-93',
    endSeason: '1995-96',
    source: 'https://en.wikipedia.org/wiki/Alan_Shearer#Career_statistics'
  },
  {
    uid: '65025628',
    clubUid: '688',
    startYear: 1996,
    endYear: 2006,
    startSeason: '1996-97',
    endSeason: '2005-06',
    source: 'https://en.wikipedia.org/wiki/Alan_Shearer#Career_statistics'
  }
];

async function main() {
  await prisma.$transaction(async (tx) => {
    for (const patch of patches) {
      const careers = await tx.playerCareer.findMany({
        where: {
          player: { uid: patch.uid },
          club: { uid: patch.clubUid },
          startYear: patch.startYear,
          endYear: patch.endYear,
          careerType: 'CLUB'
        }
      });
      const career = careers[0];
      assert.equal(careers.length, 1, `球员 ${patch.uid} 的俱乐部 ${patch.clubUid} 经历必须唯一`);
      assert.ok(career);
      assert.equal(career.startYear, patch.startYear);
      assert.equal(career.endYear, patch.endYear);
      assert.ok(career.startSeason === null || career.startSeason === patch.startSeason);
      assert.ok(career.endSeason === null || career.endSeason === patch.endSeason);

      const needsUpdate =
        career.startSeason !== patch.startSeason || career.endSeason !== patch.endSeason;
      if (!validateOnly && needsUpdate) {
        await tx.playerCareer.update({
          where: { id: career.id },
          data: { startSeason: patch.startSeason, endSeason: patch.endSeason }
        });
        const after = await tx.playerCareer.findUniqueOrThrow({ where: { id: career.id } });
        assert.deepEqual(after, {
          ...career,
          startSeason: patch.startSeason,
          endSeason: patch.endSeason,
          updatedAt: after.updatedAt
        });
      }
      console.log(JSON.stringify({ ...patch, careerId: career.id, needsUpdate, validateOnly }));
    }
  });
}

void runSeed(prisma, main);
