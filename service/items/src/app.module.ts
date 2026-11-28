import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { ReportItemsModule } from './report_items/report_items.module.js';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    ObserveModule.forRoot({
      appKey: 'YOUR_APP_KEY',
      appSecret: 'YOUR_APP_SECRET',
      serviceId: 'items',
    }),
    ServeStaticModule.forRoot({
      rootPath: join(import.meta.dirname, '..', 'uploads')
    }),
    ReportItemsModule,
  ]
})
export class AppModule {}
