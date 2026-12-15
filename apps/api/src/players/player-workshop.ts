import { BadRequestException } from '@nestjs/common';

export function parseWorkshopPa(value: unknown, label: string): string | null {
  if (value === undefined || value === null || value === '') return null;
  if (typeof value !== 'string') throw new BadRequestException(`${label}须为数值或区间文字。`);
  const text = value.trim();
  if (!text) return null;
  const match = text.match(/^(\d{1,3})(?:\s*[-–—~～至]\s*(\d{1,3}))?$/);
  if (
    !match ||
    Number(match[1]) > 200 ||
    Number(match[2] ?? match[1]) > 200 ||
    Number(match[1]) > Number(match[2] ?? match[1])
  ) {
    throw new BadRequestException(`${label}须为0–200的整数或从小到大的区间，例如170或170–175。`);
  }
  return text;
}
