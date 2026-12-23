import assert from 'node:assert/strict';
import test from 'node:test';
import {
  AFRO_ASIAN_CUP_OF_NATIONS_CODE as code,
  AFRO_ASIAN_CUP_OF_NATIONS_COUNTRIES as countries,
  AFRO_ASIAN_CUP_OF_NATIONS_EXPECTED_COUNTS as counts,
  AFRO_ASIAN_CUP_OF_NATIONS_RESULTS as results
} from '../src/scripts/data/competition-results/national-team/global/afro-asian-cup-of-nations.js';
import { buildFinalOnlyStandings as buildStandings } from '../src/scripts/helpers/competition-seed.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (year: number) => results.find((row) => row.year === year)!;

test('只录7届正式授杯赛事，1978未完成及其他取消届次不授冠军', () => {
  assert.deepEqual(
    results.map((row) => row.year),
    [1985, 1987, 1991, 1993, 1995, 1997, 2007]
  );
  for (const year of [1978, 1988, 1989, 1999, 2001, 2003, 2005, 2008])
    assert.equal(edition(year), undefined);
  for (const row of results) {
    assert.equal(row.name, String(row.year));
    assert.equal(row.season, String(row.year));
    assert.equal(row.mode, 'FINAL_ONLY');
    assert.equal(row.quantity, 2);
    assert.equal(row.championShare, null);
    assert.equal(row.championGroupKey, null);
    assert.equal(buildStandings(row).length, 2);
    assert.match(row.externalUrl!, new RegExp(`asafr.html#${String(row.year).slice(-2)}$`));
  }
});

test('延期比赛保留1987与1997届次，不重复记作1988或1999荣誉', () => {
  assert.equal(edition(1987).champion, '韩国');
  assert.equal(edition(1987).runnerUp, '埃及');
  assert.match(edition(1987).remark!, /1988-01-06.*加时1-1.*点球4-3/);
  assert.match(edition(1987).remark!, /RSSSF简表列0-0.*采用详细记录/);
  assert.equal(edition(1997).champion, '南非');
  assert.equal(edition(1997).runnerUp, '沙特阿拉伯');
  assert.match(edition(1997).remark!, /1999-09-18.*1999-09-30/);
  assert.match(edition(1997).remark!, /原定1999届埃及对伊朗后来取消/);
});

test('两回合只计一个最终冠军，1991客场进球及1995亚运冠军资格保留', () => {
  assert.equal(edition(1985).champion, '喀麦隆');
  assert.match(edition(1985).remark!, /总比分5-3/);
  assert.equal(edition(1991).champion, '阿尔及利亚');
  assert.equal(edition(1991).runnerUp, '伊朗');
  assert.match(edition(1991).remark!, /总比分2-2.*客场进球夺冠/);
  assert.equal(edition(1995).champion, '尼日利亚');
  assert.equal(edition(1995).runnerUp, '乌兹别克斯坦');
  assert.match(edition(1995).remark!, /总比分4-2.*1994亚运会冠军/);
});

test('2007挑战杯复办归同一赛事，日本1993与2007两冠，所有14条完整关联', () => {
  const expected: Record<string, [number[], number[]]> = {
    喀麦隆: [[1985], []],
    沙特阿拉伯: [[], [1985, 1997]],
    韩国: [[1987], []],
    埃及: [[], [1987, 2007]],
    阿尔及利亚: [[1991], []],
    伊朗: [[], [1991]],
    日本: [[1993, 2007], []],
    科特迪瓦: [[], [1993]],
    尼日利亚: [[1995], []],
    乌兹别克斯坦: [[], [1995]],
    南非: [[1997], []]
  };
  assert.match(edition(2007).remark!, /AFC Asia\/Africa Challenge Cup.*日本4-1埃及/);
  assert.equal(countries.length, 11);
  assert.equal(new Set(countries.map((row) => row.uid)).size, 11);
  const rows = results.flatMap(buildStandings);
  assert.equal(rows.length, 14);
  assert.equal(rows.filter((row) => row.placement === 'CHAMPION').length, 7);
  assert.equal(rows.filter((row) => row.placement === 'RUNNER_UP').length, 7);
  assert.ok(rows.every((row) => countries.some((country) => country.name === row.countryName)));
  for (const country of countries) {
    const actual = ['champion', 'runnerUp'].map((field) =>
      results
        .filter((row) => row[field as 'champion' | 'runnerUp'] === country.name)
        .map((row) => row.year)
    );
    assert.deepEqual(actual, expected[country.name], country.name);
    assert.deepEqual(
      actual.map((row) => row.length),
      counts[country.name]
    );
  }
  assert.equal(
    rows.reduce((sum, row) => sum + (row.placement === 'CHAMPION' ? 3 : 1.5), 0),
    31.5
  );
  assert.equal(countries.filter((row) => row.confederationCode === 'AFC').length, 5);
  assert.equal(countries.filter((row) => row.confederationCode === 'CAF').length, 6);
});

test('唯一注册为国家队自定义范围，与非亚俱乐部赛事及欧美杯分别建档', () => {
  assert.equal(code, 'AFRO_ASIAN_CUP_OF_NATIONS');
  const entries = COMPETITION_SEEDS.filter((row) => row.key === 'afro-asian-cup-of-nations');
  assert.equal(entries.length, 1);
  assert.equal(entries[0].target, 'national-team');
  assert.equal(entries[0].scope, 'custom');
  assert.equal(entries[0].dataKind, 'competition-results');
  assert.deepEqual(entries[0].dataFiles, [
    'src/scripts/data/competition-results/national-team/global/afro-asian-cup-of-nations.ts'
  ]);
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'finalissima').length, 1);
});
