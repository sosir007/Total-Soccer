import dayjs from 'dayjs';

interface RetirementTime {
  retirementDate?: string | number | null;
  retirementYear?: number | null;
}

export function hasPlayerRetirementTime(value: RetirementTime) {
  return (
    (value.retirementDate != null && value.retirementDate !== '') || value.retirementYear != null
  );
}

export function formatPlayerRetirementTime(value: RetirementTime) {
  if (value.retirementDate != null && value.retirementDate !== '') {
    const date = dayjs(value.retirementDate);
    return date.isValid() ? date.format('YYYY-MM-DD') : '-';
  }
  return value.retirementYear != null ? String(value.retirementYear) : '-';
}
