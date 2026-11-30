type ClubCareer = {
  careerType: string;
  clubId?: string | null;
  startYear?: number | null;
  startSeason?: string | null;
  sortOrder?: number;
};

function startYear(career: ClubCareer) {
  return career.startYear ?? Number(career.startSeason?.match(/^\s*(\d{4})/)?.[1] ?? NaN);
}

export function findInitialClubCareer<T extends ClubCareer>(careers: readonly T[]) {
  return careers
    .filter(
      (career) =>
        career.careerType === 'CLUB' && career.clubId && Number.isFinite(startYear(career))
    )
    .sort(
      (left, right) =>
        startYear(left) - startYear(right) || (left.sortOrder ?? 0) - (right.sortOrder ?? 0)
    )[0];
}
