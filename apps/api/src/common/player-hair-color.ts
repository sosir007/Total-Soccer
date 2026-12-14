import type { Prisma } from '@prisma/client';

export function normalizeHairColorName(value: string): string {
  const name = value.trim();
  return ['深棕色', '深棕色/咖啡色', '咖啡色'].includes(name) ? '咖啡色' : name;
}

export function resolveImportedHairColor<T extends { code: string; name: string }>(
  value: string,
  colors: T[]
): T | null | undefined {
  const text = value.trim();
  if (!text || text === '-') return null;
  if (/^-?\d+$/.test(text)) return colors.find((color) => color.code === text);

  // 历史表格存在“黑色2”“咖啡色1”等名称与尾号冲突的值，以明确名称为准。
  const name = normalizeHairColorName(text.replace(/\s*-?\d+$/, ''));
  const matches = colors.filter((color) => normalizeHairColorName(color.name) === name);
  return matches.length === 1 ? matches[0] : undefined;
}

export async function syncPlayerHairColorNames(tx: Prisma.TransactionClient): Promise<number> {
  const colors = await tx.hairColor.findMany({ select: { id: true, name: true } });
  let count = 0;

  for (const color of colors) {
    const result = await tx.player.updateMany({
      where: {
        hairColorId: color.id,
        OR: [{ hairColor: null }, { hairColor: { not: color.name } }]
      },
      data: { hairColor: color.name }
    });
    count += result.count;
  }

  const unbound = await tx.player.updateMany({
    where: { hairColorId: null, hairColor: { not: null } },
    data: { hairColor: null }
  });
  return count + unbound.count;
}
