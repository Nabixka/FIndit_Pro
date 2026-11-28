import { Module } from '@nestjs/common';
import { ReportItemsService } from './report_items.service.js';
import { ReportItemsController } from './report_items.controller.js';
import { DatabaseModule } from '../database/database.module.js';

@Module({
  imports     : [DatabaseModule], 
  controllers : [ReportItemsController],
  providers   : [ReportItemsService],
})
export class ReportItemsModule {}
