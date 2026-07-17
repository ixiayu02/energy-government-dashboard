import type { FilterQuery, OverviewViewModel } from '../data/types'
import { latestUpdateTime, mockMetricAdapter } from './adapter'

const coreMetrics = [
  'tax_electric_index',
  'production_index',
  'sales_index',
  'confidence_index',
  'economic_operation_index',
] as const

export function getMockOverview(query: FilterQuery): OverviewViewModel {
  const enterprises = mockMetricAdapter.enterpriseRows(query, [...coreMetrics])
  const regionRanking = mockMetricAdapter.ranking(query, 'composite_index', 'region')
  const economicRegionRanking = mockMetricAdapter.ranking(query, 'economic_operation_index', 'region')
  const industryRanking = mockMetricAdapter.ranking(query, 'confidence_index', 'industry')

  return {
    dataMode: 'mock',
    kpis: mockMetricAdapter.kpis(query, [...coreMetrics, 'macro_pressure_index']),
    trends: mockMetricAdapter.trends(query, [...coreMetrics]),
    regionRanking,
    economicRegionRanking,
    industryRanking,
    levelDistribution: mockMetricAdapter.distribution(query, 'composite_index'),
    enterprises,
    privacyStatus: {
      mode: '安全多方计算（MPC）',
      rawDataOutbound: '否',
      matchedSamples: enterprises.length,
      visibleScope: '授权用户',
      alignmentStatus: '已完成',
      modelVersion: 'v1.1',
    },
    insights: [
      `五类模型结果已按${query.period}统计期完成密态聚合，仅展示脱敏结果。`,
      `${regionRanking[0]?.entityName ?? '当前区域'}综合指数居前，建议持续观察其生产与税电协同变化。`,
      `${economicRegionRanking[0]?.entityName ?? '当前区域'}经济运行指数表现较好，区域活跃度保持稳定。`,
      '销售与信心指数均为模型输出，不展示企业原始税务或金融明细。',
    ],
    updatedAt: latestUpdateTime(enterprises),
  }
}
