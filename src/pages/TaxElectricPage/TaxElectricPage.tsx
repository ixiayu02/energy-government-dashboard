import { useMemo } from 'react'
import { KpiGrid } from '../../components/cards/KpiGrid'
import { EChart } from '../../components/charts/EChart'
import { donutChartOption, matrixHeatmapOption, rankingChartOption, trendChartOption } from '../../components/charts/chartOptions'
import { Panel } from '../../components/layout/Panel'
import { EmptyState, ErrorState, LoadingState } from '../../components/status/DataStates'
import { StatusTag } from '../../components/status/StatusTag'
import { DataTable, type DataColumn } from '../../components/tables/DataTable'
import { dashboardService } from '../../data/dashboardService'
import type { EnterpriseMetricRow, StatusTone } from '../../data/types'
import { useDashboardData } from '../../hooks/useDashboardData'

function toneFromLevel(level: string): StatusTone {
  if (level === 'A' || level === 'B') return 'normal'
  if (level === 'C') return 'attention'
  if (level === 'D') return 'warning'
  return 'unknown'
}

const columns: DataColumn<EnterpriseMetricRow>[] = [
  { key: 'id', label: '企业脱敏标识', width: 124, render: (row) => row.enterpriseIdHash, sortValue: (row) => row.enterpriseIdHash },
  { key: 'industry', label: '所属行业', width: 116, render: (row) => row.industryName, sortValue: (row) => row.industryName },
  { key: 'region', label: '所属区域', width: 90, render: (row) => row.regionName, sortValue: (row) => row.regionName },
  { key: 'fusion', label: '税电融合指数', width: 108, align: 'right', render: (row) => row.values.tax_electric_index?.toFixed(1), sortValue: (row) => row.values.tax_electric_index ?? 0 },
  { key: 'power', label: '电力活跃度', width: 96, align: 'right', render: (row) => row.values.electric_activity_index?.toFixed(1), sortValue: (row) => row.values.electric_activity_index ?? 0 },
  { key: 'tax', label: '税务贡献度', width: 96, align: 'right', render: (row) => row.values.tax_contribution_index?.toFixed(1), sortValue: (row) => row.values.tax_contribution_index ?? 0 },
  { key: 'payment', label: '缴费稳定度', width: 96, align: 'right', render: (row) => row.values.payment_stability_index?.toFixed(1), sortValue: (row) => row.values.payment_stability_index ?? 0 },
  { key: 'level', label: '等级', width: 66, align: 'center', render: (row) => <StatusTag tone={toneFromLevel(row.metricLevel)}>{row.metricLevel}</StatusTag>, sortValue: (row) => row.metricLevel },
  { key: 'time', label: '更新时间', width: 148, render: (row) => row.updateTime },
]

export function TaxElectricPage() {
  const { data, error, isLoading, retry } = useDashboardData(dashboardService.getTaxElectric)
  const trendOption = useMemo(() => trendChartOption(data?.trends ?? []), [data?.trends])
  const rankingOption = useMemo(() => rankingChartOption(data?.regionRanking ?? []), [data?.regionRanking])
  const heatmapOption = useMemo(() => {
    const industries = [...new Set((data?.heatmap ?? []).map((item) => item.industryName))].slice(0, 7)
    return matrixHeatmapOption((data?.heatmap ?? [])
      .filter((item) => industries.includes(item.industryName))
      .map((item) => ({ xName: item.metricName.replace('指数', ''), yName: item.industryName, value: item.value })))
  }, [data?.heatmap])
  const distributionOption = useMemo(
    () => donutChartOption(data?.levelDistribution ?? [], '脱敏企业', String(data?.enterprises.length ?? 0)),
    [data?.enterprises.length, data?.levelDistribution],
  )

  if (isLoading) return <LoadingState />
  if (error) return <ErrorState message={error} retry={retry} />
  if (!data || data.enterprises.length === 0) return <EmptyState />

  return (
    <div className="dashboard-page tax-electric-page">
      <KpiGrid columns={4} kpis={data.kpis} />

      <div className="tax-electric-page__primary-grid">
        <Panel title="税电融合趋势">
          <EChart height="226px" option={trendOption} />
        </Panel>
        <Panel title="区域排名（税电融合指数）">
          <EChart height="226px" option={rankingOption} />
        </Panel>
        <Panel title="行业税电匹配分析">
          <EChart height="226px" option={heatmapOption} />
        </Panel>
      </div>

      <div className="tax-electric-page__secondary-grid">
        <Panel title="企业等级分布">
          <EChart height="154px" option={distributionOption} />
        </Panel>
        <Panel title="税电融合洞察">
          <ul className="insight-list tax-electric-page__insights">
            {data.insights.map((insight, index) => <li key={index}><span />{insight}</li>)}
          </ul>
        </Panel>
        <Panel title="结果质量">
          <div className="quality-grid">
            <div><span>数据覆盖</span><strong>100%</strong><small>已纳入当前筛选样本</small></div>
            <div><span>指标完整</span><strong>4 / 4</strong><small>核心融合指标齐备</small></div>
            <div><span>密态计算</span><strong>完成</strong><small>仅返回脱敏聚合结果</small></div>
          </div>
        </Panel>
      </div>

      <Panel className="tax-electric-page__table" title="企业税电融合结果列表">
        <DataTable
          columns={columns}
          data={data.enterprises}
          pageSize={5}
          rowKey={(row) => row.enterpriseIdHash}
          searchable
          searchText={(row) => `${row.enterpriseIdHash} ${row.industryName} ${row.regionName}`}
        />
      </Panel>
    </div>
  )
}
