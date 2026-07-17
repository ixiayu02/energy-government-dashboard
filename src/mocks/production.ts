import { metricDefinitions } from '../data/metricDefinitions'
import type { FilterQuery, MetricCode, ProductionViewModel } from '../data/types'
import { latestUpdateTime, mockMetricAdapter } from './adapter'

const powerMetrics: MetricCode[] = [
  'primary_power_index',
  'secondary_power_index',
  'tertiary_power_index',
]

export function getMockProduction(query: FilterQuery): ProductionViewModel {
  const regions = mockMetricAdapter.regionRows(query, [
    ...powerMetrics,
    'living_power_index',
    'power_activity_index',
    'profit_index',
    'production_index',
    'change_rate',
  ])
  const ranking = mockMetricAdapter.ranking(query, 'production_index', 'region')

  return {
    dataMode: 'mock',
    kpis: mockMetricAdapter.kpis(query, [
      'production_index',
      'power_activity_index',
      'profit_index',
      'secondary_power_index',
    ]),
    trends: mockMetricAdapter.trends(query, [
      'production_index',
      'power_activity_index',
      'profit_index',
    ]),
    regionRanking: ranking,
    heatmap: regions.flatMap((row) => powerMetrics.map((metricCode) => ({
      dimensionCode: row.regionCode,
      dimensionName: row.regionName,
      metricCode,
      metricName: metricDefinitions[metricCode].label,
      value: Number(row.values[metricCode] ?? 0),
    }))),
    regions,
    insights: [
      '生产指数由用电活跃度与产业利润指数共同反映，前端仅展示密态模型结果。',
      `第二产业用电在当前统计期对${ranking[0]?.entityName ?? '重点区域'}生产活跃度的支撑较明显。`,
      '一、二、三产业用电指数均为标准化结果，不展示原始用电量。',
    ],
    updatedAt: latestUpdateTime(regions),
  }
}
