export type AppMenuItem = {
  label: string;
  path: string;
  icon: string;
  permissionCodes?: string[];
  children?: AppMenuItem[];
}

export const menuItems: AppMenuItem[] = [
  {
    label: "总览",
    path: "/",
    icon: "dashboard",
    permissionCodes: ['dashboard:view'],
  },
  {
    label: "告警中心",
    path: "/alerts",
    icon: "alert",
    permissionCodes: ['alerts:view'],
  },
  {
    label: "HTTP健康检测",
    path: "/http-health-check",
    icon: "http",
    permissionCodes: ['http-health-check:view'],
    children: [{
      label: '任务列表',
      path: '/http-health-check/task-list',
      icon: 'task',
      permissionCodes: ['http:task:list'],
    },{
      label: '新建任务',
      path: '/http-health-check/new-task',
      icon: 'new-task',
      permissionCodes: ['http:task:create'],
    }],
  },
  {
    label: "前端异常上报",
    path: "/frontend-error-report",
    icon: "error",
    permissionCodes: ['frontend-error-report:view'],
    children: [{
      label: 'js错误',
      path: '/frontend-error-report/js-error',
      icon: 'js-error',
      permissionCodes: ['frontend:error:js'],
    }, {
      label: '资源加载错误',
      path: '/frontend-error-report/resource-error',
      icon: 'resource-error',
      permissionCodes: ['frontend:error:resource'],
    }, {
      label: 'Promise异常',
      path: '/frontend-error-report/promise-error',
      icon: 'promise-error',
      permissionCodes: ['frontend:error:promise'],
    }]
  },
  {
    label: "性能监控",
    path: "/performance-monitor",
    icon: "performance",
    permissionCodes: ['performance-monitor:view'],
    children: [{
      label: '页面卡顿',
      path: '/performance-monitor/page-stuck',
      icon: 'page-stuck',
      permissionCodes: ['performance:page:stuck'],
    }, {
      label: '页面加载时间',
      path: '/performance-monitor/page-load-time',
      icon: 'page-load-time',
      permissionCodes: ['performance:page:load-time'],
    }, {
      label: '页面性能指标',
      path: '/performance-monitor/page-performance-metrics',
      icon: 'page-performance-metrics',
      permissionCodes: ['performance:page:performance-metrics'],
    }]
  },
  {
    label: "设置",
    path: "/settings",
    icon: "settings",
    permissionCodes: ['settings:view'],
    children: [{
      label: '通知渠道',
      path: '/settings/notification-channels',
      icon: 'notification-channels',
      permissionCodes: ['settings:notification-channels:view'],
    }, {
      label: '项目配置',
      path: '/settings/project-configuration',
      icon: 'project-configuration',
      permissionCodes: ['settings:project-configuration:view'],
    }]
  },
];
