import { NavLink } from 'react-router-dom'
import { DashboardIcon, type DashboardIconName } from './DashboardIcon'

const navItems: Array<{ to: string; label: string; icon: DashboardIconName; end?: boolean }> = [
  { to: '/', label: '综合总览', icon: 'overview', end: true },
  { to: '/economy', label: '经济运行', icon: 'economy' },
  { to: '/tax-electric', label: '税电融合', icon: 'taxElectric' },
  { to: '/low-carbon', label: '低碳管理', icon: 'lowCarbon' },
  { to: '/industry', label: '行业画像', icon: 'industry' },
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
