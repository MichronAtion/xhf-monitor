import { Card, Col, Descriptions, Row, Statistic, Table } from 'antd';
import type { MonitorEvent } from '@/features/events/types';

type PerformanceMetricsPanelProps = {
  event: MonitorEvent;
};

function formatMs(value: unknown) {
  if (typeof value !== 'number' || Number.isNaN(value)) return '-';
  return `${Math.round(value)} ms`;
}

export function PerformanceMetricsPanel({ event }: PerformanceMetricsPanelProps) {
  const kind = String(event.extra?.kind ?? 'unknown');
  const metrics = (event.extra?.metrics ?? {}) as Record<string, number>;
  const resources = (event.extra?.resources ?? []) as Array<{
    name: string;
    duration: number;
    size?: number;
    type?: string;
  }>;

  if (kind === 'navigation') {
    return (
      <Card title="页面加载耗时" size="small">
        <Row gutter={16}>
          <Col span={6}>
            <Statistic title="DNS" value={formatMs(metrics.dns)} />
          </Col>
          <Col span={6}>
            <Statistic title="TCP" value={formatMs(metrics.tcp)} />
          </Col>
          <Col span={6}>
            <Statistic title="TTFB" value={formatMs(metrics.ttfb)} />
          </Col>
          <Col span={6}>
            <Statistic title="DOM Ready" value={formatMs(metrics.domReady)} />
          </Col>
        </Row>
        <Row gutter={16} style={{ marginTop: 16 }}>
          <Col span={12}>
            <Statistic title="页面完全加载" value={formatMs(metrics.load)} />
          </Col>
        </Row>
      </Card>
    );
  }

  if (kind === 'web-vital') {
    const lcp = event.extra?.lcp;
    const cls = event.extra?.cls;
    return (
      <Card title="Web Vitals" size="small">
        <Descriptions
          column={2}
          size="small"
          items={[
            {
              key: 'lcp',
              label: 'LCP',
              children: typeof lcp === 'number' ? formatMs(lcp) : '-',
            },
            {
              key: 'cls',
              label: 'CLS',
              children: typeof cls === 'number' ? cls.toFixed(4) : '-',
            },
          ]}
        />
      </Card>
    );
  }

  if (kind === 'resource' && resources.length > 0) {
    return (
      <Card title="慢资源列表" size="small">
        <Table
          size="small"
          rowKey="name"
          pagination={false}
          dataSource={resources}
          columns={[
            { title: '资源', dataIndex: 'name', ellipsis: true },
            {
              title: '耗时',
              dataIndex: 'duration',
              width: 100,
              render: (v: number) => formatMs(v),
            },
            { title: '类型', dataIndex: 'type', width: 90 },
            {
              title: '大小',
              dataIndex: 'size',
              width: 100,
              render: (v?: number) => (v != null ? `${v} B` : '-'),
            },
          ]}
        />
      </Card>
    );
  }

  return (
    <Card title="原始指标" size="small">
      <pre style={{ margin: 0, fontSize: 12, overflow: 'auto', maxHeight: 360 }}>
        {JSON.stringify(event.extra, null, 2)}
      </pre>
    </Card>
  );
}
