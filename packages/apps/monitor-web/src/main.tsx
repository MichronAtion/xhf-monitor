import { createRoot } from 'react-dom/client'
import './index.css'
import './styles/global.scss'
import router from './app/router'
import { RouterProvider } from 'react-router-dom'
import { initMonitor } from '@/shared/monitor/init'

initMonitor()

async function enableMocking() {
  if (import.meta.env.DEV && import.meta.env.VITE_ENABLE_MOCKING === 'true') {
    const { mockWorker } = await import('./mocks/browser');
    await mockWorker.start({
      onUnhandledRequest: 'bypass',
    });
  }
}

enableMocking().then(() => {
  createRoot(document.getElementById('root')!).render(
    <RouterProvider router={router} />
  )
});
