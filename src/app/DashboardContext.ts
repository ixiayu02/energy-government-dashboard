import { createContext, useContext } from 'react'
import type { FilterOptions } from '../data/types'

export interface DashboardFilters {
  period: string
  regionCode: string
  industryCode: string
}

export interface DashboardContextValue {
  filters: DashboardFilters
  filterOptions: FilterOptions
  refreshedAt: Date
  refreshVersion: number
  updateFilter: (key: keyof DashboardFilters, value: string) => void
  refresh: () => void
  toggleFullscreen: () => Promise<void>
}

export const DashboardContext = createContext<DashboardContextValue | null>(null)

export function useDashboard() {
  const context = useContext(DashboardContext)
  if (!context) {
    throw new Error('useDashboard must be used within DashboardProvider')
  }
  return context
}
