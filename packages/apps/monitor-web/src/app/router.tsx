/* eslint-disable react-refresh/only-export-components -- 路由表非仅导出组件 */
import { lazy } from 'react'
import { createBrowserRouter } from 'react-router-dom'
import MainLayout from '@/layouts/MainLayout'

const DashboardPage = lazy(() => import('@/pages/DashboardPage'))
const AlertCenterPage = lazy(() => import('@/pages/AlertCenterPage'))

const PlaceholderPage = ({ title }: { title: string }) => <div>{title}建设中</div>

const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'alerts', element: <AlertCenterPage /> },
      { path: 'http-health-check/task-list', element: <PlaceholderPage title="任务列表" /> },
      { path: 'http-health-check/new-task', element: <PlaceholderPage title="新建任务" /> },
    ],
  },
])

export default router