import assert from 'node:assert/strict';
import { CompetitionScopeType, CompetitionTargetType, PrismaClient } from '@prisma/client';
import { runCompetitionSeed, runSeed } from '../../../../helpers/competition-seed.js';
import { withStandingMode } from '../../../../helpers/competition-results.js';
import { CONFEDERATION_SEEDS } from '../../../../helpers/seed-data.js';
import {
  REQUIRED_COUNTRIES,
  HISTORICAL_COUNTRIES,
  OLYMPIC_RESULTS,
  buildOlympicMensFootballStandings
} from '../../../../data/competition-results/national-team/global/olympic-mens-football.js';

const prisma = new PrismaClient();
const CODE = 'OLYMPIC_MENS_FOOTBALL';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const earlyOnly = process.argv.includes('--early-only');
const editions = withStandingMode(OLYMPIC_RESULTS).map((result) => ({
  ...result,
  externalUrl: `https://en.wikipedia.org/wiki/Football_at_the_${result.year}_Summer_Olympics${(result.year ?? 0) >= 1996 ? '_%E2%80%93_Men%27s_tournament' : ''}`
}));
const selected = earlyOnly ? editions.filter((edition) => edition.year! < 1908) : editions;
const profile = {
  name: '奥运会男子足球赛',
  alias: '奥运男足',
  externalUrl: 'https://en.wikipedia.org/wiki/Football_at_the_Summer_Olympics',
  targetType: CompetitionTargetType.COUNTRY,
  scopeType: CompetitionScopeType.GLOBAL,
  category: '国际',
  level: '三级',
  format: '杯赛',
  description:
    '夏季奥林匹克运动会男子足球赛事，包含IOC承认的1900、1904早期俱乐部或临时代表队奖牌，1908起为国家或奥运代表队参赛，1992起实行U23限制并自1996允许三名超龄球员。奖牌按当届国家归档，不等同于成年A队比赛。',
  dataComplete: true,
  dataUpdatedAt: new Date('2026-12-07T00:00:00.000Z'),
  dataRemark:
    '1900-2024共28届110条最终名次。1900英国Upton Park FC金牌、法国Club Français银牌、比利时布鲁塞尔大学选拔队铜牌；1904加拿大Galt FC金牌，美国Christian Brothers College银牌及St. Rose Parish铜牌，两届各3队、无殿军。1900铜牌曾归混合队，现按比利时归档；英国不并英格兰，美国同届两支队分获银铜牌，不去重或分摊。沿用奥运阶段系数：1928年及以前3、1936-1980为2、1984-1988为1.5、1992起1。1896未办正式赛事、1906届间赛和1932未举办不纳入，不自动关联球员。',
  enabled: true,
  includeInStats: true,
  sortOrder: 2
};

async function verify() {
  const competition = await prisma.competition.findUniqueOrThrow({
    where: { code: CODE },
    include: { editions: { include: { standings: { include: { country: true } } } } }
  });
  assert.equal(competition.dataComplete, true);
  assert.equal(competition.dataRemark, profile.dataRemark);
  assert.equal(competition.editions.length, 28);
  assert.equal(competition.editions.flatMap((edition) => edition.standings).length, 110);
  for (const source of selected) {
    const edition = competition.editions.find((item) => item.name === `${source.year}年`);
    assert.ok(edition, `缺少${source.year}届`);
    assert.equal(edition.year, source.year);
    assert.equal(edition.host, source.host);
    assert.equal(edition.quantity, source.quantity);
    assert.equal(edition.standingMode, source.standingMode);
    assert.equal(edition.externalUrl, source.externalUrl);
    assert.equal(edition.remark, source.remark ?? null);
    assert.deepEqual(
      edition.standings
        .map((standing) => [
          standing.placement,
          standing.standingOrder,
          standing.country?.name,
          standing.remark
        ])
        .sort(),
      buildOlympicMensFootballStandings(source)
        .map((standing) => [
          standing.placement,
          'standingOrder' in standing ? standing.standingOrder : 0,
          standing.countryName,
          standing.remark
        ])
        .sort()
    );
  }
  console.log(
    `回读通过：奥运男足28届110条名次，已核对${selected.length}届，1904美国银铜牌分别保留。`
  );
}

async function main() {
  if (verifyOnly) return verify();
  assert.equal(editions.length, 28);
  assert.equal(editions.flatMap(buildOlympicMensFootballStandings).length, 110);
  // 常规校验不允许同一国家重复；仅1904允许不同美国代表队分获银铜牌。
  const special = editions.find((edition) => edition.year === 1904)!;
  assert.equal(special.quantity, 3);
  assert.equal(special.standingMode, 'LEAGUE_TOP_THREE');
  assert.deepEqual(
    buildOlympicMensFootballStandings(special).map((standing) => [
      standing.placement,
      standing.countryName
    ]),
    [
      ['CHAMPION', '加拿大'],
      ['RUNNER_UP', '美国'],
      ['THIRD_PLACE', '美国']
    ]
  );
  assert.ok(buildOlympicMensFootballStandings(special).every((standing) => standing.remark));
  const regular = selected.filter((edition) => edition.year !== 1904);
  const countryNames = new Set(
    selected.flatMap((edition) =>
      buildOlympicMensFootballStandings(edition).map((standing) => standing.countryName)
    )
  );
  const countries = earlyOnly
    ? REQUIRED_COUNTRIES.filter((country) => countryNames.has(country.name))
    : REQUIRED_COUNTRIES;
  const historicalCountries = earlyOnly ? [] : HISTORICAL_COUNTRIES;
  const options = {
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries,
    historicalCountries,
    competition: {
      code: CODE,
      create: { code: CODE, ...profile },
      update: { ...profile, confederationId: null, countryId: null },
      forceProfileFields: true
    },
    buildStandings: buildOlympicMensFootballStandings,
    completedMessage: '奥运男足赛事资料已更新。'
  };
  await runCompetitionSeed({
    ...options,
    editions: regular,
    expected: { editions: earlyOnly ? 1 : 27, standings: earlyOnly ? 3 : 107 },
    validateOnly: true
  });
  if (validateOnly) {
    console.log('1904专项校验通过：加拿大金牌、两支美国队各获银铜牌，无殿军。');
    return;
  }
  // 仅建立赛事与国家关联；名次采用增改模式，保留已关联球员的standingId。
  await runCompetitionSeed({
    ...options,
    editions: [],
    expected: { editions: 0, standings: 0 },
    validateOnly: false
  });
  await prisma.$transaction(async (tx) => {
    const competition = await tx.competition.findUniqueOrThrow({ where: { code: CODE } });
    const targets = await tx.country.findMany({ where: { name: { in: [...countryNames] } } });
    for (const name of countryNames)
      assert.equal(
        targets.filter((country) => country.name === name).length,
        1,
        `国家实体不唯一：${name}`
      );
    for (const source of selected) {
      const data = {
        year: source.year,
        host: source.host,
        quantity: source.quantity,
        standingMode: source.standingMode,
        externalUrl: source.externalUrl,
        remark: source.remark ?? null
      };
      const edition = await tx.competitionEdition.upsert({
        where: { competitionId_name: { competitionId: competition.id, name: `${source.year}年` } },
        create: { competitionId: competition.id, name: `${source.year}年`, ...data },
        update: data
      });
      const existing = await tx.competitionStanding.findMany({ where: { editionId: edition.id } });
      const standings = buildOlympicMensFootballStandings(source);
      assert.ok(
        existing.every((row) =>
          standings.some(
            (standing) =>
              row.placement === standing.placement &&
              row.standingOrder === ('standingOrder' in standing ? standing.standingOrder : 0)
          )
        ),
        `${source.year}存在清单外名次，停止以保留人工数据`
      );
      for (const standing of standings) {
        const country = targets.find((target) => target.name === standing.countryName)!;
        const standingOrder = 'standingOrder' in standing ? standing.standingOrder : 0;
        const matches = existing.filter(
          (row) => row.placement === standing.placement && row.standingOrder === standingOrder
        );
        assert.ok(matches.length <= 1, `${source.year}存在重复名次`);
        const current = matches[0];
        if (current) {
          assert.equal(
            current.countryId,
            country.id,
            `${source.year}名次已有其他国家，停止自动替换`
          );
          assert.equal(current.clubId, null);
          // 旧届次已有的人工备注不清空，早期两届补明确代表队说明。
          if (standing.remark != null && current.remark !== standing.remark) {
            await tx.competitionStanding.update({
              where: { id: current.id },
              data: { remark: standing.remark }
            });
          }
        } else {
          await tx.competitionStanding.create({
            data: {
              editionId: edition.id,
              placement: standing.placement,
              standingOrder,
              countryId: country.id,
              remark: standing.remark
            }
          });
        }
      }
    }
  });
  await verify();
}

void runSeed(prisma, main);
