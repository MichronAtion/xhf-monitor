import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import type {
  Breadcrumb,
  MonitorEventType,
  MonitorLevel,
  MonitorPlatform,
  UserContext,
} from '../../common/types/monitor-event';

export type MonitorEventDocument = HydratedDocument<MonitorEventEntity>;

@Schema({ collection: 'monitor_events', timestamps: true })
export class MonitorEventEntity {
  @Prop({ required: true, unique: true, index: true })
  eventId!: string;

  @Prop({ required: true, index: true })
  type!: MonitorEventType;

  @Prop({ required: true, index: true })
  level!: MonitorLevel;

  @Prop({ required: true })
  message!: string;

  @Prop({ required: true })
  platform!: MonitorPlatform;

  @Prop({ required: true, index: true })
  timestamp!: number;

  @Prop({ required: true, index: true })
  appId!: string;

  @Prop({ required: true })
  env!: string;

  @Prop()
  release?: string;

  @Prop()
  url?: string;

  @Prop()
  stack?: string;

  @Prop({ type: [Object], default: [] })
  breadcrumbs!: Breadcrumb[];

  @Prop({ type: Object, default: {} })
  tags!: Record<string, string>;

  @Prop({ type: Object, default: {} })
  extra!: Record<string, unknown>;

  @Prop({ type: Object })
  user?: UserContext;
}

export const MonitorEventSchema = SchemaFactory.createForClass(MonitorEventEntity);
MonitorEventSchema.index({ appId: 1, timestamp: -1 });
MonitorEventSchema.index({ type: 1, level: 1, timestamp: -1 });
