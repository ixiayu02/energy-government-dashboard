import { NavLink } from 'react-router-dom'
import { DashboardIcon, type DashboardIconName } from './DashboardIcon'

const navItems: Array<{ to: string; label: string; icon: DashboardIconName; end?: boolean }> = [
  { to: '/', label: '综合总览', icon: 'overview', end: true },
  { to: '/tax-electric', label: '税电融合', icon: 'taxElectric' },
  { to: '/production', label: '生产指数', icon: 'production' },
  { to: '/sales', label: '销售指数', icon: 'sales' },
  { to: '/confidence', label: '信心指数', icon: 'confidence' },
  { to: '/economy', label: '经济运行', icon: 'economy' },
]

export function Sidebar() {
  return (
    <aside className="sidebar" aria-label="业务导航">
      <nav className="sidebar__nav">
        {navItems.map((item) => (
          <NavLink
            className={({ isActive }) => `sidebar__link${isActive ? ' sidebar__link--active' : ''}`}
            end={item.end}
            key={item.to}
            to={item.to}
          >
            <DashboardIcon name={item.icon} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar__illustration" aria-hidden="true">
        <span className="tower tower--left" />
        <span className="tower tower--center" />
        <span className="tower tower--right" />
        <span className="orbit" />
      </div>
      <div className="sidebar__status">
        <span />
        数据安全计算中
      </div>
    </aside>
  )
}
