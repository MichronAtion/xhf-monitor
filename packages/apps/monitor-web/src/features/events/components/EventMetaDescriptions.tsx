import { Descriptions, Tag, Typography } from 'antd';
import dayjs from 'dayjs';
import type { MonitorEvent } from '../types';

const levelColor: Record<string, string> = {
  fatal: 'red',
  error: 'red',
  warning: 'orange',
  info: 'blue',
  debug: 'default',
};

type EventMetaDescriptionsProps = {
  event: MonitorEvent;
};

export function EventMetaDescriptions({ event }: EventMetaDescriptionsProps) {
  const tagEntries = Object.entries(event.tags ?? {});

  return (
    <Descriptions
      column={1}
      bordered
      size="small"
      styles={{ label: { width: 108, background: '#fafafa' } }}
      items={[
        {
          key: 'eventId',
          label: '事件 ID',
          children: (
            <Typography.Text copyable code style={{ fontSize: 13 }}>
              {event.eventId}
            </Typography.Text>
          ),
        },
        { key: 'type', label: '类型', children: <Tag>{event.type}</Tag> },
        {
          key: 'level',
          label: '级别',
          children: <Tag color={levelColor[event.level]}>{event.level}</Tag>,
        },
        { key: 'appId', label: '应用', children: event.appId },
        { key: 'env', label: '环境', children: event.env },
        {
          key: 'url',
          label: '页面 URL',
          children: event.url ? (
            <Typography.Link href={event.url} target="_blank" ellipsis>
              {event.url}
            </Typography.Link>
          ) : (
            '-'
          ),
        },
        {
          key: 'time',
          label: '发生时间',
          children: dayjs(event.timestamp).format('YYYY-MM-DD HH:mm:ss.SSS'),
        },
        {
          key: 'message',
          label: '摘要',
          children: event.message,
        },
        ...(tagEntries.length > 0
          ? [
              {
                key: 'tags',
                label: '标签',
                children: (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                    {tagEntries.map(([k, v]) => (
                      <Tag key={k}>
                        {k}={v}
                      </Tag>
                    ))}
                  </div>
                ),
              },
            ]
          : []),
        ...(event.user
          ? [
              {
                key: 'user',
                label: '用户',
                children: (
                  <pre style={{ margin: 0, fontSize: 12 }}>
                    {JSON.stringify(event.user, null, 2)}
                  </pre>
                ),
              },
            ]
          : []),
      ]}
    />
  );
}
