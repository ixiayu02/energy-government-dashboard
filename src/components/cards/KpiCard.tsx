import { metricDefinitions } from '../../data/metricDefinitions'
import type { KpiDatum } from '../../data/types'

const accents = ['cyan', 'blue', 'violet', 'green', 'orange', 'cyan']

function formatValue(kpi: KpiDatum) {
  if (!Number.isFinite(kpi.value)) return '--'
  return new Intl.NumberFormat('zh-CN', {
    maximumFractionDigits: kpi.precision ?? 1,
    minimumFractionDigits: kpi.precision ?? 1,
  }).format(kpi.value)
}

export function KpiCard({ kpi, index = 0 }: { kpi: KpiDatum; index?: number }) {
  const direction = metricDefinitions[kpi.metricCode].direction
  const improved = direction === 'lower' ? kpi.changeRate <= 0 : kpi.changeRate >= 0
  const arrow = kpi.changeRate >= 0 ? '↑' : '↓'
  const changeClass = improved ? 'kpi-card__change--good' : 'kpi-card__change--bad'

  return (
    <article className={`kpi-card kpi-card--${accents[index % accents.length]}`}>
      <div className="kpi-card__icon" aria-hidden="true">{kpi.icon}</div>
      <div className="kpi-card__content">
        <h2>{kpi.label}</h2>
        <div className="kpi-card__value-row">
          <strong>{formatValue(kpi)}</strong>
          {kpi.unit ? <span className="kpi-card__unit">{kpi.unit}</span> : null}
        </div>
        <div className="kpi-card__meta">
          <span className={`kpi-card__change ${changeClass}`}>{arrow} {Math.abs(kpi.changeRate).toFixed(1)}%</span>
          <span className={`status-tag status-tag--${kpi.statusTone}`}>{kpi.statusText}</span>
        </div>
        <div className="kpi-card__compute"><span /> MPC 计算完成</div>
      </div>
    </article>
  )
}
