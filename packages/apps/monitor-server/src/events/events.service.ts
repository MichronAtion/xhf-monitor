import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import type { MonitorEvent } from '../common/types/monitor-event';
import {
  MonitorEventEntity,
  MonitorEventDocument,
} from './schemas/monitor-event.schema';

@Injectable()
export class EventsService {
  constructor(
    @InjectModel(MonitorEventEntity.name)
    private readonly eventModel: Model<MonitorEventDocument>,
  ) {}

  async ingest(batch: MonitorEvent[]): Promise<{ accepted: number; ingested: MonitorEvent[] }> {
    if (batch.length === 0) return { accepted: 0, ingested: [] };

    const ops = batch.map((event) => ({
      updateOne: {
        filter: { eventId: event.eventId },
        update: { $setOnInsert: event },
        upsert: true,
      },
    }));

    const result = await this.eventModel.bulkWrite(ops, { ordered: false });

    const ingested: MonitorEvent[] = [];
    const upsertedIds = result.upsertedIds ?? {};
    for (let i = 0; i < batch.length; i++) {
      if (Object.hasOwn(upsertedIds, i)) {
        ingested.push(batch[i]);
      }
    }

    return { accepted: ingested.length, ingested };
  }

  async findAll(options?: {
    appId?: string;
    type?: MonitorEvent['type'];
    level?: MonitorEvent['level'];
    limit?: number;
  }): Promise<MonitorEvent[]> {
    const filter: Record<string, unknown> = {};
    if (options?.appId) filter.appId = options.appId;
    if (options?.type) filter.type = options.type;
    if (options?.level) filter.level = options.level;

    const limit = Math.min(500, options?.limit ?? 100);
    const docs = await this.eventModel
      .find(filter)
      .sort({ timestamp: -1 })
      .limit(limit)
      .lean()
      .exec();

    return docs as MonitorEvent[];
  }

  async getStats() {
    const [totals] = await this.eventModel
      .aggregate<{
        total: number;
        byType: Record<string, number>;
        byLevel: Record<string, number>;
        byApp: Record<string, number>;
      }>([
        {
          $facet: {
            total: [{ $count: 'count' }],
            byType: [{ $group: { _id: '$type', count: { $sum: 1 } } }],
            byLevel: [{ $group: { _id: '$level', count: { $sum: 1 } } }],
            byApp: [{ $group: { _id: '$appId', count: { $sum: 1 } } }],
          },
        },
        {
          $project: {
            total: { $ifNull: [{ $arrayElemAt: ['$total.count', 0] }, 0] },
            byType: {
              $arrayToObject: {
                $map: {
                  input: '$byType',
                  as: 'item',
                  in: { k: '$$item._id', v: '$$item.count' },
                },
              },
            },
            byLevel: {
              $arrayToObject: {
                $map: {
                  input: '$byLevel',
                  as: 'item',
                  in: { k: '$$item._id', v: '$$item.count' },
                },
              },
            },
            byApp: {
              $arrayToObject: {
                $map: {
                  input: '$byApp',
                  as: 'item',
                  in: { k: '$$item._id', v: '$$item.count' },
                },
              },
            },
          },
        },
      ])
      .exec();

    return (
      totals ?? {
        total: 0,
        byType: {},
        byLevel: {},
        byApp: {},
      }
    );
  }
}
