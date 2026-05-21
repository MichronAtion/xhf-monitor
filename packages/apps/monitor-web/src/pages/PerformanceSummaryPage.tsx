import { getPerformanceSummary } from '@/features/performance/api/performance.api';
import type { PerformancePageSummary, PerformanceSummaryTab } from '@/features/performance/types';
import { Alert, Input, Table, Tag, Typography } from 'antd';
import type { TableProps } from 'antd';
import dayjs from 'dayjs';
import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

const tabFromPath: Record<string, PerformanceSummaryTab> = {
  '/performance-monitor/page-load-time': 'load',
  '/performance-monitor/page-performance-metrics': 'metrics',
  '/performance-monitor/page-stuck': 'stuck',
};

const tabTitle: Record<PerformanceSummaryTab, string> = {
  all: '页面性能汇总',
  load: '页面加载时间',
  metrics: '页面性能指标',
  stuck: '页面卡顿 / 慢资源',
};

function formatMs(v?: number) {
  if (v == null || Number.isNaN(v)) return '-';
  return `${Math.round(v)} ms`;
}

function filterByTab(list: PerformancePageSummary[], tab: PerformanceSummaryTab) {
  if (tab === 'all') return list;
  if (tab === 'load') return list.filter((r) => r.navigationLoad != null || r.ttfb != null);
  if (tab === 'metrics') return list.filter((r) => r.lcp != null || r.cls != null);
  return list.filter((r) => r.slowResourceCount > 0);
}

export default function PerformanceSummaryPage() {
  const { pathname } = useLocation();
  const tab = tabFromPath[pathname] ?? 'all';
  const [appId, setAppId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [list, setList] = useState<PerformancePageSummary[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const resp = await getPerformanceSummary({
          appId: appId.trim() || undefined,
          limit: 200,
        });
        if (!cancelled) {
          setList(resp.list);
          setError(null);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : '加载性能汇总失败');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [appId]);

  const filtered = useMemo(() => filterByTab(list, tab), [list, tab]);

  const columns: TableProps<PerformancePageSummary>['columns'] = [
    {
      title: '页面',
      dataIndex: 'url',
      ellipsis: true,
      render: (url: string) => url || '(未知页面)',
    },
    { title: '应用', dataIndex: 'appId', width: 120 },
    {
      title: '加载耗时',
      dataIndex: 'navigationLoad',
      width: 110,
      render: (v: number | undefined) => formatMs(v),
    },
    {
      title: 'TTFB',
      dataIndex: 'ttfb',
      width: 100,
      render: (v: number | undefined) => formatMs(v),
    },
    {
      title: 'LCP',
      dataIndex: 'lcp',
      width: 100,
      render: (v: number | undefined) => formatMs(v),
    },
    {
      title: 'CLS',
      dataIndex: 'cls',
      width: 80,
      render: (v: number | undefined) => (v != null ? v.toFixed(3) : '-'),
    },
    {
      title: '慢资源',
      dataIndex: 'slowResourceCount',
      width: 90,
      render: (n: number) =>
        n > 0 ? <Tag color="warning">{n}</Tag> : <Tag color="success">0</Tag>,
    },
    {
      title: '最近上报',
      dataIndex: 'latestTimestamp',
      width: 170,
      render: (ts: number) => dayjs(ts).format('YYYY-MM-DD HH:mm:ss'),
    },
    {
      title: '操作',
      width: 120,
      render: (_, row) => (
        <Link
          to={`/performance-monitor/reports/${row.latestEventId}`}
          state={{ from: pathname }}
        >
          查看报告
        </Link>
      ),
    },
  ];

  return (
    <div style={{ padding: 16 }}>
      <Typography.Title level={4} style={{ marginTop: 0 }}>
        {tabTitle[tab]}
      </Typography.Title>
      <Typography.Paragraph type="secondary" style={{ marginBottom: 16 }}>
        按页面 URL 聚合 Navigation Timing、Web Vitals 与慢资源上报，点击可查看单次性能报告详情。
      </Typography.Paragraph>

      <Input
        allowClear
        placeholder="按应用 ID 筛选"
        style={{ width: 240, marginBottom: 16 }}
        value={appId}
        onChange={(e) => {
          setLoading(true);
          setAppId(e.target.value);
        }}
      />

      {error && <Alert type="error" message={error} showIcon style={{ marginBottom: 16 }} />}

      <Table<PerformancePageSummary>
        rowKey={(r) => `${r.appId}-${r.url}`}
        loading={loading}
        columns={columns}
        dataSource={filtered}
        pagination={{ pageSize: 20, showTotal: (t) => `共 ${t} 个页面` }}
      />
    </div>
  );
}
