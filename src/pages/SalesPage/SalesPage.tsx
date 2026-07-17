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

function salesWarningTag(level: number) {
  if (level < 1.5) return { tone: 'normal' as const, label: '正常' }
  if (level < 2.5) return { tone: 'attention' as const, label: '关注' }
  return { tone: 'warning' as const, label: '预警' }
}

const columns: DataColumn<EnterpriseMetricRow>[] = [
  { key: 'id', label: '企业脱敏标识', width: 126, render: (row) => row.enterpriseIdHash, sortValue: (row) => row.enterpriseIdHash },
  { key: 'industry', label: '所属行业', width: 116, render: (row) => row.industryName, sortValue: (row) => row.industryName },
  { key: 'region', label: '所属区域', width: 90, render: (row) => row.regionName, sortValue: (row) => row.regionName },
  { key: 'sales', label: '销售指数', width: 92, align: 'right', render: (row) => row.values.sales_index?.toFixed(1), sortValue: (row) => row.values.sales_index ?? 0 },
  { key: 'basis', label: '计税依据指数', width: 108, align: 'right', render: (row) => row.values.tax_basis_index?.toFixed(1), sortValue: (row) => row.values.tax_basis_index ?? 0 },
  { key: 'payment', label: '税款实缴指数', width: 108, align: 'right', render: (row) => row.values.tax_payment_index?.toFixed(1), sortValue: (row) => row.values.tax_payment_index ?? 0 },
  { key: 'warning', label: '预警等级', width: 88, align: 'center', render: (row) => { const tag = salesWarningTag(row.values.sales_warning_level ?? 0); return <StatusTag tone={tag.tone}>{tag.label}</StatusTag> }, sortValue: (row) => row.values.sales_warning_level ?? 0 },
  { key: 'time', label: '更新时间', width: 148, render: (row) => row.updateTime },
]

export function SalesPage() {
  const { data, error, isLoading, retry } = useDashboardData(dashboardService.getSales)
  const trendOption = useMemo(() => trendChartOption(data?.trends ?? []), [data?.trends])
  const rankingOption = useMemo(() => rankingChartOption(data?.industryRanking ?? []), [data?.industryRanking])
  const heatmapOption = useMemo(() => matrixHeatmapOption((data?.heatmap ?? []).map((item) => ({
    xName: item.metricName.replace('活跃度', '').replace('指数', ''),
    yName: item.dimensionName,
    value: item.value,
  }))), [data?.heatmap])
  const distributionOption = useMemo(() => donutChartOption(data?.levelDistribution ?? [], '脱敏企业', String(data?.enterprises.length ?? 0)), [data?.enterprises.length, data?.levelDistribution])

  if (isLoading) return <LoadingState />
  if (error) return <ErrorState message={error} retry={retry} />
  if (!data || data.enterprises.length === 0) return <EmptyState />

  return (
    <div className="dashboard-page model-page sales-page">
      <KpiGrid columns={4} kpis={data.kpis} />
      <div className="model-page__primary-grid">
        <Panel title="销售指数趋势"><EChart height="246px" option={trendOption} /></Panel>
        <Panel title="行业销售活跃度排名"><EChart height="246px" option={rankingOption} /></Panel>
        <Panel title="行业销售特征热力图"><EChart height="246px" option={heatmapOption} /></Panel>
      </div>
      <div className="model-page__secondary-grid">
        <Panel title="销售等级 / 风险分布"><EChart height="178px" option={distributionOption} /></Panel>
        <Panel title="销售态势洞察"><ul className="insight-list">{data.insights.map((item, index) => <li key={index}><span />{item}</li>)}</ul></Panel>
        <Panel title="税务口径说明">
          <ul className="governance-list model-page__method">
            <li><span>1</span>销售指数基于税务特征建模，不等同于企业真实销售额。</li>
            <li><span>2</span>计税依据、应税数量与实缴税款均展示标准化模型结果。</li>
            <li><span>3</span>原始税务明细不出域，页面仅展示脱敏指数与等级。</li>
          </ul>
        </Panel>
      </div>
      <Panel className="model-page__table" title="企业销售指数结果列表">
        <DataTable columns={columns} data={data.enterprises} pageSize={10} rowKey={(row) => row.enterpriseIdHash} searchable searchText={(row) => `${row.enterpriseIdHash} ${row.regionName} ${row.industryName}`} />
      </Panel>
    </div>
  )
}
