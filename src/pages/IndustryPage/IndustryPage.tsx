import { useMemo } from 'react'
import { KpiGrid } from '../../components/cards/KpiGrid'
import { EChart } from '../../components/charts/EChart'
import { groupedBarChartOption, matrixHeatmapOption, rankingChartOption } from '../../components/charts/chartOptions'
import { Panel } from '../../components/layout/Panel'
import { EmptyState, ErrorState, LoadingState } from '../../components/status/DataStates'
import { StatusTag } from '../../components/status/StatusTag'
import { DataTable, type DataColumn } from '../../components/tables/DataTable'
import { dashboardService } from '../../data/dashboardService'
import type { IndustryMetricRow, StatusTone } from '../../data/types'
import { useDashboardData } from '../../hooks/useDashboardData'

interface IndustryTableRow extends IndustryMetricRow { rank: number }

function toneFromLevel(level: string): StatusTone {
  if (level === 'A' || level === 'B') return 'normal'
  if (level === 'C') return 'attention'
  if (level === 'D') return 'warning'
  return 'unknown'
}

const columns: DataColumn<IndustryTableRow>[] = [
  { key: 'rank', label: '排名', width: 64, align: 'center', render: (row) => row.rank, sortValue: (row) => row.rank },
  { key: 'industry', label: '行业名称', width: 132, render: (row) => row.industryName, sortValue: (row) => row.industryName },
  { key: 'count', label: '企业数量（家）', width: 112, align: 'right', render: (row) => row.enterpriseCount, sortValue: (row) => row.enterpriseCount },
  { key: 'score', label: '综合评分', width: 94, align: 'right', render: (row) => row.values.industry_score?.toFixed(1), sortValue: (row) => row.values.industry_score ?? 0 },
  { key: 'production', label: '生产活跃度', width: 102, align: 'right', render: (row) => row.values.production_activity?.toFixed(1), sortValue: (row) => row.values.production_activity ?? 0 },
  { key: 'tax', label: '税收贡献度', width: 102, align: 'right', render: (row) => row.values.tax_contribution?.toFixed(1), sortValue: (row) => row.values.tax_contribution ?? 0 },
  { key: 'sales', label: '销售活跃度', width: 102, align: 'right', render: (row) => row.values.sales_activity?.toFixed(1), sortValue: (row) => row.values.sales_activity ?? 0 },
  { key: 'carbon', label: '低碳水平', width: 94, align: 'right', render: (row) => row.values.low_carbon_score?.toFixed(1), sortValue: (row) => row.values.low_carbon_score ?? 0 },
  { key: 'risk', label: '风险等级', width: 88, align: 'center', render: (row) => <StatusTag tone={toneFromLevel(row.metricLevel)}>{row.metricLevel}</StatusTag>, sortValue: (row) => row.metricLevel },
  { key: 'change', label: '环比变化', width: 88, align: 'right', render: (row) => `${(row.values.change_rate ?? 0) >= 0 ? '↑' : '↓'} ${Math.abs(row.values.change_rate ?? 0).toFixed(1)}%`, sortValue: (row) => row.values.change_rate ?? 0 },
  { key: 'time', label: '更新时间', width: 148, render: (row) => row.updateTime },
]

export function IndustryPage() {
  const { data, error, isLoading, retry } = useDashboardData(dashboardService.getIndustry)
  const rankingOption = useMemo(() => rankingChartOption(data?.ranking ?? []), [data?.ranking])
  const groupedOption = useMemo(
    () => groupedBarChartOption((data?.multiMetric ?? []).map((item) => ({
      category: item.industryName,
      seriesName: item.metricName.replace('指数', '').replace('评分', ''),
      value: item.value,
    }))),
    [data?.multiMetric],
  )
  const heatmapOption = useMemo(
    () => matrixHeatmapOption((data?.heatmap ?? []).map((item) => ({
      xName: item.industryName.replace('业', ''),
      yName: item.metricName.replace('指数', '').replace('评分', ''),
      value: item.value,
    }))),
    [data?.heatmap],
  )
  const tableRows = useMemo<IndustryTableRow[]>(
    () => (data?.industries ?? []).map((row, index) => ({ ...row, rank: index + 1 })),
    [data?.industries],
  )

  if (isLoading) return <LoadingState />
  if (error) return <ErrorState message={error} retry={retry} />
  if (!data || data.industries.length === 0) return <EmptyState />

  return (
    <div className="dashboard-page industry-page">
      <KpiGrid columns={4} kpis={data.kpis} />

      <div className="industry-page__analysis-grid">
        <Panel title="行业综合排名">
          <EChart height="268px" option={rankingOption} />
        </Panel>
        <Panel title="重点行业多维对比">
          <EChart height="268px" option={groupedOption} />
        </Panel>
        <Panel title="行业指标热力图">
          <EChart height="268px" option={heatmapOption} />
        </Panel>
      </div>

      <div className="industry-profile-grid">
        {data.profiles.map((profile) => (
          <article className="industry-profile" key={profile.industryCode}>
            <h2><span />{profile.industryName}<small>TOP {profile.rank}</small></h2>
            <div className="industry-profile__metrics">
              <div><span>生产活跃度</span><strong>{profile.values.production_activity?.toFixed(1)}</strong></div>
              <div><span>税收贡献度</span><strong>{profile.values.tax_contribution?.toFixed(1)}</strong></div>
              <div><span>销售活跃度</span><strong>{profile.values.sales_activity?.toFixed(1)}</strong></div>
              <div><span>低碳水平</span><strong>{profile.values.low_carbon_score?.toFixed(1)}</strong></div>
            </div>
            <footer><span>综合评分</span><strong>{profile.values.industry_score?.toFixed(1)}</strong><StatusTag tone={toneFromLevel(profile.metricLevel)}>{profile.metricLevel}</StatusTag></footer>
          </article>
        ))}
      </div>

      <Panel className="industry-page__table" title="行业画像明细表">
        <DataTable
          columns={columns}
          data={tableRows}
          pageSize={10}
          rowKey={(row) => row.industryCode}
          searchable
          searchPlaceholder="搜索行业名称"
          searchText={(row) => row.industryName}
        />
      </Panel>
    </div>
  )
}
