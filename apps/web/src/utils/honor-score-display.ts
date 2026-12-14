import type { HonorScoreEntry } from '../services/types/common';

export function formatHonorScores(entries?: HonorScoreEntry[]) {
  return entries?.length ? entries.map((entry) => entry.score ?? '-').join(' / ') : '-';
}

export function describeHonorScores(entries?: HonorScoreEntry[]) {
  return entries
    ?.map(
      (entry) =>
        `${entry.label}：${entry.score ?? '-'}${entry.description ? `（${entry.description}）` : ''}`
    )
    .join('\n');
}
