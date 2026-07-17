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
  composite_index: definition('composite_index', '综合指数', 'mean', 'higher', undefined, 1, '综'),
  tax_electric_index: definition('tax_electric_index', '税电融合指数', 'mean', 'higher', undefined, 1, '融'),
  production_index: definition('production_index', '生产指数', 'mean', 'higher', undefined, 1, '产'),
  sales_index: definition('sales_index', '销售指数', 'mean', 'higher', undefined, 1, '销'),
  confidence_index: definition('confidence_index', '信心指数', 'mean', 'higher', undefined, 1, '信'),
  economic_operation_index: definition('economic_operation_index', '经济运行指数', 'mean', 'higher', undefined, 1, '运'),
  low_carbon_score: definition('low_carbon_score', '企业低碳评分', 'mean', 'higher', '分', 1, '低'),
  carbon_total: definition('carbon_total', '碳排放总量', 'sum', 'lower', 'tCO₂e', 1, '碳'),
  power_operation_index: definition('power_operation_index', '电力运行指数', 'mean', 'higher', undefined, 1, '电'),
  profit_index: definition('profit_index', '产业利润指数', 'mean', 'higher', undefined, 1, '利'),
  macro_pressure_index: definition('macro_pressure_index', '宏观压力指数', 'mean', 'lower', undefined, 1, '压'),
  macro_environment_index: definition('macro_environment_index', '宏观环境指数', 'mean', 'higher', undefined, 1, '宏'),
  region_activity_index: definition('region_activity_index', '区域活跃度', 'mean', 'higher', undefined, 1, '区'),
  warning_level: definition('warning_level', '预警等级', 'mean', 'lower', undefined, 0, '警'),
  electric_activity_index: definition('electric_activity_index', '电力活跃度', 'mean', 'higher', undefined, 1, '电'),
  power_activity_index: definition('power_activity_index', '用电活跃指数', 'mean', 'higher', undefined, 1, '电'),
  tax_contribution_index: definition('tax_contribution_index', '税务贡献度', 'mean', 'higher', undefined, 1, '税'),
  payment_stability_index: definition('payment_stability_index', '缴费稳定度', 'mean', 'higher', undefined, 1, '稳'),
  tax_basis_index: definition('tax_basis_index', '计税依据活跃度', 'mean', 'higher', undefined, 1, '基'),
  tax_payment_index: definition('tax_payment_index', '税款实缴活跃度', 'mean', 'higher', undefined, 1, '缴'),
  taxable_quantity_index: definition('taxable_quantity_index', '应税数量活跃度', 'mean', 'higher', undefined, 1, '量'),
  sales_warning_level: definition('sales_warning_level', '销售预警等级', 'mean', 'lower', undefined, 0, '警'),
  primary_power_index: definition('primary_power_index', '第一产业用电指数', 'mean', 'higher', undefined, 1, '一'),
  secondary_power_index: definition('secondary_power_index', '第二产业用电指数', 'mean', 'higher', undefined, 1, '二'),
  tertiary_power_index: definition('tertiary_power_index', '第三产业用电指数', 'mean', 'higher', undefined, 1, '三'),
  living_power_index: definition('living_power_index', '生活用电指数', 'mean', 'higher', undefined, 1, '生'),
  power_stability_index: definition('power_stability_index', '用电稳定度', 'mean', 'higher', undefined, 1, '稳'),
  income_vs_industry_index: definition('income_vs_industry_index', '收入相对行业指数', 'mean', 'higher', undefined, 1, '收'),
  transaction_vs_industry_index: definition('transaction_vs_industry_index', '交易相对行业指数', 'mean', 'higher', undefined, 1, '交'),
  default_risk_probability: definition('default_risk_probability', '违约风险概率', 'mean', 'lower', '%', 1, '险'),
  rank_no: definition('rank_no', '排名', 'last', 'lower', undefined, 0, '排'),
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
  industry_score: definition('industry_score', '行业综合评分', 'mean', 'higher', '分', 1, '业'),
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
  if (code === 'default_risk_probability') {
    if (value <= 15) return 'normal'
    if (value <= 30) return 'attention'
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
