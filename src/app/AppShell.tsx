import { Outlet } from 'react-router-dom'
import { Brand } from '../components/layout/Brand'
import { Sidebar } from '../components/layout/Sidebar'
import { GlobalFilterBar } from '../components/filters/GlobalFilterBar'

export function AppShell() {
  return (
    <div className="app-shell">
      <header className="top-bar">
        <Brand />
        <GlobalFilterBar />
      </header>
      <div className="app-body">
        <Sidebar />
        <main className="dashboard-main" id="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
