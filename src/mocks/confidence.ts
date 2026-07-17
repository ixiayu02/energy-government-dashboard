import { metricDefinitions } from '../data/metricDefinitions'
import type { ConfidenceViewModel, FilterQuery, MetricCode } from '../data/types'
import { latestUpdateTime, mockMetricAdapter } from './adapter'

const confidenceMetrics: MetricCode[] = [
  'power_stability_index',
  'income_vs_industry_index',
  'transaction_vs_industry_index',
  'default_risk_probability',
]

export function getMockConfidence(query: FilterQuery): ConfidenceViewModel {
  const enterprises = mockMetricAdapter.enterpriseRows(query, [
    'confidence_index',
    ...confidenceMetrics,
  ])
  const industries = mockMetricAdapter.industryRows(query, confidenceMetrics)
  const ranking = mockMetricAdapter.ranking(query, 'confidence_index', 'industry')

  return {
    dataMode: 'mock',
    kpis: mockMetricAdapter.kpis(query, [
      'confidence_index',
      'power_stability_index',
      'income_vs_industry_index',
      'default_risk_probability',
    ]),
    trends: mockMetricAdapter.trends(query, [
      'confidence_index',
      'power_stability_index',
      'transaction_vs_industry_index',
    ]),
    industryRanking: ranking,
    heatmap: industries.flatMap((row) => confidenceMetrics.map((metricCode) => ({
      dimensionCode: row.industryCode,
      dimensionName: row.industryName,
      metricCode,
      metricName: metricDefinitions[metricCode].label,
      value: Number(row.values[metricCode] ?? 0),
    }))),
    levelDistribution: mockMetricAdapter.distribution(query, 'confidence_index'),
    enterprises,
    insights: [
      '信心指数结合企业用电稳定性与金融经营特征，结果经 MPC 联合计算后返回。',
      `${ranking[0]?.entityName ?? '重点行业'}信心指数居前，经营稳定性与相对行业表现较好。`,
      '收入、交易与融资仅以标准化模型结果或风险等级展示，不显示原始金额。',
    ],
    updatedAt: latestUpdateTime(enterprises),
  }
}
