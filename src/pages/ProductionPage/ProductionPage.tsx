import { useMemo } from 'react'
import { KpiGrid } from '../../components/cards/KpiGrid'
import { EChart } from '../../components/charts/EChart'
import { groupedBarChartOption, matrixHeatmapOption, rankingChartOption, trendChartOption } from '../../components/charts/chartOptions'
import { Panel } from '../../components/layout/Panel'
import { EmptyState, ErrorState, LoadingState } from '../../components/status/DataStates'
import { StatusTag } from '../../components/status/StatusTag'
import { DataTable, type DataColumn } from '../../components/tables/DataTable'
import { dashboardService } from '../../data/dashboardService'
import type { RegionMetricRow, StatusTone } from '../../data/types'
import { useDashboardData } from '../../hooks/useDashboardData'

function toneFromLevel(level: string): StatusTone {
  if (level === 'A' || level === 'B') return 'normal'
  if (level === 'C') return 'attention'
  if (level === 'D') return 'warning'
  return 'unknown'
}

const columns: DataColumn<RegionMetricRow>[] = [
  { key: 'region', label: '区域', width: 90, render: (row) => row.regionName, sortValue: (row) => row.regionName },
  { key: 'primary', label: '第一产业用电', width: 108, align: 'right', render: (row) => row.values.primary_power_index?.toFixed(1), sortValue: (row) => row.values.primary_power_index ?? 0 },
  { key: 'secondary', label: '第二产业用电', width: 108, align: 'right', render: (row) => row.values.secondary_power_index?.toFixed(1), sortValue: (row) => row.values.secondary_power_index ?? 0 },
  { key: 'tertiary', label: '第三产业用电', width: 108, align: 'right', render: (row) => row.values.tertiary_power_index?.toFixed(1), sortValue: (row) => row.values.tertiary_power_index ?? 0 },
  { key: 'living', label: '生活用电', width: 90, align: 'right', render: (row) => row.values.living_power_index?.toFixed(1), sortValue: (row) => row.values.living_power_index ?? 0 },
  { key: 'profit', label: '产业利润', width: 90, align: 'right', render: (row) => row.values.profit_index?.toFixed(1), sortValue: (row) => row.values.profit_index ?? 0 },
  { key: 'production', label: '生产指数', width: 90, align: 'right', render: (row) => row.values.production_index?.toFixed(1), sortValue: (row) => row.values.production_index ?? 0 },
  { key: 'change', label: '环比', width: 76, align: 'right', render: (row) => `${(row.values.change_rate ?? 0) >= 0 ? '↑' : '↓'} ${Math.abs(row.values.change_rate ?? 0).toFixed(1)}%`, sortValue: (row) => row.values.change_rate ?? 0 },
  { key: 'level', label: '等级', width: 64, align: 'center', render: (row) => <StatusTag tone={toneFromLevel(row.metricLevel)}>{row.metricLevel}</StatusTag>, sortValue: (row) => row.metricLevel },
  { key: 'time', label: '更新时间', width: 148, render: (row) => row.updateTime },
]

export function ProductionPage() {
  const { data, error, isLoading, retry } = useDashboardData(dashboardService.getProduction)
  const trendOption = useMemo(() => trendChartOption(data?.trends ?? []), [data?.trends])
  const rankingOption = useMemo(() => rankingChartOption(data?.regionRanking ?? []), [data?.regionRanking])
  const structureOption = useMemo(() => groupedBarChartOption((data?.regions ?? []).flatMap((row) => [
    { category: row.regionName, seriesName: '第一产业', value: Number(row.values.primary_power_index ?? 0) },
    { category: row.regionName, seriesName: '第二产业', value: Number(row.values.secondary_power_index ?? 0) },
    { category: row.regionName, seriesName: '第三产业', value: Number(row.values.tertiary_power_index ?? 0) },
  ])), [data?.regions])
  const heatmapOption = useMemo(() => matrixHeatmapOption((data?.heatmap ?? []).map((item) => ({
    xName: item.metricName.replace('用电指数', ''),
    yName: item.dimensionName,
    value: item.value,
  }))), [data?.heatmap])

  if (isLoading) return <LoadingState />
  if (error) return <ErrorState message={error} retry={retry} />
  if (!data || data.regions.length === 0) return <EmptyState />

  return (
    <div className="dashboard-page model-page production-page">
      <KpiGrid columns={4} kpis={data.kpis} />
      <div className="model-page__primary-grid">
        <Panel title="生产指数趋势"><EChart height="246px" option={trendOption} /></Panel>
        <Panel title="三次产业用电结构"><EChart height="246px" option={structureOption} /></Panel>
        <Panel title="区域生产活跃度排名"><EChart height="246px" option={rankingOption} /></Panel>
      </div>
      <div className="model-page__secondary-grid">
        <Panel title="区域产业用电热力图"><EChart height="178px" option={heatmapOption} /></Panel>
        <Panel title="生产态势洞察">
          <ul className="insight-list">{data.insights.map((item, index) => <li key={index}><span />{item}</li>)}</ul>
        </Panel>
        <Panel title="指标说明 / 模型口径">
          <ul className="governance-list model-page__method">
            <li><span>1</span>用电活跃指数由一、二、三产业用电指数加权形成。</li>
            <li><span>2</span>产业利润指数由三次产业利润率标准化结果汇总。</li>
            <li><span>3</span>生产指数由 MPC 模型结果返回，前端不执行模型计算。</li>
          </ul>
        </Panel>
      </div>
      <Panel className="model-page__table" title="区域生产指数结果明细">
        <DataTable columns={columns} data={data.regions} pageSize={10} rowKey={(row) => row.regionCode} />
      </Panel>
    </div>
  )
}
