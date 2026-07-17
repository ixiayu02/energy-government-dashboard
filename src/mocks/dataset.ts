import type {
  EnterpriseProfile,
  FilterOptions,
  IndustryProfile,
  MetricCode,
  MetricResult,
  RegionProfile,
} from '../data/types'

export const periods = [
  '2025-07',
  '2025-08',
  '2025-09',
  '2025-10',
  '2025-11',
  '2025-12',
  '2026-01',
  '2026-02',
  '2026-03',
  '2026-04',
  '2026-05',
  '2026-06',
]

export const regions: RegionProfile[] = [
  { code: '410100', name: '郑州市', activityFactor: 6.8, pressureFactor: -2.4 },
  { code: '410300', name: '洛阳市', activityFactor: 4.9, pressureFactor: -1.3 },
  { code: '410700', name: '新乡市', activityFactor: 2.7, pressureFactor: 0.4 },
  { code: '410200', name: '开封市', activityFactor: 1.8, pressureFactor: 1.2 },
  { code: '411300', name: '南阳市', activityFactor: 1.1, pressureFactor: 1.8 },
  { code: '411000', name: '许昌市', activityFactor: 0.3, pressureFactor: 2.2 },
  { code: '411500', name: '信阳市', activityFactor: -1.2, pressureFactor: 3.1 },
]

export const industries: IndustryProfile[] = [
  { code: 'I65', name: '电子信息业', productionFactor: 8.5, taxFactor: 7.6, carbonFactor: -4.8 },
  { code: 'C34', name: '装备制造业', productionFactor: 6.2, taxFactor: 5.8, carbonFactor: 0.6 },
  { code: 'C26', name: '化工业', productionFactor: 3.8, taxFactor: 3.2, carbonFactor: 7.8 },
  { code: 'C27', name: '医药制造业', productionFactor: 4.6, taxFactor: 5.1, carbonFactor: -1.8 },
  { code: 'E47', name: '建筑业', productionFactor: 2.3, taxFactor: 1.7, carbonFactor: 4.2 },
  { code: 'D44', name: '电力热力业', productionFactor: 1.6, taxFactor: 2.9, carbonFactor: 9.2 },
  { code: 'G54', name: '交通运输业', productionFactor: 0.8, taxFactor: 1.2, carbonFactor: 5.4 },
  { code: 'F51', name: '批发零售业', productionFactor: 2.9, taxFactor: 3.8, carbonFactor: -2.6 },
  { code: 'C31', name: '钢铁行业', productionFactor: -0.4, taxFactor: 0.5, carbonFactor: 10.8 },
  { code: 'A01', name: '农林牧渔业', productionFactor: -1.2, taxFactor: -0.8, carbonFactor: -0.7 },
  { code: 'L72', name: '商务服务业', productionFactor: 1.7, taxFactor: 2.6, carbonFactor: -4.2 },
  { code: 'R86', name: '文化体育业', productionFactor: 0.2, taxFactor: 1.1, carbonFactor: -3.4 },
]

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function rounded(value: number, precision = 2) {
  const factor = 10 ** precision
  return Math.round(value * factor) / factor
}

function maskedId(index: number) {
  const prefix = (((index + 19) * 7919) % 65536).toString(16).padStart(4, '0')
  const suffix = (((index + 31) * 97) % 256).toString(16).padStart(2, '0')
  return `${prefix}***${suffix}`
}

export const enterprises: EnterpriseProfile[] = Array.from({ length: 100 }, (_, index) => {
  const region = regions[index % regions.length]
  const industry = industries[(index * 5 + 2) % industries.length]
  return {
    enterpriseIdHash: maskedId(index),
    regionCode: region.code,
    regionName: region.name,
    industryCode: industry.code,
    industryName: industry.name,
  }
})

function scoreLevel(score: number) {
  if (score >= 87) return 'A'
  if (score >= 79) return 'B'
  if (score >= 70) return 'C'
  return 'D'
}

function metricLevel(code: MetricCode, value: number, lowCarbonScore: number, macroPressure: number) {
  if (code === 'carbon_total' || code === 'carbon_intensity' || code === 'carbon_change_rate' || code === 'carbon_level') {
    return scoreLevel(lowCarbonScore)
  }
  if (code === 'macro_pressure_index' || code === 'warning_level') {
    if (macroPressure <= 28) return 'A'
    if (macroPressure <= 34) return 'B'
    if (macroPressure <= 40) return 'C'
    return 'D'
  }
  if (code === 'default_risk_probability') {
    if (value <= 15) return 'A'
    if (value <= 30) return 'B'
    if (value <= 40) return 'C'
    return 'D'
  }
  return scoreLevel(value)
}

function buildMetrics() {
  const results: MetricResult[] = []
  periods.forEach((period, periodIndex) => {
    const trend = (periodIndex - 5.5) * 0.48
    const seasonal = Math.sin((periodIndex / 12) * Math.PI * 2) * 1.5
    enterprises.forEach((enterprise, enterpriseIndex) => {
      const region = regions.find((item) => item.code === enterprise.regionCode)!
      const industry = industries.find((item) => item.code === enterprise.industryCode)!
      const enterpriseFactor = (((enterpriseIndex * 37) % 23) - 11) * 0.42
      const macroPressure = clamp(
        27.8 + region.pressureFactor + industry.carbonFactor * 0.12 + Math.cos(periodIndex * 0.7) * 1.8 - trend * 0.18,
        18,
        46,
      )
      const production = clamp(
        75.2 + industry.productionFactor + region.activityFactor * 0.68 + enterpriseFactor + trend + seasonal - macroPressure * 0.08,
        55,
        96,
      )
      const powerOperation = clamp(production + 1.6 + Math.sin(enterpriseIndex * 0.4) * 1.4, 52, 97)
      const profitIndex = clamp(
        production * 0.72 + industry.taxFactor * 1.4 + 18 - macroPressure * 0.19 + Math.cos(enterpriseIndex) * 1.2,
        50,
        96,
      )
      const macroEnvironment = clamp(98 - macroPressure * 0.62 + trend * 0.25, 60, 92)
      const economicOperation = clamp(
        production * 0.46 + profitIndex * 0.32 + macroEnvironment * 0.22 - Math.max(0, macroPressure - 32) * 0.25,
        52,
        96,
      )
      const regionActivity = clamp(
        production * 0.52 + powerOperation * 0.28 + region.activityFactor * 1.6 + 15,
        55,
        98,
      )
      const electricActivity = clamp(powerOperation + seasonal * 0.35, 54, 98)
      const taxContribution = clamp(
        profitIndex * 0.62 + industry.taxFactor * 1.8 + 27 + Math.sin(enterpriseIndex * 0.23) * 1.3,
        48,
        98,
      )
      const paymentStability = clamp(
        87.5 - macroPressure * 0.16 - Math.max(0, 75 - profitIndex) * 0.23 + ((enterpriseIndex * 13) % 9) * 0.28,
        58,
        96,
      )
      const taxElectric = clamp(
        electricActivity * 0.39 + taxContribution * 0.37 + paymentStability * 0.24,
        52,
        97,
      )
      const sales = clamp(
        production * 0.44 + taxContribution * 0.27 + economicOperation * 0.29 + seasonal * 0.25,
        50,
        96,
      )
      const primaryPower = clamp(69 + region.activityFactor * 0.6 + industry.productionFactor * 0.35 + trend * 0.72 + seasonal * 0.8, 52, 96)
      const secondaryPower = clamp(74 + region.activityFactor * 0.85 + industry.productionFactor * 0.88 + trend * 0.96 + seasonal, 55, 98)
      const tertiaryPower = clamp(72 + region.activityFactor * 0.54 + industry.taxFactor * 0.62 + trend * 0.68 + seasonal * 0.7, 52, 97)
      const livingPower = clamp(70 + region.activityFactor * 0.28 + Math.sin(enterpriseIndex * 0.21) * 2.3 + seasonal * 0.4, 55, 94)
      const powerActivity = clamp(
        primaryPower * 0.2 + secondaryPower * 0.55 + tertiaryPower * 0.25,
        54,
        98,
      )
      const taxBasisIndex = clamp(taxContribution * 0.86 + production * 0.14 + Math.sin(enterpriseIndex * 0.33) * 1.1, 50, 97)
      const taxPaymentIndex = clamp(paymentStability * 0.48 + taxContribution * 0.52 + Math.cos(enterpriseIndex * 0.27), 48, 97)
      const taxableQuantityIndex = clamp(sales * 0.58 + production * 0.42 + seasonal * 0.4, 50, 96)
      const powerStability = clamp(88 - Math.abs(powerOperation - production) * 1.2 - macroPressure * 0.16 + (enterpriseIndex % 7) * 0.35, 57, 96)
      const incomeVsIndustry = clamp(70 + industry.taxFactor * 1.3 + region.activityFactor * 0.55 + enterpriseFactor * 0.45 + trend, 52, 96)
      const transactionVsIndustry = clamp(69 + industry.productionFactor * 1.08 + region.activityFactor * 0.45 + enterpriseFactor * 0.38 + seasonal, 52, 97)
      const defaultRiskProbability = clamp(38 - powerStability * 0.18 - incomeVsIndustry * 0.12 - transactionVsIndustry * 0.11 + macroPressure * 0.28, 4, 43)
      const confidence = clamp(
        powerStability * 0.32 + incomeVsIndustry * 0.26 + transactionVsIndustry * 0.26 + (100 - defaultRiskProbability) * 0.16,
        50,
        97,
      )
      const composite = clamp(
        taxElectric * 0.22 + production * 0.2 + sales * 0.18 + confidence * 0.18 + economicOperation * 0.22,
        52,
        97,
      )
      const carbonIntensity = clamp(
        28.4 + industry.carbonFactor * 0.92 - periodIndex * 0.21 + enterpriseFactor * 0.32,
        12,
        48,
      )
      const carbonTotal = clamp(
        1.08 + industry.carbonFactor * 0.052 + (enterpriseIndex % 8) * 0.055 - periodIndex * 0.008,
        0.42,
        2.1,
      )
      const compliancePenalty = enterpriseIndex % 23 === 0 ? 18 : enterpriseIndex % 10 === 0 ? 9 : 0
      const lowCarbonScore = clamp(
        99.5 - carbonIntensity * 0.48 - carbonTotal * 1.5 + periodIndex * 0.16 - compliancePenalty,
        60,
        95,
      )
      const powerRatio = clamp(54 + industry.productionFactor * 0.35 - industry.carbonFactor * 0.45, 38, 68)
      const coalRatio = clamp(21 + industry.carbonFactor * 0.72, 5, 34)
      const oilRatio = clamp(13 + industry.carbonFactor * 0.24, 6, 22)
      const gasRatio = 100 - powerRatio - coalRatio - oilRatio
      const industryScore = clamp(
        production * 0.26 + taxContribution * 0.24 + sales * 0.22 + lowCarbonScore * 0.28,
        55,
        96,
      )
      const warning = macroPressure > 38 || economicOperation < 68 ? 3 : macroPressure > 32 || economicOperation < 75 ? 2 : 1
      const salesWarning = sales < 68 ? 3 : sales < 76 ? 2 : 1
      const changeRate = rounded(0.8 + trend * 0.18 + industry.productionFactor * 0.04 + region.activityFactor * 0.05, 2)
      const carbonChange = rounded(-1.1 - periodIndex * 0.09 - Math.max(0, industry.carbonFactor) * 0.04, 2)
      const metrics: Record<MetricCode, number> = {
        composite_index: composite,
        tax_electric_index: taxElectric,
        production_index: production,
        sales_index: sales,
        confidence_index: confidence,
        economic_operation_index: economicOperation,
        low_carbon_score: lowCarbonScore,
        carbon_total: carbonTotal,
        power_operation_index: powerOperation,
        profit_index: profitIndex,
        macro_pressure_index: macroPressure,
        macro_environment_index: macroEnvironment,
        region_activity_index: regionActivity,
        warning_level: warning,
        electric_activity_index: electricActivity,
        power_activity_index: powerActivity,
        tax_contribution_index: taxContribution,
        payment_stability_index: paymentStability,
        tax_basis_index: taxBasisIndex,
        tax_payment_index: taxPaymentIndex,
        taxable_quantity_index: taxableQuantityIndex,
        sales_warning_level: salesWarning,
        primary_power_index: primaryPower,
        secondary_power_index: secondaryPower,
        tertiary_power_index: tertiaryPower,
        living_power_index: livingPower,
        power_stability_index: powerStability,
        income_vs_industry_index: incomeVsIndustry,
        transaction_vs_industry_index: transactionVsIndustry,
        default_risk_probability: defaultRiskProbability,
        rank_no: 0,
        carbon_intensity: carbonIntensity,
        power_ratio: powerRatio,
        coal_ratio: coalRatio,
        oil_ratio: oilRatio,
        gas_ratio: gasRatio,
        carbon_level: lowCarbonScore,
        carbon_change_rate: carbonChange,
        production_activity: production,
        tax_contribution: taxContribution,
        sales_activity: sales,
        industry_score: industryScore,
        change_rate: changeRate,
        enterprise_count: 1,
      }

      const updateTime = period === '2026-06'
        ? `2026-07-14 10:${String(20 + (enterpriseIndex % 10)).padStart(2, '0')}:${String(11 + (enterpriseIndex % 40)).padStart(2, '0')}`
        : `${period}-28 10:28:11`

      ;(Object.entries(metrics) as Array<[MetricCode, number]>).forEach(([metricCode, metricValue]) => {
        results.push({
          taskId: `MPC-${period.replace('-', '')}-001`,
          metricCode,
          entityType: 'enterprise',
          entityIdHash: enterprise.enterpriseIdHash,
          statPeriod: period,
          regionCode: enterprise.regionCode,
          regionName: enterprise.regionName,
          industryCode: enterprise.industryCode,
          industryName: enterprise.industryName,
          metricValue: rounded(metricValue),
          metricLevel: metricLevel(metricCode, metricValue, lowCarbonScore, macroPressure),
          modelVersion: 'v1.0',
          updateTime,
        })
      })
    })
  })
  return results
}

export const metricResults = buildMetrics()

export const filterOptions: FilterOptions = {
  periods: [...periods].reverse().map((period) => ({
    value: period,
    label: `${period.slice(0, 4)}年${period.slice(5)}月`,
  })),
  regions: [
    { value: 'all', label: '全部区域' },
    ...regions.map((region) => ({ value: region.code, label: region.name })),
  ],
  industries: [
    { value: 'all', label: '全部行业' },
    ...industries.map((industry) => ({ value: industry.code, label: industry.name })),
  ],
}
