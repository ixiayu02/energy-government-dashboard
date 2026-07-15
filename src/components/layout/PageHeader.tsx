import { dataMode } from '../../data/dashboardService'

export function PageHeader({ title, description }: { title: string; description?: string }) {
  return (
    <header className="page-header">
      <span className="page-header__line" />
      <h1>{title}</h1>
      {description ? <p>{description}</p> : null}
      <span className={`data-mode data-mode--${dataMode}`}>
        {dataMode === 'mock' ? '演示数据' : 'API 数据'}
      </span>
    </header>
  )
}
