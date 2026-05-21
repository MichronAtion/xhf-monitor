import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import type { AlertSeverity, AlertStatus } from '../../common/types/alert';

export type AlertDocument = HydratedDocument<AlertEntity>;

@Schema({ collection: 'alerts', timestamps: true })
export class AlertEntity {
  @Prop({ required: true, unique: true })
  id!: string;

  @Prop({ required: true, unique: true, index: true })
  eventId!: string;

  @Prop({ required: true, index: true })
  status!: AlertStatus;

  @Prop({ required: true, index: true })
  severity!: AlertSeverity;

  @Prop({ required: true, index: true })
  service!: string;

  @Prop()
  appId?: string;

  @Prop({ required: true })
  title!: string;

  @Prop({ required: true, index: true })
  occurredAt!: Date;
}

export const AlertSchema = SchemaFactory.createForClass(AlertEntity);
AlertSchema.index({ status: 1, severity: 1, occurredAt: -1 });
