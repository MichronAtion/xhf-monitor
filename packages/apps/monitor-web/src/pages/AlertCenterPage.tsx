import type { FormProps, TableProps } from 'antd';
import { Alert, Form, Input, Select, Table, Tag } from 'antd';
import type { AlertFilterFormValues, AlertItem } from '../features/alerts/types';
import { parseAlertSearchParams, toAlertSearchParams } from '../features/alerts/model/alertSearchParams';
import { useSearchParams } from 'react-router-dom';
import { useCallback, useEffect, useState } from 'react';
import { toAlertQuery } from '../features/alerts/model/alertQueryMapper';
import { getAlerts } from '../features/alerts/api/alerts.api';
import type { GetAlertsResponse } from '../features/alerts/types';
import dayjs from 'dayjs';

const statusOptions = [
  { label: '待处理', value: 'open' },
  { label: '已认领', value: 'claimed' },
  { label: '已解决', value: 'resolved' },
];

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

const columns: TableProps<AlertItem>['columns'] = [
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
      const map: Record<string, string> = {
        open: 'warning',
        claimed: 'processing',
        resolved: 'success',
      };
      return <Tag color={map[status]}>{status}</Tag>;
    },
  },
  {
    title: '发生时间',
    dataIndex: 'occurredAt',
    width: 200,
    render: (v: string) => dayjs(v).format('YYYY-MM-DD HH:mm:ss'),
  },
];

export default function AlertCenterPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [form] = Form.useForm<AlertFilterFormValues>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<GetAlertsResponse>({
    list: [],
    total: 0,
    page: 1,
    pageSize: 20,
  });

  const fetchAlerts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const query = toAlertQuery(form.getFieldsValue());
      const resp = await getAlerts(query);
      setData(resp);
    } catch (e) {
      setError(e instanceof Error ? e.message : '加载告警失败');
    } finally {
      setLoading(false);
    }
  }, [form]);

  const searchString = searchParams.toString();

  useEffect(() => {
    const parsed = parseAlertSearchParams(searchParams);
    form.setFieldsValue({
      ...parsed,
      page: parsed.page ?? 1,
      pageSize: parsed.pageSize ?? 20,
    });
    void fetchAlerts();
  }, [form, searchParams, searchString, fetchAlerts]);

  const onValuesChange: FormProps<AlertFilterFormValues>['onValuesChange'] = (_, allValues) => {
    const next = toAlertSearchParams({ ...allValues, page: 1 }).toString();
    if (next !== searchString) {
      setSearchParams(next, { replace: true });
    }
  };

  const onTableChange: TableProps<AlertItem>['onChange'] = (pagination) => {
    const page = pagination.current ?? 1;
    const pageSize = pagination.pageSize ?? 20;
    const values = form.getFieldsValue();
    const next = toAlertSearchParams({ ...values, page, pageSize }).toString();
    setSearchParams(next, { replace: true });
  };

  return (
    <div>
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
          showTotal: (total) => `共 ${total} 条`,
        }}
      />
    </div>
  );
}
