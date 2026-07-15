import type { KpiDatum } from '../../data/types'
import { KpiCard } from './KpiCard'

export function KpiGrid({ kpis, columns = 4 }: { kpis: KpiDatum[]; columns?: 4 | 6 }) {
  return (
    <section className={`kpi-grid kpi-grid--${columns}`} aria-label="核心指标">
      {kpis.map((kpi, index) => <KpiCard index={index} key={kpi.label} kpi={kpi} />)}
    </section>
  )
}
