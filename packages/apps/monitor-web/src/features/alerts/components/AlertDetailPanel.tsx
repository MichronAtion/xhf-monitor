import { Descriptions, Empty, Tag, Typography } from 'antd';
import dayjs from 'dayjs';
import { Link } from 'react-router-dom';
import type { AlertItem } from '../types';

const statusLabel: Record<AlertItem['status'], string> = {
  open: '待处理',
  claimed: '已认领',
  resolved: '已解决',
};

const statusColor: Record<AlertItem['status'], string> = {
  open: 'warning',
  claimed: 'processing',
  resolved: 'success',
};

const severityColor: Record<AlertItem['severity'], string> = {
  p1: 'red',
  p2: 'orange',
  p3: 'blue',
};

type AlertDetailPanelProps = {
  alert?: AlertItem;
  /** 跳转溯源前关闭弹层 */
  onCloseModal?: () => void;
};

export function AlertDetailPanel({ alert, onCloseModal }: AlertDetailPanelProps) {
  if (!alert) {
    return <Empty description="未找到告警信息" image={Empty.PRESENTED_IMAGE_SIMPLE} />;
  }

  return (
    <div style={{ width: 520 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: 12,
          marginBottom: 20,
          paddingBottom: 16,
          borderBottom: '1px solid #f0f0f0',
        }}
      >
        <Typography.Title level={5} style={{ margin: 0, flex: 1, lineHeight: 1.4 }}>
          {alert.title}
        </Typography.Title>
        <Tag color={severityColor[alert.severity]} style={{ margin: 0, flexShrink: 0 }}>
          {alert.severity.toUpperCase()}
        </Tag>
      </div>

      <Descriptions
        column={1}
        bordered
        size="small"
        styles={{ label: { width: 96, background: '#fafafa' } }}
        items={[
          {
            key: 'id',
            label: '告警 ID',
            children: (
              <Typography.Text copyable code style={{ fontSize: 13 }}>
                {alert.id}
              </Typography.Text>
            ),
          },
          {
            key: 'service',
            label: '服务',
            children: alert.service,
          },
          {
            key: 'severity',
            label: '级别',
            children: (
              <Tag color={severityColor[alert.severity]}>{alert.severity.toUpperCase()}</Tag>
            ),
          },
          {
            key: 'status',
            label: '状态',
            children: (
              <Tag color={statusColor[alert.status]}>{statusLabel[alert.status]}</Tag>
            ),
          },
          {
            key: 'occurredAt',
            label: '发生时间',
            children: dayjs(alert.occurredAt).format('YYYY-MM-DD HH:mm:ss'),
          },
          ...(alert.eventId
            ? [
                {
                  key: 'trace',
                  label: '溯源',
                  children: (
                    <Link
                      to={`/events/${alert.eventId}`}
                      onClick={() => onCloseModal?.()}
                    >
                      查看错误详情与会话回放
                    </Link>
                  ),
                },
              ]
            : []),
        ]}
      />
    </div>
  );
}
