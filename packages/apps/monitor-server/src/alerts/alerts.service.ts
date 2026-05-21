import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import type { GetAlertsQuery, GetAlertsResponse } from '../common/types/alert';
import type { MonitorEvent } from '../common/types/monitor-event';
import { eventToAlertPayload, shouldCreateAlert, toAlertItem } from './alert.mapper';
import { AlertEntity, AlertDocument } from './schemas/alert.schema';

@Injectable()
export class AlertsService {
  constructor(
    @InjectModel(AlertEntity.name)
    private readonly alertModel: Model<AlertDocument>,
  ) {}

  async upsertFromEvents(events: MonitorEvent[]): Promise<void> {
    const candidates = events.filter(shouldCreateAlert);
    if (candidates.length === 0) return;

    const ops = candidates.map((event) => ({
      updateOne: {
        filter: { eventId: event.eventId },
        update: { $setOnInsert: eventToAlertPayload(event) },
        upsert: true,
      },
    }));

    await this.alertModel.bulkWrite(ops, { ordered: false });
  }

  async findAll(query: GetAlertsQuery): Promise<GetAlertsResponse> {
    const page = Math.max(1, Number(query.page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(query.pageSize) || 20));

    const filter: Record<string, unknown> = {};
    if (query.status) filter.status = query.status;
    if (query.severity) filter.severity = query.severity;
    if (query.service) filter.service = { $regex: query.service, $options: 'i' };

    const [total, docs] = await Promise.all([
      this.alertModel.countDocuments(filter),
      this.alertModel
        .find(filter)
        .sort({ occurredAt: -1 })
        .skip((page - 1) * pageSize)
        .limit(pageSize)
        .lean()
        .exec(),
    ]);

    return {
      list: docs.map((doc) => toAlertItem(doc as AlertEntity)),
      total,
      page,
      pageSize,
    };
  }
}
