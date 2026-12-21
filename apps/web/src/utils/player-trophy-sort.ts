export type PlayerTrophySortSubject = {
  subjectCategory?: string | null;
  subjectFormat?: string | null;
  subjectChampionScore?: number | null;
  subjectLevel?: string | null;
  subjectSortOrder?: number | null;
  sortYear: number;
  subjectName: string;
};

// 奖杯按赛事范围优先，再比较单次冠军分值；不取球员实际名次分或累计荣誉分。
export function comparePlayerTrophySubjects(
  left: PlayerTrophySortSubject,
  right: PlayerTrophySortSubject
) {
  const categoryOrder = trophyCategoryOrder(left) - trophyCategoryOrder(right);
  if (categoryOrder) return categoryOrder;

  const leftScore = finiteScore(left.subjectChampionScore);
  const rightScore = finiteScore(right.subjectChampionScore);
  if (leftScore !== rightScore) {
    if (leftScore === null) return 1;
    if (rightScore === null) return -1;
    return rightScore - leftScore;
  }

  return (
    levelOrder(left.subjectLevel) - levelOrder(right.subjectLevel) ||
    (left.subjectSortOrder ?? Number.MAX_SAFE_INTEGER) -
      (right.subjectSortOrder ?? Number.MAX_SAFE_INTEGER) ||
    left.sortYear - right.sortYear ||
    left.subjectName.localeCompare(right.subjectName, 'zh-CN')
  );
}

function trophyCategoryOrder(subject: PlayerTrophySortSubject) {
  if (subject.subjectCategory === '国际') return 0;
  if (subject.subjectCategory === '洲际') return 1;
  if (subject.subjectCategory === '国内') {
    if (subject.subjectFormat === '联赛') return 2;
    if (subject.subjectFormat === '杯赛') return 3;
    return 4;
  }
  if (subject.subjectCategory === '其他') return 5;
  return 99;
}

function finiteScore(score?: number | null) {
  return typeof score === 'number' && Number.isFinite(score) ? score : null;
}

function levelOrder(level?: string | null) {
  const order: Record<string, number> = { 一级: 1, 二级: 2, 三级: 3, 四级: 4 };
  return level ? (order[level] ?? 99) : 99;
}
