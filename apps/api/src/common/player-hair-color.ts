import type { Prisma } from '@prisma/client';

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
