import { useMemo, useState } from 'react'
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
  { key: 'economy', label: '经济运行', width: 84, align: 'right', render: (row) => row.values.economic_operation_index?.toFixed(1), sortValue: (row) => row.values.economic_operation_index ?? 0 },
  { key: 'carbon', label: '低碳评分', width: 84, align: 'right', render: (row) => row.values.low_carbon_score?.toFixed(1), sortValue: (row) => row.values.low_carbon_score ?? 0 },
  { key: 'level', label: '等级', width: 62, align: 'center', render: (row) => <StatusTag tone={toneFromLevel(row.metricLevel)}>{row.metricLevel}</StatusTag>, sortValue: (row) => row.metricLevel },
  { key: 'time', label: '更新时间', width: 146, render: (row) => row.updateTime },
]

export function OverviewPage() {
  const { data, error, isLoading, retry } = useDashboardData(dashboardService.getOverview)
  const [rankingType, setRankingType] = useState<'region' | 'industry'>('region')
  const trendOption = useMemo(() => trendChartOption(data?.trends ?? []), [data?.trends])
  const rankingOption = useMemo(
    () => rankingChartOption(rankingType === 'region' ? data?.regionRanking ?? [] : data?.industryRanking ?? []),
    [data?.industryRanking, data?.regionRanking, rankingType],
  )
  const donutOption = useMemo(
    () => donutChartOption(data?.levelDistribution ?? [], '脱敏企业', String(data?.enterprises.length ?? 0)),
    [data?.enterprises.length, data?.levelDistribution],
  )

  if (isLoading) return <LoadingState />
  if (error) return <ErrorState message={error} retry={retry} />
  if (!data || data.enterprises.length === 0) return <EmptyState />

  return (
    <div className="dashboard-page overview-page">
      <KpiGrid columns={6} kpis={data.kpis} />

      <div className="overview-page__primary-grid">
        <Panel className="overview-page__trend" title="综合指数趋势">
          <EChart height="238px" option={trendOption} />
        </Panel>
        <Panel
          action={(
            <div className="segmented-control">
              <button className={rankingType === 'region' ? 'is-active' : ''} onClick={() => setRankingType('region')} type="button">区域</button>
              <button className={rankingType === 'industry' ? 'is-active' : ''} onClick={() => setRankingType('industry')} type="button">行业</button>
            </div>
          )}
          className="overview-page__ranking"
          title={`${rankingType === 'region' ? '区域' : '行业'}排名（税电融合指数）`}
        >
          <EChart height="238px" option={rankingOption} />
        </Panel>
        <Panel className="overview-page__privacy" title="隐私计算状态">
          <ul className="status-list">
            <li><span />计算模式：<strong>{data.privacyStatus.mode}</strong></li>
            <li><span />原始数据出域：<strong>{data.privacyStatus.rawDataOutbound}</strong></li>
            <li><span />匹配样本数：<strong>{data.privacyStatus.matchedSamples}</strong></li>
            <li><span />安全对齐：<strong>{data.privacyStatus.alignmentStatus}</strong></li>
            <li><span />结果可见范围：<strong>{data.privacyStatus.visibleScope}</strong></li>
            <li><span />任务版本：<strong>{data.privacyStatus.modelVersion}</strong></li>
          </ul>
        </Panel>
      </div>

      <div className="overview-page__secondary-grid">
        <Panel className="overview-page__industries" title="行业画像（综合评分）">
          <div className="industry-orbits">
            {data.industryRanking.slice(0, 5).map((item) => (
              <div className="industry-orbit" key={item.entityCode}>
                <div style={{ '--score': `${item.value * 3.6}deg` } as React.CSSProperties}><strong>{item.value.toFixed(1)}</strong></div>
                <span>{item.entityName}</span>
                <small>第 {item.rank} 名</small>
              </div>
            ))}
          </div>
        </Panel>
        <Panel className="overview-page__distribution" title="低碳等级分布">
          <EChart height="158px" option={donutOption} />
        </Panel>
        <Panel className="overview-page__insight" title="综合态势洞察">
          <ul className="insight-list">
            <li><span />税电融合与经济运行保持同向改善，当前整体态势稳定。</li>
            <li><span />{data.regionRanking[0]?.entityName}综合表现领先，区域活跃度较高。</li>
            <li><span />{data.industryRanking[0]?.entityName}行业画像得分居首。</li>
            <li><span />碳排放指标下降时，低碳评分同步改善。</li>
          </ul>
        </Panel>
      </div>

      <Panel className="overview-page__table" title="企业脱敏结果列表">
        <DataTable
          columns={columns}
          data={data.enterprises}
          pageSize={5}
          rowKey={(row) => row.enterpriseIdHash}
          searchable
          searchText={(row) => `${row.enterpriseIdHash} ${row.regionName} ${row.industryName}`}
        />
      </Panel>
    </div>
  )
}
