import { metricDefinitions } from '../data/metricDefinitions'
import type { FilterQuery, MetricCode, SalesViewModel } from '../data/types'
import { latestUpdateTime, mockMetricAdapter } from './adapter'

const salesMetrics: MetricCode[] = [
  'tax_basis_index',
  'taxable_quantity_index',
  'tax_payment_index',
  'sales_index',
]

export function getMockSales(query: FilterQuery): SalesViewModel {
  const enterprises = mockMetricAdapter.enterpriseRows(query, [
    'sales_index',
    'tax_basis_index',
    'tax_payment_index',
    'sales_warning_level',
  ])
  const industries = mockMetricAdapter.industryRows(query, salesMetrics)
  const ranking = mockMetricAdapter.ranking(query, 'sales_index', 'industry')

  return {
    dataMode: 'mock',
    kpis: mockMetricAdapter.kpis(query, [
      'sales_index',
      'tax_basis_index',
      'tax_payment_index',
      'sales_warning_level',
    ]),
    trends: mockMetricAdapter.trends(query, [
      'sales_index',
      'tax_basis_index',
      'tax_payment_index',
    ]),
    industryRanking: ranking,
    heatmap: industries.flatMap((row) => salesMetrics.map((metricCode) => ({
      dimensionCode: row.industryCode,
      dimensionName: row.industryName,
      metricCode,
      metricName: metricDefinitions[metricCode].label,
      value: Number(row.values[metricCode] ?? 0),
    }))),
    levelDistribution: mockMetricAdapter.distribution(query, 'sales_index'),
    enterprises,
    insights: [
      '销售指数基于税务特征建模，不直接展示企业真实销售额。',
      `${ranking[0]?.entityName ?? '重点行业'}在当前筛选条件下的销售活跃度居前。`,
      '计税依据、应税数量与税款实缴均以标准化模型结果展示。',
    ],
    updatedAt: latestUpdateTime(enterprises),
  }
}
