import { MetricAdapter } from '../data/metricAdapter'
import type { DistributionDatum, RankingDatum, StatusTone } from '../data/types'
import { metricResults, periods } from './dataset'

export const mockMetricAdapter = new MetricAdapter(metricResults)

export function latestUpdateTime(rows: Array<{ updateTime: string }>) {
  return rows.reduce((latest, row) => (row.updateTime > latest ? row.updateTime : latest), '')
}

export function previousPeriod(period: string) {
  const index = periods.indexOf(period)
  return periods[Math.max(0, index - 1)]
}

export function rankingToDistribution(ranking: RankingDatum[]): DistributionDatum[] {
  const total = ranking.reduce((sum, item) => sum + item.value, 0) || 1
  const tones: StatusTone[] = ['normal', 'normal', 'attention', 'warning']
  return ranking.slice(0, 7).map((item, index) => ({
    level: item.entityCode,
    label: item.entityName,
    value: item.value,
    ratio: Math.round((item.value / total) * 1000) / 10,
    tone: tones[Math.min(tones.length - 1, Math.floor(index / 2))],
  }))
}
