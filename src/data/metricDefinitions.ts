import type { MetricCode, StatusTone } from './types'

export type AggregationMethod = 'sum' | 'mean' | 'weightedMean' | 'ratio' | 'last'

export interface MetricDefinition {
  code: MetricCode
  label: string
  unit?: string
  precision: number
  aggregation: AggregationMethod
  direction: 'higher' | 'lower' | 'neutral'
  icon: string
}

function definition(
  code: MetricCode,
  label: string,
  aggregation: AggregationMethod = 'mean',
  direction: MetricDefinition['direction'] = 'higher',
  unit?: string,
  precision = 1,
  icon = '数',
): MetricDefinition {
  return { code, label, aggregation, direction, unit, precision, icon }
}

export const metricDefinitions: Record<MetricCode, MetricDefinition> = {
  tax_electric_index: definition('tax_electric_index', '税电融合指数', 'mean', 'higher', undefined, 1, '融'),
  production_index: definition('production_index', '生产指数', 'mean', 'higher', undefined, 1, '产'),
  sales_index: definition('sales_index', '销售指数', 'mean', 'higher', undefined, 1, '销'),
  economic_operation_index: definition('economic_operation_index', '经济运行指数', 'mean', 'higher', undefined, 1, '运'),
  low_carbon_score: definition('low_carbon_score', '企业低碳评分', 'mean', 'higher', '分', 1, '叶'),
  carbon_total: definition('carbon_total', '碳排放总量', 'sum', 'lower', 'tCO₂e', 1, '云'),
  power_operation_index: definition('power_operation_index', '电力运行指数', 'mean', 'higher', undefined, 1, '电'),
  profit_index: definition('profit_index', '利润指数', 'mean', 'higher', undefined, 1, '利'),
  macro_pressure_index: definition('macro_pressure_index', '宏观压力指数', 'mean', 'lower', undefined, 1, '盾'),
  macro_environment_index: definition('macro_environment_index', '宏观环境指数', 'mean', 'higher', undefined, 1, '宏'),
  region_activity_index: definition('region_activity_index', '区域活跃度', 'mean', 'higher', undefined, 1, '群'),
  warning_level: definition('warning_level', '预警等级', 'mean', 'lower', undefined, 0, '警'),
  electric_activity_index: definition('electric_activity_index', '电力活跃度', 'mean', 'higher', undefined, 1, '电'),
  tax_contribution_index: definition('tax_contribution_index', '税务贡献度', 'mean', 'higher', undefined, 1, '税'),
  payment_stability_index: definition('payment_stability_index', '缴费稳定度', 'mean', 'higher', undefined, 1, '盾'),
  sales_warning_level: definition('sales_warning_level', '销售预警等级', 'mean', 'lower', undefined, 0, '警'),
  rank_no: definition('rank_no', '排名', 'last', 'lower', undefined, 0, '序'),
  carbon_intensity: definition('carbon_intensity', '平均碳排放强度', 'mean', 'lower', 'tCO₂e/万元', 1, '强'),
  power_ratio: definition('power_ratio', '电力占比', 'weightedMean', 'neutral', '%', 1, '电'),
  coal_ratio: definition('coal_ratio', '煤炭占比', 'weightedMean', 'lower', '%', 1, '煤'),
  oil_ratio: definition('oil_ratio', '油品占比', 'weightedMean', 'lower', '%', 1, '油'),
  gas_ratio: definition('gas_ratio', '天然气占比', 'weightedMean', 'higher', '%', 1, '气'),
  carbon_level: definition('carbon_level', '低碳等级', 'mean', 'higher', undefined, 0, '级'),
  carbon_change_rate: definition('carbon_change_rate', '碳排放变化率', 'mean', 'lower', '%', 1, '变'),
  production_activity: definition('production_activity', '生产活跃度', 'mean', 'higher', undefined, 1, '产'),
  tax_contribution: definition('tax_contribution', '税收贡献度', 'mean', 'higher', undefined, 1, '税'),
  sales_activity: definition('sales_activity', '销售活跃度', 'mean', 'higher', undefined, 1, '销'),
  industry_score: definition('industry_score', '行业综合评分', 'mean', 'higher', '分', 1, '星'),
  change_rate: definition('change_rate', '环比变化', 'mean', 'higher', '%', 1, '变'),
  enterprise_count: definition('enterprise_count', '企业数量', 'sum', 'higher', '家', 0, '企'),
}

export function getStatusTone(code: MetricCode, value: number): StatusTone {
  if (!Number.isFinite(value)) return 'unknown'
  const definition = metricDefinitions[code]
  if (code === 'macro_pressure_index' || code === 'carbon_intensity') {
    if (value <= 28) return 'normal'
    if (value <= 36) return 'attention'
    return 'warning'
  }
  if (code === 'warning_level' || code === 'sales_warning_level') {
    if (value < 1.5) return 'normal'
    if (value < 2.5) return 'attention'
    return 'warning'
  }
  if (definition.direction === 'lower' && code === 'carbon_total') return 'normal'
  if (value >= 80) return 'normal'
  if (value >= 70) return 'attention'
  return 'warning'
}

export function statusText(tone: StatusTone) {
  return {
    normal: '稳中向好',
    attention: '需要关注',
    warning: '风险预警',
    unknown: '数据待补充',
  }[tone]
}
