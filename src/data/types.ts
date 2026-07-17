export type EntityType = 'enterprise' | 'region' | 'industry' | 'global'
export type DataMode = 'mock' | 'api'
export type StatusTone = 'normal' | 'attention' | 'warning' | 'unknown'

export type MetricCode =
  | 'composite_index'
  | 'tax_electric_index'
  | 'production_index'
  | 'sales_index'
  | 'confidence_index'
  | 'economic_operation_index'
  | 'low_carbon_score'
  | 'carbon_total'
  | 'power_operation_index'
  | 'profit_index'
  | 'macro_pressure_index'
  | 'macro_environment_index'
  | 'region_activity_index'
  | 'warning_level'
  | 'electric_activity_index'
  | 'power_activity_index'
  | 'tax_contribution_index'
  | 'payment_stability_index'
  | 'tax_basis_index'
  | 'tax_payment_index'
  | 'taxable_quantity_index'
  | 'sales_warning_level'
  | 'primary_power_index'
  | 'secondary_power_index'
  | 'tertiary_power_index'
  | 'living_power_index'
  | 'power_stability_index'
  | 'income_vs_industry_index'
  | 'transaction_vs_industry_index'
  | 'default_risk_probability'
  | 'rank_no'
  | 'carbon_intensity'
  | 'power_ratio'
  | 'coal_ratio'
  | 'oil_ratio'
  | 'gas_ratio'
  | 'carbon_level'
  | 'carbon_change_rate'
  | 'production_activity'
  | 'tax_contribution'
  | 'sales_activity'
  | 'industry_score'
  | 'change_rate'
  | 'enterprise_count'

export interface MetricResult {
  taskId: string
  metricCode: MetricCode
  entityType: EntityType
  entityIdHash: string
  statPeriod: string
  regionCode?: string
  regionName?: string
  industryCode?: string
  industryName?: string
  metricValue: number
  metricLevel?: string
  modelVersion?: string
  updateTime: string
}

export interface EnterpriseProfile {
  enterpriseIdHash: string
  regionCode: string
  regionName: string
  industryCode: string
  industryName: string
}

export interface RegionProfile {
  code: string
  name: string
  activityFactor: number
  pressureFactor: number
}

export interface IndustryProfile {
  code: string
  name: string
  productionFactor: number
  taxFactor: number
  carbonFactor: number
}

export interface FilterQuery {
  period: string
  regionCode: string
  industryCode: string
}

export interface FilterOption {
  value: string
  label: string
}

export interface FilterOptions {
  periods: FilterOption[]
  regions: FilterOption[]
  industries: FilterOption[]
}

export interface KpiDatum {
  metricCode: MetricCode
  label: string
  value: number
  unit?: string
  changeRate: number
  statusText: string
  statusTone: StatusTone
  icon: string
  precision?: number
  computationState: 'completed' | 'partial' | 'unavailable'
}

export interface TrendSeries {
  metricCode: MetricCode
  name: string
  unit?: string
  values: Array<{ period: string; value: number }>
}

export interface RankingDatum {
  entityCode: string
  entityName: string
  value: number
  rank: number
}

export interface DistributionDatum {
  level: string
  label: string
  value: number
  ratio: number
  tone: StatusTone
}

export interface EnterpriseMetricRow extends EnterpriseProfile {
  values: Partial<Record<MetricCode, number>>
  metricLevel: string
  updateTime: string
}

export interface RegionMetricRow {
  regionCode: string
  regionName: string
  values: Partial<Record<MetricCode, number>>
  metricLevel: string
  updateTime: string
}

export interface IndustryMetricRow {
  industryCode: string
  industryName: string
  values: Partial<Record<MetricCode, number>>
  metricLevel: string
  updateTime: string
  enterpriseCount: number
}

export interface PrivacyStatus {
  mode: string
  rawDataOutbound: string
  matchedSamples: number
  visibleScope: string
  alignmentStatus: string
  modelVersion: string
}

export interface OverviewViewModel {
  dataMode: DataMode
  kpis: KpiDatum[]
  trends: TrendSeries[]
  regionRanking: RankingDatum[]
  economicRegionRanking: RankingDatum[]
  industryRanking: RankingDatum[]
  levelDistribution: DistributionDatum[]
  enterprises: EnterpriseMetricRow[]
  privacyStatus: PrivacyStatus
  insights: string[]
  updatedAt: string
}

export interface EconomyViewModel {
  dataMode: DataMode
  kpis: KpiDatum[]
  trends: TrendSeries[]
  regionRanking: RankingDatum[]
  contributionDistribution: DistributionDatum[]
  volatilityDistribution: DistributionDatum[]
  warningDistribution: DistributionDatum[]
  regions: RegionMetricRow[]
  insights: string[]
  updatedAt: string
}

export interface MetricHeatmapCell {
  dimensionCode: string
  dimensionName: string
  metricCode: MetricCode
  metricName: string
  value: number
}

export interface ProductionViewModel {
  dataMode: DataMode
  kpis: KpiDatum[]
  trends: TrendSeries[]
  regionRanking: RankingDatum[]
  heatmap: MetricHeatmapCell[]
  regions: RegionMetricRow[]
  insights: string[]
  updatedAt: string
}

export interface SalesViewModel {
  dataMode: DataMode
  kpis: KpiDatum[]
  trends: TrendSeries[]
  industryRanking: RankingDatum[]
  heatmap: MetricHeatmapCell[]
  levelDistribution: DistributionDatum[]
  enterprises: EnterpriseMetricRow[]
  insights: string[]
  updatedAt: string
}

export interface ConfidenceViewModel {
  dataMode: DataMode
  kpis: KpiDatum[]
  trends: TrendSeries[]
  industryRanking: RankingDatum[]
  heatmap: MetricHeatmapCell[]
  levelDistribution: DistributionDatum[]
  enterprises: EnterpriseMetricRow[]
  insights: string[]
  updatedAt: string
}

export interface TaxElectricHeatmapCell {
  industryCode: string
  industryName: string
  metricCode: MetricCode
  metricName: string
  value: number
}

export interface TaxElectricViewModel {
  dataMode: DataMode
  kpis: KpiDatum[]
  trends: TrendSeries[]
  regionRanking: RankingDatum[]
  heatmap: TaxElectricHeatmapCell[]
  levelDistribution: DistributionDatum[]
  enterprises: EnterpriseMetricRow[]
  insights: string[]
  quality: {
    matchedSamples: number
    fieldCompleteness: string
    computationStatus: string
    modelVersion: string
  }
  updatedAt: string
}

export interface LowCarbonViewModel {
  dataMode: DataMode
  kpis: KpiDatum[]
  trends: TrendSeries[]
  energyDistribution: DistributionDatum[]
  industryRanking: RankingDatum[]
  levelDistribution: DistributionDatum[]
  enterprises: EnterpriseMetricRow[]
  suggestions: string[]
  dataCoverageNote?: string
  updatedAt: string
}

export interface IndustryProfileCard extends IndustryMetricRow {
  rank: number
}

export interface IndustryHeatmapCell {
  industryCode: string
  industryName: string
  metricCode: MetricCode
  metricName: string
  value: number
}

export interface IndustryViewModel {
  dataMode: DataMode
  kpis: KpiDatum[]
  ranking: RankingDatum[]
  multiMetric: IndustryHeatmapCell[]
  heatmap: IndustryHeatmapCell[]
  scoreDistribution: DistributionDatum[]
  profiles: IndustryProfileCard[]
  industries: IndustryMetricRow[]
  updatedAt: string
}

export interface ApiResponse<T> {
  code: number
  message: string
  data: T
}
