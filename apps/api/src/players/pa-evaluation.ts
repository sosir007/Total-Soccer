import { BadRequestException } from '@nestjs/common';

export const PA_SOURCE_KEYS = [
  'reincarnationPa',
  'superDiamondPa',
  'websitePa',
  'doubaoPa',
  'dpPa',
  'yuanbaoPa',
  'qianwenPa',
  'geminiPa',
  'codexPa'
] as const;

export type PaSourceContext = Partial<
  Record<
    (typeof PA_SOURCE_KEYS)[number],
    {
      scope: 'UNKNOWN' | 'PEAK' | 'POTENTIAL' | 'CAREER';
      url: string;
      note: string;
    }
  >
>;

export function parsePaSourceContext(value: unknown): PaSourceContext {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new BadRequestException('评分来源资料格式无效。');
  }

  const result: PaSourceContext = {};
  for (const [key, item] of Object.entries(value)) {
    if (
      !PA_SOURCE_KEYS.includes(key as (typeof PA_SOURCE_KEYS)[number]) ||
      !item ||
      typeof item !== 'object' ||
      Array.isArray(item)
    ) {
      throw new BadRequestException('存在无效的评分来源。');
    }
    const record = item as Record<string, unknown>;
    if (!['UNKNOWN', 'PEAK', 'POTENTIAL', 'CAREER'].includes(String(record.scope))) {
      throw new BadRequestException('评分来源口径无效。');
    }
    if (
      typeof record.url !== 'string' ||
      typeof record.note !== 'string' ||
      record.url.length > 2000 ||
      record.note.length > 4000
    ) {
      throw new BadRequestException('来源链接或说明格式无效。');
    }
    const url = record.url.trim();
    if (url) {
      let parsed: URL;
      try {
        parsed = new URL(url);
      } catch {
        throw new BadRequestException('来源链接须为完整的 HTTP 或 HTTPS 地址。');
      }
      if (!['https:', 'http:'].includes(parsed.protocol)) {
        throw new BadRequestException('来源链接仅支持 HTTP 或 HTTPS。');
      }
    }
    result[key as (typeof PA_SOURCE_KEYS)[number]] = {
      scope: record.scope as 'UNKNOWN' | 'PEAK' | 'POTENTIAL' | 'CAREER',
      url,
      note: record.note.trim()
    };
  }
  return result;
}
