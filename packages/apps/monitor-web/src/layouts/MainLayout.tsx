import { lazy, Suspense } from 'react'
import { Layout } from 'antd'
import { Outlet } from 'react-router-dom'
import { ModalHolder } from '@/shared/ui/modal/Modal'
import styles from './MainLayout.module.scss'
const { Header, Content, Sider } = Layout;

const AppSider = lazy(() => import('./components/AppSider'))
const AppHeader = lazy(() => import('./components/AppHeader'))

export default function MainLayout() {
  return (
    <Layout className={styles.mainLayout}>
      <Header className={styles.header}>
        <Suspense fallback={<div>头部加载中…</div>}>
          <AppHeader />
        </Suspense>
      </Header>
      <Layout>
        <Sider className={styles.sider}>
          <Suspense fallback={<div>侧边栏加载中…</div>}>
            <AppSider />
          </Suspense>
        </Sider>
        <Content className={styles.content}>
          <Suspense fallback={<div>页面加载中…</div>}>
            <Outlet />
          </Suspense>
        </Content>
      </Layout>
      <ModalHolder />
    </Layout>
  );
}
