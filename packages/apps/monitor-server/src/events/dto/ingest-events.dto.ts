import { Type } from 'class-transformer';
import {
  IsArray,
  IsIn,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import type {
  MonitorEvent,
  MonitorEventType,
  MonitorLevel,
  MonitorPlatform,
} from '../../common/types/monitor-event';

const EVENT_TYPES: MonitorEventType[] = [
  'error',
  'request',
  'performance',
  'blank_screen',
  'breadcrumb',
  'replay',
  'custom',
];

const LEVELS: MonitorLevel[] = ['fatal', 'error', 'warning', 'info', 'debug'];
const PLATFORMS: MonitorPlatform[] = ['web', 'mini_program', 'uni_app'];

class MonitorEventDto implements MonitorEvent {
  @IsString()
  eventId!: string;

  @IsIn(EVENT_TYPES)
  type!: MonitorEventType;

  @IsIn(LEVELS)
  level!: MonitorLevel;

  @IsString()
  message!: string;

  @IsIn(PLATFORMS)
  platform!: MonitorPlatform;

  @IsNumber()
  timestamp!: number;

  @IsString()
  appId!: string;

  @IsString()
  env!: string;

  @IsOptional()
  @IsString()
  release?: string;

  @IsOptional()
  @IsString()
  url?: string;

  @IsOptional()
  @IsString()
  stack?: string;

  @IsArray()
  breadcrumbs!: MonitorEvent['breadcrumbs'];

  @IsObject()
  tags!: Record<string, string>;

  @IsObject()
  extra!: Record<string, unknown>;

  @IsOptional()
  @IsObject()
  user?: MonitorEvent['user'];
}

export class IngestEventsDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MonitorEventDto)
  events!: MonitorEventDto[];
}
