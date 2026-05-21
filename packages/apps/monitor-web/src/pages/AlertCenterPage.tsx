import type { FormProps, TableProps } from 'antd';
import { Alert, Form, Input, Select, Table, Tag } from 'antd';
import type { AlertFilterFormValues, AlertItem } from '../features/alerts/types';
import { parseAlertSearchParams, toAlertSearchParams } from '../features/alerts/model/alertSearchParams';
import { useSearchParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { toAlertQuery } from '../features/alerts/model/alertQueryMapper';
import { getAlerts } from '../features/alerts/api/alerts.api';
import type { GetAlertsResponse } from '../features/alerts/types';
import dayjs from 'dayjs';
import Modal from './Practice/Modal';
import { AlertDetailPanel } from '../features/alerts/components/AlertDetailPanel';

const statusOptions = [
  { label: '待处理', value: 'open' },
  { label: '已认领', value: 'claimed' },
  { label: '已解决', value: 'resolved' },
];

const statusMap: Record<string, string> = {
  open: '待处理',
  claimed: '已认领',
  resolved: '已解决',
};

const statusColor: Record<string, string> = {
  open: 'warning',
  claimed: 'processing',
  resolved: 'success',
};

const severityOptions = [
  { label: 'P1', value: 'p1' },
  { label: 'P2', value: 'p2' },
  { label: 'P3', value: 'p3' },
];

const severityColor: Record<string, string> = {
  p1: 'red',
  p2: 'orange',
  p3: 'blue',
};

const buildColumns = (onViewDetail: (id: string) => void): TableProps<AlertItem>['columns'] => [
  { title: '告警 ID', dataIndex: 'id', width: 200, ellipsis: true },
  { title: '标题', dataIndex: 'title', ellipsis: true },
  { title: '服务', dataIndex: 'service', width: 140 },
  {
    title: '级别',
    dataIndex: 'severity',
    width: 80,
    render: (severity: string) => (
      <Tag color={severityColor[severity]}>{severity.toUpperCase()}</Tag>
    ),
  },
  {
    title: '状态',
    dataIndex: 'status',
    width: 100,
    render: (status: string) => {
      return <Tag color={statusColor[status]}>{statusMap[status]}</Tag>;
    },
  },
  {
    title: '发生时间',
    dataIndex: 'occurredAt',
    width: 200,
    render: (v: string) => dayjs(v).format('YYYY-MM-DD HH:mm:ss'),
  },
  {
    title: '操作',
    width: 100,
    render: (_, record) => (
      <div style={{ cursor: 'pointer', color: '#1890ff' }} onClick={() => onViewDetail(record.id)}>
        查看详情
      </div>
    ),
  }
];

export default function AlertCenterPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [form] = Form.useForm<AlertFilterFormValues>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<GetAlertsResponse>({
    list: [],
    total: 0,
    page: 1,
    pageSize: 20,
  });

  const searchString = searchParams.toString();

  useEffect(() => {
    const parsed = parseAlertSearchParams(searchParams);
    const page = parsed.page ?? 1;
    const pageSize = parsed.pageSize ?? 20;

    form.setFieldsValue({
      ...parsed,
      page,
      pageSize,
    });

    let cancelled = false;

    (async () => {
      try {
        const query = toAlertQuery({ ...parsed, page, pageSize });
        const resp = await getAlerts(query);
        if (!cancelled) {
          setData(resp);
          setError(null);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : '加载告警失败');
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
  }, [form, searchParams, searchString]);

  const onValuesChange: FormProps<AlertFilterFormValues>['onValuesChange'] = (_, allValues) => {
    const next = toAlertSearchParams({ ...allValues, page: 1, pageSize: data.pageSize }).toString();
    if (next === searchString) {
      return;
    }
    setLoading(true);
    setSearchParams(next, { replace: true });
  };

  const onTableChange: TableProps<AlertItem>['onChange'] = (pagination, _filters, _sorter, extra) => {
    if (extra.action !== 'paginate') {
      return;
    }

    const page = pagination.current ?? 1;
    const pageSize = pagination.pageSize ?? 20;

    if (page === data.page && pageSize === data.pageSize) {
      return;
    }

    const values = form.getFieldsValue();
    const next = toAlertSearchParams({ ...values, page, pageSize }).toString();
    if (next === searchString) {
      return;
    }

    setLoading(true);
    setSearchParams(next, { replace: true });
  };

  const handleViewDetail = (id: string) => {
    const alert = data.list.find((item) => item.id === id);
    Modal.open({
      title: '告警详情',
      width: 568,
      content: ({ destroy }: { destroy: () => void }) => (
        <AlertDetailPanel alert={alert} onCloseModal={destroy} />
      ),
    });
  };

  const columns = buildColumns(handleViewDetail);

  return (
    <div style={{ padding: 16 }}>
      <Form<AlertFilterFormValues>
        form={form}
        onValuesChange={onValuesChange}
        layout="inline"
        style={{ marginBottom: 16 }}
        initialValues={{ page: 1, pageSize: 20 }}
      >
        <Form.Item name="status" label="状态">
          <Select allowClear options={statusOptions} placeholder="全部" style={{ width: 120 }} />
        </Form.Item>
        <Form.Item name="severity" label="级别">
          <Select allowClear options={severityOptions} placeholder="全部" style={{ width: 100 }} />
        </Form.Item>
        <Form.Item name="service" label="服务">
          <Input allowClear placeholder="应用 ID / 服务名" style={{ width: 180 }} />
        </Form.Item>
      </Form>

      {error && (
        <Alert type="error" message={error} showIcon style={{ marginBottom: 16 }} />
      )}

      <Table<AlertItem>
        rowKey="id"
        loading={loading}
        columns={columns}
        dataSource={data.list}
        onChange={onTableChange}
        pagination={{
          current: data.page,
          pageSize: data.pageSize,
          total: data.total,
          showSizeChanger: true,
          showTotal: (total) => `共 ${total} 条`
        }}
      />
    </div>
  );
}
