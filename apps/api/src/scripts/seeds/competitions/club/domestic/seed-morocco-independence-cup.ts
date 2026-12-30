import { PrismaClient } from '@prisma/client';
import { runSeed } from '../../../../helpers/competition-seed.js';
import { seedMoroccoHistoricalDisplayCups } from '../../../../helpers/morocco-display-cup-seed.js';
const prisma = new PrismaClient();
void runSeed(prisma, () => seedMoroccoHistoricalDisplayCups(prisma, ['MOROCCO_INDEPENDENCE_CUP']));
