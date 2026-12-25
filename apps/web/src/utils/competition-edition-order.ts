type EditionPeriod = { year?: number | string | null; season?: string | null; name?: string };

export function compareCompetitionEditionPeriods(
  code: string | undefined,
  a: EditionPeriod,
  b: EditionPeriod,
  ascending: boolean
) {
  const left = String(a.year ?? '');
  const right = String(b.year ?? '');
  const difference =
    Number.isFinite(Number(left)) && Number.isFinite(Number(right))
      ? Number(left) - Number(right)
      : left.localeCompare(right);
  const tie =
    code === 'BALKAN_CUP'
      ? Number((a.season || a.name || left).match(/^\d{4}/)?.[0] ?? Number(left)) -
        Number((b.season || b.name || right).match(/^\d{4}/)?.[0] ?? Number(right))
      : 0;
  return (ascending ? 1 : -1) * (difference || tie);
}
