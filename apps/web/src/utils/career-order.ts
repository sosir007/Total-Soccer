type CareerPeriod = {
  startYear?: number | null;
  startSeason?: string | null;
  sortOrder: number;
};

export function compareCareerStart(left: CareerPeriod, right: CareerPeriod) {
  const startYear = (career: CareerPeriod) => {
    const year = career.startYear ?? Number(career.startSeason?.match(/^\s*(\d{4})/)?.[1]);
    return Number.isFinite(year) ? year : Number.POSITIVE_INFINITY;
  };
  const leftYear = startYear(left);
  const rightYear = startYear(right);
  return leftYear === rightYear ? left.sortOrder - right.sortOrder : leftYear - rightYear;
}
