import { metricDefinitions } from '../data/metricDefinitions'
import type { FilterQuery, IndustryHeatmapCell, IndustryViewModel, KpiDatum, MetricCode } from '../data/types'
import { latestUpdateTime, mockMetricAdapter } from './adapter'

const metrics: MetricCode[] = [
  'production_activity',
  'tax_contribution',
  'sales_activity',
  'low_carbon_score',
  'industry_score',
]

function keyIndustryKpi(query: FilterQuery, count: number): KpiDatum {
  return {
    metricCode: 'enterprise_count',
    label: '重点行业数',
    value: count,
    unit: '个',
    changeRate: 0,
    statusText: query.industryCode === 'all' ? '覆盖完整' : '当前筛选',
    statusTone: 'normal',
    icon: '企',
    precision: 0,
    computationState: 'completed',
  }
}

export function getMockIndustry(query: FilterQuery): IndustryViewModel {
  const industries = mockMetricAdapter.industryRows(query, [...metrics, 'change_rate'])
  const ranking = mockMetricAdapter.ranking(query, 'industry_score', 'industry')
  const heatmap: IndustryHeatmapCell[] = industries.flatMap((row) => metrics.map((metricCode) => ({
    industryCode: row.industryCode,
    industryName: row.industryName,
    metricCode,
    metricName: metricDefinitions[metricCode].label,
    value: Number(row.values[metricCode] ?? 0),
  })))
  const rankingMap = new Map(ranking.map((item) => [item.entityCode, item.rank]))
  const profiles = industries
    .map((row) => ({ ...row, rank: rankingMap.get(row.industryCode) ?? 999 }))
    .sort((left, right) => left.rank - right.rank)
    .slice(0, 4)
  const kpis = mockMetricAdapter.kpis(query, ['industry_score', 'production_activity', 'low_carbon_score'])
  return {
    dataMode: 'mock',
    kpis: [keyIndustryKpi(query, industries.length), ...kpis],
    ranking,
    multiMetric: heatmap.filter((cell) => profiles.some((profile) => profile.industryCode === cell.industryCode)),
    heatmap,
    scoreDistribution: mockMetricAdapter.distribution(query, 'industry_score'),
    profiles,
    industries: industries.sort((left, right) => (rankingMap.get(left.industryCode) ?? 999) - (rankingMap.get(right.industryCode) ?? 999)),
    updatedAt: latestUpdateTime(industries),
  }
}
