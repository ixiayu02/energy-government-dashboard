import { apiGet } from './apiClient'
import type {
  DataMode,
  ConfidenceViewModel,
  EconomyViewModel,
  FilterOptions,
  FilterQuery,
  IndustryViewModel,
  LowCarbonViewModel,
  MetricResult,
  OverviewViewModel,
  ProductionViewModel,
  SalesViewModel,
  TaxElectricViewModel,
} from './types'
import { filterOptions, metricResults } from '../mocks/dataset'
import { getMockEconomy } from '../mocks/economy'
import { getMockConfidence } from '../mocks/confidence'
import { getMockIndustry } from '../mocks/industry'
import { getMockLowCarbon } from '../mocks/lowCarbon'
import { getMockOverview } from '../mocks/overview'
import { getMockProduction } from '../mocks/production'
import { getMockSales } from '../mocks/sales'
import { getMockTaxElectric } from '../mocks/taxElectric'

export interface DashboardService {
  mode: DataMode
  getFilters(signal?: AbortSignal): Promise<FilterOptions>
  getOverview(query: FilterQuery, signal?: AbortSignal): Promise<OverviewViewModel>
  getEconomy(query: FilterQuery, signal?: AbortSignal): Promise<EconomyViewModel>
  getProduction(query: FilterQuery, signal?: AbortSignal): Promise<ProductionViewModel>
  getSales(query: FilterQuery, signal?: AbortSignal): Promise<SalesViewModel>
  getConfidence(query: FilterQuery, signal?: AbortSignal): Promise<ConfidenceViewModel>
  getTaxElectric(query: FilterQuery, signal?: AbortSignal): Promise<TaxElectricViewModel>
  getLowCarbon(query: FilterQuery, signal?: AbortSignal): Promise<LowCarbonViewModel>
  getIndustry(query: FilterQuery, signal?: AbortSignal): Promise<IndustryViewModel>
  getMetricResults(query: FilterQuery, signal?: AbortSignal): Promise<MetricResult[]>
}

function queryParams(query: FilterQuery) {
  return {
    period: query.period,
    regionCode: query.regionCode === 'all' ? undefined : query.regionCode,
    industryCode: query.industryCode === 'all' ? undefined : query.industryCode,
  }
}

function waitForMock<T>(factory: () => T, signal?: AbortSignal): Promise<T> {
  return new Promise((resolve, reject) => {
    const timeout = window.setTimeout(() => resolve(factory()), 140)
    signal?.addEventListener('abort', () => {
      window.clearTimeout(timeout)
      reject(new DOMException('请求已取消', 'AbortError'))
    }, { once: true })
  })
}

const mockService: DashboardService = {
  mode: 'mock',
  getFilters: (signal) => waitForMock(() => filterOptions, signal),
  getOverview: (query, signal) => waitForMock(() => getMockOverview(query), signal),
  getEconomy: (query, signal) => waitForMock(() => getMockEconomy(query), signal),
  getProduction: (query, signal) => waitForMock(() => getMockProduction(query), signal),
  getSales: (query, signal) => waitForMock(() => getMockSales(query), signal),
  getConfidence: (query, signal) => waitForMock(() => getMockConfidence(query), signal),
  getTaxElectric: (query, signal) => waitForMock(() => getMockTaxElectric(query), signal),
  getLowCarbon: (query, signal) => waitForMock(() => getMockLowCarbon(query), signal),
  getIndustry: (query, signal) => waitForMock(() => getMockIndustry(query), signal),
  getMetricResults: (query, signal) => waitForMock(
    () => metricResults.filter((record) => (
      record.statPeriod === query.period
      && (query.regionCode === 'all' || record.regionCode === query.regionCode)
      && (query.industryCode === 'all' || record.industryCode === query.industryCode)
    )),
    signal,
  ),
}

const apiService: DashboardService = {
  mode: 'api',
  getFilters: (signal) => apiGet<FilterOptions>('/dashboard/filters', undefined, signal),
  getOverview: (query, signal) => apiGet<OverviewViewModel>('/dashboard/overview', queryParams(query), signal),
  getEconomy: (query, signal) => apiGet<EconomyViewModel>('/dashboard/economy', queryParams(query), signal),
  getProduction: (query, signal) => apiGet<ProductionViewModel>('/dashboard/production', queryParams(query), signal),
  getSales: (query, signal) => apiGet<SalesViewModel>('/dashboard/sales', queryParams(query), signal),
  getConfidence: (query, signal) => apiGet<ConfidenceViewModel>('/dashboard/confidence', queryParams(query), signal),
  getTaxElectric: (query, signal) => apiGet<TaxElectricViewModel>('/dashboard/tax-electric', queryParams(query), signal),
  getLowCarbon: (query, signal) => apiGet<LowCarbonViewModel>('/dashboard/low-carbon', queryParams(query), signal),
  getIndustry: (query, signal) => apiGet<IndustryViewModel>('/dashboard/industries', queryParams(query), signal),
  getMetricResults: (query, signal) => apiGet<MetricResult[]>('/metric-results', queryParams(query), signal),
}

export const dataMode: DataMode = import.meta.env.VITE_DATA_MODE === 'api' ? 'api' : 'mock'
export const dashboardService = dataMode === 'api' ? apiService : mockService
