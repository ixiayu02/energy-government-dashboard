import type { FilterQuery, OverviewViewModel } from '../data/types'
import { latestUpdateTime, mockMetricAdapter } from './adapter'

export function getMockOverview(query: FilterQuery): OverviewViewModel {
  const enterprises = mockMetricAdapter.enterpriseRows(query, [
    'tax_electric_index',
    'production_index',
    'sales_index',
    'economic_operation_index',
    'low_carbon_score',
    'carbon_total',
  ])
  return {
    dataMode: 'mock',
    kpis: mockMetricAdapter.kpis(query, [
      'tax_electric_index',
      'production_index',
      'sales_index',
      'economic_operation_index',
      'low_carbon_score',
      'carbon_total',
    ]),
    trends: mockMetricAdapter.trends(query, [
      'tax_electric_index',
      'economic_operation_index',
      'low_carbon_score',
    ]),
    regionRanking: mockMetricAdapter.ranking(query, 'tax_electric_index', 'region'),
    industryRanking: mockMetricAdapter.ranking(query, 'industry_score', 'industry'),
    levelDistribution: mockMetricAdapter.distribution(query, 'low_carbon_score'),
    enterprises,
    privacyStatus: {
      mode: '安全多方计算（MPC）',
      rawDataOutbound: '否',
      matchedSamples: enterprises.length,
      visibleScope: '授权用户',
      alignmentStatus: '已完成',
      modelVersion: 'v1.0',
    },
    updatedAt: latestUpdateTime(enterprises),
  }
}
