/* eslint-disable react-refresh/only-export-components -- 路由表非仅导出组件 */
import { lazy } from 'react'
import { createBrowserRouter, useParams } from 'react-router-dom'
import MainLayout from '@/layouts/MainLayout'

const DashboardPage = lazy(() => import('@/pages/DashboardPage'))
const AlertCenterPage = lazy(() => import('@/pages/AlertCenterPage'))
const PerformanceSummaryPage = lazy(() => import('@/pages/PerformanceSummaryPage'))
const PerformanceDetailPage = lazy(() => import('@/pages/PerformanceDetailPage'))
const ErrorListPage = lazy(() => import('@/pages/ErrorListPage'))
const EventDetailPage = lazy(() => import('@/pages/EventDetailPage'))

const PlaceholderPage = ({ title }: { title: string }) => <div>{title}建设中</div>

function EventDetailRoute() {
  const { eventId } = useParams()
  return <EventDetailPage key={eventId} />
}

function PerformanceDetailRoute() {
  const { eventId } = useParams()
  return <PerformanceDetailPage key={eventId} />
}

const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'alerts', element: <AlertCenterPage /> },
      { path: 'http-health-check/task-list', element: <PlaceholderPage title="任务列表" /> },
      { path: 'http-health-check/new-task', element: <PlaceholderPage title="新建任务" /> },
      {
        path: 'performance-monitor/page-stuck',
        element: <PerformanceSummaryPage />,
      },
      {
        path: 'performance-monitor/page-load-time',
        element: <PerformanceSummaryPage />,
      },
      {
        path: 'performance-monitor/page-performance-metrics',
        element: <PerformanceSummaryPage />,
      },
      {
        path: 'performance-monitor/reports/:eventId',
        element: <PerformanceDetailRoute />,
      },
      {
        path: 'frontend-error-report/js-error',
        element: <ErrorListPage />,
      },
      {
        path: 'frontend-error-report/resource-error',
        element: <ErrorListPage />,
      },
      {
        path: 'frontend-error-report/promise-error',
        element: <ErrorListPage />,
      },
      { path: 'events/:eventId', element: <EventDetailRoute /> },
    ],
  },
])

export default router
