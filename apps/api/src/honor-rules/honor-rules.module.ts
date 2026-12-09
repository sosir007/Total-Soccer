import { Module } from '@nestjs/common';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import { DatabaseModule } from '../database/database.module.js';
import { HonorRulesController } from './honor-rules.controller.js';
import { HonorRulesService } from './honor-rules.service.js';

@Module({
  imports: [DatabaseModule],
  controllers: [HonorRulesController],
  providers: [HonorRulesService, CatalogStatsService]
})
export class HonorRulesModule {}
