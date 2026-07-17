import { useMemo } from 'react'
import { KpiGrid } from '../../components/cards/KpiGrid'
import { EChart } from '../../components/charts/EChart'
import { donutChartOption, rankingChartOption, trendChartOption } from '../../components/charts/chartOptions'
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
  { key: 'region', label: '所属区域', width: 88, render: (row) => row.regionName, sortValue: (row) => row.regionName },
  { key: 'score', label: '低碳评分（分）', width: 108, align: 'right', render: (row) => row.values.low_carbon_score?.toFixed(1), sortValue: (row) => row.values.low_carbon_score ?? 0 },
  { key: 'total', label: '碳排放量（tCO₂e）', width: 142, align: 'right', render: (row) => row.values.carbon_total?.toFixed(1), sortValue: (row) => row.values.carbon_total ?? 0 },
  { key: 'intensity', label: '碳排放强度', width: 108, align: 'right', render: (row) => row.values.carbon_intensity?.toFixed(1), sortValue: (row) => row.values.carbon_intensity ?? 0 },
  { key: 'change', label: '排放环比', width: 88, align: 'right', render: (row) => `${(row.values.carbon_change_rate ?? 0) >= 0 ? '↑' : '↓'} ${Math.abs(row.values.carbon_change_rate ?? 0).toFixed(1)}%`, sortValue: (row) => row.values.carbon_change_rate ?? 0 },
  { key: 'level', label: '等级', width: 66, align: 'center', render: (row) => <StatusTag tone={toneFromLevel(row.metricLevel)}>{row.metricLevel}</StatusTag>, sortValue: (row) => row.metricLevel },
  { key: 'advice', label: '治理建议', width: 184, render: (row) => (row.values.carbon_intensity ?? 0) > 25 ? '优化用能结构，优先改造高耗能设备' : '保持清洁能源占比，持续监测碳强度' },
  { key: 'time', label: '更新时间', width: 148, render: (row) => row.updateTime },
]

export function LowCarbonPage() {
  const { data, error, isLoading, retry } = useDashboardData(dashboardService.getLowCarbon)
  const carbonTrend = useMemo(() => (data?.trends ?? []).filter((item) => item.metricCode === 'carbon_total'), [data?.trends])
  const trendOption = useMemo(() => trendChartOption(carbonTrend), [carbonTrend])
  const energyOption = useMemo(
    () => donutChartOption(data?.energyDistribution ?? [], '能源结构', '100%'),
    [data?.energyDistribution],
  )
  const rankingOption = useMemo(
    () => rankingChartOption(data?.industryRanking ?? [], '#ff9f2f'),
    [data?.industryRanking],
  )
  const levelOption = useMemo(
    () => donutChartOption(data?.levelDistribution ?? [], '脱敏企业', String(data?.enterprises.length ?? 0)),
    [data?.enterprises.length, data?.levelDistribution],
  )

  if (isLoading) return <LoadingState />
  if (error) return <ErrorState message={error} retry={retry} />
  if (!data || data.enterprises.length === 0) return <EmptyState />

  return (
    <div className="dashboard-page low-carbon-page">
      <KpiGrid columns={4} kpis={data.kpis} />

      <div className="low-carbon-page__primary-grid">
        <Panel title="碳排放趋势（单位：tCO₂e）">
          <EChart height="226px" option={trendOption} />
        </Panel>
        <Panel title="能源结构分析">
          <EChart height="226px" option={energyOption} />
        </Panel>
        <Panel title="高耗能行业排名（按碳排放量）">
          <EChart height="226px" option={rankingOption} />
        </Panel>
      </div>

      <div className="low-carbon-page__secondary-grid">
        <Panel title="低碳等级分布">
          <EChart height="154px" option={levelOption} />
        </Panel>
        <Panel title="整改建议 / 低碳治理建议">
          <ol className="governance-list">
            {data.suggestions.map((suggestion, index) => <li key={suggestion}><span>{index + 1}</span>{suggestion}</li>)}
          </ol>
        </Panel>
        <Panel title="核算口径">
          <ul className="status-list low-carbon-page__method">
            <li><span /><strong>范围：</strong>企业能源消费折标核算</li>
            <li><span /><strong>强度：</strong>tCO₂e / 万元产值</li>
            <li><span /><strong>更新：</strong>按月密态汇总</li>
            <li><span /><strong>数据：</strong>仅展示脱敏指标</li>
          </ul>
        </Panel>
      </div>

      <Panel className="low-carbon-page__table" title="企业低碳管理明细列表">
        <DataTable
          columns={columns}
          data={data.enterprises}
          pageSize={10}
          rowKey={(row) => row.enterpriseIdHash}
          searchable
          searchText={(row) => `${row.enterpriseIdHash} ${row.industryName} ${row.regionName}`}
        />
      </Panel>
    </div>
  )
}
