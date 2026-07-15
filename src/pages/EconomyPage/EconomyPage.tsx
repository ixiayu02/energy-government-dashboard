import { useMemo } from 'react'
import { KpiGrid } from '../../components/cards/KpiGrid'
import { EChart } from '../../components/charts/EChart'
import { donutChartOption, rankingChartOption, trendChartOption } from '../../components/charts/chartOptions'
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
  { key: 'production', label: '生产指数', width: 92, align: 'right', render: (row) => row.values.production_index?.toFixed(1), sortValue: (row) => row.values.production_index ?? 0 },
  { key: 'economy', label: '经济运行指数', width: 112, align: 'right', render: (row) => row.values.economic_operation_index?.toFixed(1), sortValue: (row) => row.values.economic_operation_index ?? 0 },
  { key: 'pressure', label: '宏观压力指数', width: 112, align: 'right', render: (row) => row.values.macro_pressure_index?.toFixed(1), sortValue: (row) => row.values.macro_pressure_index ?? 0 },
  { key: 'activity', label: '区域活跃度', width: 102, align: 'right', render: (row) => row.values.region_activity_index?.toFixed(1), sortValue: (row) => row.values.region_activity_index ?? 0 },
  { key: 'power', label: '电力运行指数', width: 108, align: 'right', render: (row) => row.values.power_operation_index?.toFixed(1), sortValue: (row) => row.values.power_operation_index ?? 0 },
  { key: 'profit', label: '利润指数', width: 90, align: 'right', render: (row) => row.values.profit_index?.toFixed(1), sortValue: (row) => row.values.profit_index ?? 0 },
  { key: 'level', label: '等级', width: 68, align: 'center', render: (row) => <StatusTag tone={toneFromLevel(row.metricLevel)}>{row.metricLevel}</StatusTag>, sortValue: (row) => row.metricLevel },
  { key: 'change', label: '环比', width: 76, align: 'right', render: (row) => `${(row.values.change_rate ?? 0) >= 0 ? '↑' : '↓'} ${Math.abs(row.values.change_rate ?? 0).toFixed(1)}%`, sortValue: (row) => row.values.change_rate ?? 0 },
  { key: 'time', label: '更新时间', width: 148, render: (row) => row.updateTime },
]

export function EconomyPage() {
  const { data, error, isLoading, retry } = useDashboardData(dashboardService.getEconomy)
  const trendOption = useMemo(() => trendChartOption(data?.trends ?? []), [data?.trends])
  const rankingOption = useMemo(() => rankingChartOption(data?.regionRanking ?? []), [data?.regionRanking])
  const contributionOption = useMemo(
    () => donutChartOption(data?.contributionDistribution ?? [], '产业贡献', (data?.kpis[1]?.value ?? 0).toFixed(1)),
    [data?.contributionDistribution, data?.kpis],
  )
  const volatilityOption = useMemo(
    () => donutChartOption(data?.volatilityDistribution ?? [], '区域占比', '100%'),
    [data?.volatilityDistribution],
  )
  const warningOption = useMemo(
    () => donutChartOption(data?.warningDistribution ?? [], '区域总数', String(data?.regions.length ?? 0)),
    [data?.regions.length, data?.warningDistribution],
  )

  if (isLoading) return <LoadingState />
  if (error) return <ErrorState message={error} retry={retry} />
  if (!data || data.regions.length === 0) return <EmptyState />

  return (
    <div className="dashboard-page economy-page">
      <KpiGrid columns={4} kpis={data.kpis} />

      <div className="economy-page__primary-grid">
        <Panel title="经济运行趋势">
          <EChart height="246px" option={trendOption} />
        </Panel>
        <Panel title="区域排名（按经济运行指数）">
          <EChart height="246px" option={rankingOption} />
        </Panel>
        <Panel title="产业贡献分析">
          <EChart height="246px" option={contributionOption} />
        </Panel>
      </div>

      <div className="economy-page__secondary-grid">
        <Panel title="波动分布（按经济运行指数变动区间）">
          <EChart height="164px" option={volatilityOption} />
        </Panel>
        <Panel title="预警分布">
          <EChart height="164px" option={warningOption} />
        </Panel>
        <Panel className="economy-page__summary" title="关键指标概览">
          <div className="metric-summary-list">
            {data.kpis.map((kpi) => (
              <div key={kpi.metricCode}>
                <span>{kpi.label}</span>
                <strong>{kpi.value.toFixed(kpi.precision ?? 1)}</strong>
                <em className={kpi.statusTone === 'normal' ? 'is-good' : kpi.statusTone === 'warning' ? 'is-bad' : ''}>
                  {kpi.changeRate >= 0 ? '↑' : '↓'} {Math.abs(kpi.changeRate).toFixed(1)}%
                </em>
                <StatusTag tone={kpi.statusTone}>{kpi.statusText}</StatusTag>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <Panel className="economy-page__table" title="区域经济运行（密态结果）">
        <DataTable columns={columns} data={data.regions} pageSize={5} rowKey={(row) => row.regionCode} />
      </Panel>
    </div>
  )
}
