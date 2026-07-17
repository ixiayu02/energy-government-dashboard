import { metricDefinitions } from '../data/metricDefinitions'
import type { FilterQuery, MetricCode, TaxElectricViewModel } from '../data/types'
import { latestUpdateTime, mockMetricAdapter } from './adapter'

const heatmapMetrics: MetricCode[] = [
  'tax_electric_index',
  'electric_activity_index',
  'tax_contribution_index',
  'payment_stability_index',
]

export function getMockTaxElectric(query: FilterQuery): TaxElectricViewModel {
  const enterprises = mockMetricAdapter.enterpriseRows(query, [
    'tax_electric_index',
    'electric_activity_index',
    'tax_contribution_index',
    'payment_stability_index',
    'sales_index',
  ])
  const industryRows = mockMetricAdapter.industryRows(query, heatmapMetrics)
  const regionRanking = mockMetricAdapter.ranking(query, 'tax_electric_index', 'region')
  const industryRanking = mockMetricAdapter.ranking(query, 'tax_electric_index', 'industry')
  return {
    dataMode: 'mock',
    kpis: mockMetricAdapter.kpis(query, heatmapMetrics),
    trends: mockMetricAdapter.trends(query, [
      'tax_electric_index',
      'electric_activity_index',
      'tax_contribution_index',
      'payment_stability_index',
    ]),
    regionRanking,
    heatmap: industryRows.flatMap((row) => heatmapMetrics.map((metricCode) => ({
      industryCode: row.industryCode,
      industryName: row.industryName,
      metricCode,
      metricName: metricDefinitions[metricCode].label,
      value: Number(row.values[metricCode] ?? 0),
    }))),
    levelDistribution: mockMetricAdapter.distribution(query, 'tax_electric_index'),
    enterprises,
    insights: [
      `${regionRanking[0]?.entityName ?? '当前区域'}税电融合指数领先，电力与税收变化方向较一致。`,
      `${industryRanking[0]?.entityName ?? '重点行业'}匹配表现突出，可作为生产经营活跃样本持续观察。`,
      '缴费稳定度对综合匹配的影响较大，建议关注连续两期下降的脱敏企业。',
      '当前结果由 MPC 联合计算产生，仅展示脱敏指标与等级。',
    ],
    quality: {
      matchedSamples: enterprises.length,
      fieldCompleteness: '4 / 4',
      computationStatus: '完成',
      modelVersion: 'v1.1',
    },
    updatedAt: latestUpdateTime(enterprises),
  }
}
