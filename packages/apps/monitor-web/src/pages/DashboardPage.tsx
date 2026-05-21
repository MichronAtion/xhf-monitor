import { captureException } from '@/shared/monitor';
import { Button, Card, Col, Row, Statistic, Table, Typography } from 'antd';
import { useCallback, useEffect, useState } from 'react';
import { getStats } from '@/features/stats/api/stats.api';
import type { MonitorStats } from '@/features/stats/types';

const emptyStats: MonitorStats = {
  total: 0,
  byType: {},
  byLevel: {},
  byApp: {},
};

export default function DashboardPage() {
  const [stats, setStats] = useState<MonitorStats>(emptyStats);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reloadStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setStats(await getStats());
    } catch (e) {
      setError(e instanceof Error ? e.message : '加载统计失败');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const data = await getStats();
        if (!cancelled) {
          setStats(data);
          setError(null);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : '加载统计失败');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const triggerTestError = () => {
    captureException(new Error('Dashboard 测试错误'));
    setTimeout(() => void reloadStats(), 1500);
  };

  const typeRows = Object.entries(stats.byType).map(([type, count]) => ({
    key: type,
    type,
    count,
  }));

  return (
    <div style={{ padding: 16 }}>
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Typography.Title level={4} style={{ margin: 0 }}>
          监控总览
        </Typography.Title>
        <Button type="primary" onClick={triggerTestError}>
          触发测试错误
        </Button>
      </Row>

      {error && (
        <Typography.Text type="danger" style={{ display: 'block', marginBottom: 16 }}>
          {error}（请确认后端与 MongoDB 已启动）
        </Typography.Text>
      )}

      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Card loading={loading}>
            <Statistic title="事件总数" value={stats.total} />
          </Card>
        </Col>
        <Col span={6}>
          <Card loading={loading}>
            <Statistic title="错误事件" value={stats.byType.error ?? 0} />
          </Card>
        </Col>
        <Col span={6}>
          <Card loading={loading}>
            <Statistic title="应用数" value={Object.keys(stats.byApp).length} />
          </Card>
        </Col>
        <Col span={6}>
          <Card loading={loading}>
            <Statistic title="P1 级别" value={stats.byLevel.fatal ?? 0} />
          </Card>
        </Col>
      </Row>

      <Card title="按类型分布" loading={loading}>
        <Table
          size="small"
          pagination={false}
          dataSource={typeRows}
          columns={[
            { title: '类型', dataIndex: 'type' },
            { title: '数量', dataIndex: 'count' },
          ]}
        />
      </Card>
    </div>
  );
}
