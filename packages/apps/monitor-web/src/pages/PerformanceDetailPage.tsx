import { getEventDetail } from '@/features/events/api/events.api';
import { EventMetaDescriptions } from '@/features/events/components/EventMetaDescriptions';
import { PerformanceMetricsPanel } from '@/features/performance/components/PerformanceMetricsPanel';
import { Alert, Button, Spin, Typography } from 'antd';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { MonitorEvent } from '@/features/events/types';
import PageLayout from '@/layouts/PageLayout';

export default function PerformanceDetailPage() {
  const { eventId } = useParams<{ eventId: string }>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [event, setEvent] = useState<MonitorEvent | null>(null);

  useEffect(() => {
    if (!eventId) return;
    let cancelled = false;
    (async () => {
      try {
        const { event: ev } = await getEventDetail(eventId);
        if (!cancelled) {
          setEvent(ev);
          setError(null);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : '加载性能报告失败');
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
      <PageLayout>
        <Alert type="error" message={error ?? '报告不存在'} showIcon />
        <Button style={{ marginTop: 16 }}>
            <Link to="/performance-monitor/page-performance-metrics">返回汇总</Link>
          </Button>
        </PageLayout>
    );
  }

  return (
    <PageLayout>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <Typography.Title level={4} style={{ margin: 0 }}>
          单次性能报告
        </Typography.Title>
        <Link to="/performance-monitor/page-performance-metrics">← 返回汇总</Link>
      </div>

      <div style={{ marginBottom: 24 }}>
        <EventMetaDescriptions event={event} />
      </div>

      <PerformanceMetricsPanel event={event} />
    </PageLayout>
  );
}
