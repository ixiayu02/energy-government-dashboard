import { useMemo } from 'react'
import { KpiGrid } from '../../components/cards/KpiGrid'
import { EChart } from '../../components/charts/EChart'
import { donutChartOption, groupedBarChartOption, rankingChartOption, trendChartOption } from '../../components/charts/chartOptions'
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
  { key: 'economy', label: '经济运行指数', width: 112, align: 'right', render: (row) => row.values.economic_operation_index?.toFixed(1), sortValue: (row) => row.values.economic_operation_index ?? 0 },
  { key: 'production', label: '生产指数', width: 92, align: 'right', render: (row) => row.values.production_index?.toFixed(1), sortValue: (row) => row.values.production_index ?? 0 },
  { key: 'profit', label: '产业利润指数', width: 108, align: 'right', render: (row) => row.values.profit_index?.toFixed(1), sortValue: (row) => row.values.profit_index ?? 0 },
  { key: 'power', label: '用电活跃指数', width: 108, align: 'right', render: (row) => row.values.power_activity_index?.toFixed(1), sortValue: (row) => row.values.power_activity_index ?? 0 },
  { key: 'environment', label: '宏观环境指数', width: 108, align: 'right', render: (row) => row.values.macro_environment_index?.toFixed(1), sortValue: (row) => row.values.macro_environment_index ?? 0 },
  { key: 'pressure', label: '宏观压力指数', width: 108, align: 'right', render: (row) => row.values.macro_pressure_index?.toFixed(1), sortValue: (row) => row.values.macro_pressure_index ?? 0 },
  { key: 'level', label: '预警等级', width: 78, align: 'center', render: (row) => <StatusTag tone={toneFromLevel(row.metricLevel)}>{row.metricLevel}</StatusTag>, sortValue: (row) => row.metricLevel },
  { key: 'time', label: '更新时间', width: 148, render: (row) => row.updateTime },
]

export function EconomyPage() {
  const { data, error, isLoading, retry } = useDashboardData(dashboardService.getEconomy)
  const trendOption = useMemo(() => trendChartOption(data?.trends ?? []), [data?.trends])
  const rankingOption = useMemo(() => rankingChartOption(data?.regionRanking ?? []), [data?.regionRanking])
  const macroOption = useMemo(() => groupedBarChartOption((data?.regions ?? []).flatMap((row) => [
    { category: row.regionName, seriesName: '宏观环境', value: Number(row.values.macro_environment_index ?? 0) },
    { category: row.regionName, seriesName: '宏观压力', value: Number(row.values.macro_pressure_index ?? 0) },
  ])), [data?.regions])
  const warningOption = useMemo(() => donutChartOption(data?.warningDistribution ?? [], '区域总数', String(data?.regions.length ?? 0)), [data?.regions.length, data?.warningDistribution])

  if (isLoading) return <LoadingState />
  if (error) return <ErrorState message={error} retry={retry} />
  if (!data || data.regions.length === 0) return <EmptyState />

  return (
    <div className="dashboard-page economy-page">
      <KpiGrid columns={4} kpis={data.kpis} />
      <div className="economy-page__primary-grid">
        <Panel title="经济运行趋势"><EChart height="262px" option={trendOption} /></Panel>
        <Panel title="区域经济运行排名"><EChart height="262px" option={rankingOption} /></Panel>
        <Panel title="宏观环境与压力对比"><EChart height="262px" option={macroOption} /></Panel>
      </div>
      <div className="economy-page__secondary-grid">
        <Panel title="区域预警分布"><EChart height="180px" option={warningOption} /></Panel>
        <Panel title="区域经济洞察"><ul className="insight-list">{data.insights.map((item, index) => <li key={index}><span />{item}</li>)}</ul></Panel>
        <Panel className="economy-page__summary" title="模型口径说明">
          <ul className="governance-list model-page__method">
            <li><span>1</span>宏观压力指数反映通胀、融资成本等宏观压力变量。</li>
            <li><span>2</span>宏观环境指数结合产业利润与宏观压力结果。</li>
            <li><span>3</span>经济运行指数为区域级模型结果，前端不处理原始数据。</li>
          </ul>
        </Panel>
      </div>
      <Panel className="economy-page__table" title="区域经济运行结果明细">
        <DataTable columns={columns} data={data.regions} pageSize={10} rowKey={(row) => row.regionCode} />
      </Panel>
    </div>
  )
}
