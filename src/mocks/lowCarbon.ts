import type { DistributionDatum, FilterQuery, KpiDatum, LowCarbonViewModel } from '../data/types'
import { latestUpdateTime, mockMetricAdapter, previousPeriod } from './adapter'

function aLevelKpi(query: FilterQuery): KpiDatum {
  const current = mockMetricAdapter.distribution(query, 'low_carbon_score').find((item) => item.level === 'A')?.ratio ?? 0
  const previous = mockMetricAdapter.distribution(
    { ...query, period: previousPeriod(query.period) },
    'low_carbon_score',
  ).find((item) => item.level === 'A')?.ratio ?? current
  return {
    metricCode: 'carbon_level',
    label: 'A级企业占比',
    value: current,
    unit: '%',
    changeRate: Math.round((current - previous) * 10) / 10,
    statusText: current >= 20 ? '持续提升' : '需要关注',
    statusTone: current >= 20 ? 'normal' : 'attention',
    icon: '企',
    precision: 1,
    computationState: 'completed',
  }
}

function energyDistribution(query: FilterQuery): DistributionDatum[] {
  const config = [
    { code: 'power_ratio' as const, label: '电力', tone: 'normal' as const },
    { code: 'coal_ratio' as const, label: '煤炭', tone: 'attention' as const },
    { code: 'gas_ratio' as const, label: '天然气', tone: 'normal' as const },
    { code: 'oil_ratio' as const, label: '油品', tone: 'warning' as const },
  ]
  return config.map((item) => {
    const value = mockMetricAdapter.value(query, item.code)
    return { level: item.code, label: item.label, tone: item.tone, value, ratio: value }
  })
}

export function getMockLowCarbon(query: FilterQuery): LowCarbonViewModel {
  const enterprises = mockMetricAdapter.enterpriseRows(query, [
    'low_carbon_score',
    'carbon_total',
    'carbon_intensity',
    'carbon_change_rate',
  ])
  return {
    dataMode: 'mock',
    kpis: [
      ...mockMetricAdapter.kpis(query, ['low_carbon_score', 'carbon_total', 'carbon_intensity']),
      aLevelKpi(query),
    ],
    trends: mockMetricAdapter.trends(query, ['carbon_total', 'carbon_intensity', 'low_carbon_score']),
    energyDistribution: energyDistribution(query),
    industryRanking: mockMetricAdapter.ranking(query, 'carbon_total', 'industry'),
    levelDistribution: mockMetricAdapter.distribution(query, 'low_carbon_score'),
    enterprises,
    suggestions: [
      '优化用能结构，提高电力与天然气等清洁能源占比。',
      '推进工艺设备能效升级，优先改造高耗能生产单元。',
      '完善碳数据监测与核算机制，持续跟踪碳强度变化。',
      '开展供应链协同减碳，对连续预警对象形成整改闭环。',
    ],
    updatedAt: latestUpdateTime(enterprises),
  }
}
