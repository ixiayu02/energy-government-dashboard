import { useMemo } from 'react'
import { KpiGrid } from '../../components/cards/KpiGrid'
import { EChart } from '../../components/charts/EChart'
import { donutChartOption, matrixHeatmapOption, rankingChartOption, trendChartOption } from '../../components/charts/chartOptions'
import { Panel } from '../../components/layout/Panel'
import { EmptyState, ErrorState, LoadingState } from '../../components/status/DataStates'
import { StatusTag } from '../../components/status/StatusTag'
import { DataTable, type DataColumn } from '../../components/tables/DataTable'
import { dashboardService } from '../../data/dashboardService'
import type { EnterpriseMetricRow } from '../../data/types'
import { useDashboardData } from '../../hooks/useDashboardData'

function defaultRiskTag(probability: number) {
  if (probability <= 15) return { tone: 'normal' as const, label: '低风险' }
  if (probability <= 30) return { tone: 'attention' as const, label: '关注' }
  return { tone: 'warning' as const, label: '高风险' }
}

const columns: DataColumn<EnterpriseMetricRow>[] = [
  { key: 'id', label: '企业脱敏标识', width: 126, render: (row) => row.enterpriseIdHash, sortValue: (row) => row.enterpriseIdHash },
  { key: 'industry', label: '所属行业', width: 116, render: (row) => row.industryName, sortValue: (row) => row.industryName },
  { key: 'confidence', label: '信心指数', width: 92, align: 'right', render: (row) => row.values.confidence_index?.toFixed(1), sortValue: (row) => row.values.confidence_index ?? 0 },
  { key: 'power', label: '用电稳定度', width: 100, align: 'right', render: (row) => row.values.power_stability_index?.toFixed(1), sortValue: (row) => row.values.power_stability_index ?? 0 },
  { key: 'income', label: '收入相对行业', width: 112, align: 'right', render: (row) => row.values.income_vs_industry_index?.toFixed(1), sortValue: (row) => row.values.income_vs_industry_index ?? 0 },
  { key: 'transaction', label: '交易相对行业', width: 112, align: 'right', render: (row) => row.values.transaction_vs_industry_index?.toFixed(1), sortValue: (row) => row.values.transaction_vs_industry_index ?? 0 },
  { key: 'risk', label: '风险等级', width: 86, align: 'center', render: (row) => { const tag = defaultRiskTag(row.values.default_risk_probability ?? 100); return <StatusTag tone={tag.tone}>{tag.label}</StatusTag> }, sortValue: (row) => row.values.default_risk_probability ?? 100 },
  { key: 'time', label: '更新时间', width: 148, render: (row) => row.updateTime },
]

export function ConfidencePage() {
  const { data, error, isLoading, retry } = useDashboardData(dashboardService.getConfidence)
  const trendOption = useMemo(() => trendChartOption(data?.trends ?? []), [data?.trends])
  const rankingOption = useMemo(() => rankingChartOption(data?.industryRanking ?? []), [data?.industryRanking])
  const heatmapOption = useMemo(() => matrixHeatmapOption((data?.heatmap ?? []).map((item) => ({
    xName: item.metricName.replace('相对行业指数', '').replace('指数', '').replace('概率', ''),
    yName: item.dimensionName,
    value: item.value,
  }))), [data?.heatmap])
  const distributionOption = useMemo(() => donutChartOption(data?.levelDistribution ?? [], '脱敏企业', String(data?.enterprises.length ?? 0)), [data?.enterprises.length, data?.levelDistribution])

  if (isLoading) return <LoadingState />
  if (error) return <ErrorState message={error} retry={retry} />
  if (!data || data.enterprises.length === 0) return <EmptyState />

  return (
    <div className="dashboard-page model-page confidence-page">
      <KpiGrid columns={4} kpis={data.kpis} />
      <div className="model-page__primary-grid">
        <Panel title="信心指数趋势"><EChart height="246px" option={trendOption} /></Panel>
        <Panel title="行业信心排名"><EChart height="246px" option={rankingOption} /></Panel>
        <Panel title="信心构成分析"><EChart height="246px" option={heatmapOption} /></Panel>
      </div>
      <div className="model-page__secondary-grid">
        <Panel title="企业信心等级分布"><EChart height="178px" option={distributionOption} /></Panel>
        <Panel title="风险提示"><ul className="insight-list">{data.insights.map((item, index) => <li key={index}><span />{item}</li>)}</ul></Panel>
        <Panel title="隐私展示原则">
          <ul className="governance-list model-page__method">
            <li><span>1</span>信心指数反映企业经营稳定性与信用信心。</li>
            <li><span>2</span>收入、交易、贷款仅以标准化结果或风险等级展示。</li>
            <li><span>3</span>前端不展示原始金融明细，也不重新计算违约模型。</li>
          </ul>
        </Panel>
      </div>
      <Panel className="model-page__table" title="企业信心指数结果列表">
        <DataTable columns={columns} data={data.enterprises} pageSize={10} rowKey={(row) => row.enterpriseIdHash} searchable searchText={(row) => `${row.enterpriseIdHash} ${row.industryName}`} />
      </Panel>
    </div>
  )
}
