import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AlertsModule } from '../alerts/alerts.module';
import { EventsController } from './events.controller';
import { EventsService } from './events.service';
import {
  MonitorEventEntity,
  MonitorEventSchema,
} from './schemas/monitor-event.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: MonitorEventEntity.name, schema: MonitorEventSchema },
    ]),
    AlertsModule,
  ],
  controllers: [EventsController],
  providers: [EventsService],
  exports: [EventsService],
})
export class EventsModule {}
