import { Body, Controller, Get, NotFoundException, Param, Post, Query } from '@nestjs/common';
import { AlertsService } from '../alerts/alerts.service';
import type { MonitorEvent } from '../common/types/monitor-event';
import { IngestEventsDto } from './dto/ingest-events.dto';
import { EventsService } from './events.service';

@Controller('api')
export class EventsController {
  constructor(
    private readonly eventsService: EventsService,
    private readonly alertsService: AlertsService,
  ) {}

  @Get('health')
  health() {
    return { ok: true };
  }

  /** SDK 上报入口，对应 sendEvents 的 POST body: { events } */
  @Post('events')
  async ingest(@Body() body: IngestEventsDto) {
    const { accepted, ingested } = await this.eventsService.ingest(
      body.events as MonitorEvent[],
    );
    await this.alertsService.upsertFromEvents(ingested);
    return { ok: true, accepted };
  }

  @Get('events')
  async list(
    @Query('appId') appId?: string,
    @Query('type') type?: MonitorEvent['type'],
    @Query('level') level?: MonitorEvent['level'],
    @Query('limit') limit?: string,
  ) {
    const events = await this.eventsService.findAll({
      appId,
      type,
      level,
      limit: limit ? Number(limit) : undefined,
    });
    return { list: events, total: events.length };
  }

  @Get('events/:eventId')
  async detail(@Param('eventId') eventId: string) {
    const event = await this.eventsService.findById(eventId);
    if (!event) {
      throw new NotFoundException(`Event ${eventId} not found`);
    }

    let replayEvents: MonitorEvent[] = [];
    if (event.type === 'error' || event.type === 'blank_screen') {
      replayEvents = await this.eventsService.findReplayNear(event.appId, event.timestamp);
    }

    return { event, replayEvents };
  }

  @Get('performance/summary')
  performanceSummary(
    @Query('appId') appId?: string,
    @Query('limit') limit?: string,
  ) {
    return this.eventsService.getPerformanceSummary({
      appId,
      limit: limit ? Number(limit) : undefined,
    });
  }

  @Get('stats')
  stats() {
    return this.eventsService.getStats();
  }
}
