import { getEventDetail } from '@/features/events/api/events.api';
import { BreadcrumbTimeline } from '@/features/events/components/BreadcrumbTimeline';
import { EventMetaDescriptions } from '@/features/events/components/EventMetaDescriptions';
import { ReplayPlayer } from '@/features/events/components/ReplayPlayer';
import { classifyError } from '@/features/events/model/errorCategory';
import type { ErrorCategory, MonitorEvent } from '@/features/events/types';
import { PerformanceMetricsPanel } from '@/features/performance/components/PerformanceMetricsPanel';
import { isErrorListPath } from '@/navigation/activeMenu';
import { Alert, Button, Card, Spin, Tabs, Typography } from 'antd';
import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import PageLayout from '@/layouts/PageLayout';

const categoryListPath: Record<ErrorCategory, string> = {
  all: '/frontend-error-report/js-error',
  js: '/frontend-error-report/js-error',
  resource: '/frontend-error-report/resource-error',
  promise: '/frontend-error-report/promise-error',
};

export default function EventDetailPage() {
  const { eventId } = useParams<{ eventId: string }>();
  const location = useLocation();
  const fromPath = (location.state as { from?: string } | null)?.from;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [event, setEvent] = useState<MonitorEvent | null>(null);
  const [replayEvents, setReplayEvents] = useState<MonitorEvent[]>([]);

  useEffect(() => {
    if (!eventId) return;
    let cancelled = false;
    (async () => {
      try {
        const resp = await getEventDetail(eventId);
        if (!cancelled) {
          setEvent(resp.event);
          setReplayEvents(resp.replayEvents);
          setError(null);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : '加载事件详情失败');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [eventId]);

  if (loading) {
    return (
      <div style={{ padding: 48, textAlign: 'center' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (error || !event) {
    return (
      <div style={{ padding: 16 }}>
        <Alert type="error" message={error ?? '事件不存在'} showIcon />
        <Button style={{ marginTop: 16 }}>
          <Link to="/frontend-error-report/js-error">返回错误列表</Link>
        </Button>
      </div>
    );
  }

  const isPerformance = event.type === 'performance';
  const errorListPath =
    fromPath && isErrorListPath(fromPath)
      ? fromPath
      : categoryListPath[classifyError(event)];
  const backLink = isPerformance ? (
    <Link to="/performance-monitor/page-performance-metrics">← 返回性能汇总</Link>
  ) : (
    <Link to={errorListPath}>← 返回错误列表</Link>
  );

  const tabItems = [
    {
      key: 'overview',
      label: '概览',
      children: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <EventMetaDescriptions event={event} />
          {isPerformance && <PerformanceMetricsPanel event={event} />}
          {event.stack && (
            <Card title="堆栈信息" size="small">
              <pre
                style={{
                  margin: 0,
                  padding: 12,
                  background: '#1e1e1e',
                  color: '#d4d4d4',
                  borderRadius: 6,
                  fontSize: 12,
                  overflow: 'auto',
                  maxHeight: 400,
                  whiteSpace: 'pre-wrap',
                }}
              >
                {event.stack}
              </pre>
            </Card>
          )}
          {Object.keys(event.extra ?? {}).length > 0 && !isPerformance && (
            <Card title="附加数据" size="small">
              <pre style={{ margin: 0, fontSize: 12, overflow: 'auto', maxHeight: 280 }}>
                {JSON.stringify(event.extra, null, 2)}
              </pre>
            </Card>
          )}
        </div>
      ),
    },
    {
      key: 'breadcrumbs',
      label: `行为轨迹 (${event.breadcrumbs.length})`,
      children: <BreadcrumbTimeline breadcrumbs={event.breadcrumbs} />,
    },
    ...(!isPerformance
      ? [
          {
            key: 'replay',
            label: `会话回放 (${replayEvents.length})`,
            children: <ReplayPlayer replayEvents={replayEvents} />,
          },
        ]
      : []),
  ];

  return (
    <PageLayout>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', gap: 12 }}>
        <Typography.Title level={4} style={{ margin: 0 }}>
          {isPerformance ? '性能报告详情' : '错误详情与溯源'}
        </Typography.Title>
        {backLink}
      </div>

      <Tabs items={tabItems} />
    </PageLayout>
  );
}
