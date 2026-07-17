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
    'economic_operation_index',
    'production_index',
    'profit_index',
    'power_activity_index',
    'macro_environment_index',
    'macro_pressure_index',
    'warning_level',
    'change_rate',
  ])
  const warnings = warningDistribution(query)
  const warningCount = warnings.find((item) => item.level === 'warning')?.value ?? 0
  const warningKpi = mockMetricAdapter.kpis(query, ['warning_level'])[0]

  return {
    dataMode: 'mock',
    kpis: [
      ...mockMetricAdapter.kpis(query, [
        'economic_operation_index',
        'macro_environment_index',
        'macro_pressure_index',
      ]),
      {
        ...warningKpi,
        label: '预警区域数',
        value: warningCount,
        unit: '个',
        changeRate: 0,
        statusText: warningCount > 0 ? '需要关注' : '稳中向好',
        statusTone: warningCount > 0 ? 'attention' : 'normal',
        icon: '警',
      },
    ],
    trends: mockMetricAdapter.trends(query, [
      'economic_operation_index',
      'production_index',
      'macro_environment_index',
      'macro_pressure_index',
    ]),
    regionRanking: mockMetricAdapter.ranking(query, 'economic_operation_index', 'region'),
    contributionDistribution: rankingToDistribution(mockMetricAdapter.ranking(query, 'production_index', 'industry')),
    volatilityDistribution: volatilityDistribution(query),
    warningDistribution: warnings,
    regions,
    insights: [
      '经济运行指数为区域级 MPC 模型结果，不对应单一企业经营数据。',
      '宏观环境指数综合产业利润表现，宏观压力指数反映通胀与融资成本等压力变量。',
      `${regions[0]?.regionName ?? '当前区域'}经济运行指数处于当前筛选范围的前列。`,
    ],
    updatedAt: latestUpdateTime(regions),
  }
}
