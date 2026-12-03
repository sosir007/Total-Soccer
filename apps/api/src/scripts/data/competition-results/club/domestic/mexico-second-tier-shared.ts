import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';

export type MexicoSecondTierFinal = [season: string, champion: string, runnerUp: string];

const EXISTING_CLUBS: SeedClub[] = [
  { uid: '102355', name: '托卢卡体育' },
  { uid: '1256', name: '阿特拉斯' },
  { uid: '1257', name: '蒙特雷' },
  { uid: '106028', name: '莫雷利亚' },
  { uid: '51008732', name: '塞拉亚' },
  { uid: '1260', name: '墨西哥美洲狮' },
  { uid: '1254', name: '蓝十字' },
  { uid: '116204', name: '帕丘卡' },
  { uid: '136007', name: '普埃布拉' },
  { uid: '104360', name: '新莱昂自治大学老虎' },
  { uid: '5661084', name: '瓜达拉哈拉大学' },
  { uid: '102356', name: '亚特兰特' },
  { uid: '1259', name: '莱昂' },
  { uid: '1258', name: '内卡萨' },
  { uid: '136021', name: '蒂华纳' }
];

export function mexicoSecondTierCycle(season: string) {
  if (season === '1970 México') return '1969-70';
  if (/^\d{4}-\d{2}$/.test(season)) return season;
  const [yearText, stage] = season.split(' ');
  const year = Number(yearText);
  const closing =
    ['Verano', 'Clausura', 'Bicentenario'].includes(stage) ||
    (stage === 'Guard1anes' && year === 2021);
  const start = year - Number(closing);
  return `${start}-${String(start + 1).slice(-2)}`;
}

export function buildMexicoSecondTierData(
  competitionCode: string,
  rows: MexicoSecondTierFinal[],
  seasonUrl: (season: string) => string,
  editionNotes: Record<string, string> = {}
) {
  const resolveName = (name: string) => (name === '塞拉亚竞技' ? '塞拉亚' : name);
  const participantNames = new Set(
    rows.flatMap(([, champion, runner]) => [resolveName(champion), resolveName(runner)])
  );
  const clubs = EXISTING_CLUBS.filter((club) => participantNames.has(club.name));
  const clubNames = new Set(clubs.map((club) => club.name));
  const cycleCounts = new Map<string, number>();
  // 分母依据完整的已授冠届次，不能随库内球队的多少变化。
  for (const [season] of rows) {
    const cycle = mexicoSecondTierCycle(season);
    cycleCounts.set(cycle, (cycleCounts.get(cycle) ?? 0) + 1);
  }
  const patches: SeedCompetitionPatch[] = rows.map(([season, champion, runnerUp]) => {
    const cycle = mexicoSecondTierCycle(season);
    const share = cycleCounts.get(cycle)!;
    const standings = [
      { placement: CompetitionStandingPlacement.CHAMPION, historicalName: champion },
      { placement: CompetitionStandingPlacement.RUNNER_UP, historicalName: runnerUp }
    ].map(({ placement, historicalName }) => ({
      placement,
      clubName: resolveName(historicalName),
      remark:
        historicalName === '塞拉亚竞技'
          ? '时名塞拉亚竞技（Atlético Celaya）；按用户已确认的历史实体映射关联塞拉亚。'
          : null
    }));
    const missing = standings.filter((standing) => !clubNames.has(standing.clubName));
    return {
      competitionCode,
      name: season,
      season,
      year: /^\d{4}-\d{2}$/.test(season)
        ? Number(season.slice(0, 4)) + 1
        : Number(season.slice(0, 4)),
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championGroupKey: share > 1 ? `${competitionCode}:${cycle}` : null,
      championShare: share > 1 ? share : null,
      externalUrl: seasonUrl(season),
      remark: [
        `冠军${champion}，亚军${runnerUp}；仅录最终冠亚军，不以常规赛或半决赛名次推定季殿军。`,
        share > 1
          ? `${cycle} 周期 ${share} 个官方冠军，冠军分按 1/${share} 分摊，亚军分和次数不折减。`
          : null,
        missing.length
          ? `未入库球队对应名次不关联：${missing.map((s) => s.clubName).join('、')}。`
          : null,
        editionNotes[season]
      ]
        .filter(Boolean)
        .join(' '),
      standings: standings.filter((standing) => clubNames.has(standing.clubName))
    };
  });
  return { clubs, patches };
}
