import { getStatusTone, metricDefinitions, statusText } from './metricDefinitions'
import type {
  DistributionDatum,
  EnterpriseMetricRow,
  FilterQuery,
  KpiDatum,
  MetricCode,
  MetricResult,
  RankingDatum,
  RegionMetricRow,
  IndustryMetricRow,
  StatusTone,
  TrendSeries,
} from './types'

type RawMetricResult = Partial<MetricResult> & Record<string, unknown>

const PERIOD_SUFFIX = /(?:[_-]?)(20\d{2}(?:0[1-9]|1[0-2]))$/

function round(value: number, precision = 1) {
  const factor = 10 ** precision
  return Math.round(value * factor) / factor
}

export function splitEnterprisePeriod(rawId: string) {
  const match = rawId.match(PERIOD_SUFFIX)
  if (!match) return { enterpriseIdHash: rawId }
  return {
    enterpriseIdHash: rawId.slice(0, match.index).replace(/[_-]$/, ''),
    statPeriod: `${match[1].slice(0, 4)}-${match[1].slice(4)}`,
  }
}

export function normalizeLegacyFields(input: Record<string, unknown>) {
  const companyId = input.company_id ?? input.compayny_id
  const interestRate = input.interest_rate ?? input.interestRate ?? input.intertest_rate
  const paidTax = input.paid_tax ?? input.Paid_Tax ?? input['已缴税额']
  const actualPaymentAmount = input.actual_payment_amount ?? input.Actual_Payment_Amount ?? input['实缴金额']
  return {
    ...input,
    company_id: companyId,
    interest_rate: interestRate,
    paid_tax: paidTax,
    actual_payment_amount: actualPaymentAmount,
  }
}

export function normalizeMetricResult(input: RawMetricResult | MetricResult): MetricResult {
  const legacy = normalizeLegacyFields(input as Record<string, unknown>)
  const rawEntityId = String(input.entityIdHash ?? legacy.company_id ?? '')
  const parsed = splitEnterprisePeriod(rawEntityId)
  const statPeriod = String(input.statPeriod ?? parsed.statPeriod ?? '')
  const metricValue = Number(input.metricValue)

  if (!input.taskId || !input.metricCode || !input.entityType || !parsed.enterpriseIdHash || !statPeriod) {
    throw new Error('MPC 指标记录缺少任务、指标、实体或统计期字段')
  }
  if (!Number.isFinite(metricValue)) {
    throw new Error(`MPC 指标 ${String(input.metricCode)} 的结果不是有效数值`)
  }

  return {
    taskId: String(input.taskId),
    metricCode: input.metricCode,
    entityType: input.entityType,
    entityIdHash: parsed.enterpriseIdHash,
    statPeriod,
    regionCode: input.regionCode,
    regionName: input.regionName,
    industryCode: input.industryCode,
    industryName: input.industryName,
    metricValue,
    metricLevel: input.metricLevel,
    modelVersion: input.modelVersion,
    updateTime: String(input.updateTime ?? ''),
  }
}

function aggregate(values: number[], code: MetricCode) {
  if (values.length === 0) return Number.NaN
  const method = metricDefinitions[code].aggregation
  if (method === 'sum') return values.reduce((total, value) => total + value, 0)
  if (method === 'last') return values.at(-1) ?? Number.NaN
  return values.reduce((total, value) => total + value, 0) / values.length
}

function levelFromTone(tone: StatusTone) {
  return { normal: 'A', attention: 'B', warning: 'C', unknown: '-' }[tone]
}

export class MetricAdapter {
  private readonly records: MetricResult[]
  readonly periods: string[]

  constructor(input: Array<RawMetricResult | MetricResult>) {
    const latest = new Map<string, MetricResult>()
    input.forEach((record) => {
      const normalized = normalizeMetricResult(record)
      const key = [
        normalized.statPeriod,
        normalized.entityType,
        normalized.entityIdHash,
        normalized.metricCode,
        normalized.modelVersion ?? '',
      ].join('|')
      const current = latest.get(key)
      if (!current || current.updateTime < normalized.updateTime) latest.set(key, normalized)
    })
    this.records = [...latest.values()]
    this.periods = [...new Set(this.records.map((record) => record.statPeriod))].sort()
  }

  private selectedRecords(query: FilterQuery, period = query.period, metricCodes?: MetricCode[]) {
    const codeSet = metricCodes ? new Set(metricCodes) : null
    return this.records.filter((record) => {
      if (record.statPeriod !== period) return false
      if (query.regionCode !== 'all' && record.regionCode !== query.regionCode) return false
      if (query.industryCode !== 'all' && record.industryCode !== query.industryCode) return false
      return codeSet ? codeSet.has(record.metricCode) : true
    })
  }

  value(query: FilterQuery, code: MetricCode, period = query.period) {
    const values = this.selectedRecords(query, period, [code]).map((record) => record.metricValue)
    return round(aggregate(values, code), metricDefinitions[code].precision)
  }

  kpis(query: FilterQuery, codes: MetricCode[]): KpiDatum[] {
    const periodIndex = this.periods.indexOf(query.period)
    const previousPeriod = this.periods[Math.max(0, periodIndex - 1)]
    return codes.map((code) => {
      const definition = metricDefinitions[code]
      const value = this.value(query, code)
      const previous = this.value(query, code, previousPeriod)
      const changeRate = Number.isFinite(previous) && previous !== 0
        ? round(((value - previous) / Math.abs(previous)) * 100)
        : 0
      const tone = getStatusTone(code, value)
      return {
        metricCode: code,
        label: definition.label,
        value,
        unit: definition.unit,
        changeRate,
        statusText: statusText(tone),
        statusTone: tone,
        icon: definition.icon,
        precision: definition.precision,
        computationState: Number.isFinite(value) ? 'completed' : 'unavailable',
      }
    })
  }

  trends(query: FilterQuery, codes: MetricCode[], count = 6): TrendSeries[] {
    const end = this.periods.indexOf(query.period)
    const selectedPeriods = this.periods.slice(Math.max(0, end - count + 1), end + 1)
    return codes.map((code) => ({
      metricCode: code,
      name: metricDefinitions[code].label,
      unit: metricDefinitions[code].unit,
      values: selectedPeriods.map((period) => ({ period, value: this.value(query, code, period) })),
    }))
  }

  ranking(query: FilterQuery, code: MetricCode, groupBy: 'region' | 'industry'): RankingDatum[] {
    const groups = new Map<string, { name: string; values: number[] }>()
    this.selectedRecords(query, query.period, [code]).forEach((record) => {
      const groupCode = groupBy === 'region' ? record.regionCode : record.industryCode
      const groupName = groupBy === 'region' ? record.regionName : record.industryName
      if (!groupCode || !groupName) return
      const current = groups.get(groupCode) ?? { name: groupName, values: [] }
      current.values.push(record.metricValue)
      groups.set(groupCode, current)
    })
    return [...groups.entries()]
      .map(([entityCode, group]) => ({
        entityCode,
        entityName: group.name,
        value: round(aggregate(group.values, code), metricDefinitions[code].precision),
        rank: 0,
      }))
      .sort((left, right) => right.value - left.value || left.entityCode.localeCompare(right.entityCode))
      .map((item, index) => ({ ...item, rank: index + 1 }))
  }

  distribution(query: FilterQuery, code: MetricCode): DistributionDatum[] {
    const groups = new Map<string, number>()
    const labels: Record<string, { label: string; tone: StatusTone }> = {
      A: { label: 'A级（优秀）', tone: 'normal' },
      B: { label: 'B级（良好）', tone: 'normal' },
      C: { label: 'C级（关注）', tone: 'attention' },
      D: { label: 'D级（预警）', tone: 'warning' },
    }
    const records = this.selectedRecords(query, query.period, [code])
    records.forEach((record) => {
      const level = record.metricLevel ?? levelFromTone(getStatusTone(code, record.metricValue))
      groups.set(level, (groups.get(level) ?? 0) + 1)
    })
    const total = records.length || 1
    return ['A', 'B', 'C', 'D'].map((level) => ({
      level,
      label: labels[level].label,
      value: groups.get(level) ?? 0,
      ratio: round(((groups.get(level) ?? 0) / total) * 100),
      tone: labels[level].tone,
    }))
  }

  enterpriseRows(query: FilterQuery, codes: MetricCode[]): EnterpriseMetricRow[] {
    const groups = new Map<string, EnterpriseMetricRow>()
    this.selectedRecords(query, query.period, codes).forEach((record) => {
      if (record.entityType !== 'enterprise' || !record.regionCode || !record.regionName || !record.industryCode || !record.industryName) return
      const current = groups.get(record.entityIdHash) ?? {
        enterpriseIdHash: record.entityIdHash,
        regionCode: record.regionCode,
        regionName: record.regionName,
        industryCode: record.industryCode,
        industryName: record.industryName,
        values: {},
        metricLevel: record.metricLevel ?? '-',
        updateTime: record.updateTime,
      }
      current.values[record.metricCode] = round(record.metricValue, metricDefinitions[record.metricCode].precision)
      if (record.metricCode === codes[0]) current.metricLevel = record.metricLevel ?? levelFromTone(getStatusTone(record.metricCode, record.metricValue))
      if (record.updateTime > current.updateTime) current.updateTime = record.updateTime
      groups.set(record.entityIdHash, current)
    })
    return [...groups.values()]
  }

  regionRows(query: FilterQuery, codes: MetricCode[]): RegionMetricRow[] {
    return this.groupRows(query, codes, 'region').map((row) => ({
      regionCode: row.code,
      regionName: row.name,
      values: row.values,
      metricLevel: row.metricLevel,
      updateTime: row.updateTime,
    }))
  }

  industryRows(query: FilterQuery, codes: MetricCode[]): IndustryMetricRow[] {
    return this.groupRows(query, codes, 'industry').map((row) => ({
      industryCode: row.code,
      industryName: row.name,
      values: row.values,
      metricLevel: row.metricLevel,
      updateTime: row.updateTime,
      enterpriseCount: row.entities.size,
    }))
  }

  private groupRows(query: FilterQuery, codes: MetricCode[], groupBy: 'region' | 'industry') {
    const groups = new Map<string, {
      code: string
      name: string
      byMetric: Map<MetricCode, number[]>
      values: Partial<Record<MetricCode, number>>
      metricLevel: string
      updateTime: string
      entities: Set<string>
    }>()
    this.selectedRecords(query, query.period, codes).forEach((record) => {
      const code = groupBy === 'region' ? record.regionCode : record.industryCode
      const name = groupBy === 'region' ? record.regionName : record.industryName
      if (!code || !name) return
      const current = groups.get(code) ?? {
        code,
        name,
        byMetric: new Map<MetricCode, number[]>(),
        values: {},
        metricLevel: '-',
        updateTime: record.updateTime,
        entities: new Set<string>(),
      }
      const values = current.byMetric.get(record.metricCode) ?? []
      values.push(record.metricValue)
      current.byMetric.set(record.metricCode, values)
      current.entities.add(record.entityIdHash)
      if (record.updateTime > current.updateTime) current.updateTime = record.updateTime
      groups.set(code, current)
    })
    return [...groups.values()].map((group) => {
      codes.forEach((code) => {
        group.values[code] = round(aggregate(group.byMetric.get(code) ?? [], code), metricDefinitions[code].precision)
      })
      const primary = Number(group.values[codes[0]])
      group.metricLevel = levelFromTone(getStatusTone(codes[0], primary))
      return group
    })
  }
}
