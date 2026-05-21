import { Timeline, Typography } from 'antd';
import dayjs from 'dayjs';
import type { Breadcrumb } from '../types';

const typeLabel: Record<Breadcrumb['type'], string> = {
  navigation: '导航',
  click: '点击',
  console: '控制台',
  http: '请求',
  custom: '自定义',
};

type BreadcrumbTimelineProps = {
  breadcrumbs: Breadcrumb[];
};

export function BreadcrumbTimeline({ breadcrumbs }: BreadcrumbTimelineProps) {
  if (breadcrumbs.length === 0) {
    return <Typography.Text type="secondary">暂无用户行为轨迹</Typography.Text>;
  }

  const items = [...breadcrumbs]
    .sort((a, b) => a.timestamp - b.timestamp)
    .map((crumb) => ({
      color: crumb.level === 'error' ? 'red' : crumb.level === 'warning' ? 'orange' : 'blue',
      children: (
        <div>
          <Typography.Text strong>
            {typeLabel[crumb.type]}
            {crumb.category ? ` · ${crumb.category}` : ''}
          </Typography.Text>
          <div style={{ color: '#666', fontSize: 12 }}>
            {dayjs(crumb.timestamp).format('HH:mm:ss.SSS')}
            {crumb.message ? ` — ${crumb.message}` : ''}
          </div>
          {crumb.data && Object.keys(crumb.data).length > 0 && (
            <pre
              style={{
                margin: '4px 0 0',
                padding: 8,
                background: '#fafafa',
                borderRadius: 4,
                fontSize: 11,
                overflow: 'auto',
                maxHeight: 120,
              }}
            >
              {JSON.stringify(crumb.data, null, 2)}
            </pre>
          )}
        </div>
      ),
    }));

  return <Timeline items={items} />;
}
