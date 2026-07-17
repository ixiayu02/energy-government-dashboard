import { useMemo, useState, type CSSProperties } from 'react'
import { KpiGrid } from '../../components/cards/KpiGrid'
import { EChart } from '../../components/charts/EChart'
import { donutChartOption, rankingChartOption, trendChartOption } from '../../components/charts/chartOptions'
import { Panel } from '../../components/layout/Panel'
import { DataTable, type DataColumn } from '../../components/tables/DataTable'
import { EmptyState, ErrorState, LoadingState } from '../../components/status/DataStates'
import { StatusTag } from '../../components/status/StatusTag'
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
  { key: 'id', label: '企业脱敏标识', width: 126, render: (row) => row.enterpriseIdHash, sortValue: (row) => row.enterpriseIdHash },
  { key: 'industry', label: '所属行业', width: 116, render: (row) => row.industryName, sortValue: (row) => row.industryName },
  { key: 'region', label: '所属区域', width: 86, render: (row) => row.regionName, sortValue: (row) => row.regionName },
  { key: 'tax', label: '税电融合', width: 84, align: 'right', render: (row) => row.values.tax_electric_index?.toFixed(1), sortValue: (row) => row.values.tax_electric_index ?? 0 },
  { key: 'production', label: '生产指数', width: 84, align: 'right', render: (row) => row.values.production_index?.toFixed(1), sortValue: (row) => row.values.production_index ?? 0 },
  { key: 'sales', label: '销售指数', width: 84, align: 'right', render: (row) => row.values.sales_index?.toFixed(1), sortValue: (row) => row.values.sales_index ?? 0 },
  { key: 'confidence', label: '信心指数', width: 84, align: 'right', render: (row) => row.values.confidence_index?.toFixed(1), sortValue: (row) => row.values.confidence_index ?? 0 },
  { key: 'economy', label: '经济运行', width: 84, align: 'right', render: (row) => row.values.economic_operation_index?.toFixed(1), sortValue: (row) => row.values.economic_operation_index ?? 0 },
  { key: 'level', label: '等级', width: 62, align: 'center', render: (row) => <StatusTag tone={toneFromLevel(row.metricLevel)}>{row.metricLevel}</StatusTag>, sortValue: (row) => row.metricLevel },
  { key: 'time', label: '更新时间', width: 146, render: (row) => row.updateTime },
]

export function OverviewPage() {
  const { data, error, isLoading, retry } = useDashboardData(dashboardService.getOverview)
  const [rankingType, setRankingType] = useState<'composite' | 'economy'>('composite')
  const trendOption = useMemo(() => trendChartOption(data?.trends ?? []), [data?.trends])
  const rankingOption = useMemo(() => rankingChartOption(
    rankingType === 'composite' ? data?.regionRanking ?? [] : data?.economicRegionRanking ?? [],
  ), [data?.economicRegionRanking, data?.regionRanking, rankingType])
  const donutOption = useMemo(() => donutChartOption(data?.levelDistribution ?? [], '脱敏企业', String(data?.enterprises.length ?? 0)), [data?.enterprises.length, data?.levelDistribution])

  if (isLoading) return <LoadingState />
  if (error) return <ErrorState message={error} retry={retry} />
  if (!data || data.enterprises.length === 0) return <EmptyState />

  return (
    <div className="dashboard-page overview-page">
      <KpiGrid columns={6} kpis={data.kpis} />
      <div className="overview-page__primary-grid">
        <Panel className="overview-page__trend" title="综合指数趋势"><EChart height="252px" option={trendOption} /></Panel>
        <Panel
          action={<div className="segmented-control"><button className={rankingType === 'composite' ? 'is-active' : ''} onClick={() => setRankingType('composite')} type="button">综合</button><button className={rankingType === 'economy' ? 'is-active' : ''} onClick={() => setRankingType('economy')} type="button">经济</button></div>}
          className="overview-page__ranking"
          title={`区域排名（${rankingType === 'composite' ? '综合指数' : '经济运行指数'}）`}
        ><EChart height="252px" option={rankingOption} /></Panel>
        <Panel className="overview-page__privacy" title="模型运行与隐私计算状态">
          <ul className="status-list">
            <li><span />计算模式：<strong>{data.privacyStatus.mode}</strong></li>
            <li><span />原始数据出域：<strong>{data.privacyStatus.rawDataOutbound}</strong></li>
            <li><span />匹配样本数：<strong>{data.privacyStatus.matchedSamples}</strong></li>
            <li><span />安全对齐：<strong>{data.privacyStatus.alignmentStatus}</strong></li>
            <li><span />结果可见范围：<strong>{data.privacyStatus.visibleScope}</strong></li>
            <li><span />模型版本：<strong>{data.privacyStatus.modelVersion}</strong></li>
          </ul>
        </Panel>
      </div>
      <div className="overview-page__secondary-grid">
        <Panel className="overview-page__industries" title="五维指数概览">
          <div className="industry-orbits">{data.kpis.slice(0, 5).map((kpi) => (
            <div className="industry-orbit" key={kpi.metricCode}>
              <div style={{ '--score': `${kpi.value * 3.6}deg` } as CSSProperties}><strong>{kpi.value.toFixed(1)}</strong></div>
              <span>{kpi.label}</span><small>环比 {kpi.changeRate >= 0 ? '↑' : '↓'} {Math.abs(kpi.changeRate).toFixed(1)}%</small>
            </div>
          ))}</div>
        </Panel>
        <Panel className="overview-page__distribution" title="综合等级分布"><EChart height="178px" option={donutOption} /></Panel>
        <Panel className="overview-page__insight" title="综合态势洞察"><ul className="insight-list">{data.insights.map((insight, index) => <li key={index}><span />{insight}</li>)}</ul></Panel>
      </div>
      <Panel className="overview-page__table" title="企业脱敏结果列表">
        <DataTable columns={columns} data={data.enterprises} pageSize={10} rowKey={(row) => row.enterpriseIdHash} searchable searchText={(row) => `${row.enterpriseIdHash} ${row.regionName} ${row.industryName}`} />
      </Panel>
    </div>
  )
}
