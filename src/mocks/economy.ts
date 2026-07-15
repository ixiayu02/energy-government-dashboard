import type { DistributionDatum, EconomyViewModel, FilterQuery, StatusTone } from '../data/types'
import { latestUpdateTime, mockMetricAdapter, previousPeriod, rankingToDistribution } from './adapter'

function volatilityDistribution(query: FilterQuery): DistributionDatum[] {
  const current = mockMetricAdapter.regionRows(query, ['economic_operation_index'])
  const previous = mockMetricAdapter.regionRows({ ...query, period: previousPeriod(query.period) }, ['economic_operation_index'])
  const previousMap = new Map(previous.map((row) => [row.regionCode, Number(row.values.economic_operation_index)]))
  const groups = [
    { level: 'rise-high', label: '大幅上升', tone: 'normal' as StatusTone, count: 0 },
    { level: 'rise-low', label: '小幅上升', tone: 'normal' as StatusTone, count: 0 },
    { level: 'stable', label: '基本平稳', tone: 'attention' as StatusTone, count: 0 },
    { level: 'fall-low', label: '小幅下降', tone: 'attention' as StatusTone, count: 0 },
    { level: 'fall-high', label: '大幅下降', tone: 'warning' as StatusTone, count: 0 },
  ]
  current.forEach((row) => {
    const value = Number(row.values.economic_operation_index)
    const previousValue = previousMap.get(row.regionCode) ?? value
    const change = value - previousValue
    const index = change > 2 ? 0 : change > 0.5 ? 1 : change > -0.5 ? 2 : change > -2 ? 3 : 4
    groups[index].count += 1
  })
  const total = current.length || 1
  return groups.map((group) => ({
    level: group.level,
    label: group.label,
    tone: group.tone,
    value: group.count,
    ratio: Math.round((group.count / total) * 1000) / 10,
  }))
}

function warningDistribution(query: FilterQuery): DistributionDatum[] {
  const rows = mockMetricAdapter.regionRows(query, ['warning_level'])
  const config = [
    { level: 'normal', label: '正常', tone: 'normal' as StatusTone, test: (value: number) => value < 1.5 },
    { level: 'attention', label: '关注', tone: 'attention' as StatusTone, test: (value: number) => value >= 1.5 && value < 2.5 },
    { level: 'warning', label: '预警', tone: 'warning' as StatusTone, test: (value: number) => value >= 2.5 },
  ]
  const total = rows.length || 1
  return config.map((item) => {
    const value = rows.filter((row) => item.test(Number(row.values.warning_level))).length
    return { ...item, value, ratio: Math.round((value / total) * 1000) / 10 }
  })
}

export function getMockEconomy(query: FilterQuery): EconomyViewModel {
  const regions = mockMetricAdapter.regionRows(query, [
    'production_index',
    'economic_operation_index',
    'macro_pressure_index',
    'region_activity_index',
    'power_operation_index',
    'profit_index',
    'warning_level',
    'change_rate',
  ])
  const contributionRanking = mockMetricAdapter.ranking(query, 'production_index', 'industry')
  return {
    dataMode: 'mock',
    kpis: mockMetricAdapter.kpis(query, [
      'production_index',
      'economic_operation_index',
      'macro_pressure_index',
      'region_activity_index',
    ]),
    trends: mockMetricAdapter.trends(query, [
      'economic_operation_index',
      'production_index',
      'macro_pressure_index',
    ]),
    regionRanking: mockMetricAdapter.ranking(query, 'economic_operation_index', 'region'),
    contributionDistribution: rankingToDistribution(contributionRanking),
    volatilityDistribution: volatilityDistribution(query),
    warningDistribution: warningDistribution(query),
    regions,
    updatedAt: latestUpdateTime(regions),
  }
}
