import { getEvents } from '@/features/events/api/events.api';
import { classifyError, matchesErrorCategory } from '@/features/events/model/errorCategory';
import type { ErrorCategory, MonitorEvent } from '@/features/events/types';
import { Alert, Input, Table, Tag, Typography } from 'antd';
import type { TableProps } from 'antd';
import dayjs from 'dayjs';
import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import PageLayout from '@/layouts/PageLayout';

const pathCategory: Record<string, ErrorCategory> = {
  '/frontend-error-report/js-error': 'js',
  '/frontend-error-report/resource-error': 'resource',
  '/frontend-error-report/promise-error': 'promise',
};

const categoryTitle: Record<ErrorCategory, string> = {
  all: '全部前端错误',
  js: 'JS 错误',
  resource: '资源加载错误',
  promise: 'Promise 异常',
};

const categoryColor: Record<ErrorCategory, string> = {
  all: 'default',
  js: 'red',
  resource: 'orange',
  promise: 'purple',
};

export default function ErrorListPage() {
  const { pathname } = useLocation();
  const category = pathCategory[pathname] ?? 'all';
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [list, setList] = useState<MonitorEvent[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const resp = await getEvents({ type: 'error', limit: 300 });
        if (!cancelled) {
          setList(resp.list);
          setError(null);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : '加载错误列表失败');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    return list
      .filter((ev) => matchesErrorCategory(ev, category))
      .filter((ev) => {
        if (!kw) return true;
        return (
          ev.message.toLowerCase().includes(kw) ||
          ev.url?.toLowerCase().includes(kw) ||
          ev.appId.toLowerCase().includes(kw)
        );
      });
  }, [list, category, keyword]);

  const columns: TableProps<MonitorEvent>['columns'] = [
    {
      title: '类型',
      width: 100,
      render: (_, row) => {
        const cat = classifyError(row);
        return <Tag color={categoryColor[cat]}>{categoryTitle[cat]}</Tag>;
      },
    },
    { title: '消息', dataIndex: 'message', ellipsis: true },
    { title: '应用', dataIndex: 'appId', width: 120 },
    {
      title: '页面',
      dataIndex: 'url',
      width: 200,
      ellipsis: true,
      render: (url?: string) => url ?? '-',
    },
    {
      title: '级别',
      dataIndex: 'level',
      width: 80,
      render: (level: string) => <Tag color={level === 'fatal' ? 'red' : 'orange'}>{level}</Tag>,
    },
    {
      title: '时间',
      dataIndex: 'timestamp',
      width: 170,
      render: (ts: number) => dayjs(ts).format('YYYY-MM-DD HH:mm:ss'),
    },
    {
      title: '操作',
      width: 140,
      render: (_, row) => (
        <Link to={`/events/${row.eventId}`} state={{ from: pathname }}>
          详情 / 溯源回放
        </Link>
      ),
    },
  ];

  return (
    <PageLayout>
      <Typography.Title level={4} style={{ marginTop: 0 }}>
        {categoryTitle[category]}
      </Typography.Title>
      <Typography.Paragraph type="secondary">
        查看堆栈、用户行为面包屑与会话回放，定位错误发生时的页面状态。
      </Typography.Paragraph>

      <Input
        allowClear
        placeholder="搜索消息、URL 或应用 ID"
        style={{ width: 320, marginBottom: 16 }}
        value={keyword}
        onChange={(e) => setKeyword(e.target.value)}
      />

      {error && <Alert type="error" message={error} showIcon style={{ marginBottom: 16 }} />}

      <Table<MonitorEvent>
        rowKey="eventId"
        loading={loading}
        columns={columns}
        dataSource={filtered}
        pagination={{ pageSize: 20, showTotal: (t) => `共 ${t} 条` }}
      />
    </PageLayout>
  );
}
